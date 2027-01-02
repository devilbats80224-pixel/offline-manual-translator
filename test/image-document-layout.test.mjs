import test from 'node:test';import assert from 'node:assert/strict';
import {createCanvas,loadImage,ImageData} from '@napi-rs/canvas';
import {zlibSync} from 'fflate';
import {imageDocumentLayout,imageDocumentMime,decodeLocalImageFrames} from '../src/image-document-layout.mjs';
import {decodeBaselineTiff} from '../src/local-tiff-image.mjs';

globalThis.ImageData=ImageData;
const make=(w,h)=>{const c=createCanvas(w,h);c.style={};return c;};
const node=tag=>({tag,children:[],style:{},dataset:{},append(...children){this.children.push(...children);},replaceChildren(...children){this.children=children;}});
globalThis.document={createElement:node};
const decodeBitmap=async blob=>loadImage(Buffer.from(await blob.arrayBuffer()));
function image(){const c=make(180,70),g=c.getContext('2d');g.fillStyle='white';g.fillRect(0,0,180,70);g.font='28px Arial';g.fillStyle='black';g.fillText('Use',22,43);return c;}
const png=image().toBuffer('image/png');
const fakeRows=[{text:'Use',confidence:99,bbox:{x0:17,y0:10,x1:80,y1:46},words:[{text:'Use',bbox:{x0:17,y0:10,x1:80,y1:46}}]}];
test('local decoded PNG source remains exact and only OCR once; actual target preview and draft preserve original bytes',async()=>{
 let recognized=0,closed=0,decoded=0;
 const d=await imageDocumentLayout(png,'png',{allowOcr:true,makeCanvas:make,decode:async blob=>{decoded++;return decodeLocalImageFrames(blob,{makeCanvas:make,Decoder:null,bitmap:decodeBitmap});},encodeNative:async(c,type)=>new Blob([c.toBuffer(type)],{type}),openRecognizer:async()=>({async recognize(c){recognized++;assert.equal(c.width,180);return fakeRows;},async close(){closed++;}})});
 assert.equal(decoded,1);assert.equal(recognized,1);assert.equal(closed,1);assert.equal(d.sections.length,1);assert.equal(d.sections[0].units[0].text,'Use');d.sections[0].units[0].put('使用');
 const before=node('before'),after=node('after'),receipt=d.renderOfficeComparison({before,after});assert.ok(receipt);assert.equal(receipt.completeFrames,true);assert.equal(receipt.translatedUnits,1);assert.equal(receipt.translatedVisible,1);assert.equal(receipt.sourcePreserved,true);assert.equal(receipt.previewKind,'image-document');
 const actualBefore=before.children[0].children[1],actualAfter=after.children[0].children[1];assert.deepEqual(Buffer.from(actualBefore.toBuffer('image/png')),png);assert.equal(actualAfter.width,180);assert.equal(actualAfter.height,70);
 const text=await (await d.exportImageReading()).blob.text();assert.match(text,/使用/u);assert.ok(text.includes('data:image/png;base64,'+png.toString('base64')));assert.equal(d.outputExtension,'png');const saved=await d.export();assert.equal(saved.blob.type,'image/png');assert.equal(saved.imagePreviewReused,true);assert.equal(saved.imagePixelsExact,true);assert.equal(recognized,1);assert.equal(d.renderOfficeComparison({before,after}).translatedUnits,1);
 // Foreign overlapping OCR geometry remains unchanged on the original
 // image, even when both draft readings contain translated text.
 const held=await imageDocumentLayout(png,'png',{allowOcr:true,makeCanvas:make,decode:blob=>decodeLocalImageFrames(blob,{makeCanvas:make,Decoder:null,bitmap:decodeBitmap}),openRecognizer:async()=>({recognize:async()=>[...fakeRows,...fakeRows],close:async()=>{}})});
 for(const u of held.sections[0].units)u.put('使用');const b=node('before'),a=node('after');assert.equal(held.renderOfficeComparison({before:b,after:a}).translatedVisible,0);assert.deepEqual(Buffer.from(a.children[0].children[1].toBuffer('image/png')),Buffer.from(b.children[0].children[1].toBuffer('image/png')));
 d.closeComparison();assert.equal(d.renderOfficeComparison({before,after}),null);await assert.rejects(d.export(),/已關閉/);
});
test('image content signature and browser decoder are actual, false MIME and unsupported decoding refused',async()=>{
 const cases=[['png',png],['jpg',image().toBuffer('image/jpeg')],['jpeg',image().toBuffer('image/jpeg')],['webp',image().toBuffer('image/webp')],['gif',Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7','base64')]];
 // BMP 1x1, 24-bit BGR with the actual four-byte aligned row.
 const bmp=Buffer.alloc(58);bmp.write('BM');bmp.writeUInt32LE(58,2);bmp.writeUInt32LE(54,10);bmp.writeUInt32LE(40,14);bmp.writeInt32LE(1,18);bmp.writeInt32LE(1,22);bmp.writeUInt16LE(1,26);bmp.writeUInt16LE(24,28);bmp[54]=0;bmp[55]=128;bmp[56]=255;cases.push(['bmp',bmp]);
 for(const[type,bytes]of cases){const media=imageDocumentMime(bytes,type);assert.ok(media,type);const decoded=await decodeLocalImageFrames(new Blob([bytes],{type:media}),{makeCanvas:make,Decoder:null,bitmap:decodeBitmap});assert.ok(decoded.frames[0].width>0,type);}
 assert.equal(imageDocumentMime(png,'jpg'),null);await assert.rejects(imageDocumentLayout(png,'jpg'),/格式/);
 await assert.rejects(decodeLocalImageFrames(new Blob([png],{type:'image/png'}),{makeCanvas:make,Decoder:null,bitmap:async()=>{throw Error('unsupported');}}),/無法解碼/);
});
function tiffPage(raw,compression=1,next=0,start=8){
 const data=compression===8?zlibSync(Uint8Array.from(raw)):Uint8Array.from(raw);
 const tags=[[256,4,2],[257,4,1],[258,3,8],[259,3,compression],[262,3,1],[273,4,start+2+9*12+4],[277,3,1],[278,4,1],[279,4,data.length]],out=Buffer.alloc(2+tags.length*12+4+data.length);out.writeUInt16LE(tags.length);
 for(const [i,[id,type,value]] of tags.entries()){const o=2+i*12;out.writeUInt16LE(id,o);out.writeUInt16LE(type,o+2);out.writeUInt32LE(1,o+4);out.writeUInt32LE(value,o+8);}
 out.writeUInt32LE(next,2+tags.length*12);out.set(data,2+tags.length*12+4);return out;
}
test('real small TIFF two IFDs decode uncompressed and Deflate strips, original pages and dimensions retained',async()=>{
 const a=tiffPage([12,220]),first=tiffPage([12,220],1,8+a.length),second=tiffPage([3,255],8,0,8+a.length),header=Buffer.from([73,73,42,0,8,0,0,0]),bytes=Buffer.concat([header,first,second]);assert.equal(imageDocumentMime(bytes,'tif'),'image/tiff');
 const pages=decodeBaselineTiff(bytes);assert.equal(pages.length,2);assert.deepEqual([...pages[0].rgba],[12,12,12,255,220,220,220,255]);assert.deepEqual([...pages[1].rgba],[3,3,3,255,255,255,255,255]);
 const d=await imageDocumentLayout(bytes,'tif',{allowOcr:false,makeCanvas:make,decode:blob=>decodeLocalImageFrames(blob,{makeCanvas:make,Decoder:null,bitmap:undefined})});assert.equal(d.sections.length,2);const receipt=d.renderOfficeComparison({before:node('b'),after:node('a')});assert.equal(receipt.frames,2);assert.equal(receipt.completeFrames,true);assert.match(d.notes,/尚未啟用/);
 const cyclic=Buffer.from(bytes);cyclic.writeUInt32LE(8,8+2+9*12);assert.throws(()=>decodeBaselineTiff(cyclic),/未支援/);
});

test('same-type BMP, GIF and multi-page TIFF writers reopen losslessly, invalid GIF palette refuses rather than quantizes',async()=>{
 const {encodeBmp,encodeGif,encodeTiff}=await import('../src/local-image-encode.mjs');
 const frame={width:8,height:3,rgba:new Uint8ClampedArray(8*3*4)};for(let i=0;i<frame.rgba.length;i+=4)frame.rgba.set(i%12===0?[0,0,0,255]:i%8===0?[255,0,0,255]:[255,255,255,255],i);
 for(const [type,bytes] of [['bmp',encodeBmp(frame)],['gif',encodeGif([frame])]]){
  const media=imageDocumentMime(bytes,type),actual=await decodeLocalImageFrames(new Blob([bytes],{type:media}),{makeCanvas:make,Decoder:null,bitmap:decodeBitmap});assert.equal(actual.completeFrames,true,type);assert.equal(actual.frames[0].width,frame.width);assert.deepEqual([...actual.frames[0].getContext('2d').getImageData(0,0,frame.width,frame.height).data],[...frame.rgba],type);
 }
 const tiff=encodeTiff([frame,frame]);const reopened=decodeBaselineTiff(tiff);assert.equal(reopened.length,2);assert.deepEqual([...reopened[1].rgba],[...frame.rgba]);
 const animated=encodeGif([frame,frame],{durations:[20000,100000],loop:3});const {gifSourceInfo}=await import('../src/image-document-layout.mjs');assert.deepEqual(gifSourceInfo(animated),{durations:[20000,100000],loop:3});
 const paletteTooWide={width:257,height:1,rgba:new Uint8ClampedArray(257*4)};for(let i=0;i<257;i++)paletteTooWide.rgba.set([i%256,Math.floor(i/256),0,255],i*4);assert.throws(()=>encodeGif([paletteTooWide]),/無法無損/);
});

test('same-type JPEG output cannot silently substitute PNG even when input is JPEG',async()=>{
 const bytes=image().toBuffer('image/jpeg'),common={allowOcr:true,makeCanvas:make,decode:blob=>decodeLocalImageFrames(blob,{makeCanvas:make,Decoder:null,bitmap:decodeBitmap}),openRecognizer:async()=>({recognize:async()=>fakeRows,close:async()=>{}})};
 const wrong=await imageDocumentLayout(bytes,'jpg',{...common,encodeNative:async(c)=>new Blob([c.toBuffer('image/png')],{type:'image/jpeg'})});wrong.sections[0].units[0].put('使用');wrong.prepareImagePreviewPage(0);
 // Some lossy originals have no exact flat mask. That genuine source
 // hold must be reported instead of writing a mismatched JPEG extension.
 await assert.rejects(wrong.export(),/原位譯文|編碼/);
});

test('same-format JPEG high-quality re-encode reopens from the cached preview without an impossible pixel gate',async()=>{
 const src=make(224,80),g=src.getContext('2d');g.fillStyle='white';g.fillRect(0,0,224,80);g.fillStyle='black';
 const pattern=['11111','10000','10000','11111','00001','00001','11111'];for(let y=0;y<pattern.length;y++)for(let x=0;x<5;x++)if(pattern[y][x]==='1')g.fillRect(8+x*8,8+y*8,8,8);
 const bytes=src.toBuffer('image/jpeg',100),row={text:'Stop',confidence:99,bbox:{x0:7,y0:7,x1:52,y1:68},words:[{text:'Stop',bbox:{x0:7,y0:7,x1:52,y1:68}}]};
 let calls=0;const d=await imageDocumentLayout(bytes,'jpeg',{allowOcr:true,makeCanvas:make,decode:blob=>decodeLocalImageFrames(blob,{makeCanvas:make,Decoder:null,bitmap:decodeBitmap}),openRecognizer:async()=>({recognize:async()=>{calls++;return [row];},close:async()=>{}}),encodeNative:async(c,type)=>new Blob([c.toBuffer(type,100)],{type})});
 d.sections[0].units[0].put('停止');const before=node('before'),after=node('after'),p=d.renderOfficeComparison({before,after});
 assert.equal(p.translatedVisible,1);const saved=await d.export();assert.equal(saved.blob.type,'image/jpeg');assert.equal(saved.imagePreviewReused,true);assert.equal(calls,1);assert.ok(saved.imagePixelsExact||saved.imageCodecNotice);
});

test('GIF only quantizes newly changed pixels when original colors consume the intrinsic palette',async()=>{
 const {encodeGif}=await import('../src/local-image-encode.mjs');
 const source={width:257,height:1,rgba:new Uint8ClampedArray(257*4)};for(let i=0;i<257;i++)source.rgba.set([i%256,i%256,i%256,255],i*4);
 const target={...source,rgba:source.rgba.slice()};target.rgba.set([255,1,1,255],256*4);
 const actual=await decodeLocalImageFrames(new Blob([encodeGif([target],{sourceFrames:[source]})],{type:'image/gif'}),{makeCanvas:make,Decoder:null,bitmap:decodeBitmap});
 const p=actual.frames[0].getContext('2d').getImageData(0,0,257,1).data;
 assert.deepEqual([...p.subarray(0,256*4)],[...source.rgba.subarray(0,256*4)]);assert.notDeepEqual([...p.subarray(256*4)],[...source.rgba.subarray(256*4)]);
});

test('Save cannot prepare a new image target: exact committed preview is required and the encoder receives that same canvas',async()=>{
 let canvases=0,encodes=0,ocr=0,lastEncoderCanvas;
 const makeCount=(w,h)=>{canvases++;return make(w,h);},d=await imageDocumentLayout(png,'png',{allowOcr:true,makeCanvas:makeCount,decode:blob=>decodeLocalImageFrames(blob,{makeCanvas:makeCount,Decoder:null,bitmap:decodeBitmap}),openRecognizer:async()=>({recognize:async()=>{ocr++;return fakeRows;},close:async()=>{}}),encodeNative:async(c,type)=>{encodes++;lastEncoderCanvas=c;return new Blob([c.toBuffer(type)],{type});}});
 const unit=d.sections[0].units[0];unit.put('使用');assert.equal(d.imagePreviewCurrent(),false);
 let before=canvases;await assert.rejects(d.export(),/尚未建立/);assert.equal(canvases,before);assert.equal(encodes,0);
 d.prepareImagePreviewPage(0);assert.equal(d.imagePreviewCurrent(),true);
 const src=node('before'),dst=node('after');d.renderOfficeComparison({before:src,after:dst});const cached=dst.children[0].children[1];before=canvases;
 const output=await d.export();assert.equal(lastEncoderCanvas,cached);assert.equal(output.imagePreviewReused,true);assert.equal(canvases,before+1,'only independent encoded-image reopen allocates a canvas; no target painting');assert.equal(ocr,1);
 unit.put('採用');assert.equal(d.imagePreviewCurrent(),false);before=canvases;await assert.rejects(d.export(),/尚未建立/);assert.equal(canvases,before);assert.equal(encodes,1);
 d.prepareImagePreviewPage(0);assert.equal(d.imagePreviewCurrent(),true);unit.orig='changed source';before=canvases;assert.equal(d.imagePreviewCurrent(),false);await assert.rejects(d.export(),/尚未建立/);assert.equal(canvases,before);assert.equal(ocr,1);
});

test('actual packaged PNG OCR word roster narrows its inflated line envelope without erasing the unrelated blue artwork',async()=>{
 const {readFile}=await import('node:fs/promises'),{createHash}=await import('node:crypto'),{completeImageOcrWordOwner,expandFlatImageWordFringe}=await import('../src/image-document-layout.mjs'),{proveOwnedTightGraphicMask}=await import('../src/ocr-flat-label-layout.mjs');
 const evidence=JSON.parse(await readFile(new URL('./image-wafer-ocr-synthetic-source.json',import.meta.url))),bytes=await readFile(new URL('./image-wafer-ocr-synthetic.png',import.meta.url));assert.equal(createHash('sha256').update(bytes).digest('hex'),evidence.sourcePngSHA);assert.equal(evidence.actualOcr,1);assert.equal(evidence.actualBeforeTranslatedVisible,0);
 const line={...evidence.line,words:evidence.wordBoxes},owner=completeImageOcrWordOwner(line.text,[16,56,632,232],line.words,640,240);assert.deepEqual(owner.box,[16,56,496,184]);
 const raw=await decodeLocalImageFrames(new Blob([bytes],{type:'image/png'}),{makeCanvas:make,Decoder:null,bitmap:decodeBitmap}),c=raw.frames[0],g=c.getContext('2d'),original=g.getImageData(0,0,640,240).data;let reason;
 const old=proveOwnedTightGraphicMask({pixels:original,width:640,height:240,frame:[15,55,633,233],source:[16,56,632,232],words:owner.wordBoxes,note:v=>reason=v});assert.equal(old,null);assert.equal(reason,'foreign-ink','retained actual source correctly held coarse area containing artwork');
 let ocr=0;const d=await imageDocumentLayout(bytes,'png',{allowOcr:true,makeCanvas:make,decode:blob=>decodeLocalImageFrames(blob,{makeCanvas:make,Decoder:null,bitmap:decodeBitmap}),openRecognizer:async()=>({recognize:async()=>{ocr++;return [line];},close:async()=>{}})});
 const u=d.sections[0].units[0];assert.equal(u.text,'Wafer');u.put('晶圓');d.prepareImagePreviewPage(0);
 const before=node('source'),after=node('translated'),result=d.renderOfficeComparison({before,after});assert.equal(result.translatedVisible,1,'complete exact word owner supplies actual target placement');assert.equal(ocr,1);
 const actual=after.children[0].children[1].getContext('2d').getImageData(0,0,640,240).data;
 const refined=expandFlatImageWordFringe({pixels:original,width:640,height:240,lineBox:[16,56,632,232],words:owner.wordBoxes});assert.deepEqual(refined.box,[16,56,504,184]);
 const foreign=original.slice(),strong=(88*640+504)*4;foreign.set([0,0,0,255],strong);
 assert.equal(expandFlatImageWordFringe({pixels:foreign,width:640,height:240,lineBox:[16,56,632,232],words:owner.wordBoxes}),null,'connected dark foreign mark not a soft glyph fringe');
 const detached=original.slice();detached.set([100,100,100,255],(180*640+500)*4);assert.equal(expandFlatImageWordFringe({pixels:detached,width:640,height:240,lineBox:[16,56,632,232],words:owner.wordBoxes}),null,'unconnected mark inside expanded envelope stays foreign');
 let painted=0;for(let y=0;y<240;y++)for(let x=0;x<640;x++){const i=(y*640+x)*4;if([0,1,2,3].some(k=>actual[i+k]!==original[i+k])){painted++;assert.ok(x>=refined.box[0]-1&&x<refined.box[2]+1&&y>=refined.box[1]-1&&y<refined.box[3]+1,'target must not change independently unowned artwork');}}
 assert.ok(painted>0);assert.deepEqual([...actual.subarray((210*640+608)*4,(210*640+608)*4+4)],[...original.subarray((210*640+608)*4,(210*640+608)*4+4)]);
 for(const bad of [[{...line.words[0],text:'Wa'}],[{...line.words[0],bbox:{x0:10,y0:50,x1:496,y1:184}}],[...line.words,{text:'extra',bbox:{x0:600,y0:200,x1:632,y1:232}}]])assert.equal(completeImageOcrWordOwner(line.text,[16,56,632,232],bad,640,240),null);
 const incomplete=await imageDocumentLayout(bytes,'png',{allowOcr:true,makeCanvas:make,decode:blob=>decodeLocalImageFrames(blob,{makeCanvas:make,Decoder:null,bitmap:decodeBitmap}),openRecognizer:async()=>({recognize:async()=>[{...line,words:[{...line.words[0],text:'Wa'}]}],close:async()=>{}})});incomplete.sections[0].units[0].put('晶圓');assert.equal(incomplete.renderOfficeComparison({before:node('s'),after:node('t')}).translatedVisible,0,'partial word roster must not authorize erasure');
});

test('standard BMP intake and native BMP Save reopen require no browser image decoder',async()=>{
 const {encodeBmp}=await import('../src/local-image-encode.mjs');
 const frame={width:3,height:2,rgba:new Uint8ClampedArray([255,0,0,255,0,255,0,255,0,0,255,255,10,20,30,255,40,50,60,255,70,80,90,255])};
 const encoded=encodeBmp(frame),opts={makeCanvas:make,Decoder:null,bitmap:async()=>{throw Error('BMP codec unavailable');}};
 const read=async bytes=>{const d=await decodeLocalImageFrames(new Blob([bytes],{type:'image/bmp'}),opts);assert.equal(d.completeFrames,true);assert.equal(d.animated,false);assert.equal(d.frames.length,1);const c=d.frames[0];assert.equal(c.width,3);assert.equal(c.height,2);return [...c.getContext('2d').getImageData(0,0,3,2).data];};
 assert.deepEqual(await read(encoded),[...frame.rgba]);
 const top=encoded.slice(),v=new DataView(top.buffer,top.byteOffset,top.byteLength),offset=v.getUint32(10,true),row=12;v.setInt32(22,2,true);top.set(encoded.subarray(offset+row,offset+2*row),offset);top.set(encoded.subarray(offset,offset+row),offset+row);
 assert.deepEqual(await read(top),[...frame.rgba]);
 const rgb=new Uint8Array(54+24),rv=new DataView(rgb.buffer);rgb.set([66,77]);rv.setUint32(2,rgb.length,true);rv.setUint32(10,54,true);rv.setUint32(14,40,true);rv.setInt32(18,3,true);rv.setInt32(22,2,true);rv.setUint16(26,1,true);rv.setUint16(28,24,true);for(let y=0;y<2;y++)for(let x=0;x<3;x++){const i=((1-y)*3+x)*4;rgb.set([frame.rgba[i+2],frame.rgba[i+1],frame.rgba[i]],54+y*12+x*3);}
 assert.deepEqual(await read(rgb),[...frame.rgba]);
 const {decodeBaselineBmp}=await import('../src/local-bmp-image.mjs'),alpha={...frame,rgba:frame.rgba.slice()};alpha.rgba[3]=128;assert.deepEqual([...decodeBaselineBmp(encodeBmp(alpha)).rgba],[...alpha.rgba]);
 const badMask=encoded.slice();new DataView(badMask.buffer,badMask.byteOffset,badMask.byteLength).setUint32(58,0x00ff0000,true);assert.equal(decodeBaselineBmp(badMask),null);

 await assert.rejects(read(encoded.slice(0,-1)),/無法解碼/);
 const invalid=encoded.slice();new DataView(invalid.buffer,invalid.byteOffset,invalid.byteLength).setUint32(10,20,true);await assert.rejects(read(invalid),/無法解碼/);
 const canvas=image(),bytes=encodeBmp({width:canvas.width,height:canvas.height,rgba:canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height).data});
 let ocr=0;const d=await imageDocumentLayout(bytes,'bmp',{allowOcr:true,makeCanvas:make,decode:blob=>decodeLocalImageFrames(blob,opts),openRecognizer:async()=>({recognize:async()=>{ocr++;return fakeRows;},close:async()=>{}})});d.sections[0].units[0].put('使用');d.prepareImagePreviewPage(0);const saved=await d.export();assert.equal(saved.blob.type,'image/bmp');assert.equal(saved.imagePreviewReused,true);assert.equal(saved.imagePixelsExact,true);assert.equal(ocr,1);
});

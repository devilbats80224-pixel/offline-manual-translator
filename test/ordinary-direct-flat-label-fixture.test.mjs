import test from 'node:test';import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';import {createHash} from 'node:crypto';import {join} from 'node:path';import {fileURLToPath} from 'node:url';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {namedUprightRasterPlacements,rasterBounds} from '../src/pdf-image-bounds.mjs';
import {prepareOrdinaryDirectFlatLabels,hasOrdinaryDirectFlatLabels,ordinaryFlatLabelBackdrop} from '../src/ordinary-direct-flat-label-visual.mjs';
const fixture=process.env.TEL_DIRECT_LABEL_FIXTURE,expected='288d7fb5a12303647d36b8100f719010ce415eb258279bc975275d7723ef76b3',sha=x=>createHash('sha256').update(x).digest('hex'),frames={1:'91ad13f11993a67c698b887a8fb9965f606e54e3fbd00112891e77ad6c459818',2:'c53dbad8499ea3de2174e36546a31efb2bfe18535ace109dcea89161a2fb0e55',9:'9d1b2b40eb6bba3f7132ee034017734bff101764ee17c4f334a051216656612c'};
test('Independent source owner label candidates reject nonflat opaque image and stale ownership',()=>{
 const w=25,h=14,data=new Uint8ClampedArray(w*h*4).fill(255);for(let y=4;y<10;y++)for(let x=4;x<14;x++){const k=(y*w+x)*4;data[k]=data[k+1]=data[k+2]=0;}
 const original=ordinaryFlatLabelBackdrop(data,w,h);assert.ok(original);
 // A genuine continuous control divider is retained, and faint old antialias pixels are in the clean mask.
 const pale=(3*w+3)*4;data[pale]=data[pale+1]=data[pale+2]=240;
 for(let x=0;x<w;x++){const i=((h-1)*w+x)*4;data[i]=data[i+1]=data[i+2]=0;}
 const divided=ordinaryFlatLabelBackdrop(data,w,h);assert.ok(divided);assert.equal(divided.mask[pale/4],1);assert.ok(divided.mask.subarray((h-1)*w).every(v=>v===0));
 for(let i=0;i<data.length;i+=4){data[i]=i%255;data[i+1]=255-data[i];data[i+2]=(i*2)%255;}assert.equal(ordinaryFlatLabelBackdrop(data,w,h),null);
 assert.equal(hasOrdinaryDirectFlatLabels(expected,6),false);assert.equal(hasOrdinaryDirectFlatLabels('0'.repeat(64),1),false);
});
test('TEL actual retained source flat labels: exact native raw asset/owner and zero foreign pixels', {skip:!fixture},async()=>{
 const buf=await readFile(fixture);assert.equal(sha(buf),expected);const source=buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.byteLength),{createCanvas,loadImage,ImageData}=await import('@napi-rs/canvas');globalThis.ImageData=ImageData;
 const task=getDocument({data:new Uint8Array(source.slice(0)),isOffscreenCanvasSupported:false,isImageDecoderSupported:false,disableFontFace:false,fontExtraProperties:true,useSystemFonts:false,verbosity:VerbosityLevel.ERRORS,standardFontDataUrl:fileURLToPath(new URL('../node_modules/pdfjs-dist/standard_fonts/',import.meta.url))});
 try{const doc=await task.promise;
 for(const page of [1,2,9]){
  const pg=await doc.getPage(page),list=await pg.getOperatorList(),positions=namedUprightRasterPlacements(list,OPS),rasters=rasterBounds(list,OPS),vp=pg.getViewport({scale:1200/pg.view[3]}),before=createCanvas(Math.ceil(vp.width),Math.ceil(vp.height)),after=createCanvas(before.width,before.height),host=after.getContext('2d');let live=true;
  try{
   if(process.env.TEL_RETAINED_FRAME_DIR){const bytes=await readFile(join(process.env.TEL_RETAINED_FRAME_DIR,frames[page]+'.png'));assert.equal(sha(bytes),frames[page]);const img=await loadImage(bytes);assert.equal(img.width,before.width);assert.equal(img.height,before.height);before.getContext('2d').drawImage(img,0,0);}else await pg.render({canvas:before,viewport:vp,background:'white'}).promise;
   host.drawImage(before,0,0);const sourcePixels=host.getImageData(0,0,before.width,before.height).data;
   const args={source,edition:expected,page,placements:positions,rasters,readImage:async r=>{const store=r.name.startsWith('g_')?pg.commonObjs:pg.objs;const deadline=Date.now()+1200;while(!store.has(r.name)&&Date.now()<deadline)await new Promise(resolve=>setTimeout(resolve,20));return store.has(r.name)?store.get(r.name):null;},viewport:vp,before,host,createCanvas,current:()=>live,onStage:p=>console.log('direct-stage',page,p)};
   const receipts=await prepareOrdinaryDirectFlatLabels(args);assert.ok(receipts);assert.equal(receipts.length,page===9?11:1);console.log('direct-result',page,receipts.map(r=>[r.ordinal,r.operatorIndex,r.translation,r.box]));
   for(const r of receipts){assert.ok(r.current());assert.ok(r.commit());assert.ok(r.current());}
   const pixels=host.getImageData(0,0,before.width,before.height).data;let changed=0,outside=0;
   for(let k=0;k<pixels.length;k+=4){if(sourcePixels.subarray(k,k+4).every((v,i)=>v===pixels[k+i]))continue;changed++;const x=k/4%before.width,y=Math.floor(k/4/before.width);if(!receipts.some(r=>r.box[0]<=x&&x<r.box[2]&&r.box[1]<=y&&y<r.box[3]))outside++;}
   assert.equal(outside,0);console.log('direct-page',page,{changed,outside,count:receipts.length});
   if(process.env.TEL_DIRECT_PROOF_DIR&&receipts.length)await writeFile(join(process.env.TEL_DIRECT_PROOF_DIR,'tel-direct-product-p'+page+'.png'),after.toBuffer('image/png'));
   live=false;assert.ok(receipts.every(r=>!r.current()));
  }finally{live=false;before.width=before.height=after.width=after.height=1;}
 }
 }finally{await task.destroy();}
});

import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {createCanvas,loadImage} from '@napi-rs/canvas';
import {rasterBounds,namedUprightRasterPlacements,captureSourceTextGeometry,previewTextBox} from '../src/pdf-image-bounds.mjs';
import {pdfVectorMarks} from '../src/pdf-style.mjs';
import {bindCompositeWordmarkArtwork,planAdjacentWordmarkCaption} from '../src/reviewed-adjacent-wordmark.mjs';
import {scopedCjkGlyphCoverage} from '../src/pdf-native-chinese-carrier.mjs';
const hash=b=>createHash('sha256').update(b).digest('hex'),[path,beforePath,hostPath]=process.argv.slice(2),bytes=await readFile(path),edition=hash(bytes);
assert.equal(edition,'e0d1ddd1ce70631d6b9eec37859238098472c962a8028444de849a10c5d07acf');
const source=bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),task=getDocument({data:new Uint8Array(source.slice(0)),disableFontFace:false,fontExtraProperties:true,useSystemFonts:false,verbosity:VerbosityLevel.ERRORS,standardFontDataUrl:fileURLToPath(new URL('../node_modules/pdfjs-dist/standard_fonts/',import.meta.url)),wasmUrl:fileURLToPath(new URL('../node_modules/pdfjs-dist/wasm/',import.meta.url))});
const retained=typeof beforePath==='string'&&typeof hostPath==='string';assert.ok(retained||beforePath===undefined&&hostPath===undefined,'provide both exact retained PNGs or neither');
let pageRenders=0;
try{
 const pdf=await task.promise;assert.equal(pdf.numPages,7);const page=await pdf.getPage(1),render=page.render.bind(page);page.render=(...args)=>{pageRenders++;if(retained||pageRenders!==1)throw Error('only one necessary original-only CI render');return render(...args);};assert.equal(page.rotate,0);
 const [list,raw,annotations]=await Promise.all([page.getOperatorList(),page.getTextContent(),page.getAnnotations({intent:'any'})]);
 const raster=rasterBounds(list,OPS),named=namedUprightRasterPlacements(list,OPS),occupied=[...raster,...captureSourceTextGeometry(raw.items).map(previewTextBox),...pdfVectorMarks(list,OPS).map(q=>q.box),...annotations.map(a=>a.rect).filter(a=>Array.isArray(a)&&a.length===4)];
 const descriptors=named.filter(x=>x.anchor[0]>=212&&x.anchor[1]>=630&&x.anchor[2]<=401&&x.anchor[3]<=730).map(x=>[x.operatorIndex,x.width,x.height,...x.anchor.map(v=>Math.round(v*10000))]),serialized=JSON.stringify(descriptors);assert.ok(serialized.length>65536&&serialized.length<=262144);assert.equal(hash(Buffer.from(serialized)),'6978303d9404c03eecca97095a458b0459b511787ec94a04fb19fb9e8c9d2844');
 let current=true;const args={source,edition,page:1,named,raster,current:()=>current},proof=await bindCompositeWordmarkArtwork(args);assert.ok(proof?.current(),'actual immutable source composite owner');
 assert.equal(proof.compositeOwnerCount,2319);assert.equal(proof.sourceOnly,true);assert.equal(proof.paintAuthority,false);assert.equal(proof.saveAuthority,false);occupied.push(proof.anchor);
 const H=1200,cv=page.getViewport({scale:H/page.getViewport({scale:1}).height}),W=Math.ceil(cv.width);assert.deepEqual([W,Math.ceil(cv.height)],[928,H]);
 const before=createCanvas(W,H),host=createCanvas(W,H),g=host.getContext('2d');
 if(retained){
  const beforeBytes=await readFile(beforePath),hostBytes=await readFile(hostPath);
  assert.equal(hash(beforeBytes),'e726262f1a7ed08117fb091bca3c920135422576c7381769cb4674073a3c3e36');assert.equal(hash(hostBytes),'2b78b11b542747c33cc6c64896783ca4f7d36d4f39dacd87435c96f83275134c');
  const [bi,hi]=await Promise.all([loadImage(beforeBytes),loadImage(hostBytes)]);assert.deepEqual([bi.width,bi.height,hi.width,hi.height],[W,H,W,H]);before.getContext('2d').drawImage(bi,0,0);g.drawImage(hi,0,0);
 }else{
  // Hosted CI has the same pinned public source, not the retained private
  // acceptance frames. One genuine original-only render supplies both
  // immutable source and initial current host; never render a second page.
  await page.render({canvas:before,canvasContext:before.getContext('2d'),viewport:cv,background:'white'}).promise;
  g.drawImage(before,0,0);
 }
 const family='"PingFang TC","Microsoft JhengHei","Noto Sans CJK TC",sans-serif',measure=(text,size)=>{g.font='bold '+size+'px '+family;return g.measureText(text);};
 const fit=planAdjacentWordmarkCaption({proof,occupied,pageBounds:page.view,measure});assert.ok(fit,'actual adjacent 3-line vacancy');
 const [l,b,r,t]=fit.box,[x0,y0]=cv.convertToViewportPoint(l,t),[x1,y1]=cv.convertToViewportPoint(r,b),box=[Math.floor(x0),Math.floor(y0),Math.ceil(x1),Math.ceil(y1)], [L,T,R,B]=box;
 const overlap=(a,b)=>Math.min(a[2],b[2])>Math.max(a[0],b[0])&&Math.min(a[3],b[3])>Math.max(a[1],b[1]);
 assert.ok(!occupied.some(q=>overlap(fit.box,q)),'no selected target over any source native/raster/vector/annotation owner');assert.ok(L>=0&&T>=0&&R<=W&&B<=H&&R>L&&B>T);
 assert.ok(before.getContext('2d').getImageData(L,T,R-L,B-T).data.every(n=>n===255),'actual original adjacent box opaque white');assert.ok(g.getImageData(L,T,R-L,B-T).data.every(n=>n===255),'actual retained current host adjacent box opaque white');
 assert.ok(scopedCjkGlyphCoverage(createCanvas),'actual Han font renders');assert.deepEqual(fit.rows.map(r=>r.translation),['豐美國際','Wilshire 污染管制部','清潔關鍵表面']);
 const scale=3,c=createCanvas(Math.ceil((r-l)*scale),Math.ceil((t-b)*scale)),cg=c.getContext('2d');cg.font='bold '+fit.size*scale+'px '+family;cg.textAlign='center';cg.textBaseline='middle';for(const [i,row]of fit.rows.entries()){cg.fillStyle=row.ink;cg.fillText(row.translation,c.width/2,c.height*(i+.5)/3);}
 const alpha=cg.getImageData(0,0,c.width,c.height).data,linePixels=fit.rows.map((_,i)=>{let n=0;for(let y=Math.floor(i*c.height/3);y<Math.floor((i+1)*c.height/3);y++)for(let x=0;x<c.width;x++)if(alpha[(y*c.width+x)*4+3])n++;return n;});assert.ok(linePixels.every(n=>n>=50));
 const prior=g.getImageData(0,0,W,H).data;g.drawImage(c,L,T,R-L,B-T);const after=g.getImageData(0,0,W,H).data;let changed=0,outside=0,protectedChanged=0;
 const [a,b0,d,e]=proof.anchor,[ax0,ay0]=cv.convertToViewportPoint(a,e),[ax1,ay1]=cv.convertToViewportPoint(d,b0),logo=[Math.floor(ax0),Math.floor(ay0),Math.ceil(ax1),Math.ceil(ay1)];
 for(let i=0;i<after.length;i+=4)if(after.subarray(i,i+4).some((v,j)=>v!==prior[i+j])){changed++;const x=i/4%W,y=Math.floor(i/4/W);if(x<L||x>=R||y<T||y>=B)outside++;if(x>=logo[0]&&x<logo[2]&&y>=logo[1]&&y<logo[3])protectedChanged++;}
 assert.ok(changed>100);assert.equal(outside,0);assert.equal(protectedChanged,0);
 assert.equal(await bindCompositeWordmarkArtwork({...args,source:source.slice(0,source.byteLength-1)}),null);const descriptor=structuredClone(named);const actual=descriptor.find(x=>x.anchor[0]>=212&&x.anchor[1]>=630&&x.anchor[2]<=401&&x.anchor[3]<=730);assert.ok(actual);actual.width++;assert.equal(await bindCompositeWordmarkArtwork({...args,named:descriptor}),null);
 current=false;assert.equal(proof.current(),false);assert.equal(planAdjacentWordmarkCaption({proof,occupied,pageBounds:page.view,measure}),null);assert.equal(pageRenders,retained?0:1);
 console.log(JSON.stringify({edition,ownerCount:proof.compositeOwnerCount,descriptorBytes:Buffer.byteLength(serialized),anchor:proof.anchor,captionBox:fit.box,pixelBox:box,fontPoints:fit.size,linePixels,changed,outside,protectedChanged,pageRenders,ocrCalls:0,modelCalls:0,retainedOriginalAndHost:retained,sourceOnly:true}));
}finally{await task.destroy();}

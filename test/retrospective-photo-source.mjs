// Actual retained source proof: source files and prior real frame folder are explicit
// inputs. Does not call PDF page.render, OCR, model, resave or retranslate.
import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';import {join} from 'node:path';import {createHash} from 'node:crypto';import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';import {createCanvas,loadImage} from '@napi-rs/canvas';
import review from '../src/retrospective-photo-reading-fo25-33.json' with {type:'json'};
import {rasterBounds} from '../src/pdf-image-bounds.mjs';
import {sourceGraphicInventory} from '../src/source-graphic-inventory.mjs';
import {readRetrospectiveReviewedPhotoDisposition} from '../src/retrospective-photo-reading.mjs';
const hash=b=>createHash('sha256').update(b).digest('hex');
const [sourceDir,framesDir]=process.argv.slice(2);assert.ok(sourceDir&&framesDir,'explicit exact retained originals/frame directory required');
const records=[];
for(const id of new Set(review.entries.map(e=>e.id))){
 const rows=review.entries.filter(e=>e.id===id),bytes=new Uint8Array(await readFile(join(sourceDir,id+'.pdf'))),edition=hash(bytes);
 assert.equal(edition,rows[0].edition);assert.equal(bytes.length,rows[0].sourceBytes);
 const task=getDocument({data:bytes.slice(),isImageDecoderSupported:false,isOffscreenCanvasSupported:false,verbosity:VerbosityLevel.ERRORS});
 try{const d=await task.promise;assert.equal(d.numPages,rows[0].pageCount);
 for(const e of rows){
  const pg=await d.getPage(e.page),[list,raw,annotations]=await Promise.all([pg.getOperatorList(),pg.getTextContent(),pg.getAnnotations({intent:'any'})]);
  assert.equal(pg.rotate,0);assert.deepEqual(pg.view,e.view);
  const paints=[],named=[];const raster=rasterBounds(list,OPS,{onRasterPaint:x=>paints.push(x),onUprightNamed:x=>named.push(x)}),inventory=sourceGraphicInventory(list,OPS,raster,paints,annotations.length,{items:raw.items,viewBox:pg.view,rotation:pg.rotate});
  const doc={fileDigest:edition,graphicInventoryAt:()=>inventory,rasterAt:()=>raster,namedRasterOwnersAt:()=>named};assert.ok(readRetrospectiveReviewedPhotoDisposition(doc,e.page,{bytes:bytes.length}));
  const before=await readFile(join(framesDir,e.originalPNGSHA+'.png')),after=await readFile(join(framesDir,e.actualOutputPNGSHA+'.png'));assert.equal(hash(before),e.originalPNGSHA);assert.equal(hash(after),e.actualOutputPNGSHA);
  const [b,a]=await Promise.all([loadImage(before),loadImage(after)]);assert.equal(a.width,b.width);assert.equal(a.height,b.height);const c=createCanvas(b.width,b.height),g=c.getContext('2d');g.drawImage(b,0,0);const original=g.getImageData(0,0,c.width,c.height).data;g.clearRect(0,0,c.width,c.height);g.drawImage(a,0,0);const translated=g.getImageData(0,0,c.width,c.height).data,scale=b.height/pg.view[3];let count=0,area=0;
  for(const o of e.objects){
   const p=named.find(q=>q.operatorIndex===o.operatorIndex);assert.ok(p);assert.equal(p.width,o.width);assert.equal(p.height,o.height);assert.deepEqual(p.anchor,o.box);
   const im=await new Promise(resolve=>(p.name.startsWith('g_')?pg.commonObjs:pg.objs).get(p.name,resolve));assert.equal(im.ref,o.ref);assert.equal(im.width,o.width);assert.equal(im.height,o.height);const n=o.width*o.height;let rgba;if(im.data?.length===n*4)rgba=new Uint8Array(im.data);else if(im.data?.length===n*3){rgba=new Uint8Array(n*4);for(let i=0;i<n;i++){rgba.set(im.data.subarray(3*i,3*i+3),4*i);rgba[4*i+3]=255;}}assert.ok(rgba);assert.equal(hash(rgba),o.rgbaSHA);
   const [l,low,r,top]=o.box,x0=Math.ceil(l*scale+2),x1=Math.floor(r*scale-2),y0=Math.ceil((pg.view[3]-top)*scale+2),y1=Math.floor((pg.view[3]-low)*scale-2);
   for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){const i=(y*c.width+x)*4;for(let k=0;k<4;k++)assert.equal(original[i+k],translated[i+k],id+' page '+e.page+' original artwork pixel changed');}
   assert.equal((x1-x0)*(y1-y0),o.actualInteriorComparedPixels);area+=(x1-x0)*(y1-y0);count++;
  }
  records.push({id,page:e.page,sourceSHA:edition,original:e.originalPNGSHA,actual:e.actualOutputPNGSHA,objects:count,photoPixels:area,changed:0,semanticHeld:e.semanticHeldBodyOrdinals});
 }
 }finally{await task.destroy();}
}
console.log(JSON.stringify({pageRenders:0,ocrCalls:0,modelCalls:0,records,accepted:records.filter(r=>!r.semanticHeld.length).length}));

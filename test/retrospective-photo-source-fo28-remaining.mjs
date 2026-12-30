// Independent exact original bitmap and optional retained frame-pair replay.
// No page.render, OCR, model, original retrieval, or Save.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {createCanvas,loadImage} from '@napi-rs/canvas';
import review from '../src/retrospective-photo-reading-fo28-remaining.json' with {type:'json'};
import {rasterBounds} from '../src/pdf-image-bounds.mjs';
import {sourceGraphicInventory} from '../src/source-graphic-inventory.mjs';
const H=b=>createHash('sha256').update(b).digest('hex');
const [sourceDir,...inputs]=process.argv.slice(2);assert.ok(sourceDir);
const frameDirs=inputs.filter(x=>!x.startsWith('--frame=')),explicitFrames=new Map();
for(const arg of inputs.filter(x=>x.startsWith('--frame='))){const value=await readFile(arg.slice(8));explicitFrames.set(H(value),value);}
const replay=frameDirs.length>0||explicitFrames.size>0;
async function frame(sha){if(explicitFrames.has(sha))return explicitFrames.get(sha);for(const d of frameDirs){try{return await readFile(join(d,sha+'.png'));}catch(e){if(e.code!=='ENOENT')throw e;}}throw Error('exact retained frame missing '+sha);}
const expected=[['foamtec-28',2,2,[]],['foamtec-28',5,1,[]],['foamtec-21',2,23,[9]],['foamtec-21',5,16,[13,15]],['foamtec-27',5,4,[]],['foamtec-27',7,6,[0,1,2,3]],['foamtec-18',3,4,[6]],['foamtec-18',4,4,[0,1,2]]];
assert.deepEqual(review.entries.map(e=>[e.id,e.page,e.objects.length,e.semanticHeldBodyOrdinals]),expected);
const records=[];
for(const id of new Set(review.entries.map(e=>e.id))){
 const rows=review.entries.filter(e=>e.id===id),bytes=new Uint8Array(await readFile(join(sourceDir,id+'.pdf'))),edition=H(bytes);assert.equal(edition,rows[0].edition);assert.equal(bytes.length,rows[0].sourceBytes);
 const task=getDocument({data:bytes.slice(),isImageDecoderSupported:false,isOffscreenCanvasSupported:false,verbosity:VerbosityLevel.ERRORS});
 try{const d=await task.promise;assert.equal(d.numPages,rows[0].pageCount);
  for(const e of rows){const pg=await d.getPage(e.page),[list,raw,annotations]=await Promise.all([pg.getOperatorList(),pg.getTextContent(),pg.getAnnotations({intent:'any'})]);assert.equal(pg.rotate,0);assert.deepEqual(pg.view,e.view);
   const paints=[],named=[],raster=rasterBounds(list,OPS,{onRasterPaint:x=>paints.push(x),onUprightNamed:x=>named.push(x)}),inventory=sourceGraphicInventory(list,OPS,raster,paints,annotations.length,{items:raw.items,viewBox:pg.view,rotation:pg.rotate});
   assert.equal(inventory.annotation,false);assert.equal(inventory.annotationUnknown,false);assert.equal(inventory.unboundRaster,false);assert.equal(inventory.rasterCount,e.objects.length);assert.equal(named.length,e.objects.length);assert.equal(raster.length,e.objects.length);
   assert.equal(e.sourceOnly,true);assert.equal(e.semanticApproved,false);assert.equal(e.paintAuthority,false);assert.equal(e.saveAuthority,false);
   let original,translated,width,scale;if(replay){const before=await frame(e.originalPNGSHA),after=await frame(e.actualOutputPNGSHA);assert.equal(H(before),e.originalPNGSHA);assert.equal(H(after),e.actualOutputPNGSHA);const [b,a]=await Promise.all([loadImage(before),loadImage(after)]);assert.equal(a.width,b.width);assert.equal(a.height,b.height);const c=createCanvas(b.width,b.height),g=c.getContext('2d');g.drawImage(b,0,0);original=g.getImageData(0,0,c.width,c.height).data;g.clearRect(0,0,c.width,c.height);g.drawImage(a,0,0);translated=g.getImageData(0,0,c.width,c.height).data;width=c.width;scale=c.height/pg.view[3];c.width=0;c.height=0;}
   let area=0;
   for(const o of e.objects){const p=named.find(q=>q.operatorIndex===o.operatorIndex);assert.ok(p);assert.equal(p.width,o.width);assert.equal(p.height,o.height);assert.deepEqual(p.anchor,o.box);assert.equal(raster.filter(r=>JSON.stringify(r)===JSON.stringify(o.box)).length,1);
    const im=await new Promise(resolve=>(p.name.startsWith('g_')?pg.commonObjs:pg.objs).get(p.name,resolve));assert.equal(im.ref,o.ref);assert.equal(im.width,o.width);assert.equal(im.height,o.height);const n=o.width*o.height;let rgba;if(im.data?.length===n*4)rgba=new Uint8Array(im.data);else if(im.data?.length===n*3){rgba=new Uint8Array(n*4);for(let i=0;i<n;i++){rgba.set(im.data.subarray(3*i,3*i+3),4*i);rgba[4*i+3]=255;}}assert.ok(rgba);assert.equal(H(rgba),o.rgbaSHA);assert.ok(rgba.every((v,i)=>i%4!==3||v===255));assert.equal(o.opaque,true);assert.equal(o.actualInteriorChangedPixels,0);
    if(replay){const [l,low,r,top]=o.box,x0=Math.ceil(l*scale+2),x1=Math.floor(r*scale-2),y0=Math.ceil((pg.view[3]-top)*scale+2),y1=Math.floor((pg.view[3]-low)*scale-2);assert.equal((x1-x0)*(y1-y0),o.actualInteriorComparedPixels);for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){const i=(y*width+x)*4;for(let k=0;k<4;k++)assert.equal(original[i+k],translated[i+k]);}}
    area+=o.actualInteriorComparedPixels;
   }
   records.push({id,page:e.page,edition,objects:e.objects.length,actualPhotoPixels:area,semanticOrVisibleBodyHeld:e.semanticHeldBodyOrdinals});pg.cleanup();
  }
 }finally{await task.destroy();}
}
console.log(JSON.stringify({pageRenders:0,modelCalls:0,ocrCalls:0,retainedFrameReplay:replay,records}));

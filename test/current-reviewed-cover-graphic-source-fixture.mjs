// Actual original cover source proof: no rendering, model, OCR, or Save.
// The vector inventory and raw artwork are independently authenticated.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import known from '../src/current-reviewed-cover-graphic-source.json' with {type:'json'};
import {rasterBounds} from '../src/pdf-image-bounds.mjs';
import {sourceGraphicInventory} from '../src/source-graphic-inventory.mjs';
import * as r from '../src/public-embedded-image-draft-reading.mjs';
const H=x=>createHash('sha256').update(x).digest('hex'),dir=process.argv[2];assert.ok(dir);
const by=new Map(Object.entries(OPS).map(([k,v])=>[v,k])),records=[];
for(const e of known.entries){
 const bytes=new Uint8Array(await readFile(join(dir,e.id+'.pdf')));assert.equal(H(bytes),e.edition);assert.equal(bytes.length,e.sourceBytes);
 const task=getDocument({data:bytes.slice(),disableFontFace:true,useSystemFonts:false,isImageDecoderSupported:false,isOffscreenCanvasSupported:false,verbosity:VerbosityLevel.ERRORS});
 try{
  const pdf=await task.promise;assert.equal(pdf.numPages,e.pageCount);const pg=await pdf.getPage(e.page),[list,raw,annotations]=await Promise.all([pg.getOperatorList(),pg.getTextContent(),pg.getAnnotations({intent:'any'})]);
  const paints=[],named=[],raster=rasterBounds(list,OPS,{onRasterPaint:x=>paints.push(x),onUprightNamed:x=>named.push(x)}),inventory=sourceGraphicInventory(list,OPS,raster,paints,annotations.length,{items:raw.items,viewBox:pg.view,rotation:pg.rotate});
  assert.deepEqual(inventory,e.inventory);
  const vectors=list.fnArray.map((f,i)=>({i,fn:by.get(f),args:list.argsArray[i]})).filter(q=>['constructPath','clip','eoClip'].includes(q.fn));
  assert.equal(H(JSON.stringify(vectors)),e.vectorReview.sourcePathSHA);assert.equal(vectors.filter(q=>q.fn==='constructPath').length,e.vectorReview.count);
  for(const o of e.owners){const p=named.find(x=>x.operatorIndex===o.operatorIndex);assert.ok(p);assert.equal(p.width,o.width);assert.equal(p.height,o.height);assert.deepEqual(p.anchor,o.box);
   const im=await new Promise(resolve=>(p.name.startsWith('g_')?pg.commonObjs:pg.objs).get(p.name,resolve)),n=o.width*o.height;let rgba;
   if(im.data?.length===n*4)rgba=new Uint8Array(im.data);else if(im.data?.length===n*3){rgba=new Uint8Array(n*4);for(let i=0;i<n;i++){rgba.set(im.data.subarray(3*i,3*i+3),4*i);rgba[4*i+3]=255;}}
   assert.ok(rgba);assert.equal(H(rgba),o.rgbaSHA);assert.ok(rgba.every((v,i)=>i%4!==3||v===255));
  }
  const sections=Array.from({length:e.pageCount},(_,i)=>({p:i+1,view:{rotation:pg.rotate}})),doc={fileDigest:e.edition,sections,rasterAt:()=>raster,namedRasterOwnersAt:()=>named,graphicInventoryAt:()=>inventory},args={doc,page:e.page,bytes:bytes.length,current:()=>true};
  const prior=r.readBundledEmbeddedImageDraftPage({...args,allowUnmatched:true});assert.ok(prior);
  const wordmark=r.projectKnownAdjacentWordmarkReading({...args,section:prior.section}),product=r.projectKnownAdjacentProductReading({...args,section:wordmark});
  assert.equal(product.imageReview.graphicSourceUnknown,1);const result=r.projectReviewedCoverGraphicSource({...args,section:product});assert.equal(result.imageReview.graphicSourceUnknown,0,e.id);
  assert.equal(result.imageReview.unplaced,product.imageReview.unplaced);assert.deepEqual(result.lines,product.lines);assert.deepEqual(result.result,product.result);
  records.push({id:e.id,page:e.page,edition:e.edition,owners:e.owners.length,labels:result.lines.length,sourceUnknown:0,unplaced:result.imageReview.unplaced});
 }finally{await task.destroy();}
}
console.log(JSON.stringify({records,sourceOnly:true,pageRenders:0,ocrCalls:0,modelCalls:0}));

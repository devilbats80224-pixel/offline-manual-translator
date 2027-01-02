// Original metadata only: verify actual source path ownership, no OCR, render,
// model, frame reuse or output acceptance. The private original stays local.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {extractNativePdfPageText} from '../src/native-page-text.mjs';
import {rasterBounds} from '../src/pdf-image-bounds.mjs';
import {sourceGraphicInventory,readReviewedMixedPhotoPathFingerprint} from '../src/source-graphic-inventory.mjs';
import {readExactReviewedMixedPhotoSource} from '../src/retrospective-photo-reading.mjs';
import {readFreshReviewedGraphicSource} from '../src/fresh-reviewed-graphic-source.mjs';
const H=x=>createHash('sha256').update(x).digest('hex');assert.ok(process.argv.length>2);
for(const input of process.argv.slice(2)){const bytes=await readFile(input),edition=H(bytes),fo25=edition==='b77de5a6d48c50b209f2e2e325d121d181bf1f6c906e74eb5fbce2162891e7a3';assert.ok(fo25||edition==='9c0cd91bef50a834fa9d6a4d501840527ef10d81ce1041571d9ec88535e9c784');
const task=getDocument({data:new Uint8Array(bytes),disableFontFace:true,useSystemFonts:false,verbosity:VerbosityLevel.ERRORS,isEvalSupported:false}),results=[];
try{const pdf=await task.promise;assert.equal(pdf.numPages,fo25?8:7);
 for(const page of fo25?[3,4,6,7]:[5]){
  const pg=await pdf.getPage(page),[raw,list,annotations]=await Promise.all([pg.getTextContent(),pg.getOperatorList(),pg.getAnnotations({intent:'any'})]),view=pg.getViewport({scale:1}),native=(await extractNativePdfPageText({pg,raw,view,p:page,OPS})).section,sections=Array.from({length:pdf.numPages},(_,i)=>i===page-1?native:{p:i+1});
  const named=[],paint=[];const raster=rasterBounds(list,OPS,{onUprightNamed:n=>named.push(n),onRasterPaint:n=>paint.push(n)}),inventory=sourceGraphicInventory(list,OPS,raster,paint,annotations.length,{items:raw.items,viewBox:view.viewBox,rotation:view.rotation,annotations,edition,page});
  const doc={fileDigest:edition,sections,graphicInventoryAt:()=>inventory,rasterAt:()=>raster,namedRasterOwnersAt:()=>named},req={doc,page,bytes:bytes.length,current:()=>true,overridden:()=>false};
  const path=readReviewedMixedPhotoPathFingerprint(inventory,edition,page),proof=readExactReviewedMixedPhotoSource(doc,page,bytes.length,inventory),reading=readFreshReviewedGraphicSource(req);
  assert.ok(path&&proof?.current()&&reading?.current());assert.equal(path.pathCount,({3:21,4:24,5:24,6:41,7:27})[page]);assert.deepEqual(proof.retrospectiveBodySemanticHold,page===7?[13,14]:[]);const count=page===6?3:4;assert.deepEqual(reading.section.imageReview,{images:count,labels:0,uncertain:0,untranslated:0,unplaced:0,graphicSourceUnknown:0});assert.equal(reading.paintAuthority,false);assert.equal(reading.saveAuthority,false);
  assert.equal(readExactReviewedMixedPhotoSource(doc,page,bytes.length+1,inventory),null);assert.equal(readExactReviewedMixedPhotoSource({...doc,fileDigest:'0'.repeat(64)},page,bytes.length,inventory),null);assert.equal(readExactReviewedMixedPhotoSource({...doc,graphicInventoryAt:()=>({...inventory})},page,bytes.length,{...inventory}),null);
  for(const replacement of [named.slice(1),[...named,named[0]],named.map((n,i)=>i? n:{...n,operatorIndex:n.operatorIndex+1})])assert.equal(readExactReviewedMixedPhotoSource({...doc,namedRasterOwnersAt:()=>replacement},page,bytes.length,inventory),null);
  assert.equal(readFreshReviewedGraphicSource({...req,current:()=>false}),null);
  const original=native.units[0].orig;native.units[0].orig=native.units[0].text=original+' changed';assert.equal(proof.current(),false);assert.equal(reading.current(),false);native.units[0].orig=native.units[0].text=original;assert.equal(proof.current(),false);
  const copy={...list,fnArray:list.fnArray.slice(),argsArray:list.argsArray.slice()},index=copy.fnArray.indexOf(OPS.constructPath);copy.argsArray[index]=[];
  const changed=sourceGraphicInventory(copy,OPS,raster,paint,annotations.length,{items:raw.items,viewBox:view.viewBox,rotation:view.rotation,annotations,edition,page});assert.equal(readReviewedMixedPhotoPathFingerprint(changed,edition,page),null);
  results.push({page,paths:path.pathCount,rasterOwners:count,labels:0});pg.cleanup();
 }
}finally{await task.destroy();}
console.log(JSON.stringify({sourceSHA:edition,results,pageRenders:0,ocrCalls:0,modelCalls:0}));
}

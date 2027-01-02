// Actual original source metadata only. No recognition, rendering, prior
// output, archive mount or model. The same fresh runtime source routine
// uses current full original owner inventory and exact approved target.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import compact from '../src/compact-wordmark-original-role.json' with {type:'json'};
import {extractNativePdfPageText} from '../src/native-page-text.mjs';
import {rasterBounds} from '../src/pdf-image-bounds.mjs';
import {sourceGraphicInventory} from '../src/source-graphic-inventory.mjs';
import {readCompactReviewedWordmarkOriginalSource} from '../src/public-embedded-image-draft-reading.mjs';
import {hasFreshReviewedGraphicSourcePage,readFreshReviewedGraphicSource,readFreshReviewedGraphicSourceCoverage} from '../src/fresh-reviewed-graphic-source.mjs';
import {adjacentWordmarkRows} from '../src/reviewed-adjacent-wordmark.mjs';
const H=data=>createHash('sha256').update(data).digest('hex');
assert.ok(process.argv.length>2);
for(const file of process.argv.slice(2)){
 const source=await readFile(file),edition=H(source),e=compact.entries.find(x=>x.edition===edition&&x.page===1);assert.ok(e);
 const task=getDocument({data:new Uint8Array(source),verbosity:VerbosityLevel.ERRORS});
 try{
  const pdf=await task.promise,pg=await pdf.getPage(1),view=pg.getViewport({scale:1}),raw=await pg.getTextContent(),list=await pg.getOperatorList(),annotations=await pg.getAnnotations({intent:'any'}),named=[],receipts=[];
  assert.equal(pdf.numPages,e.pageCount);
  const {section}=await extractNativePdfPageText({pg,raw,view,p:1,OPS,operatorList:list}),raster=rasterBounds(list,OPS,{onUprightNamed:q=>named.push(q),onRasterPaint:r=>receipts.push(r)});
  const inventory=sourceGraphicInventory(list,OPS,raster,receipts,annotations.length,{annotations,items:raw.items,viewBox:view.viewBox,rotation:view.rotation}),sections=Array.from({length:pdf.numPages},(_,i)=>i===0?section:{p:i+1});
  const doc={fileDigest:edition,sections,graphicInventoryAt:()=>inventory,namedRasterOwnersAt:()=>named,rasterAt:()=>raster};
  let active=true,blocked=false;const args={doc,page:1,bytes:source.length,current:()=>active,overridden:()=>blocked,revision:['actual-source']};
  assert.ok(hasFreshReviewedGraphicSourcePage(edition,1));const result=readCompactReviewedWordmarkOriginalSource(args);assert.ok(result?.current());
  const clocks=(e.originalClockRows??[]).map(c=>c.text),rows=[...clocks,...adjacentWordmarkRows.map(r=>r.source)];assert.deepEqual(result.section.lines,rows);assert.deepEqual(result.section.result,[...clocks,...adjacentWordmarkRows.map(r=>r.translation)]);assert.deepEqual(result.rows.filter(r=>r.literal).map(r=>r.source),clocks);assert.equal(result.section.imageReview.graphicSourceUnknown,0);assert.equal(result.section.imageReview.unplaced,3);
  assert.equal(result.paintAuthority,false);assert.equal(result.saveAuthority,false);assert.equal(result.automaticStore,false);
  const fresh=readFreshReviewedGraphicSource(args);assert.ok(fresh?.current());assert.deepEqual(fresh.section.lines,rows);assert.ok(readFreshReviewedGraphicSourceCoverage(fresh.section,{doc,page:1,revision:args.revision})?.current());
  assert.equal(readCompactReviewedWordmarkOriginalSource({...args,bytes:source.length+1}),null);
  assert.equal(readCompactReviewedWordmarkOriginalSource({...args,doc:{...doc,fileDigest:'0'.repeat(64)}}),null);
  assert.equal(readCompactReviewedWordmarkOriginalSource({...args,doc:{...doc,namedRasterOwnersAt:()=>named.slice(1)}}),null);
  assert.equal(readCompactReviewedWordmarkOriginalSource({...args,doc:{...doc,rasterAt:()=>[...raster,raster[0]]}}),null);
  assert.equal(readCompactReviewedWordmarkOriginalSource({...args,doc:{...doc,graphicInventoryAt:()=>({...inventory,annotationUnknown:true})}}),null);
  blocked=true;assert.equal(result.current(),false);assert.equal(fresh.current(),false);assert.equal(readCompactReviewedWordmarkOriginalSource(args),null);blocked=false;assert.equal(result.current(),false);
  const next=readCompactReviewedWordmarkOriginalSource(args);assert.ok(next?.current());const old=named[0].anchor[0];named[0].anchor[0]++;assert.equal(next.current(),false);named[0].anchor[0]=old;assert.equal(next.current(),false);
  console.log(JSON.stringify({edition,rows:rows.length,currentOwners:named.length,vector:inventory.vector,sourceOnly:true,paintAuthority:false,saveAuthority:false}));
 }finally{await task.destroy();}
}

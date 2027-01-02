import test from 'node:test';import assert from 'node:assert/strict';import {registerHooks} from 'node:module';import {readFile} from 'node:fs/promises';
import source from '../src/current-photo-source-reading-a1-third.json' with{type:'json'};
const packs=JSON.parse(await readFile(new URL('../src/public-draft-result-pack.json',import.meta.url)));
const hook=registerHooks({load(url,ctx,next){if(url.endsWith('/src/public-draft-result-pack.json'))return{format:'json',source:'[]',shortCircuit:true};if(url.endsWith('/src/recovered-reviewed-preview-data.mjs'))return{format:'module',source:'export default Object.freeze([]);',shortCircuit:true};if(url.endsWith('/src/public-embedded-image-draft-catalog.json'))return{format:'json',source:JSON.stringify({schema:'public-exact-embedded-image-reading-v1',semanticApproved:false,automaticStore:false,paintAuthority:false,pages:[],assets:[],legacyWordmarkFullSourceReviews:[]}),shortCircuit:true};return next(url,ctx);}});
const f=await import('../src/fresh-reviewed-graphic-source.mjs');hook.deregister();
function fixture(id,page){
 const e=source.entries.find(e=>e.id===id&&e.page===page),p=packs.find(p=>p.id===id),sections=structuredClone(p.nativeSkeleton),raster=e.objects.map(o=>o.box.slice()),named=e.objects.map(o=>({operatorIndex:o.operatorIndex,width:o.width,height:o.height,anchor:o.box.slice()})),inventory={...e.inventory},doc={fileDigest:e.edition,sections,rasterAt:()=>raster,namedRasterOwnersAt:()=>named,graphicInventoryAt:()=>inventory};return {e,doc,raster,named,inventory,req:{doc,page,bytes:e.sourceBytes,current:()=>true,overridden:()=>false,revision:[1]}};
}
test('the exact previously reviewed institution and original catalogue scope stay in the fresh product after historical raw catalogues are stripped',()=>{
 for(const [id,page,labels] of [['uic-kla-p7',7,1],['foamtec-05',1,3],['foamtec-10',2,1]]){
  const x=fixture(id,page),r=f.readFreshReviewedGraphicSource(x.req);assert.ok(r?.current(),id);assert.equal(r.section.imageReview.labels,labels);assert.equal(r.section.imageReview.graphicSourceUnknown,0);assert.equal(r.paintAuthority,false);assert.equal(r.saveAuthority,false);
  const coverage=f.readFreshReviewedGraphicSourceCoverage(r.section,{doc:x.doc,page,revision:[1]});assert.ok(coverage?.current());assert.equal(coverage.reviewedCount,x.e.objects.length);
  if(id==='uic-kla-p7'){assert.deepEqual(r.section.lines,['UIC Nanotechnology UNIVERSITY OF ILLINOIS AT CHICAGO Core Facility COLLEGE OF ENGINEERING']);assert.deepEqual(r.section.result,['伊利諾大學芝加哥分校（UIC） 工程學院奈米科技核心設施']);assert.equal(f.readFreshReviewedGraphicNotes(r.section,{doc:x.doc,page}).groups.length,1);}
  if(id==='foamtec-10'){assert.deepEqual(r.section.lines,['TOP']);assert.equal(f.hasFreshReviewedAdjacentBulkSourcePage(x.e.edition,page),true);assert.equal(f.readFreshReviewedUISourceCoveredClaims(r.section,{doc:x.doc,page,revision:[1]})?.claims.length,1);}
  assert.equal(f.readFreshReviewedGraphicSource({...x.req,overridden:()=>true}),null);x.named[0].anchor[0]++;assert.equal(r.current(),false);assert.equal(f.readFreshReviewedGraphicSource(x.req),null);
 }
});
test('the exact PECVD original reviewed expansion is 46 readable rows, with unknown source explicitly still held',async()=>{
 const {currentReviewedPECVDExpandedExpectedReading}=await import('./clean-derived-current-source-proof.mjs');
 const x=fixture('amat-p5000-arizona-pecvd',2),original=x.e.sourceReviewEvidence.sourceGraphicRows,image={lines:original.map(r=>r.source),result:original.map(r=>r.target),unresolved:original.map(()=>false),imageReview:{images:x.e.objects.length,graphicSourceUnknown:0}};
 const revised=currentReviewedPECVDExpandedExpectedReading(image,x.doc,x.e.sourceBytes,2);assert.notEqual(revised,image);assert.equal(revised.lines.length,46);assert.equal(revised.imageReview.graphicSourceUnknown,1);assert.equal(revised.review,true);
 const changed={...image,lines:['foreign',...image.lines.slice(1)]};assert.equal(currentReviewedPECVDExpandedExpectedReading(changed,x.doc,x.e.sourceBytes,2),changed);
 x.named[0].anchor[0]++;assert.equal(currentReviewedPECVDExpandedExpectedReading(image,x.doc,x.e.sourceBytes,2),image);
});

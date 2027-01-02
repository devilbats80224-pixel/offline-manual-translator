import test from 'node:test';
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import sources from '../src/current-photo-source-reading-a1-third.json' with {type:'json'};
import compact from '../src/compact-reviewed-ui-original-source.json' with {type:'json'};
import {boundedSourceSHA256 as sha} from '../src/bounded-source-sha.mjs';
const replaced=new Set(),hook=registerHooks({load(url,ctx,next){
 if(url.endsWith('/src/public-embedded-image-draft-catalog.json')){replaced.add('image');return {format:'json',source:JSON.stringify({schema:'public-exact-embedded-image-reading-v1',semanticApproved:false,automaticStore:false,paintAuthority:false,pages:[],assets:[],legacyWordmarkFullSourceReviews:[]}),shortCircuit:true};}
 if(url.endsWith('/src/public-draft-result-pack.json')){replaced.add('body');return {format:'json',source:'[]',shortCircuit:true};}
 if(url.endsWith('/src/recovered-reviewed-preview-data.mjs')){replaced.add('reviewed');return {format:'module',source:'export default Object.freeze([]);',shortCircuit:true};}
 return next(url,ctx);
}});
const fresh=await import('../src/fresh-reviewed-graphic-source.mjs'),{readCompactReviewedUIOriginalSource}=await import('../src/compact-reviewed-ui-original-source.mjs'),{readCompactPECVDOriginalAdjacentSource}=await import('../src/compact-pecvd-original-adjacent-source.mjs'),{publicBulkImageClaims}=await import('../src/public-technical-image-claim.mjs');
hook.deregister();
const revision=['current'];
function fixture(e){
 const sections=Array.from({length:e.pageCount},(_,i)=>({p:i+1,view:{rotation:e.rotation,viewBox:e.view.slice()}})),raster=e.objects.map(o=>o.box.slice()),named=e.objects.map(o=>({operatorIndex:o.operatorIndex,width:o.width,height:o.height,anchor:o.box.slice()})),inventory={...e.inventory};
 const doc={fileDigest:e.edition,sections,rasterAt:()=>raster,namedRasterOwnersAt:()=>named,graphicInventoryAt:()=>inventory};
 return {doc,req:{doc,page:e.page,bytes:e.sourceBytes,current:()=>true,overridden:()=>false,revision},raster,named,inventory};
}
test('all exact fully approved derived source UI records retain original cell custody with no former page archive',()=>{
 assert.deepEqual([...replaced].sort(),['body','image','reviewed']);
 let count=0;
 for(const p of compact.entries){const e=sources.entries.find(x=>x.edition===p.edition&&x.page===p.page),record=readCompactReviewedUIOriginalSource(e);assert.ok(record,p.edition+':'+p.page);assert.equal(record.graphics.length,p.cells.length);count+=record.graphics.length;assert.equal(record.paintAuthority,false);assert.equal(readCompactReviewedUIOriginalSource({...e,sourceBytes:e.sourceBytes+1}),null);}
 assert.equal(count,compact.entries.reduce((n,e)=>n+e.cells.length,0));
});
test('derived archive omission: current Arizona45, PECVD22, Fo34 full logo, Fo35 no independent labels all source exact',()=>{
 for(const [id,page,labels] of [['kla-arizona-p15',6,45],['amat-p5000-arizona-pecvd',1,22],['foamtec-34',1,3],['foamtec-35',4,0]]){
  const e=sources.entries.find(x=>x.id===id&&x.page===page),f=fixture(e),r=fresh.readFreshReviewedGraphicSource(f.req);
  assert.ok(r?.current(),id);assert.equal(r.section.imageReview.labels,labels);assert.equal(r.section.imageReview.graphicSourceUnknown,0);assert.equal(r.paintAuthority,false);assert.equal(r.saveAuthority,false);
  const proof=fresh.readFreshReviewedGraphicSourceCoverage(r.section,{doc:f.doc,page,revision});assert.ok(proof?.current());assert.equal(proof.reviewedCount,e.objects.length);
  if(id==='kla-arizona-p15'||id==='amat-p5000-arizona-pecvd'){const claims=publicBulkImageClaims(e.edition,page,e.rotation),covered=fresh.readFreshReviewedUISourceCoveredClaims(r.section,{doc:f.doc,page,revision});assert.ok(covered?.current());assert.deepEqual(covered.claims,claims);}
  if(id==='amat-p5000-arizona-pecvd'){const claims=publicBulkImageClaims(e.edition,page,0);assert.ok(readCompactPECVDOriginalAdjacentSource(e,claims));assert.equal(readCompactPECVDOriginalAdjacentSource(e,claims.slice(1)),null);}
  assert.equal(fresh.readFreshReviewedGraphicSource({...f.req,bytes:e.sourceBytes+1}),null);f.named[0].operatorIndex++;assert.equal(r.current(),false);assert.equal(fresh.readFreshReviewedGraphicSource(f.req),null);
 }
});
test('Fo29 exact real adjacent photo note no longer requires OCR of preserved product artwork',()=>{
 const page=2,edition='91eb5db343ef5edb6a86c3f819850d2d954cc346af6355730a68e53f92c68cb4',raster=[[305.28,462.42,501.05999999999995,635.22],[139.08,207.66,332.28,373.26]],named=[{operatorIndex:303,width:598,height:528,anchor:raster[0].slice()},{operatorIndex:389,width:590,height:506,anchor:raster[1].slice()}],inventory={rasterCount:2,annotation:false,annotationUnknown:false,unboundRaster:false},doc={fileDigest:edition,sections:Array.from({length:10},(_,i)=>({p:i+1,view:{rotation:0}})),rasterAt:()=>raster,namedRasterOwnersAt:()=>named,graphicInventoryAt:()=>inventory},req={doc,page,bytes:2143457,current:()=>true,overridden:()=>false,revision};
 const out=fresh.readFreshReviewedGraphicSource(req);assert.ok(out?.current());assert.equal(out.section.imageReview.labels,1);assert.equal(out.section.imageReview.unplaced,1);assert.equal(sha(out.section.lines[0]),'a2724306596aa9dbbd0efc0cb4c980acc3e1209ce169df6fa29596dada64f543');assert.equal(fresh.readFreshReviewedGraphicNotes(out.section,{doc,page}).localPhotoClaim.operatorIndex,303);
 const rebound=fresh.rebindRetainedReviewedUISource({...req,retained:structuredClone(out.section)});assert.ok(rebound);assert.deepEqual(rebound.lines,out.section.lines);assert.equal(fresh.readFreshReviewedGraphicSource({...req,overridden:()=>true}),null);named[1].width++;assert.equal(out.current(),false);
});

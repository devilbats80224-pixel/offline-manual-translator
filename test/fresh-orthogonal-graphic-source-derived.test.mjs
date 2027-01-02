import test from 'node:test';
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import orthogonal from '../src/fo04-orthogonal-original-source-review.json' with {type:'json'};
const replaced=new Set(),hook=registerHooks({load(url,ctx,next){
 if(url.endsWith('/src/public-embedded-image-draft-catalog.json')){replaced.add('image');return {format:'json',source:JSON.stringify({schema:'public-exact-embedded-image-reading-v1',semanticApproved:false,automaticStore:false,paintAuthority:false,pages:[],assets:[],legacyWordmarkFullSourceReviews:[]}),shortCircuit:true};}
 if(url.endsWith('/src/public-draft-result-pack.json')){replaced.add('body');return {format:'json',source:'[]',shortCircuit:true};}
 if(url.endsWith('/src/recovered-reviewed-preview-data.mjs'))return {format:'module',source:'export default Object.freeze([]);',shortCircuit:true};
 return next(url,ctx);
}});
const {hasFreshReviewedGraphicSourcePage,readFreshReviewedGraphicSource,readFreshReviewedGraphicSourceCoverage}=await import('../src/fresh-reviewed-graphic-source.mjs');
hook.deregister();
function fixture(e){
 const named=e.owners.map(o=>({operatorIndex:o.operatorIndex,width:o.width,height:o.height,matrix:o.matrix.slice()})),raster=e.owners.map(o=>o.box.slice()),inv=structuredClone(e.inventory),upright=[],sections=Array.from({length:e.pageCount},(_,i)=>({p:i+1,view:{rotation:e.rotation}})),doc={fileDigest:e.edition,sections,rasterAt:()=>raster,namedRasterOwnersAt:()=>upright,orthogonalRasterOwnersAt:()=>named,graphicInventoryAt:()=>inv};
 return {doc,req:{doc,page:e.page,bytes:e.sourceBytes,current:()=>true,overridden:()=>false,revision:[1]},named,raster,inv};
}
test('clean derived orthogonal whole original roles admit every independently reviewed page without historical image/body catalogue',()=>{
 assert.deepEqual([...replaced].sort(),['body','image']);
 for(const e of orthogonal.pages){const f=fixture(e);assert.equal(hasFreshReviewedGraphicSourcePage(e.edition,e.page),true);
  const proof=readFreshReviewedGraphicSource(f.req);assert.ok(proof?.current());assert.equal(proof.section.imageReview.graphicSourceUnknown,0);assert.equal(proof.section.imageReview.labels,3);
  const coverage=readFreshReviewedGraphicSourceCoverage(proof.section,{doc:f.doc,page:e.page,revision:[1]});assert.equal(coverage.reviewedCount,e.owners.length);assert.equal(coverage.complete,true);assert.equal(coverage.paintAuthority,false);assert.equal(coverage.saveAuthority,false);
  f.named[0].matrix[4]++;assert.equal(proof.current(),false);assert.equal(readFreshReviewedGraphicSource(f.req),null);
 }
 for(const page of orthogonal.sourceHeldPages)assert.equal(hasFreshReviewedGraphicSourcePage(orthogonal.edition,page),false);
 const q=fixture(orthogonal.pages[0]);assert.equal(readFreshReviewedGraphicSource({...q.req,overridden:x=>x==='Foamtec International'}),null);q.inv.unboundRaster=true;assert.equal(readFreshReviewedGraphicSource(q.req),null);
});

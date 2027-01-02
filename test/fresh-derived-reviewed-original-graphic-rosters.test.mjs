import test from 'node:test';import assert from 'node:assert/strict';import {registerHooks} from 'node:module';import {readFile} from 'node:fs/promises';
import compact from '../src/compact-reviewed-original-graphic-rosters.json' with {type:'json'};
const draft=JSON.parse(await readFile(new URL('../src/public-draft-result-pack.json',import.meta.url)));
const replaced=new Set(),hook=registerHooks({load(url,ctx,next){
 if(url.endsWith('/src/public-embedded-image-draft-catalog.json')){replaced.add('image');return {format:'json',source:JSON.stringify({schema:'public-exact-embedded-image-reading-v1',semanticApproved:false,automaticStore:false,paintAuthority:false,pages:[],assets:[],legacyWordmarkFullSourceReviews:[]}),shortCircuit:true};}
 if(url.endsWith('/src/public-draft-result-pack.json')){replaced.add('body');return {format:'json',source:'[]',shortCircuit:true};}
 if(url.endsWith('/src/recovered-reviewed-preview-data.mjs'))return {format:'module',source:'export default Object.freeze([]);',shortCircuit:true};return next(url,ctx);
}});
const {hasFreshReviewedGraphicSourcePage,readFreshReviewedGraphicSource,readFreshReviewedGraphicSourceCoverage,readCurrentPreservedUnreadableGraphicSource}=await import('../src/fresh-reviewed-graphic-source.mjs');
const {readCompactReviewedOriginalGraphicRoster}=await import('../src/compact-reviewed-original-graphic-rosters.mjs');hook.deregister();
function fixture(e){
 const pack=draft.find(x=>x.rawSHA===e.edition),sections=structuredClone(pack.nativeSkeleton),raster=e.owners.map(o=>o.box.slice()),named=e.owners.map((o,i)=>({operatorIndex:i+1,width:o.width,height:o.height,anchor:o.box.slice()})),inv={annotation:false,annotationUnknown:false,unboundRaster:false,rasterCount:named.length},req={doc:{fileDigest:e.edition,sections,rasterAt:()=>raster,namedRasterOwnersAt:()=>named,graphicInventoryAt:()=>inv},page:e.page,bytes:e.sourceBytes,revision:[1],current:()=>true,overridden:()=>false};return {req,sections,named,raster,inv,pack};
}
test('independently reviewed original xobject roles and native-duplicate proof survive clean derived source without old page frames',()=>{
 assert.deepEqual([...replaced].sort(),['body','image']);
 for(const e of compact.entries){
  const f=fixture(e),r=readCompactReviewedOriginalGraphicRoster(f.req);assert.ok(r?.current(),f.pack.id+':'+e.page);assert.deepEqual(r.rows.map(x=>[x.source,x.target]),e.rows.map(x=>[x.source,x.target]));assert.equal(r.owners.length,e.owners.length);assert.equal(r.unreadable.length,e.owners.filter(o=>o.role==='original-source-unreadable-preserve').length);assert.equal(r.paintAuthority,false);assert.equal(r.saveAuthority,false);
  if(e.rows.length)assert.equal(readCompactReviewedOriginalGraphicRoster({...f.req,overridden:s=>s===e.rows[0].source}),null);
  const changed=fixture(e),d=e.duplicateRows[0];if(d){changed.sections[e.page-1].units[d.ordinal].orig+='X';assert.equal(readCompactReviewedOriginalGraphicRoster(changed.req),null);}
  f.named[0].anchor[0]++;assert.equal(r.current(),false);assert.equal(readCompactReviewedOriginalGraphicRoster(f.req),null);
 }
});
test('nine newly admitted exact Fo16/Fo09 source rosters use normal shared fresh reader; unreadable source photos keep explicit independent obligation',()=>{
 const group=compact.entries.filter(e=>['9cc7212b','2c5cfee8'].some(p=>e.edition.startsWith(p)));assert.equal(group.length,9);
 for(const e of group){const f=fixture(e),{req}=f;assert.equal(hasFreshReviewedGraphicSourcePage(e.edition,e.page),true);const r=readFreshReviewedGraphicSource(req);assert.ok(r?.current(),f.pack.id+':'+e.page);assert.equal(r.section.imageReview.graphicSourceUnknown,0);assert.equal(r.section.imageReview.labels,e.rows.length);assert.equal(r.paintAuthority,false);
 const p=readFreshReviewedGraphicSourceCoverage(r.section,{doc:req.doc,page:e.page,revision:[1]});assert.ok(p?.current());const unreadable=e.owners.filter(o=>o.role==='original-source-unreadable-preserve').length;
 assert.equal(p.complete,unreadable===0);
 if(unreadable){assert.match(r.section.imageReview.sourceUnreadableNote,/無法可靠辨讀/);assert.equal(r.section.imageReview.sourceUnreadable,unreadable);assert.equal(p.readableComplete,true);assert.equal(readCurrentPreservedUnreadableGraphicSource(r.section,{doc:req.doc,page:e.page})?.owners.length,unreadable);}
 f.inv.unboundRaster=true;assert.equal(r.current(),false);assert.equal(readFreshReviewedGraphicSource(req),null);}
});

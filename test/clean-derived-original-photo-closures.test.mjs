import test from 'node:test';import assert from 'node:assert/strict';import {registerHooks} from 'node:module';import {readFile} from 'node:fs/promises';
import compact from '../src/compact-original-photo-closures.json' with {type:'json'};
import a1 from '../src/current-photo-source-reading-a1.json' with {type:'json'};
import a2 from '../src/current-photo-source-reading-a1-second.json' with {type:'json'};
import a3 from '../src/current-photo-source-reading-a1-third.json' with {type:'json'};
import sole from '../src/current-photo-source-reading-sole.json' with {type:'json'};
import {OPS} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {sourceGraphicInventory} from '../src/source-graphic-inventory.mjs';
const drafts=JSON.parse(await readFile(new URL('../src/public-draft-result-pack.json',import.meta.url))),sources=[...a1.entries,...a2.entries,...a3.entries,...sole.entries];
const seen=new Set(),hook=registerHooks({load(url,ctx,next){if(url.endsWith('/src/recovered-reviewed-preview-data.mjs')){seen.add('raw-old-photo-catalogue-removed');return {format:'module',source:'export default Object.freeze([]);',shortCircuit:true};}if(url.endsWith('/src/public-draft-result-pack.json'))return{format:'json',source:'[]',shortCircuit:true};if(url.endsWith('/src/public-embedded-image-draft-catalog.json'))return{format:'json',source:JSON.stringify({schema:'public-exact-embedded-image-reading-v1',semanticApproved:false,automaticStore:false,paintAuthority:false,pages:[],assets:[],legacyWordmarkFullSourceReviews:[]}),shortCircuit:true};return next(url,ctx);}});
const {readFreshReviewedGraphicSource,readFreshReviewedGraphicSourceCoverage}=await import('../src/fresh-reviewed-graphic-source.mjs');hook.deregister();
function fixture(r){
 const e=sources.find(e=>e.edition===r.edition&&e.page===r.page),p=drafts.find(p=>p.rawSHA===r.edition),sections=structuredClone(p.nativeSkeleton),raster=e.objects.map(o=>o.box.slice()),named=e.objects.map(o=>({operatorIndex:o.operatorIndex,width:o.width,height:o.height,anchor:o.box.slice()}));
 let inventory={...e.inventory};let annotations=[];
 if(inventory.annotation){
  // Exercise the existing actual passive-navigation source proof interface,
  // not a claim that this synthetic destination is the historical URI.
  annotations=Array.from({length:inventory.annotationCount},(_,i)=>({annotationType:2,subtype:'Link',annotationFlags:0,hasAppearance:false,hasOwnCanvas:false,rotation:0,isEditable:false,borderStyle:{width:0},id:'fixture-link-'+i,rect:[10+i*2,10,11+i*2,11],url:'https://example.invalid/reference'}));
  const list={fnArray:[OPS.fill,...raster.map(()=>OPS.paintImageXObject)],argsArray:[[],...raster.map(()=>[])]},receipts=raster.map((_,i)=>({operatorIndex:i+1,malformed:false,expected:1,bound:1}));
  inventory=sourceGraphicInventory(list,OPS,raster,receipts,annotations.length,{annotations,items:[],viewBox:sections[r.page-1].view.viewBox,rotation:0});assert.deepEqual(inventory,e.inventory);
 }
 const doc={fileDigest:r.edition,sections,rasterAt:()=>raster,namedRasterOwnersAt:()=>named,graphicInventoryAt:()=>inventory};
 return {e,doc,sections,named,raster,annotations,req:{doc,page:r.page,bytes:p.rawBytes,current:()=>true,overridden:()=>false,revision:[1]}};
}
test('all independently validated original-photo closures survive actual shared fresh source path with stripped historical frames',()=>{
 assert.ok(seen.has('raw-old-photo-catalogue-removed'));assert.equal(compact.entries.length,27);
 for(const r of compact.entries){
  const f=fixture(r),s=readFreshReviewedGraphicSource(f.req);assert.ok(s?.current(),f.e.id+':'+r.page);assert.equal(s.section.imageReview.graphicSourceUnknown,0);assert.equal(s.paintAuthority,false);assert.equal(s.saveAuthority,false);
  const coverage=readFreshReviewedGraphicSourceCoverage(s.section,{doc:f.doc,page:r.page,revision:[1]});assert.ok(coverage?.current());assert.equal(coverage.reviewedCount,f.e.objects.length);
  if(r.literalRows?.length){assert.deepEqual(s.section.lines,r.literalRows);assert.deepEqual(s.section.result,r.literalRows);assert.equal(readFreshReviewedGraphicSource({...f.req,overridden:()=>true}),null);}
  if(r.nativeRows?.length){const bad=fixture(r);bad.sections[r.page-1].units[r.nativeRows[0].ordinal].orig+='X';assert.equal(readFreshReviewedGraphicSource(bad.req),null);}
  if(f.annotations.length){f.annotations[0].hasAppearance=true;assert.equal(s.current(),false);assert.equal(readFreshReviewedGraphicSource(f.req),null);}else{f.named[0].anchor[0]++;assert.equal(s.current(),false);assert.equal(readFreshReviewedGraphicSource(f.req),null);}
 }
});

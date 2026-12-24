import assert from 'node:assert/strict';
import test from 'node:test';
import {createHash} from 'node:crypto';
import {selectReviewedPageCandidate} from '../src/reviewed-selective-proof.mjs';

const digest=x=>createHash('sha256').update(String(x)).digest('hex');
const visual=Array.from({length:18},(_,i)=>digest(i));
const pack={id:'own-fixture-v1',edition:digest('edition'),distribution:'approved',pages:visual.map(visual=>({visual})),isolatedPages:[8]};
function edited(n,v=digest('different')){const a=visual.slice();a[n-1]=v;return a;}
test('one independent text or figure edit leaves 17 approved ordered graphics without storage',()=>{
 for(const v of [digest('changed text'),digest('changed bitmap')]){
  const proof=edited(8,v), answer=selectReviewedPageCandidate(proof,[pack]);
  assert.equal(answer?.pack,pack);
  assert.equal(answer.changed,8);
  assert.deepEqual(answer.reused,Array.from({length:18},(_,i)=>i+1).filter(x=>x!==8));
 }
});
test('partial proof cannot retarget a different edition through a moved page/cover/shared layout/ambiguity',()=>{
 const shifted=visual.slice();[shifted[6],shifted[7]]=[shifted[7],shifted[6]];
 for(const p of [edited(1),edited(12),edited(8,null),shifted,visual,visual.slice(1),visual.map(x=>digest(x))])
  assert.equal(selectReviewedPageCandidate(p,[pack]),null);
 assert.equal(selectReviewedPageCandidate(edited(8),[pack,{...pack,id:'ambiguous'}]),null);
 assert.equal(selectReviewedPageCandidate(edited(8),[{...pack,isolatedPages:[]}]),null);
 assert.equal(selectReviewedPageCandidate(edited(8),[{...pack,distribution:'draft'}]),null);
});

test('a changed page cannot receive stale body, figure captions, or old procedural data',async()=>{
 const {applyPartialReviewedResult,applyReviewedResult,reviewedResultUnitKey}=await import('../src/reviewed-results-pack.mjs');
 const sections=visual.map((_,i)=>({label:'PDF 第 '+(i+1)+' 頁',units:[{text:'Illustration '+(i+1)}]}));
 const pages=await Promise.all(visual.map(async (visual,i)=>({visual,figureCoverage:i===7||i===8?'reviewed':'none',units:[[await reviewedResultUnitKey(sections[i].units[0].text),'圖解 '+(i+1)]],
  ...(i===7||i===8?{captions:[{box:{x:.1,y:.1,w:.1,h:.1},translation:'圖示標籤 '+(i+1)}]}:{})
 })));
 const approved={...pack,schema:2,revision:'isolated',pages};
 const whole=await applyReviewedResult({source:{id:approved.id,key:approved.edition},sections,packs:[approved],illustratedPages:[8,9],prove:async()=>visual});
 assert.equal(whole.body.filter(Boolean).length,18,'the opted-in pack still reuses every unchanged page via the exact edition path');
 assert.deepEqual(whole.repairs.map(r=>r.page),[8,9]);
 sections[7].units[0].text='Edited illustration';
 const args={sections,packs:[approved],illustratedPages:[8,9],prove:async()=>edited(8),isIndependent:()=>true};
 const result=await applyPartialReviewedResult(args);
 assert.equal(result.changed,8);
 assert.equal(result.body.filter(Boolean).length,17);
 assert.equal(result.body[7],null);
 assert.deepEqual(result.repairs.map(r=>r.page),[9]);
 assert.equal(await applyPartialReviewedResult({...args,isIndependent:()=>false}),null);
 sections[8].units[0].text='Unexpected second changed source';
 assert.equal(await applyPartialReviewedResult(args),null);
});

test('an edition can opt in to reuse four proved pages of a five-page manual, never its changed page',async()=>{
 const {applyPartialReviewedResult,reviewedResultUnitKey}=await import('../src/reviewed-results-pack.mjs');
 const proofs=visual.slice(0,5), sections=proofs.map((_,i)=>({label:'PDF 第 '+(i+1)+' 頁',units:[{text:'Illustration '+(i+1)}]}));
 const pages=await Promise.all(proofs.map(async (visual,i)=>({visual,figureCoverage:'none',units:[[await reviewedResultUnitKey(sections[i].units[0].text),'圖解 '+(i+1)]]})));
 const code='HT179080D';pages[0].units[0]=[pages[0].units[0][0],code,'keep-catalog-conflict'];
 const approved={...pack,schema:2,revision:'short-fixture',pages,isolatedPages:[2]};
 const changed=proofs.slice();changed[1]=digest('changed-second-page');
 sections[1].units[0].text='Revised illustration';
 const args={sections,packs:[approved],prove:async()=>changed,isIndependent:()=>true,catalogConflictFor:u=>u===sections[0].units[0]?code:null};
 const result=await applyPartialReviewedResult(args);
 assert.deepEqual(result?.reused,[1,3,4,5]);
 assert.equal(result.body[1],null);
 assert.deepEqual(result.body[0].unresolved,[true]);
 assert.equal(await applyPartialReviewedResult({...args,catalogConflictFor:()=>code}),null);
 assert.equal(await applyPartialReviewedResult({...args,isIndependent:()=>false}),null);
});

test('exact reviewed figure scope refuses an old raster-only declaration on current vector pages and holds unknown source',async()=>{
 const {applyPartialReviewedResult,applyReviewedResult,reviewedResultUnitKey}=await import('../src/reviewed-results-pack.mjs');
 const {reviewedGraphicScope}=await import('../src/source-graphic-inventory.mjs');
 const sections=visual.map((_,i)=>({p:i+1,label:'PDF 第 '+(i+1)+' 頁',units:[{text:'Illustration '+(i+1)}]}));
 const empty={vector:false,annotation:false,annotationCount:0,annotationUnknown:false,rasterCount:0,tiny:0,unboundRaster:false,needsQuickScan:false};
 const graphic={...empty,vector:true,needsQuickScan:true};
 const native=sections.map((_,i)=>({...graphic,...(i===7||i===8?{rasterCount:1}:{})}));
 const doc={sections,publicFigurePages:[8,9],graphicInventoryAt:p=>native[p-1]};
 const pages=await Promise.all(visual.map(async (v,i)=>({visual:v,figureCoverage:i===7||i===8?'reviewed':'none',units:[[await reviewedResultUnitKey(sections[i].units[0].text),'圖解 '+(i+1)]],
  ...(i===7||i===8?{captions:[{box:{x:.1,y:.1,w:.1,h:.1},translation:'圖示標籤 '+(i+1)}]}:{})
 })));
 const old={...pack,schema:2,revision:'isolated',pages,isolatedPages:[8]};
 const approved={...old,pages:pages.map(p=>({...p,figureCoverage:'reviewed',captions:p.captions??[]}))};
 const scope=reviewedGraphicScope(doc,true);assert.deepEqual(scope.illustratedPages,sections.map(s=>s.p));assert.deepEqual(scope.sourceUnknownPages,[]);
 assert.deepEqual(reviewedGraphicScope(doc,false),{illustratedPages:[8,9],sourceUnknownPages:[]},'lite path remains raster-only');
 const applyWhole=(p,scope)=>applyReviewedResult({source:{id:p.id,key:p.edition},sections,packs:[p],...scope,prove:async()=>visual});
 assert.equal(await applyWhole(old,scope),null,'raster-only approved declaration cannot hide known vector source');
 assert.equal((await applyWhole(approved,scope))?.body.length,18);
 const args={sections,packs:[approved],prove:async()=>edited(8),isIndependent:()=>true};
 assert.equal(await applyPartialReviewedResult({...args,...scope,sourceUnknownPages:Array(1)}),null);
 assert.equal((await applyPartialReviewedResult({...args,...scope}))?.reused.length,17);
 assert.equal(await applyPartialReviewedResult({...args,...scope,packs:[old]}),null);
 for(const unknown of [undefined,{...graphic,annotationUnknown:true,annotationCount:null},{...graphic,unboundRaster:true}]){
  native[2]=unknown;const held=reviewedGraphicScope(doc,true);
  assert.deepEqual(held.sourceUnknownPages,[3]);
  assert.equal(await applyWhole(approved,held),null);
  assert.equal(await applyPartialReviewedResult({...args,...held}),null,'unknown reused page is never admitted');
  native[2]=graphic;native[7]=unknown;
  const changedHeld=reviewedGraphicScope(doc,true);
  assert.deepEqual(changedHeld.sourceUnknownPages,[8]);
  assert.equal((await applyPartialReviewedResult({...args,...changedHeld}))?.reused.length,17,'the changed page remains ordinary/fresh, unknown is not used as approval');
  native[7]=graphic;
 }
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {projectCurrentExactRetainedOperationalCorrection as correct} from '../src/current-exact-retained-operational-correction.mjs';
test('exact retained Fo12 process recovery and MIT lettered procedure source preserve technical role',()=>{
 const rows=[
 ['Close Process Chambers and bring tool back to production using AMAT’s recommended recovery procedure.','關閉製程室,並使用 AMAT 建議的復原程序,將工具恢復生產。','關閉製程腔室，依照 AMAT 建議的復機程序將機台恢復生產。','chamber'],
 ['a. All robotic movements are initialized.','一。所有機器人動作均已初始化。','a. 初始化所有機器人動作。','robotic'],
 ];
 for(const [s,old,target,key] of rows){
  assert.equal(correct(s,old),target);
  assert.equal(correct(s+' altered',old),old);
  assert.equal(correct(s,old+' changed'),old+' changed');
  assert.equal(correct(s,old,{userKeys:new Set([key])}),old);
 }
});

test('exact retained Rainbow equipment heading is a source-only literal by complete same-edition source context, never a generic word',async()=>{
 const {exactRetainedArchiveEquipmentLiteral:literal}=await import('../src/ordinary-archive-body.mjs');
 const {default:packs}=await import('../src/public-draft-result-pack.json',{with:{type:'json'}});
 const p=packs.find(p=>p.id==='mit-lam-rainbow'),b=p.body[0],identity={edition:p.rawSHA,page:1};
 assert.equal(literal(b,0,'Rainbow','Rainbow',identity),true);
 assert.equal(literal(b,0,'Rainbow','Rainbow'),false);
 assert.equal(literal(b,0,'Rainbow','Rainbow',{...identity,page:2}),false);
 assert.equal(literal(b,0,'Rainbow','Rainbow',{...identity,edition:'f'.repeat(64)}),false);
 assert.equal(literal({...b,lines:b.lines.map((s,i)=>i===5?'Rainbow Street':s)},0,'Rainbow','Rainbow',identity),false);
 assert.equal(literal({...b,result:b.result.map((s,i)=>i===0?'另一個詞':s)},0,'Rainbow','Rainbow',identity),false);
 assert.equal(literal(b,0,'Rainbow','彩虹',identity),false);
});

test('MIT page1 local corrected retained frame matches exact actual source and all grouped searchable targets without source or native authority',async()=>{
 const {default:packs}=await import('../src/public-draft-result-pack.json',{with:{type:'json'}});
 const {readRetainedSearchablePage:read}=await import('../src/retained-searchable-archive.mjs');
 const {readEarlyBundledDraft,readBundledCompletedVisualFrame,readVerifiedInstalledVisualArchive}=await import('../src/reviewed-results-pack.mjs');
 const p=packs.find(p=>p.id==='mit-lam-rainbow'),q=read(p,1);assert.ok(q);assert.equal(q.rows.length,26);assert.equal(q.rows.flatMap(r=>r.memberOrdinals).length,30);
 assert.equal(q.rows[0].source,'Rainbow');assert.equal(q.rows[0].translation,'Rainbow');
 const model=q.rows.find(r=>r.rowId===3);assert.deepEqual(model.memberOrdinals,[3,4]);assert.equal(model.source,'Model Number:');assert.equal(model.translation,'型號：');assert.ok(!q.rows.some(r=>r.rowId===4));
 const intro=q.rows.find(r=>r.rowId===7);assert.deepEqual(intro.memberOrdinals,[7,8]);assert.ok(intro.translation.includes('鋁、鋁矽合金及少數其他金屬與金屬合金'));assert.ok(!q.rows.some(r=>r.rowId===8));
 const prior=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe});assert.ok(prior?.completedFramePages.includes(1));const body=prior.body[0],image=prior.images[0];let live=true;const f=await readBundledCompletedVisualFrame(prior,1,{body,image,geometry:p.nativeSkeleton[0].view,current:()=>live});assert.ok(f?.current());assert.equal(f.afterSHA,'1618c83c55466f8b6d68176ec18fe093fae4cb2f74d4de24a877d1b25618617b');assert.deepEqual(f.bodyRows,q.rows);assert.equal(f.paintAuthority,false);assert.equal(f.saveAuthority,false);assert.ok(readVerifiedInstalledVisualArchive(f,{page:1,body,image})?.current());
 const wrong=structuredClone(p);wrong.body[0].lines[5]='Rainbow Street';assert.equal(read(wrong,1),null);wrong.body[0].lines[5]=p.body[0].lines[5];wrong.body[0].result[0]='changed';assert.equal(read(wrong,1),null);live=false;assert.equal(f.current(),false);
});

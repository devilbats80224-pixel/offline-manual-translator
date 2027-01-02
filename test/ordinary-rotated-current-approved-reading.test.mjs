import test from 'node:test';import assert from 'node:assert/strict';
import * as runtime from '../src/ordinary-rotated-preview-source.mjs';
import {readAcceptedPageAssociation,readPositiveApprovedSense} from '../src/reviewed-accepted-page-associations.mjs';
import {noteRenderUnitChange} from '../src/render-unit-revision.mjs';
const edition='d321224692b53902043c190366a761ac219177a4acf0c178db9c4462c36efc9c';
const source='*Centura® is a registered trademark of Applied Materials, Inc.',target='*Centura® 為應用材料公司的註冊商標。';
const actual=Array.from({length:11},(_,i)=>({page:i+1,source:i===2?source.slice(1):source,target:i===2?target.slice(1):target}));actual.push({page:9,source:'*Scotch-Brite™ is a trademark of 3M',target:'* Scotch-Brite™ 是 3M 的商標。'});
function fixture(q){const unit={orig:q.source,text:q.source,tr:null},section={p:q.page,units:[unit]},doc={fileDigest:edition,sections:Array(q.page)},row={lines:[q.source],result:[q.target],unresolved:[false]};doc.sections[q.page-1]=section;return{doc,section,row,ordinal:0,unit,current:()=>true,blocked:()=>false};}
test('12 exact current approved rotated body footer readings do not need a separate draft mirror before source-only physical owner admission',()=>{
 for(const q of actual){const f=fixture(q),a=readAcceptedPageAssociation({edition,page:q.page,kind:'body',source:q.source}),p=readPositiveApprovedSense(q.source,{edition,page:q.page,kind:'body'});assert.equal(a?.translation,q.target);assert.equal(p?.scope,'exact-source-origin');assert.equal(p?.targetSHA,a.targetSHA);
  const reading=runtime.selectCurrentRotatedOrdinaryReading?.(f);assert.ok(reading?.current());assert.equal(reading.source,q.source);assert.equal(reading.target,q.target);assert.equal(reading.authority,'exact-current-approved-original-reading');assert.equal(f.unit.tr,null);assert.equal(reading.current(),true);
 }
});
test('wrong original scope, changed target, changed native draft, blocked and observed restoration cannot authorize rotated physical placement',()=>{
 const select=runtime.selectCurrentRotatedOrdinaryReading,q=actual[0],f=fixture(q);
 const wrong=fixture(q);wrong.doc.fileDigest='f'.repeat(64);assert.equal(select(wrong),null);
 const wrongPage=fixture({...q,page:12});assert.equal(select(wrongPage),null);
 const edited=fixture(q);edited.row.result[0]='另一種未核准說法';assert.equal(select(edited),null);
 const otherDraft=fixture(q);otherDraft.unit.tr='不相符的舊讀法';assert.equal(select(otherDraft),null);
 assert.equal(select({...fixture(q),blocked:()=>true}),null);
 const reading=select(f);assert.ok(reading?.current());noteRenderUnitChange(f.unit);assert.equal(reading.current(),false);
 const stale=fixture(q),g=select(stale);assert.ok(g?.current());stale.row.result[0]='修改';assert.equal(g.current(),false);stale.row.result[0]=q.target;assert.equal(g.current(),false);
});

test('rotated singleton source refusal reports closed reason before paint, never raw source or target',()=>{
 const select=runtime.selectCurrentRotatedOrdinaryReading,q=actual[0];
 const verify=(alter,reason)=>{const f=fixture(q),seen=[];alter(f);assert.equal(select({...f,onStage:s=>seen.push(s)}),null);assert.deepEqual(seen,[reason]);};
 verify(f=>{f.blocked=()=>true},'blocked');
 verify(f=>{f.unit.tr='不同舊讀法'},'native-target');
 verify(f=>{f.row.result[0]='不同譯法'},'approved-target');
 verify(f=>{f.doc.fileDigest='f'.repeat(64)},'approved-scope');
 verify(f=>{f.row.unresolved[0]=true},'reading-pending');
 verify(f=>{f.unit.text='changed'},'source-owner');
 const f=fixture(q),seen=[];assert.ok(select({...f,onStage:s=>seen.push(s)})?.current());assert.deepEqual(seen,[]);
});

test('rotated physical refused selected source emits exact per-owner delta and target-fit reason without granting paint',async()=>{
 const {isRetainedPhysicalStage}=await import('../src/ordinary-source-stage-diagnostic.mjs');
 const {ordinaryVisualStageEvidence,appendOrdinaryVisualStageEvidence}=await import('../src/ordinary-visual-completion.mjs');
 const held=[],reported=[],entries=[];
 for(const [reason,stage] of [['invalid-selected-delta','protected-source'],['no-selected-ink','protected-source'],['target-fit','target-fit']]){
  runtime.recordRotatedPhysicalOwnerRefusal?.(held,[10,11],reason,s=>{reported.push(s);assert.ok(isRetainedPhysicalStage(s));appendOrdinaryVisualStageEvidence(entries,ordinaryVisualStageEvidence({stage:s},7));});
  assert.deepEqual(held.at(-1),{ordinals:[10,11],stage});
 }
 assert.deepEqual(reported,['invalid-selected-delta','no-selected-ink','target-fit'].flatMap(reason=>[10,11].map(i=>'retained-physical-owner-'+i+'-rotated-physical-'+reason+'-held')));
 assert.deepEqual(entries,reported.map(stage=>({stage,elapsedMs:7})));
 runtime.recordRotatedPhysicalOwnerRefusal?.(held,[10],'private-untrusted-source',s=>reported.push(s));assert.equal(reported.length,6);assert.equal(held.length,3);
});

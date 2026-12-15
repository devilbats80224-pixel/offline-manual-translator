import test from 'node:test';
import assert from 'node:assert/strict';
import {lateVerifiedTermPlan} from '../src/late-verified-term-plan.mjs';

test('a confirmed term arriving after a preview targets only its failed, matching unit',()=>{
 const sections=[
  {lines:['Inspect the plasma sheath.','Check the cover.','Move the sheath holder.'],
   result:['Inspect the plasma sheath.','檢查外蓋。','移動鞘層支架。'],unresolved:[true,false,false]},
  {lines:['Use the cover.','Protect the plasma sheath assembly.'],result:['Use the cover.','保護電漿鞘層總成。'],unresolved:[true,false]},
 ];
 const prev=new Map(),next=new Map([['plasma sheath','電漿鞘層']]);
 assert.deepEqual(lateVerifiedTermPlan(sections,prev,next),[{section:0,unit:0,source:'Inspect the plasma sheath.'}]);
 assert.deepEqual(lateVerifiedTermPlan(sections,next,next),[]);
 assert.deepEqual(lateVerifiedTermPlan(sections,prev,new Map()),[]);
});

test('no verified term, no fallback override; conflicting words and exact ids stay withheld',()=>{
 const sections=[{lines:['Inspect the feed-through.','Inspect the PX-82 mount.','Inspect the PX-820 mount.'],
  result:['Inspect the feed-through.','Inspect the PX-82 mount.','Inspect the PX-820 mount.'],
  unresolved:[true,true,true]}];
 const before=new Map();
 const next=new Map([['feed-through','饋通接頭'],['px-82','PX-82 接頭']]);next.conflicts=new Set(['feed-through']);
 assert.deepEqual(lateVerifiedTermPlan(sections,before,next),[{section:0,unit:1,source:'Inspect the PX-82 mount.'}]);
 assert.deepEqual(lateVerifiedTermPlan([{...sections[0],unresolved:[false,false,false]}],before,next),[]);
});

test('late evidence repaints a single still-failed unit and does not call the resolver for other pages',async()=>{
 const {retryLateVerifiedTerms}=await import('../src/late-verified-term-plan.mjs');
 const untouched={lines:['Close the cover.'],result:['蓋上外蓋。'],unresolved:[false]};
 const first={lines:['Inspect the plasma sheath.','Close the cover.'],result:['Inspect the plasma sheath.','蓋上外蓋。'],unresolved:[true,false]};
 const sections=[first,untouched];
 const before=new Map(),after=new Map([['plasma sheath','電漿鞘層']]);
 const calls=[],paints=[];
 const out=await retryLateVerifiedTerms(sections,before,after,{
  resolve:async item=>{calls.push(item);return {text:'檢查電漿鞘層。',verifiedProcedure:true};},
  commit:(item,result)=>{paints.push(item.section);assert.equal(result.text,'檢查電漿鞘層。'); return true;}
 });
 assert.equal(out,1);assert.equal(calls.length,1);assert.deepEqual(paints,[0]);assert.equal(sections[1],untouched);
});

test('a late OCR conflict, lost restriction or stale page cannot cause a rewrite',async()=>{
 const {retryLateVerifiedTerms}=await import('../src/late-verified-term-plan.mjs');
 const failed={lines:['Do not use PX-82.'],result:['Do not use PX-82.'],unresolved:[true]};
 const sections=[failed],before=new Map(),after=new Map([['px-82','PX-82 接頭']]);
 let paints=0;
 assert.equal(await retryLateVerifiedTerms(sections,before,after,{
  resolve:async()=>({text:'使用 PX-82 接頭。',caution:true}),
  commit:()=>{paints++;}
 }),0);
 assert.equal(await retryLateVerifiedTerms(sections,before,after,{
  resolve:async()=>{sections[0]={...failed,unresolved:[false]};return {text:'不可使用 PX-82 接頭。',verifiedProcedure:true};},
  commit:()=>{paints++;}
 }),0);
 assert.equal(paints,0);
});

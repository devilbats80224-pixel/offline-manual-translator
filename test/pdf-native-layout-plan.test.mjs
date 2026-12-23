import test from 'node:test';
import assert from 'node:assert/strict';
import {canPrepareNormalNativeWorker,pickNormalNativeCandidate,bindNormalNativeCandidate} from '../src/pdf-native-layout-plan.mjs';
import {readVerifiedCleaningClause} from '../src/verified-maintenance-phrases.mjs';
const chunks=['Wipe down the affected chamber area using a water-dampened HT2345','UltraSOLV sponge'];
function input(){
 const orig=chunks.join(' '),u={orig,tr:readVerifiedCleaningClause(orig),
  boxes:chunks.map((text,i)=>({text,x:100,y:220-i*12,w:i?100:450,h:12}))};
 const near={orig:'OTHER',tr:'異',boxes:[{text:'OTHER',x:100,y:175,w:25,h:10}]};
 return {s:[{p:1,view:{viewBox:[0,0,612,792],rotation:0},units:[u,near]}],near,u};
}
test('normal admission requires canonical complete row, exact original SKU and unique co-located blue original mark',()=>{
 const {s}=input(),plan=pickNormalNativeCandidate(s);
 assert.ok(plan);assert.equal(plan.pageNumber,1);assert.equal(plan.segments[1].text,'HT2345');
 const mark={ink:'#0070c0',box:[505,218,550,218.5],pathIndex:10,boundSku:{pathIndex:10,code:'HT2345',baseY:220}};
 assert.equal(bindNormalNativeCandidate(plan,[mark]).markedPath,10);
 assert.equal(bindNormalNativeCandidate(plan,[mark,mark]),null);
 assert.equal(bindNormalNativeCandidate(plan,[{...mark,box:[551,218,565,218.5]}]),null);
 assert.equal(bindNormalNativeCandidate(plan,[{...mark,boundSku:{...mark.boundSku,code:'HT7777'}}]),null);
});
test('different Chinese, adjacent source boxes inside scope, and competing candidates give no layout',()=>{
 const a=input();a.u.tr=a.u.tr.replace('用水','用去離子水');assert.equal(pickNormalNativeCandidate(a.s),null);
 const b=input();b.near.boxes[0].y=203;assert.equal(pickNormalNativeCandidate(b.s),null);
 const c=input();c.s.push({...c.s[0],p:2});assert.equal(pickNormalNativeCandidate(c.s),null);
 assert.equal(pickNormalNativeCandidate(c.s,2).pageNumber,2);
});

test('same geometry and exact source phrase may only prepare the bundle before a translation exists',()=>{
 const a=input();a.u.tr=null;
 assert.equal(canPrepareNormalNativeWorker(a.s),true);
 assert.equal(pickNormalNativeCandidate(a.s),null);
 a.near.boxes[0].y=203;
 assert.equal(canPrepareNormalNativeWorker(a.s),false);
 const b=input();b.u.orig='unrelated original line';
 assert.equal(canPrepareNormalNativeWorker(b.s),false);
});

test('immutable source admission avoids repeated operator extraction only for the exact translated plan',async()=>{
 const {createNativeSourcePlanCache}=await import('../src/pdf-native-layout-plan.mjs');
 const a=input(),mark={ink:'#0070c0',box:[505,218,550,218.5],pathIndex:10,boundSku:{pathIndex:10,code:'HT2345',baseY:220}};
 a.u.tr=null;
 const cache=createNativeSourcePlanCache(),foreign=createNativeSourcePlanCache();
 let calls=0;
 const read=()=>{calls++;return [mark];};
 assert.equal(cache.capture(a.s[0],1,read),true);
 assert.equal(calls,1);
 assert.equal(pickNormalNativeCandidate(a.s),null);
 a.u.tr=readVerifiedCleaningClause(a.u.orig);
 const exact=pickNormalNativeCandidate(a.s);
 assert.equal(cache.read(exact).markedPath,10);
 assert.equal(calls,1);
 assert.equal(foreign.read(exact),null);
 for(const changed of [{...exact,localized:'different'},{...exact,pageCount:2},{...exact,scope:[0,0,1,1]},
  {...exact,unit:{...exact.unit,boxes:exact.unit.boxes.map(b=>({...b,x:b.x+1}))}},{...exact,code:'HT7777'}])
  assert.equal(cache.read(changed),null);
 mark.pathIndex=99;
 assert.equal(cache.read(exact).markedPath,10,'raw source objects cannot mutate the admitted snapshot');
 const returned=cache.read(exact);returned.scope[0]=-1;
 assert.equal(cache.read(exact).scope[0],exact.scope[0]);
 const ambiguous=createNativeSourcePlanCache();
 assert.equal(ambiguous.capture(a.s[0],1,()=>[mark,mark]),false);
 assert.equal(ambiguous.read(exact),null);
 const competing=input();competing.s[0].units.push({...competing.u,boxes:competing.u.boxes.map(b=>({...b,y:b.y-100}))});
 let competingReads=0;
 assert.equal(createNativeSourcePlanCache().capture(competing.s[0],1,()=>{competingReads++;return [mark];}),false);
 assert.equal(competingReads,0,'ambiguous source must not request marks');
});

test('same source-page custody reuses original extracted prebinding only for exact current candidate',async()=>{
 const {createNormalNativePrebinding}=await import('../src/pdf-native-layout-plan.mjs');
 const {s,u,near}=input(), original=pickNormalNativeCandidate(s), sha='a'.repeat(64);
 const cache=createNormalNativePrebinding(Promise.resolve(sha));
 const mark={ink:'#0070c0',box:[505,218,550,218.5],pathIndex:10,boundSku:{pathIndex:10,code:'HT2345',baseY:220}};
 u.tr=null;
 assert.equal(cache.seal(s[0],1,[mark]),true);
 assert.equal(await cache.read(original,sha).then(p=>p?.markedPath),10);
 mark.pathIndex=999;mark.boundSku.pathIndex=999;
 assert.equal((await cache.read(original,sha)).markedPath,10);
 assert.equal(await cache.read(original,'b'.repeat(64)),null);
 assert.equal(await cache.read({...original,pageCount:2},sha),null);
 assert.equal(await cache.read({...original,localized:'different approved text'},sha),null);
 assert.equal(await cache.read({...original,scope:[0,0,1,1]},sha),null);
 assert.equal(await cache.read({...original,pageNumber:2},sha),null);
 assert.equal(cache.seal(s[0],1,[mark]),false,'same page never resealed');
 u.tr=original.localized;near.boxes[0].y=203;
 assert.equal(pickNormalNativeCandidate(s),null,'current overlapping neighbour cannot borrow prebinding');
 assert.equal(await cache.read(pickNormalNativeCandidate(s),sha),null);
 near.boxes[0].y=175;u.tr='錯譯';
 assert.equal(await cache.read(pickNormalNativeCandidate(s),sha),null,'current unapproved translation cannot borrow prebinding');
});

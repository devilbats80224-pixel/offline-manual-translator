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

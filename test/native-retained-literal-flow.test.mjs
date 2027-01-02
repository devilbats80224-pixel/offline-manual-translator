import assert from 'node:assert/strict';
import test from 'node:test';
import {planRetainedNativeLiteralGroups} from '../src/native-logical-role-physical-candidate.mjs';
const runs=['•','(1-2) ','AB1234',' or ','AB5678',' TOOL®',' wipes'].map((text,i)=>({i:i+1,text,eligible:true,bounds:[i*30,0,i*30+26,20]}));
const source=runs.map(r=>r.text).join(''),target='• (1-2) AB1234 或 AB5678 TOOL® 擦拭片',measure=(text,size)=>({width:text.length*size*.5,left:0,right:text.length*size*.5,ascent:size*.8,descent:size*.15,carrier:text.length*size*.5}),base={runs,source,target,placement:{y:4,size:12},rightLimit:240,measure};
test('retains exact native printed anchors, emits only ordered translated source groups',()=>{
 const plan=planRetainedNativeLiteralGroups(base);assert.ok(plan);assert.deepEqual(plan.retainedOperators,[1,2,3,5]);assert.deepEqual(plan.groups.map(g=>g.sourceOperators),[[4],[6,7]]);assert.deepEqual(plan.groups.map(g=>g.target),['或','TOOL® 擦拭片']);assert.equal(plan.paintAuthority,false);
});
test('cannot align changed, duplicate or out-of-order anchors, wrong ownership or impossible geometry',()=>{
 for(const target of ['• (1-3) AB1234 或 AB5678 TOOL® 擦拭片','• (1-2) AB5678 或 AB1234 TOOL® 擦拭片','• (1-2) AB1234 或 AB1234 AB5678 TOOL® 擦拭片','• (1-2) AB1234 或 AB5678 TOOL 擦拭片','• (1-2) AB1234 or AB5678 TOOL® 擦拭片'])assert.equal(planRetainedNativeLiteralGroups({...base,target}),null);
 assert.equal(planRetainedNativeLiteralGroups({...base,runs:runs.slice(1)}),null);
 assert.equal(planRetainedNativeLiteralGroups({...base,runs:runs.map((r,i)=>i===4?{...r,eligible:false}:r)}),null);
 assert.equal(planRetainedNativeLiteralGroups({...base,runs:runs.map((r,i)=>i===4?{...r,bounds:[95,0,135,20]}:r)}),null);
 assert.equal(planRetainedNativeLiteralGroups({...base,measure:()=>({width:0,left:0,right:0,ascent:0,descent:0,carrier:0})}),null);
});

test('terminal measured whitespace improves readable typography before smaller complete fit; real own/neighbor geometry still binds extension',()=>{
 const narrow=(text,size)=>({...measure(text,size),width:text.length*size*3,carrier:text.length*size*3});
 const tight=planRetainedNativeLiteralGroups({...base,rightLimit:206,measure:narrow});
 assert.ok(tight&&tight.extension===0&&tight.paintAuthority===false);assert.equal(tight.groups.at(-1).scope[2],206);
 const clear=planRetainedNativeLiteralGroups({...base,measure:narrow});
 assert.ok(clear&&clear.extension>0&&clear.groups.at(-1).scope[2]<=base.rightLimit);
 assert.ok(clear.flow.rows.at(-1).placement.size>tight.flow.rows.at(-1).placement.size,'complete smaller fit must not mask a better measured terminal fit');
 assert.deepEqual(clear.retainedOperators,tight.retainedOperators);assert.deepEqual(clear.groups.map(g=>g.target),tight.groups.map(g=>g.target));assert.equal(clear.paintAuthority,false);
 const blocker=planRetainedNativeLiteralGroups({...base,measure:narrow,neighborScopes:[[206.01,0,240,20]]});
 assert.ok(blocker);assert.equal(blocker.extension,0);assert.equal(blocker.groups.at(-1).scope[2],206);
 assert.equal(blocker.flow.rows.at(-1).placement.size,tight.flow.rows.at(-1).placement.size);
});

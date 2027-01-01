import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {adjacentOperatorSnapshot,captureAdjacentOperatorCurrent} from '../src/rotated-native-frame.mjs';

test('recovered authored policy shares exact same current callback but never skips source mutation boundaries',async()=>{
 const authored=await readFile(new URL('../src/native-adaptive-authored-font.mjs',import.meta.url),'utf8');
 const style=await readFile(new URL('../src/pdf-adaptive-paragraph-style.mjs',import.meta.url),'utf8');
 const roles=new WeakMap(),policies=new WeakMap(),roleCode=authored.slice(authored.indexOf('export function readAdaptiveRecoveredAuthoredColorRoles('),authored.indexOf('// Uniform source color')).replaceAll('export function ','function ');
 const policyCode=style.slice(style.indexOf('export function readRecoveredAuthoredInkPolicy('),style.indexOf('// The whole ordinary owner')).replaceAll('export function ','function ');
 const read=new Function('recoveredAuthoredColorRoles','recoveredInkPolicies','uniformInkPolicies','literalInkPolicies','same',roleCode+policyCode+'return readRecoveredAuthoredInkPolicy;')(roles,policies,new WeakMap(),new WeakMap(),(a,b)=>JSON.stringify(a)===JSON.stringify(b));
 // Actual operator-reader implementation, with a controlled dense native
 // graph shaped like the retained 1350-op/332-SHOW diagnostic. No PDF/model.
 const fixture=(separate=false)=>{
  const argsArray=Array.from({length:1350},(_,i)=>i<332?[[{fontChar:'x',unicode:'x',width:500,isSpace:false,isInFont:true,accent:null}]]:[1,0,0,1,i,10]);
  const list={fnArray:Array.from({length:1350},(_,i)=>i<332?44:12),argsArray};
  const snapshot=adjacentOperatorSnapshot(list,{retainCurrent:true}),exact=captureAdjacentOperatorCurrent(list,snapshot);assert.ok(exact);
  let scans=0,calls=0,change=false;const physical={current:()=>true},targets=Object.freeze(['清潔區域','立即擦拭']),target=targets.join(' '),proof=Object.freeze({}),token=Object.freeze({}),data=Object.freeze({target}),rows=Object.freeze([Object.freeze([])]);
  const sourceCurrent=()=>{calls++;if(change)argsArray[0][0][0].width=501;return true;};
  roles.set(proof,{physical,targets,rows,sourceCurrent,fixed:()=>{scans++;return exact();},live:sourceCurrent,valid:true});
  policies.set(token,{physical,authoredProof:proof,targets,target,current:separate?()=>sourceCurrent():sourceCurrent,valid:true,data});
  return {list,target,token,data,counts:()=>({scans,calls}),mutate:()=>{change=true;},restore:()=>{change=false;argsArray[0][0][0].width=500;}};
 };
 const same=fixture(),distinct=fixture(true);
 const bench=f=>{const t=performance.now();for(let i=0;i<20;i++)assert.equal(read(f.token,f.target),f.data);return {...f.counts(),ms:performance.now()-t};};
 const old=bench(distinct),next=bench(same);
 assert.equal(old.scans,80);assert.equal(old.calls,60);assert.equal(next.scans,40,'exact same source callback requires one before/after operator proof, not two duplicate role reads');assert.equal(next.calls,20);
 console.log('recovered-policy-exact-source-checks',JSON.stringify({old,next}));
 assert.equal(read(same.token,'外部目標'),null);
 same.mutate();assert.equal(read(same.token,same.target),null);same.restore();assert.equal(read(same.token,same.target),null,'observed operator drift remains stale after restoration');
 distinct.mutate();assert.equal(read(distinct.token,distinct.target),null);distinct.restore();assert.equal(read(distinct.token,distinct.target),null);
});

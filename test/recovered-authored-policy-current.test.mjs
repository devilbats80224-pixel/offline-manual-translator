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

test('only issued recovered carrier continuation shares source proof and checks exact byte fences',async()=>{
 const [authored,style,source,carrier]=await Promise.all(['native-adaptive-authored-font','pdf-adaptive-paragraph-style','native-ordinary-primary-adaptive-source','pdf-adaptive-paragraph-carrier'].map(n=>readFile(new URL('../src/'+n+'.mjs',import.meta.url),'utf8')));
 const roleCode=authored.slice(authored.indexOf('export function readAdaptiveRecoveredAuthoredColorRoles('),authored.indexOf('// Uniform source color')).replaceAll('export function ','function ');
 const policyCode=style.slice(style.indexOf('export function readRecoveredAuthoredInkPolicy('),style.indexOf('// The whole ordinary owner')).replaceAll('export function ','function ');
 const sourceCode=source.slice(source.indexOf('const freeze='),source.indexOf('// Neutral ordinary display mapping')).replaceAll('export function ','function ');
 const carrierCode=carrier.slice(carrier.indexOf('export function bindAdaptiveCarrierSourceCurrent('),carrier.indexOf('// Actual PDF.js target-only')).replaceAll('export function ','function ');
 const recoveredAuthoredColorRoles=new WeakMap(),recoveredInkPolicies=new WeakMap(),proofs=new WeakMap(),issuedSourceReads=new WeakMap(),recoveredCarrierCurrentContinuations=new WeakSet();
 const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),bytes=b=>b instanceof Uint8Array,ownData=(o,k)=>Object.getOwnPropertyDescriptor(o,k)?.value,copy=b=>b.slice(),equal=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
 const api=new Function('recoveredAuthoredColorRoles','recoveredInkPolicies','uniformInkPolicies','literalInkPolicies','proofs','issuedSourceReads','recoveredCarrierCurrentContinuations','same','bytes','ownData','copyReviewedFixedBytes','equalReviewedFixedBytes',roleCode+policyCode+sourceCode+carrierCode+'return {readRecoveredAuthoredInkPolicy,readRecoveredAuthoredInkPolicyAtContinuation,readAdaptiveParagraphSource,bindAdaptiveCarrierSourceCurrent};')(recoveredAuthoredColorRoles,recoveredInkPolicies,new WeakMap(),new WeakMap(),proofs,issuedSourceReads,recoveredCarrierCurrentContinuations,same,bytes,ownData,copy,equal);
 const make=({foreignCallback=false,copied=false}={})=>{
  const list={fnArray:Array.from({length:1350},(_,i)=>i<332?44:12),argsArray:Array.from({length:1350},(_,i)=>i<332?[[{fontChar:'x',unicode:'x',width:500,isSpace:false,isInFont:true,accent:null}]]:[1,0,0,1,i,10])};
  const exact=captureAdjacentOperatorCurrent(list,adjacentOperatorSnapshot(list,{retainCurrent:true}));assert.ok(exact);
  let scans=0,calls=0,mutate=null;const physical={current:()=>true},targets=Object.freeze(['清潔區域','立即擦拭']),target=targets.join(' '),proof=Object.freeze({}),token=Object.freeze({}),sourceToken=Object.freeze({}),data=Object.freeze({target}),rows=Object.freeze([Object.freeze([])]);
  const raw=new Uint8Array(32),originalBytes=raw.slice(),cleanPdf=new Uint8Array(32),sourceLease={current:()=>equal(raw,originalBytes)};
  const sourceCurrent=()=>{calls++;mutate?.();return true;};
  recoveredAuthoredColorRoles.set(proof,{physical,targets,rows,sourceCurrent,fixed:()=>{scans++;return exact();},live:sourceCurrent,liveWithContinuation:continuation=>continuation(),valid:true});
  recoveredInkPolicies.set(token,{physical,authoredProof:proof,targets,target,current:sourceCurrent,valid:true,data});
  proofs.set(sourceToken,{current:foreignCallback?()=>sourceCurrent():sourceCurrent,authoredInkPolicy:token,clean:cleanPdf,data:Object.freeze({ownerRole:'native-run-in-celsius-complete-source',target,sourceScopes:Object.freeze([])})});
  const issued=api.readAdaptiveParagraphSource(sourceToken),view=copied?Object.freeze({...issued}):issued;
  const continuation=api.bindAdaptiveCarrierSourceCurrent({source:raw,sourceLease,sourceProof:view,originalBytes,cleanBytes:issued.cleanPdf.slice()});assert.ok(continuation);
  const prior=()=>!!api.readRecoveredAuthoredInkPolicy(token,target)&&continuation()&&!!api.readRecoveredAuthoredInkPolicy(token,target);
  const next=()=>{if(recoveredCarrierCurrentContinuations.has(continuation)){const result=api.readRecoveredAuthoredInkPolicyAtContinuation(token,target,continuation);if(result!==undefined)return result===data;}return prior();};
  return {prior,next,raw,view,list,counts:()=>({scans,calls}),setMutate:f=>{mutate=f;},reset:()=>{scans=0;calls=0;}};
 };
 const old=make(),next=make();old.reset();next.reset();
 const measure=(fixture,fn)=>{const at=performance.now();for(let i=0;i<20;i++)assert.equal(fn(),true);return {...fixture.counts(),ms:performance.now()-at};};
 const prior=measure(old,old.prior),composed=measure(next,next.next);
 assert.equal(prior.scans,80);assert.equal(prior.calls,60);assert.equal(composed.scans,40);assert.equal(composed.calls,20);
 console.log('strict-recovered-carrier-continuation',JSON.stringify({prior,composed}));
 for(const options of [{foreignCallback:true},{copied:true}]){const f=make(options);f.reset();assert.equal(f.next(),true);assert.deepEqual(f.counts(),{scans:4,calls:3});}
 for(const kind of ['operator','source','clean']){const f=make();f.reset();f.setMutate(()=>{if(kind==='operator')f.list.argsArray[0][0][0].width=501;else if(kind==='source')f.raw[0]=1;else f.view.cleanPdf[0]=1;});assert.equal(f.next(),false);f.setMutate(null);f.raw[0]=0;f.view.cleanPdf[0]=0;f.list.argsArray[0][0][0].width=500;assert.equal(f.next(),false,'observed '+kind+' drift remains revoked');}
});

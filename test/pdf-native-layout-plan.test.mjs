import {ordinarySourceStage} from '../src/ordinary-source-stage-diagnostic.mjs';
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

test('normal native continuation starts one independent worker without awaiting it, exact current receipt once and prior completed reuse',async()=>{
 const {captureNormalNativePreviewScope:capture,createNormalNativePreviewContinuation:create}=await import('../src/pdf-native-layout-plan.mjs');
 const {noteRenderUnitChange}=await import('../src/render-unit-revision.mjs');
 for(const mode of ['current','stale-owner','forged-result','wrong-owner','retired','adopted','foreign-scope']){
  const {s,u,near}=input(),proof=Object.freeze({unit:mode==='wrong-owner'?near:u}),ready=Promise.withResolvers();let calls=0,notifyA=0,notifyB=0;
  const unrelated={orig:'Other page',tr:null,boxes:[{text:'Other page',x:100,y:170,w:25,h:12}]};s.push({p:2,view:{viewBox:[0,0,612,792],rotation:0},units:[unrelated]});
  const bind=page=>capture(s,page),q=create({capture:mode==='foreign-scope'?()=>({page:1,current:()=>true}):bind,prepare:()=>{calls++;return ready.promise;},admit:value=>value===proof?value:null});
  if(mode==='adopted'){
   assert.equal(q.adopt(bind(null),proof),true);const rev=q.revision(1);assert.ok(rev);assert.deepEqual(q.request(1,rev,()=>notifyA++),{review:proof,pending:false});assert.equal(calls,0);continue;
  }
  if(mode==='foreign-scope'){assert.equal(q.request(1,null,()=>notifyA++),null);assert.equal(calls,0);continue;}
  assert.deepEqual(q.request(1,null,()=>notifyA++),{review:null,pending:true});
  assert.equal(q.revision(1),null);assert.deepEqual(q.request(1,null,()=>notifyB++),{review:null,pending:true});
  assert.equal(q.request(2,null,()=>notifyA++),null);
  await Promise.resolve();assert.equal(calls,1);const draining=q.drain();assert.ok(draining);assert.equal(q.drain(),draining);
  if(mode==='stale-owner'){noteRenderUnitChange(u);assert.equal(q.revision(1),null);}
  if(mode==='retired')q.retire();
  ready.resolve(mode==='forged-result'?{unit:u}:proof);await draining;assert.equal(q.drain(),null);
  if(mode==='current'){
   const revision=q.revision(1);assert.ok(revision);assert.equal(notifyA,0);assert.equal(notifyB,1);
   assert.equal(q.revision(1),revision);assert.deepEqual(q.request(1,revision,()=>notifyA++),{review:proof,pending:false});
   // Other pages becoming translated cannot revoke this exact same page.
   unrelated.tr='其他頁';noteRenderUnitChange(unrelated);
   assert.equal(q.revision(1),revision);
  }else if(['forged-result','wrong-owner'].includes(mode)){const rev=q.revision(1);assert.ok(rev);assert.equal(q.outcome(1,rev),'held');assert.equal(q.review(1,rev),null);assert.deepEqual(q.request(1,rev,()=>notifyA++),{review:null,pending:false});assert.equal(notifyB,1);assert.equal(notifyA,0);}
  else{assert.equal(q.revision(1),null);assert.equal(notifyA+notifyB,0,mode);}
  assert.equal(calls,1,mode);
 }
});

test('actual normal direct layout selection does not await the private worker, while explicit Save joins it',async()=>{
 const {readFile}=await import('node:fs/promises'),layout=await readFile(new URL('../src/layout.mjs',import.meta.url),'utf8');
 const {captureNormalNativePreviewScope:capture,createNormalNativePreviewContinuation:create}=await import('../src/pdf-native-layout-plan.mjs');
 const first=layout.indexOf('const managedNormal=direct'),last=layout.indexOf('const normalPreviewPending=normalChoice?.pending===true;',first);
 assert.ok(first>=0&&last>first);
 const phaseStart=layout.indexOf('const uiLayoutPhase='),phaseEnd=layout.indexOf('if(uiCheckpoint)await uiCheckpoint();',phaseStart);assert.ok(phaseStart>=0&&phaseEnd>phaseStart);const baseStart=layout.indexOf('const basePreviewOnly='),baseEnd=layout.indexOf('\n',baseStart);assert.ok(baseStart>0&&baseEnd>baseStart);const body=layout.slice(baseStart,baseEnd)+'\n'+layout.slice(phaseStart,phaseEnd)+'\n'+layout.slice(first,last+'const normalPreviewPending=normalChoice?.pending===true;'.length);
 const scopedStart=layout.indexOf('const scopedPending=legacy??',last),scopedEnd=layout.indexOf(';',scopedStart);
 assert.ok(scopedStart>last&&scopedEnd>scopedStart);
 const scoped=layout.slice(scopedStart,scopedEnd+1);
 const {s,u}=input(),doc={},proof=Object.freeze({unit:u}),wait=Promise.withResolvers();let nativeOnce=null,starts=0,notified=0,scopedCalls=0;
 const checkedNativeReview=()=>nativeOnce??=(starts++,wait.promise);
 const q=create({capture:page=>capture(s,page),prepare:checkedNativeReview,admit:value=>value===proof?value:null});
 const active={ordinarySourceStage,backgroundOrdinaryVisual:false,uiCheckpoint:null,visualLane:null,result:doc,allowHost:false,nativeReplacementProducer:()=>{},documentBuffer:new Uint8Array(100),atomicStart:null,urlStart:null,fo13Start:null,fo13Page4Start:null,publicBomStart:[],fo17Start:[],reviewedReplacement:null,nativePageReviewFor:()=>null,inventoryEdition:'a'.repeat(64),sections:s,previewPage:1,normalPreviewContinuation:q,captureNormalNativePreviewScope:capture,checkedNativeReview,scopedPreview:true,checkedScopedSave:()=>{scopedCalls++;return null;},scopedDiagnostic:null};
 const run=({direct,explicitSave,revision=null})=>{
  const bind={...active,direct,explicitSave,artworkControl:{nativeNormalPreviewRevision:revision,nativeNormalPreviewReady:()=>notified++}};
  return new (Object.getPrototypeOf(async function(){}).constructor)(...Object.keys(bind),body+scoped+'return {legacy,normalPreviewPending,scopedPending};').call(doc,...Object.values(bind));
 };
 const firstFrame=await run({direct:true,explicitSave:false});
 assert.deepEqual(firstFrame,{legacy:null,normalPreviewPending:true,scopedPending:null});assert.equal(starts,1);assert.equal(scopedCalls,0);
 assert.deepEqual(await run({direct:true,explicitSave:false}),firstFrame);
 let saved=false;const saving=run({direct:false,explicitSave:true}).then(x=>{saved=true;return x;});await Promise.resolve();assert.equal(saved,false);
 wait.resolve(proof);const result=await saving;assert.equal(result.legacy,proof);assert.equal(starts,1);assert.equal(notified,1);assert.equal(scopedCalls,0);
 const revision=q.revision(1);assert.ok(revision);const upgraded=await run({direct:true,explicitSave:false,revision});assert.equal(upgraded.legacy,proof);assert.equal(upgraded.normalPreviewPending,false);assert.equal(starts,1);
 assert.match(layout,/const incumbent=normalPreviewContinuation\.drain\(\);if\(incumbent\)await incumbent;/u);
 assert.match(layout,/const telEligible=!backgroundOrdinaryVisual&&!basePreviewOnly&&!normalPreviewPending&&!scopedPending/u);assert.match(layout,/const singletonPending=!normalPreviewPending&&singletonIntent/u);
 // If the optional normal worker refuses, independently valid existing
 // fallback lanes must be retried once; no native result/paint authority.
 const refusal=Promise.withResolvers(),fallback=Object.freeze({independentOwner:true});let attempts=0,notices=0,fallbackCalls=0;
 const qr=create({capture:page=>capture(s,page),prepare:()=>{attempts++;return refusal.promise;},admit:()=>null});
 const rrun=revision=>{
  const bind={...active,normalPreviewContinuation:qr,direct:true,explicitSave:false,checkedScopedSave:()=>{fallbackCalls++;return fallback;},artworkControl:{nativeNormalPreviewRevision:revision,nativeNormalPreviewReady:()=>notices++}};
  return new (Object.getPrototypeOf(async function(){}).constructor)(...Object.keys(bind),body+scoped+'return {legacy,normalPreviewPending,scopedPending};').call(doc,...Object.values(bind));
 };
 assert.deepEqual(await rrun(null),{legacy:null,normalPreviewPending:true,scopedPending:null});assert.equal(fallbackCalls,0);
 refusal.resolve(null);await new Promise(r=>setImmediate(r));const held=qr.revision(1);assert.ok(held);assert.equal(qr.outcome(1,held),'held');assert.equal(qr.review(1,held),null);assert.equal(notices,1);
 assert.deepEqual(await rrun(held),{legacy:null,normalPreviewPending:false,scopedPending:fallback});assert.equal(attempts,1);assert.equal(fallbackCalls,1);
});

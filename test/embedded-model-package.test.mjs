import test from 'node:test';
import assert from 'node:assert/strict';

test('truncated embedded package fails when native parser becomes interactive before DOMContentLoaded; complete marker still required',async()=>{
 const events=new EventTarget(),doc=new EventTarget(),old={document:globalThis.document,MutationObserver:globalThis.MutationObserver,addEventListener:globalThis.addEventListener,removeEventListener:globalThis.removeEventListener};
 let ready=false,onMutation,disconnected=0,opens=0;
 Object.assign(doc,{readyState:'loading',body:{},querySelector:()=>ready?{}:null});
 Object.assign(globalThis,{document:doc,MutationObserver:class{constructor(cb){onMutation=cb;}observe(){}disconnect(){disconnected++;}},addEventListener:events.addEventListener.bind(events),removeEventListener:events.removeEventListener.bind(events)});
 const flush=()=>new Promise(resolve=>setImmediate(resolve));
 try{
  const {openPackagedEngine}=await import('../src/embedded-model-package.mjs?ready-state-fixture');
  const progress=[],open=()=>{opens++;return 'actual-engine';};let observed;
  const pending=openPackagedEngine(open,p=>progress.push(p)).then(v=>{observed={v};},err=>{observed={error:err.message};});
  assert.deepEqual(progress,['waiting-for-package']);assert.equal(opens,0);
  // Native parser finished receiving a truncated script, but delayed script
  // or engine scheduling has not dispatched DOMContentLoaded yet.
  doc.readyState='interactive';doc.dispatchEvent(new Event('readystatechange'));await flush();
  try{assert.match(observed?.error??'',/離線翻譯模型尚未完整讀入/u);assert.equal(opens,0);assert.equal(disconnected,1);}
  finally{doc.dispatchEvent(new Event('DOMContentLoaded'));await pending;}
  // A new actual complete marker is the only successful path, even while
  // the native document remains loading. No readyState event is acceptance.
  doc.readyState='loading';ready=false;
  const ok=openPackagedEngine(open);assert.equal(opens,0);
  ready=true;onMutation();assert.equal(await ok,'actual-engine');assert.equal(opens,1);
  assert.equal(disconnected,2);doc.dispatchEvent(new Event('readystatechange'));assert.equal(disconnected,2);
  // Abort while waiting must never open an engine after a later marker.
  ready=false;doc.readyState='loading';const controller=new AbortController();
  const cancelled=openPackagedEngine(open,undefined,controller.signal);controller.abort();
  await assert.rejects(cancelled,{name:'AbortError'});ready=true;onMutation();await flush();assert.equal(opens,1);assert.equal(disconnected,3);
  // Terminal package without the build marker is rejected immediately.
  ready=false;doc.readyState='complete';await assert.rejects(openPackagedEngine(open),/離線翻譯模型尚未完整讀入/u);assert.equal(opens,1);

 }finally{Object.assign(globalThis,old);}
});

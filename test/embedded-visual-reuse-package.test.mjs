import test from 'node:test';
import assert from 'node:assert/strict';
import {waitForVisualReusePackage} from '../src/embedded-model-package.mjs';
function fixture(){
 const doc=new EventTarget(),events=new EventTarget(),nodes=new Map(),saved={};let mutation,disconnects=0;
 Object.assign(doc,{body:{},readyState:'loading',querySelector:key=>nodes.get(key)});
 const values={document:doc,MutationObserver:class{constructor(callback){mutation=callback;}observe(){}disconnect(){disconnects++;}},addEventListener:events.addEventListener.bind(events),removeEventListener:events.removeEventListener.bind(events)};
 for(const [key,value] of Object.entries(values)){saved[key]=Object.getOwnPropertyDescriptor(globalThis,key);Object.defineProperty(globalThis,key,{value,configurable:true,writable:true});}
 return {doc,events,nodes,mutate:()=>mutation(),disconnects:()=>disconnects,restore:()=>{for(const [key,descriptor] of Object.entries(saved))if(descriptor)Object.defineProperty(globalThis,key,descriptor);else delete globalThis[key];}};
}
test('visual reuse waits for package marker and parser end, but never starts an engine',async()=>{
 const f=fixture(),phases=[];try{
  let ready=false;
  const pending=waitForVisualReusePackage(phase=>phases.push(phase)).then(()=>{ready=true;});
  assert.deepEqual(phases,['waiting-for-package']);assert.equal(ready,false);
  f.nodes.set('template[data-translation-assets-ready]',{});f.mutate();
  // Marker arrived, but WebKit display-rAF is not safe until the parser exits.
  await new Promise(resolve=>setImmediate(resolve));assert.equal(ready,false);
  f.doc.readyState='interactive';f.doc.dispatchEvent(new Event('DOMContentLoaded'));
  await pending;assert.equal(ready,true);assert.equal(f.disconnects(),1);
 }finally{f.restore();}
});
test('truncated visual alias wait preserves incomplete-package failure; normal already loaded document is unchanged',async()=>{
 const f=fixture(),phases=[];try{
  const pending=waitForVisualReusePackage(phase=>phases.push(phase));
  f.doc.readyState='interactive';f.doc.dispatchEvent(new Event('DOMContentLoaded'));
  await assert.rejects(pending,/離線翻譯模型尚未完整讀入/u);assert.equal(f.disconnects(),1);
  await waitForVisualReusePackage(phase=>phases.push(phase));assert.deepEqual(phases,['waiting-for-package']);
 }finally{f.restore();}
});

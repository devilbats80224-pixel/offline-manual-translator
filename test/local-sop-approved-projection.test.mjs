import test from 'node:test';
import assert from 'node:assert/strict';
import {createDurableMemory,indexedMemoryIO} from '../src/local-durable-memory.mjs';
import {projectLocalSopApproval} from '../src/local-sop-approved-projection.mjs';
import {exactSourceSHA256 as sha} from '../src/bounded-source-sha.mjs';
import {defaultTerms} from '../src/glossary.mjs';
const glossary=JSON.stringify({preset:'auto',terms:defaultTerms('auto')+'\nDemo Sensor = 測試感測器'});
const empty={corrections:'',automatic:'',drafts:'',glossary:''};
// Small transaction-shaped fake: all puts become durable only on completion.
function fixture(initial={}){
 const disk=new Map(Object.entries(initial));let writes=0;
 const factory={open(){const req={result:{close(){},transaction(name,mode){assert.equal(name,'memory');const staged=new Map(disk),tx={mode};let pending=0,aborted=false;const add=fn=>{pending++;queueMicrotask(()=>{if(!aborted)fn();pending--;if(!pending&&!aborted){for(const [k,v] of staged)disk.set(k,v);tx.oncomplete?.();}});};tx.abort=()=>{aborted=true;tx.onabort?.();};tx.objectStore=()=>({get(k){const req={};add(()=>{req.result=structuredClone(staged.get(k));req.onsuccess?.();});return req;},put(v,k){assert.equal(mode,'readwrite');writes++;add(()=>staged.set(k,structuredClone(v)));}});return tx;}}};queueMicrotask(()=>req.onsuccess());return req;}};
 const memory=createDurableMemory({move:indexedMemoryIO(factory,{projectApproved:projectLocalSopApproval}),seed:()=>empty,validate:r=>({...empty,...r})});
 return {memory,disk,get writes(){return writes;}};
}
test('same committed transaction has index-only custom approval and revocation, no duplicate target store',async()=>{
 const {memory,disk}=fixture(),initial=await memory.start();assert.equal(disk.get('sop-approved').revision,initial.revision);assert.equal(disk.get('sop-approved').terms.length,0);
 const changed=await memory.save({glossary}),q=disk.get('sop-approved');assert.equal(q.revision,changed.revision);assert.deepEqual(q.terms,[{sourceSHA:sha('demo sensor'),targetSHA:sha('測試感測器'),preset:'auto'}]);assert.ok(!JSON.stringify(q).includes('測試感測器'));assert.equal(q.payloadSHA,sha(JSON.stringify(['','',glossary])));assert.ok(!Object.hasOwn(disk.get('vetted'),'sopApproved'));
 const revoked=await memory.changeRecycle(r=>({...r,data:{...r.data,glossary:''}}));assert.equal(disk.get('sop-approved').terms.length,0);assert.equal(disk.get('sop-approved').revision,revoked.revision);
 const cleared=await memory.clear();assert.equal(disk.get('sop-approved').terms.length,0);assert.equal(disk.get('sop-approved').revision,cleared.revision);
});
test('existing record without projection gets atomic index only; no change to canonical revision or repeated writes',async()=>{
 const digest=sha('fixture'),record={version:1,revision:7,cleared:false,data:{...empty,automatic:JSON.stringify({version:1,rows:[{key:digest,blocked:true}]})}},f=fixture({vetted:record});
 const first=await f.memory.start();assert.equal(first.revision,7);assert.deepEqual(f.disk.get('sop-approved').automatic,[{key:digest,blocked:true}]);await f.memory.start();assert.equal(f.writes,1);assert.deepEqual(f.disk.get('vetted'),record);
});

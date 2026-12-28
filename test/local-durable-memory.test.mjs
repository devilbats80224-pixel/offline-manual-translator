import assert from 'node:assert/strict';
import test from 'node:test';
import {createDurableMemory} from '../src/local-durable-memory.mjs';
import {serializeCorrections} from '../src/translation-memory.mjs';
function fixture(){
 let raw,reads=0,seeds=0;const move=async f=>{if(!f)reads++;else{const next=f(structuredClone(raw));if(next!==undefined)raw=structuredClone(next);}return structuredClone(raw);};
 const validate=o=>({corrections:typeof o?.corrections==='string'?o.corrections:'',automatic:'',glossary:''});
 return {instance:()=>createDurableMemory({move,validate,seed:()=>{seeds++;return {corrections:'legacy',pdf:'raw-file'};}}),read:()=>raw,counters:()=>({reads,seeds})};
}
test('migrate vetted legacy once, commit then reopen readback and keep the immutable source separate',async()=>{
 const f=fixture(),a=f.instance();const r=await a.start();
 assert.equal(r.data.corrections,'legacy');assert.equal('pdf' in r.data,false);
 const b=f.instance();assert.deepEqual(await b.start(),r);
 assert.deepEqual(f.counters(),{reads:2,seeds:1});
});
test('clear creates a tombstone and no stale tab or legacy seed resurrects rows',async()=>{
 const f=fixture(),a=f.instance(),b=f.instance();await a.start();await b.start();
 await a.clear();await assert.rejects(b.save({corrections:'stale'}),/another tab/u);
 assert.deepEqual((await f.instance().start()).data,{corrections:'',automatic:'',glossary:''});
 assert.equal(f.read().cleared,true);assert.equal(f.counters().seeds,1);
 await b.save({corrections:'a new explicit correction'});assert.equal(f.read().data.corrections,'a new explicit correction');
});
test('a scheduled automatic write checks permission again inside the native update',async()=>{
 let disk,allow=true,releaseUpdate,entered;
 const entering=new Promise(r=>{entered=r;});
 const pause=new Promise(r=>{releaseUpdate=r;});
 let slow=false;
 const move=async update=>{
  if(update){
   if(slow){entered();await pause;}
   const candidate=update(structuredClone(disk));
   if(candidate!==undefined)disk=structuredClone(candidate);
  }
  return structuredClone(disk);
 };
 const memory=createDurableMemory({move,seed:()=>({automatic:'last valid'}),validate:x=>x});
 await memory.start();
 slow=true;
 const rejected=assert.rejects(memory.save({automatic:'should not persist'},{allowed:()=>allow}),{name:'AbortError'});
 await entering;allow=false;releaseUpdate();await rejected;
 assert.equal(disk.data.automatic,'last valid');
});
test('backup terms import preserves revision, never overwrites live terms or clears',async()=>{
 let raw;
 const move=async f=>{if(f){const next=f(structuredClone(raw));if(next!==undefined)raw=structuredClone(next);}return structuredClone(raw);};
 const validate=o=>({corrections:o?.corrections??'',automatic:'',glossary:''});
 const m=createDurableMemory({move,seed:()=>({}),validate});
 await m.start();
 const r={version:1,revision:14,cleared:false,data:{corrections:serializeCorrections([{scope:'fab',source:'Clean the chamber wall thoroughly.',translation:'徹底清潔腔室壁。'}])}};
 assert.equal(await m.restoreIfEmpty({...r,data:{corrections:'清潔腔室'}}),false,'unparseable external correction transport cannot convey authority');
 assert.equal(raw.revision,1);
 assert.equal(await m.restoreIfEmpty(r),true);assert.equal(raw.revision,14);
 assert.equal(raw.data.corrections,r.data.corrections);
 assert.equal(await m.restoreIfEmpty({...r,revision:19}),false);assert.equal(raw.revision,14);
 await m.clear();
 assert.equal(await m.restoreIfEmpty({...r,revision:50}),false);assert.equal(raw.cleared,true);
});

 test('memory usage is unknown before a verified readback and is exact serialized content thereafter',async()=>{
 const f=fixture(),a=f.instance();assert.equal(a.usage(),null);const row=await a.start();assert.equal(a.usage(),new TextEncoder().encode(JSON.stringify(row)).byteLength);const reads=f.counters().reads;assert.equal(a.usage(),a.usage());assert.equal(f.counters().reads,reads);
 });

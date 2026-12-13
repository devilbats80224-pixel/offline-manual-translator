import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {runInNewContext} from 'node:vm';

function context(){
 const events={},workers=[],revoked=[];
 const url={createObjectURL:()=> 'blob:offline',revokeObjectURL:x=>revoked.push(x)};
 class WorkerStub{
  constructor(){this.sent=[];workers.push(this);}
  postMessage(m,transfer=[]){this.sent.push({m,transfer});}
  emit(data){this.onmessage({data});}
  terminate(){this.terminated=true;}
 }
 const el={dataset:{resource:'runtime.wasm'},textContent:'YQ=='};
 const doc={querySelectorAll:()=>[el],querySelector:()=>({textContent:'worker fixture'})};
 const src=readFileSync(new URL('../src/engine.mjs',import.meta.url),'utf8');
 const srcForTest=src.replace('export async function openEngine','async function openEngine')+'\nopenEngine;';
 const load=runInNewContext(srcForTest,{document:doc,addEventListener:(k,v)=>events[k]=v,Uint8Array,atob,Blob,DOMException,URL:url,Worker:WorkerStub});
 return {load,events,workers,revoked};
}
test('offline WASM worker serves only embedded assets and coalesces starts',async()=>{
 const {load,workers}=context();
 const a=load(),b=load();
 assert.equal(workers.length,1);
 const w=workers[0],prep=w.sent.shift().m;
 assert.equal(prep.type,'prepare');
 w.emit({type:'asset',id:11,name:'runtime.wasm'});
 assert.equal(w.sent[0].m.asset.byteLength,1);
 assert.equal(w.sent[0].transfer[0],w.sent[0].m.asset);
 w.emit({type:'asset',id:12,name:'https://untrusted.invalid/'});
 assert.equal(w.sent[1].m.failure,true);
 w.emit({type:'result',id:prep.id,value:true});
 assert.equal(await a,await b);
});
test('page replacement ends old WASM ownership and rejects pending calls',async()=>{
 const {load,events,workers,revoked}=context();
 const first=load(),w=workers[0];
 const prep=w.sent.shift().m;
 w.emit({type:'result',id:prep.id,value:true});
 const session=await first;
 const active=session.translate('A test string');
 await Promise.resolve();
 assert.ok(w.sent.some(({m})=>m.type==='translate'));
 events.pagehide();
 await assert.rejects(active,/已關閉或離開/);
 assert.equal(w.terminated,true);
 assert.ok(revoked.includes('blob:offline'));
 const next=load();
 assert.equal(workers.length,2);
 const now=workers[1],p=now.sent.shift().m;
 w.emit({type:'result',id:p.id,value:false});
 now.emit({type:'result',id:p.id,value:true});
 assert.equal(await next,session);
});

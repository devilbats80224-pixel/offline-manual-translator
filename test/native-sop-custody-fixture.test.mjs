import assert from 'node:assert/strict';
import {once} from 'node:events';
import {MessageChannel} from 'node:worker_threads';
import test from 'node:test';
import {custody} from './native-sop-custody-fixture.mjs';
const png=last=>new Blob([new Uint8Array([137,80,78,71,last])],{type:'image/png'});
async function run(mode){
 const {port1,port2}=new MessageChannel(),{port1:host,port2:child}=new MessageChannel();
 const native=crypto.subtle.digest.bind(crypto.subtle),receiver={},id='d',nonce='n',page=3;
 let generation=2,now=25;const signal=new AbortController();
 let release,enter;const wait=new Promise(r=>{release=r;}),entered=new Promise(r=>{enter=r;});
 let digestCalls=0,readCalls=0,closed=0;const events=[];let objectUrl;
 const all=[port1,port2,host,child];
 const closeEvents=Promise.all(all.map(p=>once(p,'close').then(()=>{closed++;})));
 const receipts=[];
 const c=custody({id,nonce,page,receiver,origin:'fixture',generation,port:port1,current:()=>generation,
  clock:()=>now,deadline:50,signal:signal.signal,diagnostic:x=>events.push(x),barrier:()=>closeEvents,
  read:b=>{assert.equal(closed,4,'all real close events before first arrayBuffer');readCalls++;if(mode==='read')throw Error();return b.arrayBuffer();},
  digest:mode==='insecure'?null:async b=>{
   digestCalls++;enter();await wait;if(mode==='reject')throw new Error('test-only read rejection');
   return native('SHA-256',b);
  },onMatch:r=>receipts.push(r)});
 try{
  const event=once(host,'message');
  if(mode!=='missing')child.postMessage({kind:'test-stage-custody',id,nonce,page,dirty:20,enrolled:true,blob:png(mode==='byte'?2:1)});
  const stage=async()=>{
   if(mode==='missing')return;
   const [packet]=await event;
   const holder={origin:'fixture',source:receiver,data:packet};
   const taken=c.stage(holder);
   holder.source=null;holder.origin='detached';holder.data.blob=png(4);
   return {taken};
  };
  const reply=async()=>{
   const delivered=once(port1,'message');
   port2.postMessage({type:'sop:page-focus:v1',id,page,phase:'preview',blob:png(1)});
   const [data]=await delivered,holder={data};
   void c.reply(holder,mode==='port'?host:port1);
   const displayed=mode==='display'?png(1):data.blob;objectUrl=URL.createObjectURL(displayed);
   const shown=c.displayed(displayed,objectUrl);
   holder.data.blob=png(3);return {shown};
  };
  let pending;
  if(mode==='reply-first'){void(await reply());pending=(await stage()).taken;}
  else{await stage();pending=(await reply()).shown;}
  for(const cache of all)cache.close();
  if(['expiry','generation','revoke-digest'].includes(mode)){
   await entered;
   if(mode==='expiry')now=50;
   if(mode==='generation')generation++;
   if(mode==='revoke-digest')signal.abort();
  }
  if(mode==='revoke-snapshot')signal.abort();
  release();await pending;
  if(receipts.length){
   const urlData=new Uint8Array(await(await fetch(receipts[0].url)).arrayBuffer());
   assert.deepEqual(urlData,new Uint8Array(await receipts[0].blob.arrayBuffer()),'actual URL response bound to displayed blob');
  }
  return {receipts,digestCalls,readCalls,closed,events};
 }finally{release();for(const cache of all)cache.close();if(objectUrl)URL.revokeObjectURL(objectUrl);}
}
for(const mode of ['stage-first','reply-first'])test(mode+' with real closed ports, mutated original event and delayed digest',async()=>{
 const r=await run(mode);assert.equal(r.digestCalls,2);assert.equal(r.readCalls,2);assert.equal(r.closed,4);assert.equal(r.receipts.length,1);assert.equal(r.receipts[0].dirty,20);
 assert.deepEqual(new Uint8Array(await r.receipts[0].blob.arrayBuffer()),[137,80,78,71,1].reduce((x,v,i)=>(x[i]=v,x),new Uint8Array(5)));
});
for(const [mode,want] of Object.entries({port:[],generation:['stale'],display:[],byte:['mismatch'],missing:[],
 'revoke-snapshot':['cancelled'],'revoke-digest':['cancelled'],expiry:['expired'],reject:['digest'],read:['read'],insecure:['secure-context']}))
 test(mode+' fails closed with bounded reason when applicable',async()=>{
  const r=await run(mode);assert.deepEqual(r.receipts,[]);assert.deepEqual(r.events,want);
  if(['read','insecure','revoke-snapshot'].includes(mode))assert.equal(r.digestCalls,0);
  if(mode==='revoke-snapshot')assert.equal(r.readCalls,0);
 });

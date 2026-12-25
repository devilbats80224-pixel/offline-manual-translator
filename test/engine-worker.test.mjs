import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {runInNewContext} from 'node:vm';
import {decodePackedResource,packedResources} from '../src/packed-resource.mjs';

function context(webKit=false,{holdFallback=false,reopened=false,observe=false}={}){
 const events={},workers=[],revoked=[],timers=new Map();let nextTimer=0;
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
 const observationSource=readFileSync(new URL('../src/local-model-request-observation.mjs',import.meta.url),'utf8').replace(/^export /gmu,'');
 const srcForTest=observationSource+'\n'+src.replace("import {recordLocalModelRequest} from './local-model-request-observation.mjs';",'').replace("import {decodePackedResource,packedResources} from './packed-resource.mjs';",'').replace(/^export (?:async )?(?=(?:const|function) )/gmu,m=>m.replace('export ','')).replace("await import('./engine-wasm-core.mjs')",'await loadCore()')+'\n({openEngine,createAuxiliaryEngine,readObservation:()=>globalThis.__readLocalModelRequests?.()});';
 let fallbackStarts=0,fallbackDisposals=0,fallbackProgress,finishFallback;
 const loadCore=async()=>({loadWasmEngine:async(_read,_keys,progress)=>{fallbackStarts++;fallbackProgress=progress;if(holdFallback)await new Promise(r=>{finishFallback=r;});return {translate:async t=>'本機：'+t,dispose(){fallbackDisposals++;}};}});
 const {openEngine:load,createAuxiliaryEngine:auxiliary,readObservation}=runInNewContext(srcForTest,{__observeLocalModelRequests:observe,document:doc,loadCore,decodePackedResource,packedResources,sessionStorage:{getItem:()=>reopened?"ready":null,setItem:()=>{}},navigator:{userAgent:webKit?'Mozilla/5.0 (iPhone) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile Safari/604.1':''},addEventListener:(k,v)=>events[k]=v,removeEventListener:(k,v)=>{if(events[k]===v)delete events[k];},Uint8Array,atob,Blob,DOMException,URL:url,Worker:WorkerStub,setTimeout:(f,ms)=>{const i=++nextTimer;timers.set(i,{f,ms});return i;},clearTimeout:i=>timers.delete(i)});
 return {load,auxiliary,readObservation,events,workers,revoked,fallbackStarts:()=>fallbackStarts,fallbackDisposals:()=>fallbackDisposals,progress:p=>fallbackProgress(p),finish:()=>finishFallback(),inspect:()=>[...timers].map(([id,{ms}])=>({id,ms})),fire:()=>{const [i,{f}]=timers.entries().next().value;timers.delete(i);f();}};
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

test('a silent cold worker is replaced once and simultaneous callers share the recovered engine',async()=>{
 const {load,workers,fire}=context(),steps=[];
 const a=load((phase)=>steps.push(phase));
 const b=load();
 const old=workers[0],attempt=old.sent[0].m;
 fire();
 for(let i=0;i<4;i++)await Promise.resolve();
 const current=workers[1];
 assert.equal(old.terminated,true);
 assert.ok(current,'must retry automatically after a cold worker never replies');
 assert.equal(workers.length,2);
 old.emit({type:'result',id:attempt.id,value:true});
 current.emit({type:'result',id:current.sent[0].m.id,value:true});
 assert.equal(await a,await b);
 assert.deepEqual(steps,['retry']);
});
test('two silent boot workers fail visibly and never start a third in that attempt',async()=>{
 const {load,workers,fire}=context();
 const flight=load();
 const caught=assert.rejects(flight,/未回應/u);
 fire();for(let i=0;i<4;i++)await Promise.resolve();fire();
 await caught;
 assert.equal(workers.length,2);
 assert.ok(workers.every(w=>w.terminated));
});

test('worker blob remains available throughout instance ownership and is revoked on close',async()=>{
 const {load,events,workers,revoked}=context();
 const opening=load();
 const w=workers[0],prep=w.sent[0].m;
 w.emit({type:'asset',id:1,name:'runtime.wasm'});
 assert.deepEqual(revoked,[],'a first asset message does not prove all deferred worker loading has finished');
 w.emit({type:'result',id:prep.id,value:true});
 await opening;
 assert.deepEqual(revoked,[],'the current worker owns one blob URL until termination');
 events.pagehide();
 assert.deepEqual(revoked,['blob:offline']);
});

test('WebKit recovers from a silent worker through one local independent runtime',async()=>{
 const {load,workers,events,fire,fallbackStarts,fallbackDisposals}=context(true);
 const pending=load(),same=load();
 assert.equal(workers.length,1);
 fire();
 const winner=await Promise.race([pending,new Promise((_,reject)=>setTimeout(()=>reject(Error('WebKit used the same silent worker owner again')),100))]);
 assert.equal(await same,winner);
 assert.equal(workers.length,1);assert.equal(workers[0].terminated,true);
 assert.equal(fallbackStarts(),1);assert.equal(await winner.translate('review line'),'本機：review line');
 events.pagehide();assert.equal(fallbackDisposals(),1);
});

test('working WebKit fallback gets an idle renewal but still has a fixed maximum boot budget',async()=>{
 const c=context(true,{holdFallback:true});
 const promise=c.load();
 c.fire();for(let i=0;i<8;i++)await Promise.resolve();
 assert.equal(c.fallbackStarts(),1);
 const first=c.inspect();
 assert.deepEqual(first.map(v=>v.ms).sort((a,b)=>a-b),[22000,52000]);
 c.progress('runtime-module-ready');
 const later=c.inspect();
 assert.equal(later.find(x=>x.ms===52000).id,first.find(x=>x.ms===52000).id);
 assert.notEqual(later.find(x=>x.ms===22000).id,first.find(x=>x.ms===22000).id);
 c.finish();
 const session=await promise;
 assert.equal(await session.translate('retained result'),'本機：retained result');
 assert.equal(c.inspect().length,0);
});

test('WebKit retries an unanswered translation once in the independent local runtime after a successful probe',async()=>{
 const {load,workers,fire,fallbackStarts}=context(true);
 const opening=load(),w=workers[0];
 w.emit({type:'result',id:w.sent[0].m.id,value:true});
 const session=await opening;
 const probe=session.translate('Safety check');
 await Promise.resolve();
 w.emit({type:'result',id:w.sent.at(-1).m.id,value:'安全檢查'});
 assert.equal(await probe,'安全檢查');
 const waiting=session.translate('second fixture');
 await Promise.resolve();
 assert.equal(w.sent.at(-1).m.type,'translate');
 fire();
 assert.equal(await waiting,'本機：second fixture');
 assert.equal(w.terminated,true);
 assert.equal(workers.length,1);
 assert.equal(fallbackStarts(),1);
});

test('WebKit same-tab reload keeps inference off the page and never starts a second engine on success',async()=>{
 const c=context(true,{reopened:true});
 const phases=[];
 const a=c.load(phase=>phases.push(phase)),b=c.load();
 assert.equal(c.workers.length,1,'A WebKit reload must be able to keep inference off its UI thread');
 const owner=c.workers[0],prep=owner.sent.shift().m;
 owner.emit({type:'result',id:prep.id,value:true});
 const session=await a;assert.equal(await b,session);
 const translation=session.translate('scan bounds');
 await Promise.resolve();
 const call=owner.sent.shift().m;
 assert.equal(call.type,'translate');
 owner.emit({type:'result',id:call.id,value:'掃描範圍'});
 assert.equal(await translation,'掃描範圍');
 assert.equal(c.fallbackStarts(),0);
 assert.ok(phases.includes('reopened-worker'));
});

test('in-page WebKit fallback decompresses one embedded asset at a time',async()=>{
 const source=readFileSync(new URL('../src/engine.mjs',import.meta.url),'utf8');
 const start=source.indexOf('function serializeAssetReads('),end=source.indexOf('async function startLocalFallback');
 assert.ok(start>=0&&end>start);
 const serialize=runInNewContext(source.slice(start,end)+'\nserializeAssetReads;');
 const begun=[];let release;
 const read=serialize(async asset=>{
  begun.push(asset);
  if(asset==='encoder')await new Promise(r=>{release=r;});
  return asset;
 });
 const one=read('encoder'),two=read('decoder');
 await Promise.resolve();
 assert.deepEqual(begun,['encoder']);
 release();assert.deepEqual(await Promise.all([one,two]),['encoder','decoder']);
 assert.deepEqual(begun,['encoder','decoder']);
});

test('an auxiliary timeout does not start a third worker or kill the primary',async()=>{
 const c=context(true);
 const main=c.load(),primary=c.workers[0],p=primary.sent.shift().m;
 primary.emit({type:'result',id:p.id,value:true});
 const live=await main;
 const aux=c.auxiliary(),pending=aux.open();
 const secondary=c.workers[1];
 c.fire();await assert.rejects(pending,/未回應/u);
 assert.equal(c.workers.length,2);assert.equal(c.fallbackStarts(),0);
 aux.close();
 assert.equal(secondary.terminated,true);assert.equal(primary.terminated,undefined);
 const query=live.translate('original');
 await Promise.resolve();
 const d=primary.sent.shift().m;
 primary.emit({type:'result',id:d.id,value:'原文'});
 assert.equal(await query,'原文');
});

test('actual owner records exact successful Worker dispatch without adding provenance to its wire message',async()=>{
 const {load,workers,readObservation}=context(false,{observe:true}),first=load(),w=workers[0],prep=w.sent.shift().m;
 w.emit({type:'result',id:prep.id,value:true});const session=await first,contextKey={},source={};
 for(let i=0;i<2;i++){
  const pending=session.translate('invented input',{provenance:{area:'body',context:contextKey,source,reason:'primary'}});await Promise.resolve();
  const msg=w.sent.shift().m;assert.deepEqual(Object.keys(msg).sort(),['id','text','type']);assert.equal(msg.text,'invented input');
  w.emit({type:'result',id:msg.id,value:'測試'});await pending;
 }
 const report=readObservation();assert.equal(report.workerRequests,2);assert.equal(report.sameSourceContextDuplicates,1);assert.equal(report.areas.body,2);assert.doesNotMatch(JSON.stringify(report),/invented input/);
});

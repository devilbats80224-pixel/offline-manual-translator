import test from 'node:test';import assert from 'node:assert/strict';
import {fixtureTranslationReply} from './fixture-translation-worker-protocol.mjs';
import {resolveTrainedMozillaResult} from '../src/trained-mozilla-product-authority.mjs';
test('synthetic provider emits the real distinct legacy and native result envelopes, including vectors',()=>{
 const source='A small blue marker sits beside a blank card.',target='unverified word sequence',read=s=>{assert.equal(s,source);return target;};
 const native={type:'translate',text:source,nativeScope:null};
 assert.throws(()=>resolveTrainedMozillaResult(source,target,null),/unavailable/,'old bare string is not accepted by native model authority');
 assert.equal(resolveTrainedMozillaResult(source,fixtureTranslationReply(native,read).value,null),target);
 assert.deepEqual(fixtureTranslationReply({type:'translate',text:source},read),{handled:true,value:target});
 const batch={type:'translate-batch',sources:[source,source],nativeScopes:[null,null]};assert.deepEqual(fixtureTranslationReply(batch,read).value.map(r=>resolveTrainedMozillaResult(source,r,null)),[target,target]);
 assert.deepEqual(fixtureTranslationReply({type:'translate-batch',sources:[source]},read).value,[{ok:true,target}]);
 assert.deepEqual(fixtureTranslationReply({type:'prepare'},read),{handled:true,value:true});assert.deepEqual(fixtureTranslationReply({type:'asset'},read),{handled:false});
});

test('actual late-reference browser fixture accepts native safety and vector wire without promoting unverified text',async()=>{
 const {readFile}=await import('node:fs/promises');const code=await readFile(new URL('./late-verified-term-browser.mjs',import.meta.url),'utf8');
 const start=code.indexOf('const Native=Worker;window.fixtureTranslationCalls=[];'),end=code.indexOf('window.Worker.prototype=Object.create(Native.prototype);',start);
 assert.ok(start>=0&&end>start);class Native{};const window={};
 const workerFactory=new Function('Worker','window','globalThis','queueMicrotask',code.slice(start,end)+'return window.Worker;')(Native,window,{fixtureTranslationReply},f=>f());
 const stub=workerFactory('ignored',{name:'offline-translation'}),received=[];stub.onmessage=e=>received.push(e.data.value);
 stub.postMessage({type:'prepare',id:1});assert.equal(received.shift(),true);
 stub.postMessage({type:'translate',id:2,text:'Safety check',nativeScope:null});assert.equal(resolveTrainedMozillaResult('Safety check',received.shift(),null),'安全檢查');
 const sources=['Quartz holder inspection','Defect reduction'];stub.postMessage({type:'translate-batch',id:3,sources,nativeScopes:[null,null]});const vector=received.shift();assert.equal(vector.length,2);assert.deepEqual(vector.map((r,i)=>resolveTrainedMozillaResult(sources[i],r,null)),['檢查石英承座。','Defect reduction']);assert.ok(vector.every(r=>r.exactNativeAction===false&&r.provisional===true));
 stub.postMessage({type:'translate',id:4,text:'Safety check'});assert.equal(received.shift(),'安全檢查');assert.deepEqual(window.fixtureTranslationCalls,['Safety check',...sources,'Safety check']);
});

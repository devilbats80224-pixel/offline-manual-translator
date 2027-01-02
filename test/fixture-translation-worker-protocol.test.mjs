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

test('all existing deterministic browser fixture worker handlers honor actual native single and vector replies without minting authority',async()=>{
 const {readFile}=await import('node:fs/promises');
 const cases=[['controlled-wipe-packaged-browser.mjs','Synthetic source','Synthetic source'],['native-white-procedure-render-browser.mjs','Synthetic source','unverified output'],['procedure-dimension-browser.mjs','Hold the pump','將幫浦維持在 15 °C，共 40 分鐘。'],['scoped-shared-reuse-render-smoke.mjs','Synthetic source','unverified output'],['plain-text-packaged-browser.mjs','Synthetic source','Synthetic source'],['native-sentence-fallback-browser.mjs','Synthetic source','Synthetic corrected target'],['public-sentence-fallback-browser.mjs','Synthetic source','unverified word sequence'],['consented-excerpts-browser.mjs','Synthetic source','unverified word sequence']];
 for(const [file,source,target] of cases){
  const code=await readFile(new URL(file,import.meta.url),'utf8'),classStub=code.includes('postMessage(m){'),marker=classStub?'postMessage(m){':'Worker.prototype.postMessage=function(m,...a){';
  const start=code.indexOf(marker)+marker.length,end=code.indexOf(classStub?'   }};':'  };',start);assert.ok(start>=marker.length&&end>start,file);
  const window={syntheticWipeCalls:[],fixtureModelCalls:[],knownModelQueries:[],fixtureWorkerPhases:[],__txtWorkerCalls:0,storedRepairCalls:0};const replies=[];
  const owner={onmessage:e=>replies.push(e.data.value),dispatchEvent:e=>replies.push(e.data.value)};
  const handle=new Function('m','a','window','globalThis','queueMicrotask','send','MessageEvent','staleSource','correctedTarget','delayed',code.slice(start,end));
  const send=async m=>{handle.call(owner,m,[],window,{fixtureTranslationReply},f=>f(),()=>{},class {constructor(_type,opts){Object.assign(this,opts);}},source,target,Promise.resolve());await Promise.resolve();};
  await send({type:'prepare',id:1});assert.equal(replies.shift(),true,file);const snapshot=createLocalNativeActionSnapshot();await send({type:'native-inventory',snapshot,id:11});assert.equal(replies.shift(),snapshot.revision,file);
  await send({type:'translate',id:2,text:'Safety check',nativeScope:null});assert.equal(resolveTrainedMozillaResult('Safety check',replies.shift(),null),'安全檢查',file);
  await send({type:'translate-batch',id:3,sources:[source],nativeScopes:[null]});const vector=replies.shift();assert.equal(vector.length,1,file);assert.equal(resolveTrainedMozillaResult(source,vector[0],null),target,file);assert.equal(vector[0].exactNativeAction,false,file);
  await send({type:'translate',id:4,text:source});assert.equal(replies.shift(),target,file);
 }
});

import {createLocalNativeActionSnapshot} from '../src/local-native-action-format.mjs';
test('test-only synthetic model acknowledges current inventory protocol, without authorizing any target',()=>{ const snapshot=createLocalNativeActionSnapshot();const fail=()=>{throw Error('inventory cannot infer')};assert.deepEqual(fixtureTranslationReply({type:'native-inventory',snapshot},fail),{handled:true,value:snapshot.revision});assert.throws(()=>fixtureTranslationReply({type:'native-inventory',snapshot:{...snapshot,revision:'wrong'}},fail),/invalid synthetic inventory/);});

test('public bibliography unsupported-source fixture completes only engine health, then returns genuinely unsupported owner with no authority',async()=>{
 const {readFile}=await import('node:fs/promises'),code=await readFile(new URL('./public-excerpt-browser.mjs',import.meta.url),'utf8'),marker='Worker.prototype.postMessage=function(m,...args){';
 const unsupportedStart=code.indexOf('globalThis.fixtureUnsupportedTranslationCalls=0;');assert.ok(unsupportedStart>=0);
 const start=code.indexOf(marker,unsupportedStart)+marker.length,end=code.indexOf('};});',start);assert.ok(start>=marker.length&&end>start);
 const recoveredStart=code.indexOf(marker,code.indexOf('globalThis.fixtureRecoveredWorkerSends='))+marker.length,recoveredEnd=code.indexOf('};',recoveredStart);assert.ok(recoveredStart>0&&recoveredEnd>recoveredStart&&recoveredEnd<unsupportedStart);
 const actualRecoveredSend=new Function('m','args','globalThis','send',code.slice(recoveredStart,recoveredEnd));
 let forwarded=0;const recoveryState={fixtureRecoveredWorkerSends:{prepare:0,translate:0,'translate-batch':0,'native-inventory':0}},nativeRequest={type:'translate',id:22,text:'invented local test'};
 const realSend=(message)=>{forwarded++;assert.equal(message,nativeRequest);return 'real worker return';};
 assert.equal(actualRecoveredSend(nativeRequest,[],recoveryState,realSend),'real worker return');assert.equal(forwarded,1);assert.equal(recoveryState.fixtureRecoveredWorkerSends.translate,1);
 const state={fixtureTranslationReply,fixtureUnsupportedTranslationCalls:0},replies=[],owner={dispatchEvent:e=>replies.push(e.data.value)};
 const handle=new Function('m','args','globalThis','queueMicrotask','send','MessageEvent',code.slice(start,end));
 const run=m=>handle.call(owner,m,[],state,f=>f(),()=>assert.fail('unexpected real allocation'),class{constructor(_type,opts){Object.assign(this,opts);}});
 run({type:'translate',id:1,text:'Safety check',nativeScope:null});const health=replies.shift();assert.equal(resolveTrainedMozillaResult('Safety check',health,null),'安全檢查');assert.equal(health.exactNativeAction,false);assert.equal(state.fixtureUnsupportedTranslationCalls,0);
 const source='Plasma etch chamber: defect reduction, defect analysis, defect classification, and vacuum seal.';
 run({type:'translate-batch',id:2,sources:[source],nativeScopes:[null]});const [unsupported]=replies.shift();assert.equal(resolveTrainedMozillaResult(source,unsupported,null),'unverified word sequence');assert.equal(unsupported.exactNativeAction,false);assert.equal(unsupported.provisional,true);assert.equal(state.fixtureUnsupportedTranslationCalls,1);
});

test('only actually unsupported exact synthetic public phrase may attempt a scoped first fallback; known or recovered same source stays offline',async()=>{
 const {exactSyntheticPublicShortRequest}=await import('./fixture-public-short-request.mjs');
 const source='Plasma etch chamber: defect reduction, defect analysis, defect classification, and vacuum seal.',url='https://api.mymemory.translated.net/get?'+new URLSearchParams({q:source,langpair:'en|zh-TW'}),args={url,method:'GET',body:null,headers:{},expectedSource:source,eligible:true};
 assert.deepEqual(exactSyntheticPublicShortRequest(args),{query:source,langpair:'en|zh-TW',method:'GET',body:null});
 for(const bad of [{eligible:false},{expectedSource:'different public source'},{url:url+'&filename=private.pdf'},{url:url+'&q=private'},{url:url+'#fragment'},{url:url.replace('https://','https://user:secret@')},{url:url.replace('/get?','/other?')},{url:url.replace('api.mymemory.translated.net','example.invalid')},{method:'POST'},{body:'private'},{headers:{referer:'private'}},{headers:{cookie:'private'}},{headers:{authorization:'private'}},{headers:null}])assert.equal(exactSyntheticPublicShortRequest({...args,...bad}),null);
});

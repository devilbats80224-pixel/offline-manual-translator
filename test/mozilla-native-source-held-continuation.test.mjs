import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {runInNewContext} from 'node:vm';
import {renderText,parseGlossary,isMozillaVectorItemHeld,localGenerationHeldDraft} from '../src/core.mjs';import {runOrderedMozillaOwners,createMozillaPageBatch} from '../src/mozilla-owner-batch.mjs';import {tryTargetRepair} from '../src/upload-coverage.mjs';
const typed='MOZILLA_NATIVE_SOURCE_HELD',bad='Check the test indicator for visible damage.',good='Record the measured value.',target='記錄測量值。';
const fail=()=>Object.assign(Error('Current source semantic owner held'),{code:typed});
const read=f=>readFileSync(new URL('../src/'+f,import.meta.url),'utf8');
test('actual worker forwards only the closed native source-held code, does not reset healthy session',async()=>{
 const calls=[],posted=[];let handle,starts=0;
 const body=read('engine-worker.mjs').replace(/^import .*;\n/gmu,'');
 runInNewContext(body,{loadWasmEngine:async()=>{starts++;return {translate:async s=>{calls.push(s);if(s===bad)throw fail();if(s===good)return {text:target,exactNativeAction:false,provisional:true};throw Object.assign(Error('other error'),{code:'UNTRUSTED'});}}},decodeModelAssetTransfer(){throw Error('unexpected fixture asset');},addEventListener:(n,fn)=>{assert.equal(n,'message');handle=fn;},postMessage:r=>posted.push(r)});
 await handle({data:{type:'prepare',id:1,resources:[]}});await handle({data:{type:'translate',id:2,text:bad}});await handle({data:{type:'translate',id:3,text:good}});await handle({data:{type:'translate',id:4,text:'Other'}});
 assert.equal(posted[1].errorCode,typed);assert.equal(posted[2].value.text,target);assert.equal(posted[3].errorCode,undefined);assert.deepEqual(calls,[bad,good,'Other']);assert.equal(starts,1);
 // Check the real host receiving line directly. Unknown error codes are
 // deliberately not attached; this is the same host branch as runtime.
 const line=read('engine.mjs').split('\n').find(x=>x.includes('waiting.delete(data.id);if(data.error)'));
 assert.ok(line);const receive=new Function('waiting','data','p',line);
 const consume=data=>{let captured;const waiting=new Map([[data.id,{}]]);receive(waiting,data,{resolve(){},reject:e=>captured=e});assert.equal(waiting.size,0);return captured;};
 assert.equal(consume(posted[1]).code,typed);assert.equal(consume({...posted[1],errorCode:'UNTRUSTED'}).code,undefined);
});
test('typed single and vector source hold keep exact original, advance independent sibling and never invoke automatic same-source repair',async()=>{
 const terms=parseGlossary(''),calls=[];
 globalThis.__MOZILLA_ENGINE__=true;globalThis.__TRAINED_MOZILLA_NATIVE__=true;
 try{
 const rows=await runOrderedMozillaOwners([bad,good],s=>renderText(s,terms,async wire=>{calls.push(wire);if(s===bad)throw fail();return target;},{authoredWholeSource:true}),{width:2});
 assert.deepEqual(calls.sort(),[bad,good].sort());assert.equal(rows[0].text,bad);assert.equal(rows[0].issue,'mozilla-native-source-held');assert.ok(isMozillaVectorItemHeld(rows[0]));assert.equal(rows[0].verifiedProcedure,false);assert.equal(rows[1].text,target);assert.equal(rows[1].untranslated,false);
 let repair=0;assert.equal(await tryTargetRepair({source:bad,draft:rows[0],maintenance:true,eligible:true,current:()=>true,alternate:()=>{repair++;return {text:'不應猜測'};},accept:()=>true}),rows[0]);assert.equal(repair,0);
 assert.equal(localGenerationHeldDraft(bad,Object.assign(Error(),{code:'UNTRUSTED'})),null);await assert.rejects(()=>renderText(bad,terms,async()=>{throw Error('runtime failure');},{authoredWholeSource:true}),/runtime failure/);
 const context={},batch=createMozillaPageBatch(async input=>input.map(r=>r.text===bad?{ok:false,code:typed}:{ok:true,target}),{width:2});
 try{const a=batch.request(bad,{source:{},context}),b=batch.request(good,{source:{},context});const result=await Promise.allSettled([a,b]);assert.equal(result[0].reason.code,typed);assert.equal(result[1].value,target);}finally{await batch.close();}
 }finally{delete globalThis.__MOZILLA_ENGINE__;delete globalThis.__TRAINED_MOZILLA_NATIVE__;}
});

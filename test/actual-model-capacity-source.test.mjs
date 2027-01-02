import test from 'node:test';import assert from 'node:assert/strict';
import {actualMarianCapacityHold,actualModelCapacityParts,recoverActualModelCapacity} from '../src/actual-model-capacity-source.mjs';
const hold={text:'original',untranslated:true,issue:'marian-input-token-limit'},accept=(s,t)=>({ 'Inspect the cover. ':'檢查蓋板。','Record the actual 25 nm thickness. ':'記錄實際 25 nm 厚度。','Wait for the tool.':'等待機台。','Check the bracket; ':'檢查支架；','remove the cover.':'取下蓋板。'}[s]===t),draft=t=>({text:t,untranslated:false});
test('only actual capacity error authorizes original complete sentence/independent semicolon clause split; exact bytes and protected content are preserved',async()=>{
 const source='Inspect the cover. Record the actual 25 nm thickness. Wait for the tool.';const parts=actualModelCapacityParts(source);assert.equal(parts.join(''),source);assert.equal(parts.length,3);
 let requested=[];const r=await recoverActualModelCapacity(source,hold,{translate:async p=>{requested.push(p);return p.startsWith('Inspect')?draft('檢查蓋板。'):p.startsWith('Record')?draft('記錄實際 25 nm 厚度。'):draft('等待機台。');},accept,acceptWhole:()=>true});
 assert.equal(r.untranslated,false);assert.equal(requested.length,3);assert.match(r.text,/25 nm/);assert.equal(await recoverActualModelCapacity(source,{...hold,issue:'unknown-model-result'},{translate:()=>{throw Error('no reprocessing')},accept}),null);
 assert.deepEqual(actualModelCapacityParts('Check the bracket; remove the cover.'),['Check the bracket; ','remove the cover.']);assert.equal(actualModelCapacityParts('Check the (A; B) bracket.'),null);
});
test('one actual failed clause retains exact original while every completed neighbor is immediately screened and preserved; no complete or learning authority',async()=>{
 const source='Inspect the cover. Record the actual 25 nm thickness. Wait for the tool.',events=[];
 const r=await recoverActualModelCapacity(source,hold,{translate:async p=>p.startsWith('Inspect')?draft('檢查蓋板。'):p.startsWith('Record')?hold:draft('等待機台。'),accept,onPart:e=>events.push(e)});
 assert.equal(r.untranslated,true);assert.equal(r.verifiedProcedure,false);assert.equal(r.partialSourceReading,true);assert.equal(r.text,'檢查蓋板。 Record the actual 25 nm thickness. 等待機台。');assert.deepEqual(events.map(x=>x.translated),[true,false,true]);
 assert.equal(await recoverActualModelCapacity(source,hold,{current:()=>false,translate:()=>{throw Error('stale')},accept}),null);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {renderText} from '../src/core.mjs';
import {printedNumericInvariant} from '../src/printed-literal-policy.mjs';
import {translationIssues} from '../src/translation-quality.mjs';

const terms=new Map(),ctx={maintenanceContext:true,documentMaintenanceContext:true};
const follow='Carefully examine the red fixture near the bracket (See Fig 812)';
const caption='Fig 813: The bracket fits beneath the plate';
const marker='QZXMN0000XZQ';
test('failed ordinary figure body gets one distinct complete protected-address retry; success remains review-only',async()=>{
 for(const [source,answer,target] of [
  [follow,'請仔細檢查支架旁的紅色治具。 '+marker,'請仔細檢查支架旁的紅色治具（見圖 812）。'],
  [caption,marker+' 支架位於板件下方','圖 813：支架位於板件下方']
 ]){
  const calls=[],r=await renderText(source,terms,async s=>{calls.push(s);return s.includes(marker)?answer:s;},ctx);
  assert.equal(r.text,target);assert.equal(r.retryKind,'figure-protected-whole');assert.equal(r.review,true);assert.equal(r.verifiedProcedure,false);assert.equal(r.untranslated,false);
  assert.equal(calls.length,2);assert.notEqual(calls[0],calls[1]);assert.ok(calls[1].includes(marker));
  assert.ok(printedNumericInvariant(source,r.text).exact);assert.deepEqual(translationIssues(source,r.text,true),[]);
 }
});
test('successful body and known failed retry do not receive an extra whole request',async()=>{
 for(const [source,answer,target] of [[follow,'請仔細檢查支架旁的紅色治具。','請仔細檢查支架旁的紅色治具（見圖 812）。'],[caption,'支架位於板件下方','圖 813：支架位於板件下方']]){
  let calls=0;const r=await renderText(source,terms,async()=>{calls++;return answer;},ctx);
  assert.equal(r.text,target);assert.equal(calls,1);assert.notEqual(r.retryKind,'figure-protected-whole');
 }
 let calls=0,skips=0;
 const r=await renderText(caption,terms,async s=>{calls++;return s;},{...ctx,verifiedFailedAnchorRetry:async q=>{if(q.startsWith(marker)){skips++;return true;}return false;}});
 assert.equal(r.text,caption);assert.equal(r.untranslated,true);assert.equal(calls,1);assert.equal(skips,1);
});
test('whole retry never accepts lost, duplicate, moved, changed or echoed address, nor fake Han with English residue',async()=>{
 for(const raw of ['中文',marker+marker+' 中文','中文 '+marker,marker.replace('0000','0001')+' 中文',marker+' The bracket fits beneath the plate 中文',marker+' （The bracket fits beneath the plate）中文',marker+' 中文 999',marker+' 中文 '+marker]){
  let calls=0;const r=await renderText(caption,terms,async s=>{calls++;return s.includes(marker)?raw:s;},ctx);
  assert.equal(r.text,caption);assert.equal(r.untranslated,true);assert.equal(calls,2);
 }
});
test('complete figure retry preserves every marked identity, numeric order and condition',async()=>{
 const source='Fig 814: Do not remove the Fictiwafer® before inspection';
 const invalid=['請勿移除 Fictiwafer®。','移除 Fictiwafer®。','請勿移除 Fictiwafer™，須在檢查後。','請勿在檢查前移除 Fictiwafer® 42。','請勿在檢查前移除 Fictiwafer® Fictiwafer®。'];
 for(const t of invalid){
  const r=await renderText(source,terms,async q=>q.startsWith(marker)?marker+' '+t:q,ctx);
  assert.equal(r.untranslated,true);assert.equal(r.text,source);
 }
 const r=await renderText(source,terms,async q=>q.startsWith(marker)?marker+' 請勿在檢查前移除 Fictiwafer®。':q,ctx);
 assert.equal(r.text,'圖 814：請勿在檢查前移除 Fictiwafer®。');assert.equal(r.review,true);assert.equal(r.verifiedProcedure,false);
});

test('explicit incomplete source never enters figure retry; optional provider failure holds without hiding cancellation',async()=>{
 let calls=0;
 const source='Fig 815: identify the area that needs the',r=await renderText(source,terms,async q=>{calls++;return q;},ctx);
 assert.equal(r.text,source);assert.equal(r.untranslated,true);assert.equal(calls,0);
 const failed=await renderText(caption,terms,async q=>{if(q.startsWith(marker))throw Error('provider unavailable');return q;},ctx);
 assert.equal(failed.text,caption);assert.equal(failed.untranslated,true);
 await assert.rejects(renderText(caption,terms,async q=>{if(q.startsWith(marker))throw new DOMException('cancelled','AbortError');return q;},ctx),{name:'AbortError'});
});

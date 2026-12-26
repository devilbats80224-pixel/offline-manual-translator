import test from 'node:test';
import assert from 'node:assert/strict';
import {renderText,parseGlossary} from '../src/core.mjs';
import {defaultTerms} from '../src/glossary.mjs';
import {printedNumericInvariant} from '../src/printed-literal-policy.mjs';
import {translationIssues} from '../src/translation-quality.mjs';
const terms=parseGlossary(defaultTerms('fab'));
const compact=/QZXMN\d{4}XZQ/u;
const long=/QZXMNAB\d{4}CDXZQ/u;
const source='Use a MiraWIPE cloth and wait for 10 s.';
const valid='使用 QZXMN0000XZQ，並等待 QZXMN0001XZQ。';
async function trial(s,reply,options={}){
 const calls=[];
 const out=await renderText(s,terms,async q=>{calls.push(q);return compact.test(q)?reply:'標記遺失';},{maintenanceContext:true,...options});
 return {out,calls};
}
test('lost protected anchors get one distinct full-source retry with exact ordered identities, not learned approval',async()=>{
 const {out,calls}=await trial(source,valid);
 assert.equal(calls.length,2);
 assert.match(calls[0],long);assert.match(calls[1],compact);
 assert.equal(calls[1].replace('QZXMN0000XZQ','MiraWIPE').replace('QZXMN0001XZQ','10 s'),source);
 assert.equal(out.untranslated,false);assert.equal(out.review,true);assert.equal(out.verifiedProcedure,false);
 assert.equal(out.retryKind,'compact-protected-whole');assert.match(out.text,/MiraWIPE 高纖無塵布.*10 s/u);
 assert.equal(printedNumericInvariant(source,out.text).exact,true);
 assert.deepEqual(translationIssues(source,out.text,true),[]);
});
test('compact retry rejects absent, extra, duplicate, exchanged, malformed or additional English anchors',async()=>{
 for(const reply of [
  '使用 QZXMN0000XZQ。','使用 QZXMN0000XZQ、QZXMN0000XZQ，等待 QZXMN0001XZQ。',
  '等待 QZXMN0001XZQ，使用 QZXMN0000XZQ。','使用 QZXMN00000XZQ，等待 QZXMN0001XZQ。',
  '使用 QZXMN0000XZQx，等待 QZXMN0001XZQ。','使用 QZXMN0000XZQ，等待 QZXMN0001XZQ、QZXMN0002XZQ。',
  valid+' XZQ',valid+' 20 s','使用 QZXMN0000XZQ cloth and wait for QZXMN0001XZQ before the tool stops.',
  '使用 QZXMN0000XZQ 海綿，並等待 QZXMN0001XZQ。'
 ]){
  const {out,calls}=await trial(source,reply);
  assert.equal(out.untranslated,true,reply);
  assert.equal(calls.filter(q=>compact.test(q)).length,1);
 }
});
test('a distinct unseen whole model clause preserves exact model, material and engineering quantity',async()=>{
 const s='Inspect the CLEAN TRACK™ LITHIUS Pro™ Z before 5 minutes have elapsed.';
 const {out,calls}=await trial(s,'檢查 QZXMN0000XZQ，須在 QZXMN0001XZQ 分鐘過去之前。');
 assert.equal(out.retryKind,'compact-protected-whole');assert.match(out.text,/CLEAN TRACK™ LITHIUS Pro™ Z/u);
 assert.equal(printedNumericInvariant(s,out.text).exact,true);
 assert.ok(calls.every(q=>!q.includes('LITHIUS')));
 const blocked=await trial(s,'檢查 QZXMN0000XZQ，須在 QZXMN0001XZQ 安培。');
 assert.equal(blocked.out.untranslated,true);
});
test('closed prohibition and condition stay with whole source; unknown draft never approved',async()=>{
 const s='Do not clean the chamber wall with a MiraWIPE cloth before 30 s.';
 const r=await trial(s,'QZXMN0000XZQ清潔 QZXMN0001XZQ（使用 QZXMN0002XZQ），須等到 QZXMN0003XZQ 後。');
 assert.equal(r.out.retryKind,'compact-protected-whole');assert.equal(r.out.caution,true);
 assert.match(r.out.text,/不得/u);assert.equal(printedNumericInvariant(s,r.out.text).exact,true);
 const reversed=await trial(s,'清潔 QZXMN0001XZQ，使用 QZXMN0002XZQ，等候 QZXMN0003XZQ。');
 assert.equal(reversed.out.untranslated,true);
});
test('no successful primary retry, incomplete source, or known failed compact call is replayed',async()=>{
 const incomplete=await trial('Use a MiraWIPE cloth and wait for 10 s',valid);assert.ok(!incomplete.calls.some(q=>compact.test(q)));
 const blocked=await trial(source,valid,{verifiedFailedAnchorRetry:async q=>compact.test(q)});
 assert.equal(blocked.out.untranslated,true);assert.ok(!blocked.calls.some(q=>compact.test(q)));
 const calls=[];
 const out=await renderText(source,terms,async q=>{calls.push(q);return '使用 QZXMNAB0000CDXZQ，並等待 QZXMNAB0001CDXZQ。';},{maintenanceContext:true});
 assert.equal(out.untranslated,undefined);assert.equal(calls.length,1);
});

test('short unsupported English action, condition, negation and even unrelated phrase never pass compact repair',async()=>{
 for(const tail of ['do not','stop now','remove cover','wait','before installation','Do NOT','turn off','arbitrary three words','échec','Chamber','DI','ScrubDISK®']){
  const {out,calls}=await trial(source,valid+' '+tail);
  assert.equal(out.untranslated,true,tail);
  assert.equal(calls.filter(q=>compact.test(q)).length,1);
 }
});
test('residual exact source trademark survives, with original Chamber marker; extras and missing marks fail',async()=>{
 const s='Inspect the Chamber using an UltraSOLV® Sponge.';
 const target='使用 UltraSOLV® 無塵清潔海綿檢查 QZXMN0000XZQ。';
 const r=await trial(s,target);
 assert.equal(r.out.retryKind,'compact-protected-whole');
 assert.match(r.out.text,/UltraSOLV®.*Chamber/u);assert.equal(r.out.review,true);
 for(const value of [target+' UltraSOLV®',target.replace('UltraSOLV®','UltraSOLV'),target.replace('UltraSOLV®','ULTRASOLV®'),target+' ScrubDISK®']){
  assert.equal((await trial(s,value)).out.untranslated,true,value);
 }
});
test('one compact retry per outer render call, including recursive independent sentences',async()=>{
 const s='Use a MiraWIPE cloth. Inspect the chamber wall.';
 const calls=[];
 const result=await renderText(s,terms,async q=>{
  calls.push(q);
  if(compact.test(q))return '標記遺失';
  // Existing ordinary per-sentence inference remains available.
  if(q.includes('Use a QZXMNAB0000CDXZQ cloth.')&&!q.includes('Inspect'))return '使用 QZXMNAB0000CDXZQ。';
  if(q.includes('Inspect the QZXMNAB0000CDXZQ.')&&!q.includes('Use'))return '檢查 QZXMNAB0000CDXZQ。';
  return '標記遺失';
 },{maintenanceContext:true});
 assert.equal(calls.filter(q=>compact.test(q)).length,1);
 assert.equal(calls.filter(q=>long.test(q)).length,3);
 assert.equal(result.untranslated,false);assert.equal(result.review,true);
 assert.match(result.text,/使用.*檢查/u);
});
test('failed whole compact request cannot obtain fresh compact allowance from child sentences',async()=>{
 const s='Use a MiraWIPE cloth. Inspect the chamber wall.';
 const calls=[];
 const result=await renderText(s,terms,async q=>{
  calls.push(q);
  if(compact.test(q)&&!q.includes('Inspect'))return '使用 QZXMN0000XZQ。';
  if(compact.test(q)&&!q.includes('Use'))return '檢查 QZXMN0000XZQ。';
  return '標記遺失';
 },{maintenanceContext:true});
 assert.equal(calls.filter(q=>compact.test(q)).length,1);
 assert.equal(result.untranslated,true);
});

test('exact protected source echo gets the same one short whole-source retry without accepting the echo',async()=>{
 const calls=[];
 const out=await renderText(source,terms,async q=>{calls.push(q);return compact.test(q)?valid:q;},{maintenanceContext:true});
 assert.equal(out.retryKind,'compact-protected-whole');assert.equal(out.untranslated,false);
 assert.equal(out.review,true);assert.equal(out.verifiedProcedure,false);
 assert.equal(calls.length,2);assert.match(calls[0],long);assert.match(calls[1],compact);
 assert.equal(printedNumericInvariant(source,out.text).exact,true);assert.deepEqual(translationIssues(source,out.text,true),[]);
});

test('unlocked exact protected echo after the ordinary retry is repaired once; arbitrary English is not another retry trigger',async()=>{
 const s='Inspect the quartz window after 12 s.',reply='在 QZXMN0000XZQ 之後檢查石英窗。';
 async function run(answer,echo=q=>q,options={}){
  const calls=[];
  const out=await renderText(s,terms,async q=>{calls.push(q);return compact.test(q)?answer:echo(q);},options);
  return {out,calls};
 }
 const good=await run(reply);assert.equal(good.calls.length,3);assert.equal(good.out.retryKind,'compact-protected-whole');assert.equal(good.out.review,true);assert.equal(good.out.verifiedProcedure,false);
 assert.equal(printedNumericInvariant(s,good.out.text).exact,true);assert.deepEqual(translationIssues(s,good.out.text),[]);
 for(const bad of ['在 QZXMN0000XZQ 之後檢查石英窗。 stop now','在 QZXMN0000XZQ 之後檢查石英窗。12 s','在 QZXMN0000XZQ 之後檢查石英窗。QZXMN0000XZQ',''])assert.equal((await run(bad)).out.untranslated,true);
 const wrong=await run(reply,q=>q+' additional English');assert.equal(wrong.out.untranslated,true);assert.equal(wrong.calls.filter(q=>compact.test(q)).length,0);
 const malformed=await run(reply,q=>q.replace('QZXMNAB','QZXMAB'));assert.equal(malformed.out.untranslated,true);assert.equal(malformed.calls.filter(q=>compact.test(q)).length,0);
 const blocked=await run(reply,q=>q,{verifiedFailedAnchorRetry:async q=>compact.test(q)});assert.equal(blocked.out.untranslated,true);assert.equal(blocked.calls.filter(q=>compact.test(q)).length,0);
});
test('a repeated source echo cannot obtain a second compact allowance from child sentences',async()=>{
 const calls=[];
 const out=await renderText('Use a MiraWIPE cloth. Inspect the chamber wall.',terms,async q=>{calls.push(q);return q;},{maintenanceContext:true});
 assert.equal(out.untranslated,true);assert.equal(calls.filter(q=>compact.test(q)).length,1);
});

test('only fully delimited ordered legacy padding damage replaces the existing compact budget with letters',async()=>{
 const s='Inspect the quartz window after 12 s.',old='檢查石英窗 QZXMNAB0CDXZQ。',good='在 QZXMNKAXZQ 之後檢查石英窗。';
 async function run(legacy,answer=good){
  const calls=[];const out=await renderText(s,new Map(),async q=>{calls.push(q);if(q.includes('QZXMNAB'))return legacy;if(q.includes('QZXMNK'))return answer;if(q.includes('QZXMN0000XZQ'))return '在 QZXMN0000XZQ 之後檢查石英窗。';return q;},{maintenanceContext:true,documentMaintenanceContext:true});
  return {calls,out};
 }
 const r=await run(old);
 assert.equal(r.calls.length,3);assert.ok(r.calls[2].includes('QZXMNKAXZQ'));assert.equal(r.out.retryKind,'letter-protected-whole');assert.equal(r.out.review,true);assert.equal(r.out.verifiedProcedure,false);assert.equal(r.out.untranslated,false);
 for(const bad of ['檢查石英窗。','在 QZXMNKAXZQ 檢查石英窗。',good+' stop now', '在 QZXMNKAXZQ 之後不檢查石英窗。','在 QZXMNKAXZQ 之後無需檢查石英窗。', '在 QZXMNKAXZQ 之後不必再檢查石英窗。','在 QZXMNKAXZQ 之後無需 進行檢查石英窗。','在 QZXMNKAXZQ 之後未檢查石英窗。','在 QZXMNKAXZQ 之後無法檢查石英窗。',good+' 999',good+' QZXMNKAXZQ',good.replace('KAX','KBX'),good.toLowerCase()]){const q=await run(old,bad);assert.equal(q.calls.length,3);assert.equal(q.out.untranslated,true);}
 for(const unknown of ['檢查 QZXMNAB1CDXZQ。','檢查 QZXMNAB0CD。','檢查 QZXMNAB0CDXZQ QZXMNAB0CDXZQ。','檢查 QZXMNAB0000CDXZQ QZXMNAB0CDXZQ。']){const q=await run(unknown);assert.ok(q.calls.every(x=>!x.includes('QZXMNK')));}
 const ordinary=await run('檢查 QZXMNAB0000CDXZQ。');assert.ok(ordinary.calls.every(x=>!x.includes('QZXMNK')));
});

test('letter positive imperative allows incidental 不 in the actual named material',async()=>{
 const s='Inspect the stainless steel fixture after 12 s.',calls=[];
 const out=await renderText(s,new Map(),async q=>{calls.push(q);if(q.includes('QZXMNAB'))return '檢查不鏽鋼治具 QZXMNAB0CDXZQ。';if(q.includes('QZXMNK'))return '在 QZXMNKAXZQ 之後檢查不鏽鋼治具。';return q;},{maintenanceContext:true,documentMaintenanceContext:true});
 assert.equal(calls.length,3);assert.equal(out.retryKind,'letter-protected-whole');assert.equal(out.review,true);assert.equal(out.verifiedProcedure,false);assert.match(out.text,/檢查不鏽鋼治具/u);
});

test('ordered strict subset of padded protected IDs changes encoding, never restores the damaged reply',async()=>{
 const legacy='使用 QZXMNAB0CDXZQ。',good='使用 QZXMNKAXZQ，並等待 QZXMNKBXZQ。';
 async function run(damaged,answer=good){
  const calls=[],out=await renderText(source,terms,async(q,reason)=>{calls.push({q,reason});if(long.test(q))return damaged;if(q.includes('QZXMNK'))return answer;return null;},{maintenanceContext:true});
  return {calls,out};
 }
 const r=await run(legacy);assert.equal(r.calls.length,2);assert.ok(r.calls[1].q.includes('QZXMNKAXZQ')&&r.calls[1].q.includes('QZXMNKBXZQ'));
 assert.equal(r.out.retryKind,'letter-protected-whole');assert.equal(r.out.untranslated,false);assert.equal(r.out.review,true);assert.equal(r.out.verifiedProcedure,false);
 assert.equal(printedNumericInvariant(source,r.out.text).exact,true);assert.deepEqual(translationIssues(source,r.out.text,true),[]);
 for(const unknown of ['使用 QZXMNAB2CDXZQ。','使用 QZXMNAB0CDXZQ QZXMNAB0CDXZQ。','使用 QZXMNAB1CDXZQ QZXMNAB0CDXZQ。','使用 QZXMNAB0CDXZQ QZXMNAB1CD。','使用 QZXMNAB0000CDXZQ。']){
  const a=await run(unknown);assert.ok(a.calls.every(c=>!c.q.includes('QZXMNK')));assert.equal(a.out.untranslated,true);
 }
 for(const bad of ['使用 QZXMNKAXZQ。','使用 QZXMNKAXZQ，並等待 QZXMNKAXZQ。','等待 QZXMNKBXZQ，再使用 QZXMNKAXZQ。',good+' 20 s',good+' wait here','請勿使用 QZXMNKAXZQ，並等待 QZXMNKBXZQ。']){
  const a=await run(legacy,bad);assert.equal(a.calls.filter(c=>c.reason==='compact-retry').length,1);assert.equal(a.out.untranslated,true);
 }
});

test('noncontiguous ordered known IDs may select letters but malformed or reordered subsets stay decimal-only',async()=>{
 const s='Inspect the quartz window after 12 s, 20 s, and 30 s.';
 async function run(legacy){
  const calls=[],out=await renderText(s,new Map(),async(q,reason)=>{calls.push({q,reason});if(long.test(q)){assert.equal([...q.matchAll(/QZXMNAB\d{4}CDXZQ/gu)].length,3);return legacy;}return null;},{maintenanceContext:true});
  assert.equal(out.untranslated,true);assert.equal(calls.filter(c=>c.reason==='compact-retry').length,1);
  return calls.find(c=>c.reason==='compact-retry').q;
 }
 assert.match(await run('檢查 QZXMNAB0CDXZQ，與 QZXMNAB0002CDXZQ。'),/QZXMNKAXZQ.*QZXMNKBXZQ.*QZXMNKCXZQ/u);
 for(const bad of ['檢查 QZXMNAB2CDXZQ，與 QZXMNAB0CDXZQ。','檢查 QZXMNAB0CDXZQ，與 QZXMNAB0CDXZQ。',
  '檢查 QZXMNAB0CDXZQ QZXMAB1CD。','檢查 QZXMNAB0CDXZQ QZXMNAB2CDXZQx。','檢查 QZXMNAB0CDXZQ QZXMNAB0003CDXZQ。']){
  assert.match(await run(bad),compact);
 }
});

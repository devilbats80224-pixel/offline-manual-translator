import test from 'node:test';
import assert from 'node:assert/strict';
import {eligibleAutomaticExcerptSource,checkedAutomaticExcerptDraft,createAutomaticExcerptFallback,inspectConsentedExcerpts} from '../src/public-sentence-fallback.mjs';
import {captureOnlineDraftContext,makeOnlineDraft,readOnlineDraftMemory,serializeOnlineDraftMemory,reusableOnlineDraft} from '../src/online-draft-memory.mjs';
import {tryTargetRepair} from '../src/upload-coverage.mjs';
import {renderText,parseGlossary} from '../src/core.mjs';
import {defaultTerms} from '../src/glossary.mjs';
const title='Equipment inspection instructions',check='Check the chamber pressure before inspection.';
const titleZh='設備檢查說明',checkZh='在檢查前確認腔室壓力。';
const after='Check the machine temperature after inspection.',afterZh='檢查後，確認機台溫度。';
const unsafe=['Customer equipment inspection instructions','Equipment ABC-123 inspection instructions','Do not check the chamber pressure before inspection.','Check the chamber pressure before energize.','Check the chamber pressure before inspection at Site A.','Check the chamber pressure before inspection for customer ABC.','Check the chamber pressure before inspection; disconnect power.','Check the chamber pressure before internal inspection.','Equipment inſpection instructions','ChecK the chamber pressure before inspection.'];
const storage=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)};};
const fixture=(lines=[title,check,'Another safe sentence for context.'])=>{const units=lines.map(text=>({text,orig:text}));const doc={sections:[{units}]};const job={file:{name:'anonymous.pdf'},doc};return {doc,job,units,lines};};
test('closed ordinary title and measurement timing are automatic-only short excerpts, not public-manual-only',async()=>{
 const {doc,job,units}=fixture();const calls=[];
 const fallback=createAutomaticExcerptFallback({storage:storage(),delay:async()=>{},fetcher:async u=>{const q=new URL(u).searchParams.get('q');calls.push(q);return new Response(JSON.stringify({responseData:{translatedText:q===title?titleZh:checkZh},responseStatus:200}),{status:200});}});
 for(const [ordinal,source,target] of [[0,title,titleZh],[1,check,checkZh]]){
  assert.equal(eligibleAutomaticExcerptSource(source),true);
  assert.equal(checkedAutomaticExcerptDraft(source,target),target);
  const draft={text:source,untranslated:true,issue:'natural-reading-screen-rejected'};
  const repaired=await tryTargetRepair({source,draft,maintenance:true,eligible:true,current:()=>true,alternate:async failed=>{const text=await fallback({job,section:0,ordinal,unit:units[ordinal],failed,current:()=>true,terms:new Map()});return text?{text,issue:'public-sentence-draft'}:null;},accept:()=>true});
  assert.equal(repaired.text,target);assert.equal(repaired.verifiedProcedure,false);assert.equal(repaired.review,true);
  const ctx=await captureOnlineDraftContext({doc,section:0,ordinal,unit:units[ordinal],scope:'fab',profile:'fab'});
  const record=makeOnlineDraft(ctx,target,new Map());assert.ok(record);assert.equal(reusableOnlineDraft(readOnlineDraftMemory(serializeOnlineDraftMemory([record])),ctx,new Map()),target);
 }
 assert.deepEqual(calls,[title,check]);assert.equal(eligibleAutomaticExcerptSource(after),true);assert.equal(checkedAutomaticExcerptDraft(after,afterZh),'檢查後，確認機臺溫度。');
});
test('strict closed roles forbid altered actions, conditions, hidden source identifiers and private documents',async()=>{
 for(const source of unsafe)assert.equal(eligibleAutomaticExcerptSource(source),false,source);
 for(const [source,target] of [[check,'檢查後，確認腔室壓力。'],[check,'檢查前，確認腔室溫度。'],[check,'檢查前，開啟腔室並確認壓力。'],[check,'檢查前，不要確認腔室壓力。'],[title,'設備維護說明'],[after,'檢查前確認機台溫度。']])assert.equal(checkedAutomaticExcerptDraft(source,target),null,target);
 const f=fixture([title,check,'Confidential: internal use only.']);let calls=0;
 const fallback=createAutomaticExcerptFallback({storage:storage(),delay:async()=>{},fetcher:async()=>{calls++;throw Error('must remain in process');}});
 assert.equal(await fallback({job:f.job,section:0,ordinal:0,unit:f.units[0],failed:{untranslated:true},current:()=>true,terms:new Map()}),null);
 assert.equal(calls,0);
 // Explicit/manual consent path retains its older narrower allowlist.
 const c=fixture();c.job.sections=[{lines:c.lines,unresolved:[true,true,false]}];
 assert.deepEqual(inspectConsentedExcerpts(c.job).list,[]);
 // Even a safe role cannot transmit the entire one-row document or a
 // restricted filename, and an edited owner invalidates its response.
 const one=fixture([title]);assert.equal(await fallback({job:one.job,section:0,ordinal:0,unit:one.units[0],failed:{untranslated:true},current:()=>true,terms:new Map()}),null);
 const named=fixture();named.job.file.name='confidential-inspection.pdf';assert.equal(await fallback({job:named.job,section:0,ordinal:0,unit:named.units[0],failed:{untranslated:true},current:()=>true,terms:new Map()}),null);assert.equal(calls,0);
 const live=fixture();let invoked=0;
 const changing=createAutomaticExcerptFallback({storage:storage(),delay:async()=>{},fetcher:async()=>{invoked++;live.units[0].text='Different inspection instructions';return new Response(JSON.stringify({responseData:{translatedText:titleZh},responseStatus:200}),{status:200});}});
 assert.equal(await changing({job:live.job,section:0,ordinal:0,unit:live.units[0],failed:{untranslated:true},current:()=>true,terms:new Map()}),null);assert.equal(invoked,1);
});
test('same exact closed ordinary role has a local draft without model retry, no false authority or override',async()=>{
 const terms=parseGlossary(defaultTerms('fab'));const lines=[title,check,after];let calls=0;
 for(const [source,expected] of [[title,titleZh],[check,'檢查前，確認腔室壓力。'],[after,afterZh]]){
  const a=await renderText(source,terms,async()=>{calls++;return source;},{authoredWholeSource:true,maintenanceContext:true,nativePageLines:lines});
  assert.equal(a.text,expected);assert.equal(a.review,true);assert.equal(a.verifiedProcedure,false);assert.equal(a.untranslated,false);
 }
 assert.equal(calls,0);
 const user=new Map(terms);user.set('inspection','自訂巡檢');user.userKeys=new Set(['inspection']);
 const a=await renderText(title,user,async()=>{calls++;return title;},{authoredWholeSource:true,maintenanceContext:true,nativePageLines:lines});
 assert.equal(a.untranslated,true);assert.equal(calls,1);
 const arbitrary='Check the chamber pressure before secret calibration.';
 const b=await renderText(arbitrary,terms,async()=>{calls++;return arbitrary;},{authoredWholeSource:true,maintenanceContext:true,nativePageLines:lines});
 assert.equal(b.untranslated,true);assert.equal(calls,2);
});

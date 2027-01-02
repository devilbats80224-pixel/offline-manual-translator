import test from 'node:test';
import assert from 'node:assert/strict';
import {rememberCorrection,findCorrection,readCorrections,serializeCorrections,mergeCorrections} from '../src/translation-memory.mjs';
const en='Check the film on the cover.';
const zh='確認外蓋上的薄膜。';
test('confirmed corrections are exact, domain bound, and portable',()=>{
 const a=rememberCorrection([],{scope:'fab',source:en,translation:zh});
 assert.equal(findCorrection(a,'fab','  Check the film  on the cover.  '),zh);
 assert.equal(findCorrection(a,'litho',en),null);
 assert.equal(findCorrection(a,'fab','Check the film under the cover.'),null);
 assert.deepEqual(readCorrections(serializeCorrections(a)),a);
});
test('fresh imports cannot silently replace prior choices or accept reversed or partial operations',()=>{
 const local=rememberCorrection([],{scope:'fab',source:en,translation:zh});
 const incoming=rememberCorrection([],{scope:'fab',source:en,translation:'檢查蓋上的薄膜。'});
 assert.equal(findCorrection(mergeCorrections(local,incoming),'fab',en),zh);
 assert.throws(()=>rememberCorrection([],{scope:'fab',source:'Load the wafer into the chamber.',translation:'把晶圓從腔室卸載。'}),/核對/u);
 assert.throws(()=>rememberCorrection([],{scope:'fab',source:'Wait 5 minutes before opening the shield.',translation:'等 50 分鐘再打開遮罩。'}),/核對/u);
 assert.throws(()=>rememberCorrection([],{scope:'fab',source:'Target',translation:'標靶'}),/詞庫/u);
});
test('cannot remember a reversed cleaner/cloth action as approved',()=>{
 assert.throws(()=>rememberCorrection([],{scope:'fab',source:'Apply the cleaner to the cloth.',translation:'把擦拭布塗在清潔劑上。'}),/核對/u);
});

test('a model correction must not leak to another chamber or an unknown manual',async()=>{
 const {findScopedCorrection,detectCorrectionScope}=await import('../src/translation-memory.mjs');
 const doc=(...text)=>[{units:text.map(text=>({text}))}];
 const degas=detectCorrectionScope(doc('AMAT ENDURA PVD DEGAS CHAMBER PM PROCEDURE:'),'fab');
 const preclean=detectCorrectionScope(doc('Applied Materials Endura Preclean Chamber SOP'),'fab');
 assert.equal(degas,'fab:amat-endura-degas');
 assert.equal(preclean,'fab:amat-endura-preclean');
 assert.equal(detectCorrectionScope(doc('Check the Endura chamber as described above.'),'fab'),'fab');
 assert.equal(detectCorrectionScope(doc('AMAT Endura Degas Chamber PM Procedure','AMAT Endura Preclean Chamber PM Procedure'),'fab'),'fab');
 const learned=rememberCorrection([],{scope:degas,source:en,translation:zh});
 assert.equal(findScopedCorrection(learned,degas,en),zh);
 assert.equal(findScopedCorrection(learned,preclean,en),null);
 assert.equal(findScopedCorrection(learned,'fab',en),null);
 assert.equal(findScopedCorrection(learned,degas,'Do not check the film on the cover.'),null);
 assert.deepEqual(readCorrections(serializeCorrections(learned)),learned);
});

test('legacy broad corrections are retained as references but never silently applied',async()=>{
 const {findScopedCorrection}=await import('../src/translation-memory.mjs');
 const source='Check the temperature of the chamber.';
 const legacy=readCorrections(JSON.stringify({schema:'paperflow-corrections-v1',items:[{
   scope:'fab',source,translation:'檢查除氣腔室的溫度。'
 }]}));
 assert.equal(findScopedCorrection(legacy,'fab:amat-endura-preclean',source),null);
 assert.equal(findScopedCorrection(legacy,'fab',source),null);
 assert.equal(findScopedCorrection(legacy,'fab:document-'+'a'.repeat(64),source),null);
 assert.equal(readCorrections(serializeCorrections(legacy)).length,1);
});

test('unidentified manuals only share confirmations when the underlying file bytes match',async()=>{
 const {fileCorrectionScope,findScopedCorrection}=await import('../src/translation-memory.mjs');
 const home=fileCorrectionScope('fab','a'.repeat(64)),other=fileCorrectionScope('fab','b'.repeat(64));
 const values=rememberCorrection([],{scope:home,source:en,translation:zh});
 assert.equal(findScopedCorrection(values,home,en),zh);
 assert.equal(findScopedCorrection(values,other,en),null);
 assert.equal(findScopedCorrection(values,fileCorrectionScope('litho','a'.repeat(64)),en),null);
 assert.deepEqual(readCorrections(serializeCorrections(values)),values);
});

test('same equipment family does not imply the same process or module',async()=>{
 const {detectCorrectionScope,findScopedCorrection}=await import('../src/translation-memory.mjs');
 const doc=(...text)=>[{units:text.map(text=>({text}))}];
 const pecvd=detectCorrectionScope(doc('P5000 PE-CVD SOP'),'fab');
 const teos=detectCorrectionScope(doc('RIT Title: P5000 Chamber A - TEOS'),'fab');
 const hotplate=detectCorrectionScope(doc('LAM 2300 EXELAN FLEX OXIDE ETCH HOT PLATE'),'fab');
 assert.equal(pecvd,'fab:amat-p5000-pecvd');
 assert.equal(teos,'fab:amat-p5000-chamber-a-teos');
 assert.equal(hotplate,'fab:lam-2300-exelan-flex-hotplate-oxide');
 assert.equal(detectCorrectionScope(doc('LAM 2300 EXELAN FLEX and other equipment are supported.'),'fab'),'fab');
 assert.equal(detectCorrectionScope(doc('P5000 PE-CVD SOP','P5000 Chamber A - TEOS'),'fab'),'fab');
 const translations=rememberCorrection([],{scope:pecvd,source:en,translation:zh});
 assert.equal(findScopedCorrection(translations,teos,en),null);
 assert.equal(findScopedCorrection(translations,pecvd,en),zh);
});

test('only exact contextual manual approval can authorize an operation overlay',async()=>{
 const {isReviewedCorrection}=await import('../src/translation-memory.mjs');
 const source='Do not open the left cover until the system pressure reaches zero.';
 const approved='系統壓力尚未降到零前，不可打開左側外蓋。';
 const scope='fab:amat-endura-degas';
 const m=rememberCorrection([],{scope,source,translation:approved});
 assert.equal(isReviewedCorrection(m,scope,source,approved),true);
 assert.equal(isReviewedCorrection(m,'fab:amat-endura-preclean',source,approved),false);
 assert.equal(isReviewedCorrection(m,scope,source,'打開外蓋。'),false);
 const q=rememberCorrection([],{scope:'fab',source,translation:approved});
 assert.equal(isReviewedCorrection(q,scope,source,approved),false);
});

test('only a potentially applicable verified scope can block prepared previews',async()=>{
 const {hasScopedCorrections,fileCorrectionScope}=await import('../src/translation-memory.mjs');
 const same=fileCorrectionScope('fab','a'.repeat(64)),different=fileCorrectionScope('fab','b'.repeat(64));
 let memory=rememberCorrection([],{scope:'fab',source:en,translation:zh});
 memory=rememberCorrection(memory,{scope:different,source:en,translation:zh});
 assert.equal(hasScopedCorrections(memory,'fab'),false,'legacy broad memory cannot change output');
 assert.equal(hasScopedCorrections(memory,same),false,'a different file must retain its approved preview');
 assert.equal(hasScopedCorrections(memory,different),true,'a matching file must honor its correction');
 memory=rememberCorrection(memory,{scope:'fab:amat-endura-degas',source:en,translation:zh});
 assert.equal(hasScopedCorrections(memory,'fab:amat-endura-degas'),true);
 assert.equal(hasScopedCorrections(memory,'fab:amat-endura-preclean'),false);
});

test('actual explicit correction editors distinguish verified durable approval from a rejected or busy save',async()=>{
 const {readFile}=await import('node:fs/promises');
 const source=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
 const functions=source.slice(source.indexOf('async function saveCorrections('),source.indexOf("$('memory-clear').onclick="));
 const region=source.slice(source.indexOf("$('region-remember').onclick="),source.indexOf("$('region-save').onclick="));
 const entry={scope:'fab:document-'+'a'.repeat(64),source:en,translation:zh};
 const simulate=({checked,pending=false,reject=false})=>{
  const memoryOption={checkbox:{checked}},nodes={'region-source':{value:en},'region-translation':{value:zh},'region-status':{},'region-remember':{}};
  const env={memoryOption,rememberCorrection,serializeCorrections,fullSopOffline:false,memoryPending:pending,activeBatch:false,refreshReviewedCrossPageCards(){},localCache:new Map(),refreshMemory(){},queueFolderBackup(){},loadVettedMemory:async()=>{},vettedMemory:{async save(data){if(reject)throw new DOMException('Rejected','InvalidStateError');return {data};}},repairDraft:{j:{}},regionBusy:false,memoryScopeFor:()=>entry.scope,$:id=>nodes[id]};
  return new Function(...Object.keys(env),`
   let corrections=[],ocrConfirmationRevision=0,automaticMemoryBasis=null;
   ${functions}
   ${region}
   return {save:async()=>{await $('region-remember').onclick();return $('region-status').textContent;},active:()=>corrections};
  `)(...Object.values(env));
 };
 const off=simulate({checked:false});
 assert.match(await off.save(),/未保存到瀏覽器；請重新核對/u);
 assert.deepEqual(off.active(),[entry]);
 const busy=simulate({checked:false,pending:true});
 assert.match(await busy.save(),/請重新核對/u);
 assert.deepEqual(busy.active(),[]);
 const denied=simulate({checked:true,reject:true});assert.match(await denied.save(),/請重新核對/u);
 const durable=simulate({checked:true});assert.match(await durable.save(),/已記住這個原句和修正/u);
 assert.match(source,/hint\.textContent=await explicitCorrectionMessage\(/u);
 assert.match(source,/\$\('region-status'\)\.textContent=await explicitCorrectionMessage\(/u);
});

test('verified explicit corrections retain more than the previous 500 rows without dropping conflicting source identity',async()=>{
 const {readCorrections,serializeCorrections,rememberCorrection}=await import('../src/translation-memory.mjs');
 const rows=Array.from({length:501},(_,i)=>({scope:'fab',source:'Inspect the shield and chamber in sample '+i,translation:'檢查樣品 '+i+' 的護罩與腔室。'}));
 const restored=readCorrections(serializeCorrections(rows));assert.equal(restored.length,501);assert.deepEqual(restored,rows);
 const next=rememberCorrection(restored,{...rows[0],translation:'檢查樣品 0 的腔室與護罩。'});assert.equal(next.length,501);assert.equal(next[0].translation,'檢查樣品 0 的腔室與護罩。');
 assert.throws(()=>rememberCorrection(restored,{...rows[0],translation:'檢查樣品 99 的護罩與腔室。'}),/核對/);
});

test('named correction scope considers every parsed source heading, not the first pages or rows',async()=>{
 const {detectCorrectionScope,fileCorrectionScope,findScopedCorrection}=await import('../src/translation-memory.mjs');
 const page=(...lines)=>({units:lines.map(text=>({text}))});
 const degas='AMAT Endura Degas Chamber PM Procedure',preclean='AMAT Endura Preclean Chamber PM Procedure';
 const neutral=()=>page('Follow the referenced document.');
 const learned=rememberCorrection([],{scope:'fab:amat-endura-degas',source:en,translation:zh});
 for(const sections of [[page(degas),neutral(),neutral(),page(preclean)],[page(degas,...Array(34).fill('Ordinary text.'),preclean)]]){
  const scope=detectCorrectionScope(sections,'fab');
  assert.equal(scope,'fab');
  assert.equal(findScopedCorrection(learned,fileCorrectionScope(scope,'a'.repeat(64)),en),null);
 }
 assert.equal(detectCorrectionScope([neutral(),neutral(),neutral(),page(preclean)],'fab'),'fab:amat-endura-preclean');
});

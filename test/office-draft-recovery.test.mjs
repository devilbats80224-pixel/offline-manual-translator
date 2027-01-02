import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeApprovedOfficeDraft,staleOfficeAliasDraft} from '../src/office-draft-recovery.mjs';
import {renderText} from '../src/core.mjs';

const terms=new Map([['calibration','校正'],['inspection','檢查']]);
test('approved office alias resolves the whole draft before retry, rather than leaving English',async()=>{
 const source='A translucent calibration token marks the inspection record.';
 const output='半透明的校準符號是檢查記錄';
 let coldCalls=0,correctedCalls=0;
 const old=await renderText(source,terms,async q=>++coldCalls===1?output:'彩色 QZXMNAB000CDXZQ 標記為 QZXMNAB0001CDXZQ 記錄。');
 assert.equal(old.untranslated,true);
 const fixed=await renderText(source,terms,async q=>{correctedCalls++;return normalizeApprovedOfficeDraft(source,output,terms)});
 assert.ok(!fixed.untranslated);
 assert.equal(fixed.text,'半透明的校正符號是檢查記錄','core Chinese-only output retains approved terms without redundant English parentheticals');
 assert.equal(correctedCalls,1);
 assert.ok(coldCalls>correctedCalls);
});
test('source-specific alias never rewrites unrelated terms, custom overrides, repeated/ambiguous matches or instructions',()=>{
 for(const [source,target,scope] of [
  ['The reference ledger contains a violet witness label.','校準標籤',terms],
  ['A calibration label.','校準標籤',new Map([['calibration','標定']])],
  ['A calibration label.','校準標籤與校準紀錄',terms],
  ['A calibration and inspection label.','校準與校正紀錄',terms],
  ['A calibration calibration label.','校準紀錄',terms],
  ['Do not change calibration.','禁止更改校準',terms]
 ])assert.equal(normalizeApprovedOfficeDraft(source,target,scope),target);
});
test('approved normalization still uses the whole-sentence numeric and literal screens',async()=>{
 const source='The calibration record identifies AB-042 at 5 mm.';
 const raw='校準紀錄在 6 mm 識別 AB-043。';
 const fixed=normalizeApprovedOfficeDraft(source,raw,terms);
 assert.match(fixed,/6 mm.*AB-043/u);
 const held=await renderText(source,terms,async()=>fixed);
 assert.equal(held.untranslated,true);
});

test('only a stale unresolved-looking Office placeholder is eligible; valid or custom readings are not retranslated',()=>{
 const source='A translucent calibration token marks the inspection record.';
 assert.equal(staleOfficeAliasDraft(source,'A translucent 校正（calibration） token marks the 檢查（inspection） record.',terms),true);
 assert.equal(staleOfficeAliasDraft(source,'半透明的校正（calibration）符號是檢查（inspection）記錄',terms),false);
 assert.equal(staleOfficeAliasDraft(source,'A translucent 校正（calibration） token',new Map([['calibration','標定']])),false);
 assert.equal(staleOfficeAliasDraft('A reference label.','A reference 校正（calibration） label',terms),false);
});

test('public reading hints distinguish optical and record roles without creating approved terminology',async()=>{
 const {officePublicDraftSense}=await import('../src/office-draft-recovery.mjs');
 const a='The reference ledger contains a violet witness label.',b='Photoluminescent microgrid bookmark';
 assert.equal(officePublicDraftSense(a,'參考分類賬中包含紫外線證人標籤。',terms),'參考分類賬中包含紫色見證標籤（witness label）。');
 assert.equal(officePublicDraftSense(b,'光亮微電網書籤',terms),'光致發光微型網格（microgrid）書籤');
 assert.equal(officePublicDraftSense('A violet label and UV sensor.','紫外線標籤及紫外線感測器。',terms),'紫外線標籤及紫外線感測器。');
 assert.equal(officePublicDraftSense('A witness label for court.','證人標籤',terms),'證人標籤');
 assert.equal(officePublicDraftSense('Photoluminescent microgrid power supply.','光致發光微電網電源。',terms),'光致發光微電網電源。');
 assert.equal(officePublicDraftSense('The inspection ledger has a witness label AB-042.','證人標籤 AB-043',terms),'證人標籤 AB-043');
 assert.equal(officePublicDraftSense('The reference ledger holds a violet label.','紫外線標籤',new Map([['violet','紫羅蘭色']])), '紫外線標籤');
});

test('Office exact title follows configured plain glossary, not a bilingual suffix borrowed from a procedure in the same section',async()=>{
 const {readFile}=await import('node:fs/promises');const {parseGlossary,renderText}=await import('../src/core.mjs');const {defaultTerms}=await import('../src/glossary.mjs');
 const src=await readFile(new URL('./format-smoke.mjs',import.meta.url),'utf8'),a=src.indexOf('function exactOfficeRow('),z=src.indexOf('const docxName=',a);assert.ok(a>=0&&z>a);
 const select=new Function(src.slice(a,z)+'return exactOfficeRow;')();
 const title='Degas Heater AB-042',procedure='Using proper procedures and safety guidelines remove Degas Heater lift ring from heater assembly (See Fig 1 & 2)';
 for(const profile of ['fab','litho']){
  const terms=parseGlossary(defaultTerms(profile)),noProvider=()=>{throw Error('closed current source must not call provider');};
  const first=await renderText(title,terms,noProvider,{bodyPrintedRole:true,maintenanceContext:true}),second=await renderText(procedure,terms,noProvider,{bodyPrintedRole:true,maintenanceContext:true});
  assert.equal(first.text,'除氣加熱器 AB-042');assert.equal(second.text,'依正確程序及安全規範，從加熱器總成（Heater Assembly）拆下除氣加熱器（Degas Heater）的升降環（Lift Ring）（見圖 1、2）。');
  const current=async source=>(await renderText(source,terms,noProvider,{bodyPrintedRole:true,maintenanceContext:true})).text;
  assert.equal(await current('metal oxide resist'),'金屬氧化物光阻');assert.equal(await current('Target'),profile==='litho'?'標靶':'靶材');
  assert.equal(await current('LITHIUS Pro™ Z'),'塗布顯影設備（LITHIUS Pro™ Z）');assert.equal(await current('The Degas Heater AB-042 is shown in this figure.'),'圖中顯示除氣加熱器 AB-042。');
  assert.equal(select([title+'\n'+procedure],[first.text+'\n'+second.text],title),first.text);
  assert.equal(select([title+'\n'+procedure],['untranslated AB-042\n'+second.text],title),'untranslated AB-042');
  assert.equal(select([title+'\n'+title],[first.text+'\n'+first.text],title),null);
 }
});

// A real expanded verified label must remain in the XLSX fixture so the
// synchronous download notice test never depends on an unrelated old gloss.
test('XLSX layout-warning fixture contains a current verified widening row',async()=>{
 const {readFile}=await import('node:fs/promises'),{parseGlossary,renderText}=await import('../src/core.mjs'),{defaultTerms}=await import('../src/glossary.mjs'),{officeReflowRisk}=await import('../src/layout-report.mjs');
 const source='LITHIUS Pro™ Z',target=(await renderText(source,parseGlossary(defaultTerms('fab')),()=>{throw Error('verified fixture cannot call provider');},{bodyPrintedRole:true,maintenanceContext:true})).text;
 assert.equal(target,'塗布顯影設備（LITHIUS Pro™ Z）');
 assert.deepEqual(officeReflowRisk(source,target),{sourceLines:1,translatedExplicitLines:1,sourceWidthUnits:15,translatedWidthUnits:31});
 assert.equal(officeReflowRisk('Degas Heater AB-042','除氣加熱器 AB-042'),null);
 assert.equal(officeReflowRisk('Target','靶材'),null);
 const file=await readFile(new URL('./format-smoke.mjs',import.meta.url),'utf8');
 const xlsx=file.slice(file.indexOf('const xlsxSrc='),file.indexOf('const imageOne='));
 assert.ok(xlsx.includes('<c r="F1" t="inlineStr"><is><t>'+source+'</t></is></c>'),'XLSX has no guaranteed current widening row');
});
test('unique exact approved calibration alias in whole long Office prose is normalized without a fixed source length',()=>{
 const source='A calibration label. '+'The record contains a label. '.repeat(15),raw='校準標籤。'+'記錄包含標籤。'.repeat(15);
 assert.ok(source.length>320);assert.equal(normalizeApprovedOfficeDraft(source,raw,terms),raw.replace('校準','校正'));
 assert.equal(normalizeApprovedOfficeDraft(source+'A calibration label.',raw,terms),raw);
});

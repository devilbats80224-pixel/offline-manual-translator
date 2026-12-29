import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as terminology from '../src/required-chamber-terminology.mjs';
import {renderText,parseGlossary,verifySavedProcedure} from '../src/core.mjs';
import {defaultTerms} from '../src/glossary.mjs';
const terms=parseGlossary(defaultTerms('fab'));
const project=terminology.projectRequiredTerminology;
test('actual retained Fo16 deterministic Step2 old mixed term becomes required Traditional Chinese, original target unchanged',async()=>{
 const source='Stage a small container of DI water inside a large plastic bag next to process chamber';
 const r=await renderText(source,terms,()=>assert.fail('known deterministic relation must not invoke inference'),{maintenanceContext:true});
 assert.equal(r.text,'將一小容器去離子水放入大型塑膠袋內，備置於製程 Chamber 旁。');
 const expected='將一小容器去離子水放入大型塑膠袋內，備置於製程腔室旁。';
 assert.equal(project(source,r.text,terms),expected);
 assert.equal(r.text,'將一小容器去離子水放入大型塑膠袋內，備置於製程 Chamber 旁。');
 assert.equal(await verifySavedProcedure(source,expected,terms,{maintenanceContext:true}),true,'current deterministic relation can reprove the approved lexical correction without mutating its historical target');
 assert.equal(await verifySavedProcedure(source,r.text,terms,{maintenanceContext:true}),true);
 assert.equal(await verifySavedProcedure(source,expected.replace('旁','內'),terms,{maintenanceContext:true}),false);
});
test('ordinary generic compound and labelled nouns, not printed equipment identities, codes or quoted labels',()=>{
 for(const [source,prior,wanted] of [
  ['Inspect the vacuum chamber.','檢查真空 Chamber。','檢查真空腔室。'],
  ['Inspect the chamber wall.','檢查 Chamber 內壁。','檢查腔室內壁。'],
  ['Clean the process chamber with DI water.','用去離子水清潔 Process Chamber。','用去離子水清潔製程腔室。'],
  ['Inspect the chamber at 10 mm.','在 10 mm 處檢查 Chamber。','在 10 mm 處檢查腔室。'],
  ['Inspect CHAMBER-01.','檢查 CHAMBER-01。','檢查 CHAMBER-01。'],
  ['Inspect Chamber A.','檢查 Chamber A。','檢查 Chamber A。'],
  ['Click the “Chamber” button.','按下 “Chamber” 按鈕。','按下 “Chamber” 按鈕。'],
  ['Handle the wafer.','處理 Chamber。','處理 Chamber。'],
  ['Inspect the chamber.','檢查 Chamber-12。','檢查 Chamber-12。'],
  ['Inspect the chamber at 10 mm.','在 10 nm 處檢查 Chamber。','在 10 nm 處檢查 Chamber。'],
 ])assert.equal(project(source,prior,terms),wanted,source);
 const printed='APPLIED MATERIALS® QUANTUM® X PROCESS CHAMBER',source='To effectively PM the '+printed+' in a timely manner, while improving particle performance, tool recovery, and minimizing tool downtime.';
 const literal='及時有效地對 '+printed+' 進行預防保養，改善微粒表現、設備復機與縮短停機時間。';
 assert.equal(project(source,literal,terms),literal);
 const customized=new Map(terms);Object.defineProperty(customized,'userKeys',{value:new Set(['Chamber'])});
 assert.equal(project('Inspect the chamber.','檢查 Chamber。',customized),'檢查 Chamber。');
});

test('ordinary UI derives a new current target without rewriting old approved target or manual override',async()=>{
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
 const start=app.indexOf('          const originalTarget=draft.untranslated?'),end=app.indexOf('          let a=draft.nativeSplitClip?',start);
 assert.ok(start>=0&&end>start);
 const derive=new Function('draft','u','remembered','syntheticPublic','terms','projectRequiredTerminology','reviewedMemoryOverride','canonicalMiraWipeReading','j',app.slice(start,end)+'\nreturn {text,lexicalProjected,originalTarget};');
 const u={text:'Inspect the vacuum chamber.'},draft={text:'檢查真空 Chamber。',verifiedProcedure:true,review:false};
 const fn=(d=draft,remembered=null,override=()=>false,synthetic=false)=>derive(d,u,remembered,synthetic,terms,project,override,(_,text)=>text,{});
 assert.deepEqual(fn(),{text:'檢查真空腔室。',lexicalProjected:true,originalTarget:draft.text});
 assert.deepEqual(fn(draft,'檢查真空 Chamber。'),{text:draft.text,lexicalProjected:false,originalTarget:draft.text});
 for(const d of [{...draft,privateReviewedSlot:true},{...draft,publicTechnicalToken:{}},{...draft,nativeContinuedParagraph:true},{...draft,nativeSplitClip:true},{...draft,review:true}])assert.equal(fn(d).lexicalProjected,false);
 assert.equal(fn(draft,null,()=>true).lexicalProjected,false);assert.equal(fn(draft,null,()=>false,true).lexicalProjected,false);
 assert.equal(draft.text,'檢查真空 Chamber。');
});
test('already approved exact Preclean Chamber bilingual label is not duplicated by required terminology',()=>{
 const source='Using lightly dampened UltraSOLV® Sponge wipe Preclean Chamber (See Fig 9)',target='用稍微沾濕的無塵清潔海綿（UltraSOLV® Sponge）擦拭預清洗腔室（Preclean Chamber）（見圖 9）。';
 assert.equal(project(source,target,terms),target);
 assert.equal(project('Inspect the chamber wall.','檢查 Chamber 內壁。',terms),'檢查腔室內壁。');
 assert.equal(project('Inspect the preclean chamber.','檢查預清洗 Chamber。',terms),'檢查預清洗腔室。');
});

test('current historical synonym projection protects unrelated cavities, literals, mixed count and overrides',()=>{
 for(const [source,old,current] of [['Inspect the chamber.','檢查腔體。','檢查腔室。'],['Inspect the chambers.','檢查腔體。','檢查腔室。'],['Inspect the chamber and cavity.','檢查腔室與腔體。','檢查腔室與腔體。'],['Inspect the chamber.','檢查腔室與腔體。','檢查腔室與腔體。'],['Inspect Chamber A.','檢查腔體。','檢查腔體。'],['Inspect the chamber.','檢查「腔體」。','檢查「腔體」。'],['Click the “vacuum chamber wall” button.','按下「真空腔體內壁」按鈕。','按下「真空腔體內壁」按鈕。'],['Inspect the vacuum chamber wall.','檢查「真空腔體內壁」。','檢查「真空腔體內壁」。']])assert.equal(project(source,old,terms),current,source);
 const custom=new Map(terms);custom.userKeys=new Set(['chamber']);assert.equal(project('Inspect the chamber.','檢查腔體。',custom),'檢查腔體。');
});

test('actual prior Fo01 preview projects generic Chamber in a held reading without granting domain authority and corrects one bilingual legacy company occurrence',async()=>{
 const {projectRequiredTerminology}=await import('../src/required-chamber-terminology.mjs');
 const {admitsDomainSentence}=await import('../src/domain-candidate-admission.mjs');
 const s='Using proper procedures and safety guidelines remove AMAT DPS® Chamber from ETCH tool and stage for proper wet clean';
 const t='依正確程序及安全規範，從蝕刻機台拆下 AMAT DPS® Chamber，妥善備置以進行濕式清潔。';
 assert.equal(projectRequiredTerminology(s,t),t);
 const shown=projectRequiredTerminology(s,t,null,{retainHeldReading:true});
 assert.ok(shown.includes('AMAT DPS® 腔室'));assert.equal(admitsDomainSentence(s,shown),false);
 const caption='Fig 1: Foamtec International products staged for source chamber clean',old='圖 1：為清潔 Source 腔室備妥的豐美泰克國際（Foamtec International）用品。';
 assert.equal(projectRequiredTerminology(caption,old),'圖 1：為清潔源腔室備妥的豐美國際用品。');
 assert.equal(projectRequiredTerminology('Foamtec International logo','豐美泰克國際（Foamtec International）標誌'),'豐美泰克國際（Foamtec International）標誌');
});

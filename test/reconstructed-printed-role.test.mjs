import test from 'node:test';
import assert from 'node:assert/strict';
import {reconstructedPrintedRoleScreen} from '../src/reconstructed-printed-role.mjs';
import {screenReading} from '../src/upload-coverage.mjs';
test('closed printed role QA preserves new procedure and reference-only document meaning on unseen variants',()=>{
 for(const [source,target,role] of [
  ['NEW PROCEDURE :','新作業程序：','new-procedure-heading-v1'],
  ['New procedure','新流程','new-procedure-heading-v1'],
  ['The document is for reference only.','此文件僅作為參考。','document-reference-only-v1'],
  ['THIS DOCUMENT REFERENCE ONLY','本文件只供參照','document-reference-only-v1']
 ]){
  const r=reconstructedPrintedRoleScreen(source,target);assert.equal(r.role,role);assert.equal(r.accepted,true);assert.equal(r.paintAuthority,false);assert.equal(r.automaticStore,false);assert.equal(screenReading(source,target,{maintenance:true}).state,'reading-screen-clear');
 }
 for(const [source,target] of [
  ['New procedure:','無新程序：'],
  ['New procedure:','程序：'],
  ['New procedure:','新程序'],
  ['New procedure','新程序：'],
  ['The document is for reference only.','本文件供參考。'],
  ['The document is for reference only.','只供參考。'],
  ['The document is for reference only.','本文件僅供一般閱讀。'],
  ['The document is for reference only.','本文件僅供參考 QA。']
 ]){
  assert.equal(reconstructedPrintedRoleScreen(source,target).accepted,false);assert.equal(screenReading(source,target,{maintenance:true}).state,'quality-screen');
 }
 for(const source of ['New procedure for cleaning the chamber.','Do not use the new procedure:','The document is for reference only when the alarm is active.','Reference only procedure'])assert.equal(reconstructedPrintedRoleScreen(source,'任意內容'),null);
});

import {renderText,safeLabels,parseGlossary} from '../src/core.mjs';
import {imagePlacementDisposition} from '../src/image-review.mjs';
import {readFileSync} from 'node:fs';
import {defaultTerms} from '../src/glossary.mjs';
import {resolveScopedLexicalTerms} from '../src/scoped-lexical-resolution.mjs';
test('ordinary current closed roles render without model, catalogue, or association authority',async()=>{
 const terms=parseGlossary(defaultTerms('fab'));let calls=0;
 const call=()=>{calls++;throw Error('unexpected provider');};
 for(const [source,target] of [
  ['New Procedure:','新版流程：'],['New Procedure','新版流程'],['NEW PROCEDURE :','新版流程：'],
  ['The document is for reference only.','本文件僅供參考'],['This Document For Reference Only','本文件僅供參考']
 ]){
  const r=await renderText(source,terms,call,{bodyPrintedRole:true});assert.equal(r.text,target);assert.equal(r.review,false);assert.equal(r.verifiedProcedure,false);assert.equal(screenReading(source,r.text).state,'reading-screen-clear');
 }
 assert.equal(calls,0);
 const user=(pairs,keys=pairs.map(([k])=>k),conflict=[])=>{const m=new Map([...terms,...pairs]);Object.defineProperties(m,{userKeys:{value:new Set(keys)},conflicts:{value:new Set(conflict)}});return m;};
 for(const [source,map,target] of [
  ['New Procedure:',user([['new procedure','新程序']]),'新程序：'],
  ['New Procedure:',user([['procedure','作業程序']]),'新作業程序：'],
  ['The document is for reference only.',user([['reference','參照']]),'本文件僅供參照'],
  ['New Procedure',user([['unrelated word','無關']]),'新版流程']
 ]){const r=await renderText(source,map,call,{bodyPrintedRole:true});assert.equal(r.text,target);assert.equal(r.review,false);}
 for(const map of [user([['procedure','禁止程序']]),user([['new procedure','無新程序']]),user([],['procedure']),user([],[],['procedure'])]){
  const r=await renderText('New Procedure:',map,call,{bodyPrintedRole:true});assert.equal(r.untranslated,true);assert.equal(r.issue,'printed-role-current-terms-held');
 }
 const scoped=resolveScopedLexicalTerms({defaults:terms,current:terms,catalogue:new Map([['procedure','程序']]),reviewed:new Map([['procedure','作業程序']])});
 assert.equal(scoped.conflicts.has('procedure'),true);
 Object.defineProperty(scoped.terms,Symbol('document-scoped-terms'),{value:scoped});
 const r=await renderText('New Procedure:',scoped.terms,call,{bodyPrintedRole:true});assert.equal(r.untranslated,true);assert.equal(r.issue,'printed-role-current-terms-held');
 assert.equal(calls,0);
});

test('body-only role does not expand trusted OCR safeLabels or figure placement',async()=>{
 const terms=parseGlossary(defaultTerms('fab')),source='The document is for reference only.';
 assert.equal(safeLabels(source),null);assert.equal(safeLabels('New Procedure'),'新版流程：');
 let calls=0;const noProvider=()=>{calls++;throw Error('ordinary OCR provider intercepted');};
 await assert.rejects(renderText(source,terms,noProvider,{nativePageLines:[source]}));assert.equal(calls,1);
 const draft=await renderText(source,terms,noProvider,{bodyPrintedRole:true});assert.equal(calls,1);
 assert.equal(imagePlacementDisposition({kind:'label',text:source,confidence:95,box:[0,0,1,1],figure:[0,0,2,2]},draft,safeLabels(source),0),'unverified');
 const app=readFileSync(new URL('../src/app.mjs',import.meta.url),'utf8');
 assert.match(app,/const renderPart=async \(part,partCount=parts.length\)=>/u);
 assert.match(app,/renderText\(part,terms,async\(x,reason\)=>\{const raw=await translateDraft\(x,lane,requestMeta\('body',renderContext,u,reason\)\);if\(x===source&&reason==='primary'&&typeof raw==='string'\)localPrimaryReading=raw;localModelObserved=true;if\(j.doc.renderComparison\|\|x!==part\)return raw;[^}]+return normalized;\},\{\.\.\.renderContext,sourceOrdinal:partCount===1&&part===source\?ordinal:null,bodyPrintedRole:partCount===1,authoredWholeSource:!!authored,modelFailureProbe,/u);
 assert.match(app,/renderText\(source,terms,\(\)=>\{attemptedProvider=true;throw Error\('independent source confirmation: no provider'\);\},\{nativePageLines\}\)/u);
 assert.match(app,/renderText\(x.text,terms,\(y,reason\)=>\{localFigureModel=true;return translateOnDemand\(y,halt.signal,requestMeta\(figureArea,coverageContext,x,reason\),rawFigureAttempt\);\},\{nativePageLines:localLines\}\)/u);
});

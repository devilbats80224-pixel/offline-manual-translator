import test from 'node:test';
import assert from 'node:assert/strict';
import {renderText} from '../src/core.mjs';
import {printedNumericInvariant} from '../src/printed-literal-policy.mjs';
import {conditionScreen} from '../src/whole-source-operational-screen.mjs';
import {sourceLines} from './native-authored-prose-cases.mjs';
const source=sourceLines.join(' ');
const opts={maintenanceContext:true,authoredWholeSource:true};
const incorrect='在更換髮動機之前,在更換髮動機之前,核實電源斷斷,壓力降到12千帕以下,然後記錄測量值,檢查加壓表面以顯示磨損跡象,然後安裝帶有5毫米間隔的中東歐-200型型裝配機型,並關閉防護罩';
test('complete original action/state/condition grammar, no inference or approval',async()=>{
 for(const [input,roles] of [[source,['更換馬達','斷開','低於 12 kPa','記錄量測值','安裝面','磨損','CEE-200','5 mm','防護蓋','關閉']],
 [source.replace('replacing the motor','removing the pump').replace('is disconnected','is connected').replace('has dropped below 12 kPa','has risen above 13 kPa').replace('mounting surface for signs of wear','contact surface for signs of corrosion').replace('CEE-200','ABC-210').replace('5 mm','7 mm').replace('protective cover closed','valve open'),['拆除幫浦','已連接','高於 13 kPa','接觸面','腐蝕','ABC-210','7 mm','閥門','開啟']]]){
  let calls=0;const r=await renderText(input,new Map(),async()=>{calls++;return incorrect;},opts);
  assert.equal(calls,0,r.text);assert.equal(r.retryKind,'whole-source-operational-roles');assert.equal(r.review,true);assert.equal(r.verifiedProcedure,false);assert.equal(r.untranslated,false);
  assert.equal(printedNumericInvariant(input,r.text).exact,true);assert.equal(conditionScreen(input,r.text),true);
  for(const role of roles)assert.ok(r.text.includes(role),role);
 }
});
test('unknown, contradictory scope or lost source syntax cannot claim closed role',async()=>{
 for(const input of [source.replace('and that','or that'),source.replace('mounting surface','heated surface'),source.replace('before you','after you'),source+' unless the alarm is active',source.replace('power supply is disconnected','power supply is not disconnected')]){
  let calls=0;const r=await renderText(input,new Map(),async()=>{calls++;return incorrect;},opts);assert.equal(calls,1);assert.notEqual(r.retryKind,'whole-source-operational-roles');
 }
});

test('actual repeated basic reading roles use complete current source grammar across fab and litho, without model, approval or re-translation',async()=>{
 const {parseGlossary}=await import('../src/core.mjs'),{defaultTerms}=await import('../src/glossary.mjs');
 const pairs=[['Make sure the chamber is clean and dry.','確認腔室清潔且乾燥。'],['Record the equipment temperature and inspection result.','記錄設備溫度與檢查結果。'],['Keep the tool dry and clean.','保持機台乾燥且清潔。'],['Record the chamber pressure and operation result.','記錄腔室壓力與操作結果。'],['Record the system voltage.','記錄系統電壓。']];
 for(const profile of ['fab','litho'])for(const [source,target] of pairs){let calls=0;const r=await renderText(source,parseGlossary(defaultTerms(profile)),async()=>{calls++;return source;},{maintenanceContext:true});assert.equal(calls,0);assert.equal(r.text,target);assert.equal(r.review,true);assert.equal(r.verifiedProcedure,false);assert.equal(r.untranslated,false);assert.equal(conditionScreen(source,target),true);assert.equal(printedNumericInvariant(source,target).exact,true);}
});
test('a simple reading role cannot discard negation, unknown predicate, measurement or user terminology',async()=>{
 const {parseGlossary}=await import('../src/core.mjs'),{defaultTerms}=await import('../src/glossary.mjs');
 const terms=parseGlossary(defaultTerms('fab'));
 for(const source of ['Make sure the chamber is not clean and dry.','Make sure the chamber is clean and dry before opening the valve.','Record the equipment temperature and inspection result at 15 °C.','Record the software configuration and inspection result.']){
  let calls=0;const r=await renderText(source,terms,async()=>{calls++;return source;},{authoredWholeSource:true,maintenanceContext:true});assert.ok(calls>0);assert.notEqual(r.retryKind,'whole-source-operational-roles');
 }
 const custom=new Map(terms);custom.set('chamber','腔體');custom.userKeys=new Set(['chamber']);let calls=0;const r=await renderText('Make sure the chamber is clean and dry.',custom,async()=>{calls++;return '確認腔體清潔且乾燥。'},{authoredWholeSource:true});assert.ok(calls>0);assert.notEqual(r.retryKind,'whole-source-operational-roles');
});

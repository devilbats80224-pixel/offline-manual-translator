import test from 'node:test';
import assert from 'node:assert/strict';
import {renderText,verifySavedProcedure} from '../src/core.mjs';

const tag='Vacuum Chamber Components:';
const row='SLIT VALVE, CHAMBER, PUMP PORT . . . .';
const draft=async()=>{throw Error('closed component field should not depend on a model');};
const context=nativePageLines=>({maintenanceContext:true,nativePageLines});

test('native component list reuses approved meanings in printed order and retains the list tail',async()=>{
 const actual=await renderText(row,new Map(),draft,context(['Vacuum Chamber:', 'ETCH 1999', tag, row, 'New Method:']));
 assert.equal(actual.text,'狹縫閥、Chamber、抽氣口……');
 assert.equal(actual.review,false);
 assert.equal(actual.untranslated,undefined);
});

test('component list requires unique adjacent native field; no guessing names, values or instructions',async()=>{
 for(const [line,neighbors] of [
   [row,[row]],
   [row,[tag,'Different field:',row]],
   [row,[tag,row,tag,row]],
   ['PUMP PORT, Z-847 CHAMBER',[tag,'PUMP PORT, Z-847 CHAMBER']],
   ['LOCK CHAMBER, SLIT VALVE',[tag,'LOCK CHAMBER, SLIT VALVE']],
 ]){
   let called=0;
   const result=await renderText(line,new Map(),async()=>{called++;return '';},context(neighbors));
   assert.ok(called>0,'normal translation pipeline must still handle unrelated or unapproved input');
   assert.notEqual(result.text,'狹縫閥、Chamber、抽氣口……');
 }
});

test('typed component draft runs before source-only cache and cannot seed it in either page order',async()=>{
 const {resolveChamberComponentDraft}=await import('../src/chamber-context.mjs');
 const pages={typed:[tag,row,'New Method:'],generic:['Other:',row,'New Method:']};
 const model='其他頁不應直接套用構件欄。';
 for(const order of [['typed','generic'],['generic','typed']]){
  const shared=new Map();
  let invoked=0;
  const got={};
  for(const role of order){
   // Production resolveDraft checks the typed resolver before cache get/set.
   const typed=resolveChamberComponentDraft(row,pages[role],null);
   got[role]=typed?.draft??shared.get(row);
   if(got[role])continue;
   const result=await renderText(row,new Map(),async()=>{invoked++;return model;},context(pages[role]));
   shared.set(row,result);got[role]=result;
  }
  assert.equal(got.typed.text,'狹縫閥、Chamber、抽氣口……');
  assert.notEqual(got.generic.text,got.typed.text);
  assert.equal(invoked,1);
  assert.equal(got.typed.verifiedProcedure,undefined);
  assert.equal(got.generic.verifiedProcedure,undefined);
 }
});

test('typed field accepts a scoped manual correction only with all approved names and order',async()=>{
 const {resolveChamberComponentDraft}=await import('../src/chamber-context.mjs');
 const {rememberCorrection,findScopedCorrection,fileCorrectionScope}=await import('../src/translation-memory.mjs');
 const scope=fileCorrectionScope('fab','a'.repeat(64));
 const get=(translation,lookup=scope)=>findScopedCorrection(rememberCorrection([],{scope,source:row,translation}),lookup,row);
 const native=[tag,row],canonical='狹縫閥、Chamber、抽氣口……';
 const correction='狹縫閥，Chamber，抽氣口 ...';
 assert.deepEqual(resolveChamberComponentDraft(row,native,get(correction)),
  {draft:{text:correction,review:false,caution:false},manual:true});
 for(const value of [get(correction,fileCorrectionScope('fab','b'.repeat(64))),get('狹縫閥、Chamber……'),get('狹縫閥、會議廳、抽氣口……'),get('Chamber、狹縫閥、抽氣口……'),get('狹縫閥、Chamber、抽氣口')])
  assert.deepEqual(resolveChamberComponentDraft(row,native,value),{draft:{text:canonical,review:false,caution:false},manual:false});
 assert.equal(resolveChamberComponentDraft(row,['Other:',row],get(correction)),null);
 assert.equal(await verifySavedProcedure(row,canonical,new Map(),context(['Other:',row])),false);
 assert.equal(await verifySavedProcedure(row,canonical,new Map(),context(native)),false);
});

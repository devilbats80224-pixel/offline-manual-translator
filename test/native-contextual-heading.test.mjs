import test from 'node:test';
import assert from 'node:assert/strict';
import {renderText} from '../src/core.mjs';
const contexts=[
 ['SCOPE','範圍',['SAFETY','SCOPE','This document describes how to use the calibration terminal safely.','REFERENCE DOCUMENTS']],
 ['IMPORTANT','重要',['Section 4','IMPORTANT','Do not remove the shield until the power is off.']],
 ['Parameters','參數',['Recipe','Parameters','Figure 27, Recipe Editor']],
 ['Startup','啟動',['Inspection','Startup','1. Sign into the logbook and record the time in,','2. Log onto the computer']],
 ['Speed','速度',['Movement','Speed','Start Button']],
];
test('a verified whole short heading derives its meaning from neighboring roles before invoking the model',async()=>{
 for(const [source,target,nativePageLines] of contexts){
  let calls=0;
  const r=await renderText(source,new Map(),async()=>{calls++;return target+target;},{nativePageLines});
  assert.equal(r.text,target,source);assert.equal(r.review,false);
  assert.equal(calls,0,source);
 }
});
test('literal IDs, control or optics senses, numbered steps and duplicate source occurrences get no heading substitution',async()=>{
 for(const [source,nativePageLines] of [['SCOPE',['Instrument settings','SCOPE','Coupling port']],['SCOPE',['SCOPE','SCOPE','This document describes the machine.','REFERENCE DOCUMENTS']],
   ['SCOPE-X',['SCOPE-X','This document describes the machine.','REFERENCE DOCUMENTS']],
   ['SCOPE 5500',['SCOPE 5500','This document describes the machine.','REFERENCE DOCUMENTS']],
   ['IMPORTANT: Do not remove the shield',['IMPORTANT: Do not remove the shield']],['Parameters',['Temperature','Parameters','Water']],
   ['1. Startup',['1. Startup','1. Sign into the logbook','2. Log onto the computer']],['Speed 10 nm',['Movement','Speed 10 nm','Start Button']]]){
  const r=await renderText(source,new Map(),async()=> '模型返回測試',{nativePageLines});
  assert.equal(r.verifiedContextualHeading,undefined,source);
 }
});

test('this fast path does not reject legitimate Chinese repetition or convert an isolated instrument label into a document heading',async()=>{
 const line='人人都要逐一確認。';
 assert.equal((await renderText(line,new Map(),async()=>{throw Error('already Chinese');},{nativePageLines:['SCOPE',line]})).text,line);
 let calls=0;
 const result=await renderText('SCOPE',new Map(),async()=>{calls++;return '示波器';},{
  nativePageLines:['Oscilloscope controls','SCOPE','This document describes the console.','Instrument inputs'],
 });
 assert.equal(result.text,'示波器');assert.equal(result.verifiedContextualHeading,undefined);assert.equal(calls,1);
 const r=await renderText('As the alarm sounds, step back, step back.',new Map(),async()=> '警報響起時，向後退、向後退。',{
   nativePageLines:['Emergency precautions','As the alarm sounds, step back, step back.','IMPORTANT'],
 });
 assert.equal(r.verifiedContextualHeading,undefined,'adjacent known heading cannot change an entire instruction');
});

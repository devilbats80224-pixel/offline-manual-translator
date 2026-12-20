import test from 'node:test';
import assert from 'node:assert/strict';
import {renderText} from '../src/core.mjs';
import {verifiedNativeHeading} from '../src/native-contextual-heading.mjs';
const base='LAM 2300 EXELAN FLEX OXIDE ETCH PM PROCEDURE';
const banner='This Document For Reference Only';
const file='LAM 2300 Exelan Flex Oxide Etch PM Procedure 240615.docx';
const cases=[[base+':','LAM 2300 EXELAN FLEX 氧化物蝕刻設備預防保養流程：'],
 [base+' (CONT’D):','LAM 2300 EXELAN FLEX 氧化物蝕刻設備預防保養流程（續）：']];
test('running heading and continued heading translate without modifying the adjacent native filename',async()=>{
 for(const [src,target] of cases){
  const lines=[banner,src,file,'Step 3:'];
  const actual=await renderText(src,new Map(),()=>assert.fail('verified heading must not use the model'),{nativePageLines:lines});
  assert.equal(actual.text,target);
  assert.equal(verifiedNativeHeading(file,lines),null);
 }
});
test('reject an alternate model, file role, process, incomplete continuation or duplicate row',()=>{
 const [src]=cases[1];
 for(const lines of [[banner,src,file,src],[banner,src,file.replace('2300','2400')],[src,file],[banner,src,'Step 3:']])
  assert.equal(verifiedNativeHeading(src,lines),null);
 for(const changed of [src.replace('OXIDE','METAL'),src.replace('CONT’D','DRAFT'),src.replace('PM PROCEDURE','PM PROCEDURE NOT COMPLETED')])
  assert.equal(verifiedNativeHeading(changed,[banner,changed,file]),null);
});

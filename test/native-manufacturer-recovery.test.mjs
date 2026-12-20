import {test} from 'node:test';
import assert from 'node:assert/strict';
import {renderText,parseGlossary} from '../src/core.mjs';
const terms=parseGlossary('');
const src='Follow proper tool recovery guidelines as outlined by LAM Research Corporation';
const draft=(s,lines)=>renderText(s,terms,async()=>'',{nativePageLines:lines,maintenanceContext:true});
test('native recovery handoff uses the indicated OEM without fabricating steps',async()=>{
 const expected='請依照 LAM Research Corporation 所列的正確設備復機指引操作。';
 for(const lines of [['TOOL RECOVERY:','Step 42:',src],['Perform the final wipe of the chamber before installing new shields.','Step 11:',src]]){
  const r=await draft(src,lines);
  assert.equal(r.text,expected);
  assert.equal(r.verifiedProcedure,true);
 }
});
test('unbound and changed recovery language keeps existing processing',async()=>{
 for(const [s,context] of [[src,[src]],[src,['TOOL RECOVERY:',src]],[src,['TOOL RECOVERY:','Step 4:',src,src]],['Do not '+src,['TOOL RECOVERY:','Step 4:','Do not '+src]],
 [src+' without tool power',['TOOL RECOVERY:','Step 8:',src+' without tool power']],[src,['Recipe change:','Step 2:',src]]]){
  assert.notEqual((await draft(s,context)).verifiedNativeManufacturerRecovery,true);
 }
});

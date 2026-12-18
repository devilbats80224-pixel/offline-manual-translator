import {test} from 'node:test';
import assert from 'node:assert/strict';
import {renderText,safeLabels} from '../src/core.mjs';

test('approved recurring equipment manual headings use a common reading without a model',async()=>{
 let calls=0;
 for(const [source,target] of [
   ['THIS DOCUMENT FOR REFERENCE ONLY','本文件僅供參考'],
   ['This document is for reference only.','本文件僅供參考'],
   ['The document for reference only','本文件僅供參考'],
   ['Final Wipe Procedure:','最後擦拭流程：'],
   ['Final IPA Wipe Procedure:','最後用 IPA 擦拭的流程：'],
 ]){
   const out=await renderText(source,new Map(),()=>{calls++;return 'wrong';},{maintenanceContext:true});
   assert.equal(out.text,target,source);
 }
 assert.equal(calls,0);
});

test('recurring heading rules do not erase the meaning of altered labels or instructions',()=>{
 for(const source of [
   'This document is not for reference only','This file is for reference only','This document for external reference only',
   'Final DI water wipe procedure:', 'Do not follow the final IPA wipe procedure.',
   'Final IPA wipe procedure: wait 30 s','Final dry wipe procedure:',
 ])assert.equal(safeLabels(source,{maintenanceContext:true}),null,source);
 assert.equal(safeLabels('Final IPA Wipe Procedure:',{maintenanceContext:false}),null);
});

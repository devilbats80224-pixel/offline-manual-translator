import test from 'node:test';
import assert from 'node:assert/strict';
import {renderText,untranslatedParagraphs} from '../src/core.mjs';

test('maintenance labels use the complete object and action before the model or term-only fallback',async()=>{
 const model=async()=>{throw new Error('known maintenance heading unexpectedly went to model');};
 for(const [source,zh] of [
  [['DEGAS CHAMBER','HEATER LIFT RING','CLEANING PROCEDURE:'].join(' '),'除氣腔室加熱器升降環的清潔步驟：'],
  ['Vacuum Chamber Door Cleaning Procedure:','真空腔室門的清潔步驟：'],
  ['Load Lock Chamber Shield Removal Procedure','裝卸載鎖腔護罩的拆卸步驟'],
  ['Cleaning procedure for the preclean chamber lid:','預清潔腔室上蓋的清潔步驟：'],
 ]) {
  const r=await renderText(source,new Map(),model,{documentMaintenanceContext:true});
  assert.equal(r.text,zh,source);
  assert.equal(r.untranslated??false,false);
 }
});

test('headings do not guess unfamiliar parts or change conditional prose',async()=>{
 const model=async()=>null;
 for(const original of ['unknown baffle Cleaning Procedure:','Vacuum Chamber Door Cleaning Procedure: only if cool','AX-800']){
  const r=await renderText(original,new Map(),model,{documentMaintenanceContext:true});
  assert.notEqual(r.verifiedProcedure,true);
 }
});

test('a styled all-caps action heading is a coverage gap when unchanged or partially translated',()=>{
 const title='VACUUM CHAMBER DOOR CLEANING PROCEDURE:';
 const s={lines:[title,title,title,'AX-800','MiraWIPES®'],result:[title,'真空腔室門 CLEANING PROCEDURE:','真空腔室門的清潔步驟：','AX-800','MiraWIPES®']};
 assert.deepEqual(untranslatedParagraphs([s]),[{section:1,unit:1},{section:1,unit:2}]);
});

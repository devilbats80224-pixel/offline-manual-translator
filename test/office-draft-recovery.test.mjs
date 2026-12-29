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
 assert.match(fixed.text,/校正（calibration）/u);
 assert.match(fixed.text,/檢查（inspection）/u);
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

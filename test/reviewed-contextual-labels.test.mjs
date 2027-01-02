import test from 'node:test';
import assert from 'node:assert/strict';
import {renderText,parseGlossary} from '../src/core.mjs';
import {defaultTerms} from '../src/glossary.mjs';
const terms=()=>parseGlossary(defaultTerms('fab'));
const cases=[
 ['Time:','時間 :',['DI water and IPA','Time:','Complete the cleaning in 12 minutes.'],'context-duration-field-label'],
 ['Scan Speed','掃描速度',['Scan Length','Scan Speed','Sampling Rate'],'context-scan-speed-setting-label'],
 ['Current Method','當前方法',['Comparison','Current Method','Alternative Method'],'context-current-method-heading'],
 ['Reduced recovery time','恢復時間縮短',['Tool Recovery:','Reduced recovery time','Defects: few particles'],'context-reduced-recovery-outcome'],
 ['CAUTION','注意（CAUTION）',['Safety','CAUTION','Do not load the sample before inspection.'],'context-caution-signal']
];
test('closed verified contextual label has a canonical provider-free output in actual native reader',async()=>{
 for(const [source,target,lines] of cases){let calls=0;
  const r=await renderText(source,terms(),()=>{calls++;throw Error('must not invoke provider');},{profile:'fab',nativePageLines:lines,maintenanceContext:true});
  assert.equal(calls,0);assert.equal(r.text,target);assert.equal(Boolean(r.review||r.issue||r.untranslated),false);
 }
});

import {readReviewedContextualLabel,exactReviewedContextualLabel} from '../src/reviewed-contextual-labels.mjs';
test('finite role requires unique exact source, independently appropriate nearby context, and no user override',()=>{
 for(const [source,target,lines,role] of cases){
  assert.equal(readReviewedContextualLabel(source,terms(),lines),target);assert.equal(exactReviewedContextualLabel(source,target,role),true);
  assert.equal(readReviewedContextualLabel(source,terms(),null),null);assert.equal(readReviewedContextualLabel(source,terms(),[...lines,source]),null);
  assert.equal(readReviewedContextualLabel(source,terms(),['Unrelated',source,'Unrelated']),null);
  assert.equal(exactReviewedContextualLabel(source,target+'錯誤',role),false);
  const map=terms();map.set(source.toLowerCase(),'別的詞義');Object.defineProperty(map,'userKeys',{value:new Set([source.toLowerCase()])});
  assert.equal(readReviewedContextualLabel(source,map,lines),null);
 }
 const map=terms();map.set('caution','注意');Object.defineProperty(map,'userKeys',{value:new Set(['caution'])});assert.equal(readReviewedContextualLabel(cases[4][0],map,cases[4][2]),null);
 const getter=['Scan Length','Scan Speed','Sampling Rate'];let called=0;Object.defineProperty(getter,0,{get(){called++;return 'Scan Length'}});assert.equal(readReviewedContextualLabel('Scan Speed',terms(),getter),null);assert.equal(called,0);
});
test('TOC dot-leader roles preserve exact source figure/page numbers and never admit body commands',async()=>{
 const recipe='Set up a Scan Recipe ............ 4',figure='Figure 12, XY Window .......... 8',lines=['Table of Contents','Start Program ........ 3',recipe,figure,'Figure 13, Scan Window ........... 9'];
 for(const [source,target,role] of [[recipe,'設定掃描配方 ······ 4','context-scan-recipe-toc-heading'],[figure,'圖 12：XY 視窗 ······ 8','context-figure-toc-heading']]){
  let calls=0;const r=await renderText(source,terms(),()=>{calls++;throw Error('no provider')},{nativePageLines:lines});assert.equal(calls,0);assert.equal(r.text,target);assert.equal(exactReviewedContextualLabel(source,target,role),true);assert.equal(exactReviewedContextualLabel(source,target.replace(/\d+/u,'99'),role),false);
  assert.equal(readReviewedContextualLabel(source,terms(),['Unrelated',source]),null);
 }
 assert.equal(readReviewedContextualLabel('Set up a Scan Recipe',terms(),['Unrelated','Set up a Scan Recipe','Continue']),null);
 assert.equal(readReviewedContextualLabel('Figure 12, Remove the cover ........ 8',terms(),[...lines,'Figure 12, Remove the cover ........ 8']),null);
 assert.equal(readReviewedContextualLabel('XY Button',terms(),['Figure 8, Recipe Editor','XY Button','Line Cursors']),'XY 按鈕');
 assert.equal(readReviewedContextualLabel('XY Button',terms(),['Recipe Editor','XY Button','Wrong']),null);
});
test('exact current TOC labels with long authored leaders and actual extended page indices are not truncated',()=>{
 const recipe='Set up a Scan Recipe '+'.'.repeat(260)+' 1234',figure='Figure 1234, XY Window ........ 1235',lines=['Table of Contents','Start Program ........ 1233',recipe,figure,'Figure 1235, Scan Window ........... 1236'];
 assert.equal(readReviewedContextualLabel(recipe,terms(),lines),'設定掃描配方 ······ 1234');
 assert.equal(readReviewedContextualLabel(figure,terms(),lines),'圖 1234：XY 視窗 ······ 1235');
 assert.equal(readReviewedContextualLabel(recipe,terms(),['Unrelated',recipe]),null);
});

import {test} from 'node:test';
import assert from 'node:assert/strict';
import {pdfEmphasisPlan} from '../src/pdf-style.mjs';
const r=(text,bold=false,ink)=>({text,bold,italic:false,...(ink?{ink}:{})});
const runs=[r('Follow appropriate'),r('tool recovery',true),r('guidelines as specified by LAM Research Corporation')];
const draft='請依照 LAM Research Corporation 所列的正確設備復機指引操作。';
test('exact OEM recovery reference keeps its one visibly emphasized translated phrase',()=>{
 assert.deepEqual(pdfEmphasisPlan(runs,draft,{singleLine:true}),{
  base:{bold:false,italic:false},spans:[{target:'設備復機',bold:true,italic:false}]
 });
});
test('closed emphasis cannot bless another semantic scope or translated follow-up actions',()=>{
 for(const [source,text,singleLine] of [
  [[runs[0],runs[1],r('guidelines as specified by another company')],draft,true],
  [runs,draft+'接著重啟機台。',true],
  [runs,draft.replace('設備復機','資料復原'),true],
  [runs,draft,false],
  [[runs[0],r('tool recovery guidelines',true),r('as specified by LAM Research Corporation')],draft,true],
  [[r('Do not follow proper'),runs[1],runs[2]],draft,true]
 ])assert.equal(pdfEmphasisPlan(source,text,{singleLine}),null);
});
test('previous wipe still uses its independent existing emphasis mapping',()=>{
 assert.deepEqual(pdfEmphasisPlan([r('Perform the'),r('final wipe procedure',true),r('today')],
  '今天完成最後一道擦拭。',{singleLine:true}),{
  base:{bold:false,italic:false},spans:[{target:'最後一道擦拭',bold:true,italic:false}]
 });
});

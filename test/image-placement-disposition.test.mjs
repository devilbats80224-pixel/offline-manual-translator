import assert from 'node:assert/strict';
import {test} from 'node:test';
import * as review from '../src/image-review.mjs';

const figure=[0,0,100,80];
const safe={kind:'label',confidence:99,box:[5,6,25,13],figure,text:'Inspection tool'};
const translation={text:'檢查工具'};
const result=(candidate=safe,tr=translation,trusted=true,used=0)=>review.imagePlacementDisposition(candidate,tr,trusted,used);
test('an OCR label with translated text remains pending when no verified placement is allowed',()=>{
 assert.equal(result(safe,translation,false),'unverified');
 assert.equal(result({...safe,box:null}),'anchor-blocked');
});
test('all distinct source-bound eligible candidates proceed independently of prior count',()=>{
 const count=35,placed=[];for(let i=0;i<count;i++){const y=6+i*15, candidate={...safe,box:[5,y,25,y+7],figure:[0,0,100,count*15]};assert.equal(result(candidate,translation,true,placed.length),'candidate');placed.push(candidate);}
 assert.equal(placed.length,count);assert.equal(result({...placed.at(-1),figure:null},translation,true,count),'anchor-blocked');assert.equal(result(placed.at(-1),translation,false,count),'unverified');
});
test('untouched identifiers do not count as missed translation and explicit reading-only labels do',()=>{
 assert.equal(result({...safe,kind:'reference'}, {text:'RE-12'}),'retained-reference');
 const section={label:'PDF 第 2 頁 · 圖片辨識待校（2 段）',imageReview:{images:1,labels:2,uncertain:0,untranslated:0,unplaced:1}};
 const report=review.imageReviewReport([section]);
 assert.equal(report[0]?.unplaced,1);
 assert.equal(review.checkedImageReview(section.imageReview).unplaced,1);
 assert.match(review.imageReviewNotice(report),/未放回圖上/);
 assert.throws(()=>review.checkedImageReview({...section.imageReview,unplaced:3}));
});
test('moved figures, rotated pages and outside boxes cannot disappear from the placement audit',()=>{
 const box=[5,6,25,13];
 const valid={page:2,source:'Clean guide',translation:'清潔導引板',box,figure,current:figure,rotation:0};
 assert.equal(review.ocrPlacementBlock(valid),null);
 for(const [change,code] of [[{current:undefined},'figure-mismatch'],[{rotation:90},'rotated-page'],[{box:[5,6,105,13]},'box-outside-figure']]){
  const record=review.ocrPlacementBlock({...valid,...change});
  assert.equal(record.state,'image-caption-unplaced');
  assert.equal(record.blocker,code);
  assert.equal(record.page,2);
  assert.equal(record.translation,'清潔導引板');
 }
});

test('deferred OCR candidates remain a distinct validated draft status',async()=>{
 const {readReceipt}=await import('../src/workspace.mjs');
 const lines=Array(24).fill('TEST'),result=Array(24).fill('測試');
 const section={label:'PDF 第 1 頁 · 圖片辨識待校（25 段）',lines,result,labelBoxes:lines.map((_,i)=>({i,box:safe.box,figure})),imageReview:{images:1,labels:25,uncertain:0,untranslated:0,deferred:1}};
 const [q]=readReceipt([section]);assert.equal(q.labelBoxes.length,24);
 assert.throws(()=>readReceipt([{...section,labelBoxes:[...section.labelBoxes,section.labelBoxes[0]]}]));
 assert.match(review.imageReviewNotice(review.imageReviewReport([q])),/超出排版候選上限/);
});

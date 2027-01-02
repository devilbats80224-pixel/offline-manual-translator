import test from 'node:test';
import assert from 'node:assert/strict';
import {imageTextCandidates} from '../src/ocr-coverage.mjs';
import {imagePlacementDisposition,keepImageReading,imageReviewReport,imageReviewNotice,noConfirmedImageText} from '../src/image-review.mjs';
import {makeWorkspace,readWorkspace,readReceipt} from '../src/workspace.mjs';
import {packRepeat,inflateRepeat} from '../src/repeat-cache.mjs';
const page=(p,lines,imageReview)=>({label:'PDF 第 '+p+' 頁 · 圖片辨識待校（0 段）',lines,result:lines,review:true,caution:false,...(imageReview?{imageReview}:{})});
test('a rejected OCR candidate survives as a page warning through a fresh snapshot and repeat receipt',async()=>{
 const recognized=imageTextCandidates([{text:'VALVE LABEL',bbox:{x0:15,y0:15,x1:65,y1:31},confidence:35}],{imageRegions:[{x:0,y:0,w:90,h:60}],textRegions:[]});
 assert.equal(recognized.labels.length,0);
 assert.equal(recognized.rejected.lowConfidence,1);
 const imageReview={images:1,labels:0,uncertain:recognized.rejected.lowConfidence,untranslated:0};
 const imageSections=[
   page(1,[noConfirmedImageText],{images:0,labels:0,uncertain:0,untranslated:0}),
   page(2,[noConfirmedImageText,'另有 1 段辨識不確定。'],imageReview),
   page(3,['VALVE LABEL'],{images:1,labels:1,uncertain:0,untranslated:1}),
 ];
 const j={file:new File(['%PDF-test'],'sample.pdf',{type:'application/pdf'}),sections:[],imageSections};
 const restored=(await readWorkspace(await makeWorkspace([j],'','fab'))).jobs[0].imageSections;
 assert.deepEqual(restored.filter(keepImageReading).map(x=>x.imageReview.labels),[0,1]);
 const cached=inflateRepeat(packRepeat([],restored),[]).images;
 const report=imageReviewReport(cached);
 assert.deepEqual(report.map(x=>[x.page,x.uncertain,x.untranslated]),[[2,1,0],[3,0,1]]);
 assert.match(imageReviewNotice(report),/2 頁圖中文字尚未確認：第 2、3 頁/u);
});
test('legacy warning survives the empty sentinel but a real empty section does not flag a draft',()=>{
 const blank=page(3,[noConfirmedImageText]);
 const old=page(4,[noConfirmedImageText,'另有 9 段辨識不確定。']);
 assert.equal(keepImageReading(blank),false);
 assert.equal(keepImageReading(old),true);
 assert.deepEqual(imageReviewReport(readReceipt([blank,old])).map(x=>[x.page,x.uncertain]),[[4,9]]);
 assert.throws(()=>readReceipt([page(1,[],{images:1,labels:0,uncertain:0,untranslated:1})]),/圖片辨識狀態/u);
});

test('preserved low-confidence OCR never enters placement even if a Chinese target seems valid and an injected box is present',()=>{
 const row={kind:'label',text:'Control label',confidence:99,box:[0,0,20,10],figure:[0,0,40,40],readingOnly:true,lowConfidenceSourceObservation:true},draft={text:'控制標籤'};
 assert.equal(imagePlacementDisposition(row,draft,draft.text,0),'reading-only');
 assert.equal(imagePlacementDisposition({...row,lowConfidenceSourceObservation:false,readingOnly:false},draft,draft.text,0),'candidate');
});

import {imagePlacementDecision} from "../src/image-review.mjs";

test("closed placement first reason preserves exact prior admission ordering",()=>{
 const entry={kind:"label",text:"Clean roller",confidence:95,box:[1,2,3,4],figure:[0,0,5,5]},draft={text:"清潔滾輪"};
 assert.deepEqual(imagePlacementDecision(entry,draft,null,0),{placement:"unverified",reason:"no-trusted-label"});
 assert.deepEqual(imagePlacementDecision({...entry,confidence:81},draft,draft.text,0),{placement:"unverified",reason:"confidence-below-placement"});
 assert.deepEqual(imagePlacementDecision({...entry,box:null},draft,draft.text,0),{placement:"anchor-blocked",reason:"missing-source-anchor"});
 assert.deepEqual(imagePlacementDecision({...entry,text:"Clean the roller and inspect the entire surface for any remaining particles before continuing."},draft,draft.text,0),{placement:"candidate",reason:"trusted-candidate"});
 assert.deepEqual(imagePlacementDecision(entry,{text:"清潔滾輪，確認所有相關表面沒有殘留微粒，再依照原設備手冊的要求確認已完成清潔。".repeat(3)},draft.text,0),{placement:"candidate",reason:"trusted-candidate"});
 assert.deepEqual(imagePlacementDecision(entry,draft,draft.text,0),{placement:"candidate",reason:"trusted-candidate"});
});

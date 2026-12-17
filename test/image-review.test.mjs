import test from 'node:test';
import assert from 'node:assert/strict';
import {imageTextCandidates} from '../src/ocr-coverage.mjs';
import {keepImageReading,pendingImageReview,imageReviewReport,imageReviewNotice,noConfirmedImageText} from '../src/image-review.mjs';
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

test('coverage distinguishes missing raster scans from an explicitly completed empty/verified graphic',()=>{
 const doc={sections:[0,1,2,3],publicFigurePages:[2,4,1],illustratedPages:[2],scannedPages:[]};
 const completed=page(2,[noConfirmedImageText],{images:3,labels:0,uncertain:0,untranslated:0});
 const unresolved=page(4,['Press F11'],{images:1,labels:1,uncertain:0,untranslated:0,unplaced:1});
 const missing=pendingImageReview(doc,[completed,unresolved]);
 assert.deepEqual(missing,[1]);
 assert.deepEqual(pendingImageReview(doc,[completed,completed,unresolved]),[1,2]);
 assert.deepEqual(pendingImageReview({sections:doc.sections},[]),[]);
 const state=imageReviewReport([completed,unresolved],missing);
 assert.deepEqual(state.map(x=>[x.page,x.state]),[[1,'image-ocr-not-run'],[4,'image-ocr-review']]);
 assert.match(imageReviewNotice(state),/尚未辨識：第 1 頁.*未放回圖上.*第 4 頁/u);
});

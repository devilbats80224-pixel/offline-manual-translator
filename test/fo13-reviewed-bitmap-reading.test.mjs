import test from 'node:test';
import assert from 'node:assert/strict';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import {readReceipt} from '../src/workspace.mjs';
import {readRetainedSearchablePage} from '../src/retained-searchable-archive.mjs';
import frames from '../src/public-draft-first-preview.mjs';
import {completedVisualFrameReadingStamp,validateInstalledWordmarkCaptionReview,validateCompletedVisualFrameRecord,readEarlyBundledDraft} from '../src/reviewed-results-pack.mjs';
test('Fo13 exact original bitmap review separates translated diagram, preserved manufacturer marks and explicitly unreadable original fragments',()=>{
 const p=packs.find(x=>x.id==='foamtec-13');assert.equal(p.rawSHA,'fb13fa4bc3db01823fa9c11b8425efb7b217bf77f2fb5c4f4c368acbede93899');assert.equal(p.figureReadingReview.paintAuthority,false);assert.equal(p.figureReadingReview.approved,false);
 assert.deepEqual(p.figureReadingReview.pages.map(r=>r.items.length),[3,6,5,5,7,5]);assert.equal(p.figureReadingReview.pages[1].items.find(x=>x.operatorIndex===1106).disposition,'diagram-six-localized-labels-and-literal-rps');
 const rows=readReceipt(p.images);
 assert.deepEqual(rows.map(r=>r.imageReview.graphicSourceUnknown),[0,0,0,0,0,0]);assert.deepEqual(rows.map(r=>r.imageReview.uncertain),[0,2,1,0,0,0]);
 for(const r of rows)assert.ok(completedVisualFrameReadingStamp(r,{image:true}));
 assert.deepEqual(rows[1].publicImageOcrObservations,[0,2]);assert.deepEqual(rows[2].publicImageOcrObservations,[0]);assert.equal(rows[1].result[2],rows[1].lines[2]);assert.deepEqual(rows[0].lines,['Foamtec International','Wilshire Contamination Control Division','cleaning critical surfaces']);assert.deepEqual(rows[0].result,['豐美國際','Wilshire 污染管制部','清潔關鍵表面']);
 const bad=structuredClone(rows[1]);bad.imageReview.uncertain++;assert.equal(completedVisualFrameReadingStamp(bad,{image:true}),null);const unknown=structuredClone(rows[3]);unknown.imageReview.graphicSourceUnknown=1;assert.equal(completedVisualFrameReadingStamp(unknown,{image:true}),null);
 assert.equal(p.distribution,'draft');assert.equal(p.automaticStore,false);assert.equal(p.paintAuthority,false);assert.equal(p.body[0].unresolved.filter(Boolean).length,0);
});

test('ordinary source reading classification matches all exact current raster geometry, never native authority or arbitrary unknown clear',async()=>{
 const {readBundledFigureReadingDisposition}=await import('../src/reviewed-results-pack.mjs'),p=packs.find(x=>x.id==='foamtec-13'),n=2,entries=p.figureReadingReview.pages[1].items,inventory={unboundRaster:false,rasterCount:entries.length,needsQuickScan:true};
 const doc={fileDigest:p.rawSHA,rasterAt:()=>entries.map(x=>x.box),graphicInventoryAt:()=>inventory};
 const hit=readBundledFigureReadingDisposition(doc,n,{bytes:p.rawBytes});assert.ok(hit);assert.equal(hit.sourceOnly,true);assert.equal(hit.paintAuthority,false);assert.equal(hit.saveAuthority,false);assert.equal(hit.ambiguousOriginal,2);
 assert.equal(readBundledFigureReadingDisposition(doc,n,{bytes:p.rawBytes+1}),null);assert.equal(readBundledFigureReadingDisposition({...doc,fileDigest:'1'.repeat(64)},n,{bytes:p.rawBytes}),null);assert.equal(readBundledFigureReadingDisposition(doc,n,{bytes:p.rawBytes,inventory:{...inventory,unboundRaster:true}}),null);
 const moved={...doc,rasterAt:()=>entries.map((x,i)=>x.box.map((v,k)=>i===0&&k===0?v+1:v))};assert.equal(readBundledFigureReadingDisposition(moved,n,{bytes:p.rawBytes}),null);
});

test('Fo13 source-backed local logo amendment preserves older body and source evidence, never a prior-package generated claim',()=>{
 const p=packs.find(x=>x.id==='foamtec-13'),r=p.sourceWordmarkCaptionReview,f=frames.find(x=>x.edition===p.rawSHA&&x.page===1&&x.schema==='public-draft-page-frame-v1');
 assert.ok(validateInstalledWordmarkCaptionReview(p));assert.ok(validateCompletedVisualFrameRecord(f,p));const q=readRetainedSearchablePage(p,1);assert.ok(q?.record?.existingGraphicReview);assert.equal(f.retainedSearchableProofSHA,q.proofSHA);assert.deepEqual(f.rows,q.rows);assert.equal(f.rows.length,23);
 assert.equal(r.sourceRenders,0);assert.equal(r.outsidePixels,0);assert.equal(r.originalLogoChangedPixels,0);assert.equal(f.afterSHA,q.record.afterSHA);assert.equal(f.packageSHA,q.basePackageSHA);assert.notEqual(f.afterSHA,r.afterSHA);assert.deepEqual(r.oldImageReceipt.result,['Foamtec','International','cleaning critical surfaces']);
 assert.equal(validateCompletedVisualFrameRecord({...f,afterSHA:r.priorAfterSHA,afterCaptureSHA:r.priorAfterSHA},p),null);
 for(const mutate of [x=>x.images[0].result[0]='其他',x=>x.sourceWordmarkCaptionReview.sourceAsset.maskSHA='0'.repeat(64),x=>x.sourceWordmarkCaptionReview.paintAuthority=true,x=>x.sourceWordmarkCaptionReview.outsidePixels=1]){
  const copy=structuredClone(p);mutate(copy);assert.equal(validateInstalledWordmarkCaptionReview(copy),false);
 }
 const early=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe});assert.deepEqual(early.completedFramePages,[1,2,3,4,5,6]);assert.deepEqual(early.images[0].result,p.images[0].result);
});
import {validateExistingCompleteAdjacentGraphic} from '../src/reviewed-adjacent-graphic-label.mjs';
import sourceRecords from '../src/current-photo-source-reading-a1-third.json' with{type:'json'};
import graphicCatalog from '../src/public-embedded-image-draft-catalog.json' with{type:'json'};
test('Fo13 subsequent real complete preview preserves all original photos and exactly the existing approved logo labels without editing any pixels',()=>{
 const p=packs.find(x=>x.id==='foamtec-13'),q=readRetainedSearchablePage(p,1).record,source=sourceRecords.entries.find(x=>x.edition===p.rawSHA&&x.page===1),cat=graphicCatalog.pages.find(x=>x.edition===p.rawSHA&&x.page===1),args={q,source,cat,pack:p};
 assert.equal(validateExistingCompleteAdjacentGraphic(args),true);assert.equal(q.localCorrection,undefined);assert.equal(q.afterSHA,'f9b8d5268f0c74c488953feeca76ef6f34a0f041150e1a34e468574a30c205dc');assert.ok(q.existingGraphicReview.preservedOwners.every(x=>x.sourcePhotoRGBASHA===x.afterPhotoRGBASHA));assert.ok(q.graphics.every(x=>x.priorCropSHA===x.afterCropSHA));
 for(const mutate of [r=>r.graphics[0].source='invented label',r=>r.graphics[0].ownerXref=655,r=>r.graphics[0].boxes=[[0,0,1,1]],r=>r.existingGraphicReview.preservedOwners[0].afterPhotoRGBASHA='0'.repeat(64)]){
 const foreign=structuredClone(q);mutate(foreign);assert.equal(validateExistingCompleteAdjacentGraphic({...args,q:foreign}),false);}
});

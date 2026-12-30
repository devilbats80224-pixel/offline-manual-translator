import test from 'node:test';
import assert from 'node:assert/strict';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import {readReceipt} from '../src/workspace.mjs';
import frames from '../src/public-draft-first-preview.json' with {type:'json'};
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
 assert.ok(validateInstalledWordmarkCaptionReview(p));assert.ok(validateCompletedVisualFrameRecord(f,p));assert.equal(f.bodySHA,'6d5ff9d54069c31043512193051e38cd2b00f036f8ff1aee2413df46b560efcc');assert.equal(f.rows.length,23);
 assert.equal(r.sourceRenders,0);assert.equal(r.outsidePixels,0);assert.equal(r.originalLogoChangedPixels,0);assert.equal(f.afterSHA,r.afterSHA);assert.equal(f.packageSHA,r.basePackageSHA);assert.deepEqual(r.oldImageReceipt.result,['Foamtec','International','cleaning critical surfaces']);
 assert.equal(validateCompletedVisualFrameRecord({...f,afterSHA:r.priorAfterSHA,afterCaptureSHA:r.priorAfterSHA},p),null);
 for(const mutate of [x=>x.images[0].result[0]='其他',x=>x.sourceWordmarkCaptionReview.sourceAsset.maskSHA='0'.repeat(64),x=>x.sourceWordmarkCaptionReview.paintAuthority=true,x=>x.sourceWordmarkCaptionReview.outsidePixels=1]){
  const copy=structuredClone(p);mutate(copy);assert.equal(validateInstalledWordmarkCaptionReview(copy),false);
 }
 const early=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe});assert.deepEqual(early.completedFramePages,[1,2,3,4,5,6]);assert.deepEqual(early.images[0].result,p.images[0].result);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {OPS} from 'pdfjs-dist/legacy/build/pdf.mjs';
import records from '../src/current-zero-raster-vector-reading.json' with {type:'json'};
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import fixture from './current-zero-raster-vector-source-fixture.json' with {type:'json'};
import {boundedSourceSHA256 as hash} from '../src/bounded-source-sha.mjs';
import {sourceGraphicInventory,readZeroRasterVectorFingerprint} from '../src/source-graphic-inventory.mjs';
import {readReviewedZeroRasterVectorDisposition,clearReviewedZeroRasterVectorImageReview} from '../src/current-zero-raster-vector-reading.mjs';
test('21 actual decoration-only source records bind current installed native rows; no annotation, complex graphic, old OCR text or approval',()=>{
 assert.equal(records.entries.length,21);
 for(const row of records.entries){const p=packs.find(p=>p.id===row.id);assert.equal(p.rawSHA,row.edition);assert.equal(p.rawBytes,row.sourceBytes);assert.equal(hash(JSON.stringify(p.body[row.page-1].lines)),row.nativeSourceRowsSHA);assert.equal(p.images[row.page-1].imageReview.labels,0);assert.equal(row.sourceOnly,true);for(const k of ['paintAuthority','saveAuthority','semanticApproved','automaticStore'])assert.equal(row[k],false);}
 for(const [id,page] of [['foamtec-19',7],['kla-arizona-p15',3],['rit-asml',2],['asml-cornell-stepper-training',13],['amat-wxp-wxz-correct',7]])assert.equal(records.entries.some(q=>q.id===id&&q.page===page),false);
});
test('exact MIT actual source-only path clears historical empty source scope, never altered or observed OCR',()=>{
 const p=packs.find(p=>p.id==='mit-lam-rainbow'),row=records.entries.find(q=>q.id===p.id&&q.page===2),section=structuredClone(p.nativeSkeleton[1]),old=structuredClone(p.images[1]);
 const create=(paths=fixture.paths,items=fixture.items,raster=[],ann=0)=>sourceGraphicInventory({fnArray:paths.map(()=>OPS.constructPath),argsArray:paths.map(q=>[q.paint,q.coords.map(x=>Float32Array.from(x)),Float32Array.from(q.bounds)])},OPS,raster,[],ann,{items,viewBox:fixture.viewBox,rotation:fixture.rotation});
 const inventory=create(),stamp=readZeroRasterVectorFingerprint(inventory);assert.equal(stamp.pathSHA,row.pathSHA);assert.equal(stamp.rawSourceSHA,row.rawSourceSHA);
 // Use the exact actual source inventory fixture and current known native rows,
 // not a fabricated source fingerprint or recognized text count.
 let currentInventory=inventory;const doc={fileDigest:p.rawSHA,sections:[{},section],graphicInventoryAt:n=>n===2?currentInventory:null};
 const proof=readReviewedZeroRasterVectorDisposition(doc,2,{bytes:p.rawBytes});assert.ok(proof?.current());assert.equal(proof.reviewedCount,0);
 const cleared=clearReviewedZeroRasterVectorImageReview(old,proof);assert.deepEqual(cleared.lines,['本頁無可確認的圖中文字。']);assert.equal(cleared.imageReview.uncertain,0);assert.equal(cleared.imageReview.graphicSourceUnknown,0);
 for(const mutate of [s=>s.imageReview.labels=1,s=>s.unresolved[0]=true,s=>s.publicImageOcrObservations=[{text:'x'}],s=>s.lines[1]='unknown actual text',s=>s.result[0]='actual reading must remain',s=>s.label='PDF 第 1 頁 · 圖片辨識待校（0 段）',s=>s.labelBoxes=[{i:0,box:[0,0,1,1]}]]){const wrong=structuredClone(old);mutate(wrong);assert.equal(clearReviewedZeroRasterVectorImageReview(wrong,proof),null);}
 assert.equal(clearReviewedZeroRasterVectorImageReview(old,{...proof}),null);assert.equal(readReviewedZeroRasterVectorDisposition(doc,2,{bytes:p.rawBytes+1}),null);
 const changed=structuredClone(fixture.paths);changed[0].bounds[0]++;currentInventory=create(changed);assert.equal(readReviewedZeroRasterVectorDisposition(doc,2,{bytes:p.rawBytes}),null);assert.equal(proof.current(),false);
 currentInventory=create(fixture.paths,fixture.items,[],1);assert.equal(readReviewedZeroRasterVectorDisposition(doc,2,{bytes:p.rawBytes}),null);
 currentInventory={...inventory};assert.equal(readReviewedZeroRasterVectorDisposition(doc,2,{bytes:p.rawBytes}),null);
 currentInventory=inventory;section.units[0].orig+='改';assert.equal(readReviewedZeroRasterVectorDisposition(doc,2,{bytes:p.rawBytes}),null);
});
test('ordinary actual restore route consumes the exact current zero-raster source review before any other image work',async()=>{
 const {readFileSync}=await import('node:fs'),{clearNativeDecorationOnlyImageReview,noConfirmedImageText}=await import('../src/image-review.mjs');
 const p=packs.find(p=>p.id==='mit-lam-rainbow'),section=structuredClone(p.nativeSkeleton[1]),old=structuredClone(p.images[1]);
 const inventory=sourceGraphicInventory({fnArray:fixture.paths.map(()=>OPS.constructPath),argsArray:fixture.paths.map(q=>[q.paint,q.coords.map(x=>Float32Array.from(x)),Float32Array.from(q.bounds)])},OPS,[],[],0,{items:fixture.items,viewBox:fixture.viewBox,rotation:fixture.rotation});
 const doc={fileDigest:p.rawSHA,sections:[{},section],graphicInventoryAt:n=>n===2?inventory:null},job={doc,file:{size:p.rawBytes}};
 const app=readFileSync(new URL('../src/app.mjs',import.meta.url),'utf8'),from=app.indexOf('async function revalidatePublicImageSaved('),to=app.indexOf('async function scanImageRange(',from);
 const bindings={clearNativeDecorationOnlyImageReview,noConfirmedImageText,readReviewedZeroRasterVectorDisposition,clearReviewedZeroRasterVectorImageReview,readRetrospectiveReviewedPhotoDisposition:()=>null,bulkClaimAt:()=>[],isPublicTechnicalImagePage:()=>false,graphicSourceUnknownAt:()=>0};
 const actual=new Function(...Object.keys(bindings),app.slice(from,to)+'return revalidatePublicImageSaved;')(...Object.values(bindings));
 const after=await actual(job,2,old,new Map());assert.equal(after.imageReview.graphicSourceUnknown,0);assert.equal(after.imageReview.uncertain,0);assert.deepEqual(after.lines,[noConfirmedImageText]);assert.notEqual(after,old);
 const changed=structuredClone(old);changed.imageReview.labels=1;assert.equal(await actual(job,2,changed,new Map()),changed);
});

import test from 'node:test';import assert from 'node:assert/strict';import {createHash} from 'node:crypto';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import evidence from '../src/foamtec-15-original-native-graphic-evidence.json' with {type:'json'};
import catalog from '../src/public-embedded-image-draft-catalog.json' with {type:'json'};
import manifest from '../src/public-manual-source-manifest.json' with {type:'json'};
import {validateInstalledVisualSourceReview} from '../src/reviewed-results-pack.mjs';
import {readBundledEmbeddedImageDraftPage} from '../src/public-embedded-image-draft-reading.mjs';
const H=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
test('Fo15 exact zero-raster native dividers retire nine contaminated OCR rows without native authority or changed body',()=>{
 const p=packs.find(x=>x.id==='foamtec-15'),r=p.sourceVisualReviewAmendment;assert.ok(validateInstalledVisualSourceReview(p));assert.equal(r.sourceEvidenceSHA,H(evidence));
 assert.deepEqual(evidence.map(x=>x.paths.length),[39,39,65]);
 assert.ok(evidence.every(x=>x.objects.length===0&&x.paths.every(q=>q.type==='f'&&q.segments.length===1&&q.segments[0]==='re'&&q.extent[3]-q.extent[1]<2)));
 assert.deepEqual(p.images.slice(0,3).map(x=>x.imageReview.nativeDuplicate),[5,3,1]);assert.ok(p.images.slice(0,3).every(x=>x.imageReview.labels===0&&x.imageReview.graphicSourceUnknown===0));
 assert.ok(r.pages.every((q,i)=>q.oldImageReceiptSHA===H(q.oldImageReceipt)&&evidence[i].nativeSourceSHA===H(p.body[i].lines)));
 assert.deepEqual(r.pages.map(q=>q.rows.filter(x=>x.state==='native-reference-ocr-retired').map(x=>x.native[0].ordinal)),[[4,13,14,15,16],[5,10,2],[1]]);
 assert.equal(r.paintAuthority,false);assert.equal(r.saveAuthority,false);
 for(const mutate of [p=>p.sourceVisualReviewAmendment.pages[0].rows[0].native[0].sourceSHA='0'.repeat(64),p=>p.body[1].lines[10]='change the amount',p=>p.images[2].imageReview.graphicSourceUnknown=1]){
  const q=structuredClone(p);mutate(q);assert.equal(validateInstalledVisualSourceReview(q),false);
 }
});
test('Fo12 actual two-pixel original swatch is not unexamined graphic text; all other previous uncertainty remains',()=>{
 const p=catalog.pages.find(x=>x.id==='foamtec-12'&&x.page===1),m=manifest.rows.find(x=>x.sha256===p.edition),o=p.sourceOwners.find(x=>x.operatorIndex===694);
 assert.equal(p.unmatched,0);assert.equal(p.nonTextConfirmed,1);assert.equal(p.observedCount,5);assert.equal(p.unknown,2);assert.equal(p.negativeObserved,3);assert.equal(p.sourceOwners.length,6);
 assert.equal(o.state,'exact-nontext-source-swatch');assert.deepEqual(o.sourceNonTextDisposition.rgb,[249,251,253,255,255,255]);
 assert.equal(createHash('sha256').update(Uint8Array.of(249,251,253,255,255,255,255,255)).digest('hex'),o.sourceNonTextDisposition.rgbaSHA);
 assert.equal(catalog.assets.find(a=>a.key===o.key).rows.length,0);
 const sections=Array.from({length:m.pages},(_,i)=>({p:i+1,view:{rotation:p.rotation}})),raster=p.sourceOwners.map(x=>x.box),doc={fileDigest:p.edition,sections,rasterAt:()=>raster};
 const q=readBundledEmbeddedImageDraftPage({doc,page:1,bytes:m.bytes,current:()=>true});
 assert.ok(q?.current());assert.equal(q.unmatched,0);assert.equal(q.section.imageReview.graphicSourceUnknown,1);assert.equal(q.section.imageReview.untranslated,3);assert.equal(q.section.imageReview.uncertain,3);
 assert.equal(readBundledEmbeddedImageDraftPage({doc:{...doc,rasterAt:()=>raster.slice(0,-1)},page:1,bytes:m.bytes,current:()=>true}),null);
 assert.equal(readBundledEmbeddedImageDraftPage({doc,page:1,bytes:m.bytes+1,current:()=>true}),null);assert.equal(q.paintAuthority,false);
});

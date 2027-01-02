import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import * as photo from '../src/retrospective-photo-reading.mjs';
import data from '../src/current-photo-native-contamination-corrections.json' with {type:'json'};
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
const sha=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
function source(r){
 const inventory={...r.inventory},raster=r.objects.map(o=>o.box.slice()),named=r.objects.map(o=>({operatorIndex:o.operatorIndex,width:o.width,height:o.height,anchor:o.box.slice()}));
 return {doc:{fileDigest:r.edition,graphicInventoryAt:()=>inventory,rasterAt:()=>raster,namedRasterOwnersAt:()=>named},inventory,raster,named};
}
test('all exact current photo source inventories and old whole-page OCR are reconciled without native body change or authority',()=>{
 assert.equal(typeof photo.reconcileReviewedNativeContamination,'function');
 assert.ok(data.entries.length>=4);
 let retired=0;
 for(const a of data.entries){
  const r=a.sourceRecord,p=packs.find(p=>p.id===r.id),old=p.images[r.page-1],body=p.body[r.page-1],original=JSON.stringify(old),originalBody=JSON.stringify(body),{doc}=source(r);
  assert.equal(sha(old),a.oldImageSHA);
  assert.equal(sha(body.lines),a.nativeSourceContextSHA);
  const proof=photo.readRetrospectiveReviewedPhotoDisposition(doc,r.page,{bytes:r.sourceBytes});
  assert.ok(proof?.current(),r.id+':'+r.page);
  for(const k of ['semanticApproved','automaticStore','paintAuthority','saveAuthority'])assert.equal(proof[k],false);
  const result=photo.reconcileReviewedNativeContamination(old,proof);
  assert.equal(result?.imageReview.graphicSourceUnknown,0,r.id+':'+r.page);assert.equal(result.imageReview.labels,0);assert.deepEqual(result.unresolved,[false]);assert.equal(result.publicImageOcrObservations,undefined);
  assert.equal(JSON.stringify(old),original);assert.equal(JSON.stringify(body),originalBody);
  retired+=a.oldImageRowDisposition.length;
 }
 assert.equal(retired,data.entries.reduce((n,e)=>n+e.oldImageRowDisposition.length,0));
});
test('changed source, captured text, unresolved markers, placement, unknown owner and fabricated proof remain held',()=>{
 for(const a of data.entries){
  const r=a.sourceRecord,old=a.oldSection,{doc,named}=source(r),proof=photo.readRetrospectiveReviewedPhotoDisposition(doc,r.page,{bytes:r.sourceBytes});
  assert.ok(proof);
  for(const mutate of [s=>s.lines[0]+=' x',s=>s.result[0]+=' x',s=>s.unresolved[0]=!s.unresolved[0],s=>s.labelBoxes=[{box:[0,0,1,1]}],s=>s.imageReview.labels++,s=>s.imageReview.uncertain++,s=>s.publicImageOcrObservations=[99],s=>s.publicImageSourceReadings=[{}],s=>s.imageAnchor={}]){
   const x=structuredClone(old);mutate(x);assert.equal(photo.reconcileReviewedNativeContamination(x,proof),null);
  }
  assert.equal(photo.reconcileReviewedNativeContamination(old,{...proof}),null);
  assert.equal(photo.readRetrospectiveReviewedPhotoDisposition(doc,r.page,{bytes:r.sourceBytes+1}),null);
  named[0].anchor[0]++;assert.equal(photo.reconcileReviewedNativeContamination(old,proof),null);
 }
});
test('real restore integration calls source reconciliation first, no OCR or bulk work',async()=>{
 const app=readFileSync(new URL('../src/app.mjs',import.meta.url),'utf8'),from=app.indexOf('async function revalidatePublicImageSaved('),to=app.indexOf('async function scanImageRange(',from);
 const bindings={clearNativeDecorationOnlyImageReview:()=>null,readReviewedZeroRasterVectorDisposition:()=>null,readRetrospectiveReviewedPhotoDisposition:photo.readRetrospectiveReviewedPhotoDisposition,correctReviewedCameraLiteralReading:photo.correctReviewedCameraLiteralReading,reconcileReviewedNativeContamination:photo.reconcileReviewedNativeContamination,bulkClaimAt:()=>assert.fail('unexpected old OCR/bulk work'),isPublicTechnicalImagePage:()=>false};
 const actual=new Function(...Object.keys(bindings),app.slice(from,to)+'return revalidatePublicImageSaved;')(...Object.values(bindings));
 for(const a of data.entries){const r=a.sourceRecord,{doc}=source(r),s=await actual({doc,file:{size:r.sourceBytes}},r.page,a.oldSection,new Map());assert.equal(s?.imageReview.labels,0);assert.equal(s.imageReview.graphicSourceUnknown,0);}
});

test('Fo31 page 2 retires the six exact duplicate and damaged native OCR readings only after two source photographs are identified',()=>{
 const record=data.entries.find(a=>a.sourceRecord.id==='foamtec-31'&&a.sourceRecord.page===2);assert.ok(record);
 assert.equal(record.sourceRecord.objects.length,2);assert.equal(record.oldImageRowDisposition.length,6);
 const {doc}=source(record.sourceRecord),proof=photo.readRetrospectiveReviewedPhotoDisposition(doc,2,{bytes:record.sourceRecord.sourceBytes});
 assert.ok(proof?.current());assert.equal(photo.reconcileReviewedNativeContamination(record.oldSection,proof)?.imageReview.labels,0);
 const changed=structuredClone(record.oldSection);changed.lines[0]='independent new photo text';assert.equal(photo.reconcileReviewedNativeContamination(changed,proof),null);
});

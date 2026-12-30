import test from 'node:test';
import assert from 'node:assert/strict';
import photo from '../src/current-photo-source-reading-sole.json' with {type:'json'};
import corrections from '../src/current-camera-source-corrections.json' with {type:'json'};
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import {readRetrospectiveReviewedPhotoDisposition,correctReviewedCameraLiteralReading,hasCurrentReviewedCameraLiteralReading} from '../src/retrospective-photo-reading.mjs';
import {createHash} from 'node:crypto';
const sha=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
const source=(r)=>{const inventory={...r.inventory},raster=r.objects.map(o=>o.box.slice()),named=r.objects.filter(o=>!o.orthogonalMatrix).map(o=>({operatorIndex:o.operatorIndex,width:o.width,height:o.height,anchor:o.box.slice()})),rotated=r.objects.filter(o=>o.orthogonalMatrix).map(o=>({operatorIndex:o.operatorIndex,width:o.width,height:o.height,matrix:o.orthogonalMatrix.slice()}));const doc={fileDigest:r.edition,graphicInventoryAt:()=>inventory,rasterAt:()=>raster,namedRasterOwnersAt:()=>named,orthogonalRasterOwnersAt:()=>rotated};return {doc,inventory,raster,named,rotated};};
test('exact six current source photo dispositions including right-angle-only owner, source/geometry change holds',()=>{
 assert.equal(photo.entries.length,6);
 for(const r of photo.entries){const p=packs.find(p=>p.id===r.id);assert.equal(p.rawSHA,r.edition);assert.equal(p.rawBytes,r.sourceBytes);const {doc,raster,rotated}=source(r);const proof=readRetrospectiveReviewedPhotoDisposition(doc,r.page,{bytes:r.sourceBytes});assert.ok(proof?.current(),r.id+':'+r.page);assert.equal(proof.ambiguousOriginal,0);for(const k of ['semanticApproved','automaticStore','paintAuthority','saveAuthority'])assert.equal(proof[k],false);
 assert.equal(readRetrospectiveReviewedPhotoDisposition(doc,r.page,{bytes:r.sourceBytes+1}),null);
 if(rotated.length){rotated[0].matrix[0]=.5;assert.equal(readRetrospectiveReviewedPhotoDisposition(doc,r.page,{bytes:r.sourceBytes}),null);assert.equal(proof.current(),false);rotated[0].matrix[0]=0;assert.equal(proof.current(),false);const q=source(r);q.rotated[0].matrix[1]*=-1;assert.equal(readRetrospectiveReviewedPhotoDisposition(q.doc,r.page,{bytes:r.sourceBytes}),null);}
 raster[0][0]++;assert.equal(readRetrospectiveReviewedPhotoDisposition(doc,r.page,{bytes:r.sourceBytes}),null);
 }
});
test('nine exact old OCR stamp groups corrected to true source; duplicate, source-cropped hour and time-only source retained, not fabricated',()=>{
 assert.equal(corrections.entries.length,11);
 const original=corrections.entries.filter(e=>!(e.sourceRecord.id==='foamtec-07'&&e.sourceRecord.page===15)&&!(e.sourceRecord.id==='foamtec-29'&&e.sourceRecord.page===8));assert.equal(original.length,9);
 for(const a of original){const r=a.sourceRecord,p=packs.find(p=>p.id===r.id),old=p.images[r.page-1];assert.equal(sha(old),a.oldImageSHA);const {doc,named}=source(r);const proof=readRetrospectiveReviewedPhotoDisposition(doc,r.page,{bytes:r.sourceBytes});assert.ok(proof?.current(),r.id+':'+r.page);const out=correctReviewedCameraLiteralReading(old,proof);assert.ok(out);assert.deepEqual(out.lines,a.currentExactSourceLiterals);assert.deepEqual(out.result,a.currentExactTargetLiterals);assert.equal(out.imageReview.graphicSourceUnknown,0);assert.equal(out.imageReview.labels,out.lines.length);assert.deepEqual(old.lines,a.oldLines);assert.deepEqual(old.result,a.oldResult);if(r.id==='foamtec-24'&&r.page===2)assert.deepEqual(out.lines,['21.08.2007 13:53','21.08.2007 13:54','21.08.2007 13:54']);if(r.id==='foamtec-24'&&r.page===4)assert.deepEqual(out.lines,['21.08.2007 14','21.08.2007 14:10']);if(r.id==='foamtec-07'&&r.page===7)assert.deepEqual(out.lines,['2007/05/28 16:29','2007/05/28 16:29','2007/05/28 16:30','2007/05/28 16:31']);if(r.id==='foamtec-32'&&r.page===3)assert.deepEqual(out.lines,['9:38','9:47']);if(r.id==='foamtec-07'&&r.page===9)assert.deepEqual(out.lines,['2007/05/28 16:42','2007/05/28 16:43']);if(r.id==='foamtec-24'&&r.page===3)assert.deepEqual(out.lines,['21.08.2007 13:58','21.08.2007 14:00','21.08.2007 13:59']);if(r.id==='foamtec-32'&&r.page===2)assert.deepEqual(out.lines,['9:35']);if(r.id==='foamtec-32'&&r.page===4)assert.deepEqual(out.lines,['10:22','10:22','10:23','10:06']);
 for(const mutate of [s=>s.lines[0]+='x',s=>s.result[0]+='x',s=>s.unresolved[0]=true,s=>s.labelBoxes=[{box:[0,0,1,1]}],s=>s.imageReview.labels++,s=>s.imageReview.uncertain=1]){const x=structuredClone(old);mutate(x);assert.equal(correctReviewedCameraLiteralReading(x,proof),null);}
 assert.equal(correctReviewedCameraLiteralReading(old,{...proof}),null);named[0].anchor[0]++;assert.equal(correctReviewedCameraLiteralReading(old,proof),null);
 }
});
test('actual ordinary source restore calls private exact camera correction before general OCR/figure route',async()=>{
 const {readFileSync}=await import('node:fs');const app=readFileSync(new URL('../src/app.mjs',import.meta.url),'utf8'),from=app.indexOf('async function revalidatePublicImageSaved('),to=app.indexOf('async function scanImageRange(',from);
 const bindings={clearNativeDecorationOnlyImageReview:()=>null,readReviewedZeroRasterVectorDisposition:()=>null,readRetrospectiveReviewedPhotoDisposition,correctReviewedCameraLiteralReading,bulkClaimAt:()=>assert.fail('must reuse actual exact current source'),isPublicTechnicalImagePage:()=>false};
 const actual=new Function(...Object.keys(bindings),app.slice(from,to)+'return revalidatePublicImageSaved;')(...Object.values(bindings));
 for(const a of corrections.entries){const r=a.sourceRecord,p=packs.find(p=>p.id===r.id),old=p.images[r.page-1],{doc}=source(r);const out=await actual({doc,file:{size:r.sourceBytes}},r.page,old,new Map());assert.deepEqual(out.lines,a.currentExactSourceLiterals);assert.equal(out.imageReview.graphicSourceUnknown,0);}
});

test('actual Fo07 page15 and Fo29 page8 incomplete original camera metadata retain only observed fragments and source-owned literal custody',async()=>{
 const {ordinaryVisualPageEvidence}=await import('../src/ordinary-visual-completion.mjs');
 const wanted=[['foamtec-07',15,['…/05/28 17:…','… 17:2…','2007/05/28 17:30','…/05/28 17:30','2007/05/28 17:30']],['foamtec-29',8,['FEB 28 2007','FEB']]];
 for(const [id,page,observed] of wanted){
  const a=corrections.entries.find(e=>e.sourceRecord.id===id&&e.sourceRecord.page===page),r=a.sourceRecord,p=packs.find(p=>p.id===id),old=p.images[page-1];assert.equal(sha(old),a.oldImageSHA);
  const {doc,named}=source(r),proof=readRetrospectiveReviewedPhotoDisposition(doc,page,{bytes:r.sourceBytes}),out=correctReviewedCameraLiteralReading(old,proof);assert.ok(proof?.current()&&out);assert.deepEqual(out.lines,observed);assert.deepEqual(out.result,observed);assert.equal(out.imageReview.graphicSourceUnknown,0);assert.equal(out.imageReview.labels,observed.length);assert.deepEqual(old.lines,a.oldLines);
  for(const k of ['semanticApproved','automaticStore','paintAuthority','saveAuthority'])assert.equal(proof[k],false);
  const role={edition:r.edition,page,index:0,source:observed[0],target:observed[0]};
  assert.ok(hasCurrentReviewedCameraLiteralReading(out,role));assert.equal(hasCurrentReviewedCameraLiteralReading(structuredClone(out),role),false);assert.equal(hasCurrentReviewedCameraLiteralReading(out,{...role,page:page+1}),false);assert.equal(hasCurrentReviewedCameraLiteralReading(out,{...role,edition:'0'.repeat(64)}),false);
  const refreshed=correctReviewedCameraLiteralReading(out,proof);assert.ok(hasCurrentReviewedCameraLiteralReading(refreshed,role));
  // Check this source-only reading component, not a rendered page claim:
  // the genuine original metadata section avoids an English reading hold;
  // a caller-created equivalent English section is still held.
  if(id==='foamtec-29'){
   const frame={sourceSHA:r.edition,page,rows:[],layout:[],overflow:[],partial:false,current:()=>true},body={lines:[],result:[],unresolved:[]};
   assert.deepEqual(ordinaryVisualPageEvidence(page,frame,body,out,0).imageReadingHeld,[]);
   assert.deepEqual(ordinaryVisualPageEvidence(page,frame,body,structuredClone(out),0).imageReadingHeld,[0,1]);
  }
  out.result[0]+='x';assert.equal(hasCurrentReviewedCameraLiteralReading(out,role),false);out.result[0]=observed[0];assert.equal(hasCurrentReviewedCameraLiteralReading(out,role),false);
  named[0].anchor[0]+=1;assert.equal(proof.current(),false);assert.equal(hasCurrentReviewedCameraLiteralReading(refreshed,role),false);assert.equal(correctReviewedCameraLiteralReading(old,proof),null);
 }
});

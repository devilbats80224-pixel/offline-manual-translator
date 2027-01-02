import test from 'node:test';import assert from 'node:assert/strict';import{createHash}from'node:crypto';import{createCanvas,loadImage}from'@napi-rs/canvas';
import packs from '../src/public-draft-result-pack.json' with{type:'json'};
import frameRecords from '../src/public-draft-first-preview.mjs';
import sources from '../src/current-photo-source-reading-a1-third.json' with{type:'json'};
import{readRecoveredReviewedPreviewPage}from'../src/recovered-reviewed-preview.mjs';
import{readEarlyBundledDraft,readBundledCompletedVisualFrame}from'../src/reviewed-results-pack.mjs';
import{validateCurrentSourceUILocalization}from'../src/reviewed-adjacent-graphic-label.mjs';
import{printedNumericInvariant}from'../src/printed-literal-policy.mjs';import{conditionScreen}from'../src/whole-source-operational-screen.mjs';
const H=x=>createHash('sha256').update(x).digest('hex'),p=packs.find(x=>x.id==='uic-kla-p7'),cases=[[1,27,4],[2,46,2],[3,97,2],[4,1,5],[5,22,3]];
test('UIC exact current mixed source UI and preserved photos read back without native paint or Save authority',()=>{
 for(const [page,count,changes]of cases){
  const q=readRecoveredReviewedPreviewPage(p,page);assert.ok(q,'current exact UIC '+page);
  const r=q.record,pr=r.localCorrection.proof,g=r.localGraphicReview,s=sources.entries.find(x=>x.edition===p.rawSHA&&x.page===page),photos=g.screenOwners.map(x=>x.sourceFrameBox),regions=pr.changes.map(x=>x.region);
  assert.equal(r.graphics.length,count);assert.equal(pr.changes.length,changes);assert.equal(pr.pixelsOutsideOwnersChanged,0);assert.equal(r.sourceOnly,true);assert.equal(r.automaticStore,false);assert.equal(r.paintAuthority,false);assert.equal(r.saveAuthority,false);assert.equal(validateCurrentSourceUILocalization({q:r,source:s,pack:p,photos,regions}),true);
  for(const [i,a]of q.body.lines.entries())assert.ok(printedNumericInvariant(a,q.body.result[i]).exact&&conditionScreen(a,q.body.result[i]));
  for(const n of r.graphics)assert.ok(printedNumericInvariant(n.source,n.target).exact);
  const preserved=g.screenOwners.filter(x=>x.regionPixelCount===0);assert.ok(preserved.some(x=>x.ownerXref===9));
  for(const o of preserved){assert.equal(o.sourceFrameRGBA,o.afterFrameRGBA);assert.equal(o.sourceNontextRGBA,o.sourceFrameRGBA);}
  for(const mutate of [x=>x.graphics[0].ownerXref=9,x=>x.localGraphicReview.screenOwners[0].afterFrameRGBA='0'.repeat(64),x=>x.graphics[0].sourceAssetBox=[0,0,9999,9999]]){const bad=structuredClone(r);mutate(bad);assert.equal(validateCurrentSourceUILocalization({q:bad,source:s,pack:p,photos,regions}),false);}
  if(page===4)assert.deepEqual(preserved.map(x=>x.ownerXref),[9,44,45,47]);
  if(page===5)assert.deepEqual(preserved.map(x=>x.ownerXref),[9,56,58]);
 }
 assert.equal(readRecoveredReviewedPreviewPage(p,6).record.graphics.length,4,'previous completed sixth page unchanged');
});
test('UIC historical and installed source frames retain original control/nontext evidence; retired frames cannot mount',async()=>{
 for(const [page,count]of cases){
  const q=readRecoveredReviewedPreviewPage(p,page),prior=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe}),f=await readBundledCompletedVisualFrame(prior,page,{current:()=>true});
  let actual=f;
  if(page<=4){assert.equal(f,null);assert.ok(!prior.completedFramePages.includes(page));const old=frameRecords.find(r=>r.edition===p.rawSHA&&r.page===page&&r.beforeSHA===q.record.beforeSHA&&r.afterSHA===q.record.afterSHA);assert.ok(old);assert.equal(old.paintAuthority,false);assert.equal(old.saveAuthority,false);actual={before:Buffer.from(old.before,'base64'),after:Buffer.from(old.after,'base64')};assert.equal(H(actual.before),q.record.beforeSHA);assert.equal(H(actual.after),q.record.afterSHA);assert.equal(q.record.graphics.length,count);}
  else{assert.ok(f?.current(),'current installed UIC frame '+page);assert.equal(f.saveAuthority,false);assert.equal(f.graphicRows.length,count);assert.equal(H(f.after),q.record.afterSHA);}
  const ctxs=await Promise.all([actual.before,actual.after].map(async bytes=>{const i=await loadImage(Buffer.from(bytes)),c=createCanvas(i.width,i.height),ctx=c.getContext('2d');ctx.drawImage(i,0,0);return ctx;}));
  for(const own of q.record.localGraphicReview.screenOwners){
   const [x,y,r,b]=own.sourceFrameBox,w=r-x,h=b-y,mask=new Uint8Array(w*h);
   for(const v of q.record.graphics.filter(x=>x.ownerXref===own.ownerXref)){
    const [a,c,d,e]=v.boxes[0];for(let j=c-y;j<e-y;j++)mask.fill(1,j*w+a-x,j*w+d-x);
    assert.equal(H(ctxs[0].getImageData(a,c,d-a,e-c).data),v.sourceCropSHA);assert.equal(H(ctxs[1].getImageData(a,c,d-a,e-c).data),v.afterCropSHA);
   }
   for(const [i,ctx]of ctxs.entries()){const pixels=ctx.getImageData(x,y,w,h).data,kept=Buffer.alloc(own.preservedPixelCount*4);let n=0;for(let k=0;k<mask.length;k++)if(!mask[k]){kept.set(pixels.subarray(k*4,k*4+4),n);n+=4;}assert.equal(n,kept.length);assert.equal(H(kept),i?own.afterNontextRGBA:own.sourceNontextRGBA);}
  }
 }
});

test('public-clean compact UIC source authority retains only approved owner crop geometry; no old frame needed or promoted',async()=>{
 const {readCurrentUICCompactUIReview,readCurrentUICInstitutionSource}=await import('../src/current-uic-institution-source.mjs');
 const {default:compact}=await import('../src/compact-uic-current-ui-source.json',{with:{type:'json'}});
 assert.deepEqual(compact.entries.map(x=>[x.page,x.cells.length]),cases.map(([page,count])=>[page,count]));
 for(const [page,count] of cases){
  const source=sources.entries.find(e=>e.id==='uic-kla-p7'&&e.page===page&&e.sourceReviewEvidence?.currentUILocalizationSHA),record=readCurrentUICCompactUIReview(source);assert.ok(record);assert.equal(record.graphics.length,count);
  assert.equal(record.paintAuthority,false);assert.equal(record.saveAuthority,false);assert.ok(!Object.hasOwn(record,'afterSHA')&&!Object.hasOwn(record,'beforeSHA')&&!Object.hasOwn(record,'body'));
  assert.deepEqual(record.graphics.map(r=>({source:r.source,target:r.target,ownerXref:r.ownerXref,ownerRGBA:r.ownerRGBA})),source.sourceReviewEvidence.sourceGraphicRows);
  const e=compact.entries.find(x=>x.page===page);assert.ok(e.cells.every(c=>!Object.hasOwn(c,'source')&&!Object.hasOwn(c,'target')&&!Object.hasOwn(c,'boxes')&&!Object.hasOwn(c,'afterCropSHA')));
  const modified=structuredClone(source);modified.sourceReviewEvidence.sourceGraphicRows[0].target='foreign target';assert.equal(readCurrentUICCompactUIReview(modified),null);
  if(page<=4){const q=readCurrentUICInstitutionSource(source,record);assert.ok(q);assert.equal(q.openAuthority,undefined);assert.equal(q.paintAuthority,false);assert.equal(q.saveAuthority,false);assert.equal(q.automaticStore,false);assert.equal(q.row.target,'伊利諾大學芝加哥分校（UIC） 工程學院奈米科技核心設施');assert.equal(readCurrentUICInstitutionSource(source,{...record}),null);const {readPositiveApprovedSense}=await import('../src/reviewed-accepted-page-associations.mjs');assert.notEqual(readPositiveApprovedSense(q.row.source,{edition:source.edition,page:7,kind:'image'})?.status,'approved-sense','the physical wordmark source proof must not enable an untrained standalone model option');const changed=structuredClone(source);changed.objects[0].rgbaSHA='0'.repeat(64);assert.equal(readCurrentUICInstitutionSource(changed,record),null);}
 }
});

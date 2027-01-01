import test from 'node:test';import assert from 'node:assert/strict';import {createHash} from 'node:crypto';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};import sources from '../src/current-photo-source-reading-a1-third.json' with {type:'json'};import records from '../src/recovered-reviewed-preview-data.mjs';
import {validateCurrentSourceUILocalization} from '../src/reviewed-adjacent-graphic-label.mjs';
const H=x=>createHash('sha256').update(typeof x==='string'||ArrayBuffer.isView(x)?x:JSON.stringify(x)).digest('hex');
const pack=packs.find(x=>x.id==='yale-kla-p7'),page=5,q=records.find(x=>x.edition===pack.rawSHA&&x.page===page),s=sources.entries.find(x=>x.edition===pack.rawSHA&&x.page===page),photos=q.localGraphicReview.screenOwners.map(o=>o.sourceFrameBox),regions=q.localCorrection.proof.changes.map(x=>x.region);
function reseal(q,s){const g=q.localGraphicReview;g.sourceInventorySHA=H(s.objects);g.inkReviewSHA=H({rows:q.graphics,screenOwners:g.screenOwners});s.sourceReviewEvidence.currentUILocalizationSHA=H(g);}
test('actual Yale mixed source page permits unchanged physical owners without any localized ink grant',()=>{
 assert.equal(validateCurrentSourceUILocalization({q,source:s,pack,photos,regions}),true);
 assert.equal(q.localGraphicReview.screenOwners.filter(x=>x.regionPixelCount===0).length,6);assert.equal(q.graphics.length,2);
 for(const change of [
  (q,s)=>{q.localGraphicReview.screenOwners[0].afterFrameRGBA='1'.repeat(64);},
  (q,s)=>{q.localGraphicReview.screenOwners[0].afterNontextRGBA='2'.repeat(64);},
  (q,s)=>{const v=q.localGraphicReview.screenOwners[0];v.regionPixelCount=1;v.preservedPixelCount--;},
  (q,s)=>{s.objects[0].disposition='exact-source-ui-control-graphic-localized-not-physical-photo';},
  (q,s)=>{q.localGraphicReview.screenOwners[0].assetSHA='3'.repeat(64);},
  (q,s)=>{q.graphics[0].ownerXref=s.objects[0].xref; q.graphics[0].ownerRGBA=s.objects[0].rgbaSHA;},
 ]){const bad=structuredClone(q),source=structuredClone(s);change(bad,source);reseal(bad,source);assert.equal(validateCurrentSourceUILocalization({q:bad,source,pack,photos,regions}),false);}
});
test('cold installed Yale page reopens actual two localized captions and original six raster owners without Save authority',async()=>{
 const {readEarlyBundledDraft,readBundledCompletedVisualFrame,readVerifiedInstalledVisualArchive}=await import('../src/reviewed-results-pack.mjs');
 const {createCanvas,loadImage}=await import('@napi-rs/canvas');
 const prior=readEarlyBundledDraft({sha:pack.rawSHA,bytes:pack.rawBytes,recipe:pack.recipe});assert.ok(prior.completedFramePages.includes(page));
 const body=prior.body[page-1],image=prior.images[page-1],frame=await readBundledCompletedVisualFrame(prior,page,{body,image,geometry:pack.nativeSkeleton[page-1].view,current:()=>true});assert.ok(frame?.current());assert.equal(frame.saveAuthority,false);assert.equal(frame.paintAuthority,false);assert.equal(H(frame.after),q.afterSHA);assert.equal(frame.graphicRows.length,2);
 assert.ok(readVerifiedInstalledVisualArchive(frame,{page,body,image})?.current());assert.deepEqual(image.result,['確認探針尖端高於樣品最高處','移動至樣品待量測位置。']);assert.equal(body.result[7],'Lauren McCabe & Yeongjae Shin');
 const contexts=await Promise.all([frame.before,frame.after].map(async bytes=>{const im=await loadImage(Buffer.from(bytes)),canvas=createCanvas(im.width,im.height),ctx=canvas.getContext('2d');ctx.drawImage(im,0,0);return ctx;}));
 for(const o of q.localGraphicReview.screenOwners){const [x,y,r,b]=o.sourceFrameBox,w=r-x,h=b-y,mask=new Uint8Array(w*h);for(const v of q.graphics.filter(v=>v.ownerXref===o.ownerXref)){const [a,z,c,d]=v.boxes[0];for(let j=z-y;j<d-y;j++)mask.fill(1,j*w+a-x,j*w+c-x);}
  for(const [i,ctx] of contexts.entries()){const rgba=ctx.getImageData(x,y,w,h).data;assert.equal(H(rgba),i?o.afterFrameRGBA:o.sourceFrameRGBA);const keep=Buffer.alloc((w*h-o.regionPixelCount)*4);let k=0;for(let n=0;n<mask.length;n++)if(!mask[n]){keep.set(rgba.subarray(n*4,n*4+4),k);k+=4;}assert.equal(k,keep.length);assert.equal(H(keep),i?o.afterNontextRGBA:o.sourceNontextRGBA);}
 }
 for(const v of q.graphics){const [x,y,r,b]=v.boxes[0];assert.equal(H(contexts[0].getImageData(x,y,r-x,b-y).data),v.sourceCropSHA);assert.equal(H(contexts[1].getImageData(x,y,r-x,b-y).data),v.afterCropSHA);}
});

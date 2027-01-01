import test from 'node:test';import assert from 'node:assert/strict';import {createHash} from 'node:crypto';import packs from '../src/public-draft-result-pack.json' with {type:'json'};import records from '../src/recovered-reviewed-preview-data.mjs';import sources from '../src/current-photo-source-reading-a1-third.json' with{type:'json'};import {readRecoveredReviewedPreviewPage} from '../src/recovered-reviewed-preview.mjs';import {validateCurrentSourceUILocalization} from '../src/reviewed-adjacent-graphic-label.mjs';
const H=x=>createHash('sha256').update(x).digest('hex'),J=x=>H(JSON.stringify(x)),pack=packs.find(x=>x.id==='asml-cornell-stepper-training');
const get=(page)=>records.find(x=>x.edition===pack.rawSHA&&x.page===page),getSource=(page)=>sources.entries.find(x=>x.edition===pack.rawSHA&&x.page===page);
test('actual complete stepper source pages retain alignment marks and values; only exact label owners localize',async()=>{
 const {readEarlyBundledDraft,readBundledCompletedVisualFrame,readVerifiedInstalledVisualArchive}=await import('../src/reviewed-results-pack.mjs');
 const {createCanvas,loadImage}=await import('@napi-rs/canvas');
 const draft=readEarlyBundledDraft({sha:pack.rawSHA,bytes:pack.rawBytes,recipe:pack.recipe});assert(draft);
 for(const page of [6,7,9]){
  const q=get(page),source=getSource(page);
  assert(readRecoveredReviewedPreviewPage(pack,page));assert(draft.completedFramePages.includes(page));
  const body=draft.body[page-1],image=draft.images[page-1],f=await readBundledCompletedVisualFrame(draft,page,{body,image,geometry:pack.nativeSkeleton[page-1].view,current:()=>true});
  assert(f?.current());assert(readVerifiedInstalledVisualArchive(f,{page,body,image})?.current());assert.equal(f.paintAuthority,false);assert.equal(f.saveAuthority,false);assert.equal(H(f.before),q.beforeSHA);assert.equal(H(f.after),q.afterSHA);
  const cx=await Promise.all([f.before,f.after].map(async bytes=>{const im=await loadImage(Buffer.from(bytes)),c=createCanvas(im.width,im.height),cx=c.getContext('2d');cx.drawImage(im,0,0);return cx;}));
  if(page===6){
   const o=source.sourceReviewEvidence.originalRasterPixelProof[0],b=o.box;for(const ctx of cx)assert.equal(H(ctx.getImageData(b[0],b[1],b[2]-b[0],b[3]-b[1]).data),o.sourceRGBASHA);
   assert.match(body.result[0],/製作任何光罩之前/);assert.match(body.result[2],/相距 63\.5mm/);assert.match(body.result[6],/Standard Keys/);assert.match(body.result[7],/左側.+負 X.+右側.+正 X/);assert.equal(q.image.imageReview.labels,0);
  }else{
   assert.equal(f.graphicRows.length,page===7?3:1);assert.deepEqual(q.image.lines,page===7?['3 X 3 array','Standard Keys:','Key Offset:']:['PM-mark on combi 4X reticle']);
   for(const o of q.localGraphicReview.screenOwners){const [x,y,r,b]=o.sourceFrameBox,w=r-x,h=b-y,mask=new Uint8Array(w*h);
    for(const v of q.graphics.filter(v=>v.ownerXref===o.ownerXref)){const [a,z,c,d]=v.boxes[0];for(let j=z-y;j<d-y;j++)mask.fill(1,j*w+a-x,j*w+c-x);}
    for(const [i,ctx]of cx.entries()){const rgba=ctx.getImageData(x,y,w,h).data;assert.equal(H(rgba),i?o.afterFrameRGBA:o.sourceFrameRGBA);const keep=Buffer.alloc((w*h-o.regionPixelCount)*4);let k=0;for(let n=0;n<mask.length;n++)if(!mask[n]){keep.set(rgba.subarray(n*4,n*4+4),k);k+=4;}assert.equal(k,keep.length);assert.equal(H(keep),i?o.afterNontextRGBA:o.sourceNontextRGBA);}
   }
   if(page===9){assert.match(body.result[3],/±26\.8mm.+±30\.6mm.+160nm/);assert(!image.result.some(x=>x.includes('TE0')));}
  }
 }
});
test('pure source-graphic localization has no need to invent a native body change, and refuses empty, foreign, or covered graphic evidence',()=>{
 const page=7,q=get(page),source=getSource(page),photos=q.localGraphicReview.screenOwners.map(x=>x.sourceFrameBox);assert.equal(q.localCorrection.proof.changes.length,0);assert(validateCurrentSourceUILocalization({q,source,pack,photos,regions:[]}));
 for(const mutate of [q=>{q.graphics=[];},q=>{q.graphics[0].ownerXref=999;},q=>{q.graphics[0].boxes[0][0]-=1;},q=>{q.localGraphicReview.screenOwners[0].afterFrameRGBA='f'.repeat(64);}]){const v=structuredClone(q),s=structuredClone(source);mutate(v);v.localGraphicReview.inkReviewSHA=J({rows:v.graphics,screenOwners:v.localGraphicReview.screenOwners});s.sourceReviewEvidence.currentUILocalizationSHA=J(v.localGraphicReview);s.sourceReviewEvidence.sourceGraphicRows=v.graphics.map(g=>({source:g.source,target:g.target,ownerRGBA:g.ownerRGBA,ownerXref:g.ownerXref}));assert.equal(validateCurrentSourceUILocalization({q:v,source:s,pack,photos,regions:[]}),false);}
});

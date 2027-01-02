import test from 'node:test';import assert from 'node:assert/strict';import{createHash}from'node:crypto';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};import records from '../src/recovered-reviewed-preview-data.mjs';import sources from '../src/current-photo-source-reading-a1-third.json' with {type:'json'};
import {validateCurrentDisjointNativeOwnerRegions} from '../src/reviewed-adjacent-graphic-label.mjs';import {readRecoveredReviewedPreviewPage} from '../src/recovered-reviewed-preview.mjs';
const H=x=>createHash('sha256').update(x).digest('hex'),pack=packs.find(x=>x.id==='yale-kla-p7'),page=4,q=records.find(x=>x.edition===pack.rawSHA&&x.page===page),source=sources.entries.find(x=>x.edition===pack.rawSHA&&x.page===page),photos=q.localGraphicReview.screenOwners.map(v=>v.sourceFrameBox);
test('actual Yale inline pictograms keep separate native text interiors, not a broad overlap with protected original controls',()=>{
 assert.ok(readRecoveredReviewedPreviewPage(pack,page),'exact current mixed original/Chinese page must reopen');
 const c=q.localCorrection.proof.changes.find(x=>x.ordinal===14);assert.equal(c.regions.length,3);
 assert.equal(validateCurrentDisjointNativeOwnerRegions({c,q,pack,photos}),true);
 for(const mutate of [
  x=>x.sourceBoxes[0][0]++,x=>x.regions[0]=[0,0,928,1200],x=>x.regions[1]=photos.find((v,i)=>source.objects[i].xref===56),x=>x.regions[2]=x.regions[0],x=>x.boxes[0]=photos.find((v,i)=>source.objects[i].xref===56),x=>x.source='Different source'
 ]){const bad=structuredClone(c);mutate(bad);assert.equal(validateCurrentDisjointNativeOwnerRegions({c:bad,q,pack,photos}),false);}
 const foreign=structuredClone(pack);foreign.nativeSkeleton[page-1].units[c.ordinal].orig+=' changed';assert.equal(validateCurrentDisjointNativeOwnerRegions({c,q,pack:foreign,photos}),false);
});
test('cold installed Yale p4 returns exact corrected text and four localized photo captions, original five icons plus logo and approval retained',async()=>{
 const {readEarlyBundledDraft,readBundledCompletedVisualFrame,readVerifiedInstalledVisualArchive}=await import('../src/reviewed-results-pack.mjs');const {createCanvas,loadImage}=await import('@napi-rs/canvas');
 const prior=readEarlyBundledDraft({sha:pack.rawSHA,bytes:pack.rawBytes,recipe:pack.recipe});assert.ok(prior.completedFramePages.includes(page));const body=prior.body[page-1],image=prior.images[page-1],f=await readBundledCompletedVisualFrame(prior,page,{body,image,geometry:pack.nativeSkeleton[page-1].view,current:()=>true});assert.ok(f?.current());assert.equal(f.saveAuthority,false);assert.equal(f.paintAuthority,false);assert.equal(H(f.after),q.afterSHA);assert.equal(f.graphicRows.length,4);assert.ok(readVerifiedInstalledVisualArchive(f,{page,body,image})?.current());
 assert.match(body.result[18],/請勿開啟門，直到此動作完成為止/);assert.match(body.result[20],/除非五個真空孔均完全覆蓋/);
 const contexts=await Promise.all([f.before,f.after].map(async bytes=>{const im=await loadImage(Buffer.from(bytes)),canvas=createCanvas(im.width,im.height),ctx=canvas.getContext('2d');ctx.drawImage(im,0,0);return ctx;}));
 for(const o of q.localGraphicReview.screenOwners){const[x,y,r,b]=o.sourceFrameBox,w=r-x,h=b-y,mask=new Uint8Array(w*h);for(const v of q.graphics.filter(v=>v.ownerXref===o.ownerXref)){const[a,z,c,d]=v.boxes[0];for(let j=z-y;j<d-y;j++)mask.fill(1,j*w+a-x,j*w+c-x);}
  for(const[i,ctx]of contexts.entries()){const rgba=ctx.getImageData(x,y,w,h).data;assert.equal(H(rgba),i?o.afterFrameRGBA:o.sourceFrameRGBA);const keep=Buffer.alloc((w*h-o.regionPixelCount)*4);let k=0;for(let n=0;n<mask.length;n++)if(!mask[n]){keep.set(rgba.subarray(n*4,n*4+4),k);k+=4;}assert.equal(k,keep.length);assert.equal(H(keep),i?o.afterNontextRGBA:o.sourceNontextRGBA);}
 }
 for(const v of q.graphics){const[x,y,r,b]=v.boxes[0];assert.equal(H(contexts[0].getImageData(x,y,r-x,b-y).data),v.sourceCropSHA);assert.equal(H(contexts[1].getImageData(x,y,r-x,b-y).data),v.afterCropSHA);}
});

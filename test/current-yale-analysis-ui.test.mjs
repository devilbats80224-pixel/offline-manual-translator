import test from 'node:test';import assert from 'node:assert/strict';import{createHash}from'node:crypto';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};import records from '../src/recovered-reviewed-preview-data.mjs';import sources from '../src/current-photo-source-reading-a1-third.json' with {type:'json'};
const H=x=>createHash('sha256').update(x).digest('hex'),pack=packs.find(x=>x.id==='yale-kla-p7'),page=6,q=records.find(x=>x.edition===pack.rawSHA&&x.page===page),source=sources.entries.find(x=>x.edition===pack.rawSHA&&x.page===page);
test('actual Yale scan-path/analysis view preserves plot, data values, guide arrow, and inline Start control',async()=>{
 const {readEarlyBundledDraft,readBundledCompletedVisualFrame,readVerifiedInstalledVisualArchive}=await import('../src/reviewed-results-pack.mjs');const {createCanvas,loadImage}=await import('@napi-rs/canvas');
 const prior=readEarlyBundledDraft({sha:pack.rawSHA,bytes:pack.rawBytes,recipe:pack.recipe}),body=prior.body[page-1],image=prior.images[page-1];assert.ok(prior.completedFramePages.includes(page));
 const f=await readBundledCompletedVisualFrame(prior,page,{body,image,geometry:pack.nativeSkeleton[page-1].view,current:()=>true});assert.ok(f?.current());assert.equal(f.saveAuthority,false);assert.equal(f.paintAuthority,false);assert.equal(H(f.after),q.afterSHA);assert.equal(f.graphicRows.length,21);assert.ok(readVerifiedInstalledVisualArchive(f,{page,body,image})?.current());
 assert.ok(body.result.some(x=>/440 μm/.test(x)));assert.ok(body.result.some(x=>/Start/.test(x)));assert.ok(image.result.includes('掃描路徑'));assert.ok(image.result.includes('掃描長度(μm)'));
 const labels=q.graphics.filter(v=>v.ownerXref===40),axis=labels.find(v=>v.source==='Scan Length (μm)');assert.deepEqual(axis.sourceAssetBox,[845,631,914,643]);assert.equal(labels.length,19);
 // These are actual observed original numeric/plot bounds, not text overlays.
 const protectedAssetRegions=[[595,74,1168,630],[40,462,95,472],[80,472,155,518],[39,518,58,528],[213,474,252,501]];
 const overlaps=(a,b)=>a[0]<b[2]&&b[0]<a[2]&&a[1]<b[3]&&b[1]<a[3];for(const v of labels)for(const r of protectedAssetRegions)assert.ok(!overlaps(v.sourceAssetBox,r),v.source);
 const contexts=await Promise.all([f.before,f.after].map(async bytes=>{const im=await loadImage(Buffer.from(bytes)),cv=createCanvas(im.width,im.height),ctx=cv.getContext('2d');ctx.drawImage(im,0,0);return ctx;}));
 for(const o of q.localGraphicReview.screenOwners){const[x,y,r,b]=o.sourceFrameBox,w=r-x,h=b-y,mask=new Uint8Array(w*h);for(const v of q.graphics.filter(v=>v.ownerXref===o.ownerXref)){const[a,z,c,d]=v.boxes[0];for(let j=z-y;j<d-y;j++)mask.fill(1,j*w+a-x,j*w+c-x);}
 for(const [i,ctx]of contexts.entries()){const rgba=ctx.getImageData(x,y,w,h).data;assert.equal(H(rgba),i?o.afterFrameRGBA:o.sourceFrameRGBA);const keep=Buffer.alloc((w*h-o.regionPixelCount)*4);let k=0;for(let n=0;n<mask.length;n++)if(!mask[n]){keep.set(rgba.subarray(n*4,n*4+4),k);k+=4;}assert.equal(k,keep.length);assert.equal(H(keep),i?o.afterNontextRGBA:o.sourceNontextRGBA);}}
 assert.equal(q.graphics.filter(v=>v.ownerXref===37).length,2);assert.ok(q.localGraphicReview.screenOwners.some(v=>v.ownerXref===38&&v.regionPixelCount===0&&v.sourceFrameRGBA===v.afterFrameRGBA));
});

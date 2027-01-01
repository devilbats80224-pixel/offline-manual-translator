import test from'node:test';import assert from'node:assert/strict';import{createHash}from'node:crypto';
import packs from '../src/public-draft-result-pack.json' with{type:'json'};import records from '../src/recovered-reviewed-preview-data.mjs';import sources from '../src/current-photo-source-reading-a1-third.json' with{type:'json'};import{validateFo10TiledCoverReview,readFo10TiledCoverVariant}from'../src/fo10-tiled-cover-source.mjs';import{readRecoveredReviewedPreviewPage}from'../src/recovered-reviewed-preview.mjs';
const pack=packs.find(x=>x.rawSHA==='e0d1ddd1ce70631d6b9eec37859238098472c962a8028444de849a10c5d07acf'),q=records.find(x=>x.edition===pack.rawSHA&&x.page===1),source=sources.entries.find(x=>x.edition===pack.rawSHA&&x.page===1),H=x=>createHash('sha256').update(x).digest('hex');
test('Fo10 corrected cover binds every native owner and all actual graphic placements',async()=>{
 const {readEarlyBundledDraft,readBundledCompletedVisualFrame,readVerifiedInstalledVisualArchive}=await import('../src/reviewed-results-pack.mjs');const{createCanvas,loadImage}=await import('@napi-rs/canvas');
 assert.equal(pack.body[0].lines.length,94);assert(!readFo10TiledCoverVariant({...pack,rawBytes:1},1));assert(!readFo10TiledCoverVariant(pack,2));assert(validateFo10TiledCoverReview({q,source,pack}));assert(readRecoveredReviewedPreviewPage(pack,1));assert.equal(q.body.lines.length,28);assert.deepEqual(source.objects.map(x=>x.count),[4,2319,4,5]);
 for(const change of [r=>r.tiledCoverReview.protected[0].targetRGBA='0'.repeat(64),r=>r.tiledCoverReview.changes.pop(),r=>r.tiledCoverReview.partition[1].count--,r=>r.tiledCoverReview.graphics[2].target='其他']){const r=structuredClone(q);change(r);assert.equal(validateFo10TiledCoverReview({q:r,source,pack}),false);}
 const prior=readEarlyBundledDraft({sha:pack.rawSHA,bytes:pack.rawBytes,recipe:pack.recipe}),body=prior.body[0],image=prior.images[0];assert(prior.completedFramePages.includes(1));assert.deepEqual(body.lines,q.body.lines);assert.deepEqual(body.result,q.body.result);assert.deepEqual(image.result,q.image.result);
 const f=await readBundledCompletedVisualFrame(prior,1,{body,image,geometry:pack.nativeSkeleton[0].view,current:()=>true});assert(f?.current());assert.equal(H(f.before),q.beforeSHA);assert.equal(H(f.after),q.afterSHA);assert(!f.paintAuthority&&!f.saveAuthority);assert(readVerifiedInstalledVisualArchive(f,{page:1,body,image})?.current());
 const rgba=await Promise.all([f.before,f.after].map(async bytes=>{const i=await loadImage(Buffer.from(bytes)),v=createCanvas(i.width,i.height).getContext('2d');v.drawImage(i,0,0);return v.getImageData(0,0,i.width,i.height).data;}));
 const p=q.tiledCoverReview,regions=[...p.changes.map(c=>c.region),...p.graphics.map(c=>c.region)],inside=(x,y,b)=>x>=b[0]&&x<b[2]&&y>=b[1]&&y<b[3];let changed=0;
 for(let y=0;y<q.height;y++)for(let x=0;x<q.width;x++){const i=(y*q.width+x)*4;if([0,1,2,3].some(n=>rgba[0][i+n]!==rgba[1][i+n])){changed++;assert(regions.some(b=>inside(x,y,b)));assert(!p.protected.some(o=>inside(x,y,o.pixelBox)));}}
 assert.equal(changed,p.changedPixels);
});

test('Fo10 tiled cover and already authenticated supplier correction are distinct current source page variants',async()=>{
 const {exactAuthoredTailPages,hasExactAuthoredTailVariant,readExactAuthoredTailVariant}=await import('../src/exact-authored-tail-variant.mjs');
 const {readRetainedSearchablePage}=await import('../src/retained-searchable-archive.mjs');
 const {readEarlyBundledDraft,readBundledCompletedVisualFrame}=await import('../src/reviewed-results-pack.mjs');
 assert.deepEqual(exactAuthoredTailPages(pack.rawSHA),[1,6]);
 assert.equal(hasExactAuthoredTailVariant(pack.rawSHA,1),true);assert.equal(hasExactAuthoredTailVariant(pack.rawSHA,6),true);assert.equal(hasExactAuthoredTailVariant(pack.rawSHA,2),false);
 const cover=readExactAuthoredTailVariant(pack,1),supplier=readExactAuthoredTailVariant(pack,6);assert.ok(cover&&supplier,'both exact current source variants');
 assert.equal(cover.page,1);assert.equal(supplier.page,6);assert.equal(cover.body.lines.length,28);assert.match(supplier.body.lines[5],/HT5790S MiraWIPES®/u);assert.match(supplier.body.result[5],/HT5790S MiraWIPES®/u);
 for(const page of [1,6]){assert.equal(readExactAuthoredTailVariant({...pack,rawBytes:1},page),null);const bad=structuredClone(pack);bad.body[page-1].lines[0]+=' altered';assert.equal(readExactAuthoredTailVariant(bad,page),null);}
 assert.equal(readExactAuthoredTailVariant(pack,2),null);assert.equal(readFo10TiledCoverVariant(pack,6),null);
 const retained=readRetainedSearchablePage(pack,6);assert.ok(retained?.effectiveSourceVariant);
 const prior=readEarlyBundledDraft({sha:pack.rawSHA,bytes:pack.rawBytes,recipe:pack.recipe});
 for(const i of [1,6]){assert.ok(prior.completedFramePages.includes(i));const f=await readBundledCompletedVisualFrame(prior,i,{current:()=>true});assert.ok(f?.current());assert.equal(f.saveAuthority,false);assert.equal(f.paintAuthority,false);}
 assert.equal(H((await readBundledCompletedVisualFrame(prior,6,{current:()=>true})).after),retained.record.afterSHA);
});

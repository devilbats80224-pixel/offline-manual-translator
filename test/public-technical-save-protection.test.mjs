import test from 'node:test';
import assert from 'node:assert/strict';
import {compactSeamPixelPlan,compactSeamWitness} from './public-technical-save-protection.mjs';
import {publicTechnicalImageClaims} from '../src/public-technical-image-claim.mjs';
const c=publicTechnicalImageClaims.find(c=>c.edition==='f534328bd2d1f3bbb1f85bcb0f025110e3f38e5dc238742ef100488ecfe1a793'&&c.page===6&&c.compactPaint);
const [x0,y0,x1,y1]=c.anchor;
const norm=([l,t,r,b])=>[(x0+l/c.width*(x1-x0))/612,(792-(y1-t/c.height*(y1-y0)))/792,(x0+r/c.width*(x1-x0))/612,(792-(y1-b/c.height*(y1-y0)))/792];
const [l,t,r,b]=c.compactPaint.pixels,compact=norm(c.compactPaint.pixels),bands=[[l-4,t-5,r+4,t-1],[l-4,b+1,r+4,b+5],[l-5,t-1,l-1,b+1],[r+1,t-1,r+5,b+1]].map(norm);
test('exact Utah p6 native owner compact and four protected strips at 144/216 dpi',()=>{
 assert.equal(c.rgbaSHA,'15263b6228f23934bc3eab5675ea10b8c8beb76c4705af661e5004767be7133a');
 assert.equal(c.compactPaint.pixelSHA,'8781b6273fafc2f83a473b7bd6e49ed2023122d7c336970daef60cb0ad0d1169');
 const plans=bands.map(q=>compactSeamPixelPlan(q,compact,1224,1584,1836,2376));
 assert.deepEqual(plans.map(p=>p.primary),[[453,248,488,253],[453,267,488,272],[452,252,457,268],[484,252,489,268]]);
 assert.deepEqual(plans.map(p=>p.supplemental),[[680,373,731,380],[680,401,731,408],[678,379,685,402],[726,379,733,402]]);
 assert.deepEqual(plans.map(p=>p.mixedPixels),[0,27,0,0]);assert.deepEqual(plans[1].mixed,[457,267,484,268]);
 assert.deepEqual(plans[1].primaryCompact,[457,253,484,268]);assert.deepEqual(plans[1].supplementalCompact,[686,380,726,401]);
});
test('old low-res shared pixel false red, complete disjoint supplemental proof required for exact all other pixels',()=>{
 const raster=(w,h)=>({w,h,pixels:new Uint8Array(w*h*3)}),before=raster(1224,1584),after=raster(1224,1584),higherBefore=raster(1836,2376),higherAfter=raster(1836,2376);
 const mark=(a,x,y)=>{a.pixels[(y*a.w+x)*3+1]=1;};
 mark(after,457,267); // old covering pixel rectangle includes an authorized stamp footprint
 const prove=()=>compactSeamWitness(bands[1],compact,before,after,higherBefore,higherAfter);
 assert.equal(after.pixels[(267*after.w+457)*3+1],1);
 let result=prove();assert.equal(result.primaryChanged,0);assert.equal(result.primaryFullChanged,1);assert.equal(result.primaryMixedChanged,1);assert.equal(result.supplementalChanged,0);assert.equal(result.mixedPixels,27);
 mark(after,456,267); // immediately outside authorized compact footprint
 assert.equal(prove().primaryChanged,1);assert.equal(prove().supplementalChanged,0);
 after.pixels[(267*after.w+456)*3+1]=0;mark(higherAfter,686,401); // full protected band at disjoint resolution
 result=prove();assert.equal(result.primaryChanged,0);assert.equal(result.supplementalChanged,1);
 assert.equal(compactSeamWitness(bands[1],compact,before,after,higherBefore,{...higherAfter,w:1835}),null);
 assert.equal(compactSeamPixelPlan(compact,compact,1224,1584,1836,2376),null);
 assert.equal(compactSeamPixelPlan(bands[1],compact,1224,1584,1224,1584),null);
});

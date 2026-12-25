import test from 'node:test';
import assert from 'node:assert/strict';
import {cropRGBA,selectedOmissionDelta,diagnoseYaleAlphaInk} from './yale-alpha-ink-probe.mjs';
const w=16,h=10,region=[2,2,10,6],paper=()=>new Uint8ClampedArray(w*h*4).fill(255);
const color=(a,x,y,r,g,b)=>a.set([r,g,b,255],4*(y*w+x));
const original=paper(),mixed=paper(),clean=paper();
for(let y=3;y<7;y++)for(let x=3;x<11;x++){color(original,x,y,0,0,0);if(x<7)color(mixed,x,y,0,0,0);else color(mixed,x,y,45,0,0);}
const crops={defaultOriginal:cropRGBA(mixed,w,h,region),defaultFree:cropRGBA(clean,w,h,region),
 alphaOriginal:cropRGBA(original,w,h,region),alphaFree:cropRGBA(clean,w,h,region),alphaSelected:cropRGBA(clean,w,h,region),selectedDelta:selectedOmissionDelta(original,clean,w,h,region),width:w,height:h,probeWidth:10,probeHeight:6,sourceSelected:true};
test('diagnostic-only mixed opaque and neutral alpha with exact source omission',()=>{
 const r=diagnoseYaleAlphaInk(crops);
 assert.equal(r.outcome,'alpha-neutral-selected-source-diagnostic');assert.equal(r.selectedDelta.outside,0);
 assert.equal(r.sourceOnly,true);assert.equal(r.paintAuthority,false);assert.equal(r.hostAdmitted,false);assert.equal(r.acceptance,false);
});
test('foreign exterior, incomplete omission, mixed alpha, invalid opacity and stale source stay held',()=>{
 const altered=clean.slice();color(altered,0,0,0,0,0);
 assert.equal(selectedOmissionDelta(original,altered,w,h,region).outside,1);
 const alpha=original.slice();alpha[3]=0;assert.equal(cropRGBA(alpha,w,h,region),null);
 for(const [over,outcome] of [
  [{selectedDelta:selectedOmissionDelta(original,altered,w,h,region)},'held-protected-or-incomplete-omission'],
  [{selectedDelta:{inside:19,outside:0}},'held-protected-or-incomplete-omission'],
  [{alphaSelected:crops.alphaOriginal},'held-protected-or-incomplete-omission'],
  [{alphaOriginal:crops.defaultOriginal},'held-alpha-ink-unconfirmed'],
  [{alphaOriginal:new Uint8ClampedArray(crops.alphaOriginal.length)},'held-invalid-raster'],
  [{sourceSelected:false},'held-source-selection'],
  [{selectedDelta:{inside:w*h+1,outside:0}},'held-source-selection'],
 ])assert.equal(diagnoseYaleAlphaInk({...crops,...over}).outcome,outcome);
 const neutral=diagnoseYaleAlphaInk({...crops,defaultOriginal:crops.alphaOriginal});assert.equal(neutral.outcome,'default-already-neutral-source-diagnostic');assert.equal(neutral.acceptance,false);
});

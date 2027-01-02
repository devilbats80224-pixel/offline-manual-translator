import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {cropRGBA,selectedOmissionDelta,diagnoseYaleAlphaInk,requireYaleSelectedSource,requireYaleSourcePageCount,coverYaleOwnedProbe,yaleAlphaCases} from './yale-alpha-ink-probe.mjs';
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

test('required selected-source identity rejects missing, repeated and changed omission before physical diagnostic',()=>{
 assert.equal(requireYaleSelectedSource(1,false),true);
 for(const [calls,wrong] of [[0,false],[2,false],[1,true],[1,null],['1',false]])assert.throws(()=>requireYaleSelectedSource(calls,wrong),/selected-source-identity/);
 // Legitimate physical alpha-negative remains a typed diagnostic, not a
 // selected-source identity failure or a placement acceptance.
 assert.equal(diagnoseYaleAlphaInk({...crops,sourceSelected:requireYaleSelectedSource(1,false),alphaOriginal:crops.defaultOriginal}).outcome,'held-alpha-ink-unconfirmed');
});


test('exact eight-page edition pin must agree at manifest and independently opened PDF gates',()=>{
 assert.equal(requireYaleSourcePageCount(8),true);
 for(const n of [7,9,'8',null,undefined])assert.throws(()=>requireYaleSourcePageCount(n),/source-page-count/);
 const browser=readFileSync(new URL('./yale-alpha-ink-browser.mjs',import.meta.url),'utf8');
 assert.match(browser,/requireYaleSourcePageCount\(meta\.pages\)/u);
 assert.match(browser,/requireYaleSourcePageCount\(doc\.numPages\)/u);
 assert.doesNotMatch(browser,/meta\.pages,7|doc\.numPages===7/u);
});

test('historical three Yale crop markers remain exact; minimal covering probe binds the independently measured whole glyph extent',()=>{
 const expanded=yaleAlphaCases.map(r=>coverYaleOwnedProbe(r.probe,r.owned,1700,2200));
 assert.deepEqual(expanded,[[437,1900,558,35],[340,702,630,35],[340,803,677,35]]);
 assert.deepEqual(yaleAlphaCases[1].probe,[340,703,630,34]);
 for(const [probe,owned] of [[[1,1,3,3],[6,1,2,2]],[[1,1,3,3],[-1,1,2,2]],[[1,1,3,3],[1,1,0,2]],[[1,1,3,3],[1,1,31,2]],[[1,1,3,3],[1.1,1,2,2]]])assert.equal(coverYaleOwnedProbe(probe,owned,20,20),null);
});

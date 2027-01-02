import test from 'node:test';
import assert from 'node:assert/strict';
import {rawType2TestOutline} from './raw-cff-outline.mjs';
// Synthetic Type2: rmoveto(10,20); rlineto(30,0)(0,30); endchar.
// Same geometric path regardless of OS Skia pixel hinting.
test('exact raw Type2 integer geometry, closed contours, no hinted device coordinates',async()=>{
 const prior=Object.getOwnPropertyDescriptor(globalThis,'pdfjsWorker');
 const code=[149,159,21,169,139,139,169,5,14];
 assert.equal(await rawType2TestOutline(code),'M 21 98 L 24 98 L 24 95 Z');
 assert.equal(await rawType2TestOutline(code,{x:20,y:100,size:200}),'M 22 96 L 28 96 L 28 90 Z');
 assert.equal(await rawType2TestOutline([14]),'');
 // Cubic control points and a second closed contour, including exact fractional 16.16.
 const cubic=[149,159,21,149,139,149,149,139,149,8,149,149,21,149,139,5,14];
 assert.equal(await rawType2TestOutline(cubic),'M 21 98 C 22 98 23 97 23 96 L 21 98 Z M 24 95 L 25 95 Z');
 const quarter=[255,0,0,64,0,139,21,149,149,5,14];
 assert.equal(await rawType2TestOutline(quarter),'M 20.025 100 L 21.025 99 Z');
 await assert.rejects(()=>rawType2TestOutline([149,159,21,14]),/empty contour/);
 await assert.rejects(()=>rawType2TestOutline([0]),/unknown operator/);
 assert.deepEqual(Object.getOwnPropertyDescriptor(globalThis,'pdfjsWorker'),prior);
});
test('exact CFF path recorder preserves all valid authored contour operations beyond old count ceilings',async()=>{
 const code=[139,139,21,...Array.from({length:600},()=>[140,139,5]).flat(),14];
 const path=await rawType2TestOutline(code);
 assert.equal(path.split(' L ').length-1,600);assert.match(path,/ L 80 100 Z$/u);
});

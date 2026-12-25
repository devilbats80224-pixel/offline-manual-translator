// Existing font floor, no lower font or physical permission. Exact actual
// Fo35 signed TC metric is the hosted diagnostic fact (11 full-width glyphs).
import test from 'node:test';
import assert from 'node:assert/strict';
import {nativeDisplayPointAttempts} from '../src/pdf-native-chinese-carrier.mjs';
const old=(size,floor)=>{const out=[];for(let p=Math.min(size,18);p>=floor;p-=.25)out.push(p);return out;};
test('actual fractional source size used to miss the allowed 8pt floor',()=>{
 const size=11.2898,original=old(size,8),fixed=[...nativeDisplayPointAttempts(size,8)];
 const availablePx=352.11971456,advance=(points)=>11*points*4;
 assert.equal(original.at(-1),8.0398);
 assert.ok(original.every(p=>advance(p)>availablePx),'prior actual font-grid width predicate must fail');
 assert.deepEqual(fixed.slice(0,-1),original);assert.equal(fixed.at(-1),8);
 assert.equal(fixed.filter(p=>advance(p)<=availablePx).length,1);
 assert.ok(fixed.every(p=>p>=8));
});
test('aligned floor not duplicated, existing maximum and rotated minimum unchanged',()=>{
 for(const [size,floor] of [[18,8],[8,8],[6,6],[9.125,6],[40,8],[7.99,8]]){
  const before=old(size,floor),after=[...nativeDisplayPointAttempts(size,floor)];
  if(!before.length){assert.deepEqual(after,[]);continue;}
  assert.deepEqual(after.slice(0,before.length),before);assert.equal(after.at(-1),floor);
  assert.equal(after.filter(p=>p===floor).length,1);assert.ok(after.every(p=>p>=floor&&p<=18));
 }
 assert.deepEqual([...nativeDisplayPointAttempts(NaN,8)],[]);
});

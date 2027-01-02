// Existing fractional source font geometry failed at a hard floor. The
// prior exact successful size remains a preferred waypoint, not a barrier.
import test from 'node:test';import assert from 'node:assert/strict';
import {nativeDisplayPointAttempts,geometryFontSizeAttempts} from '../src/pdf-native-chinese-carrier.mjs';
const old=(size,floor)=>{const out=[];for(let p=Math.min(size,18);p>=floor;p-=.25)out.push(p);return out;};
test('actual fractional Fo35 source metric keeps the historical geometry fit and can fit below the old limit',()=>{
 const size=11.2898,original=old(size,8),fixed=[...nativeDisplayPointAttempts(size,8)];
 const availablePx=352.11971456,advance=points=>11*points*4;
 assert.equal(original.at(-1),8.0398);assert.ok(original.every(p=>advance(p)>availablePx));
 assert.deepEqual(fixed.slice(0,original.length),original);assert.equal(fixed.find(p=>advance(p)<=availablePx),8);
 const narrower=260;assert.equal(original.find(p=>advance(p)<=narrower),undefined);const fit=fixed.find(p=>advance(p)<=narrower);assert.ok(fit>0&&fit<8&&advance(fit)<=narrower);
});
test('source nominal sizes below and above historical caps remain actual positive finite geometry attempts',()=>{
 for(const [size,waypoint] of [[18,8],[8,8],[6,6],[9.125,6],[40,8],[7.99,8]]){
  const choices=[...nativeDisplayPointAttempts(size,waypoint)];assert.equal(choices[0],size);assert.ok(choices.some(v=>v<Math.min(size,waypoint)));assert.ok(choices.every((v,i)=>Number.isFinite(v)&&Number(v.toFixed(5))>0&&(i===0||v<choices[i-1])));
  if(size>=waypoint)assert.equal(choices.filter(v=>v===waypoint).length,1);
 }
 assert.deepEqual([...nativeDisplayPointAttempts(NaN,8)],[]);assert.deepEqual([...geometryFontSizeAttempts(0)],[]);
});

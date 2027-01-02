import test from 'node:test';
import assert from 'node:assert/strict';
import {minimalMeasuredNativeFitScope,exactDisjointFitExtensionVacancy,selectMeasuredNativeFitScope} from '../src/pdf-native-display-replacement.mjs';
const plan={placementScope:[10,10,95,30],measuredFenceScope:[10,10,109,30],placement:{x:11,y:15,size:10}};
test('old interval unchanged; only exact required extra quarter-point width inside separate bound',()=>{
 assert.deepEqual(minimalMeasuredNativeFitScope(plan,{requiredPx:300}),plan.placementScope);
 const grown=minimalMeasuredNativeFitScope(plan,{requiredPx:352.001});assert.deepEqual(grown,[10,10,99.75,30]);
 assert.equal(minimalMeasuredNativeFitScope(plan,{requiredPx:500}),null);
 assert.equal(minimalMeasuredNativeFitScope({...plan,measuredFenceScope:[10,9,109,30]},{requiredPx:352.001}),null);
 assert.equal(minimalMeasuredNativeFitScope(plan,{requiredPx:NaN}),null);
});
test('new extension demands every rounded source and clean pixel opaque white, no inference from unchanged ink',()=>{
 const a={w:120,h:60,pixels:new Uint8ClampedArray(120*60*4).fill(255),point:(x,y)=>[x,60-y]};
 const b={...a,pixels:a.pixels.slice()},scope=[10,10,99.75,30];
 assert.ok(exactDisjointFitExtensionVacancy(a,b,plan.placementScope,scope));
 const k=(40*120+97)*4;
 a.pixels[k]=b.pixels[k]=254;assert.equal(exactDisjointFitExtensionVacancy(a,b,plan.placementScope,scope),false);
 a.pixels[k]=b.pixels[k]=255;b.pixels[k+3]=254;assert.equal(exactDisjointFitExtensionVacancy(a,b,plan.placementScope,scope),false);
 b.pixels[k+3]=255;assert.equal(exactDisjointFitExtensionVacancy(a,{...b,point:(x,y)=>[x+.2,60-y]},plan.placementScope,scope),false);
 assert.equal(exactDisjointFitExtensionVacancy(a,b,plan.placementScope,[9,10,99.75,30]),false);
});

test('preferred width beyond fence or occupied extension selects only original proved geometry, never foreign pixels',()=>{
 const a={w:120,h:60,pixels:new Uint8ClampedArray(120*60*4).fill(255),point:(x,y)=>[x,60-y]},b={...a,pixels:a.pixels.slice()};
 assert.deepEqual(selectMeasuredNativeFitScope(plan,{requiredPx:352.001},[a],[b]),[10,10,99.75,30]);
 assert.deepEqual(selectMeasuredNativeFitScope(plan,{requiredPx:500},[a],[b]),plan.placementScope);
 a.pixels[(40*120+97)*4]=b.pixels[(40*120+97)*4]=254;
 assert.deepEqual(selectMeasuredNativeFitScope(plan,{requiredPx:352.001},[a],[b]),plan.placementScope);
 assert.equal(selectMeasuredNativeFitScope({...plan,measuredFenceScope:[10,9,109,30]},{requiredPx:352.001},[a],[b]),null);
});

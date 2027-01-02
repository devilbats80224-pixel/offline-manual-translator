import test from 'node:test';import assert from 'node:assert/strict';
import {proveLegacyPrimaryMultiScale} from '../src/native-legacy-primary-multiline.mjs';
import {verifyGenericNativeTilePixelOwnership} from '../src/native-generic-target-tile.mjs';
test('exact old native multiline proof admits every independent nonzero source and target owner, not a fixed ink count',()=>{
 const W=24,H=24,frame=()=>({w:W,h:H,pixels:new Uint8ClampedArray(W*H*4).fill(255),point:(x,y)=>[x,H-y]}),copy=f=>({...f,pixels:f.pixels.slice()}),ink=(f,x,y)=>f.pixels.set([0,0,0,255],(y*W+x)*4);
 const original=frame(),clean=frame(),visible=frame(),scopes=[[2,14,10,22],[13,3,21,11]];
 ink(original,4,4);ink(original,15,15);ink(visible,5,5);ink(visible,16,16);
 const isolatedClean=[frame(),frame()],isolatedVisible=[frame(),frame()];ink(isolatedClean[0],15,15);ink(isolatedClean[1],4,4);ink(isolatedVisible[0],5,5);ink(isolatedVisible[1],16,16);
 const args={original,clean,visible,final:copy(visible),isolatedClean,isolatedVisible,scopes,protectedSource:[],scale:1,used:[true,true]};
 assert.ok(proveLegacyPrimaryMultiScale(args));assert.equal(proveLegacyPrimaryMultiScale({...args,protectedSource:[[5,18,6,19]]}),null);
 assert.equal(proveLegacyPrimaryMultiScale({...args,isolatedVisible:[frame(),isolatedVisible[1]]}),null);
});
test('exact generic tile independent target==actual and source-vacancy remains genuine at small nonzero ink',()=>{
 const w=10,h=10,raw=()=>new Uint8ClampedArray(w*h*4).fill(255),source=raw(),clean=raw(),target=raw();
 source.fill(0,44,47);target.fill(0,88,91);
 const box={w:4},geometry={bounds:[0,0,4,4],allowed:[0,0,4,4]};
 assert.ok(verifyGenericNativeTilePixelOwnership(source,clean,target,target.slice(),w,h,box,geometry));
 assert.equal(verifyGenericNativeTilePixelOwnership(source,clean,target,clean.slice(),w,h,box,geometry),false);
 assert.equal(verifyGenericNativeTilePixelOwnership(source,clean,clean.slice(),clean.slice(),w,h,box,geometry),false);
 target[0]=0;const off={...geometry,allowed:[0,0,4,3]};assert.equal(verifyGenericNativeTilePixelOwnership(source,clean,target,target.slice(),w,h,box,off),false);
});

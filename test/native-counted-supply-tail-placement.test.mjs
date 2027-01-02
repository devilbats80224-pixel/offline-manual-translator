import test from 'node:test';import assert from 'node:assert/strict';
import {countedSupplyTailVacantRight,countedSupplyFullTailPlacement} from '../src/native-counted-supply-tail-placement.mjs';
const white=(w,h)=>new Uint8ClampedArray(w*h*4).fill(255);
function region(d,w,[l,t,r,b]){const o=[];for(let y=t;y<b;y++)o.push(...d.subarray((y*w+l)*4,(y*w+r)*4));return new Uint8ClampedArray(o);}
test('counted supply tail expands only to actually vacant right geometry, never foreign source or current target',()=>{
 const w=40,h=10,a=white(w,h),b=white(w,h),read=(d)=>q=>region(d,w,q),box=[10,2,20,8];
 a[(4*w+31)*4]=0;
 assert.equal(countedSupplyTailVacantRight({box,limit:w,protectedBoxes:[[28,1,29,9]],readOriginal:read(a),readCurrent:read(b)}),28);
 assert.equal(countedSupplyTailVacantRight({box,limit:w,protectedBoxes:[],readOriginal:read(a),readCurrent:read(b)}),31);
 b[(6*w+25)*4]=0;
 assert.equal(countedSupplyTailVacantRight({box,limit:w,protectedBoxes:[],readOriginal:read(a),readCurrent:read(b)}),25);
 assert.equal(countedSupplyTailVacantRight({box,limit:w,protectedBoxes:[[17,1,30,9]],readOriginal:read(a),readCurrent:read(b)}),20);
});
test('full painted current reading records protected prefix plus changed tail; shortened brand and mutated prefix stay held',()=>{
 const w=40,h=10,a=white(w,h),b=white(w,h),read=(d)=>q=>region(d,w,q),prefix='• (10) HT1701',description='無塵泡棉清潔棉棒（UltraSOLV® Swabs）',source=prefix+' UltraSOLV® Swabs',target=prefix+' '+description;
 a[(4*w+5)*4]=0;b[(4*w+5)*4]=0;b[(4*w+25)*4]=0;
 const input={source,target,prefix,description,painted:description,prefixBox:[2,2,10,8],tailBox:[10,2,30,8],readOriginal:read(a),readCurrent:read(b),current:()=>true};
 assert.deepEqual(countedSupplyFullTailPlacement(input),[input.prefixBox,input.tailBox]);
 assert.equal(countedSupplyFullTailPlacement({...input,painted:'無塵泡棉清潔棉棒'}),null);
 assert.equal(countedSupplyFullTailPlacement({...input,current:()=>false}),null);
 b[(4*w+5)*4]=255;
 assert.equal(countedSupplyFullTailPlacement(input),null);
});

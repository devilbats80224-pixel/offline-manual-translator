import test from 'node:test';
import assert from 'node:assert/strict';
import {directEmbeddedImageOcrPlan,projectDirectEmbeddedOcrRows} from '../src/direct-embedded-image-ocr.mjs';
const ops={paintImageXObject:1,clip:2,setGState:3,paintImageMaskXObject:4};
const inventory={vector:false,annotation:false,annotationUnknown:false,unboundRaster:false,annotationCount:0,rasterCount:1};
const named=[{width:400,height:200,operatorIndex:0,name:'image-1',anchor:[20,30,120,80]}];
const base={inventory,list:{fnArray:[1]},ops,raster:[named[0].anchor],named,textRegions:[],rect:([x0,y0,x1,y1])=>({x:x0,y:y0,w:x1-x0,h:y1-y0}),view:{width:500,height:300},rotation:0};
test('only a fully visible direct disjoint named bitmap can avoid a whole-page OCR source render',()=>{
 const p=directEmbeddedImageOcrPlan(base);assert.equal(p.length,1);assert.deepEqual(p[0].ownerFigure,named[0].anchor);
 assert.deepEqual(projectDirectEmbeddedOcrRows([{text:'VALVE',bbox:{x0:40,y0:20,x1:120,y1:60}}],p[0])[0].bbox,{x0:30,y0:35,x1:50,y1:45});
 for(const v of [{inventory:{...inventory,vector:true}},{rotation:90},{potentialWordmark:true},{textRegions:[{x:30,y:35,w:5,h:8}]},{named:[{...named[0],anchor:[1,1,2,2]}]},{list:{fnArray:[1,2]}},{list:{fnArray:[1,3]}},{list:{fnArray:[4]}},{view:{width:100,height:300}}])assert.equal(directEmbeddedImageOcrPlan({...base,...v}),null);
 assert.deepEqual(projectDirectEmbeddedOcrRows([{bbox:{x0:0,y0:0,x1:401,y1:5}}],p[0]),[]);
});
test('ordinary native reading and disjoint actual image owners do not trigger a duplicate whole-page OCR; scanned, overlaps, unknown and reviewed stay independent',async()=>{
 const {ordinaryRasterOnlyOcrPlan}=await import('../src/direct-embedded-image-ocr.mjs');
 const imageRegions=[{x:20,y:30,w:100,h:50,ownerFigure:[20,30,120,80]}],textRegions=[{x:5,y:5,w:100,h:10}],fixture={ordinary:true,inventory,imageRegions,textRegions,named,width:500,height:300};
 assert.equal(ordinaryRasterOnlyOcrPlan(fixture),true);
 for(const f of [{ordinary:false},{named:[]},{named:[{...named[0],height:1}]},{textRegions:[]},{textRegions:[{x:25,y:33,w:10,h:10}]},{imageRegions:[]},{imageRegions:[{x:0,y:0,w:499,h:299}]},{inventory:{...inventory,vector:true}},{inventory:{...inventory,unboundRaster:true}},{inventory:{...inventory,annotationUnknown:true}},{inventory:{...inventory,rasterCount:2}}])assert.equal(ordinaryRasterOnlyOcrPlan({...fixture,...f}),false);
});

test('all exact independent embedded source owners are admitted regardless of former size/count budgets, with one canvas and no repeated OCR',async()=>{
 const {recognizeDirectEmbeddedImages}=await import('../src/direct-embedded-image-ocr.mjs');
 const input=Array.from({length:19},(_,operatorIndex)=>({width:10,height:10,operatorIndex,name:'image-'+operatorIndex,anchor:[operatorIndex*20,10,operatorIndex*20+10,20]}));
 // Two real source-dimension records exceed the former individual and page totals.
 const big=input.map((n,i)=>i<2?{...n,width:2100,height:2100}:n);
 const make=named=>({...base,inventory:{...inventory,rasterCount:named.length},list:{fnArray:named.map(()=>1)},raster:named.map(n=>n.anchor),named});
 assert.equal(directEmbeddedImageOcrPlan(make(big)).length,19);
 const plan=directEmbeddedImageOcrPlan(make(input));assert.equal(plan.length,19);
 let active=0,peak=0,reads=0,calls=0;
 const createCanvas=(w,h)=>{active++;peak=Math.max(peak,active);let width=w,height=h,pixels;
  return {get width(){return width;},set width(v){if(v===0&&width>0)active--;width=v;},get height(){return height;},set height(v){height=v;},getContext:()=>({createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),putImageData:f=>{pixels=f.data;},getImageData:()=>({data:pixels})})};};
 const readImage=async n=>{reads++;return {width:n.width,height:n.height,data:new Uint8Array(n.width*n.height*3).fill(255)};};
 const recognize=async()=>{calls++;return [{text:'VALVE',bbox:{x0:1,y0:1,x1:9,y1:9}}];};
 const rows=await recognizeDirectEmbeddedImages(plan,{readImage,createCanvas,recognize,current:()=>true});
 assert.equal(rows.length,19);assert.equal(reads,19);assert.equal(calls,19);assert.equal(peak,1);assert.equal(active,0);
 calls=0;assert.equal(await recognizeDirectEmbeddedImages(plan,{readImage:async n=>n.operatorIndex===18?null:readImage(n),createCanvas,recognize,current:()=>true}),null);assert.equal(calls,0);assert.equal(active,0);
 // Adjacent source strips are a single composed visual, not unrelated owners.
 const strips=[{...input[0],height:1,anchor:[0,0,10,1]},{...input[1],height:1,anchor:[0,1,10,2]}];
 assert.equal(directEmbeddedImageOcrPlan(make(strips)),null);
});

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
 const imageRegions=[{x:20,y:30,w:100,h:50}],textRegions=[{x:5,y:5,w:100,h:10}],fixture={ordinary:true,inventory,imageRegions,textRegions,width:500,height:300};
 assert.equal(ordinaryRasterOnlyOcrPlan(fixture),true);
 for(const f of [{ordinary:false},{textRegions:[]},{textRegions:[{x:25,y:33,w:10,h:10}]},{imageRegions:[]},{imageRegions:[{x:0,y:0,w:499,h:299}]},{inventory:{...inventory,vector:true}},{inventory:{...inventory,unboundRaster:true}},{inventory:{...inventory,annotationUnknown:true}},{inventory:{...inventory,rasterCount:2}}])assert.equal(ordinaryRasterOnlyOcrPlan({...fixture,...f}),false);
});

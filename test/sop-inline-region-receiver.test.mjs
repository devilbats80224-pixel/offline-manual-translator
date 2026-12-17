import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createRegionReceiver} from '../src/sop-region-receiver-20261217.mjs';
const page=1,id='synthetic-owner';
const valid={type:'sop:region-render:v1',id,request:'proof-1',page,rect:{x:.12,y:.1,w:.4,h:.2}};
test('wrong, out-of-range, or augmented message never opens the crop or OCR',async()=>{
 const tried=[];
 const receiver=createRegionReceiver({id,pageCount:()=>2,jobIsCurrent:()=>true,
  verifiedCrop:()=>tried.push('crop'),openOCR:()=>tried.push('ocr')});
 const bad=[{...valid,id:'foreign'},{...valid,page:3},{...valid,request:'x/y'},
  {...valid,rect:{...valid.rect,x:.9}},{...valid,text:'an untrusted external source'}];
 for(const m of bad)assert.equal(await receiver(m),null);
 assert.deepEqual(tried,[]);
});
test('no action on a proven graphic conflict or uncertain OCR',async()=>{
 let ocr=0,translate=0;
 const fixture={id,pageCount:()=>2,jobIsCurrent:()=>true,
  openOCR:async()=>{ocr++;return {recognize:async()=>[{text:'different',confidence:98}],close:async()=>{}};},
  translate:async()=>{translate++;}};
 const canvas={width:150,height:50};
 const unsafe=createRegionReceiver({...fixture,verifiedCrop:()=>({canvas,nativeText:'native',graphicsAbsent:false})});
 assert.equal((await unsafe(valid)).reason,'unverified-native-region');assert.equal(ocr,0);
 const selectable=createRegionReceiver({...fixture,verifiedCrop:()=>({canvas:{width:150,height:50},nativeText:'native',graphicsAbsent:true})});
 assert.equal((await selectable(valid)).reason,'native-ocr-disagree');assert.equal(ocr,1);assert.equal(translate,0);
});

import test from 'node:test';import assert from 'node:assert/strict';import {PDFDocument,PDFName,PDFRawStream,decodePDFRawStream} from 'pdf-lib';
import {encodeNativeUniformPalettePng} from '../src/native-uniform-palette-png.mjs';
const N=PDFName.of;
async function decode(png){
 const d=await PDFDocument.create({updateMetadata:false}),p=d.addPage([100,100]),image=await d.embedPng(png);p.drawImage(image,{x:0,y:0,width:10,height:10});await d.save({useObjectStreams:false});const raw=d.context.lookup(image.ref),mask=raw?.dict.lookup(N('SMask'));assert.ok(raw instanceof PDFRawStream&&mask instanceof PDFRawStream);
 return {rgb:decodePDFRawStream(raw).decode(),alpha:decodePDFRawStream(mask).decode()};
}
test('exact straight authored palette preserves every original alpha and only canonicalizes quantization-compatible uniform pixels',async()=>{
 for(const ink of ['#0070c0','#cc3366','#ff6600','#000000']){
  const rgb=ink.slice(1).match(/../g).map(x=>parseInt(x,16)),alpha=[0,1,2,32,127,192,254,255],pixels=new Uint8Array(alpha.length*4);
  for(const [i,a]of alpha.entries()){pixels.set(a?rgb.map(v=>Math.min(255,Math.round(Math.round(v*a/255)*255/a))):[123,99,77],i*4);pixels[i*4+3]=a;}
  const prior=pixels.slice(),png=encodeNativeUniformPalettePng({pixels,width:8,height:1,ink,current:()=>true});assert.ok(png,ink);
  const decoded=await decode(png);assert.deepEqual([...decoded.alpha],alpha);for(const [i,a]of alpha.entries())assert.deepEqual([...decoded.rgb.subarray(i*3,i*3+3)],a?rgb:[0,0,0]);assert.deepEqual(pixels,prior);
 }
 const mixed=new Uint8Array([0,112,192,255,255,0,0,255]);assert.equal(encodeNativeUniformPalettePng({pixels:mixed,width:2,height:1,ink:'#0070c0',current:()=>true}),null);
 for(const rgb of [[1,112,192],[0,111,192],[0,112,193]])assert.equal(encodeNativeUniformPalettePng({pixels:new Uint8Array([...rgb,255]),width:1,height:1,ink:'#0070c0',current:()=>true}),null,'opaque adjacent RGB must refuse');
 const empty=new Uint8Array(8);assert.equal(encodeNativeUniformPalettePng({pixels:empty,width:2,height:1,ink:'#0070c0',current:()=>true}),null);
 const good=new Uint8Array([0,112,192,255]);let calls=0;assert.equal(encodeNativeUniformPalettePng({pixels:good,width:1,height:1,ink:'#0070c0',current:()=>++calls<2}),null);
 let mutation=0;assert.equal(encodeNativeUniformPalettePng({pixels:good,width:1,height:1,ink:'#0070c0',current:()=>{if(++mutation===2)good[3]=127;return true;}}),null);
});

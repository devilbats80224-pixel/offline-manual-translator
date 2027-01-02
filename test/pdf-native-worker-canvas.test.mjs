import test from 'node:test';
import assert from 'node:assert/strict';
import {PDFDocument,rgb} from 'pdf-lib';
import {boundedNativeCanvasFactory} from '../src/pdf-native-worker-canvas.mjs';
test('pinned PDF.js paints an opaque page through the worker CanvasFactory API',async t=>{
 let canvas;try{canvas=await import('@napi-rs/canvas');}catch{t.skip('optional PDF.js canvas unavailable');return;}
 const {getDocument}=await import('pdfjs-dist/legacy/build/pdf.mjs');
 const pdf=await PDFDocument.create(),page=pdf.addPage([50,30]);
 page.drawRectangle({x:10,y:10,width:11,height:8,color:rgb(0,0,.6)});
 const raw=await pdf.save({useObjectStreams:false});
 const Factory=boundedNativeCanvasFactory(canvas.createCanvas);
 const task=getDocument({data:raw,CanvasFactory:Factory});
 try{
  const p=await (await task.promise).getPage(1),v=p.getViewport({scale:1}),output=canvas.createCanvas(50,30);
  await p.render({canvas:output,viewport:v,background:'white'}).promise;
  const rgba=output.getContext('2d');
  assert.deepEqual(Array.from(rgba.getImageData(2,2,1,1).data),[255,255,255,255]);
  assert.deepEqual(Array.from(rgba.getImageData(15,15,1,1).data),[0,0,153,255]);
 }finally{await task.destroy();}
});
test('no-alpha path requires a bounded live canvas and requests opaque sRGB context',()=>{
 const capture=[],make=(w,h)=>({width:w,height:h,getContext(kind,params){capture.push([kind,params]);return {valid:true};}});
 const Factory=boundedNativeCanvasFactory(make),x=new Factory(),c=make(30,20);
 assert.ok(x.getNoAlphaContext(c).valid);
 assert.deepEqual(capture,[['2d',{alpha:false,willReadFrequently:true}]]);
 assert.ok(x.getNoAlphaContext(make(4097,20)).valid,'representable long device canvas is not rejected');
 assert.throws(()=>x.getNoAlphaContext(make(Number.MAX_SAFE_INTEGER,20)),/geometry/u);
 const refusal=new (boundedNativeCanvasFactory(()=>({width:1,height:1,getContext(){return {};} })))();assert.throws(()=>refusal.create(4097,20),/unavailable/u);
 assert.throws(()=>x.reset({canvas:c},0,1),/geometry/u);
 const entry=x.create(20,20);x.destroy(entry);
 assert.equal(entry.canvas,null);
});

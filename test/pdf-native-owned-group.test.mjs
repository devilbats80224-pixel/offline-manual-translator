import test from 'node:test';
import assert from 'node:assert/strict';
import {proveIndependentNativeInkGroup} from '../src/pdf-native-owned-group.mjs';
const width=7,height=5,group=[1,1,5,4];
const paint=(points=[])=>{
 const rgba=new Uint8ClampedArray(width*height*4).fill(255);
 for(const [x,y,r,g,b] of points)rgba.set([r,g,b,255],(y*width+x)*4);
 return (x,y,w,h)=>{
  const out=new Uint8ClampedArray(4*w*h);
  for(let i=0;i<h;i++)out.set(rgba.subarray((width*(y+i)+x)*4,(width*(y+i)+x+w)*4),i*w*4);
  return out;
 };
};
const own=[[1,1,20,20,20],[2,1,20,20,20],[3,2,0,125,210]];
const foreign=[[3,1,23,23,23],[4,3,7,8,8],[6,4,0,0,0]];
function synthetic(ownInk=own,foreignInk=foreign,original=paint([...foreignInk,...ownInk]),omit=paint(foreignInk),oracle=paint(foreignInk)){
 return {width,height,group,original,owned:paint(ownInk),omitted:omit,retained:oracle};
}
test('same complete group can own adjacent shows with intersecting boxes, but strictly disjoint retained paint',()=>{
 assert.deepEqual(proveIndependentNativeInkGroup(synthetic()),{changed:3,retained:3});
});
test('not even one independently retained glyph pixel may collide with the group',()=>{
 assert.equal(proveIndependentNativeInkGroup(synthetic(own,[...foreign,[3,2,60,40,30]])),null);
});
test('foreign omissions, leakage outside parent group, or spurious source composition reject',()=>{
 assert.equal(proveIndependentNativeInkGroup(synthetic(own,foreign,undefined,paint([]))),null);
 assert.equal(proveIndependentNativeInkGroup(synthetic([...own,[0,0,20,20,20]],foreign)),null);
 assert.equal(proveIndependentNativeInkGroup(synthetic(own,foreign,paint([...foreign,...own,[2,3,0,0,0]]))),null);
 assert.equal(proveIndependentNativeInkGroup(synthetic([],foreign)),null);
});

test('a real reopened synthetic PDF rejects one foreign stroke in the grouped underline pixels',async()=>{
 const {PDFDocument,StandardFonts,rgb}=await import('pdf-lib');
 const {getDocument}=await import('pdfjs-dist/legacy/build/pdf.mjs');
 const {createCanvas}=await import('@napi-rs/canvas');
 const {fileURLToPath}=await import('node:url');
 const resources=fileURLToPath(new URL('../node_modules/pdfjs-dist/standard_fonts/',import.meta.url));
 async function fixture({own,foreign,collision}){
  const pdf=await PDFDocument.create(),p=pdf.addPage([110,70]);
  if(foreign){p.drawRectangle({x:78,y:42,width:3,height:9,color:rgb(.2,.22,.29)});
   if(collision)p.drawRectangle({x:30,y:39,width:2,height:1,color:rgb(0,0,0)});}
  if(own){
   const f=await pdf.embedFont(StandardFonts.Courier);
   p.drawText('WIPE A',{x:12,y:41,font:f,size:8});
   p.drawText('THEN B',{x:12,y:30,font:f,size:8});
   p.drawRectangle({x:29,y:39,width:8,height:1,color:rgb(0,.45,.8)});
  }
  const task=getDocument({data:await pdf.save({useObjectStreams:false}),standardFontDataUrl:resources});
  try{
   const p=await (await task.promise).getPage(1),v=p.getViewport({scale:2.7});
   const c=createCanvas(Math.ceil(v.width),Math.ceil(v.height)),g=c.getContext('2d');
   await p.render({canvas:c,canvasContext:g,viewport:v,background:'white'}).promise;
   return {w:c.width,h:c.height,read:(...rect)=>g.getImageData(...rect).data};
  }finally{await task.destroy();}
 }
 for(const collision of [false,true]){
  const original=await fixture({own:true,foreign:true,collision});
  const owned=await fixture({own:true,foreign:false,collision});
  const omitted=await fixture({own:false,foreign:true,collision});
  const retained=await fixture({own:false,foreign:true,collision});
  const result=proveIndependentNativeInkGroup({width:original.w,height:original.h,group:[28,55,140,113],
   original:original.read,owned:owned.read,omitted:omitted.read,retained:retained.read});
  if(collision)assert.equal(result,null);else assert.ok(result?.changed>50&&result.retained>50);
 }
});

import assert from 'node:assert/strict';
import test from 'node:test';
import {createCanvas} from '@napi-rs/canvas';
import {PDFDocument,PDFName,PDFRawStream,decodePDFRawStream,rgb,StandardFonts} from 'pdf-lib';
import {getDocument,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {encodeNativeStraightAlphaPng} from '../src/native-straight-alpha-png.mjs';
import {readReviewedSingletonPageAtScale,readReviewedSingletonHostPageAtScale} from '../src/pdf-native-display-replacement.mjs';
import {proveNativeLogicalRoleSourceInkRenderScale} from '../src/native-paragraph-physical-runtime.mjs';
const ink='#2c2e35',color=[44,46,53],N=PDFName.of;
const open=(bytes,disableFontFace)=>getDocument({data:bytes,disableFontFace,useSystemFonts:true,isEvalSupported:false,verbosity:VerbosityLevel.ERRORS});
async function embed(png,placement={x:24.25,y:27.5,width:160,height:16}){
 const d=await PDFDocument.create(),page=d.addPage([220,70]);let ref;
 if(png){const image=await d.embedPng(png);ref=image.ref;page.drawImage(image,placement);}
 return {bytes:await d.save({useObjectStreams:false}),ref};
}
async function decoded(bytes,ref){
 const d=await PDFDocument.load(bytes),image=d.context.lookup(ref);assert.ok(image instanceof PDFRawStream);
 const alpha=d.context.lookup(image.dict.get(N('SMask')));assert.ok(alpha instanceof PDFRawStream);
 return {rgb:decodePDFRawStream(image).decode(),alpha:decodePDFRawStream(alpha).decode()};
}
function glyph(){
 const width=640,height=64,c=createCanvas(width,height),g=c.getContext('2d',{willReadFrequently:true});
 g.font='48px "PingFang TC","Microsoft JhengHei","Noto Sans CJK TC",sans-serif';g.fillStyle=ink;g.textBaseline='alphabetic';g.fillText('受控字形測試',12,48);
 const rgba=g.getImageData(0,0,width,height).data;return {width,height,c,rgba};
}
test('straight PNG, actual PDF image and soft mask preserve exact ink plus original optical alpha',async()=>{
 const {width,height,c,rgba}=glyph();try{
  const originalAlpha=Uint8Array.from({length:width*height},(_,i)=>rgba[4*i+3]);assert.ok(originalAlpha.some(v=>v===255)&&originalAlpha.some(v=>v>0&&v<255));
  const old=await embed(c.toBuffer('image/png')),fresh=await encodeNativeStraightAlphaPng({rgba,width,height,ink});assert.ok(fresh);
  const next=await embed(fresh),prior=await decoded(old.bytes,old.ref),after=await decoded(next.bytes,next.ref);
  assert.deepEqual(after.alpha,originalAlpha);assert.ok(after.rgb.every((v,i)=>v===color[i%3]));
  assert.deepEqual(prior.alpha,originalAlpha);assert.ok(prior.rgb.some((v,i)=>prior.alpha[Math.floor(i/3)]>0&&v!==color[i%3]),'old canvas PNG demonstrably changes edge ink');
 }finally{c.width=c.height=1;}
});
test('actual independent native PDF renderer: old canvas target rejects, exact alpha-only target retains existing strict mixture',async()=>{
 const {width,height,c,rgba}=glyph();try{
  const old=await embed(c.toBuffer('image/png')),next=await embed(await encodeNativeStraightAlphaPng({rgba,width,height,ink})),clean=await embed(null);
  const originalDoc=await PDFDocument.create(),page=originalDoc.addPage([220,70]),font=await originalDoc.embedFont(StandardFonts.Helvetica);
  page.drawText('Original source', {x:30,y:31,size:11,font,color:rgb(...color.map(v=>v/255))});
  const original=await originalDoc.save({useObjectStreams:false});
  for(const [mode,read] of [['outline',readReviewedSingletonPageAtScale],['default',readReviewedSingletonHostPageAtScale]]){
   let oldFailures=0;
   for(const scale of [1,1.8,2.7,4,5]){
    const pages=[];for(const b of [original,clean.bytes,old.bytes,old.bytes,next.bytes,next.bytes])pages.push(await read(bytes=>open(bytes,mode==='outline'),b,1,createCanvas,undefined,scale));
    assert.ok(pages.every(Boolean));const proof=prior=>{const stages=[],result=proveNativeLogicalRoleSourceInkRenderScale({original:pages[0].renders[0],clean:pages[1].renders[0],expected:pages[prior?2:4].renders[0],candidate:pages[prior?3:5].renders[0],scopes:[[20,25,188,48]],used:[true],protectedSource:[]},[ink],s=>stages.push(s));return {result,reason:stages.at(-1)};};
    const prior=proof(true),current=proof(false);assert.ok(current.result,'new strict '+mode+' '+scale+': '+current.reason);
    if(!prior.result){assert.equal(prior.reason,'target-ink-mixture');oldFailures++;}
   }
   assert.ok(oldFailures>0,'old actual '+mode+' strict failure must be reproduced');
  }
 }finally{c.width=c.height=1;}
});
test('bounds / unknown ink / detached or stale alpha fail closed',async()=>{
 const rgba=new Uint8ClampedArray([1,2,3,255,4,5,6,0]);const opts={rgba,width:2,height:1,ink};
 assert.ok(await encodeNativeStraightAlphaPng(opts));
 for(const change of [{width:3},{height:401},{ink:'#2C2E35'},{ink:'rgb(44,46,53)'},{rgba:new Uint8Array(rgba)},{rgba:new Uint8ClampedArray(8)}])assert.equal(await encodeNativeStraightAlphaPng({...opts,...change}),null);
 const controller=new AbortController();controller.abort();assert.equal(await encodeNativeStraightAlphaPng({...opts,signal:controller.signal}),null);
 const pending=encodeNativeStraightAlphaPng(opts);rgba[3]=128;assert.equal(await pending,null);
});

test('own typed-array aliases and accessors are refused before invocation, including late mutation',async()=>{
 const opts={rgba:new Uint8ClampedArray([1,2,3,255,4,5,6,0]),width:2,height:1,ink};let calls=0;
 for(const key of ['buffer','length','byteOffset','byteLength','slice','subarray','some','every','set','constructor',Symbol.iterator]){
  const bad=opts.rgba.slice();Object.defineProperty(bad,key,{configurable:true,get(){calls++;return key==='buffer'?opts.rgba.buffer:()=>bad;}});
  assert.equal((await encodeNativeStraightAlphaPng({...opts,rgba:bad}))===null,true,'own '+String(key)+' must reject');assert.equal(calls,0,'own accessor must not run');
 }
 assert.equal(calls,0);
 const alias=opts.rgba.slice();Object.defineProperty(alias,'slice',{value:()=>{calls++;return alias;}});
 assert.equal((await encodeNativeStraightAlphaPng({...opts,rgba:alias}))===null,true);assert.equal(calls,0);
 const pending=encodeNativeStraightAlphaPng(opts);Object.defineProperty(opts.rgba,'buffer',{configurable:true,get(){calls++;return new ArrayBuffer(8);}});
 assert.equal((await pending)===null,true);assert.equal(calls,0);
});

import assert from 'node:assert/strict';
import test from 'node:test';
import {createCanvas} from '@napi-rs/canvas';
import {createHash} from 'node:crypto';
import {appendNativeLogicalRoleImageOperators} from '../src/pdf-native-chinese-carrier.mjs';
import {prepareNativeAuthoredColorWitness} from '../src/native-authored-color-witness.mjs';
import {PDFDocument,PDFName,PDFRawStream,decodePDFRawStream,rgb,StandardFonts} from 'pdf-lib';
import {getDocument,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {encodeNativeStraightAlphaPng} from '../src/native-straight-alpha-png.mjs';
import {readPage,readReviewedSingletonPageAtScale,readReviewedSingletonHostPageAtScale} from '../src/pdf-native-display-replacement.mjs';
import {proveNativeLogicalRoleSourceInkRenderScale,proveNativeReviewedDamagedCompositorScale} from '../src/native-paragraph-physical-runtime.mjs';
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
test('actual independent native PDF renderer: exact decoded authored ink and same-alpha footprint survive renderer rounding without relaxing legacy mixture',async()=>{
 const {width,height,c,rgba}=glyph();try{
  const H=b=>createHash('sha256').update(b).digest('hex');
  const d=await PDFDocument.create(),p=d.addPage([220,70]);p.drawRectangle({x:2,y:2,width:8,height:8,color:rgb(.2,.3,.4)});const clean=await d.save({useObjectStreams:false});
  const tile={width,height,x:24.25,y:27.5,drawWidth:160,drawHeight:16,ink,alpha:Uint8Array.from({length:width*height},(_,i)=>rgba[4*i+3])};
  const make=async png=>{const doc=await PDFDocument.load(clean,{updateMetadata:false,throwOnInvalidObject:true}),page=doc.getPage(0),image=await doc.embedPng(png);assert.ok(appendNativeLogicalRoleImageOperators(doc,page,[{image,x:tile.x,y:tile.y,width:tile.drawWidth,height:tile.drawHeight}]));return doc.save({useObjectStreams:false});};
  const old=await make(c.toBuffer('image/png')),fresh=await make(await encodeNativeStraightAlphaPng({rgba,width,height,ink})),wrong=await make(await encodeNativeStraightAlphaPng({rgba,width,height,ink:'#2c2e36'}));
  const altered=rgba.slice(),changed=tile.alpha.findIndex(v=>v>0);assert.ok(changed>=0);altered[changed*4+3]=0;
  const wrongAlpha=await make(await encodeNativeStraightAlphaPng({rgba:altered,width,height,ink}));
  const foreignDoc=await PDFDocument.load(fresh,{updateMetadata:false,throwOnInvalidObject:true});foreignDoc.getPage(0).drawRectangle({x:205,y:4,width:4,height:4,color:rgb(.8,.2,.3)});const foreign=await foreignDoc.save({useObjectStreams:false});
  const args={clean,cleanSha:H(clean),actualVisible:fresh,actualVisibleSha:H(fresh),pageNumber:1,tiles:[tile],current:()=>true};
  const authored=await prepareNativeAuthoredColorWitness(args);assert.ok(authored?.current());assert.equal(authored.actual[0].alphaSHA,H(tile.alpha));
  for(const bad of [old,wrong,wrongAlpha,foreign])assert.equal(await prepareNativeAuthoredColorWitness({...args,actualVisible:bad,actualVisibleSha:H(bad)}),null,'incorrect decoded raw color/alpha or foreign geometry cannot enter the authored proof');
  const originalDoc=await PDFDocument.load(clean,{updateMetadata:false,throwOnInvalidObject:true}),page=originalDoc.getPage(0),font=await originalDoc.embedFont(StandardFonts.Helvetica);
  page.drawText('Original source',{x:30,y:31,size:11,font,color:rgb(...color.map(v=>v/255))});const original=await originalDoc.save({useObjectStreams:false});
  for(const [mode,read] of [['outline',readReviewedSingletonPageAtScale],['default',readReviewedSingletonHostPageAtScale]]){
   let correctRawLegacyFailures=0;
   for(const scale of [1,1.5,1.8,2.7,4,5]){
    assert.ok(authored.current());
    const pages=[];for(const b of [original,clean,old,old,fresh,fresh,authored.expected,authored.mask,wrong]){const openMode=bytes=>open(bytes,mode==='outline');if(scale===1.5){assert.equal(await read(openMode,b,1,createCanvas,undefined,scale),null,'restricted singleton reader must not accept the ordinary 1.5 scale');const ordinary=await readPage(openMode,b,1,createCanvas,undefined,mode==='default',true);pages.push(ordinary&&{renders:[ordinary.renders[1]]});}else pages.push(await read(openMode,b,1,createCanvas,undefined,scale));}
    assert.ok(pages.every(Boolean));const frames=pages.map(p=>p.renders[0]);const [o,z,oldA,oldB,v,f,e,m,wrongFrame]=frames,scopes=[[20,25,188,48]],protectedSource=[[2,2,10,10]],used=[true];
    const legacy=(expected,candidate)=>{const stages=[],result=proveNativeLogicalRoleSourceInkRenderScale({original:o,clean:z,expected,candidate,scopes,used,protectedSource},[ink],s=>stages.push(s));return {result,reason:stages.at(-1)};};
    const prior=legacy(oldA,oldB),strict=legacy(v,f);
    if(!prior.result)assert.equal(prior.reason,'target-ink-mixture');
    if(scale===1||scale===1.5)assert.ok(strict.result,'actual legacy scale one stays strict');else if(!strict.result){assert.equal(strict.reason,'target-ink-mixture','legacy predicate remains strict; only genuine authored path may succeed');correctRawLegacyFailures++;}
    const stage=[],proof=proveNativeReviewedDamagedCompositorScale({original:o,clean:z,expected:e,candidate:f,scopes,used,protectedSource},[ink],{visible:v,mask:m},s=>stage.push(s));
    assert.ok(proof,'actual independent raw authored proof '+mode+' '+scale+': '+stage.at(-1));assert.equal(proof.exteriorChanged,0);assert.equal(proof.protectedChanged,0);
    assert.equal(proveNativeReviewedDamagedCompositorScale({original:o,clean:z,expected:e,candidate:wrongFrame,scopes,used,protectedSource},[ink],{visible:v,mask:m}),null,'actual wrong authored color held');
    assert.ok(authored.current());
   }
   // A corrupted premultiplied foreground can happen to land within legacy
   // mixture tolerance on some renderers; its independently decoded raw
   // witness was already rejected above. Require real *correct* authored
   // pixels to demonstrate the legacy limit at a measured scale, while
   // the complete independent authored proof passes every scale.
   assert.ok(correctRawLegacyFailures>0,'actual correct '+mode+' raw ink must reproduce the strict legacy limit');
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

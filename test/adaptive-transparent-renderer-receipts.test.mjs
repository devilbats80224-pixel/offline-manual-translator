import test from 'node:test';
import assert from 'node:assert/strict';
import {createAdaptiveTransparentRendererReceipts} from '../src/adaptive-transparent-renderer-receipts.mjs';
import {PDFDocument,PDFName} from 'pdf-lib';
import {bindAdaptiveTransparentTargetClip,readAdaptiveTransparentTargetCoverage,exactAdaptiveUniformMaskDecodeIdentity} from '../src/pdf-native-display-replacement.mjs';
const setup=()=>{
 const w=8,h=8,point=(x,y)=>[x,y],scope=[1,1,6,6],background=[255,255,255,255],owner={},policy={},target='正確文字',row=0;
 const white=new Uint8ClampedArray(w*h*4).fill(255),transparent=new Uint8ClampedArray(w*h*4);
 for(let y=1;y<6;y++)for(let x=1;x<6;x++){let k=(y*w+x)*4;transparent.set([0,112,192,192],k);white.set([63,147,208,255],k);}
 const frame=pixels=>({w,h,point,pixels}),baseline=frame(new Uint8ClampedArray(w*h*4).fill(255)),raw=frame(white.slice()),replayed=white.slice();
 let valid=true;const current=()=>valid,bind={frame:raw,baseline,white,transparent,replayed,scope,background,owner,policy,target,row,current},args={frame:raw,baseline,scope,background,owner,policy,target,row};
 return {bind,args,baseline,raw,frame,scope,white,transparent,replayed,setCurrent:v=>valid=v};
};
test('private renderer receipt exact byte replay, alpha union and true clip; unrelated factory has no product authority',()=>{
 const a=setup(),m=createAdaptiveTransparentRendererReceipts();assert.ok(m.mint(a.bind));
 const c=m.consume(a.args);assert.ok(c.current());assert.equal(c.alphaAt(9),192/255);assert.equal(c.alphaAt(0),0);
 assert.equal(readAdaptiveTransparentTargetCoverage(a.args),null);
 const clip=a.frame(a.raw.pixels.slice());assert.ok(m.bindClip({raw:a.raw,frame:clip,baseline:a.baseline,scope:a.scope}));
 assert.ok(m.consume({...a.args,frame:clip}).current());assert.equal(bindAdaptiveTransparentTargetClip({raw:a.raw,frame:clip,baseline:a.baseline,scope:a.scope}),false);
 assert.equal(m.consume({...a.args,frame:a.frame(a.raw.pixels.slice())}),null);
 for(const change of [{baseline:a.frame(a.baseline.pixels.slice())},{owner:{}},{policy:{}},{row:1},{target:'錯誤'},{scope:[0,0,6,6]},{background:[254,255,255,255]}])assert.equal(m.consume({...a.args,...change}),null);
});
test('renderer receipt rejects altered white replay, unsupported alpha, geometry, changed clip, and thin rows',()=>{
 for(const change of [
  a=>{a.replayed[0]--},a=>{a.transparent[9*4+3]=0},a=>{a.transparent[3]=128},a=>{a.white[9*4]--},a=>{a.raw.pixels[9*4]--},a=>{a.bind.scope=[0,0,5,5]},a=>{for(let i=3;i<a.transparent.length;i+=4)if(a.transparent[i])a.transparent[i]=191}
 ]){const a=setup();change(a);assert.equal(createAdaptiveTransparentRendererReceipts().mint(a.bind),false);}
 const a=setup(),m=createAdaptiveTransparentRendererReceipts();assert.ok(m.mint(a.bind));
 const clip=a.frame(a.raw.pixels.slice());clip.pixels[9*4]--;assert.equal(m.bindClip({raw:a.raw,frame:clip,baseline:a.baseline,scope:a.scope}),false);
 assert.equal(m.bindClip({raw:a.raw,frame:a.frame(a.raw.pixels.slice()),baseline:a.baseline,scope:[1,1,5,6]}),false);
});
test('stale and observed mutation ABA stay rejected on exact raw and derived receipts',()=>{
 for(const mutate of [
  a=>{a.setCurrent(false);return()=>a.setCurrent(true);},
  a=>{a.raw.w=7;return()=>a.raw.w=8;},
  a=>{a.baseline.h=7;return()=>a.baseline.h=8;},
  a=>{const n=a.raw.pixels[9*4];a.raw.pixels[9*4]--;return()=>a.raw.pixels[9*4]=n;},
  a=>{const n=a.baseline.pixels[0];a.baseline.pixels[0]--;return()=>a.baseline.pixels[0]=n;}
 ]){const a=setup(),m=createAdaptiveTransparentRendererReceipts();assert.ok(m.mint(a.bind));const c=m.consume(a.args);assert.ok(c.current());const un=mutate(a);assert.equal(c.current(),false);un();assert.equal(c.current(),false);assert.equal(m.consume(a.args),null);}
});

test('only absent or exact numeric grayscale SMask identity decode is accepted',async()=>{const d=await PDFDocument.create(),a=v=>d.context.obj(v);assert.equal(exactAdaptiveUniformMaskDecodeIdentity(undefined),true);assert.equal(exactAdaptiveUniformMaskDecodeIdentity(a([0,1])),true);for(const v of [a([1,0]),a([0,.5]),a([0,1,0,1]),a([0]),a([0,1.00001]),PDFName.of('Identity'),[0,1]])assert.equal(exactAdaptiveUniformMaskDecodeIdentity(v),false);});

test('exact renderer replay with a short visible native footprint remains current without a pixel-count minimum',()=>{
 const a=setup();a.transparent.fill(0);a.white.fill(255);a.raw.pixels.fill(255);a.replayed.fill(255);
 for(const i of [9,10]){a.transparent.set([0,112,192,192],i*4);for(const b of [a.white,a.raw.pixels,a.replayed])b.set([63,147,208,255],i*4);}
 const m=createAdaptiveTransparentRendererReceipts();assert.equal(m.mint(a.bind),true);assert.ok(m.consume(a.args)?.current());
 a.raw.pixels[0]--;assert.equal(m.consume(a.args),null);
});

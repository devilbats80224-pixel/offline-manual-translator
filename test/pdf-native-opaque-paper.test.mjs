import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {PDFDocument,PDFName,PDFRawStream} from 'pdf-lib';
import {prepareOpaqueRasterCandidate,projectedPaperPatch,proveOpaqueNativePatch,writeOpaqueNativePatch,makeFractionalOpaqueInkReference} from '../src/pdf-native-opaque-paper.mjs';
import {deriveBrowserNativeRow} from '../src/pdf-native-browser-transcript.mjs';
import {prepareNativeInkGroupForReview} from '../src/pdf-native-row-span-pilot.mjs';
import {writeNativeStageOmission} from '../src/pdf-native-reopen-bridge.mjs';
import {makeNativeWorkerBrowserFixture,nativeWorkerFixturePlan} from './native-worker-browser-fixture.mjs';

const sha=b=>createHash('sha256').update(b).digest('hex');
const fakePixel={scope:[90,641,105,648],samplesPerPoint:4,width:60,height:28};
function foreground(){
 const rgba=new Uint8ClampedArray(4*fakePixel.width*fakePixel.height);
 for(let y=16;y<24;y++)for(let x=8;x<32;x++)rgba.set([25,30,150,180],4*(y*fakePixel.width+x));
 return {...fakePixel,rgba};
}
test('tight opacity has no padding, preserves the exact native plane and validates the scale projection',()=>{
 const p=prepareOpaqueRasterCandidate(foreground());assert.ok(p);
 assert.deepEqual(p.rect,[92,642,98,644]);
 assert.equal(p.rgb.length,p.width*p.height*3);
 assert.deepEqual(Array.from(p.rgb.slice(0,3)),[93,96,181]);
 const viewport={convertToViewportPoint:(x,y)=>[1.8*x,1.8*(792-y)]};
 assert.deepEqual(projectedPaperPatch({viewport,rect:p.rect,width:1102,height:1426}),[165,266,177,270]);
 assert.equal(prepareOpaqueRasterCandidate({...foreground(),width:55}),null);
});
const N=PDFName.of;
test('independent retained painter permits exact opaque RGB only on white and rejects foreign ink',async t=>{
 let canvas;try{canvas=await import('@napi-rs/canvas');}catch{t.skip('optional PDF.js canvas unavailable');return;}
 const {getDocument,OPS}=await import('pdfjs-dist/legacy/build/pdf.mjs');
 const {plan,allPageUnits}=nativeWorkerFixturePlan(),open=(data,options={})=>getDocument({data,...options});
 const createCanvas=canvas.createCanvas;
 async function protectedInput(foreignInk){
  const source=new Uint8Array(await makeNativeWorkerBrowserFixture('A',{foreignInk})),sourceSha=sha(source);
  const native=await deriveBrowserNativeRow({source,sourceSha,plan,allPageUnits,open,createCanvas,OPS});
  assert.ok(native,'same actual independent raw/worker transcript');
  const {proof,underline}=native;
  const profile={sourceSha,pageNumber:1,streamRef:proof.streamRef,receipt:{...proof.receipt,underline:underline.underline},
   native:proof.native,graphics:proof.graphics,nearby:proof.nearby,nativeUnderline:underline.nativeUnderline};
  const replacement=await prepareNativeInkGroupForReview({...profile,decodedBytes:native.decodedBytes});
  assert.ok(replacement);
  const decodedSha=sha(Buffer.from(replacement,'latin1'));
  const bytes=await writeNativeStageOmission({source,profile,replacement,decodedSha});
  assert.ok(bytes);
  return {source,profile,omission:{status:'isolated-review-only',bytes,binding:{sourceSha,draftSha:sha(bytes),
   decodedSha,streamRef:proof.streamRef,pageNumber:1}},foreground:foreground(),open,createCanvas};
 }
 const safe=await protectedInput(false),receipt=await proveOpaqueNativePatch(safe);
 assert.ok(receipt);
 const freshInput={receipt,pageNumber:receipt.pageNumber,sourceSha:receipt.sourceSha,omissionSha:receipt.omissionSha,viewBox:[0,0,612,792]};
 assert.equal(await makeFractionalOpaqueInkReference({...freshInput,receipt:{...receipt}}),null);
 assert.equal(await makeFractionalOpaqueInkReference({...freshInput,viewBox:[1,0,612,792]}),null);
 const controller=new AbortController();controller.abort();
 assert.equal(await makeFractionalOpaqueInkReference({...freshInput,signal:controller.signal}),null);
 const fresh=await makeFractionalOpaqueInkReference(freshInput);
 assert.ok(fresh);assert.deepEqual(fresh.rect,receipt.rect);
 const freshDoc=open(fresh.bytes.slice());
 try{
  const page=await(await freshDoc.promise).getPage(1);
  assert.deepEqual(page.view,[0,0,612,792]);
  assert.equal((await page.getTextContent()).items.length,0,'fresh ink reference must not reuse original or final PDF text');
 }finally{await freshDoc.destroy();}
 assert.equal(await writeOpaqueNativePatch({...receipt}),null);
 const result=await writeOpaqueNativePatch(receipt);
 assert.ok(result);
 const doc=await PDFDocument.load(result),page=doc.getPage(0);
 const x=page.node.Resources().lookup(N('XObject')),images=x.keys().map(k=>x.lookup(k)).filter(v=>v instanceof PDFRawStream);
 assert.equal(images.length,1);
 const opaque=images[0].dict;
 assert.equal(String(opaque.get(N('ColorSpace'))),'/DeviceRGB');
 assert.equal(opaque.has(N('SMask')),false);assert.equal(opaque.has(N('Mask')),false);
 function capture(b){
  const task=open(b.slice());
  return (async()=>{try{const p=await (await task.promise).getPage(1),v=p.getViewport({scale:1.8});
   const c=createCanvas(Math.ceil(v.width),Math.ceil(v.height));
   await p.render({canvas:c,viewport:v,background:'white'}).promise;
   return c;
  }finally{await task.destroy();}})();
 }
 const b=await capture(safe.omission.bytes),a=await capture(result);
 const left=b.getContext('2d').getImageData(0,0,b.width,b.height).data,right=a.getContext('2d').getImageData(0,0,a.width,a.height).data;
 let changed=0;
 for(let i=0;i<left.length;i+=4){
  if([0,1,2,3].every(j=>left[i+j]===right[i+j]))continue;
  const x=i/4%b.width,y=Math.floor(i/4/b.width);
  assert.ok(x>=165&&x<177&&y>=266&&y<270);
  assert.equal(right[i+3],255);changed++;
 }
 assert.ok(changed>0);
 const foreign=await protectedInput(true);
 assert.equal(await proveOpaqueNativePatch(foreign),null);
});

test('single-pass paper witness cannot seal after partial, out-of-order or stale omission evidence',async()=>{
 const {beginOpaqueNativePaperWitness,readGuardedOpaqueVisible}=await import('../src/pdf-native-opaque-paper.mjs');
 const profile={sourceSha:'a'.repeat(64),pageNumber:1,streamRef:'6 0 R',receipt:{sourceRect:[90,641,105,648]},nearby:[]};
 const witness=beginOpaqueNativePaperWitness({foreground:foreground(),profile});
 assert.ok(witness);
 const allWhite=(x,y,w,h)=>new Uint8Array(w*h*4).fill(255);
 const layer={scale:1,paperPixels:[10,10,12,12],retained:allWhite,omitted:allWhite,binding:{sourceSha:profile.sourceSha,pageNumber:1,streamRef:profile.streamRef}};
 assert.equal(witness.check(layer),true);
 assert.equal(await witness.finish({status:'isolated-review-only',proofs:[{scale:1,changed:1}]}),null);
 assert.equal(witness.check({...layer,scale:4}),false);
 assert.equal(witness.check({...layer,scale:1.8}),false);
 assert.equal(readGuardedOpaqueVisible({mode:'verified-opaque-visible'},profile),null);
 const noPaper=beginOpaqueNativePaperWitness({foreground:foreground(),profile});
 assert.equal(noPaper.check({...layer,retained:(x,y,w,h)=>new Uint8Array(w*h*4).fill(254)}),false);
});

test('unbranded same-function paper claims still require both independent white reads; genuine current transitive layer may read once',async()=>{
 const {beginOpaqueNativePaperWitness}=await import('../src/pdf-native-opaque-paper.mjs');
 const {captureNativeTransitiveScale,bindExactTransitiveLayer}=await import('../src/pdf-native-transitive-scale.mjs');
 const profile={sourceSha:'a'.repeat(64),pageNumber:1,streamRef:'6 0 R',receipt:{sourceRect:[90,641,105,648]},nearby:[]};
 const binding=Object.freeze({sourceSha:profile.sourceSha,pageNumber:1,streamRef:profile.streamRef});
 let calls=0;
 const changing=(x,y,w,h)=>new Uint8Array(w*h*4).fill(++calls===1?255:254);
 const raw={scale:1,paperPixels:[2,2,4,4],retained:changing,omitted:changing,binding};
 assert.equal(beginOpaqueNativePaperWitness({foreground:foreground(),profile}).check(raw),false);assert.equal(calls,2);
 const width=12,height=12,group=[1,1,9,9];
 const createCanvas=(w,h)=>({width:w,height:h,getContext(){return {getImageData:(x,y,w,h)=>{const data=new Uint8ClampedArray(w*h*4).fill(255);if(this.ink&&x<=5&&x+w>5&&y<=5&&y+h>5)data.set([0,0,0,255],((5-y)*w+5-x)*4);return {data};}};}});
 const planes=[true,true,false,false].map(ink=>({viewport:{width,height},page:{render({canvas}){canvas.ink=ink;return {promise:Promise.resolve()};}}}));
 const cap=await captureNativeTransitiveScale({planes,width,height,group,mode:'ownership',scale:1,binding,createCanvas});
 assert.ok(cap);assert.equal(cap.stats().peakAppCanvases,1);
 const [original,owned,omitted,retained]=cap.readers;
 const layer=bindExactTransitiveLayer(cap,{original,owned,omitted,retained,width,height,group,binding,scale:1,paperPixels:[2,2,4,4]});assert.ok(layer);
 let before=cap.stats().elidedInteriorBaselineReads;
 assert.equal(beginOpaqueNativePaperWitness({foreground:foreground(),profile}).check(layer),true);assert.equal(cap.stats().elidedInteriorBaselineReads,before+1);
 // A shallow copied layer has no private proof brand, even with identical fields.
 before=cap.stats().elidedInteriorBaselineReads;
 assert.equal(beginOpaqueNativePaperWitness({foreground:foreground(),profile}).check({...layer}),true);assert.equal(cap.stats().elidedInteriorBaselineReads,before+2);
 cap.close();assert.equal(beginOpaqueNativePaperWitness({foreground:foreground(),profile}).check(layer),false);
});

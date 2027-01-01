import test from 'node:test';
import assert from 'node:assert/strict';
import {PDFDocument,PDFName,StandardFonts} from 'pdf-lib';
import {getDocument,OPS} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {createCanvas as nodeCanvas} from '@napi-rs/canvas';
import {fileURLToPath} from 'node:url';
import {prepareScopedNativeReplacement} from '../src/pdf-native-scoped-replacement.mjs';
const N=PDFName.of;
const open=data=>getDocument({data,standardFontDataUrl:fileURLToPath(new URL('../node_modules/pdfjs-dist/standard_fonts/',import.meta.url)),isEvalSupported:false,disableFontFace:true,useSystemFonts:false});
const createCanvas=(w,h)=>{
 const c=nodeCanvas(w,h);c.toBlob=fn=>c.encode('png').then(x=>fn(new Blob([x],{type:'image/png'})),()=>fn(null));return c;
};
const original='Fig 6: Dampened 280 grit diamond ScrubPAD';
const localized='圖 6：已沾濕的 280 grit 鑽石研磨墊（diamond ScrubPAD）。';
async function fixture(){
 const doc=await PDFDocument.create(),p=doc.addPage([350,180]),s=doc.addPage([350,180]),f=await doc.embedFont(StandardFonts.Courier);
 p.node.setFontDictionary(N('Courier'),f.ref);s.node.setFontDictionary(N('Courier'),f.ref);
 const first='BT /Courier 10 Tf 1 0 0 1 20 140 Tm (UNCHANGED) Tj ET\nBT /Courier 10 Tf 1 0 0 1 20 120 Tm ('+original+') Tj ET\nBT /Courier 10 Tf 1 0 0 1 20 80 Tm ';
 const second='('+original+') Tj ET\n';
 p.node.set(N('Contents'),doc.context.obj([first,second].map(v=>doc.context.register(doc.context.flateStream(v)))));
 s.node.set(N('Contents'),doc.context.register(doc.context.flateStream('BT /Courier 10 Tf 1 0 0 1 20 80 Tm ('+original+') Tj ET')));
 return await doc.save({useObjectStreams:false});
}
test('approved translated captions must visibly paint and reopen as Chinese without removing the sibling duplicate',async()=>{
 const source=await fixture(),scope=[19,76,297,93],placement={x:20,y:80,size:10};
 const input={source,pageNumber:1,scope,placement,open,OPS,createCanvas,kind:'caption',original,localized};
 assert.equal(await prepareScopedNativeReplacement({...input,localized:localized.replace('280','1280')}),null);
 const approved=await prepareScopedNativeReplacement(input);
 assert.ok(approved);
 assert.deepEqual(approved.binding.changes.map(v=>v.scale),[1,1.5]);
 const q=open(approved.bytes);try{
  const d=await q.promise;
  assert.equal(d.numPages,2);
  const p=(await (await d.getPage(1)).getTextContent()).items;
  assert.equal(p.filter(r=>r.str===localized).length,1);
  assert.deepEqual(p.filter(r=>r.str===original).map(r=>r.transform[5]),[120]);
  assert.ok(p.some(r=>r.str==='UNCHANGED'));
  assert.equal((await (await d.getPage(2)).getTextContent()).items[0].str,original);
 }finally{await q.destroy();}
});

test('a wide approved Chinese caption stays complete inside the owned source box without a line-count gate',async()=>{
 const doc=await PDFDocument.create(),p=doc.addPage([275,180]),f=await doc.embedFont(StandardFonts.Courier);
 p.node.setFontDictionary(N('Courier'),f.ref);
 const raw='BT /Courier 10 Tf 1 0 0 1 20 110 Tm (Fig 6: Dampened 280) Tj ET\n'+
  'BT /Courier 10 Tf 1 0 0 1 20 96 Tm (grit diamond ScrubPAD) Tj ET\n';
 p.node.set(N('Contents'),doc.context.register(doc.context.flateStream(raw)));
 const source=await doc.save({useObjectStreams:false}),scope=[19,92,153,121];
 const result=await prepareScopedNativeReplacement({source,pageNumber:1,scope,placement:{x:20,y:110,size:10},open,OPS,createCanvas,kind:'caption',original,localized});
 assert.ok(Boolean(result));
 const check=open(result.bytes);
 try{
  const layer=await (await (await check.promise).getPage(1)).getTextContent();
  const chinese=layer.items.filter(r=>/\p{Script=Han}/u.test(r.str));
  assert.ok(chinese.length>=1);
  assert.equal(layer.items.map(r=>r.str).join('').replace(/\s/gu,''),localized.replace(/\s/gu,''));
 }finally{await check.destroy();}
});

test('late neighboring paint can touch only a proven top-margin sliver, never the native pixels or their halo',async()=>{
 const {verifyScopedSaveAfterPaint}=await import('../src/pdf-native-scoped-layout.mjs');
 const {rgb}=await import('pdf-lib');
 const source=await fixture(),scope=[19,76,297,93],placement={x:20,y:80,size:10};
 const result=await prepareScopedNativeReplacement({source,pageNumber:1,scope,placement,open,OPS,createCanvas,
  kind:'caption',original,localized});
 assert.ok(Boolean(result));
 const draw=async y=>{
  const pdf=await PDFDocument.load(result.bytes);
  pdf.getPage(0).drawRectangle({x:42,y,width:19,height:.8,color:rgb(0,0,0)});
  return await pdf.save();
 };
 const failures=[];
 const input={original:source,candidate:result.bytes,pageNumber:1,scopes:[scope],open,createCanvas,onFailure:v=>failures.push(v)};
 assert.equal(await verifyScopedSaveAfterPaint({...input,output:await draw(92)}),true);
 assert.deepEqual(failures,[]);
 assert.equal(await verifyScopedSaveAfterPaint({...input,output:await draw(82)}),false);
 assert.equal(failures.length,1);
 assert.equal(failures[0].reason,'scope-body-pixel');
 assert.deepEqual(Object.keys(failures[0]).sort(),['col','reason','row','scale','scope']);
 assert.ok(failures[0].row>=Math.ceil(3*failures[0].scale)&&Number.isSafeInteger(failures[0].col));
 assert.equal(failures[0].scope,0);
});

test('scoped native paint rejects an empty or shared missing-glyph mask before emitting PDF',async()=>{
 const {scopedCjkGlyphCoverage}=await import('../src/pdf-native-chinese-carrier.mjs');
 assert.equal(scopedCjkGlyphCoverage(createCanvas),true);
 for(const draw of [()=>{},g=>g.fillRect(5,8,12,22)]){
  const substitute=(w,h)=>{
   const c=createCanvas(w,h),g=c.getContext('2d');g.fillText=()=>draw(g);
   return c;
  };
  assert.equal(scopedCjkGlyphCoverage(substitute),false);
 }
});

test('an attributable adjacent raster halo can be reflowed without relaxing independent PDF reopen proof',async()=>{
 const {verifyScopedSaveAfterPaint,scopedNeighborStampWitness,selectScopedNeighborRetry}=await import('../src/pdf-native-scoped-layout.mjs');
 const source=await fixture(),scope=[19,76,297,93],placement={x:20,y:80,size:10};
 const result=await prepareScopedNativeReplacement({source,pageNumber:1,scope,placement,open,OPS,createCanvas,
  kind:'caption',original,localized});
 assert.ok(result);
 async function firstInkDifference(){
  const tasks=[open(source.slice()),open(result.bytes.slice())];
  try{
   const [a,b]=await Promise.all(tasks.map(async q=>(await q.promise).getPage(1)));
   const view=a.getViewport({scale:1}),w=Math.ceil(view.width),h=Math.ceil(view.height);
   const aa=createCanvas(w,h),bb=createCanvas(w,h);
   await a.render({canvas:aa,viewport:view,background:'white'}).promise;
   await b.render({canvas:bb,viewport:view,background:'white'}).promise;
   const x=aa.getContext('2d').getImageData(0,0,w,h).data,y=bb.getContext('2d').getImageData(0,0,w,h).data;
   for(let line=0;line<h-2;line++)for(let col=1;col<w-1;col++){
    const at=(line*w+col)*4, above=at-w*4;
    if(x[at]>232&&y[at]<190&&x[above]>232&&y[above]>232){
     const pdf=view.convertToPdfPoint(col,line);
     if(pdf[0]>scope[0]+1&&pdf[0]<scope[2]-1&&pdf[1]<scope[3]-1)return pdf;
    }
   }
   throw Error('no source-owned upper ink edge');
  }finally{await Promise.all(tasks.map(t=>t.destroy()));}
 }
 const [x,edge]=await firstInkDifference();
 const tighter=[scope[0],scope[1],scope[2],edge+2];
 const bitmap=createCanvas(4,4),g=bitmap.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,4,4);
 async function at(y){
  const pdf=await PDFDocument.load(result.bytes),p=pdf.getPage(0);
  p.drawImage(await pdf.embedPng(await bitmap.encode('png')),{x,y,width:1,height:1});
  return pdf.save();
 }
 const oldY=edge+.12, bounds=[x,oldY,x+1,oldY+1];
 const owned=scopedNeighborStampWitness(bitmap,bounds,{rowId:8,tile:0});
 let failed;
 const input={original:source,candidate:result.bytes,pageNumber:1,scopes:[tighter],open,createCanvas,
  onFailure:(witness,point)=>{failed={witness,point};}};
 assert.equal(await verifyScopedSaveAfterPaint({...input,output:await at(oldY)}),false);
 assert.equal(failed.witness.reason,'native-halo-pixel');
 assert.deepEqual(selectScopedNeighborRetry([owned],failed.point,failed.witness.scale),{rowId:8,tile:0});
 assert.equal(selectScopedNeighborRetry([owned,{bounds}],failed.point,failed.witness.scale),null);
 assert.equal(await verifyScopedSaveAfterPaint({...input,output:await at(edge+4.5)}),true,
  'same complete foreground paint, bounded away from the native ink, passes the real two-scale independent reopen');
});

test('a constrained damp caption retains complete grade and brand in the same owned box',async()=>{
 const {paintScopedNativeCjkCandidate}=await import('../src/pdf-native-chinese-carrier.mjs');
 const doc=await PDFDocument.create();doc.addPage([240,180]);const src=await doc.save({useObjectStreams:false});
 const sha=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',src)),x=>x.toString(16).padStart(2,'0')).join('');
 const row={omissionPdf:src,omissionSha:sha,pageNumber:1,box:[20,80,135,106],placement:{x:21,y:97,size:10.02},
  localized,createCanvas,openPaper:({x})=>x};
 const proportional=await paintScopedNativeCjkCandidate(row);assert.ok(proportional,'measured size below old floor is no longer rejected');assert.equal(proportional.lines.map(x=>x.text).join(''),localized);assert.ok(proportional.placement.size<8.62);
 const tiled=await paintScopedNativeCjkCandidate({...row,allowCondensedCaption:true,quietPaper:()=>true});
 assert.ok(tiled);
 assert.equal(tiled.lines.map(x=>x.text).join(''),localized);
 assert.ok(tiled.lines.length>=1);
 assert.ok(tiled.placement.size>=proportional.placement.size);
 assert.equal(await paintScopedNativeCjkCandidate({...row,allowCondensedCaption:true,quietPaper:()=>false}),null,'ink veto still applies');
});

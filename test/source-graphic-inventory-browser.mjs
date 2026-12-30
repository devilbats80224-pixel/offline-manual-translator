import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {chromium} from '@playwright/test';
import {resolve} from 'node:path';
const code=`
import {openLayout,pipePDF} from './src/layout.mjs';
import {PDFDocument,StandardFonts,rgb,PDFName,PDFString} from 'pdf-lib';
import {WorkerMessageHandler} from 'pdfjs-dist/legacy/build/pdf.worker.mjs';
import * as pdfjs from 'pdfjs-dist/legacy/build/pdf.mjs';
import {planImageCrops,originalImageSourceCropFrame} from './src/ocr-coverage.mjs';
globalThis.pdfjsWorker={WorkerMessageHandler};
window.proveOriginalCrop=async(direct=false)=>{
 const doc=await PDFDocument.create(),source=document.createElement('canvas');
 source.width=1200;source.height=600;const sc=source.getContext('2d');
 sc.fillStyle='#fff';sc.fillRect(0,0,1200,600);sc.fillStyle='#000';
 // Actual high-resolution authored image: dense one/two-pixel strokes lost
 // in a downsampled page observation but retained by direct source rendering.
 for(let i=0;i<1200;i+=5)sc.fillRect(i,40,2,520);
 const p=doc.addPage([420,420]);p.drawImage(await doc.embedPng(source.toDataURL()),{x:80,y:140,width:120,height:60});
 // Separate the original crop fallback from the exact opaque bitmap fast lane.
 // This visible vector is far outside the source crop and makes the page mixed paint.
 if(!direct)p.drawRectangle({x:10,y:10,width:24,height:12,color:rgb(1,0,0)});
 const bytes=await doc.save(),layout=await openLayout(new File([bytes],'synthetic-original-crop.pdf'),()=>{},{allowOcr:true,identify:true});
 if(!/^[a-f0-9]{64}$/.test(layout.fileDigest??''))throw Error('Synthetic ordinary source edition missing');
 const equal=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
 const rgba=c=>c.getContext('2d').getImageData(0,0,c.width,c.height).data;
 if(direct){
  const expected=rgba(source),stages=[];let calls=0,match=false,labels=[],directSource=false;
  try{
   await layout.scanIllustrations(async(c)=>{
    calls++;match=c.width===source.width&&c.height===source.height&&equal(rgba(c),expected);
    return match?[{text:'EXHAUST VALVE',confidence:18,bbox:{x0:40,y0:45,x1:160,y1:70}}]:[];
   },1,1,(_p,result)=>{directSource=result.directEmbeddedSource===true;labels=result.labels.map(q=>({readingOnly:q.readingOnly===true,uncertain:q.lowConfidenceSourceObservation===true,bound:!!q.box||!!q.figure}));},()=>false,{observe:s=>stages.push(s)});
   return {calls,match,labels,directSource,stages};
  }finally{await layout.closeComparison?.();}
 }
 const task=pdfjs.getDocument({...pipePDF(),data:bytes.slice()}),d=await task.promise;
 let directMatches=false,resampledMatches=false,calls=0,labels=[];
 try{
  const page=await d.getPage(1),view=page.getViewport({scale:2.5});
  const [plan]=planImageCrops([{x:200,y:550,w:300,h:150}],[],Math.ceil(view.width),Math.ceil(view.height));
  const frame=originalImageSourceCropFrame(plan,view),fresh=document.createElement('canvas'),old=document.createElement('canvas');
  fresh.width=old.width=frame.width;fresh.height=old.height=frame.height;
  await page.render({canvas:fresh,viewport:page.getViewport({scale:frame.scale}),transform:frame.transform,background:'white'}).promise;
  const expected=rgba(fresh);
  await layout.scanIllustrations(async(c)=>{
   calls++;
   if(calls===1){old.getContext('2d').drawImage(c,plan.x,plan.y,plan.w,plan.h,0,0,plan.w*plan.zoom,plan.h*plan.zoom);resampledMatches=equal(rgba(old),expected);return [];}
   directMatches=c.width===frame.width&&c.height===frame.height&&equal(rgba(c),expected);
   return directMatches?[{text:'EXHAUST VALVE',confidence:18,bbox:{x0:40,y0:45,x1:160,y1:70}}]:[];
  },1,1,(_p,result)=>{labels=result.labels.map(q=>({readingOnly:q.readingOnly===true,uncertain:q.lowConfidenceSourceObservation===true,bound:!!q.box||!!q.figure}));},()=>false);
  return {calls,directMatches,resampledMatches,labels};
 }finally{await task.destroy();await layout.closeComparison?.();}
};
window.prove=async()=>{
 const doc=await PDFDocument.create(),font=await doc.embedFont(StandardFonts.Helvetica);
 const pages=Array.from({length:5},()=>doc.addPage([420,420]));
 for(const p of pages)p.drawText('Source file',{x:10,y:400,size:11,font});
 // This is actual vector paint in the PDF without a native text owner.
 // The recognition port is controlled; it consumes the actual rendered source
 // pixels, not mock geometry or an asserted OCR completeness result.
 pages[1].drawRectangle({x:90,y:200,width:40,height:15,color:rgb(1,0,0)});
 const c=document.createElement('canvas');c.width=40;c.height=40;const g=c.getContext('2d');
 g.fillStyle='blue';g.fillRect(0,0,40,40);
 pages[2].drawImage(await doc.embedPng(c.toDataURL()),{x:90,y:200,width:5,height:7});
 // A link annotation with no appearance stream is source metadata even when
 // the display operator list has no annotation paint.
 const link=doc.context.register(doc.context.obj({Type:'Annot',Subtype:'Link',Rect:[120,140,170,155],F:36,Border:[0,0,0],A:{Type:'Action',S:'URI',URI:PDFString.of('https://example.invalid/')}}));
 pages[3].node.set(PDFName.of('Annots'),doc.context.obj([link]));
 // Independent composed fragments: each is too small for the old crop planner.
 g.fillStyle='lime';g.fillRect(0,0,40,40);const composed=await doc.embedPng(c.toDataURL());
 for(let i=0;i<12;i++)pages[4].drawImage(composed,{x:90+2*i,y:200,width:2,height:3});
 const layout=await openLayout(new File([await doc.save()],'synthetic-source-graphics.pdf'),()=>{},{allowOcr:true});
 const out=[],stages=[];let calls=0;
 const recognize=async (c,mode)=>{
  calls++;const w=c.width,h=c.height,d=c.getContext('2d').getImageData(0,0,w,h).data;
  let l=w,t=h,r=-1,b=-1;
  for(let i=0;i<d.length;i+=4){
   const red=d[i]>=200&&d[i+1]<=45&&d[i+2]<=45,green=mode===6&&d[i]<=45&&d[i+1]>=200&&d[i+2]<=45;
   if(!red&&!green)continue;
   const x=i/4%w,y=Math.floor(i/4/w);l=Math.min(l,x);t=Math.min(t,y);r=Math.max(r,x);b=Math.max(b,y);
  }
  return r<l?[]:[{text:mode===6?'COMPOSED LABEL':'VECTOR LABEL',confidence:99,bbox:{x0:l,y0:t,x1:r+1,y1:b+1}}];
 };
 await layout.scanIllustrations(recognize,1,5,(page,x)=>out.push({page,held:x.sourceCoverageHeld??0,labels:x.labels.map(v=>({text:v.text,readingOnly:v.readingOnly===true,box:!!v.box})),...(page===5?{grouped:x.labels.filter(v=>v.sourceGroupedObservation===true).map(v=>v.graphicMemberIDs.length),groupContext:x.sourceCoverage.regions.filter(r=>r.groupContextCropCompleted).length,individual:x.sourceCoverage.regions.filter(r=>r.fullyCropped).length}:{})}),()=>false,{observe:(stage,page)=>stages.push([stage,page])});
 return {illustrated:layout.illustratedPages,calls,out,stages,inventory:pages.map((_,i)=>({record:layout.graphicInventoryAt(i+1),frozen:Object.isFrozen(layout.graphicInventoryAt(i+1))}))};
};
`;
const out=await build({stdin:{contents:code,resolveDir:resolve('.')},bundle:true,write:false,platform:'browser',format:'iife',loader:{'.wasm':'binary'},define:{'import.meta.url':'location.href'}});
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined});
try{
 const context=await browser.newContext({serviceWorkers:'block'});
 const syntheticOrigin='http://127.0.0.1/source-crop-proof';
 await context.route(/^https?:/u,r=>r.request().url()===syntheticOrigin?r.fulfill({status:200,contentType:'text/html',body:'<!doctype html><title>Source crop proof</title>'}):r.abort());
 const page=await context.newPage();await page.goto(syntheticOrigin);await page.addScriptTag({content:out.outputFiles[0].text});
 const crop=await page.evaluate(()=>window.proveOriginalCrop());
 assert.equal(crop.calls,2);assert.equal(crop.resampledMatches,false,'old interpolation cannot establish original source pixels');assert.equal(crop.directMatches,true,'actual source crop must equal separately rendered original pixels');
 assert.deepEqual(crop.labels,[{readingOnly:true,uncertain:true,bound:false}]);
 const direct=await page.evaluate(()=>window.proveOriginalCrop(true));
 assert.equal(direct.calls,1);assert.equal(direct.match,true,'opaque direct source must equal every original authored bitmap pixel, not the downsampled page');
 assert.equal(direct.directSource,true);assert.ok(direct.stages.includes('direct-embedded-image'));assert.ok(!direct.stages.includes('whole-image'));
 assert.deepEqual(direct.labels,[{readingOnly:true,uncertain:true,bound:false}]);
 const actual=await page.evaluate(()=>window.prove());console.log(JSON.stringify(actual));
 assert.deepEqual(actual.illustrated,[2,3,4,5]);
 assert.ok(actual.calls>=3);
 assert.deepEqual(actual.out,[
  {page:1,held:0,labels:[]},
  {page:2,held:1,labels:[{text:'VECTOR LABEL',readingOnly:true,box:false}]},
  {page:3,held:1,labels:[]},
  {page:4,held:1,labels:[]},
  {page:5,held:1,labels:[{text:'COMPOSED LABEL',readingOnly:true,box:false}],grouped:[12],groupContext:12,individual:0}
 ]);
 assert.ok(actual.stages.some(([stage,page])=>stage==='whole-image'&&page===2));
 assert.ok(actual.stages.some(([stage,page])=>stage==='whole-image'&&page===3));
 assert.ok(actual.stages.some(([stage,page])=>stage==='whole-image'&&page===4));
 assert.ok(actual.stages.some(([stage,page])=>stage==='image-crop'&&page===5));
 assert.ok(actual.inventory.every(x=>x.frozen));assert.equal(actual.inventory[0].record.annotationCount,0);
 assert.equal(actual.inventory[3].record.annotationCount,1);assert.equal(actual.inventory[3].record.annotationUnknown,false);
}finally{await browser.close();}

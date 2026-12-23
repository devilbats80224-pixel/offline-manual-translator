import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {chromium} from '@playwright/test';
import {resolve} from 'node:path';
const code=`
import {openLayout} from './src/layout.mjs';
import {imagePlacementDisposition} from './src/image-review.mjs';
import {pdfjs} from './src/read.mjs';
import {PDFDocument,StandardFonts} from 'pdf-lib';
import {WorkerMessageHandler} from 'pdfjs-dist/legacy/build/pdf.worker.mjs';
globalThis.pdfjsWorker={WorkerMessageHandler};
const canvas=()=>document.createElement('canvas');
// Prove production scan scheduling on an actual PDF raster. The instrumented
// recognizer deliberately overlooks a visible second label on the first pass,
// then reads actual colored-label geometry from the crop, not from mock coords.
window.proveRegionCoverage=async()=>{
 const doc=await PDFDocument.create(),p=doc.addPage([420,420]),font=await doc.embedFont(StandardFonts.Helvetica);
 p.drawText('Source file',{x:10,y:400,size:11,font});
 const c=canvas();c.width=300;c.height=240;const g=c.getContext('2d');
 g.fillStyle='white';g.fillRect(0,0,300,240);g.font='22px sans-serif';
 g.fillStyle='#ff0000';g.fillText('PRIMARY LABEL',18,50);
 g.fillStyle='#0000ff';g.fillText('SECOND LABEL',18,193);
 p.drawImage(await doc.embedPng(c.toDataURL()),{x:25,y:45,width:180,height:140});
 const pdf=await doc.save(),layout=await openLayout(new File([pdf],'synthetic-coverage.pdf'),()=>{},{allowOcr:true});
 const received=[],stages=[];let calls=0;
 const recognize=async frame=>{
  const n=++calls,w=frame.width,h=frame.height,data=frame.getContext('2d').getImageData(0,0,w,h).data;
  const out=[];
  for(const [i,text] of ['PRIMARY LABEL','SECOND LABEL'].entries()){
   if(i===1&&n===1)continue;
   let l=w,t=h,r=-1,b=-1;
   for(let j=0;j<data.length;j+=4){
    const red=data[j],green=data[j+1],blue=data[j+2];
    if(green>45||(i===0?(red<200||blue>45):(blue<200||red>45)))continue;
    const x=j/4%w,y=Math.floor(j/4/w);l=Math.min(l,x);t=Math.min(t,y);r=Math.max(r,x);b=Math.max(b,y);
   }
   if(r>=l&&b>=t)out.push({text,confidence:99,bbox:{x0:l,y0:t,x1:r+1,y1:b+1}});
  }
  return out;
 };
 await layout.scanIllustrations(recognize,1,1,(index,result)=>received.push({index,result}),()=>false,{observe:stage=>stages.push(stage)});
 return {calls,stages,received:received.map(({index,result})=>({index,labels:result.labels.map(x=>({text:x.text,placed:Array.isArray(x.box)&&Array.isArray(x.figure)}))}))};
};
window.prove=async(all)=>{
 const d=await PDFDocument.create(),p=d.addPage([400,760]),font=await d.embedFont(StandardFonts.Helvetica);
 p.drawText('Source file',{x:250,y:720,size:11,font});const lines=[],result=[],labelBoxes=[];
 for(let i=0;i<14;i++){
  const y=670-i*45,x=58,c=canvas();c.width=300;c.height=90;const a=c.getContext('2d');
  a.fillStyle='white';a.fillRect(0,0,300,90);a.font='40px sans-serif';a.fillStyle='black';a.fillText('TEST',40,55);
  p.drawImage(await d.embedPng(c.toDataURL()),{x,y,width:100,height:30});
  const box=[x+12,y+11,x+51,y+25],figure=i<12&&!all?[x+3,y,x+100,y+30]:[x,y,x+100,y+30];
  const text='TEST',tr={text:'測試'};lines.push(text);result.push(tr.text);
  if(imagePlacementDisposition({kind:'label',confidence:99,text,box,figure},tr,true,labelBoxes.length)==='candidate')labelBoxes.push({i,box,figure});
 }
 const bin=await d.save(),layout=await openLayout(new File([bin],'synthetic.pdf'),()=>{}),notes=[{lines,result,labelBoxes}];
 const cs=[canvas(),canvas()],direct=await layout.export(notes,[],1,cs),file=await layout.export(notes,[],1);
 const read=async bytes=>{
  const f=pdfjs.getDocument({data:new Uint8Array(bytes)});
  try {const pg=await (await f.promise).getPage(1),viewport=pg.getViewport({scale:1200/760}),c=canvas();
   c.width=Math.ceil(viewport.width);c.height=Math.ceil(viewport.height);await pg.render({canvas:c,viewport,background:'white'}).promise;return c;
  }finally{await f.destroy();}
 };
 function diff([a,b],stage){
  const s=1200/760,w=a.width,h=a.height,aa=a.getContext('2d').getImageData(0,0,w,h).data,bb=b.getContext('2d').getImageData(0,0,w,h).data;
  const boxes=stage.layout.filter(x=>x.state==='ocr-image-text-replaced').map(x=>x.box),counts=boxes.map(()=>0);let outside=0;
  for(let k=0;k<aa.length;k+=4){if(![0,1,2,3].some(n=>aa[k+n]!==bb[k+n]))continue;const x=k/4%w,y=Math.floor(k/4/w);
   const i=boxes.findIndex(([l,b,r,t])=>x>=Math.floor(l*s)&&x<Math.ceil(r*s)&&y>=Math.floor((760-t)*s)&&y<Math.ceil((760-b)*s));if(i<0)outside++;else counts[i]++;
  }
  return {outside,counts,missing:stage.overflow.map(x=>x.blocker)};
 }
 return {admitted:labelBoxes.length,preview:diff(cs,direct),reopened:diff([await read(bin),await read(await file.blob.arrayBuffer())],file)};
};
`;
const bundle=await build({stdin:{contents:code,resolveDir:resolve('.')},bundle:true,write:false,platform:'browser',format:'iife',loader:{'.wasm':'binary'},define:{'import.meta.url':'location.href'}});
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined});
try{
 const ctx=await browser.newContext({serviceWorkers:'block'});
 await ctx.route(/^https?:/u,r=>r.abort());
 const page=await ctx.newPage();await page.addScriptTag({content:bundle.outputFiles[0].text});
 const coverage=await page.evaluate(()=>window.proveRegionCoverage());
 console.log(JSON.stringify({coverage}));assert.ok(coverage.calls>1);
 assert.equal(coverage.received.length,1);
 assert.equal(coverage.received[0].index,1);
 assert.deepEqual(coverage.received[0].labels.map(x=>x.text).sort(),['PRIMARY LABEL','SECOND LABEL']);
 assert.ok(coverage.received[0].labels.every(x=>x.placed));
 assert.ok(coverage.stages.includes('image-crop')&&coverage.stages.includes('ready'));
 for(const all of [false,true]){
  const result=await page.evaluate(value=>window.prove(value),all);console.log(JSON.stringify({all,...result}));assert.equal(result.admitted,14);
  for(const part of [result.preview,result.reopened]){
   assert.equal(part.outside,0);
   assert.equal(part.counts.length,all?12:2);assert.ok(part.counts.every(n=>n>0));
   assert.deepEqual(part.missing,Array(all?2:12).fill(all?'budget-deferred':'figure-mismatch'));
  }
 }
}finally{await browser.close();}

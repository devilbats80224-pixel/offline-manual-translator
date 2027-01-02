import {loadExactBrowserBundle} from './exact-browser-bundle.mjs';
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
window.prove=async(all)=>{
 const d=await PDFDocument.create(),p=d.addPage([400,760]),font=await d.embedFont(StandardFonts.Helvetica);
 p.drawText('Source file',{x:250,y:720,size:11,font});const lines=[],result=[],labelBoxes=[];
 for(let i=0;i<30;i++){
  const y=670-(i%15)*45,x=58+Math.floor(i/15)*190,c=canvas();c.width=300;c.height=90;const a=c.getContext('2d');
  a.fillStyle='white';a.fillRect(0,0,300,90);a.font='40px sans-serif';a.fillStyle='black';a.fillText('TEST',40,55);
  p.drawImage(await d.embedPng(c.toDataURL()),{x,y,width:100,height:30});
  const box=[x+12,y+11,x+51,y+25],figure=i<28&&!all?[x+3,y,x+100,y+30]:[x,y,x+100,y+30];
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
 const page=await ctx.newPage();await loadExactBrowserBundle(page,bundle.outputFiles[0].contents);
 for(const all of [false,true]){
  const result=await page.evaluate(value=>window.prove(value),all);console.log(JSON.stringify({all,...result}));assert.equal(result.admitted,30);
  for(const part of [result.preview,result.reopened]){
   assert.equal(part.outside,0);
   assert.equal(part.counts.length,all?30:2);assert.ok(part.counts.every(n=>n>0));
   assert.deepEqual(part.missing,Array(all?0:28).fill('figure-mismatch'));
  }
 }
}finally{await browser.close();}

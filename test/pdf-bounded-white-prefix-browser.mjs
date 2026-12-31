import {loadExactBrowserBundle} from './exact-browser-bundle.mjs';
import assert from 'node:assert/strict';
import {resolve} from 'node:path';
import {build} from 'esbuild';
import {chromium} from '@playwright/test';

const code=`
import {openLayout,pipePDF} from './src/layout.mjs';
import {pdfjs} from './src/read.mjs';
import {PDFDocument,StandardFonts} from 'pdf-lib';
import {WorkerMessageHandler} from 'pdfjs-dist/legacy/build/pdf.worker.mjs';
globalThis.pdfjsWorker={WorkerMessageHandler};
const zoom=1.8;
const raster=async bin=>{
  const task=pdfjs.getDocument({...pipePDF(),data:new Uint8Array(bin)});
  try{const p=await (await task.promise).getPage(1),v=p.getViewport({scale:zoom}),c=document.createElement('canvas');
    c.width=Math.ceil(v.width);c.height=Math.ceil(v.height);await p.render({canvas:c,viewport:v,background:'white'}).promise;return c;
  }finally{await task.destroy();}
};
const diff=(original,output,oldEdge,chart)=>{
  const w=original.width,h=original.height,A=original.getContext('2d').getImageData(0,0,w,h).data,B=output.getContext('2d').getImageData(0,0,w,h).data;
  // The PDF chart has a known rectangle. Include its interpolated raster
  // border, and check every channel there, not just blue-colored pixels.
  // LCD/subpixel rendering also puts blue fringes around the original black text.
  const [left,top,right,bottom]=[
    Math.floor(chart.x*zoom)-2,Math.floor((chart.pageHeight-chart.y-chart.height)*zoom)-2,
    Math.ceil((chart.x+chart.width)*zoom)+2,Math.ceil((chart.pageHeight-chart.y)*zoom)+2
  ];
  let art=0,artChanged=0,changed=0,inkPastOldEdge=0,firstArtChange=null;
  for(let k=0;k<A.length;k+=4){
    const x=k/4%w,y=Math.floor(k/4/w);
    const change=A[k]!==B[k]||A[k+1]!==B[k+1]||A[k+2]!==B[k+2]||A[k+3]!==B[k+3];
    if(change)changed++;
    if(x>oldEdge*zoom&&Math.min(A[k],A[k+1],A[k+2])>252&&Math.max(B[k],B[k+1],B[k+2])<120)inkPastOldEdge++;
    if(x>=left&&x<right&&y>=top&&y<bottom){
      if(A[k]<90&&A[k+2]>A[k]+45)art++;
      if(change){artChanged++;firstArtChange??={x,y,before:[...A.slice(k,k+4)],after:[...B.slice(k,k+4)]};}
    }
  }
  return {art,artChanged,changed,inkPastOldEdge,chartBounds:[left,top,right,bottom],firstArtChange};
};
window.whitePrefixCase=async(gap)=>{
  const doc=await PDFDocument.create(),font=await doc.embedFont(StandardFonts.Helvetica);
  const pageHeight=300,pg=doc.addPage([612,pageHeight]),x=48,y=180,size=10;
  const source='Close it.',translation='請關閉此部件。',span=font.widthOfTextAtSize(source,size);
  const chart=document.createElement('canvas');chart.width=20;chart.height=40;
  const ctx=chart.getContext('2d');ctx.fillStyle='#166a94';ctx.fillRect(0,0,20,40);
  const img=await doc.embedPng(chart.toDataURL());
  const frame={x:x+span+gap,y:y-5,width:16,height:20};
  pg.drawImage(img,frame);
  pg.drawText(source,{x,y,size,font});
  const bytes=await doc.save(),d=await openLayout(new File([bytes],'synthetic-width.pdf'),()=>{});
  const row=d.sections[0].units.find(r=>r.orig===source);
  if(!row)throw Error('source row missing');
  row.tr=translation;
  const before=document.createElement('canvas'),after=document.createElement('canvas');
  const preview=await d.export([],[],1,[before,after]),exp=await d.export();
  const independent=await raster(await exp.blob.arrayBuffer());
  const region={...frame,pageHeight},previewDiff=diff(before,after,x+span,region);
  // Prove the guard sees a real change at the chart's white edge, which the
  // former blue-only predicate could never detect.
  const [edgeX,edgeY]=previewDiff.chartBounds;
  const altered=document.createElement('canvas');altered.width=after.width;altered.height=after.height;
  const a=altered.getContext('2d');a.drawImage(after,0,0);a.fillStyle='#444';a.fillRect(edgeX,edgeY,1,1);
  const deliberateEdgeChanges=diff(after,altered,x+span,region).artChanged;
  return {deliberateEdgeChanges,span,boxes:row.boxes.map(({x,y,w,h})=>({x,y,w,h})),preview:previewDiff,independent:diff(await raster(bytes),independent,x+span,region),
    placement:[preview,exp].map(r=>({overflow:r.overflow.map(q=>q.state),adjusted:r.layout.some(x=>x.state==='adjusted')}))};
};
`;
const out=await build({stdin:{contents:code,resolveDir:resolve('.')},bundle:true,write:false,format:'iife',platform:'browser',loader:{'.wasm':'binary'},define:{'import.meta.url':'location.href'},target:'chrome138'});
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined});
try{
  const ctx=await browser.newContext({serviceWorkers:'block'});
  await ctx.route(/^https?:/u,r=>r.abort());
  const p=await ctx.newPage();await loadExactBrowserBundle(p,out.outputFiles[0].contents);
  const accepted=await p.evaluate(()=>window.whitePrefixCase(18));
  const refused=await p.evaluate(()=>window.whitePrefixCase(1));
  for(const entry of [accepted,refused])assert.equal(entry.deliberateEdgeChanges,1,'detect one changed white chart-border pixel');
  for(const surface of ['preview','independent']){
    assert.ok(accepted[surface].art>60&&refused[surface].art>60,'independent raster art present on both paths');
    for(const entry of [accepted,refused])assert.equal(entry[surface].artChanged,0,surface+' keeps every chart-area RGBA pixel '+JSON.stringify(entry[surface]));
    assert.ok(accepted[surface].changed>30&&accepted[surface].inkPastOldEdge>10,surface+' draws ink in granted prefix (not just erasing the original) '+JSON.stringify(accepted));
    assert.equal(refused[surface].changed,0,surface+' keeps source with no space before chart');
  }
  assert.ok(accepted.placement.every(x=>!x.overflow.length&&x.adjusted));
  assert.ok(refused.placement.every(x=>x.overflow.includes('overflow')));
  console.log(JSON.stringify({accepted,refused}));
}finally{await browser.close();}

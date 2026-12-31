import {loadExactBrowserBundle} from './exact-browser-bundle.mjs';
import assert from 'node:assert/strict';
import {dirname,resolve} from 'node:path';
import {readFile} from 'node:fs/promises';
import {build} from 'esbuild';
import {webkit,chromium,devices} from '@playwright/test';

const label=process.argv[2]??'desktop',ios=label==='ios-webkit';
const code=`
import {openLayout,pipePDF} from './src/layout.mjs';
import {pdfjs} from './src/read.mjs';
import {PDFDocument,StandardFonts,rgb} from 'pdf-lib';
import {WorkerMessageHandler} from 'pdfjs-dist/legacy/build/pdf.worker.mjs';
globalThis.pdfjsWorker={WorkerMessageHandler};
window.checkHighlight=async()=>{
 const doc=await PDFDocument.create(),font=await doc.embedFont(StandardFonts.Helvetica);
 const pg=doc.addPage([612,300]),x=48,y=180,size=9;
 const source='< 30 minutes using diamond scrubpads & di water able to remove much more deposition buildup with diamond scrubpads';
 const span=font.widthOfTextAtSize(source,size);
 pg.drawRectangle({x,y:y-1.8,width:span,height:9.9,color:rgb(1,1,0)});
 pg.drawRectangle({x:x+145,y:y-1.5,width:13,height:1.4,color:rgb(.11,.5,.68)});
 pg.drawText(source,{x,y,size,font,color:rgb(0,0,0)});
 const bytes=await doc.save(),d=await openLayout(new File([bytes],'synthetic-highlight.pdf'),()=>{});
 const row=d.sections[0].units.find(r=>r.orig===source);
 if(!row)throw Error('synthetic highlight must be one exact translated row');
 row.tr='用鑽石研磨墊和去離子水清潔，耗時少於 30 分鐘；可刷除更多累積的沉積物。';
 const before=document.createElement('canvas'),withoutTrim=document.createElement('canvas'),after=document.createElement('canvas');
 globalThis.__fixtureKeepOriginalTail=true;
 await d.export([],[],1,[before,withoutTrim]);
 const base=await d.export();
 globalThis.__fixtureKeepOriginalTail=false;
 const preview=await d.export([],[],1,[before,after]), exp=await d.export();
 const raster=async bin=>{
   const t=pdfjs.getDocument({...pipePDF(),data:new Uint8Array(bin)});
   try{const p=await (await t.promise).getPage(1),v=p.getViewport({scale:1.8}),c=document.createElement('canvas');
    c.width=Math.ceil(v.width);c.height=Math.ceil(v.height);await p.render({canvas:c,viewport:v,background:'white'}).promise;return c;
   }finally{await t.destroy();}
 };
 const diff=(a,b)=>{
   const w=a.width,h=a.height,A=a.getContext('2d').getImageData(0,0,w,h).data,B=b.getContext('2d').getImageData(0,0,w,h).data;
   let removedYellow=0,cyanSeen=0,cyanChanged=0;
   for(let k=0;k<A.length;k+=4){
    if(A[k]<180&&A[k+2]>A[k]+15&&A[k+1]>A[k]+15){
      cyanSeen++; if(A[k]!==B[k]||A[k+1]!==B[k+1]||A[k+2]!==B[k+2])cyanChanged++;
    }
    if(A[k]>230&&A[k+1]>230&&A[k+2]<110&&B[k+2]>230)removedYellow++;
   }
   return {removedYellow,cyanSeen,cyanChanged};
 };
 return {preview:diff(withoutTrim,after),export:diff(await raster(await base.blob.arrayBuffer()),await raster(await exp.blob.arrayBuffer())),statuses:[preview.layout,exp.layout].map(l=>l.map(x=>x.state))};
};
`;
const control={name:'same-pdf-without-highlight-tail',setup(b){
 b.onLoad({filter:/layout[.]mjs$/},async({path})=>{
  const contents=(await readFile(path,'utf8')).replace('const tail=pdfClearHighlightTail(', 'const tail=(globalThis.__fixtureKeepOriginalTail?()=>null:pdfClearHighlightTail)(');
  return {contents,resolveDir:dirname(path),loader:'js'};
 });
}};
const out=await build({plugins:[control],stdin:{contents:code,resolveDir:resolve('.')},bundle:true,write:false,format:'iife',platform:'browser',loader:{'.wasm':'binary'},define:{'import.meta.url':'location.href'},target:'chrome138'});
const browser=await (ios?webkit:chromium).launch(ios?{}:{executablePath:process.env.CHROME_PATH||undefined});
try{
 const ctx=await browser.newContext({...ios?devices['iPhone 13']:label==='android-chromium'?devices['Pixel 7']:{},serviceWorkers:'block'});
 await ctx.route(/^https?:/u,r=>r.abort());
 const p=await ctx.newPage();await loadExactBrowserBundle(p,out.outputFiles[0].contents);
 const found=await p.evaluate(()=>window.checkHighlight());
 for(const output of ['preview','export']){
  assert.ok(found[output].removedYellow>80,output+' must shorten yellow past translated glyphs: '+JSON.stringify(found));
  assert.ok(found[output].cyanSeen>5,output+' fixture must include independently rendered blue graphic');
  assert.equal(found[output].cyanChanged,0,output+' must preserve original blue graphic pixels');
 }
 assert.ok(found.statuses.every(x=>x.includes('decoration-tail-trimmed')),'both rendering routes should trim only a proven safe suffix: '+JSON.stringify(found));
 console.log(label+': yellow tail follows translated length without erasing original graphic');
}finally{await browser.close();}

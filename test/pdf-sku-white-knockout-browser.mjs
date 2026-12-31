import {loadExactBrowserBundle} from './exact-browser-bundle.mjs';
import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {chromium} from '@playwright/test';

const code=`
import {openLayout,pipePDF} from './src/layout.mjs';
import {pdfjs} from './src/read.mjs';
import {pdfVectorMarks} from './src/pdf-style.mjs';
import {PDFDocument,StandardFonts,rgb,beginText,endText,setFillingColor,setCharacterSpacing,setTextMatrix,setFontAndSize,showText,pushGraphicsState,popGraphicsState,rectangle,fill} from 'pdf-lib';
import {WorkerMessageHandler} from 'pdfjs-dist/legacy/build/pdf.worker.mjs';
globalThis.pdfjsWorker={WorkerMessageHandler};
window.checkSkuKnockout=async()=>{
 const out=[];
 for (const tinted of [false,true]){
  const doc=await PDFDocument.create(),f=await doc.embedFont(StandardFonts.Helvetica),p=doc.addPage([500,280]);
  const id='ZX6721',pre='Review available supplies before installing the assembly with ', y=172,x=60,size=12;
  const src=pre+id+' ', l=x+f.widthOfTextAtSize(pre,size),r=l+f.widthOfTextAtSize(id,size);
  const target='用 '+id+' 確認備品後再安裝組件。';
  const fontKey=p.node.newFontDictionary(f.name,f.ref);
  const blue=rgb(0,.439,.753),black=rgb(0,0,0);
  if(tinted)p.drawRectangle({x:l-1,y:y-3,width:r-l+2,height:4,color:rgb(1,.93,.90)});
  p.drawRectangle({x:402,y:130,width:32,height:14,color:rgb(.20,.32,.64)});
  p.pushOperators(pushGraphicsState(),beginText(),setFontAndSize(fontKey,1),setFillingColor(black),setTextMatrix(size,0,0,size,x,y),showText(f.encodeText(pre)),setFillingColor(blue),showText(f.encodeText(id)),endText(),
    rectangle(l,y-2.7,r-l,.75),fill(),beginText(),setFillingColor(black),setCharacterSpacing(0),setTextMatrix(size,0,0,size,r,y),showText(f.encodeText(' ')),endText(),popGraphicsState());
  const bytes=await doc.save(), read=async b=>pdfjs.getDocument({...pipePDF(),data:new Uint8Array(b)});
  const td=await read(bytes);
  try{
    const pg=await (await td.promise).getPage(1),marks=pdfVectorMarks(await pg.getOperatorList(),pdfjs.OPS);
    if(!marks.some(m=>m.boundSku?.code===id))throw Error('fixture lacks required proven post-mark reset SKU binding: '+JSON.stringify(marks));
  }finally{await td.destroy();}
  const d=await openLayout(new File([bytes],'synthetic.pdf'),()=>{});
  const line=d.sections[0].units.find(u=>u.orig.trim()===src.trim());if(!line)throw Error('fixture PDF row not found');
  line.put(target);
  const before=document.createElement('canvas'),after=document.createElement('canvas');
  const preview=await d.export([],[],1,[before,after]), exp=await d.export();
  const dt=await read(await exp.blob.arrayBuffer());
  try{
    const pg=await (await dt.promise).getPage(1),v=pg.getViewport({scale:1.8}),c=document.createElement('canvas');
    c.width=Math.ceil(v.width);c.height=Math.ceil(v.height);await pg.render({canvas:c,viewport:v,background:'white'}).promise;
    const assess=canvas=>{
      const sx=canvas.width/500,sy=canvas.height/280;
      const src=before.getContext('2d').getImageData(0,0,before.width,before.height).data;
      const data=canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height).data;
      let old=0,fresh=0,art=0;
      for(let iy=0;iy<canvas.height;iy++)for(let ix=0;ix<canvas.width;ix++){
        const u=ix/sx,w=280-iy/sy,off=(iy*canvas.width+ix)*4;
        const [rr,g,b]=[data[off],data[off+1],data[off+2]];
        if(w<y&&w>y-4.1&&b-rr>6&&b-g>4){if(u>l-1&&u<r+1)old++;if(u>x+5&&u<x+105)fresh++;}
        if(u>403&&u<433&&w>131&&w<143&&src[off]!==data[off])art++;
      }
      return {old,fresh,art};
    };
    out.push({tinted,original:assess(before),preview:assess(after),reopen:assess(c),previewOverflow:preview.overflow,exportOverflow:exp.overflow});
  }finally{await dt.destroy();await d.closeComparison();}
 }
 return out;
};
`;
const out=await build({stdin:{contents:code,resolveDir:process.cwd()},bundle:true,write:false,format:'iife',platform:'browser',loader:{'.wasm':'binary'},define:{'import.meta.url':'location.href'},target:'chrome138'});
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined});
try{
 const ctx=await browser.newContext({serviceWorkers:'block'});await ctx.route(/^https?:/u,r=>r.abort());
 const p=await ctx.newPage();await loadExactBrowserBundle(p,out.outputFiles[0].contents);
 const result=await p.evaluate(()=>window.checkSkuKnockout());
 for(const [i,row] of result.entries())for(const k of ['preview','reopen']){
  assert.equal(row[k].art,0,JSON.stringify(result));
  assert.ok(row.original.old>10,JSON.stringify(result));
  if(i===0){assert.equal(row[k].old,0,JSON.stringify(result));assert.ok(row[k].fresh>10,JSON.stringify(result));}
  else {assert.equal(row[k].old,row.original.old,JSON.stringify(result));assert.equal(row[k].fresh,0,JSON.stringify(result));assert.ok(row.previewOverflow.length&&row.exportOverflow.length);}
 }
 console.log('bounded SKU knockout',JSON.stringify(result));
}finally{await browser.close();}

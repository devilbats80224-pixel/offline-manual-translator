import assert from 'node:assert/strict';
import {resolve} from 'node:path';
import {createServer} from 'node:http';
import {once} from 'node:events';
import {build} from 'esbuild';
import {webkit,chromium,devices} from '@playwright/test';

const profile=process.argv[2]??'desktop';
const dir=resolve('.');
const ios=profile==='ios-webkit';
const android=profile==='android-chromium';
 const src=`import {openLayout,pipePDF} from './src/layout.mjs'; import {pdfjs} from './src/read.mjs'; import {PDFDocument,StandardFonts} from 'pdf-lib';
 import {WorkerMessageHandler} from 'pdfjs-dist/legacy/build/pdf.worker.mjs'; globalThis.pdfjsWorker={WorkerMessageHandler};
 window.check=async function(){
 const doc=await PDFDocument.create(), f=await doc.embedFont(StandardFonts.Helvetica);
 const pending=doc.addPage([400,300]);
 pending.drawText('Synthetic source page test',{x:42,y:260,size:14,font:f});
 const c=document.createElement('canvas');c.width=540;c.height=315;
 const cx=c.getContext('2d');
 cx.fillStyle='#faf8f0';cx.fillRect(0,0,540,315);
 cx.fillStyle='#132767';cx.font='32px sans-serif';cx.fillText('PUMP IN',90,110);
 cx.fillText('GAS OUT',90,216);
 cx.fillText('VENT IN',90,163);
 const arrowX=90+Math.ceil(cx.measureText('VENT IN').width)+19;
 cx.beginPath();cx.strokeStyle='#132767';cx.lineWidth=2.5;cx.moveTo(arrowX,153);cx.lineTo(arrowX+17,153);cx.moveTo(arrowX+10,148);cx.lineTo(arrowX+17,153);cx.lineTo(arrowX+10,158);cx.stroke();
 const span=cx.measureText('PUMP IN').width/3, span2=cx.measureText('GAS OUT').width/3;
 cx.fillStyle='#ab2c39';cx.fillRect(112,203,6,4);
 cx.fillStyle='#178551';cx.fillRect(312,25,65,55);
 const png=await doc.embedPng(c.toDataURL());
 const figure=[60,70,240,175];pending.drawImage(png,{x:60,y:70,width:180,height:105});
 const a=[90,175-112/3,90+span,175-82/3],b=[90,175-218/3,90+span2,175-190/3];
 const cBox=[90,175-166/3,60+(arrowX+19)/3,175-135/3];
 const arrowRect=[60+(arrowX-2)/3,175-160/3,60+(arrowX+20)/3,175-146/3];
 const bytes=await doc.save();const d=await openLayout(new File([bytes],'probe.pdf'),()=>{},{allowOcr:true});
 const notes=[{lines:['PUMP IN','GAS OUT','VENT IN'],result:['幫浦入口','排氣出口','通氣口'],labelBoxes:[{i:0,figure,box:a},{i:1,figure,box:b},{i:2,figure,box:cBox}]}];
 const before=document.createElement('canvas'),after=document.createElement('canvas');
 const preview=await d.export(notes,[],1,[before,after]);
 const exp=await d.export(notes);
 const rendered=async data=>{
  const task=pdfjs.getDocument({...pipePDF(),data:new Uint8Array(data)});
  try{const page=await (await task.promise).getPage(1),view=page.getViewport({scale:1.8}),can=document.createElement('canvas');
   can.width=Math.ceil(view.width);can.height=Math.ceil(view.height);await page.render({canvas:can,viewport:view,background:'white'}).promise;return can;
  }finally{await task.destroy();}
 };
 const compare=(orig,newer)=>{
   const w=orig.width,h=orig.height,p=orig.getContext('2d').getImageData(0,0,w,h).data,q=newer.getContext('2d').getImageData(0,0,w,h).data;
   let target=0,removedInk=0,addedInk=0,unsafe=0,graphic=0,arrow=0;
   for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const i=(y*w+x)*4;
    if(p[i]===q[i]&&p[i+1]===q[i+1]&&p[i+2]===q[i+2])continue;
    const px=x/1.8,py=300-y/1.8,contains=r=>px>=r[0]-3&&px<=r[2]+3&&py>=r[1]-3&&py<=r[3]+3;
    if(contains(a)){target++;if(p[i]<128&&q[i]>220)removedInk++;if(p[i]>220&&q[i]<128)addedInk++;} if(contains(b))unsafe++;
    if(contains(arrowRect))arrow++;
    if(px>=160&&px<=190&&py>=146&&py<=170)graphic++;
   }
   return {target,removedInk,addedInk,unsafe,graphic,arrow};
 };
 return {preview:compare(before,after),export:compare(await rendered(bytes),await rendered(await exp.blob.arrayBuffer())),layout:exp.layout,previewState:preview?.layout?.map(x=>x.state)};
 };`;
 const out=await build({stdin:{contents:src,resolveDir:dir},bundle:true,write:false,format:'iife',platform:'browser',loader:{'.wasm':'binary'},define:{'import.meta.url':'location.href'},target:'chrome138'});
// Load the exact same bundled program by loopback URL, rather than
// copying hundreds of MiB through DevTools as a single inline-script string.
// The browser still parses and executes every byte of the actual bundle.
const script=out.outputFiles[0].contents,server=createServer((req,res)=>{
 if(req.method!=='GET'){res.writeHead(405);res.end();return;}
 if(req.url==='/'){const html='<!doctype html><meta charset="utf-8"><script src="/probe.js"></script>';res.writeHead(200,{'content-type':'text/html; charset=utf-8','content-length':Buffer.byteLength(html)});res.end(html);return;}
 if(req.url==='/probe.js'){res.writeHead(200,{'content-type':'text/javascript; charset=utf-8','content-length':script.byteLength});res.end(script);return;}
 res.writeHead(404);res.end();
});
server.listen(0,'127.0.0.1');await once(server,'listening');const origin='http://127.0.0.1:'+server.address().port;
console.log('OCR native exact bundle bytes: '+script.byteLength);
let browser;
try{browser=await (ios?webkit:chromium).launch({
 ...(ios?{}:{executablePath:process.env.CHROME_PATH||undefined}),
});
 const context=await browser.newContext({...ios?devices['iPhone 13']:android?devices['Pixel 7']:{},serviceWorkers:'block'});
 await context.route(/^https?:/u,r=>[origin+'/',origin+'/probe.js'].includes(r.request().url())?r.continue():r.abort());
 const page=await context.newPage();
 page.on('crash',()=>console.error('OCR native browser crashed during exact script load or execution'));
 await page.goto(origin+'/',{waitUntil:'load'});
 assert.equal(await page.evaluate(()=>typeof window.check),'function','native OCR exact script must be evaluated');
 const actual=await page.evaluate(()=>window.check());
 for(const output of ['preview','export']){
   assert.ok(actual[output].target>0,output+' must replace the isolated printed English inside its original rectangle; observed '+JSON.stringify(actual[output]));
   assert.ok(actual[output].removedInk>15&&actual[output].addedInk>15,output+' must remove English ink and add new visible glyphs; observed '+JSON.stringify(actual[output]));
   assert.equal(actual[output].unsafe,0,output+' must leave the region with another color unchanged');
   assert.equal(actual[output].graphic,0,output+' must leave the neighboring symbol unchanged');
   assert.equal(actual[output].arrow,0,output+' must preserve the same-ink arrow inside the OCR crop');
 }
 assert.ok(actual.layout.some(x=>x.state==='ocr-image-text-replaced'&&x.source==='PUMP IN'),'expected in-place replacement layout receipt');
 assert.ok(actual.layout.some(x=>x.state==='image-caption-unplaced'&&x.source==='GAS OUT'),'expected the unchanged text on a complex background not to count as complete');
 assert.ok(actual.layout.some(x=>x.state==='image-caption-unplaced'&&x.source==='VENT IN'),'expected ambiguous same-ink symbol and text to be left in place, not counted as replaced');
 console.log('OCR label kept original position in preview and export: '+profile);
}finally{await browser?.close();server.closeAllConnections();server.close();}

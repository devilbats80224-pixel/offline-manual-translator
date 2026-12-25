// Diagnostic only: exact synthetic fixture source pixels, no package/model/OCR.
// Actual previous recognition width/height/zoom are known; x/y are unknown.
// Enumerate every plausible projected position inside the independent ROI.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {chromium} from '@playwright/test';
import {PDFDocument,StandardFonts} from 'pdf-lib';
import {ocrFlatLabelBackdrop,smallFlatLabelFrame,exactWhiteFlatExtension} from '../src/ocr-flat-label-layout.mjs';
const H=x=>createHash('sha256').update(x).digest('hex');
const originalFixture=await readFile(new URL('./partial-owner-ocr-packaged-browser.mjs',import.meta.url));
assert.equal(H(originalFixture),'8726e06310fc554882fee5dd520951b27303ff4ad0aea174b62e01492fce3053');
const specs=[
 {x:70,y:650,w:210,h:140,A:'CHAMBER',B:'FOCUS',asize:102,ay:155,bsize:15,boldB:true},
 {x:360,y:440,w:190,h:130,A:'DEGAS HEATER',B:'WAFER',asize:85,ay:135,bsize:20,boldB:true},
 {x:625,y:250,w:100,h:80,A:null,B:null,bsize:0}
];
const generate=specs=>specs.map(s=>{
  const c=document.createElement('canvas');c.width=720;c.height=Math.floor(720*s.h/s.w);const g=c.getContext('2d');
  g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.fillStyle='#000';g.font='64px sans-serif';const glyphs=[];
  const text=(value,x,y,size,bold=false)=>{g.font=(bold?'bold ':'')+size+'px sans-serif';const m=g.measureText(value);g.fillText(value,x,y);glyphs.push({text:value,box:[x-m.actualBoundingBoxLeft,y-m.actualBoundingBoxAscent,x+m.actualBoundingBoxRight,y+m.actualBoundingBoxDescent]});};
  if(s.A){text(s.A,36,s.ay??105,s.asize??64);text(s.B,430,c.height-68,s.bsize,s.boldB===true);}
  g.fillStyle='#0055aa';g.fillRect(35,c.height-38,24,20); // immutable protected artwork
  return {w:c.width,h:c.height,glyphs,b64:c.toDataURL('image/png').split(',')[1]};
 });
assert.ok(originalFixture.toString('utf8').includes(generate.toString()),'fixture generator exact');
const browser=await chromium.launch({args:['--disable-background-networking','--disable-component-update']});
let context,outward=0;
try{
 context=await browser.newContext({serviceWorkers:'block'});
 const origin='http://127.0.0.1:47291',entry=origin+'/synthetic-original';
 let entryLoads=0;
 await context.route(/^https?:/u,r=>{
  const q=r.request();
  if(q.url()===entry&&q.method()==='GET'&&q.isNavigationRequest()&&entryLoads===0){
   entryLoads++;return r.fulfill({status:200,contentType:'text/html; charset=utf-8',body:'<!doctype html><html><body></body></html>'});
  }
  outward++;return r.abort();
 });
 await context.routeWebSocket('**/*',async s=>{outward++;await s.close();});
 const page=await context.newPage();await page.goto(entry);
 assert.equal(entryLoads,1);
 assert.deepEqual(await page.evaluate(()=>({origin:location.origin,secure:isSecureContext,digest:typeof crypto.subtle?.digest})),{origin,secure:true,digest:'function'});
 const bitmaps=await page.evaluate(generate,specs);
 const doc=await PDFDocument.create(),font=await doc.embedFont(StandardFonts.Helvetica),p=doc.addPage([1000,1000]);
 p.drawText('123456789',{x:70,y:900,size:16,font});
 for(const [i,s] of specs.entries())p.drawImage(await doc.embedPng(Buffer.from(bitmaps[i].b64,'base64')),{x:s.x,y:s.y,width:s.w,height:s.h});
 const input=Buffer.from(await doc.save());
 const s=specs[1],bm=bitmaps[1],glyph=bm.glyphs.find(g=>g.text==='WAFER'),[l,t,r,b]=glyph.box;
 const roi=[s.x+l/bm.w*s.w-2,s.y+(1-b/bm.h)*s.h-2,s.x+r/bm.w*s.w+2,s.y+(1-t/bm.h)*s.h+2];
 const owner=[s.x,s.y,s.x+s.w,s.y+s.h],unit=6.6,w=125/unit,h=24/unit; // actual OCR dimensions, 2.2x page, 3x crop
 const candidates=[];
 // The OCR crop had integer page-pixel origin. Its projected quarter is
 // exactly 1/3 of a 2.2x page pixel; enumerate all such x/y within ROI.
 for(let X=Math.ceil(roi[0]*unit);X+125<=Math.floor(roi[2]*unit);X++)
  for(let Y=Math.ceil(roi[1]*unit);Y+24<=Math.floor(roi[3]*unit);Y++){
   const box=[X/unit,Y/unit,(X+125)/unit,(Y+24)/unit];
   const frame=smallFlatLabelFrame({box,figure:owner,source:'WAFER',translation:'晶圓（WAFER）',protectedBoxes:[]});
   if(frame)candidates.push(frame);
  }
 assert.ok(candidates.length>0&&candidates.length<=2000);
 const [pdfModule,workerModule]=await Promise.all(['pdf.mjs','pdf.worker.mjs'].map(name=>readFile(new URL(import.meta.resolve('pdfjs-dist/legacy/build/'+name)),'utf8')));
 const proof=await page.evaluate(async({source,pdfModule,workerModule,candidates})=>{
  const urls=[],canvases=[];let task;
  const url=code=>{const u=URL.createObjectURL(new Blob([code],{type:'text/javascript'}));urls.push(u);return u;};
  const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;canvases.push(c);return c;};
  const hash=async a=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',a))].map(x=>x.toString(16).padStart(2,'0')).join('');
  const packed=a=>{let str='';for(let i=0;i<a.length;i+=8192)str+=String.fromCharCode(...a.subarray(i,i+8192));return btoa(str);};
  try{
   const workerURL=url(workerModule),worker=await import(workerURL),pdfjs=await import(url(pdfModule));
   globalThis.pdfjsWorker={WorkerMessageHandler:worker.WorkerMessageHandler};pdfjs.GlobalWorkerOptions.workerSrc=workerURL;
   class BinaryDataFactory{async fetch(){throw Error('unexpected codec');}}
   task=pdfjs.getDocument({data:Uint8Array.from(atob(source),c=>c.charCodeAt(0)),isEvalSupported:false,useWasm:true,useWorkerFetch:false,BinaryDataFactory,useSystemFonts:true,stopAtErrors:true});
   const doc=await task.promise,pg=await doc.getPage(1);
   if(doc.numPages!==1||pg.rotate!==0)throw Error('fixture geometry');
   const whole=pg.getViewport({scale:2.2}),original=canvas(2200,2200);
   await pg.render({canvas:original,viewport:whole,background:'white'}).promise;
   const wholeHash=await hash(original.getContext('2d').getImageData(0,0,2200,2200).data);
   original.width=original.height=0;
   if(wholeHash!=='f472d314545431bb4795fb3b52beebe3697b924f3fa5f07f4147a4c754501adf')return {wholeHash,matched:false};
   const scopes=[],scales=[2.7,4],samples=[];
   for(const scale of scales){
    const view=pg.getViewport({scale});
    const coord=([l,b,r,t],inward=false)=>{
     const a=view.convertToViewportPoint(l,t),z=view.convertToViewportPoint(r,b);
     return inward?[Math.ceil(a[0]),Math.ceil(a[1]),Math.floor(z[0]),Math.floor(z[1])]:[Math.floor(a[0]),Math.floor(a[1]),Math.ceil(z[0]),Math.ceil(z[1])];
    };
    const projected=candidates.map(f=>({outer:coord(f.rect),base:coord(f.base,true)}));
    const X=Math.min(...projected.map(q=>q.outer[0])),Y=Math.min(...projected.map(q=>q.outer[1])),
      W=Math.max(...projected.map(q=>q.outer[2]))-X,H=Math.max(...projected.map(q=>q.outer[3]))-Y;
    if(W*H>350000)throw Error('source crop budget');
    // At original proof scale use same full original path; at4x use
    // independent clipped source render (no full 4x raster).
    const full=scale===2.7,c=canvas(full?Math.ceil(view.width):W,full?Math.ceil(view.height):H);
    await pg.render({canvas:c,viewport:view,background:'white',...(!full?{transform:[1,0,0,1,-X,-Y]}:{})}).promise;
    const ctx=c.getContext('2d',{willReadFrequently:true}),memo=new Map(),unique=[];
    for(const q of projected){
      const [x,y,r,b]=q.outer,key=JSON.stringify(q);
      if(memo.has(key)){memo.get(key).count++;continue;}
      const a={count:1,w:r-x,h:b-y,inner:q.base.map((v,i)=>v-(i%2?y:x)),pixels:packed(ctx.getImageData(x-(full?0:X),y-(full?0:Y),r-x,b-y).data)};
      memo.set(key,a);unique.push(a);
    }
    samples.push({scale,unique});c.width=c.height=0;
   }
   return {wholeHash,matched:true,samples};
  }finally{await task?.destroy();for(const c of canvases)c.width=c.height=0;for(const u of urls)URL.revokeObjectURL(u);}
 },{source:input.toString('base64'),pdfModule,workerModule,candidates});
 console.log(JSON.stringify({stage:'exact-source',wholeHash:proof.wholeHash,matched:proof.matched,plausible:candidates.length,exactCoordinate:false,entryLoads,outward}));
 assert.equal(proof.matched,true,'synthetic source raster must match previous real OCR frame');
 const byScale=proof.samples.map(({scale,unique})=>{
  const reasons={},white={proved:0,held:0};let count=0;
  for(const q of unique){
   const pixels=new Uint8ClampedArray(Buffer.from(q.pixels,'base64'));let reason;
   const colors=ocrFlatLabelBackdrop(pixels,q.w,q.h,x=>reason=x);
   const key=colors?'proved':reason??'unknown';reasons[key]=(reasons[key]??0)+q.count;
   white[exactWhiteFlatExtension({pixels,width:q.w,height:q.h,inner:q.inner})?'proved':'held']+=q.count;
   count+=q.count;
  }
  assert.equal(count,candidates.length);return {scale,unique:unique.length,reasons,white};
 });
 assert.equal(outward,0);
 console.log(JSON.stringify({stage:'exact-original-backdrop-geometry-sweep',actualSourceHash:proof.wholeHash,plausible:candidates.length,priorWidthPt:w,priorHeightPt:h,exactCoordinate:false,byScale,entryLoads,outward,acceptance:false}));
}finally{await context?.close();await browser.close();}

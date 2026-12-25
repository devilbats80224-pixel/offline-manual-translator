// Diagnostic only: exact synthetic fixture source pixels, no package/model/OCR.
// Exact actual relative owner coordinate and source ink bounds from the prior
// real ordinary/SOP package, pinned source whole pixel SHA required.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {chromium} from '@playwright/test';
import {PDFDocument,StandardFonts} from 'pdf-lib';
import {inspectLowFlatLabelBackdrop,normalizedFlatLabelBackdrop,smallFlatLabelFrame,smallFlatProofBounds,refinedSmallFlatLabelFrame,flatOwnedInkBounds,exactWhiteFlatExtension} from '../src/ocr-flat-label-layout.mjs';
const H=x=>createHash('sha256').update(x).digest('hex');
const originalFixture=await readFile(new URL('./partial-owner-ocr-packaged-browser.mjs',import.meta.url));
assert.equal(H(originalFixture),'38649b80be944465a5799ee522075149a9e7e73d9f1e90fdb8b896c5211298b3');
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
 const owner=[s.x,s.y,s.x+s.w,s.y+s.h];
 const actual=[113.4848484848485,18.030303030303003,18.93939393939388,3.636363636363626];
 const box=[owner[0]+actual[0],owner[1]+actual[1],owner[0]+actual[0]+actual[2],owner[1]+actual[1]+actual[3]];
 assert.ok(box.every((v,i)=>i<2?v>=roi[i]:v<=roi[i]));
 const frame=smallFlatLabelFrame({box,figure:owner,source:'WAFER',translation:'晶圓（WAFER）',protectedBoxes:[]});
 assert.ok(frame);
 const priorRelative=[[1.365151515151524,1.31969696969702,20.615151515151524,5.31969696969702],[1.6336700336700005,1.5326599326600103,20.522558922558858,5.236363636363706]];
 const inkBounds=priorRelative.map(q=>q.map((v,i)=>v+frame.base[i%2]));
 const refined=refinedSmallFlatLabelFrame({frame,figure:owner,protectedBoxes:[],inkBounds}),probe=smallFlatProofBounds({frame,figure:owner,protectedBoxes:[]});
 assert.ok(refined&&probe);
 const [pdfModule,workerModule]=await Promise.all(['pdf.mjs','pdf.worker.mjs'].map(name=>readFile(new URL(import.meta.resolve('pdfjs-dist/legacy/build/'+name)),'utf8')));
 const proof=await page.evaluate(async({source,pdfModule,workerModule,frame,refined,probe})=>{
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
   const samples=[];
   for(const scale of [2.7,4,5.4]){
    const view=pg.getViewport({scale});
    const coord=([l,b,r,t],inward=false)=>{
     const a=view.convertToViewportPoint(l,t),z=view.convertToViewportPoint(r,b);
     return inward?[Math.ceil(a[0]),Math.ceil(a[1]),Math.floor(z[0]),Math.floor(z[1])]:[Math.floor(a[0]),Math.floor(a[1]),Math.ceil(z[0]),Math.ceil(z[1])];
    };
    const full=scale===2.7,[X,Y,R,B]=coord(full?frame.rect:probe),W=R-X,H=B-Y;
    if(W*H>350000)throw Error('source crop budget');
    const c=canvas(full?Math.ceil(view.width):W,full?Math.ceil(view.height):H);
    await pg.render({canvas:c,viewport:view,background:'white',...(!full?{transform:[1,0,0,1,-X,-Y]}:{})}).promise;
    const ctx=c.getContext('2d',{willReadFrequently:true});
    const [l,t,r,b]=coord(full?frame.rect:refined.rect),w=r-l,h=b-t;
    const selected=ctx.getImageData(l-(full?0:X),t-(full?0:Y),w,h).data;
    const inner=coord(frame.base,true).map((v,i)=>v-(i%2?t:l));
    const ownedProbe=full?null:{pixels:packed(ctx.getImageData(0,0,W,H).data),width:W,height:H,inner:coord(frame.base,true).map((v,i)=>v-(i%2?Y:X)),X,Y};
    samples.push({scale,w,h,pixels:packed(selected),inner,ownedProbe});
    c.width=c.height=0;
   }
   return {wholeHash,matched:true,samples};
  }finally{await task?.destroy();for(const c of canvases)c.width=c.height=0;for(const u of urls)URL.revokeObjectURL(u);}
 },{source:input.toString('base64'),pdfModule,workerModule,frame,refined,probe});
 console.log(JSON.stringify({stage:'exact-source',wholeHash:proof.wholeHash,matched:proof.matched,exactCoordinate:true,entryLoads,outward}));
 assert.equal(proof.matched,true,'synthetic source raster must match previous real OCR frame');
 const byScale=proof.samples.map(({scale,w,h,pixels:encoded,inner,ownedProbe})=>{
  const pixels=new Uint8ClampedArray(Buffer.from(encoded,'base64'));
  let reason;
  const result=scale===2.7?inspectLowFlatLabelBackdrop(pixels,w,h,x=>reason=x):normalizedFlatLabelBackdrop(pixels,w,h,scale,x=>reason=x);
  const ratio=scale/2.7,margin=Math.ceil(3*ratio),background=[pixels[0],pixels[1],pixels[2]],rows=new Uint32Array(h),cols=new Uint32Array(w);
  let marked=0,contrast=0,darkest=Infinity,ink=null,edge=0,alpha=0;
  for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i+=4){
   if(pixels[i+3]!==255)alpha++;
   const d=background.map((v,j)=>v-pixels[i+j]);
   if(Math.max(...d.map(Math.abs))<=4)continue;
   marked++;rows[y]++;cols[x]++;if(x<margin||x>=w-margin||y<margin||y>=h-margin)edge++;
   const light=pixels[i]+pixels[i+1]+pixels[i+2];if(light<darkest){darkest=light;ink=[pixels[i],pixels[i+1],pixels[i+2]];}
  }
  if(ink)contrast=Math.max(...background.map((v,i)=>v-ink[i]));
  const actualMetrics={marked,contrast,rowMax:Math.max(...rows),colMax:Math.max(...cols),edge,alpha};
  const limits={markedMin:Math.ceil(9*ratio*ratio),markedMax:w*h*.54,contrastMin:85,rowMax:(w-2*margin)*.82,colMax:(h-2*margin)*.9,margin};
  const fail=Object.keys({markedMin:marked<limits.markedMin,markedMax:marked>limits.markedMax,contrast:contrast<85,row:actualMetrics.rowMax>limits.rowMax,col:actualMetrics.colMax>limits.colMax}).filter(k=>({markedMin:marked<limits.markedMin,markedMax:marked>limits.markedMax,contrast:contrast<85,row:actualMetrics.rowMax>limits.rowMax,col:actualMetrics.colMax>limits.colMax})[k]);
  let checkedPriorInk=null;
  if(ownedProbe){
   const a=flatOwnedInkBounds({...ownedProbe,pixels:new Uint8ClampedArray(Buffer.from(ownedProbe.pixels,'base64'))});
   assert.ok(a,'exact current source footprint must own all original ink');
   const [l,t,r,b]=a,relative=[(ownedProbe.X+l)/scale-frame.base[0],1000-(ownedProbe.Y+b)/scale-frame.base[1],(ownedProbe.X+r)/scale-frame.base[0],1000-(ownedProbe.Y+t)/scale-frame.base[1]];
   const prior=priorRelative[scale===4?0:1];
   assert.ok(relative.every((v,i)=>Math.abs(v-prior[i])<1e-8),'prior exact observed source ink must match');
   checkedPriorInk=true;
  }
  return {scale,width:w,height:h,reason:result?'proved':reason,actualMetrics,limits,fail,white:exactWhiteFlatExtension({pixels,width:w,height:h,inner}),checkedPriorInk};
 });
 assert.equal(outward,0);
 console.log(JSON.stringify({stage:'exact-original-density',actualSourceHash:proof.wholeHash,exactCoordinate:true,byScale,entryLoads,outward,acceptance:false}));
}finally{await context?.close();await browser.close();}

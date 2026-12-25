import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {chromium} from '@playwright/test';
import {resolve} from 'node:path';
const code=`
import {openLayout} from './src/layout.mjs';
import {PDFDocument,StandardFonts,rgb,PDFName,PDFString} from 'pdf-lib';
import {WorkerMessageHandler} from 'pdfjs-dist/legacy/build/pdf.worker.mjs';
globalThis.pdfjsWorker={WorkerMessageHandler};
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
 await context.route(/^https?:/u,r=>r.abort());
 const page=await context.newPage();await page.addScriptTag({content:out.outputFiles[0].text});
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

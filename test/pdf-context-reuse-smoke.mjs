import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {createReadStream} from 'node:fs';
import {once} from 'node:events';
import {createHash} from 'node:crypto';
import {verifyContextVisual} from './pdf-context-reuse-visual-witness.mjs';
import {PDFDocument,StandardFonts} from 'pdf-lib';
import {chromium,webkit,devices,expect} from '@playwright/test';
import {openAdvanced,setTestWorkflowState,assertTestWorkflowState} from './open-advanced.mjs';
const mode=process.argv[2]??'desktop', isIos=mode==='ios-webkit';
const server=createServer((q,r)=>{
 if(q.method!=='GET'||q.url!=='/')return r.writeHead(404).end();
 r.writeHead(200,{'content-type':'text/html;charset=utf-8','cache-control':'no-store'});
 createReadStream(process.env.PAPERFLOW_TEST_HTML??'dist/維修手冊_離線翻譯.html').pipe(r);
});
server.listen(0,'127.0.0.1');await once(server,'listening');
const url='http://127.0.0.1:'+server.address().port+'/';
let browser;
try {
 browser=await (isIos?webkit:chromium).launch(isIos?{}:{executablePath:process.env.CHROME_PATH});
 const profile=isIos?devices['iPhone 13']:mode==='android-chromium'?devices['Pixel 7']:{};
 const ctx=await browser.newContext({...profile,serviceWorkers:'block'});
 await ctx.route(/^https?:/u,r=>r.request().url()===url&&r.request().isNavigationRequest()?r.continue():r.abort());
 // Passive actual glyph observation, only the unique page-four expected
 // target; use the browser's native painter, never inject target pixels.
 await ctx.addInitScript(()=>{
   const expected='用去離子水沖洗遮罩。',paints=[];let phase='cold';
   window.__contextPaintPhase=x=>{phase=x;};window.__contextPaints=()=>paints.slice();
   const proto=CanvasRenderingContext2D.prototype,fill=proto.fillText;
   proto.fillText=function(text,...args){
     if(text!==expected)return fill.call(this,text,...args);
     const {width,height}=this.canvas;
     let old=null;try{old=this.getImageData(0,0,width,height).data;}catch{}
     const result=fill.call(this,text,...args);
     let inkChanged=false;
     try{const next=this.getImageData(0,0,width,height).data;inkChanged=!!old&&next.some((v,i)=>v!==old[i]);}catch{}
     paints.push({phase,text,width,height,inkChanged});
     return result;
   };
 });
 const p=await ctx.newPage();
 await p.goto(url,{timeout:60000});
 await assertTestWorkflowState(p,'repeat-enabled',true);
 const doc=await PDFDocument.create(),font=await doc.embedFont(StandardFonts.Helvetica);
 for(let i=0;i<4;i++){
  const page=doc.addPage([580,300]);
  if(i===0){
   page.drawText('LAM 2300 EXELAN GRAPHITE ELECTRODE PM PROCEDURE:',{x:25,y:255,size:10,font});
   page.drawText('Vacuum chamber door cleaning procedure:',{x:25,y:215,size:10,font});
  }else page.drawText('Rinse the '+['shield','shield','lift ring','shield'][i]+' with '+(i===1?'UPW':'DI water')+'.',{x:25,y:230,size:14,font});
 }
 const file={name:'original-maintenance.pdf',mimeType:'application/pdf',buffer:Buffer.from(await doc.save())};
 const ready=async()=>p.locator('#pdf-compare-stage[data-ready="true"][data-page="4"]').waitFor({timeout:15000});
 const target='用去離子水沖洗遮罩。',sourcePage={height:300,baseline:230,fontSize:14,fontHeight:font.heightAtSize(14)};
 const digest=bytes=>createHash('sha256').update(bytes).digest('hex');
 const paint=async(phase,sourceSha)=>{
   const proof=await p.evaluate(verifyContextVisual,{fromMounted:true,phase,sourceSha,target,sourcePage});
   console.log(phase+' current source-owned Chinese paint '+JSON.stringify(proof));
   assert.ok(proof.ok,phase+' source-owned Chinese preview: '+JSON.stringify(proof));
   return {sourceSHA:proof.originalSHA,width:proof.width,height:proof.height};
 };
 await p.locator('#file').setInputFiles(file);
 await expect(p.locator('#count')).toHaveText('正文 4 / 4',{timeout:65000});
 await expect(p.locator('#results')).toContainText('用去離子水沖洗遮罩。');
 await p.waitForFunction(()=>!!JSON.parse(localStorage.getItem('paperflow.private-repeat.v1')||'{}').rows?.find(r=>r.pageProof?.keys?.length===4),null,{timeout:15000});
 await p.locator('#pdf-compare-page').selectOption('4');await ready();
 const cold=await paint('cold',digest(file.buffer));
 await p.locator('.remove').first().click();
 await p.evaluate(()=>window.__contextPaintPhase('warm'));
 doc.setSubject('different metadata and name; identical visible maintenance document');
 const renamed=Buffer.from(await doc.save());
 await p.locator('#file').setInputFiles({...file,name:'renamed-maintenance.pdf',buffer:renamed});
 await p.waitForFunction(()=>document.querySelector('#status').textContent.includes('已沿用'),null,{timeout:20000});
 await expect(p.locator('#results')).toContainText('用去離子水沖洗遮罩。');
 await p.locator('#pdf-compare-page').selectOption('4');await ready();
 const warm=await paint('warm',digest(renamed));
 assert.deepEqual(warm,cold,'identical visible original source page after changing only metadata/name');
 console.log('verified same-context cold and full-reuse PDF previews retain exact source and actual correct Chinese paint');
}finally{await browser?.close();server.closeAllConnections();server.close();}

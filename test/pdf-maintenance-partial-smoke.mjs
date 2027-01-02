import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {createReadStream} from 'node:fs';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {once} from 'node:events';
import {PDFDict,PDFDocument,PDFName,StandardFonts} from 'pdf-lib';
import {chromium,webkit,devices,expect} from '@playwright/test';
import {openAdvanced,setTestWorkflowState,assertTestWorkflowState} from './open-advanced.mjs';
const mode=process.argv[2]??'desktop', isIos=mode==='ios-webkit';
const axis='4.3.7 Select Home all Robot Axes and confirm. Keep clear of wafer handler as it moves.';
const staleAxis='4.3.7 選擇「Home all Robot Axes」（所有機器人軸歸原點）並確認。晶圓搬送機構移動時，請保持距離。';
const foreignAxis='4.3.7 選取所有機器人軸歸原點（Home all Robot Axes）並確認。晶圓搬送機構移動時，請遠離。';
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
 const p=await ctx.newPage();
 await p.goto(url,{timeout:60000});
 await assertTestWorkflowState(p,'repeat-enabled',true);
 async function fixture({otherPageEdit=false,qualifierEdit=false}={}){
 const doc=await PDFDocument.create(),font=await doc.embedFont(StandardFonts.Helvetica);
 for(let i=0;i<4;i++){
  const page=doc.addPage([580,300]);
  if(i===0){
   page.drawText('LAM 2300 EXELAN GRAPHITE ELECTRODE PM PROCEDURE:',{x:25,y:255,size:10,font});
   page.drawText('Vacuum chamber door cleaning procedure:',{x:25,y:215,size:10,font});
   page.drawText(axis,{x:25,y:175,size:8,font});page.drawText(axis,{x:25,y:140,size:8,font});
  }else if(i===2){
   page.drawText('AB-12345',{x:25,y:230,size:14,font});
   if(otherPageEdit)page.drawText('CD-67890',{x:25,y:200,size:14,font});
  }else page.drawText('Rinse the '+['shield','shield','lift ring','shield'][i]+' with '+(i===1||i===3&&qualifierEdit?'UPW':'DI water')+'.',{x:25,y:230,size:14,font});
 }
 return {name:'original-maintenance.pdf',mimeType:'application/pdf',buffer:Buffer.from(await doc.save())};
 }
 const file=await fixture();
 const ready=async()=>p.locator('#pdf-compare-stage[data-ready="true"][data-page="4"]').waitFor({timeout:15000});
 const paint=async()=>p.evaluate(()=>['#pdf-compare-before','#pdf-compare-after'].map(id=>document.querySelector(id).toDataURL()));
 await p.locator('#file').setInputFiles(file);
 await expect(p.locator('#count')).toHaveText('正文 4 / 4',{timeout:65000});
 await expect(p.locator('#results')).toContainText('用去離子水沖洗遮罩。');
 await p.waitForFunction(()=>!!JSON.parse(localStorage.getItem('paperflow.private-repeat.v1')||'{}').rows?.find(r=>r.pageProof?.keys?.length===4),null,{timeout:15000});
 await p.locator('#pdf-compare-page').selectOption('4');await ready();
 let exportCall=0;const exportInk=async pageNumber=>{
  const call=++exportCall;
  const event=p.waitForEvent('download',{timeout:25000});
  await p.locator('#save').click();
  const download=await event.catch(async error=>{const state=await p.evaluate(()=>({stage:document.querySelector('#save')?.dataset.exportStage,failure:document.querySelector('#save')?.dataset.exportFailure,status:document.querySelector('#status')?.textContent,heldPages:JSON.parse(document.querySelector('#count')?.dataset.ordinaryVisualPageEvidence??'[]').filter(x=>x.bodyUnresolved?.length||x.bodyTranslationMissing?.length||x.bodyReadingHeld?.length||x.imageReviewHeld).map(x=>({page:x.page,bodyUnresolved:x.bodyUnresolved,bodyTranslationMissing:x.bodyTranslationMissing,bodyReadingHeld:x.bodyReadingHeld,imageReviewHeld:x.imageReviewHeld}))}));console.error('Exact Save attempt '+call+' (requested page '+pageNumber+'): '+JSON.stringify(state));throw error;});
  const output=await readFile(await download.path()),pdf=await PDFDocument.load(output);
  if(pageNumber===3){
   const {getDocument,VerbosityLevel}=await import('pdfjs-dist/legacy/build/pdf.mjs'),task=getDocument({data:new Uint8Array(output),verbosity:VerbosityLevel.ERRORS});try{const reopened=await task.promise,pg=await reopened.getPage(3),source=(await pg.getTextContent()).items.filter(x=>x.str.trim()).map(x=>x.str);assert.deepEqual(source,['AB-12345','CD-67890'],'actual saved native identifiers remain searchable exactly once');}finally{await task.destroy();}
   const observation=await p.evaluate(()=>{const s=document.querySelector('#save')?.dataset,c=document.querySelector('#count')?.dataset,row=JSON.parse(c?.ordinaryVisualPageEvidence??'[]').find(x=>x.page===3);return {stage:s?.exportStage,plan:s?.ordinaryNativePagePlan,mixed:s?.mixedDraftPlan,frameReuse:s?.visualDraftFrameReuse,evidence:row&&{partial:row.partial,pngSHA:row.pngSHA,originalPNGSHA:row.originalPNGSHA,bodyUnresolved:row.bodyUnresolved,bodySearchCovered:row.bodySearchCovered,bodySourceSearchCovered:row.bodySourceSearchCovered,retainedPrintedLiteral:row.retainedPrintedLiteral,bodyTranslationMissing:row.bodyTranslationMissing,imageUnresolved:row.imageUnresolved,imageReviewHeld:row.imageReviewHeld}};});
   console.log(JSON.stringify({stage:'partial-identifier-native-route-observation',observation}));
  }
  const nodes=pdf.getPage(pageNumber-1).node.Resources().lookupMaybe(PDFName.of('XObject'),PDFDict);
  return (nodes?.entries()??[]).map(([,ref])=>createHash('sha256').update(pdf.context.lookup(ref).getContents()).digest('hex'));
 };
 const cold=await paint();
 assert.notEqual(cold[0],cold[1],'fresh known context paints Chinese in-place');
 const coldInk=await exportInk(4);
 assert.ok(coldInk.length,'fresh PDF export stamps the verified translation');
 // Exact old stale page-reuse entry. Only alter the generated test receipt
 // target, leave the actual current page identity and scope proof unchanged.
 await expect(p.locator('#results')).not.toContainText(staleAxis);
 assert.equal(await p.evaluate(([foreign,stale])=>{
  const key='paperflow.private-repeat.v1',raw=localStorage.getItem(key),cache=JSON.parse(raw);
  const row=cache.rows.find(x=>x.pageProof?.keys?.length===4&&x.value?.body?.[0]?.result?.filter(v=>v===foreign).length===2);
  if(!row)return 0;
  let replaced=0;row.value.body[0].result=row.value.body[0].result.map(v=>{if(v!==foreign)return v;replaced++;return stale;});
  row.value.body[0].review=false;row.value.body[0].caution=false;localStorage.setItem(key,JSON.stringify(cache));return replaced;
 },[foreignAxis,staleAxis]),2,'both duplicate source rows must be present in actual stale cache fixture');

 await p.locator('.remove').first().click();
 await p.locator('#file').setInputFiles(await fixture({otherPageEdit:true}));
 await expect(p.locator('#count')).toHaveText('正文 4 / 4',{timeout:65000});
 await expect(p.locator('#progress')).toHaveAttribute('data-reused-body','3');
 await expect(p.locator('#results')).toContainText('用去離子水沖洗遮罩。');
 await expect(p.locator('#results')).not.toContainText(staleAxis);
 const partialForeign=await p.locator('#results section').first().locator('pre[data-side="translation"]').textContent();
 assert.equal(partialForeign.split(foreignAxis).length-1,2);
 await expect(p.locator('#results section').first().locator('small')).toContainText('有待校對');

 await p.locator('#pdf-compare-page').selectOption('4');await ready();
 const partial=await paint();
 assert.equal(partial[0],cold[0],'unchanged source page under a true partial hit');
 assert.ok(partial[1]===cold[1]&&partial[1]!==partial[0],'partial cache kept Chinese reading but did not paint accepted unchanged-page procedure (preview=fresh '+(partial[1]===cold[1])+', preview=source '+(partial[1]===partial[0])+')');
 assert.deepEqual(await exportInk(4),coldInk,'partial PDF export must stamp the exact same Chinese ink');
 assert.deepEqual(await exportInk(3),[],'PDF export must not stamp a bare identifier');
 await p.locator('#pdf-compare-page').selectOption('3');
 await p.locator('#pdf-compare-stage[data-ready="true"][data-page="3"]').waitFor({timeout:15000});
 const ids=await p.evaluate(()=>{const [a,b]=['#pdf-compare-before','#pdf-compare-after'].map(id=>document.querySelector(id));if(a.width!==b.width||a.height!==b.height)return {sameSize:false,changed:null};const x=a.getContext('2d').getImageData(0,0,a.width,a.height).data,y=b.getContext('2d').getImageData(0,0,b.width,b.height).data;let changed=0;for(let k=0;k<x.length;k+=4)if(x[k]!==y[k]||x[k+1]!==y[k+1]||x[k+2]!==y[k+2]||x[k+3]!==y[k+3])changed++;return {sameSize:true,changed};});
 assert.deepEqual(ids,{sameSize:true,changed:0},'same current preview preserves exact original identifier ink with no overlay; PNG encoding is not the oracle');
 await p.locator('.remove').first().click();
 await p.locator('#file').setInputFiles(await fixture({qualifierEdit:true}));
 await expect(p.locator('#count')).toHaveText('正文 4 / 4',{timeout:65000});
 await expect(p.locator('#progress')).toHaveAttribute('data-reused-body','3');
 await p.locator('#pdf-compare-page').selectOption('4');await ready();
 const changed=await paint();
 assert.notEqual(changed[0],cold[0],'fluid edit changes the source');
 assert.notEqual(changed[1],cold[1],'fluid edit must never inherit the previous painted translation');
 assert.notEqual(changed[1],changed[0],'new, verified fluid must still be painted');
 assert.notDeepEqual(await exportInk(4),coldInk,'edited qualifier must refresh export ink');
 await expect(p.locator('#results')).not.toContainText('用去離子水沖洗遮罩。');
 await expect(p.locator('#results')).toContainText('用超純水沖洗遮罩。');
 console.log('partial cache reused three unchanged pages, still painted verified Chinese, preserved bare IDs, and recalculated the edited solvent');

}finally{await browser?.close();server.closeAllConnections();server.close();}

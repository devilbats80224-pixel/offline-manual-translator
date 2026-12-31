import {assertCurrentPdfGuideControls} from './pdf-guide-runtime-compatibility.mjs';
import {makeHostedPhases} from './hosted-phase-observation.mjs';
import {readVetted} from './read-vetted-browser.mjs';
import {openAdvanced,openUtility,setTestWorkflowState} from './open-advanced.mjs';
import assert from 'node:assert/strict';
import {createReadStream} from 'node:fs';
import {stat,readFile,mkdtemp,rm} from 'node:fs/promises';
import {createServer} from 'node:http';
import {once} from 'node:events';
import {createHash} from 'node:crypto';
import {resolve,join} from 'node:path';
import {launchFiles,assertLaunchBytes} from '../scripts/pages-launch-icons.mjs';
import {stagedSharedPaths,serveStagedShared} from './hosted-shared-assets.mjs';
import {stagePages} from '../scripts/stage-pages.mjs';
import {chromium} from '@playwright/test';
import {PDFDocument,PDFName,PDFRawStream,StandardFonts} from 'pdf-lib';

const phase=makeHostedPhases();
const tmp=await phase.during('package-temp',()=>mkdtemp(resolve('dist/.hosted-')));
let server, ctx;
try{
const output=join(tmp,'pages');
const full=join(output,'index.html');let bytes,sharedPaths=new Map(),sharedRuntime=false;
const paths=[],launchPaths=new Set(launchFiles.map(n=>'/offline-manual-translator/'+n));
server=createServer((req,res)=>{
  paths.push({method:req.method,path:req.url});
  if(serveStagedShared(sharedPaths,output,req,res))return;
  if(req.method==='GET'&&launchPaths.has(req.url)){const n=req.url.split('/').at(-1);res.writeHead(200,{'Content-Type':n.endsWith('.png')?'image/png':'application/manifest+json'});createReadStream(join(output,n)).pipe(res);return;}
  if(req.method!=='GET'||req.url!=='/offline-manual-translator/'){
    res.writeHead(404).end();return;
  }
  res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Content-Length':bytes,'Cache-Control':'no-store'});
  const stream=createReadStream(full);stream.on('error',()=>res.destroy());stream.pipe(res);
});
await phase.during('loopback-listen',()=>{
 const listening=once(server,'listening');
 server.listen(0,'127.0.0.1');
 return listening;
});
const url='http://127.0.0.1:'+server.address().port+'/offline-manual-translator/';
await phase.during('package-stage',()=>stagePages(resolve('dist/維修手冊_離線翻譯.html'),output,process.env.GITHUB_SHA??'0'.repeat(40),{assetRoot:url+'assets/core-frames/'}));
bytes=(await stat(full)).size;const staged=JSON.parse(await readFile(join(output,'build.json'),'utf8'));sharedPaths=stagedSharedPaths(staged);sharedRuntime=!!staged.shared_runtime_assets;
for(const n of launchFiles)assertLaunchBytes(n,await readFile(join(output,n)));
const unexpected=[],errors=[],profile=join(tmp,'isolated-profile');
const reopen=async()=>{
 if(ctx)await phase.during('chrome-close-for-restart',()=>ctx.close());
 ctx=await phase.during('chrome-launch',()=>chromium.launchPersistentContext(profile,{executablePath:process.env.CHROME_PATH,headless:true,acceptDownloads:true,serviceWorkers:'block',
   args:['--disable-background-networking','--disable-component-update','--disable-sync']}));
 await ctx.route(/^https?:/u,r=>{
   const req=r.request();
   if(req.method()==='GET'&&req.url()===url&&req.isNavigationRequest())return r.continue();
   if(req.method()==='GET'&&(launchPaths.has(new URL(req.url()).pathname)||sharedPaths.has(new URL(req.url()).pathname))&&new URL(req.url()).origin===new URL(url).origin&&!new URL(req.url()).search)return r.continue();
   unexpected.push(req.method()+' '+new URL(req.url()).origin);return r.abort();
 });
 const page=ctx.pages()[0]??await ctx.newPage();
 page.on('pageerror',e=>errors.push(e.message));
 assert.ok((await phase.during('hosted-navigation',()=>page.goto(url,{timeout:90000}))).ok());
 return page;
};
const privateKeys=page=>page.evaluate(()=>Object.keys(localStorage).filter(k=>{
 if(!k.startsWith('paperflow.')||k.endsWith('.enabled')||k==='paperflow.private-repeat-cleared.v1')return false;
 // This exact key holds deletion metadata only, never a source or a learned row.
 if(k==='paperflow.public-portable-clear-fence.v1')try{
  const flags=JSON.parse(localStorage.getItem(k));
  if(flags&&Object.getPrototypeOf(flags)===Object.prototype&&Object.keys(flags).sort().join(',')==='cache,memory'&&typeof flags.cache==='boolean'&&typeof flags.memory==='boolean')return false;
 }catch{}
 return true;
}));
const readRepeatPayload=()=>{
 const epoch=localStorage.getItem('paperflow.private-repeat-cleared.v1');
 return localStorage.getItem(epoch?'paperflow.private-repeat.v1:'+epoch:'paperflow.private-repeat.v1');
};
const clearRepeat=async page=>{
 const previous=await page.evaluate(()=>localStorage.getItem('paperflow.private-repeat-cleared.v1'));
 await page.locator('#repeat-clear').dispatchEvent('click');
 await page.waitForFunction(prior=>{
  const current=localStorage.getItem('paperflow.private-repeat-cleared.v1');
  return current&&current!==prior&&localStorage.getItem('paperflow.private-repeat.v1:'+current)===null;
 },previous);
};
const select=async(page,name,input)=>{
 await ctx.setOffline(!sharedRuntime);
 await page.locator('#file').setInputFiles({name,mimeType:'application/pdf',buffer:Buffer.from(input)});
 await page.waitForFunction(()=>document.querySelector('.doc-tab')?.dataset.stage==='ready'||document.querySelector('#status').dataset.bad==='true',null,{timeout:90000});
 assert.equal(await page.locator('.doc-tab').getAttribute('data-stage'),'ready',await page.locator('#status').textContent());
};
 let page=await reopen();
 assert.equal(await page.evaluate(()=>isSecureContext),true,'Loopback test must run in a trustworthy web origin');
 await phase.during('storage-panel-exact-cache-isolation',async()=>{
  await page.setViewportSize({width:390,height:844});
  await page.evaluate(async()=>{
   localStorage.setItem('paperflow.private-repeat.v1','fixture-cache');
   localStorage.setItem('sop-recent','fixture-other-site');
   const open=indexedDB.open('sop-storage-panel-proof',1);
   await new Promise((resolve,reject)=>{
    open.onupgradeneeded=()=>open.result.createObjectStore('check').put('protected','value');
    open.onsuccess=()=>{open.result.close();resolve();};open.onerror=()=>reject(open.error);
   });
  });
  await openUtility(page,'storage');
  await page.waitForFunction(()=>/13 B/u.test(document.getElementById('storage-cache-size').textContent));
  page.once('dialog',d=>d.accept());await page.locator('#storage-clear-selected').click();
  await page.waitForFunction(()=>/已清除/u.test(document.getElementById('storage-result').textContent));
  assert.equal(await page.evaluate(async()=>{
   const epoch=localStorage.getItem('paperflow.private-repeat-cleared.v1');
   if(!/^(?:locked|isolated):[a-f0-9]{32}$/u.test(epoch??'')||localStorage.getItem('paperflow.private-repeat.v1')!==null||
      localStorage.getItem('paperflow.private-repeat.v1:'+epoch)!==null||localStorage.getItem('sop-recent')!=='fixture-other-site')return false;
   const open=indexedDB.open('sop-storage-panel-proof',1);
   return new Promise((resolve,reject)=>{
    open.onsuccess=()=>{
     const db=open.result;try{
      const tx=db.transaction('check','readonly');const get=tx.objectStore('check').get('value');
      tx.oncomplete=()=>{db.close();resolve(get.result==='protected');};
      tx.onerror=()=>{db.close();reject(tx.error);};
     }catch(e){db.close();reject(e);}
    };open.onerror=()=>reject(open.error);
   });
  }),true,'clearing translator cache must not touch same-origin SOP records');
  page.once('dialog',dialog=>dialog.dismiss());
  await page.locator('input[name="storage-category"][value="memory"]').check();await page.locator('#storage-clear-selected').click();
  await page.locator('#utility-close').click();
  assert.equal(await page.locator('#storage-management').isVisible(),false,'storage returns to normal translation view');
  assert.equal(await page.locator('#drop').isVisible(),true);
  await page.evaluate(()=>localStorage.removeItem('sop-recent'));
  await page.setViewportSize({width:1280,height:720});
 });
 // This fixture owns the legacy three-file optional cache. The exact packed
 // durable-history fixture independently tests the default-on history path.
 await setTestWorkflowState(page,'saved-results-enabled',false);
 assert.match(await page.locator('#reference-count').textContent(),/目前內嵌：.*完整料號.*組清潔句型/u);
 assert.match(await page.locator('#reference-parts').textContent(),/HT4536DW-1.*鑽石研磨帶/u);
 assert.match(await page.locator('#reference-parts').textContent(),/FTPEN-1.*筆身.*裝研磨帶/u);
 assert.match(await page.locator('#reference-parts').textContent(),/HT4754.*同一次保養.*不代表可留到下一次/u);
 const names=page.locator('#reference-names');
 assert.match(await names.textContent(),/Foamtec International Co\., Ltd\..*豐美泰克國際有限公司/u);
 assert.equal(await names.getByRole('link',{name:/00829274/u,includeHidden:true}).getAttribute('href'),
  'https://www.findcompany.com.tw/trademark/00829274_086064626');
 assert.match(await names.textContent(),/Wilshire 污染管制部.*職能翻譯/u);
 assert.match(await page.locator('#reference-procedures').textContent(),/先刷洗再擦拭/u);
 assert.match(await page.locator('#reference-procedures').textContent(),/清潔研磨墊或研磨帶.*不帶入別份手冊的料號或號數/u);
 assert.equal(await page.locator('#memory-enabled').isChecked(),true,'已校對的原句與譯文：全新瀏覽器預設應勾選，實際未勾選');
 for(const id of ['repeat-enabled','learning-collect']){
   assert.equal(await page.locator('#'+id).isChecked(),false,'Explicitly disabled local saving must not retain document text: '+id);
 }
 const bmp=await page.evaluate(()=>{
   const c=document.createElement('canvas');c.width=1000;c.height=180;
   const g=c.getContext('2d');g.fillStyle='white';g.fillRect(0,0,c.width,c.height);g.fillStyle='black';g.font='64px sans-serif';g.fillText('DEGAS HEATER',45,104);
   return c.toDataURL('image/png').split(',')[1];
 });
 const pdf=await PDFDocument.create(),font=await pdf.embedFont(StandardFonts.Helvetica),image=await pdf.embedPng(Buffer.from(bmp,'base64'));
 const pg=pdf.addPage([500,360]);
 pg.drawText('Through-Glass Via',{x:50,y:340,size:10,font});
 pg.drawText('Flexible Copper Clad Laminate',{x:50,y:322,size:10,font});
 pg.drawText('Coil',{x:50,y:300,size:18,font});
 pg.drawText('Vacuum pressure gauge',{x:50,y:263,size:11,font});
 pg.drawText('Stylus XY Position',{x:50,y:267,size:12,font});
 pg.drawText('Concentrate on scrubbing only the top portion of chamber walls (the areas above heater)',{x:50,y:230,size:9,font});
 pg.drawText('Pull the ScrubPAD across the UltraSOLV Sponge in one direction to remove residue from the pad.',{x:50,y:202,size:8,font});
 pg.drawText('Plasma etch endpoint monitoring',{x:50,y:181,size:10,font});
 pg.drawText('Polishing pad conditioning',{x:50,y:36,size:10,font});
 pg.drawImage(image,{x:45,y:100,width:410,height:74});
 phase.checkpoint('first-source-translate');
 const input=await pdf.save();

 await page.evaluate(()=>{const events=[];window.__hostedPreviewPhases=events;document.querySelector('#pdf-compare-stage').addEventListener('paperflow-preview-ui-phase',e=>{const d=e.detail;if(events.length<96&&typeof d?.phase==='string'&&/^ui-[a-z-]{1,100}$/u.test(d.phase)&&Number.isSafeInteger(d.page)&&Number.isSafeInteger(d.ticket)&&Number.isSafeInteger(d.at))events.push({phase:d.phase,page:d.page,ticket:d.ticket,at:d.at});});});
 await select(page,'fresh-computer-private-marker.pdf',input);
 assert.match(await page.locator('#results').textContent(),/線圈/u);
 assert.match(await page.locator('#results').textContent(),/玻璃穿孔/u);
 assert.match(await page.locator('#results').textContent(),/軟性銅箔基板/u);
 assert.match(await page.locator('#results').textContent(),/真空壓力計/u,'Cold hosted/offline candidate must compose the vetted ITRI label');
 assert.match(await page.locator('#results').textContent(),/電漿蝕刻終點監測/u);
 assert.match(await page.locator('#results').textContent(),/拋光墊修整/u);
 assert.match(await page.locator('#results').textContent(),/觸針的 XY 位置（Stylus XY Position）/u);
 assert.match(await page.locator('#results').textContent(),/只刷洗腔室內壁位於加熱器上方的部分。/u);
 assert.match(await page.locator('#results').textContent(),/沿同一方向拉過 UltraSOLV 海綿墊.*去掉研磨墊上沾到的殘留物/u);
 assert.match(await page.locator('#ocr-results').textContent(),/DEGAS HEATER/iu,'OCR must have captured source data for this privacy test to count');
 // A preview now stays visible while the OCR overlay is drawn. Do not
 // sample the pixels from the valid earlier (translated-body only) canvas.
 await page.locator('#pdf-compare-stage[data-page="1"][data-ready="true"][data-images-ready="true"]').waitFor({timeout:12000}).catch(async cause=>{
  const observed=await page.evaluate(()=>{const s=document.querySelector('#pdf-compare-stage').dataset;return {ready:s.ready==='true',imagesReady:s.imagesReady==='true',deferred:s.nativeProofDeferred==='true',updating:s.updating==='true',bodyOnly:s.nativeBodyOnly==='true',phasePage:Number(s.page)||null,queue:document.querySelector('.doc-tab')?.dataset.stage,phases:window.__hostedPreviewPhases};}).catch(()=>null);
  console.log('HOSTED_PREVIEW_FIRST_FAILURE',JSON.stringify(observed));throw cause;
 });
 assert.ok(await page.locator('#pdf-compare').isVisible(),'The hosted entry must open the result preview without a click');
 assert.ok(await page.locator('#region-mode').isEnabled(),'The hosted preview must expose crop translation');
 await assertCurrentPdfGuideControls(page);
 // The source fixture has one black raster label on white paper. Bind the
 // comparison to that exact visible source glyph mask; the old green caption
 // below the figure is NOT original-position translation.
 const assertLabelMask=async(before,after)=>{
   const mask=await page.evaluate(([before,after])=>{
     const a=document.getElementById(before),b=document.getElementById(after),w=a.width,h=a.height;
     if(w!==b.width||h!==b.height)return null;
     const A=a.getContext('2d').getImageData(0,0,w,h).data,B=b.getContext('2d').getImageData(0,0,w,h).data;
     // Keep the original 3px at 1.8px/pt physical halo, not a different
     // mask when the independent viewer renders the saved page at 2px/pt.
     const sx=w/500,sy=h/360,padX=Math.ceil(3*sx/1.8-1e-9),padY=Math.ceil(3*sy/1.8-1e-9),pixel=(x,y)=>(y*w+x)*4,ink=(v,i)=>Math.max(v[i],v[i+1],v[i+2])<160;
     const left=Math.round(45*sx),right=Math.round(455*sx),top=Math.round(186*sy),bottom=Math.round(260*sy),adjacent=Math.round(301*sy);
     let xmin=w,xmax=0,ymin=h,ymax=0,sourceInk=0,targetInk=0,changed=0,exterior=0,green=0;
     for(let y=top;y<bottom;y++)for(let x=left;x<right;x++)if(ink(A,pixel(x,y))){sourceInk++;xmin=Math.min(xmin,x);xmax=Math.max(xmax,x);ymin=Math.min(ymin,y);ymax=Math.max(ymax,y);}
     if(!sourceInk)return null;
     for(let y=top;y<adjacent;y++)for(let x=left;x<right;x++){
       const i=pixel(x,y),inside=x>=xmin-padX&&x<=xmax+padX&&y>=ymin-padY&&y<=ymax+padY;
       if(inside&&ink(B,i))targetInk++;
       if(B[i]<65&&B[i+1]>60&&B[i+1]<150&&B[i+2]>65&&B[i+2]<165)green++;
       if(A[i]!==B[i]||A[i+1]!==B[i+1]||A[i+2]!==B[i+2]||A[i+3]!==B[i+3]){if(inside)changed++;else exterior++;}
     }
     return {sourceInk,targetInk,changed,exterior,green};
   },[before,after]);
   assert.ok(mask&&mask.sourceInk>300&&mask.targetInk>300&&mask.changed>300,'Actual original glyph region must be replaced: '+JSON.stringify(mask));
   assert.equal(mask.exterior,0,'Protected image remainder and adjacent space must be pixel exact');
   assert.equal(mask.green,0,'An old green adjacent caption is not original-position replacement');
   return mask;
 };
 assert.match(await page.locator('#ocr-results').textContent(),/除氣加熱器/u);
 const previewMask=await assertLabelMask('pdf-compare-before','pdf-compare-after');
 console.log(JSON.stringify({hostedOriginalOcrPreview:previewMask}));
 phase.checkpoint('first-pdf-save');
 const event=page.waitForEvent('download',{timeout:30000});await page.locator('#save').click();const download=await event;
 const savedBytes=await readFile(await download.path()),out=await PDFDocument.load(savedBytes);
 assert.deepEqual(out.getPages().map(p=>p.getSize()),[{width:500,height:360}]);
 const imageHashes=doc=>doc.context.enumerateIndirectObjects().flatMap(([,x])=>
  x instanceof PDFRawStream&&x.dict.get(PDFName.of('Subtype'))===PDFName.of('Image')?[createHash('sha256').update(x.getContents()).digest('hex')]:[]);
 const originalImages=imageHashes(await PDFDocument.load(input)),savedImages=imageHashes(out);
 assert.ok(originalImages.length>0&&savedImages.length>0);
 const visualDraft=download.suggestedFilename().includes('原位視覺草稿');
 if(visualDraft){
   assert.match(await page.locator('#status').textContent(),/原位視覺草稿/u);
   assert.match(out.getTitle()??'',/視覺草稿/u);
 }else{
   assert.ok(originalImages.every(hash=>savedImages.includes(hash)),'Native Save must retain the original embedded photo bytes');
   assert.ok(savedImages.length>=originalImages.length+2,'Native output includes body translation and original-position OCR overlay');
 }
 const report=page.waitForEvent('download');
 await (await openAdvanced(page,'layout-report')).click();
 const reported=await report;const evidence=JSON.parse(await readFile(await reported.path(),'utf8'));
 const placement=evidence.find(x=>x.state==='ocr-image-text-replaced'&&/DEGAS HEATER/iu.test(x.source??''));
 assert.match(placement?.translation??'',/除氣加熱器/u,'Preview original-position replacement must survive actual Save, not become a neighboring caption');
 assert.ok(!evidence.some(x=>x.state==='ocr-image-caption'&&/DEGAS HEATER/iu.test(x.source??'')),'No neighboring caption may replace the visible original-position draft');
 if(visualDraft){
   // The exported visual draft deliberately strips unverified physical
   // layout metadata. Its independent reopened pixels below are the proof.
   assert.equal(placement.saveVerified,false);
   assert.equal(placement.semanticApproved===true,false);
 }else{
   assert.ok(placement?.sourceBox?.length===4&&placement.box?.length===4&&placement.anchor?.length===4);
   assert.ok(placement.box[0]>=placement.anchor[0]&&placement.box[1]>=placement.anchor[1]&&placement.box[2]<=placement.anchor[2]&&placement.box[3]<=placement.anchor[3]);
 }
 await reported.delete();
 // Independently reopen the downloaded PDF via the real original/translated
 // pair viewer and compare pixels, not just the in-memory preview or report.
 await page.locator('#compare-existing').click();
 await page.locator('#pair-source').setInputFiles({name:'synthetic-original.pdf',mimeType:'application/pdf',buffer:Buffer.from(input)});
 await page.locator('#pair-translation').setInputFiles({name:'synthetic-downloaded.pdf',mimeType:'application/pdf',buffer:savedBytes});
 await page.locator('#pair-open').click();
 await page.locator('#pair-stage[data-ready=true]').waitFor({timeout:12000});
 const savedMask=await assertLabelMask('pair-before','pair-after');
 console.log(JSON.stringify({hostedOriginalOcrSave:savedMask,visualDraft}));
 await page.locator('#pair-clear').click();
 await download.delete();

 assert.deepEqual(await privateKeys(page),[],'The optional legacy storage remains off; no raw source payload is introduced into localStorage');
 phase.checkpoint('vetted-terms-and-reopen');
 const correction={scope:'fab',source:'The transparent cover stays in its original position.',translation:'透明外蓋保持原位。'};
 const importCorrection=async(row=correction,receipt='已新增 1 筆')=>{
   await page.locator('#memory-import').setInputFiles({name:'room-only.json',mimeType:'application/json',
    buffer:Buffer.from(JSON.stringify({schema:'paperflow-corrections-v1',items:[row]}))});
   await page.waitForFunction(expected=>document.getElementById('memory-status').textContent.includes(expected),receipt,{timeout:8000});
 };
 await importCorrection();
 assert.deepEqual(await privateKeys(page),[],'No new legacy/private storage key is written');
 const stored=JSON.parse(await page.evaluate(readVetted,'corrections'));
 assert.deepEqual(stored.items.map(({source,translation})=>({source,translation})),[{source:correction.source,translation:correction.translation}]);
 page=await reopen();
 assert.equal(await page.locator('#memory-enabled').isChecked(),true);
 assert.equal(await page.evaluate(readVetted,'corrections'),JSON.stringify(stored,null,2),'Verified pairs survive real browser restart on this device');
 await page.locator('#memory-enabled').evaluate(el=>{el.checked=false;el.dispatchEvent(new Event('change'));});
 await page.locator('#memory-clear').evaluate(el=>el.click());
 await page.waitForFunction(()=>document.getElementById('memory-status').textContent.includes('已移至本機回收區'));
 assert.ok((await page.evaluate(readVetted)).recycle?.length>0);assert.equal(await page.evaluate(readVetted,'corrections'),'');
 await importCorrection(correction,'已略過 1 筆回收中的譯句');
 assert.match(await page.locator('#memory-status').textContent(),/已新增 0 筆/u,'Disabling memory must not revive a recycled row even for this tab');
 assert.equal(await page.evaluate(readVetted,'corrections'),'');
 const sessionCorrection={scope:'fab',source:'Check the film on the cover.',translation:'確認外蓋上的薄膜。'};
 await importCorrection(sessionCorrection);
 assert.match(await page.locator('#memory-status').textContent(),/已新增 1 筆.*未保存到瀏覽器/u);
 assert.equal(await page.evaluate(readVetted,'corrections'),'','A different correction can be imported for this tab without durable active rows');
 const sessionExport=page.waitForEvent('download');await page.locator('#memory-export').evaluate(el=>el.click()); // legacy session-only diagnostic
 const sessionDownload=await sessionExport;try{const sessionRows=JSON.parse(await readFile(await sessionDownload.path(),'utf8')).items;assert.deepEqual(sessionRows.map(({source,translation})=>({source,translation})),[{source:sessionCorrection.source,translation:sessionCorrection.translation}],'The active tab contains only B, never the recycled A');}finally{await sessionDownload.delete();}
 assert.deepEqual(await privateKeys(page),[],'A manual import with memory disabled must remain session-only');
 page=await reopen();
 assert.equal(await page.locator('#memory-enabled').isChecked(),true,'Legacy off must not disable the basic workflow on restart');
 assert.deepEqual(await privateKeys(page),[],'Session-only document data must not survive a real browser restart');
 assert.equal(await page.locator('#repeat-enabled').isChecked(),true,'Legacy off must not disable fixed same-file reuse on restart');
 await page.locator('#repeat-enabled').evaluate(el=>{el.checked=true;el.dispatchEvent(new Event('change'));});
 await select(page,'explicit-repeat-opt-in.pdf',input);
 try{
  await page.waitForFunction(readRepeatPayload,null,{timeout:8000});
 }catch(e){
  throw Error('同檔快取：預期已完成的 PDF 能寫入選用的本機快取；實際無快取。最後成功：PDF 文字與圖片處理完畢；最早失敗：保存翻譯結果。',{cause:e});
 }
 const storedBody=JSON.parse(await page.evaluate(readRepeatPayload)).rows[0].value.body;
 assert.equal(storedBody.length,1,'保存的頁面應與完成的翻譯一致');
 assert.ok(storedBody.every(row=>!('keptOriginal' in row)),'頁面預覽的執行期計數不得破壞已存在的快取欄位');
 const snapshotEvent=page.waitForEvent('download');
 await (await openAdvanced(page,'workspace-save')).click();
 const snapshotDownload=await snapshotEvent;
 assert.match(snapshotDownload.suggestedFilename(),/\.paperflow$/u,'使用者開啟快速再用後，仍可儲存工作快照');
 const completeSnapshot=await readFile(await snapshotDownload.path());

 const again=await reopen();
 assert.equal(await again.locator('#repeat-enabled').isChecked(),true);
 await ctx.setOffline(!sharedRuntime);
 await again.locator('#file').setInputFiles({name:'renamed-same-original.pdf',mimeType:'application/pdf',buffer:Buffer.from(input)});
 await again.waitForFunction(()=>document.getElementById('status').textContent.includes('已沿用這份原檔'),null,{timeout:9000});
 assert.ok(await again.locator('#prep').isEnabled(),'No attempt to initialize the language model for identical bytes');
 await again.waitForFunction(()=>document.getElementById('pdf-compare-stage').dataset.page==='1',null,{timeout:12000});
 assert.ok(await again.locator('#save').isEnabled());
 assert.match(await again.locator('#ocr-results').textContent(),/DEGAS HEATER/iu);
 await clearRepeat(again);
 await again.locator('#repeat-enabled').evaluate(el=>{el.checked=false;el.dispatchEvent(new Event('change'));});
 page=await reopen();
 assert.deepEqual(await privateKeys(page),[],'Cleared samples must not return when the browser restarts');
 assert.equal(await page.locator('#repeat-enabled').isChecked(),true,'Legacy off must not disable fixed same-file reuse on restart');

 // A deliberately isolated diagnostic no-persistence state still must not save.
 // Ordinary restart automatically re-enables same-file reuse.
 phase.checkpoint('durable-history-restore');
 const restoreComplete=async p=>{
  await ctx.setOffline(!sharedRuntime);
  await p.locator('#workspace-open').setInputFiles({name:'complete.paperflow',mimeType:'application/octet-stream',buffer:completeSnapshot});
  await p.waitForFunction(()=>document.querySelector('#status').textContent.includes('已讀回'),null,{timeout:15000});
 };
 await setTestWorkflowState(page,'saved-results-enabled',false);
 await restoreComplete(page);
 assert.deepEqual(await privateKeys(page),[],'Opening a complete snapshot in diagnostic no-persistence state does not persist it');
 page=await reopen();
 await page.locator('#repeat-enabled').evaluate(el=>{el.checked=true;el.dispatchEvent(new Event('change'));});
 const originalHeaderSize=completeSnapshot.readUInt32BE();
 const partial=JSON.parse(completeSnapshot.subarray(4,4+originalHeaderSize));
 partial.jobs[0].imageSections=[];
 const partialHeader=Buffer.from(JSON.stringify(partial)),partialLength=Buffer.alloc(4);
 partialLength.writeUInt32BE(partialHeader.length);
 await ctx.setOffline(!sharedRuntime);
 await page.locator('#workspace-open').setInputFiles({name:'partial.paperflow',mimeType:'application/octet-stream',
   buffer:Buffer.concat([partialLength,partialHeader,completeSnapshot.subarray(4+originalHeaderSize)])});
 await page.waitForFunction(()=>document.querySelector('#status').textContent.includes('已讀回'),null,{timeout:15000});
 assert.deepEqual(await privateKeys(page),[],'缺少圖片結果的快照不可登記為完整同檔重用');
 page=await reopen();
 await restoreComplete(page);
 const imported=JSON.parse(await page.evaluate(readRepeatPayload)??'null');
 assert.ok(imported?.rows.length===1,'完整快照：已開啟同檔暫存且正文、圖字都已匯入，預期保存一筆；實際未保存');
 assert.equal(imported.rows[0].value.body.length,1);
 assert.equal(imported.rows[0].value.images.length,1);
 page=await reopen();
 await ctx.setOffline(!sharedRuntime);
 await page.locator('#file').setInputFiles({name:'raw-original-after-snapshot.pdf',mimeType:'application/pdf',buffer:Buffer.from(input)});
 await page.waitForFunction(()=>document.getElementById('status').textContent.includes('已沿用這份原檔'),null,{timeout:9000});
 assert.match(await page.locator('#ocr-results').textContent(),/DEGAS HEATER/iu);
 assert.ok(await page.locator('#prep').isEnabled());
 await clearRepeat(page);
 await page.locator('#repeat-enabled').evaluate(el=>{el.checked=false;el.dispatchEvent(new Event('change'));});
 page=await reopen();
 await setTestWorkflowState(page,'saved-results-enabled',false);

 // Reopen a v1 receipt with text rejected before any OCR label was accepted.
 // Its first line is shared with an ordinary empty page, not a review signal.
 phase.checkpoint('ocr-fixtures');
 const simple=await PDFDocument.create();
 const f=await simple.embedFont(StandardFonts.Helvetica);
 simple.addPage([400,250]).drawText('Coil',{x:25,y:200,size:14,font:f});
 const fixture=Buffer.from(await simple.save());
 const makeOCRWorkspace=(name,rejected)=>{
  const lines=['本頁無可確認的圖中文字。'],result=['本頁無可辨識的點陣圖片。'];
  if(rejected){lines.push('另有 1 段辨識不確定。');result.push('未翻譯；請直接核對原圖。');}
  const options={schema:'paperflow-workspace-v1',preset:'fab',glossary:'',jobs:[{name,bytes:fixture.length,mime:'application/pdf',glossary:'',
   sections:[{label:'PDF 第 1 頁',lines:['Coil'],result:['線圈'],review:false,caution:false}],
   imageSections:[{label:'PDF 第 1 頁 · 圖片辨識待校（0 段）',lines,result,review:true,caution:false}]}]};
  const header=Buffer.from(JSON.stringify(options)),n=Buffer.alloc(4);
  n.writeUInt32BE(header.length);
  return Buffer.concat([n,header,fixture]);
 };
 const openOCRWorkspace=async(name,rejected)=>{
  if(await page.locator('.doc-tab').count())page.once('dialog',d=>d.accept());
  await ctx.setOffline(!sharedRuntime);
  await page.locator('#workspace-open').setInputFiles({name:'ocr-review.paperflow',mimeType:'application/octet-stream',buffer:makeOCRWorkspace(name,rejected)});
  await page.waitForFunction(label=>document.querySelector('.doc-tab')?.textContent.includes(label)&&document.querySelector('#status').textContent.includes('已讀回'),name,{timeout:15000});
 };
 const getDownload=async id=>{
  const promise=page.waitForEvent('download',{timeout:25000});
  await (await openAdvanced(page,id.slice(1))).click({timeout:12000});
  const download=await promise;
  return {name:download.suggestedFilename(),bytes:await readFile(await download.path())};
 };
 await openOCRWorkspace('rejected-only.pdf',true);
 assert.match(await page.locator('.doc-tab').innerText(),/草稿待校對/u,'rejected-only OCR must not look like a complete translation');
 const reading=await getDownload('#reading');
 assert.match(reading.bytes.toString('utf8'),/第 1 頁.*圖片辨識待校[\s\S]*另有 1 段辨識不確定/u);
 const exported=await getDownload('#save');
 assert.match(exported.name,/_繁中_圖中文字待校對\.pdf$/u);
 assert.match(await page.locator('#status').textContent(),/1 頁圖中文字尚未確認/u);
 assert.equal((await PDFDocument.load(exported.bytes)).getPageCount(),1);
 const imageReport=JSON.parse((await getDownload('#layout-report')).bytes.toString('utf8'));
 assert.equal(imageReport.filter(x=>x.state==='image-ocr-review'&&x.page===1&&x.uncertain===1).length,1);
 await openOCRWorkspace('empty-artwork.pdf',false);
 assert.match(await page.locator('.doc-tab').innerText(),/譯稿可預覽/u);
 assert.doesNotMatch((await getDownload('#reading')).bytes.toString('utf8'),/圖片辨識待校|辨識不確定/u);
 assert.match((await getDownload('#save')).name,/_繁中\.pdf$/u);
 assert.doesNotMatch(await page.locator('#status').textContent(),/圖中文字尚未確認/u);

 phase.checkpoint('chamber-fixtures');
 const chamberReference=page.locator('#reference-chambers');
 assert.match(await chamberReference.textContent(),/除氣腔室.*水分.*預清洗腔室.*氧化層/u);
 assert.equal(await chamberReference.getByRole('link',{includeHidden:true}).count(),2);
 for(const [name,title,english,expected,role] of [
  ['preclean.pdf','AMAT Endura Preclean Chamber SOP','Remove native oxide from the wafer surface before deposition',/自然形成的氧化層去除/u,/預清洗腔室.*氧化層/u],
  ['degas.pdf','AMAT Endura Degas Chamber SOP','Heat the wafer to remove adsorbed moisture before deposition',/加熱晶圓.*吸附在上面的水分/u,/除氣腔室.*水分/u]
 ]){
  await page.locator('button.remove').first().click();
  const item=await PDFDocument.create(),font=await item.embedFont(StandardFonts.Helvetica),p=item.addPage([470,300]);
  p.drawText(title,{x:40,y:250,font,size:14});
  p.drawText(english,{x:40,y:180,font,size:11});
  await select(page,name,await item.save());
  const chamberContext=await openAdvanced(page,'chamber-context');
  assert.equal(await chamberContext.isVisible(),true,'document-specific chamber context is reachable');
  assert.match(await chamberContext.innerText(),role,name);
  assert.match(await page.locator('#results').innerText(),expected,name);
 }
 assert.deepEqual(paths.filter(p=>!launchPaths.has(p.path)&&!sharedPaths.has(p.path)),Array.from({length:9},()=>({method:'GET',path:'/offline-manual-translator/'})));
 assert.deepEqual(unexpected,[],'No file, model, telemetry or OCR requests after importing a document');
 assert.deepEqual(errors,[]);
 console.log(process.platform+' hosted subpath: approved pairs only by default; browser restart and explicit off; offline OCR, preview, download, opt-in reopen and clear passed');
 await phase.during('chrome-close-before-sop',()=>ctx.close());ctx=null;
 // Exercise the locally packaged full receiver in the already-required
 // hosted browser gate. The stage route is never tested against a stub.
 const {execFileSync}=await import('node:child_process');
 const sharedPort=server.address().port;const closing=once(server,'close');server.close();server.closeAllConnections();await closing;server=null;
 await phase.during('sop-roi-child',()=>execFileSync(process.execPath,
   ['test/sop-full-roi-browser.mjs',output],{stdio:'inherit',env:{...process.env,PAPERFLOW_SHARED_TEST_PORT:String(sharedPort)}}));
}finally{
 await phase.during('parent-cleanup',async()=>{
  try{await ctx?.close();}finally{
   try{
    if(server?.listening){
     const closed=new Promise((resolve,reject)=>server.close(error=>error?reject(error):resolve()));
     server.closeAllConnections();
     await closed;
    }
   }finally{await rm(tmp,{recursive:true,force:true});}
  }
 });
}

// Keep the new hosted paths mandatory under the existing cross-OS CI job.
const {execFileSync}=await import('node:child_process');
for(const viewport of ['desktop','android-chromium']){
 await phase.during(viewport==='desktop'?'catalog-desktop-child':'catalog-android-child',()=>
  execFileSync(process.execPath,['test/public-catalog-smoke.mjs',viewport],{stdio:'inherit',env:{...process.env,TEST_CATALOG_RESUME:viewport==='desktop'?'1':'0'}}));
}

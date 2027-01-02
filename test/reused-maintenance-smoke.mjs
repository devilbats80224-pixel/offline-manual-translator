import {createHash} from 'node:crypto';
import {currentReusePageReady} from './current-reuse-preview-evidence.mjs';
import {openAdvanced,setTestWorkflowState,assertTestWorkflowState,armRealStopAfterBody} from './open-advanced.mjs';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {createReadStream} from 'node:fs';
import {stat} from 'node:fs/promises';
import {chromium,webkit,devices,expect} from '@playwright/test';
import {PDFDocument,StandardFonts,rgb,degrees} from 'pdf-lib';
import {verifyTitleSurprise,verifyFlatToolsOptIn} from './title-surprise-check.mjs';
import {installKnownReuseWorkerWitness} from './reused-maintenance-worker-witness.mjs';

const selected=process.argv[2]??'desktop',ios=selected==='ios-webkit';
assert.ok(['desktop','ios-webkit','android-chromium'].includes(selected),'Expected an explicit supported profile, received '+JSON.stringify(selected));
const knownStage=process.argv[3]??'all';
assert.ok(['all','base','reviewed'].includes(knownStage)&&!(selected==='desktop'&&knownStage!=='all'),'exact mobile known test split only');
if(knownStage!=='reviewed'){
const file=process.env.PAPERFLOW_TEST_HTML??'dist/維修手冊_離線翻譯.html',size=(await stat(file)).size;
const endpoint='/offline-manual-translator/';
const server=createServer((req,res)=>{
 if(req.method!=='GET'||req.url!==endpoint){res.writeHead(404).end();return;}
 res.writeHead(200,{'content-type':'text/html; charset=utf-8','content-length':size});
 createReadStream(file).pipe(res);
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const url='http://127.0.0.1:'+server.address().port+endpoint;
let browser;
try{
 browser=await (ios?webkit:chromium).launch(ios?{}:{executablePath:process.env.CHROME_PATH});
 const profile=ios?devices['iPhone 13']:selected==='android-chromium'?devices['Pixel 7']:{};
 const c=await browser.newContext({...profile,serviceWorkers:'block'});
 const requests=[],publicModelQueries=[],nearMissModelQueries=[],errors=[];let workerStarts=0,sourcePhase="initial";
 await c.addInitScript(installKnownReuseWorkerWitness);
 await c.route(/^https?:/u,async r=>{
  const req=r.request(),u=new URL(req.url());
  if(req.url()===url&&req.isNavigationRequest())return r.continue();
  // The independently printed AMAT P5000 header explicitly permits its
  // exact public model lookup, not the source phrase, filename or bytes.
  const keys=[...u.searchParams.keys()].sort().join(',');
  if(req.method()==='GET'&&u.origin==='https://www.foamtecintlwcc.com'&&u.pathname==='/wp-json/wp/v2/media'&&keys==='_fields,per_page,search'&&u.searchParams.get('search')==='amat-p5000'&&u.searchParams.get('per_page')==='20'&&u.searchParams.get('_fields')==='slug,source_url,mime_type'&&req.postData()===null){
   publicModelQueries.push('AMAT P5000');return r.abort();
  }
  // The intentionally unmatched HOT PLATE source has an independently
  // printed public LAM 2300 model, not a valid graphite-electrode scope.
  // If the actual unresolved owner requests literature, only that exact
  // model identifier may leave it. No raw source, title, filename or
  // credential is allowed, and an empty mocked response cannot admit terms.
  if(['near-miss-scope','known-graphite-scope'].includes(sourcePhase)&&req.method()==='GET'&&u.origin==='https://www.foamtecintlwcc.com'&&u.pathname==='/wp-json/wp/v2/media'&&keys==='_fields,per_page,search'&&u.searchParams.get('search')==='lam-2300'&&u.searchParams.get('per_page')==='20'&&u.searchParams.get('_fields')==='slug,source_url,mime_type'&&req.postData()===null){
   const headers=await req.allHeaders();assert.equal(headers.referer,undefined);assert.equal(headers.cookie,undefined);assert.equal(headers.authorization,undefined);
   nearMissModelQueries.push({phase:sourcePhase,model:'LAM 2300'});return r.fulfill({contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:'[]'});
  }
  requests.push({phase:sourcePhase,method:req.method(),provider:u.origin,path:u.pathname,queryKeys:[...u.searchParams.keys()].sort().join(','),querySHA:createHash('sha256').update(u.search).digest('hex')});return r.abort();
 });
 const p=await c.newPage();p.on('pageerror',e=>errors.push(e.message));
 p.on('worker',()=>workerStarts++);
 await p.goto(url,{timeout:90000});
 await verifyTitleSurprise(p);
 await verifyFlatToolsOptIn(browser,profile,url);
 await expect(p.locator('#file')).toBeVisible();
 await expect(p.locator('#save')).toBeHidden();
 for(const id of ['go','stop','page-step','reading','workspace-save','repeat-enabled'])
   await expect(p.locator('#'+id),id+' should not crowd the primary interface').toBeHidden({timeout:1500});
 const resultTools=p.locator('#result-more');
 const resultSummary=p.locator('#settings-open');
 // Closing a native dialog queues its close event. Put focus on the next
 // control before that event runs, as a fast keyboard user can do.
 const nextFocus=await p.evaluate(async()=>{
  const dialog=document.getElementById('title-surprise');
  const summary=document.getElementById('settings-open');
  document.getElementById('title-surprise-trigger').click();
  if(!dialog.open)throw new Error('Title dialog did not open before the focus check');
  const afterClose=new Promise(resolve=>dialog.addEventListener('close',()=>resolve({
   onSummary:document.activeElement===summary,
   actual:document.activeElement?.id || document.activeElement?.tagName,
  }),{once:true}));
  dialog.close();
  summary.focus();
  if(document.activeElement!==summary)throw new Error('Could not focus the settings toolbar control after closing the dialog');
  return afterClose;
 });
 assert.equal(nextFocus.onSummary,true,
  'Expected focus to stay on the settings toolbar control after the title dialog close event; actual: '+nextFocus.actual);
 await resultSummary.press('Enter');
 await expect(p.locator('#storage-management')).toBeVisible();
 await expect(resultTools).toBeHidden();
 await p.locator('#utility-close').press('Enter');
 await expect(p.locator('#storage-management')).toBeHidden();
 await expect(p.locator('#workspace-open')).toHaveCount(1);
 assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'The simplified view must fit the mobile viewport');

 // After app load, the route above denies every HTTP(S) request other than navigation.
 const doc=await PDFDocument.create(),font=await doc.embedFont(StandardFonts.Helvetica);
 for(const text of [
  'Place a hazardous waste bag beside the chamber so the HT4754 UltraSOLV® sponge and Diamond ScrubPAD can be rinsed with DI water.',
  'Insert the HT1732 UltraSOLV® swab into the center hole of the Degas Heater Assembly to keep moisture out of the heater (See Fig 9).',
  'Using DI water, lightly dampen UltraSOLV® sponge and HT4536D 360 grit diamond ScrubPAD. Ensure items are only lightly dampened and not dripping with DI water (See Fig 6).',
 ]){
  const firstPage=doc.getPageCount()===0;
  const page=doc.addPage([1100,420]);page.drawText(text,{x:40,y:340,size:10,font});
  if(firstPage){
   page.drawText('Fig 12: UltraSOLV Sponge wiping loose residue on surface of preclean chamber.',{x:40,y:285,size:10,font});
   const heading='VACUUM CHAMBER DOOR CLEANING PROCEDURE:';
   page.drawText(heading,{x:40,y:235,size:14,font,color:rgb(.05,.16,.58)});
   page.drawLine({start:{x:40,y:233},end:{x:40+font.widthOfTextAtSize(heading,14),y:233},thickness:.7,color:rgb(.05,.16,.58)});
  }
 }
 const step=await c.newPage();
 await step.goto(url,{timeout:90000});
 await armRealStopAfterBody(step);
 await step.locator('#file').setInputFiles({name:'partial-first-preview.pdf',mimeType:'application/pdf',buffer:Buffer.from(await doc.save())});

 await expect(step.locator('#count')).toHaveText('正文 1 / 3',{timeout:45000});
 await expect(step.locator('#pdf-compare-open')).toBeEnabled({timeout:3500});
 await step.locator('#pdf-compare-open').click();
 await step.locator('#pdf-compare-stage[data-ready="true"][data-page="1"]').waitFor({timeout:15000});
 assert.equal(await step.locator('#pdf-compare-stage').getAttribute('data-layout-pages'),'1');
 await expect(step.locator('#pdf-compare-page')).toBeVisible();
 await expect(step.locator('#pdf-compare-range')).toBeVisible();
 await expect(step.locator('#region-mode')).toBeVisible();
 await expect(step.locator('#pdf-compare-page option[value="2"]')).toBeDisabled();
 await expect(step.locator('#save')).toBeDisabled();
 await expect(step.locator('#pdf-compare-note')).toContainText('其餘頁面尚未全部處理');
 await step.close();
 await p.evaluate(()=>{
  window.firstProgressivePreviewOffer=null;
  const panel=document.getElementById('pdf-compare');
  new MutationObserver(()=>{if(!panel.hidden&&!window.firstProgressivePreviewOffer)window.firstProgressivePreviewOffer=document.getElementById('count').textContent;}).observe(panel,{attributes:true,attributeFilter:['hidden']});
 });
 const t=performance.now();
 sourcePhase="known-degas";await p.locator('#file').setInputFiles({name:'unseen-degas-maintenance-example.pdf',mimeType:'application/pdf',buffer:Buffer.from(await doc.save())},{timeout:20000});
 const terminal=await p.waitForFunction(()=>document.querySelector('.doc-tab')?.dataset.stage==='ready'||document.querySelector('#status')?.dataset.bad==='true',null,{polling:250,timeout:45000});
 assert.equal(await terminal.jsonValue(),true);
 assert.equal(await p.locator('.doc-tab').getAttribute('data-stage'),'ready',await p.locator('#status').textContent());
 await expect(p.locator('#count')).toHaveText('正文 3 / 3');
 assert.equal(await p.evaluate(()=>window.firstProgressivePreviewOffer),'正文 1 / 3','cold automatic preview must open when page 1 is ready, not after the entire file');
 for(const text of ['危害廢棄物袋','HT1732 UltraSOLV® 拭子','不可滴水','表面鬆動的殘留物','真空腔室門的清潔步驟：'])
   await expect(p.locator('#results pre[data-side=translation]').filter({hasText:text})).toHaveCount(1);
 await expect(p.locator('#progress')).toHaveAttribute('data-procedure-hits','4');
 await expect(p.locator('#progress')).toHaveAttribute('data-memory-hits','0');
 const witness=await p.evaluate(()=>globalThis.__knownReuseWorkerWitness());
 console.log(JSON.stringify({stage:'known-reuse-worker-protocol',...witness,observedWorkerEvents:workerStarts}));
 assert.equal(witness.starts,workerStarts,'account for every actual worker, not only one protocol');
 assert.equal(witness.translationStarts,0,'known reusable text must still bypass translation model startup');
 assert.equal(witness.translationMessages,0,'known reusable text must not dispatch model inference');
 assert.equal(witness.unknownStarts,0,'every other worker must complete exact local OCR protocol');
 assert.ok(witness.ocrStarts>0&&witness.ocrRecognize>0,'native vector underline now requires bounded source-image OCR');
 const coverage=await p.locator('#count').evaluate(e=>JSON.parse(e.dataset.sourceCoverage));
 assert.equal(coverage.graphicSourceUnknown,1,'underline graphic observation remains unknown, not accepted');
 assert.equal(coverage.visualAccepted,false);
 console.log(JSON.stringify({stage:'known-reuse-source-coverage',graphicSourceUnknown:coverage.graphicSourceUnknown}));

 await p.locator('#pdf-compare-stage[data-ready="true"][data-page="1"]').waitFor({timeout:15000});
 const region=await p.evaluate(()=>{
  const canvases=['pdf-compare-before','pdf-compare-after'].map(id=>document.getElementById(id));
  if(!canvases.every(x=>x?.width>0))return null;
  const [before,after]=canvases.map(c=>{
   const left=Math.floor(c.width*38/1100),top=Math.floor(c.height*169/420);
   return c.getContext('2d').getImageData(left,top,Math.floor(c.width*390/1100),Math.ceil(c.height*24/420)).data;
  });
  let diff=0,blue=0;
  for(let i=0;i<before.length;i+=4){
   if(before[i]!==after[i]||before[i+1]!==after[i+1]||before[i+2]!==after[i+2])diff++;
   if(after[i+2]>after[i]+30&&after[i+2]>after[i+1]+24)blue++;
  }
  return {diff,blue};
 });
 assert.ok(region?.diff>30&&region.blue>20,'translated heading must replace the original in its blue preview region; observed '+JSON.stringify(region));

 // No workbook or glossary import: the fresh document identifies its own scope.
 let scopeCase=0;
 for(const [head,source,expected] of [
  ['AMAT P5000 CVD CHAMBER',['HT4536D-10','HT4536DS-10','HT4540S-10'],[/360\s+Grit\s*鑽石研磨墊.*HT4536D-10/u,/360\s+Grit\s*開槽式鑽石研磨墊.*HT4536DS-10/u,/400\s+Grit\s*開槽式碳化矽研磨墊.*HT4540S-10/u]],
  ['TEL OXS ETCH',['HT5723B-1','HT5291K-5'],[/MiraWIPE® 大型無塵擦拭布.*HT5723B-1/u,/黑色 PolyCHECK® 檢查用擦拭布.*HT5291K-5/u]],
  ['Lam Rainbow 9600 Metal Etch System',['Exit Load Lock'],[/出口裝載室/u]],
  ['AMAT PVD TxZ Chamber',['HT5790S-EHS','HT4580DC3-1'],[/預浸超純水.*HT5790S-EHS/u,/800\s+Grit\s*鑽石研磨盤.*HT4580DC3-1/u]],
 ]){
  await p.locator('.remove').first().click();
  const single=await PDFDocument.create(),f=await single.embedFont(StandardFonts.Helvetica),pg=single.addPage([520,360]);
  for(const [i,line] of [head,...source].entries())pg.drawText(line,{x:40,y:315-i*38,size:13,font:f});
  sourcePhase="fresh-scope";await p.locator('#file').setInputFiles({name:'fresh-scope-example.pdf',mimeType:'application/pdf',buffer:Buffer.from(await single.save())},{timeout:20000});
  await p.waitForFunction(()=>document.querySelector('.doc-tab')?.dataset.stage==='ready'||document.querySelector('#status')?.dataset.bad==='true',null,{polling:250,timeout:45000});
  assert.equal(await p.locator('.doc-tab').getAttribute('data-stage'),'ready',await p.locator('#status').textContent());
  const text=await p.locator('#results pre[data-side=translation]').innerText();
  expected.forEach(re=>assert.match(text,re,head));
  if(head.startsWith('TEL'))assert.doesNotMatch(text,/2[24]\s*[×x]\s*44/u,'Never invent or resolve conflicting cloth sizes');
  const scopeWitness=await p.evaluate(()=>globalThis.__knownReuseWorkerWitness());
  console.log(JSON.stringify({stage:'fresh-scope-title',case:scopeCase++,translationStarts:scopeWitness.translationStarts-witness.translationStarts,translationMessages:scopeWitness.translationMessages-witness.translationMessages}));
  assert.equal(scopeWitness.translationStarts,witness.translationStarts,'known scoped title/parts must not start a model');
  assert.equal(scopeWitness.translationMessages,witness.translationMessages,'known scoped title/parts must not dispatch inference');
 }

 // Official model context is read locally on first import, never derived from a private filename.
 for(const [title,want] of [['TEL CLEAN TRACK LITHIUS',1],['TEL CLEAN TRACK ACT 8',0]]){
  await p.locator('.remove').first().click();
  await assertTestWorkflowState(p,'auto-start',true);
  const oem=await PDFDocument.create(),f=await oem.embedFont(StandardFonts.Helvetica),pg=oem.addPage([500,310]);
  pg.drawText(title,{x:24,y:270,size:12,font:f});
  sourcePhase="oem-context";await p.locator('#file').setInputFiles({name:'local-oem-context-fixture.pdf',mimeType:'application/pdf',buffer:Buffer.from(await oem.save())});
  await p.waitForFunction(()=>!document.querySelector('#file').disabled&&document.querySelector('.doc-tab'));
  await expect(p.locator('#oem-context-sources a')).toHaveCount(want);
  if(want)await expect(p.locator('#oem-context-sources a')).toHaveAttribute('href','https://www.tel.com/product/lithius.html');
 }
 // Actual candidate bundle collection: a lookalike revision must not use Utah's dictionary.
 for(const [revision,want] of [['1-051910',11],['1-051911',0]]){
  await p.locator('.remove').first().click();
  await assertTestWorkflowState(p,'auto-start',true);
  const issue=await PDFDocument.create(),font=await issue.embedFont(StandardFonts.Helvetica);
  for(let i=0;i<7;i++){
   const pg=issue.addPage([420,310]);
   for(const [j,line] of ['Tencor Profilometer SOP','Page '+(i+1)+' of 7','Revision '+revision,'Stylus Force'].entries())
    pg.drawText(line,{x:24,y:270-38*j,size:12,font});
  }
  sourcePhase="clean-scope";await p.locator('#file').setInputFiles({name:'clean-scope-probe.pdf',mimeType:'application/pdf',buffer:Buffer.from(await issue.save())});
  await p.waitForFunction(()=>!document.querySelector('#file').disabled&&document.querySelector('.doc-tab'));
  assert.equal(await p.locator('.doc-tab').getAttribute('data-reviewed-terms'),String(want),'Utah P-10 terms scope / revision '+revision);
 }
 // Fresh upload can enable the verified CMP glossary without local storage;
 // the source-specific identifier must be checked, not guessed from its prefix.
 for(const [sku,want] of [['FS206',13],['FS207',0]]){
  await p.locator('.remove').first().click();
  const cmp=await PDFDocument.create(),f=await cmp.embedFont(StandardFonts.Helvetica);
  for(let i=0;i<5;i++){
   const pg=cmp.addPage([550,325]);
   const lines=i===0?['AMAT CMP','TUNGSTEN AND OXIDE SLURRY CLEAN']:i===4?['LEXAN PANEL CLEAN',sku+' ScrubCLEAN Sponge']:['CMP glossary scope sample'];
   for(const [k,line] of lines.entries())pg.drawText(line,{x:25,y:273-k*35,size:12,font:f});
  }
  sourcePhase="cmp-scope";await p.locator('#file').setInputFiles({name:'cmp-corpus-scope-synthetic.pdf',mimeType:'application/pdf',buffer:Buffer.from(await cmp.save())});
  await p.waitForFunction(()=>!document.querySelector('#file').disabled&&document.querySelector('.doc-tab'));
  assert.equal(await p.locator('.doc-tab').getAttribute('data-reviewed-terms'),String(want),'CMP scope and exact manufacturer SKU '+sku);
 }
 // Exact component title reuses the reviewed terms. The same model's hot
 // plate must not inherit graphite-electrode vocabulary or the photo labels.
 for(const [hardware,want] of [['GRAPHITE ELECTRODE',6],['HOT PLATE',0]]){
  await p.locator('.remove').first().click();
  const lam=await PDFDocument.create(),font=await lam.embedFont(StandardFonts.Helvetica);
  for(let i=0;i<5;i++){
   const pg=lam.addPage([500,350]);
   const lines=i===0?['LAM 2300 EXELAN FLEX','OXIDE ETCH '+hardware]:i===1?['LAM 2300 EXELAN '+hardware+' PM PROCEDURE:']:['Fixture only'];
   for(const [j,line] of lines.entries())pg.drawText(line,{x:25,y:300-j*32,font,size:12});
  }
  sourcePhase=hardware==='HOT PLATE'?'near-miss-scope':'known-graphite-scope';await p.locator('#file').setInputFiles({name:'same-vendor-near-miss.pdf',mimeType:'application/pdf',buffer:Buffer.from(await lam.save())});
  await p.waitForFunction(()=>!document.querySelector('#file').disabled&&document.querySelector('.doc-tab'),null,{timeout:15000});
  assert.equal(await p.locator('.doc-tab').getAttribute('data-reviewed-terms'),String(want),hardware+' scope in shipped bundle');
  await p.locator('.doc-tab[data-stage=ready]').waitFor({timeout:0});
  assert.equal(await p.locator('.doc-tab').getAttribute('data-reviewed-terms'),String(want),hardware+' actual completed owner scope cannot be changed by public search');
  if(hardware==='HOT PLATE')assert.ok(!(await p.evaluate(()=>JSON.parse(localStorage.getItem('paperflow.public-manual-sources.v1')??'[]'))).some(r=>r.model==='LAM 2300'),'empty exact model search must not become published source authority');
 }
 await assertTestWorkflowState(p,'auto-start',true);
 // Prove a byte-different re-save reuses the result and a one-page
 // visual edit cannot reuse the old page. No production manuals in CI.
 await p.locator('.remove').first().click();
 await assertTestWorkflowState(p,'repeat-enabled',true);
 const four=await PDFDocument.create(),h=await four.embedFont(StandardFonts.Helvetica);
 for(let i=0;i<4;i++){
  const pg=four.addPage([960,300]);
  pg.drawText('Insert the HT1732 UltraSOLV® swab into the center hole of the Degas Heater Assembly to keep moisture out of the heater (See Fig '+(i+8)+').',{x:35,y:255,size:12,font:h});
 }
 const inFile={name:'seed.pdf',mimeType:'application/pdf',buffer:Buffer.from(await four.save())};
 sourcePhase='seed';await p.locator('#file').setInputFiles(inFile);
 await p.waitForFunction(()=>JSON.parse(localStorage.getItem('paperflow.private-repeat.v1')||'{}').rows?.some(r=>r.pageProof?.keys?.length===4),null,{timeout:25000}).catch(async cause=>{
  const state=await p.evaluate(()=>{const num=id=>document.querySelector('#'+id)?.textContent.match(/\d+\s*\/\s*\d+/u)?.[0]??null;let proofs=[];try{proofs=(JSON.parse(localStorage.getItem('paperflow.private-repeat.v1')||'{}').rows??[]).slice(0,20).map(r=>r.pageProof?.keys?.length??0);}catch{}return {queue:document.querySelector('.doc-tab')?.dataset.stage,body:num('count'),images:num('ocr-count'),repeatEnabled:!!document.querySelector('#repeat-enabled')?.checked,running:document.querySelector('#stop')?.disabled===false,error:document.querySelector('#status')?.dataset.bad==='true',proofs};}).catch(()=>null);
  console.log('REPEAT_SEED_FIRST_FAILURE',JSON.stringify(state));throw cause;
 });
 await p.locator('.remove').first().click();
 four.setSubject('New producer metadata only');
 const repacked=Buffer.from(await four.save());
 assert.notDeepEqual(repacked,inFile.buffer);
 sourcePhase='same-content';await p.locator('#file').setInputFiles({...inFile,name:'same-page-content.pdf',buffer:repacked});
 await p.waitForFunction(()=>document.querySelector('#status').textContent.includes('已沿用'),null,{timeout:25000});
 // Check the actual currently selected completed page, not a specific
 // renderer or a forced two-canvas eviction policy. Reuse must not copy
 // and reopen the original for each page. Read the current same-run
 // Chinese content when returning to an unchanged page.
 const selectCurrent=async number=>{
  try{
   await p.locator('#pdf-compare-stage[data-ready="true"][data-page="'+number+'"]').waitFor({timeout:15000});
   await p.waitForFunction(currentReusePageReady,{page:Number(number)},{timeout:15000});
  }catch(error){
   const diagnostic=await p.evaluate(expectedPage=>{const stage=document.querySelector('#pdf-compare-stage'),tab=document.querySelector('.doc-tab[aria-pressed=true]'),read=key=>{try{return JSON.parse(stage?.dataset[key]??'null');}catch{return null;}},panel=document.querySelector('#pdf-compare');return {expectedPage,selectedPage:Number(document.querySelector('#pdf-compare-page')?.value)||null,panelHidden:panel?.hidden===true,stagePage:Number(stage?.dataset.page)||null,ready:stage?.dataset.ready==='true',updating:stage?.dataset.updating==='true',imageReady:stage?.dataset.imagesReady==='true',job:tab?.dataset.job??null,documentStage:tab?.dataset.stage??null,processing:tab?.dataset.processing??null,readyPages:Number(tab?.dataset.visualReady)||0,completePages:Number(tab?.dataset.visualComplete)||0,open:read('previewOpenDiagnostic'),join:read('previewJoinDiagnostic'),close:read('previewCloseDiagnostic'),mounted:read('mountedCompletionAudit')};},Number(number)).catch(()=>null);
   console.log('CURRENT_REUSE_PREVIEW_FIRST_FAILURE',JSON.stringify(diagnostic));throw error;
  }
 };
 const pageReading=async number=>p.locator('#results > section').evaluateAll((xs,n)=>{const page=xs.find(x=>x.querySelector('h3')?.textContent?.match(/^PDF 第 (\d+) 頁/u)?.[1]===String(n));return page?.querySelector('[data-side=translation]')?.textContent??null;},Number(number));
 await selectCurrent(1);const firstReading=await pageReading(1);assert.ok(firstReading?.trim()&&/\p{Script=Han}/u.test(firstReading),'first current preview has readable Chinese content');
 await p.locator('#pdf-compare-page').selectOption('4');await selectCurrent(4);assert.ok((await pageReading(4))?.trim(),'selected other page has its translation');
 await p.locator('#pdf-compare-page').selectOption('1');await selectCurrent(1);assert.equal(await pageReading(1),firstReading,'return to unchanged page retains the same current reading');
 await p.evaluate(length=>{
  const original=ArrayBuffer.prototype.slice;
  window.previewSourceCopies=0;
  ArrayBuffer.prototype.slice=function(start,end){
   if(this.byteLength===length&&start===0&&end===undefined&&
      new Uint8Array(this,0,5).join(',')==='37,80,68,70,45')window.previewSourceCopies++;
   return Reflect.apply(original,this,arguments);
  };
 },repacked.length);
 for(const number of ['2','3','1']){
  await p.locator('#pdf-compare-page').selectOption(number);
  await selectCurrent(number);
  assert.ok((await pageReading(number))?.trim(),'selected page '+number+' has translated reading');
 }
 assert.equal(await pageReading(1),firstReading,'returning to page one keeps the verified reading');
 assert.equal(await p.evaluate(()=>window.previewSourceCopies),0,'page switches should not copy and reopen the same source PDF');
 const download=p.waitForEvent('download',{timeout:22000});
 await p.locator('#save').click();
 const translated=await PDFDocument.load(await (await import('node:fs/promises')).readFile(await (await download).path()));
 assert.equal(translated.getPageCount(),4,'independent download must still include all pages');

 await p.locator('.remove').first().click();
 const edited=await PDFDocument.load(repacked);
 edited.getPages()[2].drawRectangle({x:70,y:30,width:28,height:18,color:rgb(1,0,0)});
 const editedBytes=Buffer.from(await edited.save());
 assert.notDeepEqual(editedBytes,repacked);
 sourcePhase='edited-one-page';await p.locator('#file').setInputFiles({...inFile,name:'one-page-edited.pdf',buffer:editedBytes});
 await p.waitForFunction(()=>document.querySelector('#progress').dataset.reusedBody==='3'&&document.querySelector('#count').textContent.includes('4 / 4'),null,{timeout:25000}).catch(async error=>{
   const phase=await p.locator('#status').textContent().catch(()=> 'unavailable');
   const pageReuse=await p.locator('#repeat-note').textContent().catch(()=> 'unavailable');
   throw new Error('expected 3 of 4 unchanged pages to reuse; '+pageReuse+'; phase='+phase,{cause:error});
 });
 // The edited original is a different edition-local automatic-memory
 // identity. Three matching visual pages must independently revalidate
 // their body readings; the progress assertion above still requires all 3.
 assert.equal(await p.locator('#repeat-note').textContent(),'找到 3 頁原文相符，將重新核對語意；通過才沿用。');
 // The edited vector page is not admitted by the unchanged native body.
 // Current source inventory keeps its generic OCR observation unknown.
 await p.waitForFunction(()=>document.querySelector('#ocr-count').textContent==='圖片頁面 4 / 4',null,{timeout:25000});
 const editedCoverage=await p.locator('#count').evaluate(e=>JSON.parse(e.dataset.sourceCoverage));
 assert.equal(editedCoverage.graphicSourceUnknown,1);
 assert.equal(editedCoverage.visualAccepted,false);

 const rotated=await PDFDocument.create(),rotatedFont=await rotated.embedFont(StandardFonts.Helvetica);
 const rp=rotated.addPage([1100,420]);rp.setRotation(degrees(90));
 rp.drawText('Using DI water, lightly dampen UltraSOLV® sponge and HT4536D 360 grit diamond ScrubPAD. Ensure items are only lightly dampened and not dripping with DI water (See Fig 6).',{x:40,y:340,size:10,font:rotatedFont});
 await p.locator('.remove').first().click();
 sourcePhase="rotated-known";await p.locator('#file').setInputFiles({name:'rotated-native-fallback.pdf',mimeType:'application/pdf',buffer:Buffer.from(await rotated.save())});
 await p.locator('#pdf-compare-stage[data-ready="true"][data-page="1"]').waitFor({timeout:15000});
 assert.equal(await p.locator('#pdf-compare-stage').getAttribute('data-render-path'),'pdf','90-degree original must keep the supported PDF preview fallback');
 assert.equal(await p.evaluate(()=>{const a=document.querySelector('#pdf-compare-before'),b=document.querySelector('#pdf-compare-after');return a.height>a.width&&a.height===b.height&&a.width===b.width;}),true,'rotated fallback preserves source orientation and matching geometry');
 assert.deepEqual(requests,[]);assert.deepEqual(publicModelQueries,[],'Approved complete AMAT P5000 source requires no public preflight');
 assert.ok(nearMissModelQueries.every(q=>q.model==='LAM 2300'));assert.equal(new Set(nearMissModelQueries.map(q=>q.phase)).size,nearMissModelQueries.length,'same unresolved model within one current fixture must not query twice');console.log(JSON.stringify({stage:'near-miss-scoped-public-lookup',queries:nearMissModelQueries,wrongScopePromotion:false}));
 assert.deepEqual(errors,[]);
 console.log('Verified cleaning phrases: '+selected+', new PDF, known headings and procedure text reused, '+Math.round(performance.now()-t)+' ms, zero model initialization, zero public lookups for approved complete source');
}finally{await browser?.close();await new Promise(r=>server.close(r));}

// Both existing required mobile jobs also exercise the packaged private exact-file path.
// Run it after closing the known-text browser so the two never overlap on mobile CI.
if(selected!=='desktop')await import('./mobile-snapshot-reuse.mjs');
}
if(knownStage!=='base'){

// Extend the existing required cross-device Actions worker. These fixtures are
// ours, and are never copied into a shipping build or matched on public files.
const {createReviewedBrowserPool,setReviewedBrowserPool}=await import('./reviewed-browser-pool.mjs');
const reviewedProfile=selected==='desktop'?'desktop-chromium':selected;
const reviewedPool=createReviewedBrowserPool();
setReviewedBrowserPool(reviewedPool);
const flags=['FIGURE_PACK_MODE','ATLAS_PACK_MODE','PROTECTED_PACK_MODE','PARTIAL_PACK_MODE','PARTIAL_PACK_FULL_MODE','CONFLICT_PACK_MODE'];
const names=[...flags,'PAPERFLOW_REVIEWED_PROFILE'];
const prev=Object.fromEntries(names.map(name=>[name,process.env[name]]));
try{
 process.env.PAPERFLOW_REVIEWED_PROFILE=reviewedProfile;
 const modes=[['0','0','0','0','0','0'],['1','0','0','0','0','0'],['1','1','0','0','0','0'],['1','0','1','0','0','0'],['1','0','0','1','1','0'],['0','0','0','0','0','1']];
 for(const [index,mode] of modes.entries()){
  flags.forEach((name,i)=>{process.env[name]=mode[i];});
  // Each module still creates an isolated server, browser contexts and mock
  // fixture contents; it only borrows the profile's already-started browser.
  let timer;
  try{
   await Promise.race([import('./reviewed-pack-browser.mjs?fixture='+index),new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('Prepared-page fixture '+(index+1)+' timed out')),120000);})]);
  }finally{clearTimeout(timer);}
 }
}finally{
 for(const name of names){if(prev[name]===undefined)delete process.env[name];else process.env[name]=prev[name];}
 try{await reviewedPool.close();}finally{setReviewedBrowserPool(null);}
}

// The same checked bundle must keep late unapproved citations from changing the visible preview; approved role positives remain separately required.
await import('./late-verified-term-browser.mjs');
await import('./procedure-dimension-browser.mjs');

// Desktop keeps both groups in its existing aggregate. Required mobile jobs
// run the second group in an independently timed step on the same artifact.
if(selected==='desktop'){
 await import('./automatic-translation-memory-browser.mjs');
 await import('./parallel-inference-smoke.mjs');
 await import('./pdf-maintenance-context-suites.mjs');
}

}

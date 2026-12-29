import {getDocument,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {openAdvanced,openUtility} from './open-advanced.mjs';
import {assertHeldNoModelSaveStatus} from './shared-no-model-save-status.mjs';
import {chromium} from '@playwright/test';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import fs from 'node:fs/promises';
import {PDFDocument,PDFName,PDFString,StandardFonts,degrees,rgb} from 'pdf-lib';
import {makeWorkspace} from '../src/workspace.mjs';
import {defaultTerms} from '../src/glossary.mjs';
import assert from 'node:assert/strict';
const name=resolve('dist/ci-no-model-test-fixture.html');
const fixtureAdmissionTimeout=12000;
async function selectReadyFixture(page,fixture){
 const file=page.locator('#file');
 const named=page.locator('#queue [data-job]').filter({hasText:fixture.name});
 const intake=page.locator('#file:not([disabled])');
 const diagnostic=()=>page.evaluate(filename=>{
  const input=document.getElementById('file'),stop=document.getElementById('stop');
  const queue=[...document.querySelectorAll('#queue [data-job]')], row=queue.find(n=>n.textContent.startsWith(filename+' · '));
  return {inputDisabled:input.disabled,jobRunning:!stop.disabled,queueSize:queue.length,namedStage:row?.dataset.stage??'absent',statusIsReadError:row?.textContent.includes('無法讀取')??false};
 },fixture.name);
 let phase='wait for intake';
 try{
  await intake.waitFor({timeout:fixtureAdmissionTimeout});
  assert.equal(await named.count(),0,'fixture must not match a previously enqueued job');
  phase='select fixture';
  await file.setInputFiles(fixture);
  const deadline=Date.now()+fixtureAdmissionTimeout;
  phase='wait for named job admission';
  await named.waitFor({timeout:Math.max(1,deadline-Date.now())});
  phase='wait for named job ready';
  await page.waitForFunction(filename=>[...document.querySelectorAll('#queue [data-stage="ready"]')].some(n=>n.textContent.startsWith(filename+' · ')),fixture.name,{timeout:Math.max(1,deadline-Date.now())});
 }catch(error){
  const state=await diagnostic();
  if(['verified-figure-wipe.pdf','pdf-link-example.pdf'].includes(fixture.name))console.log(JSON.stringify({liteIntake:{fixture:fixture.name,phase,...state}}));
  throw new Error('Controlled fixture '+fixture.name+' failed: '+phase+'; '+JSON.stringify(state),{cause:error});
 }
}
const b=await chromium.launch({executablePath:process.env.CHROME_PATH,headless:true,args:['--disable-background-networking']});
try{
 const c=await b.newContext({offline:true,acceptDownloads:true});const p=await c.newPage();
 const attempted=[];await c.route(/^https?:/u,x=>{attempted.push(x.request().url());return x.abort();});
 // Simulate site feature policy denying model creation; this test must never download a language pack.
 await p.addInitScript(()=>Object.defineProperty(globalThis,'Translator',{value:undefined,configurable:false}));
 await p.goto(pathToFileURL(name).href);
 assert.equal(await p.locator('script[data-resource]').count(),0);
 assert.equal(await p.locator('#public-sentence-option').getAttribute('hidden'),'');
 assert.equal(await p.locator('#native-fallback-options').getAttribute('hidden'),'');
 assert.doesNotMatch(await p.locator('meta[http-equiv="Content-Security-Policy"]').getAttribute('content'),/api\.mymemory\.translated\.net/u);
 await p.locator('#prep').dispatchEvent('click');
 assert.match(await p.locator('#status').textContent(),/不提供本機翻譯/u);
 assert.ok(await p.locator('#go').isDisabled());
 assert.deepEqual(attempted,[]);
 assert.equal(await p.locator('#engine-error-detail').textContent(),'這個桌面瀏覽器或目前網頁不提供本機翻譯。未改用雲端。');
 const unexpected=await c.newPage();
 await unexpected.addInitScript(()=>Object.defineProperty(globalThis,'Translator',{value:{availability:async()=>{throw Error('synthetic unexpected engine detail');}},configurable:false}));
 await unexpected.goto(pathToFileURL(name).href);
 await unexpected.locator('#prep').dispatchEvent('click');
 await unexpected.waitForFunction(()=>document.getElementById('status').dataset.bad==='true');
 assert.doesNotMatch(await unexpected.locator('#status').textContent(),/synthetic unexpected engine detail/u);
 assert.doesNotMatch(await unexpected.locator('#engine-error-detail').textContent(),/synthetic unexpected engine detail/u);
 assert.deepEqual(await unexpected.evaluate(()=>{const d=JSON.parse(localStorage.getItem('paperflow.engine-diagnostic.v1'));return {keys:Object.keys(d).sort(),error:d.error};}),{keys:['error','recovery','stage','time'],error:'engine-error'});
 await unexpected.close();
 const fresh=await c.newPage();
 await fresh.addInitScript(()=>Object.defineProperty(globalThis,'Translator',{value:{
   availability:async()=> 'downloadable',
   create:async()=>{window.unexpectedModelRequest=true;throw Error('language-pack download attempted');},
 },configurable:false}));
 await fresh.goto(pathToFileURL(name).href);
 await fresh.locator('#prep').dispatchEvent('click');
 await fresh.waitForFunction(()=>document.getElementById('status').textContent.includes('未回報'));
 assert.equal(await fresh.evaluate(()=>Boolean(window.unexpectedModelRequest)),false);
 assert.ok(await fresh.locator('#go').isDisabled());
 const reader=fresh;
 const narrow=await PDFDocument.create(), pdfPage=narrow.addPage([120,150]);
 const nf=await narrow.embedFont(StandardFonts.Helvetica);
 pdfPage.drawText('OK',{x:10,y:110,font:nf,size:12});
 const cautionPage=narrow.addPage([400,150]), caution='Never load a mask without stripping off the photoresist.';
 cautionPage.drawText(caution,{x:10,y:110,font:nf,size:12});
 const rotatePage=narrow.addPage([400,150]);
 rotatePage.drawText('Rotated caption',{x:100,y:20,font:nf,size:12,rotate:degrees(90)});
 const photoPage=narrow.addPage([400,150]), photoLabel='Removed heater assembly';
 const photo=await narrow.embedPng(Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMBAAZ/h1sAAAAASUVORK5CYII=','base64'));
 photoPage.drawImage(photo,{x:15,y:34,width:260,height:100});
 photoPage.drawText(photoLabel,{x:60,y:90,font:nf,size:12});
 const terms=defaultTerms('fab');
 const narrowFile=new File([await narrow.save()],'narrow.pdf',{type:'application/pdf'});
 const narrowWork=await makeWorkspace([{file:narrowFile,glossary:terms,sections:[{label:'PDF 第 1 頁',lines:['OK'],result:['保護蓋必須確認沒有變形和破裂'],caution:false,review:false},{label:'PDF 第 2 頁',lines:[caution],result:['請先卸載光罩。'],caution:false,review:false},{label:'PDF 第 3 頁',lines:['Rotated caption'],result:['旋轉的圖說'],caution:false,review:false},{label:'PDF 第 4 頁',lines:[photoLabel],result:['已拆下的加熱器組件'],caution:false,review:false}]}],terms,'fab');
 await reader.locator('#workspace-open').setInputFiles({name:'narrow.paperflow',mimeType:'application/octet-stream',buffer:Buffer.from(await narrowWork.arrayBuffer())});
 await reader.waitForFunction(()=>document.querySelector('#filename').textContent==='narrow.pdf');
 const pdfDl=reader.waitForEvent('download');
 await reader.locator('#save').click();
 const exported=await pdfDl;
 assert.match(exported.suggestedFilename(),/有待排版/u);
 const status=await reader.locator('#status').textContent(),coverage=await reader.locator('#count').evaluate(e=>JSON.parse(e.dataset.sourceCoverage));
 assertHeldNoModelSaveStatus(status,coverage);
 const heldInstruction=reader.locator('#results > section').nth(1);
 assert.equal(await heldInstruction.locator('pre[data-side=source]').textContent(),caution);
 assert.equal(await heldInstruction.locator('pre[data-side=translation]').textContent(),caution);
 const restored=await PDFDocument.load(await fs.readFile(await exported.path()));
 assert.deepEqual(restored.getPages()[1].node.Contents().toString(),cautionPage.node.Contents().toString(),'Safety instruction page must not receive a translation overlay');
 const reportDl=reader.waitForEvent('download');
 await (await openAdvanced(reader,'layout-report')).click();
 const report=JSON.parse(await fs.readFile(await (await reportDl).path(),'utf8'));
 assert.equal(report[0].page,1);
 assert.equal(report[0].state,'overflow');
 assert.equal(report[0].originalLines,1);
 assert.ok(report[0].linesAtOriginalSize>1);
 assert.equal(report[0].fontPercent,null);
 assert.deepEqual([report[1].page,report[1].state],[3,'unsupported-layout']);
 assert.equal(restored.getPages()[2].node.Contents().toString(),rotatePage.node.Contents().toString());
 assert.deepEqual([report[2]?.page,report[2]?.state],[4,'image-overlap'],'Never cover a reference photo with an opaque translation block');
 assert.equal(restored.getPages()[3].node.Contents().toString(),photoPage.node.Contents().toString(),'Keep the original photo and label content');
 assert.match(await reader.locator('#results').textContent(),/已拆下的加熱器組件/u,'The existing reading view retains the photo label translation');
 // Imported snapshots must visibly render all three translations without
 // replacing any part of the source image or invoking the translator.
 const cover=await PDFDocument.create(),coverPage=cover.addPage([360,440]);
 const font=await cover.embedFont(StandardFonts.Helvetica);
 const coverLogo=await cover.embedPng(Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMBAAZ/h1sAAAAASUVORK5CYII=','base64'));
 const logoBox=[110,300,250,375];
 coverPage.drawImage(coverLogo,{x:110,y:300,width:140,height:75});
 coverPage.drawText('Manual',{x:130,y:245,size:12,font});
 const coverFile=new File([await cover.save()],'cover-caption.pdf',{type:'application/pdf'});
 const coverWork=await makeWorkspace([{file:coverFile,glossary:terms,
  sections:[{label:'PDF 第 1 頁',lines:['Manual'],result:['手冊'],review:false,caution:false}],
  imageSections:[{label:'PDF 第 1 頁 · 圖片辨識待校（1 段）',lines:['Foamtec International · Wilshire Contamination Control Division · cleaning critical surfaces'],
   result:['豐美泰克國際有限公司（Foamtec International）｜Wilshire 污染管制部｜專做關鍵表面清潔'],review:true,caution:false,imageAnchor:logoBox}]}],terms,'fab');
 const coverReader=await c.newPage();
 await coverReader.goto(pathToFileURL(name).href);
 await coverReader.locator('#workspace-open').setInputFiles({name:'cover-caption.paperflow',mimeType:'application/octet-stream',buffer:Buffer.from(await coverWork.arrayBuffer())});
 await coverReader.waitForFunction(()=>document.querySelector('#status').textContent.includes('已讀回')||document.querySelector('#status').dataset.bad==='true');
 assert.match(await coverReader.locator('#status').textContent(),/已讀回/u);
 const coverExport=coverReader.waitForEvent('download');
 await coverReader.locator('#save').click();
 await coverExport;
 const coverReport=coverReader.waitForEvent('download');
 await (await openAdvanced(coverReader,'layout-report')).click();
 const coverRows=JSON.parse(await fs.readFile(await (await coverReport).path(),'utf8'));
 const logoCaption=coverRows.find(x=>x.source==='Foamtec International wordmark');
 assert.equal(logoCaption?.state,'image-caption',JSON.stringify(coverRows));
 assert.deepEqual(logoCaption.renderedLines,['豐美泰克國際','Wilshire 污染管制部','專做關鍵表面清潔']);
 assert.ok(logoCaption.box[3]<logoBox[1]&&logoCaption.fontPoints>=10.5);
 const stepper=await c.newPage();
 const fakeTranslate=()=>Object.defineProperty(globalThis,'Translator',{value:{availability:async()=> 'available',create:async()=>({translate:async s=>s+"測試"})}});
 await stepper.addInitScript(fakeTranslate);
 await stepper.goto(pathToFileURL(name).href);
 assert.equal(await stepper.locator('#prep').isVisible(),false,'No routine engine-check button');
 await (await openAdvanced(stepper,'page-step')).check();
 await stepper.locator('#file').setInputFiles({name:'stepwise.pdf',mimeType:'application/pdf',buffer:Buffer.from(await narrow.save())});
 await stepper.locator('#go').click();
 await stepper.waitForFunction(()=>document.getElementById('status').textContent.includes('已完成一頁')||document.getElementById('status').dataset.bad==='true',{}, {timeout:8000});
 assert.match(await stepper.locator('#status').textContent(),/已完成一頁/u);
 assert.equal(await stepper.locator('#count').textContent(),'正文 1 / 4');
 assert.ok(await stepper.locator('#save').isDisabled(),'Partial file must not be exported as complete');
 const saved=stepper.waitForEvent('download');
 await (await openAdvanced(stepper,'workspace-save')).click();
 const stepSnapshot=await (await saved).path();
 const reopen=await c.newPage();await reopen.addInitScript(fakeTranslate);
 await reopen.goto(pathToFileURL(name).href);
 await reopen.locator('#workspace-open').setInputFiles({name:'stepwise.paperflow',mimeType:'application/octet-stream',buffer:await fs.readFile(stepSnapshot)});
 await reopen.waitForFunction(()=>document.getElementById('count').textContent==='正文 1 / 4');
 assert.equal(await reopen.locator('#prep').isVisible(),false,'Reopened workspace uses its genuine continue action');
 await reopen.locator('#go').click();
 await reopen.waitForFunction(()=>document.getElementById('count').textContent==='正文 4 / 4').catch(async error=>{
  throw new Error('Controlled fixture resumed document: expected 正文 4 / 4, actual '+await reopen.locator('#count').textContent()+'; status='+await reopen.locator('#status').textContent(),{cause:error});
 });
 assert.ok(await reopen.locator('#save').isEnabled(),'Resumed document can be exported only when all pages are done');
 const learning=await c.newPage();
 await learning.addInitScript(()=>{
   window.modelInputs=[];
   Object.defineProperty(globalThis,'Translator',{value:{availability:async()=> 'available',create:async()=>({
     translate:async s=>{window.modelInputs.push(s);return '測試譯句。';},
   })}});
 });
 await learning.goto(pathToFileURL(name).href);
 for(const id of ['memory-enabled','learning-collect'])await learning.locator('#'+id).evaluate(el=>{el.checked=true;el.dispatchEvent(new Event('change'));});
 const sentence='The transparent cover stays in its original position.';
 const confirmed='透明外蓋保持原位。';
 async function memoryFixture(filename,module,body,novel,known){
   const f=await PDFDocument.create(),p=f.addPage([650,220]),font=await f.embedFont(StandardFonts.Helvetica);
   p.drawText('AMAT ENDURA PVD '+module+' CHAMBER PM PROCEDURE:',{x:20,y:180,font,size:12});
   p.drawText(body,{x:20,y:140,font,size:12});
   if(novel)p.drawText(novel,{x:20,y:100,font,size:12});
   if(known)p.drawText(known,{x:20,y:60,font,size:12});
   return {name:filename,mimeType:'application/pdf',buffer:Buffer.from(await f.save())};
 }
 // Prove Playwright can dispatch a disabled file input's change event,
 // while the real app refuses intake during its initial file read.
 const intakeGuard=await c.newPage();
 await intakeGuard.addInitScript(()=>{
  Object.defineProperty(globalThis,'Translator',{value:{availability:async()=> 'available',create:async()=>({translate:async()=> '測試譯句。'})}});
  const original=File.prototype.arrayBuffer;
  File.prototype.arrayBuffer=async function(...args){
   if(this.name==='busy-intake.pdf')await new Promise(resolve=>{window.releaseFixtureRead=resolve;});
   return original.apply(this,args);
  };
  document.addEventListener('change',e=>{
    if(e.target.id==='file'&&e.target.disabled)window.disabledFileChangeCount=(window.disabledFileChangeCount??0)+1;
  },true);
 });
 await intakeGuard.goto(pathToFileURL(name).href);
 const busy=await memoryFixture('busy-intake.pdf','DEGAS','Reference text for the busy file.');
 const next=await memoryFixture('admitted-intake.pdf','PRECLEAN','Reference text for the next file.');
 await intakeGuard.locator('#file:not([disabled])').waitFor({timeout:fixtureAdmissionTimeout});
 await intakeGuard.locator('#file').setInputFiles(busy);
 await intakeGuard.waitForFunction(()=>typeof window.releaseFixtureRead==='function'&&document.getElementById('file').disabled,null,{timeout:fixtureAdmissionTimeout});
 await intakeGuard.locator('#file').setInputFiles(next);
 await intakeGuard.waitForFunction(()=>window.disabledFileChangeCount===1,null,{timeout:fixtureAdmissionTimeout});
 assert.equal(await intakeGuard.locator('#queue [data-job]').filter({hasText:next.name}).count(),0,'busy intake must not silently count the refused upload as enqueued');
 const guarded=selectReadyFixture(intakeGuard,next).then(()=>null,error=>error);
 // Hold the actual file read long enough to observe whether the helper tries
 // the disabled control. A direct setInputFiles has already shown it can.
 await intakeGuard.evaluate(()=>new Promise(resolve=>setTimeout(resolve,500)));
 const refused=await intakeGuard.evaluate(()=>window.disabledFileChangeCount??0);
 await intakeGuard.evaluate(()=>window.releaseFixtureRead());
 assert.equal(refused,1,'guarded fixture must not send an extra change while intake is locked');
 const admissionError=await guarded;
 if(admissionError)throw admissionError;
 await intakeGuard.close();

 await learning.locator('#memory-import').setInputFiles({name:'legacy.json',mimeType:'application/json',
  buffer:Buffer.from(JSON.stringify({schema:'paperflow-corrections-v1',items:[{
   scope:'fab',source:sentence,translation:'除氣腔室的透明外蓋保持原位。'
  }]}))});
 await learning.waitForFunction(()=>document.getElementById('memory-count').textContent.includes('1 筆舊記錄'));
 await learning.locator('#file').setInputFiles(await memoryFixture('first-memory.pdf','DEGAS',sentence));
 await learning.waitForFunction(()=>document.querySelector('#queue [data-stage="ready"]')?.textContent.includes('first-memory.pdf'));
 await learning.locator('#results .memory-review summary').click({timeout:5000});
 const pick=learning.getByLabel('原文段落');
 await pick.selectOption({label:sentence});
 await learning.getByLabel('已校對的繁中譯文').fill(confirmed);
 // The actual same-document queue selection redraws the result card. It must
 // not replace the exact open correction control or erase the user's input.
 await learning.getByLabel('已校對的繁中譯文').evaluate(el=>{window.currentCorrectionNode=el;});
 await learning.locator('#queue [data-stage="ready"]').filter({hasText:'first-memory.pdf'}).click();
 assert.equal(await learning.getByLabel('已校對的繁中譯文').evaluate(el=>el===window.currentCorrectionNode),true);
 assert.equal(await learning.getByLabel('已校對的繁中譯文').inputValue(),confirmed);
 await learning.getByRole('button',{name:'記住已校對譯文'}).click();
 await learning.getByText('已記住。下次讀到相同原文時會直接沿用。',{exact:true}).waitFor();
 const newSentence='A second instruction is present in the new file for HT-9441.';
 const knownProcedure='Wait at least 5 minutes before opening the cover.';
 await learning.locator('#file').setInputFiles(await memoryFixture('second-memory.pdf','DEGAS',sentence,newSentence,knownProcedure));
 await learning.waitForFunction(()=>[...document.querySelectorAll('#queue [data-stage="ready"]')].some(n=>n.textContent.includes('second-memory.pdf')));
 assert.equal(await learning.locator('#progress').getAttribute('data-memory-hits'),'1','One exact approved segment must be used across different PDFs');
 assert.match(await learning.locator('#results').textContent(),/透明外蓋保持原位/u);
 assert.match(await learning.locator('#results').textContent(),/至少等 5 分鐘，再打開外蓋/u);
 assert.equal(await learning.evaluate(s=>window.modelInputs.includes(s),knownProcedure),false,'Recognized conditions and timing must be handled without the model');
 assert.equal(await learning.evaluate(s=>window.modelInputs.includes(s),newSentence),true,'Unknown text must still reach the translator');
 await openAdvanced(learning,'learning-export');
  
 await learning.waitForFunction(()=>document.getElementById('learning-list').textContent.includes('HT-9441'),null,{timeout:5000});
 assert.match(await learning.locator('#learning-list').textContent(),/HT-9441/u);
 assert.match(await learning.locator('#learning-list').textContent(),/second-memory\.pdf/u);
 assert.match(await learning.locator('#memory-count').textContent(),/1 筆/u,'Newly discovered identifiers must not become trusted memory');
 assert.equal(await learning.evaluate(s=>window.modelInputs.filter(x=>x===s).length,sentence),1,'Approved repeat must bypass the model');
 await learning.locator('#file').setInputFiles(await memoryFixture('other-module.pdf','PRECLEAN',sentence,'A third instruction is present.'));
 await learning.waitForFunction(()=>[...document.querySelectorAll('#queue [data-stage="ready"]')].some(n=>n.textContent.includes('other-module.pdf')));
 assert.equal(await learning.locator('#progress').getAttribute('data-memory-hits'),'0','Other module must not apply an Endura Degas correction');
 assert.doesNotMatch(await learning.locator('#results').textContent(),/除氣腔室的透明外蓋/u,'Legacy generic fabricated module must not be applied');
 assert.doesNotMatch(await learning.locator('#results').textContent(),/透明外蓋保持原位/u);
 assert.equal(await learning.evaluate(s=>window.modelInputs.filter(x=>x===s).length,sentence),2,'Different module must request its own translation');
 await learning.reload();
 await openAdvanced(learning,'learning-export');
  
 await learning.waitForFunction(()=>document.getElementById('learning-list').textContent.includes('HT-9441'),null,{timeout:5000});
 assert.match(await learning.locator('#learning-list').textContent(),/HT-9441/u,'Local review candidates must survive reopening');
 const catalog=await PDFDocument.create(), cf=await catalog.embedFont(StandardFonts.Helvetica);
 const cp=catalog.addPage([500,220]),later=catalog.addPage([500,220]);
 cp.drawText('Foamtec International Tools',{x:20,y:177,font:cf,size:12});
 cp.drawText('LAM 2300 EXELAN FLEX OXIDE ETCH HOT PLATE',{x:20,y:154,font:cf,size:12});
 cp.drawText('IMPROVED TOOL RECOVERY',{x:20,y:102,font:cf,size:12});
 cp.drawText('MiraWIPES® and MiraSWABS®',{x:20,y:68,font:cf,size:12});
 cp.drawText('HT4536DW-1 360 Grit Diamond ScrubBELT',{x:20,y:132,font:cf,size:12});
 later.drawText('HT4536D',{x:20,y:175,font:cf,size:12});
 later.drawText('HT4536DW-1',{x:20,y:130,font:cf,size:12});
 for(const [caption,y] of [['COMPLETED HOT',83],['PLATE PM',66]])later.drawText(caption,{x:250-cf.widthOfTextAtSize(caption,16)/2,y,font:cf,size:16});
 await learning.locator('#file').setInputFiles({name:'supplier-synthetic.pdf',mimeType:'application/pdf',buffer:Buffer.from(await catalog.save())});
 await learning.waitForFunction(()=>document.getElementById('count').textContent==='正文 2 / 2',null,{timeout:12000});
 assert.match(await learning.locator('#results section').first().locator('[data-side="translation"]').textContent(),/Lam 2300 Exelan Flex 氧化物蝕刻加熱盤/u);
 assert.match(await learning.locator('#results section').first().locator('[data-side="translation"]').textContent(),/改善機台恢復[\s\S]*高纖無塵布（MiraWIPES®）與超細纖維無塵清潔棉棒（MiraSWABS®）/u);
 assert.equal(await learning.evaluate(()=>window.modelInputs.some(t=>/^(IMPROVED TOOL RECOVERY|MiraWIPES® and MiraSWABS®)$/.test(t))),false);
 const laterText=await learning.locator('#results section').nth(1).locator('[data-side="translation"]').textContent();
 assert.match(laterText,/鑽石研磨墊.*HT4536D/u);
 assert.match(laterText,/鑽石研磨帶.*HT4536DW-1/u);
 assert.match(laterText,/加熱盤（Hot Plate）保養完成/u);
 assert.match(await learning.locator('#results section').nth(1).locator('[data-side="source"]').textContent(),/COMPLETED HOT PLATE PM/u);
 assert.equal(await learning.evaluate(()=>window.modelInputs.some(t=>t==='HT4536D'||t==='HT4536DW-1')),false);

 // Exact, previously approved wording may be rendered; unapproved draft
 // operations still retain the original, including when restoring a snapshot.
 await learning.locator('#memory-import').setInputFiles({name:'reviewed-operation.json',mimeType:'application/json',
  buffer:Buffer.from(JSON.stringify({schema:'paperflow-corrections-v1',items:[{
    scope:'fab:amat-endura-degas',source:'Do not open the left cover until the system pressure reaches zero.',
    translation:'系統壓力尚未降到零前，不可打開左側外蓋。'
  }]}))});
 await learning.waitForFunction(()=>document.getElementById('memory-status').textContent.includes('已新增 1 筆'));
 const instruction='Do not open the left cover until the system pressure reaches zero.';
 await learning.locator('#file').setInputFiles(await memoryFixture('approved-operation.pdf','DEGAS',instruction));
 await learning.waitForFunction(()=>[...document.querySelectorAll('#queue [data-stage="ready"]')].some(n=>n.textContent.includes('approved-operation.pdf')),null,{timeout:12000});
 // Hold delivery of one real history completion callback. The transaction
 // itself commits normally; the download must not satisfy import readiness.
 await learning.evaluate(()=>{
  const proto=IDBTransaction.prototype, original=Object.getOwnPropertyDescriptor(proto,'oncomplete');
  const realText=File.prototype.text;
  let pending=null,used=false,reads=0;
  Object.defineProperty(proto,'oncomplete',{...original,set(listener){
   if(used||this.db.name!=='paperflow-document-history-v1'||this.mode!=='readwrite'||
      !this.objectStoreNames.contains('docs')||typeof listener!=='function')return original.set.call(this,listener);
   used=true;
   return original.set.call(this,event=>{pending=()=>listener.call(this,event);});
  }});
  File.prototype.text=function(...args){
   if(this.name==='exact-mixed-ink.json')reads++;
   return realText.apply(this,args);
  };
  window.__mixedImportBarrier={held:()=>!!pending,reads:()=>reads,release(){
   Object.defineProperty(proto,'oncomplete',original);File.prototype.text=realText;
   pending?.();pending=null;
  }};
 });
 const fileEvent=learning.waitForEvent('download');
 await learning.locator('#save').click();
 const checked=await PDFDocument.load(await fs.readFile(await (await fileEvent).path()));
 assert.ok(checked.getPages()[0].node.Resources().lookup(PDFName.of('XObject')),'Approved original PDF needs an actual translated overlay, not only reading text');
 assert.doesNotMatch(await learning.locator('#status').textContent(),/操作指令保留英文/u);


 // Two meaningful ink colors must survive an exact part ID moving in the translated line.
 const mixed=await PDFDocument.create(), mx=mixed.addPage([650,220]);
 const mf=await mixed.embedFont(StandardFonts.Helvetica), mb=await mixed.embedFont(StandardFonts.HelveticaBold);
 const first='Inspect the cover near ', id='AZ-78901', original=first+id+'.';
 mx.drawText('AMAT ENDURA PVD DEGAS CHAMBER PM PROCEDURE:',{x:20,y:180,font:mf,size:12});
 let x=20;
 for(const [word,font,color] of [[first,mf,rgb(0,0,0)],[id,mb,rgb(0,.34,.65)],['.',mf,rgb(0,0,0)]]){
   mx.drawText(word,{x,y:100,font,size:14,color});
   x+=font.widthOfTextAtSize(word,14);
 }
 const mixedTranslation='檢查 '+id+' 附近的外蓋。';
 const priorImportCount=Number((await learning.locator('#memory-count').textContent()).match(/本機 (\d+) 筆可套用/u)?.[1]);
 assert.ok(Number.isSafeInteger(priorImportCount),'Expected the verified manual correction count before importing the mixed-ink case');
 const memoryImport=learning.locator('#memory-import');
 const fixture={name:'exact-mixed-ink.json',mimeType:'application/json',
   buffer:Buffer.from(JSON.stringify({schema:'paperflow-corrections-v1',items:[{scope:'fab:amat-endura-degas',source:original,translation:mixedTranslation}]}))};
 try{
  await learning.waitForFunction(()=>window.__mixedImportBarrier.held());
  assert.equal(await memoryImport.isEnabled(),false,'Completed download may precede history-save completion');
  // The old harness's direct setInputFiles bypasses the disabled input.
  await memoryImport.setInputFiles(fixture);
  assert.deepEqual(await memoryImport.evaluate(input=>({files:input.files.length,reads:window.__mixedImportBarrier.reads()})),
    {files:0,reads:0},'An early synthetic selection is ignored before File.text');
  assert.equal(Number((await learning.locator('#memory-count').textContent()).match(/本機 (\d+) 筆可套用/u)?.[1]),priorImportCount);
 }finally{await learning.evaluate(()=>window.__mixedImportBarrier.release());}
 // Wait for the real control, not the download event or stale status text.
 await learning.locator('#memory-import:not([disabled])').waitFor({state:'attached'});
 await memoryImport.setInputFiles(fixture);
 // This is a fresh observable update to the actual applied correction table;
 // the last import's repeated status text is not a readiness signal.
 await learning.waitForFunction(expected=>document.getElementById('memory-count').textContent.startsWith('本機 '+expected+' 筆可套用'),priorImportCount+1);
 await learning.locator('#file').setInputFiles({name:'mixed-ink.pdf',mimeType:'application/pdf',buffer:Buffer.from(await mixed.save())});
 await learning.waitForFunction(()=>[...document.querySelectorAll('#queue [data-stage="ready"]')].some(n=>n.textContent.includes('mixed-ink.pdf')),null,{timeout:12000});
 assert.match(await learning.locator('#results [data-side="translation"]').first().textContent(),/檢查 AZ-78901 附近的外蓋/u);
 await learning.waitForFunction(()=>document.getElementById('pdf-compare-stage').dataset.ready==='true',null,{timeout:12000});
 const downloaded=learning.waitForEvent('download');
 await learning.locator('#save').click();
 await downloaded;
 assert.doesNotMatch(await learning.locator('#status').textContent(),/保留原文|操作指令保留英文/u,'Exact mixed-ink line should be painted, not a reading-only translation');
 const inkBounds=await learning.evaluate(()=>['before','after'].map(side=>{
   const canvas=document.getElementById('pdf-compare-'+side);
   const pix=canvas.getContext('2d').getImageData(0,Math.round(canvas.height*.49),canvas.width,Math.round(canvas.height*.12)).data;
   let left=Infinity,count=0,neutralLeft=Infinity,neutral=0;
   for(let i=0;i<pix.length;i+=4){
     const pos=(i/4)%canvas.width;
     if(pix[i]<72&&pix[i+1]>36&&pix[i+1]<150&&pix[i+2]>124&&pix[i+2]-pix[i+1]>37){left=Math.min(left,pos);count++;}
     if(Math.max(pix[i],pix[i+1],pix[i+2])<95){neutralLeft=Math.min(neutralLeft,pos);neutral++;}
   }
   return {left,count,neutralLeft,neutral};
 }));
 // Source-font substitution and PDF run segmentation vary by Chromium/OS.
 // Verify relocation and that the new Chinese prefix stays distinct ink.
 const [sourceInk,translatedInk]=inkBounds;
 assert.ok(inkBounds.every(r=>r.count>8)&&Math.abs(translatedInk.left-sourceInk.left)>12&&
   translatedInk.neutral>8&&translatedInk.neutralLeft+8<translatedInk.left,JSON.stringify(inkBounds));
 // A fresh model/module uses its own rinse fluid and figure; no previous
 // newly reviewed sentence or model fallback should be needed.
 const rinse='Continue rinsing UltraSOLV® Sponge with UPW as the sponge begins to load up with deposition (See Fig 16)';
 await selectReadyFixture(learning,await memoryFixture('other-module-rinse.pdf','PRECLEAN',rinse));
 assert.match(await learning.locator('#results').textContent(),/開始沾附沉積物時，繼續用超純水（UPW）沖洗。見圖 16/u);
 assert.equal(await learning.evaluate(s=>window.modelInputs.includes(s),rinse),false);
 const rinseFile=learning.waitForEvent('download');
 await learning.locator('#save').click();
 const rinsePdf=await PDFDocument.load(await fs.readFile(await (await rinseFile).path()));
 assert.ok(rinsePdf.getPages()[0].node.Resources().lookup(PDFName.of('XObject')));
 assert.doesNotMatch(await learning.locator('#status').textContent(),/操作指令保留英文/u);

 const wipe='Using lightly dampened UltraSOLV® Sponge wipe Preclean Chamber (See Fig 9)';
 await selectReadyFixture(learning,await memoryFixture('verified-figure-wipe.pdf','PRECLEAN',wipe));
 assert.match(await learning.locator('#results').textContent(),/擦拭預清洗腔室（Preclean Chamber）（見圖 9/u);
 assert.equal(await learning.evaluate(s=>window.modelInputs.includes(s),wipe),false);
 const wipeFile=learning.waitForEvent('download');
 await learning.locator('#save').click();
 const wipePdf=await PDFDocument.load(await fs.readFile(await (await wipeFile).path()));
 assert.ok(wipePdf.getPages()[0].node.Resources().lookup(PDFName.of('XObject')));
 assert.doesNotMatch(await learning.locator('#status').textContent(),/操作指令保留英文/u);

 console.log(JSON.stringify({linkStage:"fixture-created"}));
 const linkPdf=await PDFDocument.create(),lp=linkPdf.addPage([650,220]);
 const lf=await linkPdf.embedFont(StandardFonts.Helvetica),lb=await linkPdf.embedFont(StandardFonts.HelveticaBold);
 const linkUrl='https://example.invalid/learn/',linkDestination='https://example.invalid/actual-destination/',linkLead='Watch the instructional video at';
 lp.drawText('AMAT ENDURA PVD DEGAS CHAMBER PM PROCEDURE:',{x:20,y:180,font:lf,size:12});
 lp.drawText(linkLead,{x:20,y:100,font:lf,size:13});
 const urlX=25+lf.widthOfTextAtSize(linkLead,13);
 lp.drawText(linkUrl,{x:urlX,y:100,font:lb,size:13,color:rgb(0,.34,.65)});
 const rect=[urlX,97,urlX+lb.widthOfTextAtSize(linkUrl,13),113];
 const annot=linkPdf.context.register(linkPdf.context.obj({Type:'Annot',Subtype:'Link',Rect:rect,Border:[0,0,0],A:{S:'URI',URI:PDFString.of(linkDestination)}}));
 lp.node.set(PDFName.of('Annots'),linkPdf.context.obj([annot]));
 const linkSource=linkLead+' '+linkUrl,linkTranslation='觀看操作示範影片：'+linkUrl;
 const readManualCount=async()=>Number((await learning.locator('#memory-count').textContent()).match(/本機 (\d+) 筆可套用/u)?.[1]);
 const beforeLinkCount=await readManualCount();
 assert.ok(Number.isSafeInteger(beforeLinkCount),'Expected the manual correction count before importing the URL fixture');
 assert.match(await learning.locator('#memory-status').textContent(),/已新增 1 筆/u,'The previous import already shows the same status');
 // Hold this file in reading until the test has observed the previous state.
 // A stale identical status must not be used to start the PDF job.
 await learning.evaluate(()=>{
   const real=File.prototype.text;
   File.prototype.text=async function(...args){
     if(this.name==='verified-link.json'){
       await new Promise(resolve=>{window.releaseVerifiedLinkImport=resolve;});
     }
     return real.apply(this,args);
   };
 });
 console.log(JSON.stringify({linkStage:"memory-import"}));
 await learning.locator('#memory-import').setInputFiles({name:'verified-link.json',mimeType:'application/json',
   buffer:Buffer.from(JSON.stringify({schema:'paperflow-corrections-v1',items:[{
     scope:'fab:amat-endura-degas',source:linkSource,translation:linkTranslation
   }]}))});
 await learning.waitForFunction(()=>typeof window.releaseVerifiedLinkImport==='function');
 assert.equal(await readManualCount(),beforeLinkCount,'Manual URL correction is not yet available while reading');
 await learning.evaluate(()=>{window.releaseVerifiedLinkImport();delete window.releaseVerifiedLinkImport;});
 await learning.waitForFunction(expected=>document.getElementById('memory-count').textContent.startsWith('本機 '+expected+' 筆可套用'),beforeLinkCount+1);
 console.log(JSON.stringify({linkStage:"upload-ready"}));
 await selectReadyFixture(learning,{name:'pdf-link-example.pdf',mimeType:'application/pdf',buffer:Buffer.from(await linkPdf.save())});
 assert.equal(await learning.evaluate(s=>window.modelInputs.includes(s),linkSource),false,'The newly imported URL translation must not go to the model');
 console.log(JSON.stringify({linkStage:"save-download"}));
 const linkFile=learning.waitForEvent('download');
 await learning.locator('#save').click();
 const linkOutput=await fs.readFile(await (await linkFile).path()),renderedLink=await PDFDocument.load(linkOutput);
 const annotationTask=getDocument({data:new Uint8Array(linkOutput),disableFontFace:true,isEvalSupported:false,verbosity:VerbosityLevel.ERRORS});
 try{
  const annotationDoc=await annotationTask.promise,annotationPage=await annotationDoc.getPage(1),ann=await annotationPage.getAnnotations({intent:'any'});
  console.log(JSON.stringify({linkStage:"pdfjs-count"}));
  assert.equal(ann.length,1);assert.equal(ann[0].subtype,'Link');console.log(JSON.stringify({linkStage:'pdfjs-destination'}));assert.equal(ann[0].url,linkDestination);
  assert.notEqual(ann[0].url,linkUrl);console.log(JSON.stringify({linkStage:'pdfjs-rect'}));assert.deepEqual(ann[0].rect,rect);
 }finally{await annotationTask.destroy();}
 console.log(JSON.stringify({linkStage:"pdf-lib-destination-rect"}));
 const poly=renderedLink.getPages()[0].node.Annots().lookup(0);
 assert.equal(poly.lookup(PDFName.of('Rect')).toString(),linkPdf.context.lookup(annot).lookup(PDFName.of('Rect')).toString());
 assert.equal(poly.lookup(PDFName.of('A')).lookup(PDFName.of('URI')).decodeText(),linkDestination);
 console.log(JSON.stringify({linkStage:"layout-report"}));
 const linkReport=learning.waitForEvent('download');
 await (await openAdvanced(learning,'layout-report')).click();
 const linkNotes=JSON.parse(await fs.readFile(await (await linkReport).path(),'utf8'));
 assert.ok(linkNotes.some(x=>x.source===linkSource&&x.translation===linkTranslation&&x.reason==='僅套印網址前的譯文，網址與連結位置不動'),JSON.stringify(linkNotes));

 console.log(JSON.stringify({linkStage:'complete'}));
 await learning.getByRole("button",{name:"移除 pdf-link-example.pdf",exact:true}).click();
 const stagedWipe='After scrubbing the Hot Plate, soak one MiraWIPE® in DI water and do a final wipe.';
 await learning.locator('#file').setInputFiles(await memoryFixture('bundled-roles.pdf','PRECLEAN',stagedWipe));
 await learning.waitForFunction(()=>[...document.querySelectorAll('#queue [data-stage="ready"]')].some(n=>n.textContent.includes('bundled-roles.pdf')),null,{timeout:12000});
 assert.match(await learning.locator('#results').textContent(),/加熱盤.*去離子水.*最後一道擦拭/u);
 assert.equal(await learning.evaluate(s=>window.modelInputs.includes(s),stagedWipe),false);
 await openUtility(learning,'storage');
 learning.on('dialog',dialog=>dialog.accept());
 await learning.locator('input[name="storage-category"][value="memory"]').check();
 await learning.locator('#storage-clear-selected').click();
 await learning.waitForFunction(()=>document.getElementById('memory-status').textContent.includes('已移至本機回收區'));
 await learning.locator('input[name="storage-category"][value="cache"]').check();
 await learning.locator('#storage-clear-selected').click();
 await learning.waitForFunction(()=>document.getElementById('learning-storage').textContent.includes('已清除'));
 await learning.reload();
 assert.match(await learning.locator('#memory-count').textContent(),/本機 0 筆/u);
 assert.equal(await learning.locator('#learning-count').textContent(),'待核對 0 筆');
 assert.equal(await learning.locator('#learning-review').isVisible(),false,'empty review queue is not shown in ordinary UI');
 assert.deepEqual(await learning.evaluate(()=>Object.keys(localStorage).filter(k=>k.startsWith('paperflow.')&&!k.endsWith('.enabled')&&!['paperflow.engine-diagnostic.v1','paperflow.private-repeat-cleared.v1'].includes(k))),[]);
 assert.deepEqual(await learning.evaluate(()=>Object.keys(JSON.parse(localStorage.getItem('paperflow.engine-diagnostic.v1'))).sort()),['error','recovery','stage','time']);
 assert.deepEqual(attempted,[]);
 console.log('SCOPED MEMORY: known exact text reused across PDFs without model call; other module did not reuse');
 console.log('LAYOUT AND RESUME: local workflow verified');
 console.log('CONTROLLED TEST FIXTURE: disabled/unrecognized test provider fails closed without attempting download; no requests');
}finally{await b.close();}

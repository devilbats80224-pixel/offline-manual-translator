import assert from 'node:assert/strict';
import {createReadStream} from 'node:fs';
import {mkdir,readdir,readFile,writeFile,stat} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {createServer} from 'node:http';
import {once} from 'node:events';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
import {chromium,webkit,expect} from '@playwright/test';
import {PDFDocument} from 'pdf-lib';
import {publisherSourcePdf} from './publisher-source.mjs';
import {rememberCorrection,serializeCorrections} from '../src/translation-memory.mjs';
import {openAdvanced,openUtility,setTestWorkflowState,assertTestWorkflowState} from './open-advanced.mjs';

const layout='維修手冊_離線翻譯.html',html='dist/'+layout,out=process.env.SOP_CAPTURE_DIR;
assert.ok(out,'require fresh hosted capture directory');
const H=b=>createHash('sha256').update(b).digest('hex'),hash=createHash('sha256');
for await(const b of createReadStream(html))hash.update(b);
const htmlSHA=hash.digest('hex');
assert.ok((await readFile('dist/SHA256SUMS','utf8')).includes(htmlSHA+'  '+layout),'exact tested bundle');
await mkdir(out,{recursive:true});assert.deepEqual(await readdir(out),[]);
const sourceName='amat-dps-200mm-chamber.pdf',originalSHA='4431086f75505db82509604209c2d959cff6cc6fc897aa3b67170e91cb85fc61';
let original;
if(process.env.SOP_CAPTURE_SOURCE_FILE){
 try{original=await readFile(process.env.SOP_CAPTURE_SOURCE_FILE);}
 catch(e){if(e.code!=='ENOENT'||process.env.SOP_CAPTURE_CORE_REUSED!=='true')throw e;}
}
// Only a verified prior core proof (no retained source) may reacquire on the
// same native publisher runner; an absent or mismatched fresh source fails.
if(!original)original=await publisherSourcePdf('2022/10/'+sourceName,originalSHA);
assert.equal(H(original),originalSHA);
const captures=[],actual=[],size=(await stat(html)).size,server=createServer((req,res)=>{
 if(req.method!=='GET'||req.url!=='/')return res.writeHead(404).end();
 res.writeHead(200,{'content-type':'text/html; charset=utf-8','content-length':size});createReadStream(html).pipe(res);
});
server.listen(0,'127.0.0.1');await once(server,'listening');const origin='http://127.0.0.1:'+server.address().port+'/';
const profiles=[{mode:'desktop',type:chromium,viewport:{width:1280,height:960},dpr:2},{mode:'mobile',type:webkit,viewport:{width:390,height:844},dpr:3}];
try{
 for(const {mode,type,viewport,dpr} of profiles){
  const browser=await type.launch({headless:true}),context=await browser.newContext({viewport,deviceScaleFactor:dpr,isMobile:mode==='mobile',hasTouch:mode==='mobile',serviceWorkers:'block',acceptDownloads:true});
  let outward=0;const errors=[];
  try{
   await context.route(/^https?:/u,route=>route.request().url()===origin&&route.request().isNavigationRequest()?route.continue():(outward++,route.abort()));
   await context.routeWebSocket('**/*',async socket=>{outward++;await socket.close();});
   await context.addInitScript(()=>{for(const key of ['paperflow.private-corrections.v1.enabled','paperflow.document-history.v1.enabled','paperflow.private-repeat.v1.enabled','paperflow.public-sentence-translation.v1.enabled','paperflow.verified-public-catalog.v1.auto.enabled'])localStorage.setItem(key,'off');});
   const page=await context.newPage();page.on('pageerror',e=>errors.push(e.name));
   await page.goto(origin,{timeout:90000});await page.waitForFunction(()=>!document.getElementById('file').disabled,{timeout:15000});
   async function shot(scene,ids){
    // Scroll only the actual controls into view and paint noninteractive outlines.
    // No DOM visibility or translation output is fabricated.
    await page.locator(ids[0]).scrollIntoViewIfNeeded();
    const geometry=await page.evaluate(ids=>{
     const controls=ids.map(id=>{const el=document.querySelector(id);if(!el)throw Error('missing guide control '+id);return el;});
     const y0=Math.min(...controls.map(x=>x.getBoundingClientRect().y)),y1=Math.max(...controls.map(x=>x.getBoundingClientRect().bottom));
     if(y0<8||y1>innerHeight-8)window.scrollBy(0,(y0+y1-innerHeight)/2);
     const rows=controls.map((el,i)=>{
      const r=el.getBoundingClientRect(),center=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
      const actualHit=!!center&&(center===el||el.contains(center));
      if(!actualHit||r.x<0||r.y<0||r.right>innerWidth+.5||r.bottom>innerHeight+.5)throw Error('unobscured guide control '+ids[i]);
      const box=document.createElement('div');box.className='guide-callout';Object.assign(box.style,{position:'fixed',zIndex:'2147483647',pointerEvents:'none',boxSizing:'border-box',border:'3px solid #c92026',borderRadius:'6px',left:Math.max(0,r.x-3)+'px',top:Math.max(0,r.y-3)+'px',width:Math.min(innerWidth-r.x,r.width+5)+'px',height:Math.min(innerHeight-r.y,r.height+5)+'px'});document.body.append(box);
      return {id:ids[i],x:r.x,y:r.y,width:r.width,height:r.height,actualHit};
     });return rows;
    },ids);
    const name='current-'+scene+'-'+mode+'.png',png=await page.screenshot({animations:'disabled',scale:'device'});
    await page.evaluate(()=>document.querySelectorAll('.guide-callout').forEach(el=>el.remove()));
    assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20)],[viewport.width*dpr,viewport.height*dpr]);
    await writeFile(join(out,name),png,{flag:'wx'});
    captures.push({name,scene,mode,viewport,dpr,geometry,bytes:png.length,sha256:H(png),dimensions:[png.readUInt32BE(16),png.readUInt32BE(20)]});
   }
   await expect(page.locator('#drop')).toBeVisible();assert.equal(await page.locator('#tools-open').count(),0);
   await expect(page.locator('#document-actions')).toBeHidden();
   await expect(page.locator('#utility-close')).toHaveText('翻譯');await expect(page.locator('#utility-close')).toHaveAttribute('aria-pressed','true');
   const tabs=await page.evaluate(()=>['utility-close','relation-open','settings-open'].map(id=>{const e=document.getElementById(id),b=e.getBoundingClientRect(),c=getComputedStyle(e);return {text:e.textContent.trim(),w:b.width,h:b.height,font:c.fontSize,weight:c.fontWeight};}));
   assert.deepEqual(tabs.map(x=>x.text),['翻譯','詞庫','設定']);assert.ok(tabs.every(x=>Math.abs(x.w-tabs[0].w)<1&&Math.abs(x.h-tabs[0].h)<1&&x.font===tabs[0].font&&x.weight===tabs[0].weight),'all three tabs have matching usable dimensions and typography');
   await shot('entry',['#drop','#utility-close','#relation-open','#settings-open']);

   await openUtility(page,'settings');await expect(page.locator('#utility-close')).toHaveAttribute('aria-pressed','false');
   for(const id of ['auto-start','memory-enabled','history-enabled','repeat-enabled','public-auto','public-sentence-enable','saved-results-enabled']){await expect(page.locator('#'+id)).toBeChecked();await expect(page.locator('#'+id)).toBeHidden();}
   assert.equal(await page.locator('#profile').count(),0);assert.equal(await page.locator('#workflow-state').getAttribute('data-scope'),'auto');
   await assertTestWorkflowState(page,'page-step',false);
   await assertTestWorkflowState(page,'learning-collect',false);
   await expect(page.locator('#storage-management')).toBeVisible();
   await expect(page.locator('#folder-backup')).toBeHidden();
   await shot('settings',['#portable-backup-export','#portable-backup-import']);
   await shot('storage',['#storage-title','.storage-choices','#storage-clear-selected']);
   await openUtility(page,'relations');
   await page.locator('#relation-search').fill('Wafer');
   const exactWafer=page.locator('.relation-row').first();
   await expect(exactWafer.locator('span').nth(0)).toHaveText('wafer');
   await expect(exactWafer.locator('span').nth(1)).toHaveText('晶圓');
   await page.locator('#relation-process').selectOption('通用');
   await expect(exactWafer.locator('span').nth(0)).toHaveText('wafer');
   await expect(exactWafer).toContainText('通用');
   await shot('relations',['#relation-search','#relation-process','#relation-add']);
   await page.locator('#relation-process').selectOption('all');
   await page.locator('#relation-search').fill('stylus force');
   const selected=page.locator('.relation-row').first();await expect(selected).toBeVisible();await selected.click();
   await shot('relation-detail',['#relation-detail']);
   // Exercise actual local dictionary persistence; unique synthetic UI test
   // data never enters the checked public corpus and is erased in this context.
   const customSource='wafer alignment reference pin';
   await page.locator('#relation-add').click();
   await page.locator('#relation-edit-source').fill(customSource);
   await page.locator('#relation-edit-target').fill('晶圓對位參考銷');
   await page.getByRole('button',{name:'儲存',exact:true}).click();
   await expect(page.locator('#relation-count')).toContainText('已儲存');
   await page.locator('#relation-search').fill(customSource);
   await expect(page.locator('.relation-row')).toHaveCount(1);
   await page.locator('.relation-row').click();
   await page.getByRole('button',{name:'編輯',exact:true}).click();
   await page.locator('#relation-edit-target').fill('晶圓校準定位銷');
   await page.getByRole('button',{name:'儲存',exact:true}).click();
   await expect(page.locator('.relation-row')).toContainText('晶圓校準定位銷');
   if(mode==='desktop'){
    await page.reload({timeout:90000});
    await page.waitForFunction(()=>!document.getElementById('file').disabled,{timeout:15000});
    await openUtility(page,'relations');await page.locator('#relation-search').fill(customSource);
    await expect(page.locator('.relation-row')).toContainText('晶圓校準定位銷',{timeout:15000});
   }
   // Direct portable backup/import is the user-visible replacement for
   // separate folder pickers and correction exports. Use the actual package,
   // with a real custom term, a fresh context, a corrupt-file proof, and no egress.
   await openUtility(page,'storage');
   await expect(page.locator('#portable-backup-export')).toBeEnabled();
   const [backupDownload]=await Promise.all([page.waitForEvent('download',{timeout:15000}),page.locator('#portable-backup-export').click()]);
   let backupBytes;
   try{backupBytes=await readFile(await backupDownload.path());assert.match(backupDownload.suggestedFilename(),/完整本機備份\.json$/u);}finally{await backupDownload.delete();}
   const envelope=JSON.parse(backupBytes.toString('utf8'));assert.equal(envelope.schema,'paperflow-local-portable-v1');assert.equal(H(Buffer.from(envelope.payload)),envelope.sha256);
   const payload=JSON.parse(envelope.payload);assert.ok(payload.memory.data.glossary.includes(customSource)&&payload.memory.data.glossary.includes('晶圓校準定位銷'));
   assert.doesNotMatch(envelope.payload,/%PDF-|data:application\/pdf|blob:|\.paperflow/u,'no source document or browser blob');
   const imported=await browser.newContext({viewport,deviceScaleFactor:dpr,isMobile:mode==='mobile',hasTouch:mode==='mobile',serviceWorkers:'block',acceptDownloads:true});
   try{
    await imported.route(/^https?:/u,route=>route.request().url()===origin&&route.request().isNavigationRequest()?route.continue():(outward++,route.abort()));
    const ip=await imported.newPage();ip.on('pageerror',e=>errors.push(e.name));await ip.goto(origin,{timeout:90000});
    await ip.waitForFunction(()=>!document.getElementById('file').disabled,{timeout:15000});await openUtility(ip,'storage');
    const corrupt=Buffer.from(JSON.stringify({...envelope,sha256:'0'.repeat(64)}));await ip.locator('#portable-backup-import').setInputFiles({name:'invalid-backup.json',mimeType:'application/json',buffer:corrupt});
    await expect(ip.locator('#portable-backup-status')).toContainText('無法確認備份');
    await ip.locator('#portable-backup-import').setInputFiles({name:'verified-backup.json',mimeType:'application/json',buffer:backupBytes});
    await expect(ip.locator('#portable-backup-status')).toContainText('已合併備份');
    await openUtility(ip,'relations');await ip.locator('#relation-search').fill(customSource);await expect(ip.locator('.relation-row')).toContainText('晶圓校準定位銷');
    await ip.locator('#utility-close').click();await expect(ip.locator('#utility-panel')).toBeHidden();await expect(ip.locator('#utility-close')).toHaveAttribute('aria-pressed','true');await expect(ip.locator('#drop')).toBeVisible();
   }finally{await imported.close();}
   await openUtility(page,'relations');await page.locator('#relation-search').fill(customSource);
   await page.locator('.relation-row').click();
   await page.getByRole('button',{name:'保留',exact:true}).click();
   await page.locator('.relation-row').click();
   page.once('dialog',d=>d.dismiss());await page.getByRole('button',{name:'刪除',exact:true}).click();
   await expect(page.locator('.relation-row')).toHaveCount(1);
   page.once('dialog',d=>d.accept());await page.getByRole('button',{name:'刪除',exact:true}).click();
   await expect(page.locator('.relation-row')).toHaveCount(0);
   // An isolated previously reviewed local phrase keeps its original scope.
   // Import and edit/delete from the same real dictionary, never alter a source-bound approval.
   const localSource='Check the film on the cover.';
   const approved=rememberCorrection([],{scope:'fab:amat-endura-degas',source:localSource,translation:'確認外蓋上的薄膜。'});
   await openUtility(page,'storage');
   await page.locator('#portable-backup-import').setInputFiles({name:'reviewed-local-qa.json',mimeType:'application/json',buffer:Buffer.from(serializeCorrections(approved))});
   await expect(page.locator('#memory-status')).toContainText('已新增 1 筆修正');
   await openUtility(page,'relations');await page.locator('#relation-search').fill(localSource);
   let localRow=page.locator('.relation-row').filter({hasText:'確認外蓋上的薄膜'});
   await expect(localRow).toHaveCount(1);await localRow.click();
   await expect(page.locator('#relation-detail')).toContainText('AMAT Endura');
   await page.getByRole('button',{name:'編輯',exact:true}).click();
   await expect(page.locator('#relation-edit-source')).not.toBeEditable();
   await page.locator('#relation-edit-target').fill('檢查蓋上的薄膜。');
   await shot('relation-edit',['#relation-edit-source','#relation-edit-target','#relation-detail button[type=submit]']);
   await page.getByRole('button',{name:'儲存',exact:true}).click();
   localRow=page.locator('.relation-row').filter({hasText:'檢查蓋上的薄膜'});
   await expect(localRow).toHaveCount(1);await localRow.click();
   await expect(page.locator('#relation-detail')).toContainText('AMAT Endura');
   for(const name of ['保留','編輯','刪除'])await expect(page.getByRole('button',{name,exact:true})).toBeVisible();
   await shot('relation-local',['#relation-detail .relation-row-actions']);
   page.once('dialog',d=>d.accept());await page.getByRole('button',{name:'刪除',exact:true}).click();
   await expect(localRow).toHaveCount(0);
   // This is the real scoped review operation from the guide; saved public
   // built-in result editions are intentionally not local retained documents.
   await openUtility(page,'storage');
   const trashed=page.locator('#recycle-list .recycle-row').filter({hasText:localSource});
   await expect(trashed).toBeVisible();await expect(trashed).toContainText('AMAT Endura');
   await expect(page.locator('#recycle-list .recycle-row').first()).toContainText(localSource);
   await expect(page.locator('#recycle-count')).toHaveText('2 筆');
   await expect(page.locator('#recycle-status')).not.toContainText('沒有已刪除紀錄');
   await shot('recycle',['#recycle-list .recycle-row:first-child .compact-actions']);
   await trashed.getByRole('button',{name:'還原',exact:true}).click();await expect(trashed).toHaveCount(0);
   await openUtility(page,'relations');await page.locator('#relation-search').fill(localSource);
   await expect(localRow).toHaveCount(1);await localRow.click();
   page.once('dialog',d=>d.accept());await page.getByRole('button',{name:'刪除',exact:true}).click();await expect(localRow).toHaveCount(0);
   // Never allow egress when the real public source is loaded into this capture.
   await openUtility(page,'settings');await assertTestWorkflowState(page,'public-auto',true);await expect(page.locator('#utility-close')).toBeVisible();await page.locator('#utility-close').click();await expect(page.locator('#utility-panel')).toBeHidden();await expect(page.locator('#utility-close')).toHaveAttribute('aria-pressed','true');await expect(page.locator('#drop')).toBeVisible();
   await page.locator('#file').setInputFiles({name:sourceName,mimeType:'application/pdf',buffer:original});
   await expect(page.locator('#count')).toHaveText(/正文 8 \/ 8/u,{timeout:125000});
   await expect(page.locator('#results pre[data-side=translation]').first()).toContainText(/\p{Script=Han}/u);
   await expect(page.locator('#save')).toBeEnabled({timeout:125000});
   await shot('export',['#save','#pdf-compare-open']);
   const [download]=await Promise.all([page.waitForEvent('download',{timeout:90000}),page.locator('#save').click()]);
   try{
    const bytes=await readFile(await download.path());
    assert.ok(bytes.length>5&&bytes.length<=96*1024*1024&&bytes.subarray(0,5).toString()==='%PDF-'&&H(bytes)!==originalSHA,'distinct exported PDF');
    assert.equal((await PDFDocument.load(bytes)).getPageCount(),8,'complete source page count is preserved');
   }finally{await download.delete();}

   const stage=page.locator('#pdf-compare-stage[data-ready="true"]');
   if(!await stage.isVisible())await page.locator('#pdf-compare-open').click();
   await expect(stage).toBeVisible({timeout:35000});
   await page.locator('#pdf-compare-range').evaluate(el=>{el.value='50';el.dispatchEvent(new Event('input',{bubbles:true}));});
   await shot('reading-entry',['#pdf-compare-range','#region-mode']);
   await page.locator('#pdf-compare-range').focus();await page.keyboard.press('Home');await page.keyboard.press('ArrowRight');
   assert.equal(await page.locator('#pdf-compare-range').inputValue(),'1');
   // This guide verifies format and page count, not all translation quality.
   assert.equal(await page.locator('#save').count(),1);
   assert.equal(outward,0);assert.deepEqual(errors,[]);
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);
   actual.push({mode,wholeBody:'正文 8 / 8',firstBodyChinese:true,sliderMoved:true,sourcePages:8,sourceOnly:false,originalLoaded:true,publicPublisherSource:true,customCrud:true,localScopedCrud:true,exactFirstAndCommonFilter:true,directReturn:true,customRetainedOnReload:mode==='desktop',translationClaimed:false,downloadVerified:true,downloadNotClaimed:false,outbound:0,errors:0,localScopedReviewRecycled:true,localScopedReviewRestored:true,automaticDefaultsFixed:true,portableBackupRoundtrip:true,portableCorruptRefused:true,backupExcludesOriginal:true,threeEqualTabs:true});
  }finally{await context.close();await browser.close();}
 }
}finally{server.closeAllConnections();await new Promise(r=>server.close(r));}
const sourceCommit=execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim(),sourceTree=execFileSync('git',['rev-parse','HEAD^{tree}'],{encoding:'utf8'}).trim();
const receipt={schema:'translator-current-utility-guide-actual-v4',sourceCommit,sourceTree,shellSHA:H(await readFile('src/shell.html')),appSHA:H(await readFile('src/app.mjs')),htmlSHA,originalSHA,sourceName,sourcePages:8,publicPublisherSource:true,physicalPhone:false,actual,captures};
await writeFile(join(out,'capture.json'),JSON.stringify(receipt,null,2)+'\n',{flag:'wx'});
console.log(JSON.stringify({captures:captures.length,actual,sourceCommit,htmlSHA,originalSHA}));

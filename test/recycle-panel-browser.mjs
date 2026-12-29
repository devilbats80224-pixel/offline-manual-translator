import assert from 'node:assert/strict';
import {createReadStream} from 'node:fs';
import {readFile,stat,mkdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {createServer} from 'node:http';
import {once} from 'node:events';
import {join} from 'node:path';
import {chromium,webkit,expect} from '@playwright/test';
import {PDFDocument,StandardFonts} from 'pdf-lib';
import {serializeCorrections,rememberCorrection} from '../src/translation-memory.mjs';
import {openUtility} from './open-advanced.mjs';
import {readVetted} from './read-vetted-browser.mjs';
const layout='維修手冊_離線翻譯.html',target='dist/'+layout,hash=createHash('sha256');for await(const bytes of createReadStream(target))hash.update(bytes);
assert.ok((await readFile('dist/SHA256SUMS','utf8')).includes(hash.digest('hex')+'  '+layout),'exact current bundle');
const size=(await stat(target)).size,server=createServer((q,r)=>{if(q.method!=='GET'||q.url!=='/')return r.writeHead(404).end();r.writeHead(200,{'content-type':'text/html; charset=utf-8','content-length':size});createReadStream(target).pipe(r);});
server.listen(0,'127.0.0.1');await once(server,'listening');const origin='http://127.0.0.1:'+server.address().port+'/';
const source='Check the film on the cover.',targetText='確認外蓋上的薄膜。',scopeA='fab:amat-endura-degas',scopeB='fab:amat-endura-preclean',custom='recycle synthetic term',customTarget='本機回收測試詞';
const records=rememberCorrection(rememberCorrection([],{scope:scopeA,source,translation:targetText}),{scope:scopeB,source,translation:targetText});
const pdf=await PDFDocument.create(),p=pdf.addPage([470,340]),font=await pdf.embedFont(StandardFonts.Helvetica);p.drawText('The transparent cover remains in its original position.',{x:35,y:240,font,size:12});const input=Buffer.from(await pdf.save());
const profiles=[{mode:'desktop',browser:chromium,viewport:{width:1280,height:960},deviceScaleFactor:2},{mode:'mobile',browser:webkit,viewport:{width:390,height:844},deviceScaleFactor:3}];
const out=process.env.RECYCLE_CAPTURE_DIR;if(out)await mkdir(out,{recursive:true});
try{for(const profile of profiles){
 const browser=await profile.browser.launch({headless:true}),context=await browser.newContext({viewport:profile.viewport,deviceScaleFactor:profile.deviceScaleFactor,isMobile:profile.mode==='mobile',hasTouch:profile.mode==='mobile',serviceWorkers:'block',acceptDownloads:true});let outward=0;const errors=[];
 try{
  await context.route(/^https?:/u,r=>r.request().url()===origin&&r.request().isNavigationRequest()?r.continue():(outward++,r.abort()));
  await context.routeWebSocket('**/*',async socket=>{outward++;await socket.close();});const page=await context.newPage();page.on('pageerror',e=>errors.push(e.name));
  await page.goto(origin,{timeout:90000});await page.waitForFunction(()=>!document.querySelector('#file').disabled,null,{timeout:18000});
  const pair=(s,t)=>page.locator('.relation-row').filter({has:page.getByText(s,{exact:true})}).filter({has:page.getByText(t,{exact:true})});
  const search=async s=>{await openUtility(page,'relations');await page.locator('#relation-search').fill(s);};
  const row=label=>page.locator('#recycle-list .recycle-row').filter({hasText:label});
  const stored=async()=>JSON.parse((await page.evaluate(readVetted,'corrections'))||'{"items":[]}').items.filter(x=>x.source===source).map(x=>x.scope).sort();
  await openUtility(page,'storage');await page.locator('#portable-backup-import').setInputFiles({name:'synthetic-scoped-review.json',mimeType:'application/json',buffer:Buffer.from(serializeCorrections(records))});await expect(page.locator('#memory-status')).toContainText('已新增 2 筆修正');
  await search(source);await pair(source,targetText).click();const detail=page.locator('#relation-detail .relation-provenance > li');await expect(detail).toHaveCount(2);
  page.once('dialog',d=>d.accept());await detail.filter({hasText:'degas'}).getByRole('button',{name:'刪除',exact:true}).click();await expect(detail).toHaveCount(0);await expect(pair(source,targetText)).toHaveCount(1);await pair(source,targetText).click();await expect(detail).toHaveCount(1);assert.deepEqual(await stored(),[scopeB]);
  await search(custom);await page.locator('#relation-add').click();await page.locator('#relation-edit-source').fill(custom);await page.locator('#relation-edit-target').fill(customTarget);await page.getByRole('button',{name:'儲存',exact:true}).click();await search(custom);await pair(custom,customTarget).click();page.once('dialog',d=>d.accept());await page.getByRole('button',{name:'刪除',exact:true}).click();await expect(pair(custom,customTarget)).toHaveCount(0);
  await page.reload({timeout:90000});await page.waitForFunction(()=>!document.querySelector('#file').disabled,null,{timeout:18000});await openUtility(page,'storage');await expect(row('degas')).toBeVisible();await expect(row(custom)).toBeVisible();
  if(out){await page.locator('#recycle-panel').scrollIntoViewIfNeeded();await page.screenshot({path:join(out,'recycle-'+profile.mode+'.png'),scale:'device',animations:'disabled'});}
  await row('degas').getByRole('button',{name:'還原',exact:true}).click();await expect(row('degas')).toHaveCount(0);assert.deepEqual(await stored(),[scopeA,scopeB]);
  await search(source);await pair(source,targetText).click();await expect(detail).toHaveCount(2);
  page.once('dialog',d=>d.accept());await detail.filter({hasText:'degas'}).getByRole('button',{name:'刪除',exact:true}).click();await expect(detail).toHaveCount(0);
  await openUtility(page,'storage');await expect(row('degas')).toBeVisible();
  page.once('dialog',d=>d.accept());await row('degas').getByRole('button',{name:'永久刪除',exact:true}).click();await expect(row('degas')).toHaveCount(0);
  await page.reload({timeout:90000});await page.waitForFunction(()=>!document.querySelector('#file').disabled,null,{timeout:18000});await openUtility(page,'storage');
  await page.locator('#portable-backup-import').setInputFiles({name:'older-scoped-review.json',mimeType:'application/json',buffer:Buffer.from(serializeCorrections(records))});
  await expect(page.locator('#memory-status')).toContainText('已略過 1 筆已永久刪除的譯句');assert.deepEqual(await stored(),[scopeB],'old manual JSON must not restore permanently deleted scope A');
  await row(custom).getByRole('button',{name:'還原',exact:true}).click();await expect(row(custom)).toHaveCount(0);await search(custom);await expect(pair(custom,customTarget)).toHaveCount(1);await pair(custom,customTarget).click();page.once('dialog',d=>d.accept());await page.getByRole('button',{name:'刪除',exact:true}).click();await openUtility(page,'storage');await expect(row(custom)).toBeVisible();
  page.once('dialog',d=>d.dismiss());await row(custom).getByRole('button',{name:'永久刪除',exact:true}).click();await expect(row(custom)).toBeVisible();page.once('dialog',d=>d.accept());await row(custom).getByRole('button',{name:'永久刪除',exact:true}).click();await expect(row(custom)).toHaveCount(0);
  // Bulk move from data management updates the same visible list immediately.
  await page.locator('input[name="storage-category"][value="memory"]').check();page.once('dialog',d=>d.accept());await page.locator('#storage-clear-selected').click();
  await expect(row('preclean')).toBeVisible();await expect(row('preclean').getByRole('button',{name:'還原',exact:true})).toBeEnabled();assert.deepEqual(await stored(),[]);
  await row('preclean').getByRole('button',{name:'還原',exact:true}).click();await expect(row('preclean')).toHaveCount(0);assert.deepEqual(await stored(),[scopeB]);
  await page.locator('#utility-close').click();await page.locator('#file').setInputFiles({name:'recycle-synthetic.pdf',mimeType:'application/pdf',buffer:input});await expect(page.locator('.doc-tab')).toHaveAttribute('data-stage','ready',{timeout:90000});await openUtility(page,'storage');
  const saved=page.locator('#history-list [data-history-key]').filter({hasText:'recycle-synthetic.pdf'});await expect(saved).toBeVisible({timeout:18000});await saved.click();const reading=page.locator('#history-reading');await expect(reading.locator('pre').first()).toBeVisible();const original=await reading.locator('pre').first().textContent();
  page.once('dialog',d=>d.accept());await reading.getByRole('button',{name:'刪除紀錄',exact:true}).click();await expect(saved).toHaveCount(0);await expect(row('recycle-synthetic.pdf')).toBeVisible();
  await row('recycle-synthetic.pdf').getByRole('button',{name:'還原',exact:true}).click();await expect(saved).toBeVisible();await saved.click();assert.equal(await reading.locator('pre').first().textContent(),original);
  page.once('dialog',d=>d.accept());await reading.getByRole('button',{name:'刪除紀錄',exact:true}).click();page.once('dialog',d=>d.accept());await row('recycle-synthetic.pdf').getByRole('button',{name:'永久刪除',exact:true}).click();await expect(row('recycle-synthetic.pdf')).toHaveCount(0);await page.reload({timeout:90000});await page.waitForFunction(()=>!document.querySelector('#file').disabled,null,{timeout:18000});await openUtility(page,'storage');await expect(page.locator('#history-count')).toContainText('0 份翻譯紀錄');await expect(saved).toHaveCount(0);assert.equal((await page.evaluate(readVetted,'recycle'))?.some(x=>x.value?.source===custom)??false,false);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);assert.equal(outward,0);assert.deepEqual(errors,[]);
  console.log(JSON.stringify({mode:profile.mode,scopeArestored:true,scopeBunchanged:true,customReloadRestored:true,permanentConfirmed:true,historyExactRestored:true,historyPurged:true,olderScopedJSONBlocked:true,bulkImmediatelyVisible:true,outward,errors:0}));
 }finally{await context.close();await browser.close();}
}}finally{server.closeAllConnections();await new Promise(r=>server.close(r));}

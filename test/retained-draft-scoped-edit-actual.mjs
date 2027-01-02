// Real browser, exact authorized existing public PDF and exact package. No
// source or translated prose appears in stdout or a new artifact.
import assert from 'node:assert/strict';
import {readFile,access} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {createServer} from 'node:http';
import {once} from 'node:events';
import {chromium,expect} from '@playwright/test';
import {openUtility} from './open-advanced.mjs';
import {rememberCorrection,serializeCorrections} from '../src/translation-memory.mjs';
import {installPublisherInferenceWitness} from './publisher-inference-witness.mjs';
const [root,packagePath,expectedSHA]=process.argv.slice(2),sha=x=>createHash('sha256').update(x).digest('hex');
const pdfPath=process.env.PAPERFLOW_FIXTURE_PDF??root+'/foamtec-13.pdf',pdf=await readFile(pdfPath),html=await readFile(packagePath),edition='fb13fa4bc3db01823fa9c11b8425efb7b217bf77f2fb5c4f4c368acbede93899';
assert.equal(sha(pdf),edition);assert.equal(sha(html),expectedSHA);
const server=createServer((q,r)=>q.url==='/'&&q.method==='GET'?r.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}).end(html):r.writeHead(404).end());server.listen(0,'127.0.0.1');await once(server,'listening');const url='http://127.0.0.1:'+server.address().port+'/';
let browser,ctx,page,stage='cold',outward=0,errors=0;
try{
 const retainedChrome=root+'/official-cft-145/chrome-headless-shell-linux64/chrome-headless-shell',executablePath=process.env.CHROME_PATH??(await access(retainedChrome).then(()=>retainedChrome,()=>undefined));
 browser=await chromium.launch({...(executablePath?{executablePath}:{}),headless:true,args:['--disable-background-networking','--disable-default-apps','--disable-sync','--no-first-run','--no-sandbox']});
 ctx=await browser.newContext({serviceWorkers:'block',viewport:{width:390,height:844}});
 await ctx.route(/^https?:/u,r=>r.request().url()===url&&r.request().isNavigationRequest()?r.continue():(outward++,r.abort()));await ctx.routeWebSocket('**/*',s=>{outward++;s.close()});
 await ctx.addInitScript(installPublisherInferenceWitness);page=await ctx.newPage();page.on('pageerror',()=>errors++);
 const open=async()=>{await page.goto(url,{waitUntil:'domcontentloaded',timeout:90000});await page.waitForFunction(()=>!document.querySelector('#file').disabled,null,{timeout:15000});};
 const source='Impacting overall tool performance.',prior='因而影響整體機台效能。',target='進而影響整體機台效能。',foreign='仍會影響整體機台效能。',scope='fab:document-'+edition,other='fab:document-'+'a'.repeat(64);
 await open();stage='seed one local reviewed relation';await openUtility(page,'storage');
 const setup=rememberCorrection(rememberCorrection([],{scope,source,translation:prior}),{scope:other,source,translation:foreign});
 // Historical backup fixture only sets up an existing user record; the
 // edit under test uses the actual visible dictionary control.
 await page.locator('#memory-import').setInputFiles({name:'retained-test-correction.json',mimeType:'application/json',buffer:Buffer.from(serializeCorrections(setup))});
 await expect(page.locator('#memory-status')).toContainText('已新增 2 筆修正');
 await page.locator('#utility-close').click();
 const upload=async()=>{
  await page.locator('#file').setInputFiles({name:'same-original-renamed.pdf',mimeType:'application/pdf',buffer:pdf});
  await page.waitForFunction(()=>{const q=document.querySelector('#queue [data-reviewed-pack-check]');return q?.dataset.reviewedPackCheck==='draft'&&document.querySelectorAll('#results > section').length===6&&document.querySelectorAll('#ocr-results > section').length===6},null,{timeout:25000});
  return page.evaluate(()=>({body:[...document.querySelectorAll('#results > section pre[data-side=translation]')].map(x=>x.textContent.split('\n')),image:[...document.querySelectorAll('#ocr-results > section pre[data-side=translation]')].map(x=>x.textContent.split('\n')),model:globalThis.__publisherInferenceWitness?.()??[],ocr:document.querySelector('#progress')?.dataset.ocrWork??null,pack:document.querySelector('#queue [data-reviewed-pack-check]')?.dataset.reviewedPackCheck}));
 };
 if(process.argv.includes('--expect-red')){
  stage='old candidate first retained route refusal';await page.locator('#file').setInputFiles({name:'same-original-renamed.pdf',mimeType:'application/pdf',buffer:pdf});
  await page.waitForFunction(()=>{const q=document.querySelector('#queue [data-reviewed-pack-check]');return q?.dataset.reviewedPackCheck==='miss'||Boolean(q?.dataset.bundledDraftCheck)||q?.dataset.reviewedPackCheck==='draft'||(globalThis.__publisherInferenceWitness?.()??[]).some(r=>r.requests||r.prepares);},null,{timeout:18000});
  const observed=await page.evaluate(()=>({pack:document.querySelector('#queue [data-reviewed-pack-check]')?.dataset.reviewedPackCheck,check:document.querySelector('#queue [data-reviewed-pack-check]')?.dataset.bundledDraftCheck??null,body:document.querySelectorAll('#results > section').length,images:document.querySelectorAll('#ocr-results > section').length,model:globalThis.__publisherInferenceWitness?.()??[]}));
  assert.notEqual(observed.pack,'draft','repair unexpectedly present in baseline');
  console.log(JSON.stringify({red:true,verified:'actual old candidate refuses exact retained draft when current scoped relation exists',...observed,outward,errors}));
 }else{
 stage='existing source with prior local relation';const before=await upload();assert.equal(before.body[0][20],prior);assert.equal(before.model.reduce((n,r)=>n+r.requests+r.prepares,0),0);assert.equal(outward,0);
 stage='actual visible row edit';await open();await openUtility(page,'relations');await page.locator('#relation-search').fill(source);
 const row=page.locator('.relation-row').filter({has:page.getByText(source,{exact:true})}).filter({has:page.getByText(prior,{exact:true})});
 await expect(row).toHaveCount(1);await row.click();await page.locator('#relation-detail').getByRole('button',{name:'編輯',exact:true}).click();
 await page.locator('#relation-edit-target').fill(target);await page.getByRole('button',{name:'儲存',exact:true}).click();
 await expect(page.locator('#relation-search')).toBeVisible();await expect(page.locator('.relation-row').filter({has:page.getByText(target,{exact:true})})).toHaveCount(1);
 await expect(page.locator('.relation-row').filter({has:page.getByText(foreign,{exact:true})})).toHaveCount(1);
 stage='reopen exact source after edit';await open();const after=await upload();assert.equal(after.body[0][20],target);
 const changed=before.body.flatMap((r,p)=>r.flatMap((x,i)=>x===after.body[p][i]?[]:[[p+1,i]]));assert.deepEqual(changed,[[1,20]]);assert.deepEqual(after.image,before.image);
 assert.equal(after.model.reduce((n,r)=>n+r.requests+r.prepares,0),0);assert.equal(after.ocr,before.ocr);assert.equal(outward,0);assert.equal(errors,0);
 stage='delete only the edited local scope';await open();await openUtility(page,'relations');await page.locator('#relation-search').fill(source);
 await page.locator('.relation-row').filter({has:page.getByText(target,{exact:true})}).click();
 page.once('dialog',d=>d.accept());await page.locator('#relation-detail').getByRole('button',{name:'刪除',exact:true}).click();
 await expect(page.locator('.relation-row').filter({has:page.getByText(target,{exact:true})})).toHaveCount(0);
 await expect(page.locator('.relation-row').filter({has:page.getByText(foreign,{exact:true})})).toHaveCount(1);
 stage='reopen exact source after deletion';await open();const restored=await upload();
 assert.deepEqual(restored.body,before.body);assert.deepEqual(restored.image,before.image);
 assert.equal(restored.model.reduce((n,r)=>n+r.requests+r.prepares,0),0);assert.equal(restored.ocr,before.ocr);assert.equal(outward,0);assert.equal(errors,0);
 console.log(JSON.stringify({verified:'actual retained source scoped dictionary edit and deletion',bodyPages:6,imagePages:6,changed,unaffectedBody:true,unaffectedImages:true,otherScopeRetained:true,deletedScopeRevertsOnlyItsSource:true,model:0,ocrUnchanged:true,outward,errors,packageSHA:expectedSHA}));
 }
}catch(error){console.error(JSON.stringify({stage,kind:error.name,outward,errors,status:await page?.evaluate(()=>document.querySelector('#status')?.textContent).catch(()=>null)}));throw error;}finally{await ctx?.close();await browser?.close();server.closeAllConnections();server.close();}

import {openAdvanced} from './open-advanced.mjs';
import {chromium} from '@playwright/test';
import {pathToFileURL} from 'node:url';
import {readFile,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
const app=resolve('dist/維修手冊_離線翻譯.html');
const mode=process.argv[2]??'warmup';
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH,headless:true,args:['--disable-background-networking','--disable-component-update','--disable-sync','--disable-default-apps']});
const context=await browser.newContext({offline:true,acceptDownloads:true});
const attempted=[];
await context.route(/^https?:/u,r=>{attempted.push(new URL(r.request().url()).origin);return r.abort();});
const page=await context.newPage();
page.on('pageerror',e=>console.error('PAGE',e.stack));
page.on('console',m=>{if(m.type()==='error'||m.type()==='warning')console.error(m.type(),m.text().slice(0,500));});
try{
 const t0=Date.now();
 await page.goto(pathToFileURL(app).href,{timeout:60_000});
 console.log('HTML opened',Date.now()-t0);
 await page.locator('#prep').dispatchEvent('click');
 await page.waitForFunction(()=>document.querySelector('#status').textContent.includes('已啟用') || document.querySelector('#status').dataset.bad==='true',{},{timeout:180_000});
 const check=await page.locator('#status').textContent();
 console.log('ENGINE',check,'ms',Date.now()-t0);
 if(!check.includes('已啟用'))throw Error(check);
 if(mode==='warmup') {
  if(attempted.length)throw Error('Unexpected external network attempts: '+attempted);
 }else{
  await page.locator('#auto-start').evaluate(el=>el.checked=false);
  await page.locator('#file').setInputFiles(mode==='full'?'samples/endura-degas-pm.pdf':mode);
  await page.waitForFunction(()=>/讀到/.test(document.querySelector('#status').textContent) || document.querySelector('#status').dataset.bad==='true',{},{timeout:70_000});
  console.log('INGEST',await page.locator('#status').textContent());
  if(await page.locator('#go').isDisabled())throw Error('Full translation unavailable: '+await page.locator('#status').textContent());
  const st=Date.now(),progress=setInterval(async()=>{try{console.log('PROGRESS',Date.now()-st,await page.locator('#count').textContent());}catch{}},10_000);
  try{
   await page.evaluate(()=>{setTimeout(()=>document.querySelector('#go').click(),0);});
   await page.waitForFunction(()=>!document.querySelector('#save').disabled || document.querySelector('#status').dataset.bad==='true',{},{timeout:20*60_000});
  }finally{clearInterval(progress);}
  if(await page.locator('#save').isDisabled())throw Error(await page.locator('#status').textContent());
  const translationSec=(Date.now()-st)/1000;
  console.log('FULL_TEXT_TRANSLATED_SEC',translationSec,await page.locator('#count').textContent());
  const result=page.waitForEvent('download',{timeout:180_000});
  await page.locator('#save').click();
  const d=await result;
  const f=resolve('samples',d.suggestedFilename());await d.saveAs(f);
  const htmlResult=page.waitForEvent('download',{timeout:90_000});await (await openAdvanced(page,'reading')).click();
  const h=await htmlResult;
  const reading=resolve('samples',h.suggestedFilename());await h.saveAs(reading);
  const notes=await page.locator('#issues').textContent();
  const status=await page.locator('#status').textContent();
  const r={status,translationSec,count:await page.locator('#count').textContent(),translatedSections:await page.locator('#results section').count(),networkAttempts:attempted,output:d.suggestedFilename(),notes};
  await writeFile('samples/result-'+mode.replace(/[^a-z0-9]/giu,'_')+'.json',JSON.stringify(r,null,2));
  console.log('FINISHED',JSON.stringify(r));
  if(attempted.length)throw Error('Unexpected external network attempts: '+attempted);
 }
}finally{await browser.close();}

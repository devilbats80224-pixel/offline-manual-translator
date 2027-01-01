// Actual packaged UI, genuine binary OLE inputs, no source upload.
// Word Save remains held; independently source-bound plain BIFF8 XLS exports native.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import {chromium} from '@playwright/test';
import {createNativeXlsSource} from '../src/legacy-xls-native.mjs';
import fixtures from './fixtures/legacy-office/manifest.json' with {type:'json'};
const H=x=>createHash('sha256').update(x).digest('hex');
const cases={
 doc:{type:'docx',source:'This text is below the table.',target:'文字位於表格下方。',selector:'table td',count:6},
 xls:{type:'xlsx',source:'replaceMe',target:'測試儲存格',selector:'.office-preview-sheet',count:3},
 ppt:{type:'pptx',source:'This is a test title',target:'測試標題',selector:'.office-preview-slide',count:7}
};
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH,headless:true,args:['--disable-background-networking','--disable-component-update','--disable-sync']});
try{
 const ctx=await browser.newContext({offline:true,acceptDownloads:true,viewport:{width:1180,height:880}}),outward=[],errors=[];
 await ctx.route(/^https?:/u,r=>{outward.push(r.request().method());return r.abort();});
 const page=await ctx.newPage();page.on('pageerror',e=>errors.push(e.name));
 await page.goto(pathToFileURL(resolve(process.env.LEGACY_PREVIEW_HTML??'dist/維修手冊_離線翻譯.html')).href,{timeout:120000});
 await page.evaluate(rows=>{for(const id of ['public-auto','public-sentence-enable']){const el=document.getElementById(id);if(el){el.checked=false;el.dispatchEvent(new Event('change'));}}const terms=document.getElementById('terms');terms.value+='\n'+rows.map(([s,t])=>s+' = '+t).join('\n');terms.dispatchEvent(new Event('change'));},Object.values(cases).map(x=>[x.source,x.target]));
 const previewFixtures=fixtures.filter(f=>f.format!=='ppt');
 const inputs=await Promise.all(previewFixtures.map(async f=>{const b=await readFile(new URL('./fixtures/legacy-office/'+f.name,import.meta.url));assert.equal(H(b),f.sha256);return {name:f.name,mimeType:'application/octet-stream',buffer:b};}));
 await page.locator('#file').setInputFiles(inputs);
 await page.waitForFunction(n=>document.querySelectorAll('#queue .doc-tab').length===n&&[...document.querySelectorAll('#queue .doc-tab')].every(x=>x.dataset.stage==='ready')&&document.querySelector('#stop').disabled,previewFixtures.length,{timeout:180000});
 for(const f of previewFixtures){
  const c=cases[f.format];await page.locator('.doc-tab').filter({hasText:f.name}).click();await page.locator('#office-compare-open').click();
  const panel=page.locator('#office-compare');await panel.waitFor({state:'visible'});const q=JSON.parse(await panel.getAttribute('data-receipt'));assert.equal(q.type,c.type);assert.ok(q.sourceMapped>0&&q.translatedVisible>0);assert.equal(q.originalFormatVerified,false);
  const before=page.locator('#office-compare-before'),after=page.locator('#office-compare-after');assert.ok((await before.textContent()).includes(c.source));assert.ok((await after.textContent()).includes(c.target));
  assert.equal(await before.locator(c.selector).count(),c.count);assert.equal(await after.locator(c.selector).count(),c.count);
  if(f.format==='xls'){
   assert.equal(await page.locator('#save').isDisabled(),false,'verified native BIFF8 writer');
   const [download]=await Promise.all([page.waitForEvent('download'),page.locator('#save').click()]);
   try{assert.ok(download.suggestedFilename().endsWith('.xls'));const bytes=await readFile(await download.path());assert.deepEqual(createNativeXlsSource(bytes).cells,[{sheet:'Sheet1',ref:'A1',xf:15,text:c.target}]);}finally{await download.delete();}
  }else assert.equal(await page.locator('#save').isDisabled(),true,'no verified genuine same-format binary writer');
  await page.locator('#office-compare-close').click();
  console.log(JSON.stringify({format:f.format,actualSourcePreview:true,actualTargetPreview:true,structure:c.count,normalizedType:q.type,originalFormatVerified:false,sameFormatSave:f.format==='xls'?'native':'held'}));
 }
 assert.deepEqual(outward,[]);assert.deepEqual(errors,[]);
 await ctx.close();
}finally{await browser.close();}

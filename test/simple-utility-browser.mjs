import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createServer} from 'node:http';
import {build} from 'esbuild';
import {chromium,webkit} from '@playwright/test';
import {verifyCurrentUtilityGuideViewport} from './current-utility-guide-viewport.mjs';
const fixture=String.raw`
import {mountUtilityPanel,mountRelationBrowser} from './src/relation-browser.mjs';
import {mountStorageManagement} from './src/storage-management.mjs';
const $=id=>document.getElementById(id);
localStorage.setItem('paperflow.ui.fixture.cache','暫存');
localStorage.setItem('paperflow.ui.fixture.memory','已核對');
localStorage.setItem('sop.other-fixture','keep');
let clears=[];
let rows=[{source:'Wafer',target:'晶圓',kind:'glossary',context:'薄膜／電鍍／PM'},{source:'Wafer',target:'晶圓',kind:'equipment',context:'Endura',processes:['薄膜'],url:'https://example.com/public',pages:[1,2]},{source:'Chamber',target:'腔室',kind:'local',context:'僅同一份原檔',editable:true,deletable:true},...Array.from({length:18},(_,i)=>({source:'Fixture '+i,target:'測試語句',kind:'equipment',context:'未知'}))];
const custom=(source,target)=>({source,target,kind:'custom',context:'自訂術語',editable:true,deletable:true});
const relations=mountRelationBrowser({lookup:$,readRows:()=>rows,readHeld:()=>2,onAdd:async({source,target})=>{rows.push(custom(source,target));return true;},onEdit:async(row,{source,target})=>{Object.assign(row,{source,target});return true;},onRetain:async()=>true,onDelete:async row=>{rows=rows.filter(x=>x!==row);return true;}});
let storage;
mountUtilityPanel({lookup:$,onOpen:kind=>{if(kind==='relations')relations.render();if(kind==='storage')void storage.refresh({shared:true});}});
storage=mountStorageManagement({lookup:$,getStorage:()=>localStorage,origin:location.origin,groups:{cache:['paperflow.ui.fixture.cache'],memory:['paperflow.ui.fixture.memory'],settings:[]},
usage:()=>({historyBytes:100,memoryBytes:20}),estimate:async()=>({usage:1_000_000}),workingBytes:()=>205640,confirmAction:message=>confirm(message),actions:Object.fromEntries(['cache','history','memory'].map(key=>[key,{warning:key,run:async()=>{clears.push(key);localStorage.removeItem('paperflow.ui.fixture.'+key);return '已清除 '+key;}}]))});
globalThis.readUIFixture=()=>({clears:clears.slice(),other:localStorage.getItem('sop.other-fixture'),memory:localStorage.getItem('paperflow.ui.fixture.memory')});
$('translation-result').hidden=false;$('pdf-compare').hidden=false;$('region-mode').hidden=false;$('region-mode').disabled=false;$('pdf-compare-stage').dataset.ready='true';
$('region-mode').onclick=()=>{$('region-mode').setAttribute('aria-pressed','true');$('pdf-compare-stage').dataset.region='true';}
`;
const bundle=(await build({stdin:{contents:fixture,resolveDir:process.cwd()},bundle:true,write:false,format:'iife',platform:'browser'})).outputFiles[0].text;
const shell=await readFile(new URL('../src/shell.html',import.meta.url),'utf8');
const html=shell.replace('@@APP@@',()=>bundle).replaceAll('@@ASSETS@@','').replaceAll('@@TITLE_SURPRISE@@','');
const server=createServer((_req,res)=>{res.writeHead(200,{'content-type':'text/html; charset=utf-8'});res.end(html);});
await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve);});
const origin='http://127.0.0.1:'+server.address().port;
const profiles=[['desktop-chromium',chromium,{width:1280,height:800}],['mobile-webkit',webkit,{width:390,height:844}],['mobile-chromium',chromium,{width:390,height:844}]];
const selected=process.argv[2]?profiles.filter(p=>p[0]===process.argv[2]):profiles.slice(0,2);assert.ok(selected.length,'unknown actual UI test profile');
try{
 for(const [name,engine,viewport] of selected){
  const browser=await engine.launch({headless:true,...engine===chromium&&process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{}}),page=await browser.newPage({viewport});let outbound=0;
  try{
   await page.route('**/*',route=>{if(new URL(route.request().url()).origin===origin)return route.continue();outbound++;return route.abort();});
   await page.goto(origin);await page.waitForFunction(()=>typeof globalThis.readUIFixture==='function');
   for(const selector of ['#utility-panel','#finished-pair','#engine-recovery','#history-enabled','#repeat-enabled'])assert.equal(await page.locator(selector).isVisible(),false,selector);
   assert.equal(await page.locator('#storage-open').count(),1);assert.equal(await page.locator('#storage-open').isVisible(),false);assert.equal(await page.locator('#tools-open').count(),0);
   assert.equal(await page.locator('#utility-close').textContent(),'翻譯');assert.equal(await page.locator('#utility-close').getAttribute('aria-pressed'),'true');
   assert.equal(await page.locator('#utility-close').isVisible(),true);
   const tabs=await page.evaluate(()=>['utility-close','relation-open','settings-open'].map(id=>{const e=document.getElementById(id),b=e.getBoundingClientRect(),c=getComputedStyle(e);return [e.textContent.trim(),b.width,b.height,c.fontSize,c.fontWeight,c.justifyContent,c.alignItems,c.textAlign];}));
   assert.deepEqual(tabs.map(x=>x[0]),['翻譯','詞庫','設定']);assert.ok(tabs.every(x=>x[1]>0&&x[2]>0&&x[3]===tabs[0][3]&&x[4]===tabs[0][4]&&x.slice(5).every(v=>v==='center')));
   assert.equal(await page.locator('#pdf-compare-range').isVisible(),true);assert.equal(await page.locator('#region-mode').isVisible(),true);
   await page.locator('#region-mode').click();assert.equal(await page.locator('#region-mode').getAttribute('aria-pressed'),'true');
   await page.locator('#settings-open').click();assert.equal(await page.locator('#storage-management').isVisible(),true);
   assert.equal(await page.locator('#utility-close').getAttribute('aria-pressed'),'false');
   assert.equal(await page.locator('#utility-close').textContent(),'回翻譯');
   const backups=await page.evaluate(()=>{const a=document.querySelector('#portable-backup-export'),b=document.querySelector('#portable-backup-import').closest('label');return [a,b].map(e=>{const c=getComputedStyle(e);return {text:e.textContent.trim(),height:e.getBoundingClientRect().height,border:c.borderTopStyle,align:c.alignItems,justify:c.justifyContent,decoration:c.textDecorationLine};});});
   assert.deepEqual(backups.map(x=>x.text),['匯出完整備份','匯入完整備份']);assert.ok(backups.every(x=>x.height>0&&x.border==='solid'&&x.align==='center'&&x.justify==='center'&&x.decoration==='none'));
   assert.equal(await page.locator('#portable-backup-import').evaluate(e=>e.tabIndex>=0),true);
   assert.equal(await page.locator('input[name="storage-category"]').count(),3);assert.equal(await page.locator('input[value="cache"]').isChecked(),true);
   await page.waitForFunction(()=>document.querySelector('#storage-compact').textContent.includes('估算'));
   assert.match(await page.locator('#storage-working').textContent(),/不是記憶體用量/u);
   await page.locator('input[value="memory"]').check();page.once('dialog',d=>d.dismiss());await page.locator('#storage-clear-selected').click();
   assert.deepEqual(await page.evaluate(()=>readUIFixture().clears),[]);
   await page.locator('input[value="cache"]').check();page.once('dialog',d=>d.accept());await page.locator('#storage-clear-selected').click();
   await page.waitForFunction(()=>document.querySelector('#storage-result').textContent.includes('已清除'));
   assert.deepEqual(await page.evaluate(()=>readUIFixture()),{clears:['cache'],other:'keep',memory:'已核對'});
   await page.locator('#relation-open').click();assert.equal(await page.locator('#storage-management').isVisible(),false);
   await page.locator('#relation-search').fill('Wafer');assert.equal(await page.locator('.relation-row').count(),1,'Exact source and target share one visible row');
   await page.locator('.relation-row').filter({hasText:'Endura'}).click();assert.match(await page.locator('#relation-detail').textContent(),/Wafer.*晶圓.*Endura/u);assert.equal(await page.locator('.relation-provenance li').count(),2);assert.equal(await page.locator('.relation-provenance li a').count(),1);assert.equal(await page.locator('#relation-detail button').filter({hasText:'刪除'}).count(),0,'Bundled rows are not deletable');
   assert.match(await page.locator('#relation-held').textContent(),/2 筆/u);
   await page.locator('#relation-search').fill('');assert.equal(await page.locator('.relation-row').count(),12,'Compact first page');await page.locator('#relation-next').click();assert.equal(await page.locator('.relation-row').count(),8);
   await page.locator('#relation-process').selectOption('薄膜');assert.equal(await page.locator('.relation-row').count(),1);
   await page.locator('#relation-process').selectOption('未分類');assert.equal(await page.locator('.relation-row').count(),12,'Unknown context not invented');
   await page.locator('#relation-process').selectOption('all');
   await page.locator('#relation-add').click();await page.locator('#relation-edit-source').fill('Fixture custom');await page.locator('#relation-edit-target').fill('自訂譯詞');
   await page.getByRole('button',{name:'儲存',exact:true}).click();await page.locator('#relation-search').fill('Fixture custom');
   await page.locator('.relation-row').click();await page.getByRole('button',{name:'編輯',exact:true}).click();
   await page.locator('#relation-edit-target').fill('更新譯詞');await page.getByRole('button',{name:'儲存',exact:true}).click();
   await page.locator('.relation-row').click();assert.match(await page.locator('#relation-detail').textContent(),/更新譯詞/u);
   await page.getByRole('button',{name:'保留',exact:true}).click();await page.locator('.relation-row').click();
   page.once('dialog',d=>d.dismiss());await page.getByRole('button',{name:'刪除',exact:true}).click();assert.equal(await page.locator('.relation-row').count(),1);
   page.once('dialog',d=>d.accept());await page.getByRole('button',{name:'刪除',exact:true}).click();
   await page.waitForFunction(()=>document.querySelectorAll('.relation-row').length===0);

   const relationOverflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1);assert.equal(relationOverflow,false);
   await page.locator('#settings-open').click();assert.equal(await page.locator('#saved-results-enabled').isVisible(),false);assert.equal(await page.locator('#repeat-enabled').isVisible(),false);assert.equal(await page.locator('#history-enabled').isVisible(),false);
   await page.locator('#utility-close').click();assert.equal(await page.locator('#utility-panel').isVisible(),false);assert.equal(await page.locator('#utility-close').getAttribute('aria-pressed'),'true');assert.equal(await page.locator('#pdf-compare-range').isVisible(),true);assert.equal(await page.locator('#region-mode').isVisible(),true);
   const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1);assert.equal(overflow,false);assert.equal(outbound,0);
   const guidePage=await browser.newPage({viewport});let guide;try{guide=await verifyCurrentUtilityGuideViewport(guidePage,viewport.width);}finally{await guidePage.close();}
   console.log(JSON.stringify({name,width:viewport.width,storageChoices:3,relationRows:1,directControls:true,compactPaging:true,customCrud:true,overflow:false,otherOriginDataPreserved:true,outbound,guide}));
  }finally{await browser.close();}
 }
}finally{await new Promise(resolve=>server.close(resolve));}

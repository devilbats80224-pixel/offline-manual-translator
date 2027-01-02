import {installFixtureTranslationReply} from './fixture-translation-worker-protocol.mjs';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {createReadStream} from 'node:fs';
import {once} from 'node:events';
import {readFile} from 'node:fs/promises';
import {zipSync,strToU8} from 'fflate';
import {chromium,webkit,devices} from '@playwright/test';
import {portableImportObservation,portableImportTerminal} from './current-format-cold-observation.mjs';
import {readPortableBackup} from '../src/local-portable-backup.mjs';
import {readVetted} from './read-vetted-browser.mjs';
import {appendVerifiedContextualBackfill} from '../src/verified-contextual-backfill.mjs';
import {serializeAutomaticMemory} from '../src/automatic-translation-memory.mjs';
const profile=process.argv[2]??'desktop';
const source='A small blue marker sits beside a blank card.',privateRow='The password is a fictional secret.',translation='一個小藍色標記位於空白卡片旁。';
function fixture(version,lines=[source,privateRow,'Wafer']){
 const parts={'[Content_Types].xml':'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>',
 'word/document.xml':'<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>'+lines.map(x=>'<w:p><w:r><w:t>'+x+'</w:t></w:r></w:p>').join('')+'<w:sectPr/></w:body></w:document>',
 'docProps/fixture.txt':String(version)};
 return Buffer.from(zipSync(Object.fromEntries(Object.entries(parts).map(([k,v])=>[k,strToU8(v)])),{mtime:new Date('2026-01-01T00:00:00Z')}));
}
const server=createServer((q,r)=>{if(q.method!=='GET'||q.url!=='/')return r.writeHead(404).end();r.writeHead(200,{'content-type':'text/html;charset=utf-8'});createReadStream(process.env.PAPERFLOW_TEST_HTML??'dist/維修手冊_離線翻譯.html').pipe(r);});
server.listen(0,'127.0.0.1');await once(server,'listening');const origin='http://127.0.0.1:'+server.address().port+'/';let browser;
try{
 browser=await (profile==='ios-webkit'?webkit:chromium).launch(profile==='ios-webkit'?{}:{executablePath:process.env.CHROME_PATH});
 async function fresh(){
  const ctx=await browser.newContext({...profile==='ios-webkit'?devices['iPhone 13']:profile==='android-chromium'?devices['Pixel 7']:{},acceptDownloads:true,serviceWorkers:'block'});
  await installFixtureTranslationReply(ctx);
  await ctx.addInitScript(()=>{
   window.__sourceInferences=[];
   const send=Worker.prototype.postMessage;Worker.prototype.postMessage=function(m,...args){const reply=globalThis.fixtureTranslationReply(m,text=>{window.__sourceInferences.push(text);return text==='Safety check'?'安全檢查':'unverified word sequence';});
   if(reply.handled){queueMicrotask(()=>this.dispatchEvent(new MessageEvent('message',{data:{type:'result',id:m.id,value:reply.value}})));return;}
   return send.call(this,m,...args);};
   window.__persistRequests=0;try{Object.defineProperty(navigator.storage,'persist',{configurable:true,value:async()=>{window.__persistRequests++;return false;}});}catch{}
  });
  const calls=[];await ctx.route(/^https?:/u,async r=>{
   const u=new URL(r.request().url());if(r.request().isNavigationRequest()&&r.request().url()===origin)return r.continue();
   if(u.origin!=='https://api.mymemory.translated.net')return r.abort();
   assert.equal(u.searchParams.get('q'),source);calls.push(source);return r.fulfill({contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify({responseStatus:200,responseData:{translatedText:translation}})});
  });
  const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto(origin,{timeout:60000});return {ctx,page,calls,errors};
 }
 async function upload(p,name,bytes){const chooser=p.waitForEvent('filechooser');await p.locator('#drop').click();await (await chooser).setFiles({name,mimeType:'application/vnd.openxmlformats-officedocument.wordprocessingml.document',buffer:bytes});await p.waitForFunction(name=>[...document.querySelectorAll('.doc-tab')].some(e=>e.textContent.includes(name)&&e.dataset.stage==='ready')&&document.querySelector('#stop').disabled,name,{timeout:30000});await p.locator('.doc-tab').filter({hasText:name}).click();return (await p.locator('#results pre[data-side="translation"]').allTextContents()).join('\n');}
 async function openStorage(p){if(await p.locator('#settings-open').getAttribute('aria-expanded')!=='true')await p.locator('#settings-open').click();await p.locator('#storage-management').waitFor({state:'visible'});}
 async function closeStorage(p){if(await p.locator('#utility-close').isVisible())await p.locator('#utility-close').click();}
 const a=await fresh(),p=a.page;
 assert.match(await upload(p,'first.docx',fixture(1)),/一個小藍色標記/u);assert.deepEqual(a.calls,[source]);
 assert.match(await upload(p,'second.docx',fixture(2)),/一個小藍色標記/u);assert.equal(a.calls.length,1,'Same exact contextual sentence in different file uses local draft');
 await p.locator('#relation-open').click();await p.locator('#relation-add').click();
 await p.locator('#relation-edit-source').fill('fixture custom');await p.locator('#relation-edit-target').fill('獨立測試詞');
 await p.getByRole('button',{name:'儲存',exact:true}).click();await p.locator('#utility-close').click();
 assert.match(await upload(p,'custom.docx',fixture(3,['fixture custom'])),/獨立測試詞/u);
 await openStorage(p);
 await p.locator('#history-list button').filter({hasText:'first.docx'}).click();
 p.once('dialog',d=>d.accept());await p.getByRole('button',{name:'刪除紀錄',exact:true}).click();
 await p.waitForFunction(()=>document.getElementById('recycle-list').textContent.includes('first.docx'));
 const download=p.waitForEvent('download',{timeout:20000});await p.locator('#portable-backup-export').click();const raw=await readFile(await (await download).path(),'utf8'),backup=await readPortableBackup(raw);
 assert.equal(backup.memory.data.drafts.includes(source),true);assert.equal(backup.memory.data.glossary.includes('獨立測試詞'),true);
 assert.ok(backup.history.rows.some(r=>r.state==='deleted'&&r.recycle?.record?.name==='first.docx'));
 assert.ok(backup.history.rows.some(r=>r.state==='saved'&&r.name==='second.docx'));
 if(profile!=='ios-webkit')assert.equal(await p.evaluate(()=>window.__persistRequests),1);
 assert.deepEqual(a.errors,[]);await a.ctx.close();
 const b=await fresh(),q=b.page;await openStorage(q);
 await q.waitForFunction(()=>!document.querySelector('#file').disabled,null,{timeout:15000});
 const cold=await q.evaluate(readVetted,null),seed=appendVerifiedContextualBackfill([]);
 assert.equal(cold.revision,2,'actual new receiver already committed only its built-in seed at boot');
 assert.ok(cold.data.automatic===serializeAutomaticMemory(seed.rows),'exact current boot built-in seed bytes');
 assert.equal(cold.data.glossary,'');assert.equal(cold.data.corrections,'');assert.equal(cold.data.drafts??'','');
 await q.locator('#portable-backup-import').setInputFiles({name:'complete-backup.json',mimeType:'application/json',buffer:Buffer.from(raw)});
 try{const terminal=await q.waitForFunction(portableImportTerminal,null,{timeout:20000});assert.equal(await terminal.jsonValue(),'merged','actual portable backup must merge');}
 catch(e){console.error(JSON.stringify({profile,stage:'portable-import',firstImportObservation:await q.evaluate(portableImportObservation).catch(()=>null)}));throw e;}
 await q.waitForFunction(()=>document.querySelector('#recycle-list').textContent.includes('first.docx'),null,{timeout:10000});
 assert.match(await q.locator('#history-list').textContent(),/second.docx/u);
 await closeStorage(q);
 assert.match(await upload(q,'third-new-device.docx',fixture(4)),/一個小藍色標記/u);
 assert.deepEqual(b.calls,[],'New browser exact applicable context must reuse restored draft without network');
 assert.equal(await q.evaluate(s=>window.__sourceInferences.includes(s),source),false,'Restored draft must skip model for the matching source');
 assert.match(await upload(q,'custom-new-device.docx',fixture(5,['fixture custom'])),/獨立測試詞/u);
 assert.match(await upload(q,'different-neighbor.docx',fixture(6,[source,'The credential is fictional.','Wafer'])),/一個小藍色標記/u);
 assert.deepEqual(b.calls,[source],'Different source context must not reuse prior draft');
 await openStorage(q);
 const recycled=q.locator('#recycle-list li').filter({hasText:'first.docx'});q.once('dialog',d=>d.accept());await recycled.getByRole('button',{name:'永久刪除'}).click();
 await q.waitForFunction(()=>!document.querySelector('#recycle-list').textContent.includes('first.docx'));
 await q.locator('#portable-backup-import').setInputFiles({name:'older.json',mimeType:'application/json',buffer:Buffer.from(raw)});
 try{const terminal=await q.waitForFunction(portableImportTerminal,null,{timeout:20000});assert.equal(await terminal.jsonValue(),'merged','actual portable backup must merge');}
 catch(e){console.error(JSON.stringify({profile,stage:'portable-import',firstImportObservation:await q.evaluate(portableImportObservation).catch(()=>null)}));throw e;}
 assert.doesNotMatch(await q.locator('#recycle-list').textContent(),/first.docx/u);
 assert.doesNotMatch(await q.locator('#history-list').textContent(),/first.docx/u);
 assert.match(await q.locator('#history-list').textContent(),/third-new-device.docx/u);
 assert.deepEqual(b.errors,[]);await b.ctx.close();
 console.log('PASS complete portable UI backup, active/recycle/tombstone, known custom+online contextual draft, actual new-browser model/network reuse guards');
}finally{await browser?.close();server.closeAllConnections();await new Promise(resolve=>server.close(resolve));}

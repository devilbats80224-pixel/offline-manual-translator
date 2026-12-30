import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {chromium} from '@playwright/test';
import {captureImageCoverageContext} from '../src/upload-coverage.mjs';
import {captureLocalObservedDraftContext,makeLocalObservedDraft} from '../src/online-draft-memory.mjs';
import {createPortableBackup} from '../src/local-portable-backup.mjs';
const html=await readFile(process.env.PAPERFLOW_TEST_HTML??'dist/維修手冊_離線翻譯.html');
const scope='fab:tool-peg-cvd',terms=new Map(),current=()=>true;
async function proposal(n,source,target){
 const mk=text=>({text,orig:text,boxes:[{x:1,y:2,w:3,h:4}]}),unit=mk(source),section={p:1,units:[mk('Fixture adjacent '+n),unit,mk('Equipment maintenance.')]},doc={fileDigest:'a'.repeat(64),sections:[section],renderComparison(){}},revision=['terms','scope'];
 const token=await captureLocalObservedDraftContext({doc,section:0,ordinal:1,unit,scope,profile:'fab',sourceProof:captureImageCoverageContext(doc,1,revision),readRevision:()=>revision,current});
 const row=await makeLocalObservedDraft(token,target,terms,{current,outputSection:{lines:[source],result:[target],unresolved:[false]},outputOrdinal:0});assert.ok(row);return row;
}
const active=await proposal(1,'The panel is visible with the indicator.','面板與指示器清楚可見。'),recycled=await proposal(2,'The blue marker is visible.','藍色標記清楚可見。'),removed=await proposal(3,'The blank card is visible.','空白卡片清楚可見。');
const fence=r=>({kind:r.kind,key:r.key,context:r.context,scope:r.scope,profile:r.profile,area:r.area,sourceOnly:true,status:'removed'}),raw={version:1,revision:9,cleared:false,data:{corrections:'',automatic:'',glossary:'',drafts:JSON.stringify({version:1,rows:[active,fence(recycled),fence(removed)]})},recycle:[{id:'12345678-1234-1234-1234-123456789abc',deletedAt:15,kind:'local-draft',value:recycled}]};
const legacy=await createPortableBackup({history:{generation:1,legacyBlocked:false,rows:[]},memory:raw,build:'legacy-package-proof'});
const server=createServer((q,r)=>{if(q.url==='/'){r.setHeader('content-type','text/html;charset=utf-8');r.end(html);}else{r.writeHead(404);r.end();}});await new Promise(ok=>server.listen(0,'127.0.0.1',ok));const origin='http://127.0.0.1:'+server.address().port+'/';let browser;
try{
 browser=await chromium.launch({executablePath:process.env.CHROME_PATH,headless:true,args:['--disable-background-networking','--no-sandbox']});const ctx=await browser.newContext({serviceWorkers:'block'});let outbound=0;await ctx.route('**/*',r=>r.request().url()===origin?r.continue():(outbound++,r.abort()));
 const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto(origin);await page.waitForFunction(()=>!document.getElementById('file').disabled,null,{timeout:15000});await page.locator('#settings-open').click();
 const importLegacy=async()=>{await page.locator('#portable-backup-import').setInputFiles({name:'legacy-v1.json',mimeType:'application/json',buffer:Buffer.from(legacy)});await page.waitForFunction(()=>document.getElementById('portable-backup-status').textContent.includes('已合併備份'),null,{timeout:15000});};
 const rows=()=>page.evaluate(async()=>{const db=await new Promise((ok,no)=>{const q=indexedDB.open('paperflow-vetted-memory-v1');q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error);});try{return await new Promise((ok,no)=>{const q=db.transaction('draftRows').objectStore('draftRows').getAll();q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error);});}finally{db.close();}});
 await importLegacy();let actual=await rows();assert.equal(actual.length,3);assert.deepEqual(actual.find(r=>r.key===active.key).value,active);assert.equal(actual.find(r=>r.key===recycled.key).state,'recycled');assert.equal(actual.find(r=>r.key===removed.key).state,'tombstone');await page.waitForFunction(s=>document.getElementById('recycle-list').textContent.includes(s),recycled.source);
 const recycle=page.locator('#recycle-list li').filter({hasText:recycled.source});page.once('dialog',d=>d.accept());await recycle.getByRole('button',{name:'永久刪除'}).click();await page.waitForFunction(s=>!document.getElementById('recycle-list').textContent.includes(s),recycled.source);
 await importLegacy();actual=await rows();assert.equal(actual.length,3);assert.equal(actual.find(r=>r.key===recycled.key).state,'tombstone');assert.ok(!actual.find(r=>r.key===recycled.key).value.source);
 await page.locator('#relation-open').click();await page.locator('#relation-search').fill(active.source);await page.waitForFunction(s=>document.getElementById('relation-list').textContent.includes(s),active.target);
 assert.deepEqual(errors,[]);assert.equal(outbound,0);await ctx.close();console.log('PASS actual legacy v1 portable UI: active/recycle/tombstone, exact source-only glossary, confirmed purge and repeat non-resurrection, zero outbound');
}finally{await browser?.close();server.closeAllConnections();await new Promise(ok=>server.close(ok));}

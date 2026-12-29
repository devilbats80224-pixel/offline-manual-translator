import {openUtility} from './open-advanced.mjs';
import assert from 'node:assert/strict';
import {createReadStream} from 'node:fs';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createServer} from 'node:http';
import {PDFDocument,StandardFonts} from 'pdf-lib';
import {chromium,expect} from '@playwright/test';

const html=process.env.PAPERFLOW_TEST_HTML??'dist/維修手冊_離線翻譯.html';
const loop=createServer((q,r)=>{
 if(q.url!=='/'||q.method!=='GET')return r.writeHead(404).end();
 r.writeHead(200,{'content-type':'text/html; charset=utf-8'});createReadStream(html).pipe(r);
});
await new Promise(ok=>loop.listen(0,'127.0.0.1',ok));
const url='http://127.0.0.1:'+loop.address().port+'/',outside=[],errors=[];
const profile=await mkdtemp(join(tmpdir(),'paperflow-backup-packaged-'));
let ctx,p;
async function launch(){
 ctx=await chromium.launchPersistentContext(profile,{executablePath:process.env.CHROME_PATH,args:['--disable-component-update','--disable-sync','--disable-background-networking']});
 await ctx.route(/^https?:/u,r=>r.request().url()===url?r.continue():(outside.push(r.request().url()),r.abort()));
 await ctx.addInitScript(()=>{
  // Artificial chooser only. Native Chromium handles and actual IndexedDB,
  // Web Locks, backup bytes and application UI are not replaced.
  window.fixturePicks=0;
  window.showDirectoryPicker=async ({mode})=>{
   if(mode!=='readwrite')throw Error('Unexpected chooser mode');
   window.fixturePicks++;
   if(window.fixtureDelayedReselect)await new Promise(done=>setTimeout(done,1200));
   return (await navigator.storage.getDirectory()).getDirectoryHandle(window.fixtureWrongFolder?'synthetic-empty-folder':'synthetic-backup',{create:true});
  };
 });
 p=ctx.pages()[0];p.on('pageerror',e=>errors.push(e.message));await p.goto(url,{timeout:80000});
 await openUtility(p,'storage');await revealLegacyFolderFixture(p);
}
// The folder chooser is retired from ordinary settings. Preserve the
// legacy recovery/barrier regression with an explicit isolated fixture
// disclosure, never presenting it as a current user action.
async function revealLegacyFolderFixture(page){
 const folder=page.locator('#folder-backup');await expect(folder).toBeHidden();
 assert.equal(await page.evaluate(()=>window.fixturePicks),0);
 await folder.evaluate(el=>{el.inert=false;el.removeAttribute('aria-hidden');});
 await page.addStyleTag({content:'#folder-backup[hidden]{display:block!important}'});
}
async function payload(name,text){
 const pdf=await PDFDocument.create(),font=await pdf.embedFont(StandardFonts.Helvetica);
 pdf.addPage([700,320]).drawText(text,{x:45,y:200,font,size:18});
 return {name,mimeType:'application/pdf',buffer:Buffer.from(await pdf.save())};
}
const files=await Promise.all([payload('synthetic-one.pdf','Vacuum Chamber PM Technique'),payload('synthetic-two.pdf','New Procedure:')]);
const status=()=>p.locator('#folder-backup-status');
const rows=()=>p.locator('#history-list button[data-history-key]');
try{
 await launch();
 await expect(p.locator('#folder-backup-pick')).toBeVisible({timeout:8000});
 await p.locator('#folder-backup-drafts').check();
 await p.locator('#folder-backup-pick').click();
 await expect(status()).toContainText('已選取本機資料夾');
 await p.locator('#file').setInputFiles(files);
 await expect(rows()).toHaveCount(2,{timeout:30000});
 await expect(status()).toContainText('已在本機資料夾驗證備份 2 份',{timeout:20000});
 assert.equal(await p.evaluate(()=>window.fixturePicks),1);
 await ctx.close();ctx=null;
 await launch();
 await expect(p.locator('#folder-backup-restore')).toBeEnabled();
 assert.equal(await p.evaluate(()=>window.fixturePicks),0,'real restart reuses the remembered synthetic handle');
 const stat=await p.evaluate(async()=>{
  const dir=await (await navigator.storage.getDirectory()).getDirectoryHandle('synthetic-backup');
  const marker=await (await (await dir.getFileHandle('paperflow-local-backup-v1.json')).getFile()).text();
  const slots=[];
  for(const n of ['paperflow-data-a.v1.json','paperflow-data-b.v1.json'])try{slots.push(await (await (await dir.getFileHandle(n)).getFile()).text());}catch(e){if(e.name!=='NotFoundError')throw e;}
  return {marker:JSON.parse(marker).type,slots:slots.map(s=>JSON.parse(JSON.parse(s).payload).state.documents.length),hasOriginalSource:slots.some(s=>s.includes('Vacuum Chamber PM Technique'))};
 });
 assert.equal(stat.marker,'barrier');assert.ok(stat.slots.includes(2));assert.equal(stat.hasOriginalSource,false);
 // Genuine full-origin clear is checked separately with physical disk bytes;
 // here OPFS is intentionally retained as the simulated external volume.
 const c=await ctx.newCDPSession(p);
 await c.send('Storage.clearDataForOrigin',{origin:new URL(url).origin,storageTypes:'indexeddb,local_storage'});
 await p.reload();await openUtility(p,'storage');await revealLegacyFolderFixture(p);
 await expect(rows()).toHaveCount(0);
 await expect(p.locator('#folder-backup-restore')).toBeDisabled();
 await p.evaluate(()=>{window.fixtureWrongFolder=true;});
 await p.locator('#folder-backup-pick').click();
 await expect(status()).toContainText('可還原 0 份');
 await p.locator('#folder-backup-restore').click();
 const inv=p.locator('#folder-backup-inventory');
 await expect(inv).toBeVisible();
 await expect(inv).not.toContainText(/synthetic-(one|two)/u);
 await expect(rows()).toHaveCount(0);
 await p.evaluate(()=>{window.fixtureWrongFolder=false;window.fixtureDelayedReselect=true;});
 await p.locator('#folder-backup-pick').click();
 // Unlike the enabled button, this inventory count is specific to the
 // newly selected folder after its asynchronous loading/registration.
 await expect(status()).toContainText('可還原 2 份');
 await expect(inv).toBeHidden();
 await expect(p.locator('#folder-backup-restore')).toBeEnabled();
 await expect(rows()).toHaveCount(0);
 await p.locator('#folder-backup-restore').click();
 await expect(inv).toBeVisible();
 await expect(inv).toContainText('備份時間');
 await expect(inv.getByRole('checkbox',{name:/synthetic-two/u})).not.toBeChecked();
 await inv.getByRole('checkbox',{name:/synthetic-one/u}).check();
 await inv.getByRole('button',{name:'確認還原已勾選資料'}).click();
 await expect(status()).toContainText('請先勾選要還原的資料，並確認已核對清單');
 await expect(rows()).toHaveCount(0);
 await inv.getByRole('checkbox',{name:/已核對日期/u}).check();
 await inv.getByRole('button',{name:'確認還原已勾選資料'}).click();
 await expect(status()).toContainText('已還原 1 份');
 await expect(rows()).toHaveCount(1);
 await openUtility(p,'storage');await rows().first().click();
 await expect(p.locator('#history-reading')).toContainText('真空腔室保養方法');
 assert.deepEqual(outside,[]);assert.deepEqual(errors,[]);
 console.log(JSON.stringify({legacyHiddenFixture:true,packagedUI:true,picker:'synthetic OPFS handle',userOsChooser:false,fullSiteClear:false,automaticSaved:2,rememberedAfterRestart:true,selectiveRecovery:1,wrongFolderRestored:0,automaticResurrection:false,originalSourceStored:false,externalRequests:0}));
}finally{await ctx?.close();loop.closeAllConnections();loop.close();await rm(profile,{recursive:true,force:true});}

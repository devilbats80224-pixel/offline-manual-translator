import {openUtility} from './open-advanced.mjs';
import assert from 'node:assert/strict';
import {createReadStream} from 'node:fs';
import {mkdtemp,rm,readFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createServer} from 'node:http';
import {PDFDocument,StandardFonts} from 'pdf-lib';
import {chromium,expect} from '@playwright/test';

// Exact application status publication seam, independent of the browser's
// global backup lock (which normally serializes actual OPFS writes).
const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
const seamStart=app.indexOf('function publishFolderSaveStatus('),seamEnd=app.indexOf('let folderBackup=',seamStart);
assert.ok(seamStart>=0&&seamEnd>seamStart);
const gate=new Function('folderBackup','folderDeleting','folderSelectionCount','folderSaveStatus',app.slice(seamStart,seamEnd)+'return publishFolderSaveStatus;');
const oldFolder={},newFolder={},saveLabel={textContent:'current'},published=[];
const publish=gate(newFolder,false,count=>published.push(count),saveLabel);
assert.equal(publish(oldFolder,{documents:0,terms:true}),false);assert.deepEqual(published,[]);assert.equal(saveLabel.textContent,'current');
assert.equal(publish(newFolder,{documents:2,terms:true}),true);assert.deepEqual(published,[2]);assert.match(saveLabel.textContent,/備份 2 份/u);
assert.equal(gate(newFolder,true,count=>published.push(count),saveLabel)(newFolder,{documents:0}),false);assert.deepEqual(published,[2]);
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
const selection=()=>p.locator('#folder-backup-selection-status');
const saveStatus=()=>p.locator('#folder-backup-save-status');
const actionStatus=()=>p.locator('#folder-backup-action-status');
const rows=()=>p.locator('#history-list button[data-history-key]');
try{
 await launch();
 await expect(p.locator('#folder-backup-pick')).toBeVisible({timeout:8000});
 await p.locator('#folder-backup-drafts').check();
 await p.locator('#folder-backup-pick').click();
 await expect(p.locator('#folder-backup-restore')).toBeEnabled();
 assert.equal(await p.evaluate(()=>window.fixturePicks),1,'exact folder chooser called once before initial status');
 await expect(selection()).toHaveText('已選取本機資料夾。可還原 0 份，或等候下一次自動備份。');
 await p.locator('#file').setInputFiles(files);
 await expect(rows()).toHaveCount(2,{timeout:30000});
 await expect(saveStatus()).toContainText('已在本機資料夾驗證備份 2 份',{timeout:20000});
 await expect(selection()).toContainText('可還原 2 份');
 assert.equal(await p.evaluate(()=>window.fixturePicks),1);
 await ctx.close();ctx=null;
 await launch();
 await expect(p.locator('#folder-backup-restore')).toBeEnabled();
 assert.equal(await p.evaluate(()=>window.fixturePicks),0,'real restart reuses the remembered synthetic handle');
 const stat=await p.evaluate(async originalFiles=>{
  const dir=await (await navigator.storage.getDirectory()).getDirectoryHandle('synthetic-backup');
  const marker=await (await (await dir.getFileHandle('paperflow-local-backup-v1.json')).getFile()).text();
  const slots=[];
  for(const n of ['paperflow-data-a.v1.json','paperflow-data-b.v1.json'])try{slots.push(await (await (await dir.getFileHandle(n)).getFile()).text());}catch(e){if(e.name!=='NotFoundError')throw e;}
  const states=slots.map(s=>JSON.parse(JSON.parse(s).payload).state),sourcePaths=[],unboundSourcePaths=[];
  for(const state of states){
    function visit(value,path){if(typeof value==='string'){if(value.includes('Vacuum Chamber PM Technique')){sourcePaths.push(path);const m=path.match(/^state\.documents\.(\d+)\.visualPages\.(\d+)\.record\.(rows|layout)\.(\d+)\.source$/u),record=m&&state.documents[+m[1]]?.visualPages?.[+m[2]]?.record;if(!record||!record.rows?.some(r=>r.source===value))unboundSourcePaths.push(path);}return;}if(!value||typeof value!=='object')return;for(const [k,v] of Object.entries(value))visit(v,path+'.'+k);}
    visit(state,'state');
  }
  return {marker:JSON.parse(marker).type,slots:states.map(s=>s.documents.length),sourcePaths,unboundSourcePaths,
   hasOriginalFile:slots.some(s=>originalFiles.some(x=>s.includes(x))),
   bodyHasOriginal:states.some(s=>s.documents.some(d=>d.body.some(b=>Object.hasOwn(b,'lines')))),
   requiresOriginal:states.every(s=>s.documents.every(d=>d.exportMeta.requiresOriginal===true)),
   unexpectedRoot:states.some(s=>s.documents.some(d=>Object.keys(d).some(k=>!['key','fileDigest','recipe','name','type','createdAt','updatedAt','state','status','body','images','repairs','layout','exportMeta','visualPages'].includes(k))))};
 },files.map(f=>f.buffer.toString('base64')));
 assert.equal(stat.marker,'barrier');assert.ok(stat.slots.includes(2));
 assert.equal(stat.hasOriginalFile,false,'backup cannot contain the original PDF file bytes');
 assert.equal(stat.bodyHasOriginal,false,'body receipt cannot contain original source lines');
 assert.equal(stat.requiresOriginal,true);assert.equal(stat.unexpectedRoot,false);
 // Authorized exact visual draft rows may retain their own independently
 // bound source and target strings. Never confuse that sparse page archive
 // with an original uploaded source file or unscoped original body text.
 assert.deepEqual(stat.unboundSourcePaths,[]);
 // Genuine full-origin clear is checked separately with physical disk bytes;
 // here OPFS is intentionally retained as the simulated external volume.
 const c=await ctx.newCDPSession(p);
 await c.send('Storage.clearDataForOrigin',{origin:new URL(url).origin,storageTypes:'indexeddb,local_storage'});
 await p.reload();await openUtility(p,'storage');await revealLegacyFolderFixture(p);
 await expect(rows()).toHaveCount(0);
 await expect(p.locator('#folder-backup-restore')).toBeDisabled();
 await p.evaluate(()=>{window.fixtureWrongFolder=true;});
 await p.locator('#folder-backup-pick').click();
 await expect(selection()).toContainText('可還原 0 份');
 // Actual term-only autosave must not replace selected empty inventory.
 await expect(saveStatus()).toContainText('已在本機資料夾驗證備份 0 份',{timeout:20000});
 await expect(selection()).toContainText('可還原 0 份');
 await p.locator('#folder-backup-restore').click();
 const inv=p.locator('#folder-backup-inventory');
 await expect(inv).toBeVisible();
 await expect(inv).not.toContainText(/synthetic-(one|two)/u);
 await expect(rows()).toHaveCount(0);
 // Hold a real previous-folder OPFS write at close without substituting
 // native file bytes, then select the correct folder while it is pending.
 await p.evaluate(()=>{
  const proto=FileSystemWritableFileStream.prototype,close=proto.close;
  window.fixtureBackupHold={started:false,settled:false,oldStatusAfterNew:[]};
  proto.close=async function(...args){
   const held=window.fixtureBackupHold;
   if(!held.started){
    held.started=true;await new Promise(done=>{held.release=done;});
    try{return await close.apply(this,args);}finally{held.settled=true;proto.close=close;}
   }
   return close.apply(this,args);
  };
 });
 await p.locator('#folder-backup-drafts').uncheck();
 await p.locator('#folder-backup-drafts').check();
 await p.waitForFunction(()=>window.fixtureBackupHold.started);
 await p.evaluate(()=>{window.fixtureWrongFolder=false;window.fixtureDelayedReselect=true;});
 await p.locator('#folder-backup-pick').click();
 // Unlike the enabled button, this inventory count is specific to the
 // newly selected folder after its asynchronous loading/registration.
 // Actual global backup lock keeps the old verified selection while the
 // old OPFS close is pending; release it, then observe the new selection.
 await expect(selection()).toContainText('可還原 0 份');
 await p.evaluate(()=>{
  const held=window.fixtureBackupHold,target=document.querySelector('#folder-backup-save-status'),selected=document.querySelector('#folder-backup-selection-status');
  held.observer=new MutationObserver(()=>{if(selected.textContent.includes('可還原 2 份'))held.oldStatusAfterNew.push(target.textContent);});
  held.observer.observe(target,{childList:true,characterData:true,subtree:true});held.release();
 });
 await p.waitForFunction(()=>window.fixtureBackupHold.settled);
 await expect(selection()).toContainText('可還原 2 份');
 await expect(inv).toBeHidden();
 await expect(saveStatus()).toContainText('已在本機資料夾驗證備份 2 份',{timeout:20000});
 assert.equal(await p.evaluate(()=>{const held=window.fixtureBackupHold;held.observer.disconnect();return held.oldStatusAfterNew.some(s=>s.includes('備份 0 份'));}),false,'late old folder save cannot overwrite newly selected folder');
 await expect(selection()).toContainText('可還原 2 份');
 await expect(p.locator('#folder-backup-restore')).toBeEnabled();
 await expect(rows()).toHaveCount(0);
 await p.locator('#folder-backup-restore').click();
 await expect(inv).toBeVisible();
 await expect(inv).toContainText('備份時間');
 await expect(inv.getByRole('checkbox',{name:/synthetic-two/u})).not.toBeChecked();
 await inv.getByRole('checkbox',{name:/synthetic-one/u}).check();
 await inv.getByRole('button',{name:'確認還原已勾選資料'}).click();
 await expect(actionStatus()).toContainText('請先勾選要還原的資料，並確認已核對清單');
 await expect(selection()).toContainText('可還原 2 份');
 await expect(rows()).toHaveCount(0);
 await inv.getByRole('checkbox',{name:/已核對日期/u}).check();
 await inv.getByRole('button',{name:'確認還原已勾選資料'}).click();
 await expect(actionStatus()).toContainText('已還原 1 份');
 await expect(rows()).toHaveCount(1);
 await openUtility(p,'storage');await rows().first().click();
 await expect(p.locator('#history-reading')).toContainText('真空腔室保養方法');
 assert.deepEqual(outside,[]);assert.deepEqual(errors,[]);
 console.log(JSON.stringify({legacyHiddenFixture:true,packagedUI:true,picker:'synthetic OPFS handle',userOsChooser:false,fullSiteClear:false,automaticSaved:2,rememberedAfterRestart:true,selectiveRecovery:1,wrongFolderRestored:0,automaticResurrection:false,originalFileStored:false,originalBodyLinesStored:false,sourceBoundVisualRows:stat.sourcePaths.length,externalRequests:0}));
}finally{await ctx?.close();loop.closeAllConnections();loop.close();await rm(profile,{recursive:true,force:true});}

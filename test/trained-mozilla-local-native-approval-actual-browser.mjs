// Real current packed app, real local WASM worker, synthetic PDF original.
// Never writes a test-only action or replaces Worker/decoder replies.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {createServer} from 'node:http';
import {createReadStream,statSync} from 'node:fs';
import {readFile} from 'node:fs/promises';
import {once} from 'node:events';
import {chromium} from '@playwright/test';
import {PDFDocument,StandardFonts} from 'pdf-lib';
import {openUtility,setTestWorkflowState,readTestWorkflowState,clearTestLocalHistory,assertTestWorkflowState} from './open-advanced.mjs';
import {readVetted} from './read-vetted-browser.mjs';
import {readAutomaticMemory} from '../src/automatic-translation-memory.mjs';
import {readCorrections} from '../src/translation-memory.mjs';
import {readPortableBackup} from '../src/local-portable-backup.mjs';
import {createLocalNativeActionSnapshot,localNativeActionKey} from '../src/local-native-action-format.mjs';
const hash=x=>createHash('sha256').update(x).digest('hex'),hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x);
const source='Once the etch is complete, transfer the wafers back into the cassette.';
const oldTarget='蝕刻完成後，將這些晶圓移回晶圓盒。',newTarget='蝕刻完成後，將晶圓移回晶圓盒。';
const file=process.env.PAPERFLOW_TEST_HTML;
assert.ok(file,'Exact immutable R5+acceptance proof HTML path required');
const requestedSHA=process.env.PAPERFLOW_TEST_HTML_SHA;
assert.ok(hex(requestedSHA),'Exact candidate SHA required');
const H=createHash('sha256');for await(const chunk of createReadStream(file))H.update(chunk);const actualSHA=H.digest('hex');assert.equal(actualSHA,requestedSHA);
const fixture=async(title,marker)=>{
 const doc=await PDFDocument.create(),font=await doc.embedFont(StandardFonts.Helvetica),p=doc.addPage([800,255]);
 doc.setTitle(marker);p.drawText(title,{x:42,y:220,size:17,font});p.drawText('Preventive maintenance procedure',{x:42,y:185,size:14,font});p.drawText(source,{x:42,y:155,size:15,font});
 return Buffer.from(await doc.save());
};
const one=await fixture('AMAT P5000 PE-CVD SOP','native approved source context A'),two=await fixture('Lam 2300 Exelan Flex Oxide Etch Hot Plate PM','native approved source context B');
const editions=[hash(one),hash(two)],sourceSHA=hash(source);assert.notEqual(editions[0],editions[1]);
const server=createServer((q,r)=>{if(q.method!=='GET'||q.url!=='/')return r.writeHead(404).end();r.writeHead(200,{'content-type':'text/html;charset=utf-8','content-length':statSync(file).size,'cache-control':'no-store'});createReadStream(file).pipe(r);});
server.listen(0,'127.0.0.1');await once(server,'listening');const url='http://127.0.0.1:'+server.address().port+'/';
let browser,context,page,stage='boot',outbound=0,sequence=0;
const receipts=[],note=(kind,data)=>{const r={stage:kind,...data};receipts.push(r);console.log(JSON.stringify(r));};
const terminal=async p=>p.locator('#progress').evaluate(e=>{e.dispatchEvent(new Event('paperflow-association-terminal-observe'));return JSON.parse(e.dataset.associationBatchTerminal??'null');});
const readDigestState=async p=>{
 const raw=await p.evaluate(readVetted,null);assert.ok(raw&&Number.isSafeInteger(raw.revision));
 const automatic=readAutomaticMemory(raw.data.automatic||'{}'),corrections=raw.data.corrections?readCorrections(raw.data.corrections,{contextual:'trusted-local',retainInactiveSense:true}):[];
 const inventory=createLocalNativeActionSnapshot(automatic,corrections);
 return {raw,automatic,corrections,inventory,rows:inventory.rows.filter(r=>r.owner.sourceSHA===sourceSHA).map(r=>({edition:r.owner.edition,page:r.owner.page,role:r.owner.role,ownerKey:localNativeActionKey(r.owner),targetSHA:r.targetSHA??null,blocked:r.blocked===true}))};
};
async function waitDocument(p){
 const h=await p.waitForFunction(()=>{const t=document.querySelector('.doc-tab');if(!t)return null;if(t.dataset.stage==='error')return 'error';return t.dataset.stage==='ready'&&document.querySelector('#stop')?.disabled?'ready':null;},null,{timeout:0,polling:250});
 assert.equal(await h.jsonValue(),'ready');
}
async function load(p,{reload=false}={}){
 await context.setOffline(false);try{if(reload)await p.reload({waitUntil:'load'});else await p.goto(url,{waitUntil:'load'});}finally{await context.setOffline(true);}
 assert.equal(await p.evaluate(()=>navigator.onLine),false);
 const candidate=await p.locator('meta[name=paperflow-engine-candidate]').getAttribute('content');assert.equal(candidate,'trained-mozilla-native-approved-derived');
 await p.waitForFunction(()=>!document.querySelector('#file')?.disabled,null,{timeout:0});
}
async function upload(p,bytes,name,expected){
 const count=await p.locator('.remove').count();if(count){assert.equal(count,1);await p.locator('.remove').click();await p.locator('.doc-tab').waitFor({state:'detached',timeout:0});}
 await assertTestWorkflowState(p,'repeat-enabled',true);if(count)await clearTestLocalHistory(p);
 await p.locator('#file').setInputFiles({name,mimeType:'application/pdf',buffer:bytes});
 await waitDocument(p);
 const card=p.locator('#results pre[data-side="source"]').filter({hasText:source});
 assert.equal(await card.count(),1,'one exact original native body source occurrence');
 const lines=(await card.textContent()).split('\n'),ids=lines.flatMap((s,i)=>s===source?[i]:[]);assert.equal(ids.length,1);
 const text=await card.locator('..').locator('pre[data-side="translation"]').textContent();
 if(expected)assert.ok(text.includes(expected),'actual logical approved reading missing');
 return {ordinal:ids[0],targetContains:expected?text.includes(expected):null};
}
async function probe(p,edition,ordinal){
 const nonce='probe-'+(++sequence);await p.locator('#progress').evaluate((e,detail)=>e.dispatchEvent(new CustomEvent('paperflow-native-approval-observe',{detail})),{nonce,page:1,ordinal});
 const state=await p.waitForFunction(n=>{const r=JSON.parse(document.getElementById('progress')?.dataset.nativeApprovalObservation??'null');return r?.nonce===n&&r.state!=='running'?r:null;},nonce,{timeout:0,polling:100});
 const proof=await state.jsonValue();assert.equal(proof.edition,edition);assert.equal(proof.ordinal,ordinal);assert.equal(proof.sourceSHA,sourceSHA);assert.ok(hex(proof.ownerKey));return proof;
}
function assertLocal(proof,state,expected){
 assert.equal(proof.state,'complete');const w=proof.worker;assert.equal(w.kind,'local-approved-native');assert.equal(w.transport,'worker','actual packed worker must execute, no raw substitute');
 assert.equal(w.ownerKey,proof.ownerKey);assert.equal(w.sourceSHA,sourceSHA);assert.equal(w.targetSHA,hash(expected));assert.equal(w.revision,state.inventory.revision);assert.equal(w.allowedMeaningCount,1);
 assert.ok(Number.isSafeInteger(w.nativeSteps)&&w.nativeSteps>0);assert.ok(w.sourceTokens>0&&w.targetTokens>0&&hex(w.sourceTokenSHA)&&hex(w.targetTokenSHA));
 const record=state.rows.find(r=>r.ownerKey===proof.ownerKey);assert.ok(record&&record.targetSHA===hash(expected)&&!record.blocked);
}
async function waitLearn(p,edition){
 // Wait for the real terminal learner rather than imposing a per-page time.
 // If it terminally reports no native relation, fail rather than wait blindly.
 for(;;){
  const state=await readDigestState(p),row=state.rows.find(r=>r.edition===edition&&!r.blocked&&r.targetSHA===hash(oldTarget));
  if(row)return state;
  const t=await terminal(p);
  if(t?.edition===edition){const final=await readDigestState(p);if(final.rows.some(r=>r.edition===edition&&!r.blocked&&r.targetSHA===hash(oldTarget)))return final;throw Error('Terminal current learner did not publish native approval: '+JSON.stringify({state:t.state,edition,rows:final.rows}));}
  await new Promise(r=>setTimeout(r,200));
 }
}
async function isolatedProfile(){
 context=await browser.newContext({acceptDownloads:true,serviceWorkers:'block'});
 await context.route(/^https?:/u,r=>r.request().url()===url&&r.request().isNavigationRequest()?r.continue():(outbound++,r.abort()));
 await context.addInitScript(()=>{Object.defineProperty(navigator,'onLine',{get:()=>false,configurable:true});Object.defineProperty(globalThis,'__observeLocalModelRequests',{value:true,configurable:false});});
 page=await context.newPage();await load(page);
}
try{
 stage='launch';browser=await chromium.launch({executablePath:process.env.CHROME_PATH});await isolatedProfile();
 stage='before-approval';await assertTestWorkflowState(page,'memory-enabled',true);const beforeStore=await readDigestState(page);assert.ok(!beforeStore.rows.some(r=>r.edition===editions[0]));note(stage,{actualSHA,edition:editions[0],durableRevision:beforeStore.raw.revision,sourceNotPreviouslyApproved:true});
 // The actual first normal upload must produce its own independent durable
 // association; no disabled-memory mode or duplicate upload is needed.
 stage='automatic-approved';let a=await upload(page,one,'context-a.pdf',oldTarget);const auto=await waitLearn(page,editions[0]),actualOld=await probe(page,editions[0],a.ordinal);assertLocal(actualOld,auto,oldTarget);note(stage,{durableRevision:auto.raw.revision,proof:actualOld});
 stage='unrelated-context-approved';const b=await upload(page,two,'context-b.pdf',oldTarget),other=await waitLearn(page,editions[1]),actualOther=await probe(page,editions[1],b.ordinal);assertLocal(actualOther,other,oldTarget);note(stage,{durableRevision:other.raw.revision,proof:actualOther});
 stage='explicit-current-correction';a=await upload(page,one,'context-a.pdf',oldTarget);
 const pre=page.locator('#results pre[data-side="source"]').filter({hasText:source}),details=pre.locator('..').locator('details.memory-review');
 await details.locator(':scope > summary').click();await details.locator('select').selectOption(String(a.ordinal));await details.locator('textarea').fill(newTarget);
 await details.getByRole('button',{name:'記住已校對譯文',exact:true}).click();await details.locator('[role=status]').filter({hasText:'已記住'}).waitFor({timeout:0});
 const corrected=await readDigestState(page);assert.ok(corrected.raw.revision>other.raw.revision);
 assert.ok(corrected.corrections.some(r=>r.source===source&&r.translation===newTarget&&r.nativeActions?.some(o=>o.edition===editions[0]&&o.ordinals[0]===a.ordinal)));
 const actualNew=await probe(page,editions[0],a.ordinal);assertLocal(actualNew,corrected,newTarget);assert.equal(actualNew.ownerKey,actualOld.ownerKey,'same original physical source survives reopening');assert.notEqual(actualNew.worker.revision,actualOld.worker.revision);assert.notEqual(actualNew.worker.targetTokenSHA,actualOld.worker.targetTokenSHA);note(stage,{durableRevision:corrected.raw.revision,proof:actualNew});
 stage='unrelated-context-unchanged';const again=await upload(page,two,'context-b.pdf',oldTarget),otherAfter=await probe(page,editions[1],again.ordinal),afterStore=await readDigestState(page);assertLocal(otherAfter,afterStore,oldTarget);assert.equal(otherAfter.ownerKey,actualOther.ownerKey);assert.equal(afterStore.rows.find(r=>r.ownerKey===actualNew.ownerKey)?.targetSHA,hash(newTarget));assert.equal(otherAfter.worker.targetTokenSHA,actualOther.worker.targetTokenSHA);note(stage,{durableRevision:afterStore.raw.revision,proof:otherAfter});
 stage='reopen-current';await load(page,{reload:true});a=await upload(page,one,'context-a.pdf',newTarget);const reopened=await readDigestState(page),afterReopen=await probe(page,editions[0],a.ordinal);note('reopen-current-readback',{durableRevision:reopened.raw.revision,proof:afterReopen,rows:reopened.rows});assertLocal(afterReopen,reopened,newTarget);assert.equal(afterReopen.ownerKey,actualNew.ownerKey);assert.equal(afterReopen.worker.targetTokenSHA,actualNew.worker.targetTokenSHA);note(stage,{durableRevision:reopened.raw.revision,proof:afterReopen});
 stage='portable-backup';await openUtility(page,'storage');const download=page.waitForEvent('download',{timeout:0});await page.locator('#portable-backup-export').click();const backupRaw=await readFile(await(await download).path(),'utf8'),backup=await readPortableBackup(backupRaw);
 const backupAuto=readAutomaticMemory(backup.memory.data.automatic),backupCorrections=readCorrections(backup.memory.data.corrections,{contextual:'trusted-local',retainInactiveSense:true});
 assert.ok(backupAuto.some(r=>r.nativeActions?.some(o=>o.edition===editions[0]))&&backupAuto.some(r=>r.nativeActions?.some(o=>o.edition===editions[1])));
 assert.ok(backupCorrections.some(r=>r.translation===newTarget&&r.nativeActions?.some(o=>o.edition===editions[0])));note(stage,{backupSHA:hash(backupRaw),bytes:Buffer.byteLength(backupRaw),bothOriginalContexts:true,currentCorrection:true});
 stage='revoke-local';await page.locator('input[name="storage-category"][value="memory"]').check();page.once('dialog',d=>d.accept());await page.locator('#storage-clear-selected').click();
 await page.waitForFunction(()=>document.getElementById('memory-status')?.textContent.includes('已移至本機回收區'),null,{timeout:0});
 if(await page.locator('#utility-close').isVisible())await page.locator('#utility-close').click();
 const revoked=await readDigestState(page);assert.ok(!revoked.rows.some(r=>r.edition===editions[0]&&!r.blocked));
 const afterRevoke=await probe(page,editions[0],a.ordinal);assert.notEqual(afterRevoke.worker?.kind,'local-approved-native');assert.ok(['complete','held'].includes(afterRevoke.state));note(stage,{durableRevision:revoked.raw.revision,proof:afterRevoke});
 stage='cross-computer-native-approval-backup';await context.close();await isolatedProfile();
 await page.locator('#relation-open').click();await page.locator('#relation-add').click();await page.locator('#relation-edit-source').fill('Independent Local Fixture');await page.locator('#relation-edit-target').fill('獨立測試詞');await page.locator('#relation-detail form button[type=submit]').click();await page.locator('#relation-edit-source').waitFor({state:'detached'});
 await openUtility(page,'storage');const acceptImport=d=>d.accept();page.on('dialog',acceptImport);await page.locator('#portable-backup-import').setInputFiles({name:'synthetic-approval.json',mimeType:'application/json',buffer:Buffer.from(backupRaw)});
 await page.waitForFunction(()=>document.getElementById('portable-backup-status')?.dataset.importOutcome==='merged',null,{timeout:90000});page.off('dialog',acceptImport);await page.locator('#utility-close').click();
 const imported=await readDigestState(page);assert.ok(imported.raw.data.glossary.includes('獨立測試詞'));assert.ok(imported.corrections.some(r=>r.translation===newTarget&&r.pendingNativeActions?.some(o=>o.edition===editions[0])));assert.ok(imported.automatic.some(r=>r.pendingNativeActions?.some(o=>o.edition===editions[1])));assert.ok(!imported.rows.some(r=>r.edition===editions[0]&&!r.blocked),'imported source exact native actions remain dormant until original owner revalidated');
 const importedA=await upload(page,one,'context-a.pdf',newTarget),importedProof=await probe(page,editions[0],importedA.ordinal),currentImport=await readDigestState(page);assertLocal(importedProof,currentImport,newTarget);assert.equal(importedProof.ownerKey,actualNew.ownerKey);assert.equal(importedProof.worker.targetTokenSHA,actualNew.worker.targetTokenSHA);note('cross-computer-native-correction-current',{proof:importedProof});const importedB=await upload(page,two,'context-b.pdf',oldTarget),importedAuto=await probe(page,editions[1],importedB.ordinal),autoImported=await readDigestState(page);assertLocal(importedAuto,autoImported,oldTarget);assert.equal(importedAuto.ownerKey,actualOther.ownerKey);assert.ok(autoImported.raw.data.glossary.includes('獨立測試詞'));note(stage,{targetSHA:importedProof.worker.targetSHA,automaticTargetSHA:importedAuto.worker.targetSHA,localExistingTermRetained:true,verifiedOwnerReopened:true,bothNativeContextsReopened:true});
 assert.equal(outbound,0);note('actual-native-approval-acceptance-complete',{actualSHA,outbound,allStages:receipts.length});
}catch(e){console.error(JSON.stringify({stage,actualSHA,outbound,actual:e?.name??'Error',message:e?.message?.slice(0,180)}));throw e;}
finally{await context?.close();await browser?.close();server.closeAllConnections();server.close();}

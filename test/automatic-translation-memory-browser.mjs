import {installFixtureTranslationReply} from './fixture-translation-worker-protocol.mjs';
import {setTestWorkflowProfile,setTestWorkflowState,readTestWorkflowState,clearTestLocalHistory,setFixtureGlossary} from './open-advanced.mjs';
import {localNativeActionIdentity,localNativeActionKey} from '../src/local-native-action-format.mjs';
import {assertApprovedNativeOccurrenceReuse} from './approved-native-occurrence-reuse-proof.mjs';
import {namedCorrectionHeading} from '../src/translation-memory.mjs';
import {expectedFixtureContextualKey} from './expected-fixture-contextual-key.mjs';
import {contextualSeedCount,verifyContextualBackfillBoot} from './contextual-backfill-browser-proof.mjs';
import {readVetted,replaceVettedAutomaticForCapacityTest} from './read-vetted-browser.mjs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {createReadStream,statSync} from 'node:fs';
import {createServer} from 'node:http';
import {chromium,webkit,devices} from '@playwright/test';
import {PDFDocument,StandardFonts} from 'pdf-lib';
const profile=process.argv[2]??'desktop',ios=profile==='ios-webkit',android=profile==='android-chromium';
const file=process.env.PAPERFLOW_TEST_HTML??'dist/維修手冊_離線翻譯.html';
const bytes=statSync(file).size;
const source='Once the etch is complete, transfer the wafers back into the cassette.';
const target='蝕刻完成後，將這些晶圓移回晶圓盒。';
const key='automatic', slowInit=ios&&process.argv.includes('--slow-vetted-open'), firstOnly=process.argv.includes('--first-and-reopen-only'),externalWriterNegative=process.argv.includes('--external-writer-negative');
if(externalWriterNegative&&!firstOnly)throw Error('external writer control is only the isolated first-and-reopen fixture');
const automaticRows=async page=>JSON.parse(await page.evaluate(readVetted,key)||'{}').rows??[];
const countRows=async (page,n)=>{const end=Date.now()+10000;let seen=null;while(Date.now()<end){seen=(await automaticRows(page)).length;if(seen===n)return;await new Promise(r=>setTimeout(r,150));}throw Error('Expected '+n+' durable verified rows; observed '+seen+'. Storage status: '+await page.locator('#memory-status').textContent());};
// Independent read-only snapshots of the exact application's real IndexedDB
// stores. Only digests, counts and closed states cross the browser boundary.
const sha=x=>createHash('sha256').update(x).digest('hex');
async function readAssociationStorage(edition){
 const hash=async value=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value))),v=>v.toString(16).padStart(2,'0')).join('');
 const dbs=await indexedDB.databases();
 const read=async(name,store,key)=>{
  if(!dbs.some(x=>x.name===name))return null;
  const db=await new Promise((resolve,reject)=>{const p=indexedDB.open(name);p.onupgradeneeded=()=>{p.transaction.abort();reject(Error('unexpected DB creation'));};p.onerror=()=>reject(Error('DB read refused'));p.onsuccess=()=>resolve(p.result);});
  try{return await new Promise((resolve,reject)=>{const tx=db.transaction(store,'readonly'),os=tx.objectStore(store),p=key===undefined?os.getAll():os.get(key);tx.oncomplete=()=>resolve(p.result);tx.onerror=tx.onabort=()=>reject(Error('DB transaction refused'));});}finally{db.close();}
 };
 const memory=await read('paperflow-vetted-memory-v1','memory','vetted');
 const records=(await read('paperflow-document-history-v1','docs')??[]).filter(r=>r.state==='saved'&&r.fileDigest===edition);
 const rows=JSON.parse(memory?.data?.automatic||'{"version":1,"rows":[]}').rows;
 const receipts=[];
 for(const r of records)for(const p of r.associationEvidence??[])for(const v of p.rows??[]){
  receipts.push({edition:p.edition,page:p.page,pageSHA:p.pageSHA,ordinal:v.ordinal,sourceSHA:v.sourceSHA,targetSHA:v.targetSHA,state:v.state,storedTargetSHA:await hash(r.body[p.page-1].result[v.ordinal]),automaticStore:p.automaticStore,paintAuthority:p.paintAuthority});
 }
 return {revision:memory?.revision??null,records:records.length,receipts,rows:await Promise.all(rows.map(async r=>({key:r.key,targetSHA:r.blocked===true?null:await hash(r.translation)})))};
}
const terminal=page=>page.locator('#progress').evaluate(e=>{e.dispatchEvent(new Event('paperflow-association-terminal-observe'));return JSON.parse(e.dataset.associationBatchTerminal??'null');});
async function waitTerminal(page,edition){
 await page.waitForFunction(edition=>{const e=document.getElementById('progress');if(!e?.dataset.associationBatchTerminal)return false;e.dispatchEvent(new Event('paperflow-association-terminal-observe'));return JSON.parse(e.dataset.associationBatchTerminal??'null')?.edition===edition;},edition,{timeout:12000,polling:250});
 return terminal(page);
}
async function make(title,marker,{phrase=source,later=null}={}){
 const pdf=await PDFDocument.create(),font=await pdf.embedFont(StandardFonts.Helvetica),p=pdf.addPage([800,255]);
 pdf.setTitle(marker);
 p.drawText(title,{x:42,y:220,size:17,font});
 p.drawText(phrase,{x:42,y:155,size:15,font});
 if(later){
  for(let i=2;i<=4;i++){
   const page=pdf.addPage([800,255]);
   page.drawText(i===4?later:'Page '+i+' reference information',{x:42,y:220,size:17,font});
   if(i===4)page.drawText(phrase,{x:42,y:155,size:15,font});
  }
 }
 return Buffer.from(await pdf.save());
}
const [one,two,foreign]=await Promise.all([
 make('AMAT P5000 PE-CVD SOP','first, uniquely hashed PDF'),
 make('AMAT P5000 PE-CVD operating procedures','second, unrelated PDF bytes'),
 make('AMAT P5000 Chamber A TEOS SOP','third, different equipment context'),
]);
assert.equal(one.equals(two),false);
const server=createServer((q,r)=>{
 if(q.method!=='GET'||q.url!=='/')return r.writeHead(404).end();
 r.writeHead(200,{'Content-Type':'text/html;charset=utf-8','Content-Length':bytes,'Cache-Control':'no-store'});createReadStream(file).pipe(r);
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const link='http://127.0.0.1:'+server.address().port+'/';
let browser;
try{
 browser=await (ios?webkit:chromium).launch(ios?{}:{executablePath:process.env.CHROME_PATH});
 const c=await browser.newContext({...ios?devices['iPhone 13']:android?devices['Pixel 7']:{},serviceWorkers:'block'});
 const outside=[];
 await c.route(/^https?:/u,r=>{if(r.request().isNavigationRequest()&&r.request().url()===link)return r.continue();const url=new URL(r.request().url());outside.push({method:r.request().method(),origin:url.origin,path:url.pathname});return r.abort();});
 await installFixtureTranslationReply(c);
 await c.addInitScript(slowInit=>{
  // This is the local-memory scenario. With the user's default public
  // lookup now on, aborting HTTP while claiming navigator.onLine=true
  // intentionally queues lawful public catalogue/excerpt requests. Signal
  // the actual offline condition independently, allow only the local test
  // page transport, and still assert zero *attempted* external requests.
  Object.defineProperty(navigator,'onLine',{get:()=>false,configurable:true});
  // Exercise the transient first open in independently loaded tabs, including
  // the reopen that must reuse the already-written row.
  if(slowInit){
   const nativeOpen=IDBFactory.prototype.open;let delayed=false;
   IDBFactory.prototype.open=function(name,...args){
    const q=nativeOpen.call(this,name,...args);
    if(name==='paperflow-vetted-memory-v1'&&!delayed){
     delayed=true;
     window.syntheticFirstVettedOpenDelay=true;
     Object.defineProperty(q,'onsuccess',{set(fn){
      q.addEventListener('success',()=>setTimeout(()=>fn.call(q),2900),{once:true});
     }});
    }
    return q;
   };
  }
  const Native=Worker;
  window.syntheticVerifiedPhraseProviderCalls=0;
  window.Worker=function(url,options){
   if(!options?.name?.startsWith('offline-translation'))return new Native(url,options);
   return {onmessage:null,onerror:null,terminate(){},postMessage(m){
    const reply=globalThis.fixtureTranslationReply(m,text=>{if(typeof text==='string'&&text.includes('Once the etch is complete, transfer the wafers back into the cassette.'))window.syntheticVerifiedPhraseProviderCalls++;return text==='Safety check'?'安全檢查':text==='Prepare the sample for inspection.'?'準備大學進行檢查。':text;});
    if(!reply.handled)throw Error('unexpected synthetic translation worker message');
    queueMicrotask(()=>this.onmessage?.({data:{type:'result',id:m.id,value:reply.value}}));
   }};
  };
  window.Worker.prototype=Object.create(Native.prototype);
 },slowInit);
 let page=await c.newPage();
 let documentLoads=0;
 c.on('request',r=>{if(r.isNavigationRequest()&&r.url()===link)documentLoads++;});
 // The self-contained test HTML must be served over the loopback origin for
 // IndexedDB. Only while loading that one page, let the context reach local
 // transport; the init-script offline signal and external deny-route remain
 // in force even during navigation. All document/learn/reuse operations run
 // in Playwright's actual disconnected context.
 const loadLoopback=async(p,{reload=false}={})=>{
  await c.setOffline(false);
  try{if(reload)await p.reload({timeout:90000});else await p.goto(link,{timeout:90000});}
  finally{await c.setOffline(true);}
  assert.equal(await p.evaluate(()=>navigator.onLine),false);
 };
 await loadLoopback(page);
 async function translate(data, expected=target){
  const removed=await page.locator('.remove').count();
  if(removed){
   assert.equal(removed,1,'every test starts with only the preceding fixture');
   await page.locator('.remove').click();
   await page.locator('.doc-tab').waitFor({state:'detached'});
  }
  assert.equal(await readTestWorkflowState(page,'memory-enabled'),true);
  assert.equal(await page.evaluate(()=>navigator.onLine),false,'local memory is tested under disconnected device state');
  assert.equal(await readTestWorkflowState(page,'public-auto'),true,'default automatic public lookup remains enabled even when disconnected');
  assert.equal(await readTestWorkflowState(page,'repeat-enabled'),true);assert.equal(await readTestWorkflowState(page,'history-enabled'),true);if(removed)await clearTestLocalHistory(page);
  await page.locator('#file').setInputFiles({name:'fixture.pdf',mimeType:'application/pdf',buffer:data});
  await page.locator('.doc-tab[data-stage=ready]').waitFor({timeout:35000});
  await page.waitForFunction(zh=>document.querySelector('#results pre[data-side=translation]')?.textContent.includes(zh),expected,{timeout:15000});
 }
 const firstEdition=sha(one),secondEdition=sha(two),sourceSHA=sha(source),targetSHA=sha(target);
 const boot=await verifyContextualBackfillBoot(page,{fresh:true});
 const before=await page.evaluate(readAssociationStorage,firstEdition);
 assert.ok(before.rows.length===contextualSeedCount&&before.records===0&&before.receipts.length===0,'fresh browser must contain only the exact preverified base, no fresh history or learned row');
 await translate(one);
 if(slowInit)assert.equal(await page.evaluate(()=>window.syntheticFirstVettedOpenDelay),true,'Expected to exercise a transient startup IndexedDB timeout');
 await countRows(page,contextualSeedCount+1)
  .catch(cause=>{throw Error('the first finished PDF never wrote a verified reusable sentence',{cause});});
 const initial=await page.evaluate(readVetted,key);
 const original=JSON.parse(initial);const newRows=original.rows.filter(r=>!before.rows.some(v=>v.key===r.key));assert.equal(newRows.length,1);assert.equal(newRows[0].translation,target);
 const firstTerminal=await waitTerminal(page,firstEdition);
 const after=await page.evaluate(readAssociationStorage,firstEdition);
 const actual=after.receipts.filter(r=>r.sourceSHA===sourceSHA&&r.targetSHA===targetSHA);
 const expectedKey=sha(JSON.stringify(['verified-automatic-phrase-v1','fab:amat-p5000-pecvd',source.trim().replace(/\s+/gu,' ')]));
 assert.ok(firstTerminal.historySaved===true&&firstTerminal.state==='readback-confirmed'&&firstTerminal.batch?.newPairs===1&&firstTerminal.batch?.durableReadback===true,'fresh ordinary completion must attest actual one-pair durable commit '+JSON.stringify({historySaved:firstTerminal.historySaved,state:firstTerminal.state,newPairs:firstTerminal.batch?.newPairs??null,durableReadback:firstTerminal.batch?.durableReadback??null,incremental:firstTerminal.batch?.incrementalNewPairs??null,completion:firstTerminal.batch?.completionNewPairs??null}));
 if(!slowInit)assert.equal(firstTerminal.batch.incrementalNewPairs,1,'ordinary early CAS must be attested as one actual new generic pair');
 assert.ok(after.records===1&&actual.length===1&&actual[0].edition===firstEdition&&actual[0].page===1&&actual[0].ordinal===1&&/^[a-f0-9]{64}$/u.test(actual[0].pageSHA)&&actual[0].storedTargetSHA===targetSHA&&actual[0].state==='verified-current-relation'&&actual[0].automaticStore===false&&actual[0].paintAuthority===false,'actual fresh source-bound history receipt missing or changed');
 assert.ok(Number.isSafeInteger(after.revision)&&after.revision>=2&&(before.revision===null||after.revision>before.revision)&&after.rows.length===contextualSeedCount+1&&after.rows.some(r=>r.key===expectedKey&&r.targetSHA===targetSHA)&&before.rows.every(r=>after.rows.some(v=>v.key===r.key&&v.targetSHA===r.targetSHA)),'independent IDB CAS readback not attributable to this pair');
 assert.equal(await page.evaluate(()=>window.syntheticVerifiedPhraseProviderCalls),0,'verified source/target must not invoke provider');
 assert.match(await page.locator('#memory-count').textContent(),new RegExp((contextualSeedCount+1)+' 筆自動驗過的句子','u'));
 assert.match(await page.locator('#history-status').textContent(),/已自動保存譯文/u);
 // A genuine glossary delta (not a mutable scope selector) revokes the
 // current association receipt; restoring its old value cannot revive it.
 const oldGlossary=await page.locator('#terms').inputValue();assert.equal(await page.locator('#profile').count(),0);
 await setFixtureGlossary(page,'fixture scoped delta = 本機測試詞');
 assert.equal(await terminal(page),null,'changed glossary must revoke terminal');
 await page.waitForFunction(()=>document.getElementById('terms')?.value.includes('fixture scoped delta'));
 const waitGlossarySaved=async value=>{const deadline=Date.now()+10000;while(Date.now()<deadline){const raw=await page.evaluate(readVetted,'glossary');if(raw&&JSON.parse(raw).terms===value)return;await new Promise(r=>setTimeout(r,100));}throw Error('glossary change did not finish its ordinary save');};
 await waitGlossarySaved(await page.locator('#terms').inputValue());
 await page.locator('#terms').evaluate((el,value)=>{el.value=value;el.dispatchEvent(new Event('change',{bubbles:true}));},oldGlossary);await waitGlossarySaved(oldGlossary);
 assert.equal(await terminal(page),null,'restored glossary must not resurrect revoked terminal');
 assert.equal(await page.evaluate(readVetted,key),initial,'glossary edits must not alter verified automatic memory');
 // The real app must not add automatic authority for model-only or ambiguous
 // readings, even after the document finishes and durable storage is enabled.
 if(!firstOnly){
  await translate(await make('AMAT P5000 PE-CVD SOP','ambiguous UI operation',{phrase:'Press the Home button.'}),'AMAT');
  assert.equal(await page.evaluate(readVetted,key),initial,'ambiguous source must not promote');
  await translate(await make('AMAT P5000 PE-CVD SOP','wrong model-only sense',{phrase:'Prepare the sample for inspection.'}),'AMAT');
  assert.equal(await page.evaluate(readVetted,key),initial,'model-only or unrelated meaning must not promote');
  assert.doesNotMatch(await page.locator('#results').innerText(),/準備大學/u);
 }

 assert.equal(initial.includes(source),false,'raw source sentence must not be stored');
 assert.equal(initial.includes('fixture.pdf'),false);
 const beforeCold=await page.evaluate(readAssociationStorage,firstEdition);await page.close();page=await c.newPage();
 await loadLoopback(page);
 const coldBoot=await verifyContextualBackfillBoot(page,{fresh:false,extraRows:1});assert.equal(coldBoot.revision,beforeCold.revision);
 await translate(two);
 if(slowInit)assert.equal(await page.evaluate(()=>window.syntheticFirstVettedOpenDelay),true,'Expected to exercise a transient IndexedDB timeout after reopening');
 await page.waitForFunction(()=>document.querySelector('#progress').dataset.autoMemoryHits==='1',null,{timeout:10000}).catch(async cause=>{
  const hits=await page.locator('#progress').getAttribute('data-auto-memory-hits');
  throw Error(JSON.stringify({phase:'automatic memory after browser-tab reopen',expectedHits:1,actualHits:hits,durableRows:(await automaticRows(page)).length,memoryStatus:await page.locator('#memory-status').textContent()}),{cause});
 });
 const secondTerminal=await waitTerminal(page,secondEdition),reopened=await page.evaluate(readAssociationStorage,secondEdition),secondRaw=await page.evaluate(readVetted,key);
 // Reusing an existing approved meaning may add only the independently
 // re-proved exact native owner metadata to THE SAME canonical row.
 const secondRows=JSON.parse(secondRaw).rows,priorRows=JSON.parse(initial).rows,deltaNative=[];
 assert.deepEqual(secondRows.map(({key,translation,blocked})=>({key,translation,blocked})),priorRows.map(({key,translation,blocked})=>({key,translation,blocked})),'repeat sentence must not add/change any semantic row');
 for(const [i,row] of secondRows.entries()){
  const old=priorRows[i],prior=old.nativeActions??[],next=row.nativeActions??[];
  assert.deepEqual(row.pendingNativeActions??[],old.pendingNativeActions??[]);
  assert.ok(next.every(localNativeActionIdentity));assert.equal(new Set(next.map(localNativeActionKey)).size,next.length);
  assert.ok(prior.every(a=>next.some(b=>localNativeActionKey(a)===localNativeActionKey(b))));
  for(const action of next.filter(a=>!prior.some(b=>localNativeActionKey(a)===localNativeActionKey(b))))deltaNative.push({key:row.key,action});
 }
 assert.ok(deltaNative.every(({key,action})=>key===expectedKey&&action.edition===secondEdition&&action.sourceSHA===sourceSHA&&action.page===1&&action.role==='body'&&action.profile==='fab'&&JSON.stringify(action.ordinals)==='[1]'),'only exact new same-source occurrence native metadata allowed: '+JSON.stringify(deltaNative.map(({key,action})=>({key,edition:action.edition,page:action.page,ordinals:action.ordinals,sourceSHA:action.sourceSHA}))));
 assert.ok(deltaNative.length<=1,'exact native owner must not duplicate');
 assert.ok(secondTerminal.historySaved===true&&!(secondTerminal.batch?.newPairs>0)&&reopened.records===1&&reopened.rows.length===contextualSeedCount+1&&reopened.rows.some(r=>r.key===expectedKey&&r.targetSHA===targetSHA)&&before.rows.every(r=>reopened.rows.some(v=>v.key===r.key&&v.targetSHA===r.targetSHA)),'distinct PDF reuse must not become a new semantic admission');
 assert.ok(reopened.receipts.some(r=>r.sourceSHA===sourceSHA&&r.targetSHA===targetSHA&&r.storedTargetSHA===targetSHA&&r.edition===secondEdition&&r.state!=='verified-current-relation'),'second exact edition must not impersonate fresh relation');
 console.log(JSON.stringify({stage:'actual-current-association',freshHistory:actual.length,historicalSeedRows:boot.verified,newDurableRows:after.rows.length-before.rows.length,providerCalls:0,staleTerminalRevoked:true,distinctEditionReuse:true,automaticPromotion:false}));
 if(firstOnly){
  if(externalWriterNegative){
   // An independent real same-origin browser tab installs the exact known
   // target before this stale ordinary page can claim its own fresh CAS.
   const foreignScope=namedCorrectionHeading('AMAT P5000 Chamber A TEOS SOP');assert.ok(foreignScope&&foreignScope!=='fab:amat-p5000-pecvd');
   const otherKey=sha(JSON.stringify(['verified-automatic-phrase-v1',foreignScope,source.trim().replace(/\s+/gu,' ')])),foreignEdition=sha(foreign);
   const baseRows=JSON.parse(secondRaw).rows;assert.ok(!baseRows.some(r=>r.key===otherKey));
   const other=await c.newPage();try{
    await loadLoopback(other);
    assert.equal(await other.evaluate(readVetted,key),secondRaw);
    await other.evaluate(replaceVettedAutomaticForCapacityTest,JSON.stringify({version:1,rows:[...baseRows,{key:otherKey,translation:target}]}));
    const written=await other.evaluate(readAssociationStorage,foreignEdition);
    assert.equal(written.rows.length,contextualSeedCount+2);assert.ok(written.rows.some(r=>r.key===otherKey&&r.targetSHA===targetSHA));
   }finally{await other.close();}
   await translate(foreign);const externalTerminal=await waitTerminal(page,foreignEdition),afterExternal=await page.evaluate(readAssociationStorage,foreignEdition);
   assert.ok(externalTerminal.historySaved===true&&!(externalTerminal.batch?.newPairs>0),'an independent exact durable row cannot attest this job as its writer');
   assert.equal(afterExternal.rows.length,contextualSeedCount+2);assert.ok(afterExternal.rows.some(r=>r.key===otherKey&&r.targetSHA===targetSHA));
   console.log(JSON.stringify({stage:'actual-other-tab-association',ownFreshCredit:false,exactExternalTarget:true,duplicateRows:false}));
  }
  assert.equal(outside.length,0);console.log('First durable write and distinct-PDF reuse after close/reopen passed: '+profile);
 }
 if(!firstOnly){
 await translate(foreign);
 assert.equal(await page.locator('#progress').getAttribute('data-auto-memory-hits'),'0');
 await countRows(page,contextualSeedCount+2);
 const isolated=await page.evaluate(readVetted,key),isolatedRows=JSON.parse(isolated).rows;
 // The enforced PDF goes beyond the old three-page equipment scope scan.
 // Mixed equipment must not claim either generic module. Independently
 // verified complete sentences may retain their *distinct* exact context.
 const mixedTitle='AMAT P5000 PE-CVD SOP',laterTitle='P5000 Chamber A TEOS SOP',mixedPages=[[mixedTitle,source],['Page 2 reference information'],['Page 3 reference information'],[laterTitle,source]],mixed=await make(mixedTitle,'late alternate module invalidates reuse',{later:laterTitle});
 await translate(mixed);
 assert.equal(await page.locator('#progress').getAttribute('data-auto-memory-hits'),'0','mixed manual must not reuse the cover module sentence');
 await countRows(page,contextualSeedCount+4);
 const mixedTerminal=await waitTerminal(page,sha(mixed)),mixedStorage=await page.evaluate(readAssociationStorage,sha(mixed));
 const glossary=await page.locator('#terms').inputValue(),contexts=[1,4].map(n=>expectedFixtureContextualKey(mixedPages,n,1,null,glossary)),delta=mixedStorage.rows.filter(r=>!isolatedRows.some(x=>x.key===r.key));
 assert.equal(new Set(contexts).size,2);assert.equal(delta.length,2);
 assert.ok(contexts.every(k=>delta.some(r=>r.key===k&&r.targetSHA===targetSHA)),'only exact independent page-local context keys may be newly durable');
 assert.ok(isolatedRows.every(r=>mixedStorage.rows.some(x=>x.key===r.key&&x.targetSHA===(r.blocked===true?null:sha(r.translation)))),'no prior generic or contextual row replaced');
 const mixedRelations=mixedStorage.receipts.filter(r=>r.sourceSHA===sourceSHA&&r.targetSHA===targetSHA&&r.storedTargetSHA===targetSHA);
 assert.ok(mixedTerminal.historySaved&&mixedStorage.records===1&&mixedRelations.length===2&&[1,4].every(n=>mixedRelations.some(r=>r.page===n&&r.ordinal===1&&r.state==='verified-current-relation')),'both independently verified actual source/target occurrences must be recorded');
 assert.ok(!(mixedTerminal.batch?.newPairs>0),'mixed document cannot claim new generic pair authority');
 console.log(JSON.stringify({stage:'actual-mixed-contextual-no-generic-promotion',exactContextualRows:delta.length,currentSourceRelations:mixedRelations.length,genericFreshCredit:false}));

 const phrase='Inspection procedure for the lid:', zh='上蓋的檢查步驟：';
 for(const [index,{title,scope,headingTarget}] of [
  {title:'TFT-LCD G5 TEL RIE-PC CHAMBER',scope:'fab:tel-g5-rie-pc',headingTarget:'TFT-LCD G5 TEL RIE-PC 腔室'},
  {title:'KLA Tencor P15 Step Profilometer',scope:'litho:kla-tencor-p15',headingTarget:'KLA Tencor P15 階差輪廓儀'},
 ].entries()){
  const fresh=await make(title,'new family '+index,{phrase}),edition=sha(fresh);
  const prior=await page.evaluate(readAssociationStorage,edition);
  await translate(fresh,zh);
  assert.equal(await page.locator('#progress').getAttribute('data-auto-memory-hits'),'0','another model must not borrow the exact same phrase');
  // The heading is excluded from generic memory but independently re-proved
  // with its exact printed neighbor and scope. Require both real keys, never
  // merely permit an increased count or a generic heading promotion.
  await countRows(page,prior.rows.length+2);
  const done=await waitTerminal(page,edition),stored=await page.evaluate(readAssociationStorage,edition),storedRaw=await page.evaluate(readVetted,key);
  const glossary=await page.locator('#terms').inputValue();
  const contextualKey=expectedFixtureContextualKey([[title,phrase]],1,0,scope,glossary);
  const genericKey=sha(JSON.stringify(['verified-automatic-phrase-v1',scope,phrase]));
  const forbiddenTitleKey=sha(JSON.stringify(['verified-automatic-phrase-v1',scope,title]));
  const delta=stored.rows.filter(r=>!prior.rows.some(p=>p.key===r.key));
  assert.equal(delta.length,2);
  assert.ok(delta.some(r=>r.key===contextualKey&&r.targetSHA===sha(headingTarget))&&delta.some(r=>r.key===genericKey&&r.targetSHA===sha(zh)),'exact contextual heading and independent generic phrase must be the only additions');
  assert.ok(!stored.rows.some(r=>r.key===forbiddenTitleKey),'classification heading must not gain generic reusable authority');
  assert.ok(prior.rows.every(r=>stored.rows.some(x=>x.key===r.key&&x.targetSHA===r.targetSHA)),'earlier scopes remain unchanged');
  assert.ok(done.historySaved&&stored.records===1&&[title,phrase].every((source,i)=>stored.receipts.some(r=>r.page===1&&r.ordinal===i&&r.sourceSHA===sha(source)&&r.targetSHA===sha(i?zh:headingTarget)&&r.storedTargetSHA===r.targetSHA)),'actual saved source/target receipts for each exact row');
  const reopened=await make(title,'different PDF with verified heading '+index,{phrase}),reopenedEdition=sha(reopened);
  await translate(reopened,zh);
  // The page has exactly two printed units. The scoped contextual heading
  // and independent generic phrase are both current stored hits, not two
  // generic hits (the forbidden generic heading key is checked above).
  await page.waitForFunction(()=>document.querySelector('#progress').dataset.autoMemoryHits==='2',null,{timeout:10000}).catch(async cause=>{
   throw Error(JSON.stringify({phase:'exact scoped contextual heading and generic phrase reopen',family:title,expectedHits:2,actualHits:await page.locator('#progress').getAttribute('data-auto-memory-hits')}),{cause});
  });
  const reopenedTerminal=await waitTerminal(page,reopenedEdition),reopenedStorage=await page.evaluate(readAssociationStorage,reopenedEdition);
  const visible=await page.locator('#results pre[data-side=translation]').textContent();
  assert.ok(visible.includes(headingTarget)&&visible.includes(zh),'both exact printed owners must show their correct current target');
  assert.ok(reopenedTerminal.historySaved&&reopenedStorage.records===1&&reopenedTerminal.state!=='readback-confirmed'&&!(reopenedTerminal.batch?.newPairs>0),'distinct reopened edition must save without claiming fresh authority');
  assert.deepEqual(reopenedStorage.rows,stored.rows,'repeat exact scoped context and phrase cannot create/change semantic rows');
  const reopenedRaw=await page.evaluate(readVetted,key),nativeDelta=assertApprovedNativeOccurrenceReuse({before:storedRaw,after:reopenedRaw,priorEdition:edition,edition:reopenedEdition,expected:[{key:contextualKey,sourceSHA:sha(title),page:1,profile:scope.split(':')[0],role:'body',ordinals:[0]},{key:genericKey,sourceSHA:sha(phrase),page:1,profile:scope.split(':')[0],role:'body',ordinals:[1]}]});
  assert.equal(reopenedStorage.revision!==stored.revision,nativeDelta.length>0,'ledger may change only for genuine new-edition owner metadata');
  assert.ok(reopenedStorage.revision>=stored.revision);
  // Exact same original after its first owner admission cannot rewrite even
  // metadata, irrespective of a new extraction session or history state.
  await translate(reopened,zh);
  const sameEditionTerminal=await waitTerminal(page,reopenedEdition),sameEditionStorage=await page.evaluate(readAssociationStorage,reopenedEdition);
  assert.ok(!(sameEditionTerminal.batch?.newPairs>0));assert.equal(sameEditionStorage.revision,reopenedStorage.revision,'same original/context must not create another ledger revision');
  assert.equal(await page.evaluate(readVetted,key),reopenedRaw,'same original native owner is an exact no-op');
  console.log(JSON.stringify({stage:'actual-family-context-and-generic-reopen',family:title,hits:2,contextualKey,genericKey,historySaved:true,freshCredit:false,newNativeOwners:nativeDelta.length,sameEditionNoWrite:true}));
 }
 // Reopen the exact 5,000 synthetic records together with every pinned
 // historical source row. 5,000 is a fixture quantity, not a product cap.
 const rows=Array.from({length:5000},(_,i)=>({key:i.toString(16).padStart(64,'0'),translation:'已驗證的測試譯句。'}));
 await page.evaluate(replaceVettedAutomaticForCapacityTest,JSON.stringify({version:1,rows}));
 await countRows(page,5000);
 await loadLoopback(page,{reload:true});
 const expectedDurableRows=contextualSeedCount+rows.length;
 await verifyContextualBackfillBoot(page,{fresh:true,extraRows:rows.length});
 await countRows(page,expectedDurableRows);
 const durable=await automaticRows(page),byKey=new Map(durable.map(r=>[r.key,r.translation]));
 assert.equal(byKey.size,expectedDurableRows,'the actual combined durable bank must not be truncated or duplicate keys');
 for(const r of rows)assert.equal(byKey.get(r.key),r.translation,'every independently injected fixture row persists unchanged');
 const displayed=await page.locator('#memory-count').textContent();
 assert.match(displayed,new RegExp(expectedDurableRows+' 筆自動驗過的句子','u'));assert.doesNotMatch(displayed,/自動句庫已滿/u);
 console.log(JSON.stringify({stage:'capacity-after-reload',expectedDurableRows,actualDurableRows:durable.length,pinnedRows:contextualSeedCount,additionalRows:rows.length,allPreserved:true}));
 assert.equal(documentLoads,3,'only initial load, explicit second-tab persistence proof and final capacity reload use a full HTML load');
 assert.deepEqual(outside,[],'the opted-in local sentence storage must not even initiate an external request while disconnected');
 console.log('Two additional equipment scopes saved and reused independent fixtures; mixed page-four modules never borrowed a generic pair; both exact current contextual targets were stored independently.');
 console.log('A second distinct PDF used the sentence saved after the first; a different module did not.');
 }
}finally{await browser?.close();server.closeAllConnections();await new Promise(r=>server.close(r));}

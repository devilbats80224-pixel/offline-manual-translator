import {assertCurrentFixedUploadWorkflow} from './current-fixed-upload-workflow.mjs';
import {armRealStopAfterBody} from './open-advanced.mjs';
// Actual packaged first-page current raw-group reading observation. Explicit local
// opt-in only; original, package, executable and optional private receipt
// must be provided by the authorized caller. Never Save or send raw data.
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {createReadStream} from 'node:fs';
import {readFile,realpath,stat,mkdtemp,rm,open,rename,unlink} from 'node:fs/promises';
import {createHash,randomUUID} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {dirname,join,resolve} from 'node:path';
import {chromium} from '@playwright/test';
import {verifyExpectedFullRawMainOwners,verifyExpectedCanonicalRawGroups,verifyExpectedPendingCanonicalOwners} from './full-raw-live-reading-proof.mjs';
import {classifyFullRawLiveFailure,classifyFullRawPageTerminal} from './full-raw-live-stage.mjs';
const [sourceInput,edition,htmlInput,expectedPackageSHA,productCommit,executablePath]=process.argv.slice(2);
const H=x=>createHash('sha256').update(x).digest('hex'),hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x);
assert.equal(process.platform,'darwin','explicit Mac local assay');
assert.equal(process.env.PAPERFLOW_FULL_RAW_LOCAL_ASSAY,'verified-opt-in');
const pendingOnly=process.env.PAPERFLOW_FULL_RAW_PENDING_ONLY==='verified-opt-in';
assert.equal(edition,'e0d1ddd1ce70631d6b9eec37859238098472c962a8028444de849a10c5d07acf');
assert.ok(sourceInput&&htmlInput&&hex(expectedPackageSHA)&&/^[a-f0-9]{40}$/u.test(productCommit??''));
const source=await realpath(resolve(sourceInput)),html=await realpath(resolve(htmlInput));
async function fileSHA(path){const hash=createHash('sha256');for await(const chunk of createReadStream(path))hash.update(chunk);return hash.digest('hex');}
assert.equal(await fileSHA(source),edition);
const packageSHA=expectedPackageSHA,packageIdentity=await stat(html);assert.ok(packageIdentity.isFile()&&packageIdentity.size>0);
 const packageCurrent=async()=>{const x=await stat(html);return x.isFile()&&['dev','ino','size','mtimeMs','ctimeMs'].every(k=>x[k]===packageIdentity[k]);};
const expected=new Map([
 ['224b5732c2903b3b2e909e24363c83032ac095e7b1cb4e02e46c5b08a2faed86',{ordinals:[70,80,87,91],role:'document-reference-only-v1',logicalSourceSHA:'f8b7eea9419d4bc49d3a77489aea2b65ed362202ce4e7a861a88021c17a03583',targetSHA:'8d4560db9e01d914d3ad28d40c25efa4c404f454a17a455bcf27ed2ef326f5b0',badTargetSHA:'9d1da1d04bb780be1c9566f1709300722eeb0c0c5e93dcc08e3aea4d34430760'}],
 ['f37fc1742d11ea90178317e9c1c5ed1178359f6d56fc02ee338000b1b4bf9874',{ordinals:[5,22,33],role:'new-procedure-heading-v1',logicalSourceSHA:'32bdd35b3bdacb7a4afdc71821ea6dab65898fa2c892214515c844022419d689',targetSHA:'44821ee1ac2eb4f495d4229acf059a7df8473dafb99b87340a2c56dfc7a43a3d',badTargetSHA:'932da3a992bd61653356e5feeff6a416adadc0facf42856fa68c2fb4bc96898a'}]
]);
// Third prior output is a preserved URL only if the ACTUAL private
// source group binds its full raw hash, exact prior logical URL and both
// independently pinned original member source digests.
const literalExpected=new Map([['ce141f3debdd91c2441767f30a7469903a8332700be01a2140d971c2c683ea8f',{ordinals:[0,17],role:'standalone-url',logicalSourceSHA:'685dfdfeed80d859037e777f4abeea134bc99e29a2e1e1521855de3e3e090f74',targetSHA:'685dfdfeed80d859037e777f4abeea134bc99e29a2e1e1521855de3e3e090f74',badTargetSHA:'bdd0db2a8d61708ba468bf3fb21584f4ed9f434c97e6fa12822279262cecf4da'}]]);
const literalExpectedOwners=new Map([[0,'566217851a8ab91f3afb146b6d34e0d22427f2972b8d95d352d5053ccbe33d09'],[17,'9d264b1982de28e610e933f272b89f7038320a245b7ac0196e7679eedf8e9b57']]);
const expectedOwners=new Map([
 [70,'20007768ab54170f6288905402e24fa25f9f95a127bb976c49a7a2a92040e7fa'],
 [80,'3f42af6843a4cec0184147a5f7f555346eef3233652489b35aae008d63bb7251'],
 [87,'deec9a25315b575b8624107394300cc60d9a1677f07eb1fc98b9a41685f08b7f'],
 [91,'40cb4b342f4525e4b53ead63a36c0c3ec923d23e79bacaa724663932a19b721f'],
 [5,'38cebf4836a918cb5a42873deff4065fe36689cbfd0a3e862ede3ebff766807e'],
 [22,'5ba0eba6e73b6da74e559dc72decae4f624648a5838ef80881d2c9ccba8ddff6'],
 [33,'444a74a69d8fa8bed862d972c3ada807f120b4c669920d584b526dd780a9373a']
]);
assert.equal(expectedOwners.size,[...expected.values()].reduce((n,r)=>n+r.ordinals.length,0));assert.ok([...expected.values()].flatMap(r=>r.ordinals).every(i=>expectedOwners.has(i)));
const readMemory=()=>{const s=execFileSync('vm_stat',{encoding:'utf8'});return {free:Number(s.match(/^Pages free:\s+(\d+)\./mu)?.[1]),swap:Number(s.match(/^Swapouts:\s+(\d+)\./mu)?.[1]),pageouts:Number(s.match(/^Pageouts:\s+(\d+)\./mu)?.[1]),pressure:Number(execFileSync('sysctl',['-n','kern.memorystatus_vm_pressure_level'],{encoding:'utf8'}).trim()),available:Number(execFileSync('memory_pressure',['-Q'],{encoding:'utf8'}).match(/System-wide memory free percentage:\s+(\d+)%/u)?.[1])};};
const initial=readMemory();
const safe=m=>m.pressure===1&&m.available>=50&&m.swap===initial.swap&&m.pageouts===initial.pageouts;
assert.ok(safe(initial),'initial local test actual OS memory guard');
// Same existing production engine/worker guards. This test stops on actual
// pressure or any paging increment, not reclaimed cache/free-page noise.
let servedSHA=null,servedBytes=0,packageRequests=0;
const server=createServer((q,r)=>{if(q.url==='/'&&q.method==='GET'&&packageRequests++===0){
 const h=createHash('sha256'),stream=createReadStream(html);stream.on('data',chunk=>{h.update(chunk);servedBytes+=chunk.length;});stream.once('end',()=>{servedSHA=h.digest('hex');});stream.once('error',()=>r.destroy());
 r.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','Content-Length':String(packageIdentity.size)});stream.pipe(r);
}else r.writeHead(404).end()});
const errors=[];let ctx,page,profileDir,timer,stopped=false,crashed=false,closed=false,stage='launch',outward=0,localRejected=0,pairs=[],privateReviewEligible=false,result,terminalState=null;
try{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
 profileDir=await mkdtemp(join(process.cwd(),'.full-raw-live-product-'));
 ctx=await chromium.launchPersistentContext(profileDir,{headless:true,...(executablePath?{executablePath}:{}),args:['--disable-background-networking'],timeout:20000,serviceWorkers:'block',viewport:{width:390,height:844},deviceScaleFactor:2,hasTouch:true,isMobile:true});
 await ctx.route(/^https?:/u,r=>{const u=new URL(r.request().url());if(u.href===base+'/'&&r.request().isNavigationRequest())return r.continue();if(u.origin===base)localRejected++;else outward++;return r.abort();});
 await ctx.routeWebSocket('**/*',async s=>{outward++;await s.close();});
 await ctx.addInitScript(()=>{globalThis.__observeLocalModelRequests=true;});
 timer=setInterval(()=>{const m=readMemory();if(!safe(m)&&!stopped){stopped=true;console.log(JSON.stringify({stage:'resource-guard-stop',memory:m}));void ctx.close().catch(()=>{});}},1500);
 page=ctx.pages()[0]??await ctx.newPage();page.on('pageerror',e=>errors.push(String(e.name)));page.on('crash',()=>{crashed=true;});page.on('close',()=>{closed=true;});
 stage='load';await page.goto(base+'/',{waitUntil:'load',timeout:45000});assert.ok(servedSHA===packageSHA&&servedBytes===packageIdentity.size&&packageRequests===1&&await packageCurrent(),'actual served package bytes changed');
 await assertCurrentFixedUploadWorkflow(page,'ordinary');
 // Exercise the normal automatic upload. On the completed-page assay
 // observe its real first-page commit and use the existing Stop control;
 // other concurrently completed pages are legitimate. The pending assay
 // observes the live provisional card before the first-page commitment.
 if(!pendingOnly)await armRealStopAfterBody(page,1);
 stage='upload';await page.locator('#file').setInputFiles(source);
 stage='first-page-result-wait';
 const deadline=Date.now()+120000;
 while(Date.now()<deadline){
  terminalState=await page.evaluate(()=>{
   const sections=[...document.querySelectorAll('#results > section')],status=document.getElementById('status'),go=document.getElementById('go'),workflow=document.getElementById('workflow-state'),text=status?.textContent??'';
   return {pendingCount:document.querySelectorAll('#results > aside[data-native-full-raw-canonical-pending=true][data-page="1"]').length,pages:sections.length,firstPageCount:sections.filter(el=>/^PDF 第 1 頁/u.test(el.querySelector('h3')?.textContent??'')).length,automatic:!document.getElementById('page-step')&&JSON.parse(workflow?.dataset.defaults??'null')?.['auto-start']===true&&JSON.parse(workflow?.dataset.defaults??'null')?.['page-step']===false,statusBad:status?.dataset.bad==='true',paused:/^已暫停/u.test(text),finishedOne:/^已完成/u.test(text),goEnabled:!!go&&!go.disabled&&!go.hidden};
  });
  const state=classifyFullRawPageTerminal(terminalState);
  if(pendingOnly&&terminalState.pendingCount===1&&terminalState.firstPageCount===0&&!terminalState.statusBad&&terminalState.automatic)break;
  if(state==='result-ready'){if(pendingOnly)throw Object.assign(Error('early source receipt not observed before page commit'),{code:'FULL_RAW_TERMINAL_NO_PAGE'});break;}
  const reason={'application-held':'FULL_RAW_APP_HELD','application-paused':'FULL_RAW_APP_PAUSED','workflow-drift':'FULL_RAW_PAGE_STEP_DRIFT','page-count-drift':'FULL_RAW_PAGE_COUNT_DRIFT','terminal-no-page':'FULL_RAW_TERMINAL_NO_PAGE'}[state];
  if(reason)throw Object.assign(Error('typed single-page terminal hold'),{code:reason});
  await page.waitForTimeout(250);
 }
 if(pendingOnly?!(terminalState?.pendingCount===1&&terminalState.firstPageCount===0&&!terminalState.statusBad&&terminalState.automatic):classifyFullRawPageTerminal(terminalState)!=='result-ready')throw Object.assign(Error('single-page result deadline'),{name:'TimeoutError'});
 if(pendingOnly){
  stage='pending-canonical-role-card-readback';
  const observed=await page.evaluate(async()=>{
   const hash=async x=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(x))),b=>b.toString(16).padStart(2,'0')).join('');
   const cards=[...document.querySelectorAll('#results > aside[data-native-full-raw-canonical-pending=true][data-page="1"]')],sections=[...document.querySelectorAll('#results > section')],pages=sections.length,firstPageCount=sections.filter(el=>/^PDF 第 1 頁/u.test(el.querySelector('h3')?.textContent??'')).length;
   if(cards.length!==1||firstPageCount!==0)return null;
   const c=cards[0],a=(c.querySelector('[data-side=source]')?.textContent??'').split('\n'),b=(c.querySelector('[data-side=translation]')?.textContent??'').split('\n'),groups=JSON.parse(c.dataset.nativeFullRawCanonicalGroups??'null');
   if(!Array.isArray(groups)||!a.length||groups.length!==a.length||a.length!==b.length)return null;
   const canonicalRows=[];
   for(let i=0;i<a.length;i++){
    const g=groups[i];if(!g)return null;
    canonicalRows.push({role:g.role,ordinals:g.ordinals,memberSourceSHAs:g.memberSourceSHAs,rawSourceSHA:g.rawSourceSHA,logicalSourceSHA:g.logicalSourceSHA,targetSHA:g.targetSHA,sourceOnly:g.sourceOnly,paintAuthority:g.paintAuthority,automaticStore:g.automaticStore,displaySourceSHA:await hash(a[i]),displayTargetSHA:await hash(b[i]),provisional:c.querySelector('h4')?.textContent?.includes('核對重組來源角色（原位未覆蓋；正文處理中）')===true});
   }
   const rawRows=[];for(const raw of document.querySelectorAll('#results aside[data-native-full-raw-draft-reading=true]')){
    const x=(raw.querySelector('[data-side=source]')?.textContent??'').split('\n'),y=(raw.querySelector('[data-side=translation]')?.textContent??'').split('\n');if(x.length!==y.length)return null;
    for(let i=0;i<x.length;i++)rawRows.push({sourceSHA:await hash(x[i]),targetSHA:await hash(y[i])});
   }
   const model=typeof globalThis.__readLocalModelRequests==='function'?globalThis.__readLocalModelRequests():null;
   let contextualBase=null;try{const o=JSON.parse(document.getElementById('progress')?.dataset.contextualMemory??'null'),r=o?.base;
    if(o?.schema==='contextual-memory-observation-v1'&&r?.schema==='contextual-backfill-v1'&&['eligible','inserted','alreadyBound','conflictHeld','capacityHeld'].every(k=>Number.isSafeInteger(r[k])&&r[k]>=0)&&typeof r.durableReadback==='boolean'&&typeof r.changed==='boolean')contextualBase={schema:r.schema,eligible:r.eligible,inserted:r.inserted,alreadyBound:r.alreadyBound,conflictHeld:r.conflictHeld,capacityHeld:r.capacityHeld,durableReadback:r.durableReadback,changed:r.changed};
   }catch{}
   return {pages,firstPageCount,canonicalRows,rawRows,model,contextualBase};
  });
  assert.ok(observed&&observed.firstPageCount===0,'early source-only reading must not masquerade as completed first page');
  const {canonicalRows,rawRows}=observed,canonicalExact=verifyExpectedPendingCanonicalOwners({canonicalRows,rawRows,expected,expectedOwners}),literalPreserved=verifyExpectedPendingCanonicalOwners({canonicalRows,rawRows,expected:literalExpected,expectedOwners:literalExpectedOwners});
  pairs=canonicalRows.filter(r=>expected.has(r.rawSourceSHA)||literalPreserved&&literalExpected.has(r.rawSourceSHA));
  result={stage:canonicalExact&&literalPreserved?'actual-packaged-pending-canonical-logical-role-reading':'actual-packaged-pending-canonical-logical-role-held',edition,page:1,packageSHA,servedSHA,productCommit,pages:observed.pages,completedPage:false,canonicalRows,rawRows,canonicalExact,literalPreserved,contextualBase:observed.contextualBase,contextualReopenVerified:false,modelAggregate:observed.model,modelRequestsPerGroup:'not observable from aggregate',physicalAcceptance:false,automaticStore:false,save:false,outward,localRejected,errors:errors.slice(0,3),memory:readMemory()};
  privateReviewEligible=canonicalExact&&literalPreserved&&servedSHA===packageSHA&&servedBytes===packageIdentity.size&&packageRequests===1&&await packageCurrent()&&outward===0&&errors.length===0&&!stopped&&safe(result.memory);
  console.log(JSON.stringify(result));assert.ok(privateReviewEligible,'actual early reviewed logical source roles held');
 }else{
 stage='canonical-role-card-readback';
 // No raw text from unrelated rows leaves the browser. Controlled owner
 // rows are hashed in-browser, not copied into logs or private receipts.
 const observed=await page.evaluate(async ({ordinals})=>{
  const hash=async x=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(x))),b=>b.toString(16).padStart(2,'0')).join('');
  const sections=[...document.querySelectorAll('#results > section')],p=sections.find(el=>/^PDF 第 1 頁/u.test(el.querySelector('h3')?.textContent??''));
  if(!p)return null;
  const rawRows=[],canonicalRows=[];
  for(const c of p.querySelectorAll(':scope > aside[data-native-full-raw-draft-reading=true]')){
   const a=(c.querySelector('[data-side=source]')?.textContent??'').split('\n'),b=(c.querySelector('[data-side=translation]')?.textContent??'').split('\n');
   if(a.length!==b.length||!a.length||a.length>20)return null;
   for(let i=0;i<a.length;i++)rawRows.push({sourceSHA:await hash(a[i]),targetSHA:await hash(b[i]),provisional:c.querySelector('h4')?.textContent?.includes('待核對；原位未覆蓋')===true});
  }
  for(const c of p.querySelectorAll(':scope > aside[data-native-full-raw-canonical-reading=true]')){
   const a=(c.querySelector('[data-side=source]')?.textContent??'').split('\n'),b=(c.querySelector('[data-side=translation]')?.textContent??'').split('\n');
   const groups=JSON.parse(c.dataset.nativeFullRawCanonicalGroups??'null');
   if(!Array.isArray(groups)||!a.length||groups.length!==a.length||a.length!==b.length)return null;
   for(let i=0;i<a.length;i++){
    const g=groups[i];if(!g)return null;
    canonicalRows.push({role:g.role,ordinals:g.ordinals,rawSourceSHA:g.rawSourceSHA,logicalSourceSHA:g.logicalSourceSHA,targetSHA:g.targetSHA,sourceOnly:g.sourceOnly,paintAuthority:g.paintAuthority,automaticStore:g.automaticStore,displaySourceSHA:await hash(a[i]),displayTargetSHA:await hash(b[i]),provisional:c.querySelector('h4')?.textContent?.includes('核對重組來源角色（原位未覆蓋）')===true});
   }
  }
  const bodySource=p.querySelector(':scope > pre[data-side=source]')?.textContent?.split('\n')??[],bodyTarget=p.querySelector(':scope > pre[data-side=translation]')?.textContent?.split('\n')??[];
  const owners=[];for(const i of ordinals){const a=bodySource[i],b=bodyTarget[i];owners.push({ordinal:i,sourceSHA:typeof a==='string'?await hash(a):null,targetSHA:typeof b==='string'?await hash(b):null,unchanged:typeof a==='string'&&a===b,han:typeof b==='string'&&/\p{Script=Han}/u.test(b)});}
  const typedAttempts=[...p.querySelectorAll(':scope > aside[data-native-logical-attempt]')].filter(n=>ordinals.includes(Number(n.dataset.ordinal))).map(n=>({ordinal:Number(n.dataset.ordinal),state:n.dataset.nativeLogicalAttempt,ownerSHA:n.dataset.ownerSha??null}));
  // Production request observer exposes only aggregate counts. No claim of
  // individual-group request count is inferred from any aggregate.
  const model=typeof globalThis.__readLocalModelRequests==='function'?globalThis.__readLocalModelRequests():null;
  return {pages:sections.length,firstPageCount:sections.filter(el=>/^PDF 第 1 頁/u.test(el.querySelector('h3')?.textContent??'')).length,canonicalRows,rawRows,owners,typedAttempts,model,bodySourceCount:bodySource.length,bodyTargetCount:bodyTarget.length};
 },{ordinals:[...expected.values()].flatMap(x=>x.ordinals)});
 assert.ok(observed&&observed.firstPageCount===1,'normal automatic work commits exactly one first-page source reading');
 const canonicalRows=observed.canonicalRows??[],rawRows=observed.rawRows??[];
 const mainOwnersHeld=verifyExpectedFullRawMainOwners({observation:observed,expectedOwners,expectedBodyCount:94});
 const canonicalExact=verifyExpectedCanonicalRawGroups({canonicalRows,rawRows,expected});
 const all=mainOwnersHeld&&canonicalExact;
 pairs=canonicalRows.filter(r=>expected.has(r.rawSourceSHA));
 result={stage:all?'actual-packaged-canonical-logical-role-reading':'actual-packaged-canonical-logical-role-held',edition,page:1,packageSHA,servedSHA,productCommit,pages:observed.pages,canonicalRows,rawRows,canonicalExact,owners:observed.owners,mainOwnersHeld,bodySourceCount:observed.bodySourceCount,bodyTargetCount:observed.bodyTargetCount,rawUnresolvedMetadata:'not independently exposed in DOM; private card reader requires exact unresolved owners',typedAttempts:observed.typedAttempts,modelAggregate:observed.model,modelRequestsPerGroup:'not observable from aggregate',physicalAcceptance:false,automaticStore:false,save:false,outward,localRejected,errors:errors.slice(0,3),memory:readMemory()};
 privateReviewEligible=all&&servedSHA===packageSHA&&servedBytes===packageIdentity.size&&packageRequests===1&&await packageCurrent()&&outward===0&&errors.length===0&&!stopped&&safe(result.memory);
 console.log(JSON.stringify(result));assert.ok(privateReviewEligible,'current canonical logical role held; never reuse a contradictory raw model draft or overwrite independent owners');
 }
}catch(e){
 const detail=classifyFullRawLiveFailure(e,{stopped,crashed,closed});
 let appState=null;if(page&&!closed&&!crashed)try{appState=await Promise.race([page.evaluate(()=>{
  const s=document.getElementById('status'),text=s?.textContent??'',p=document.getElementById('progress'),go=document.getElementById('go');
  const classes=[['raw-group-current-held',/原始整組文字或用語已變更/u],['raw-reconstruction-current-held',/原始重組文字來源或用語已變更/u],['engine-held',/本機翻譯無法啟用|本機引擎|本機翻譯執行緒/u],['translation-held',/翻譯未完成|翻譯失敗|翻譯中斷/u],['paused',/已暫停/u],['finished',/已完成/u]];
  const typed={statusClass:classes.find(([,r])=>r.test(text))?.[0]??'other-status',enginePhase:null,goDisabled:go?.disabled===true,pages:document.querySelectorAll('#results > section').length,progressCounts:{}};
  const phase=s?.dataset.enginePhase;if(typeof phase==='string'&&/^(?:waiting-for-package|module-import|runtime-module-ready|reopened-worker|inference-retry|asset-[a-z0-9.-]{1,55}|unpacked-[a-z0-9.-]{1,55})$/u.test(phase))typed.enginePhase=phase;
  for(const [k,v] of Object.entries(p?.dataset??{}))if(/^[a-zA-Z][a-zA-Z0-9]{0,40}$/u.test(k)&&/^[0-9]{1,9}$/u.test(v))typed.progressCounts[k]=Number(v);
  return typed;
 }),new Promise(resolve=>setTimeout(()=>resolve(null),1500))]);}catch{}
 console.log(JSON.stringify({stage:'held-'+stage,error:e.name,detail,appState,terminalState,edition,page:1,packageSHA,servedSHA,productCommit,outward,errors:errors.slice(0,3),crashed,closed,memory:readMemory()}));process.exitCode=1;
}
finally{clearInterval(timer);try{await ctx?.close();}finally{server.closeAllConnections();server.close();if(profileDir)await rm(profileDir,{recursive:true,force:false});}}
const receiptPath=process.env.PAPERFLOW_ASSAY_PRIVATE_REVIEW_RECEIPT,receiptSHA=process.env.PAPERFLOW_ASSAY_PRIVATE_REVIEW_RECEIPT_SHA;
if(privateReviewEligible&&(receiptPath||receiptSHA)){
 assert.ok(receiptPath&&hex(receiptSHA),'exact existing private receipt required');
 const file=resolve(receiptPath);assert.equal(await realpath(file),file);const info=await stat(file);
 assert.ok(info.isFile()&&(info.mode&0o777)===0o600,'owner-only existing receipt');
 const old=await readFile(file);assert.equal(H(old),receiptSHA,'private receipt changed');const object=JSON.parse(old.toString('utf8'));
 const key=pendingOnly?'actualPackagedPendingCanonicalLogicalRole':'actualPackagedCanonicalLogicalRole';assert.ok(object&&typeof object==='object'&&!Array.isArray(object)&&!Object.hasOwn(object,key));
 assert.equal(pairs.length,pendingOnly?3:2);
 const value={edition,page:1,packageSHA,productCommit,rows:pairs,exactTargetRegressionPassed:true,completedPage:!pendingOnly,literalPreserved:pendingOnly,sourceOnly:true,paintAuthority:false,automaticStore:false,independentSemanticReview:'prior-current-reviewed-logical-role',save:false};
 const trimmed=old.toString('utf8').trimEnd();assert.ok(trimmed.endsWith('}'));
 const next=trimmed.slice(0,-1)+','+JSON.stringify(key)+':'+JSON.stringify(value)+'}\n';
 const check=JSON.parse(next);assert.deepEqual(check[key],value);for(const k of Object.keys(object))assert.deepEqual(check[k],object[k]);
 const temp=join(dirname(file),'.full-raw-private-review-'+randomUUID());let handle;
 try{handle=await open(temp,'wx',0o600);await handle.writeFile(next);await handle.sync();await handle.close();handle=null;assert.equal(await fileSHA(file),receiptSHA,'private receipt changed before merge');await rename(temp,file);}finally{await handle?.close();await unlink(temp).catch(()=>{});}
 console.log(JSON.stringify({stage:'private-canonical-role-receipt',receiptSHA:H(next),rows:pairs.length,associationWritten:false}));
}

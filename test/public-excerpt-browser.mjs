import {exactSyntheticPublicShortRequest} from './fixture-public-short-request.mjs';
import {installFixtureTranslationReply} from './fixture-translation-worker-protocol.mjs';
import {assertCurrentFixedUploadWorkflow} from './current-fixed-upload-workflow.mjs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {createReadStream,statSync} from 'node:fs';
import {createServer} from 'node:http';
import {chromium,webkit,devices} from '@playwright/test';
import {PDFDocument,StandardFonts} from 'pdf-lib';

const profile=process.argv[2]??'desktop', ios=profile==='ios-webkit';
const html='dist/維修手冊_離線翻譯.html',len=statSync(html).size;
const phrase='Inspect the graphite electrode in the oxide etch chamber.';
const allowedDigest='1bf30f9d194cda0d8a5fc50c148cb735560b0ff50e4353f53737cfd8c7002b82';
const key='paperflow.searched-public-references.v1';
const acceptedKey='paperflow.public-reference-candidates.v1';
const legacyKey='paperflow.accepted-public-vocabulary.v1';
const fixture=async(input)=>{
 const d=await PDFDocument.create(),f=await d.embedFont(StandardFonts.Helvetica),p=d.addPage([720,350]);
 p.drawText(input,{x:30,y:280,size:12,font:f});return Buffer.from(await d.save());
};
const published=await fixture(phrase),privateCopy=await fixture(phrase+' Private revision X500');
const fixtureDigest=createHash('sha256').update(published).digest('hex');
const novelQuery='defect reduction semiconductor wafer plasma etch';
const additionalTerms=['defect analysis','defect classification','vacuum seal'];
const novelPhrase='Plasma etch chamber: defect reduction, defect analysis, defect classification, and vacuum seal.';
const novelPublished=await fixture(novelPhrase);
const secondPhrase='Metal etch chamber: defect reduction, defect analysis, defect classification, and vacuum seal.';
const secondPublished=await fixture(secondPhrase);
const txz=await PDFDocument.create(),txzFont=await txz.embedFont(StandardFonts.Helvetica);
for(const text of ['AMAT 5500 TxZ Chamber','view port','edges of chamber seal','final wipe','sealing surfaces'])
 txz.addPage([720,350]).drawText(text,{x:30,y:280,size:12,font:txzFont});
const txzPublished=Buffer.from(await txz.save()),txzDigest=createHash('sha256').update(txzPublished).digest('hex');
const txzAllowed='5964baa3d9536310530967c455013af7833e6d3edd608b4b9112623cdd044931';
const novelDigest=createHash('sha256').update(novelPublished).digest('hex');
const secondDigest=createHash('sha256').update(secondPublished).digest('hex');
const secondAllowed='d2285e0fd8031c9102a7ea459e99b65864cef64b176aa470b36d1b3aad61e5e3';
const server=createServer((q,r)=>{
 if(q.url!=='/'||q.method!=='GET')return r.writeHead(404).end();
 r.writeHead(200,{'Content-Type':'text/html;charset=utf-8','Content-Length':len,'Cache-Control':'no-store'});createReadStream(html).pipe(r);
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin='http://127.0.0.1:'+server.address().port+'/';
let b;
try{
 b=await (ios?webkit:chromium).launch(ios?{}:{executablePath:process.env.CHROME_PATH});
 const requests=[],blocked=[],supplemental=[],unsupportedSupplemental=[];let verifyReuse=false;
 async function newContext(unsupportedProvider=false){
 const ctx=await b.newContext({...ios?devices['iPhone 13']:profile==='android-chromium'?devices['Pixel 7']:{},serviceWorkers:'block'});
 // Isolate the genuine missing-provider branch from the real-model success
 // branch. This deliberately simulates unavailable local inference, not a
 // claim that the current model fails to translate this known public phrase.
 if(unsupportedProvider){
  await installFixtureTranslationReply(ctx);
  await ctx.addInitScript(()=>{if(sessionStorage.getItem('fixture-provider-recovered')){
   globalThis.fixtureRecoveredWorkerSends={prepare:0,translate:0,'translate-batch':0,'native-inventory':0};
   const send=Worker.prototype.postMessage;
   Worker.prototype.postMessage=function(m,...args){if(Object.hasOwn(globalThis.fixtureRecoveredWorkerSends,m?.type))globalThis.fixtureRecoveredWorkerSends[m.type]++;return send.call(this,m,...args);};
   return;
  }globalThis.fixtureUnsupportedTranslationCalls=0;const send=Worker.prototype.postMessage;Worker.prototype.postMessage=function(m,...args){const reply=globalThis.fixtureTranslationReply(m,text=>{if(text==='Safety check')return '安全檢查';globalThis.fixtureUnsupportedTranslationCalls++;return 'unverified word sequence';});if(reply.handled){queueMicrotask(()=>this.dispatchEvent(new MessageEvent('message',{data:{type:'result',id:m.id,value:reply.value}})));return;}return send.call(this,m,...args);};});
 }

 // Synthetic file only: treat its exact binary SHA as registered. This is
 // the original CI HTML; there is no replacement for the search or store.
 await ctx.addInitScript(({fixtureDigest,allowedDigest,novelDigest,secondDigest,secondAllowed,txzDigest,txzAllowed})=>{
  const subtle=crypto.subtle,original=subtle.digest.bind(subtle);
  subtle.digest=async (...args)=>{
   const res=await original(...args),hex=[...new Uint8Array(res)].map(n=>n.toString(16).padStart(2,'0')).join('');
   const replacement=hex===fixtureDigest||hex===novelDigest?allowedDigest:hex===secondDigest?secondAllowed:hex===txzDigest?txzAllowed:null;
   return replacement?Uint8Array.from(replacement.match(/.{2}/g),h=>parseInt(h,16)).buffer:res;
  };
 },{fixtureDigest,allowedDigest,novelDigest,secondDigest,secondAllowed,txzDigest,txzAllowed});
 await ctx.route(/^https?:/u,async r=>{
  const req=r.request(),u=new URL(req.url());
  if(req.isNavigationRequest()&&req.url()===origin)return r.continue();
  if(verifyReuse){
   // A different, verified public sentence may request one short-sentence
   // supplement; learned terms must not be researched again. No fixture
   // text actually leaves the browser context. Require exact query scope.
   const headers=await req.allHeaders(),short=exactSyntheticPublicShortRequest({url:req.url(),method:req.method(),body:req.postData(),headers,expectedSource:secondPhrase,eligible:true});
   if(short){supplemental.push(short);return r.abort();}
   blocked.push({method:req.method(),origin:u.origin,path:u.pathname});return r.abort();
  }
  // Real R26: only the deliberately unsupported local provider reached
  // this one authorized synthetic public phrase fallback after discovery.
  // Abort it locally as before; do not mistake authorized attempted scope
  // for an unapproved network request, or allow any request on recovery.
  if(u.origin==='https://api.mymemory.translated.net'){
   const headers=await req.allHeaders(),short=exactSyntheticPublicShortRequest({url:req.url(),method:req.method(),body:req.postData(),headers,expectedSource:novelPhrase,eligible:unsupportedProvider===true});
   if(short){unsupportedSupplemental.push(short);return r.abort();}
  }
  if(u.origin!=='https://api.crossref.org'||u.pathname!=='/works'){blocked.push(req.url());return r.abort();}
  requests.push({query:u.searchParams.get('query.bibliographic'),method:req.method(),body:req.postData(),referer:(await req.allHeaders()).referer});
  const known=u.searchParams.get('query.bibliographic');
  const extra=additionalTerms.find(e=>known===e+' semiconductor wafer plasma etch');
  const evidence=extra==='vacuum seal'?[{DOI:'10.1016/s1350-4789(96)80021-3',title:['Protective collar for a vacuum seal in a plasma etch reactor']}]:extra?[{DOI:'10.1234/ci-'+extra.replaceAll(' ','-'),title:[extra+' in semiconductor wafer plasma etching']}]:
   known===novelQuery?[{DOI:'10.1109/asmc64512.2025.11010698',title:['A New and Innovative In situ Plasma Etch Pin-up Clean for Defect Reduction and Process Simplification']}]:
   known===phrase?[{DOI:'10.1234/ci-graphite',title:['Graphite electrode performance in oxide etch chambers']}]:[];
  return r.fulfill({contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify({message:{items:evidence}})});
 });
 return ctx;
 }
 let ctx=await newContext(),page=await ctx.newPage();await page.goto(origin,{timeout:90000});
 const choose=bytes=>page.locator('#file').setInputFiles({name:'do-not-send-name.pdf',mimeType:'application/pdf',buffer:bytes});
 const publicQueueSnapshot=()=>page.evaluate(()=>{const q=document.querySelector('#public-excerpt-status');return {state:q?.dataset.researchState??null,pending:q?.dataset.pending??null,status:q?.textContent??'',document:document.querySelector('#status')?.textContent??'',stage:document.querySelector('.doc-tab')?.dataset.stage??''};});
 async function waitPublicQueue(label){
  await page.waitForFunction(()=>{const s=document.querySelector('.doc-tab')?.dataset.stage;return ['ready','error','held'].includes(s)&&document.querySelector('#stop').disabled;},null,{timeout:0});
  const admitted=await publicQueueSnapshot();
  // Only this controlled unsupported-transport branch may be honestly
  // pending. It must actually enter the genuine public query path and
  // restore a complete local translation after the provider recovers.
  assert.ok(['ready','held'].includes(admitted.stage),label+' document did not settle as a usable draft or pending local inference: '+JSON.stringify(admitted));
  if(!admitted.state||!admitted.status){
   const actual=await page.evaluate(()=>[...document.querySelectorAll('#results pre[data-side]')].map(n=>({side:n.dataset.side,text:n.textContent??''})));
   const ownerObservations=actual.map(r=>({side:r.side,readingSHA:createHash('sha256').update(r.text).digest('hex'),length:r.text.length,hasChinese:/\p{Script=Han}/u.test(r.text),equalsFixtureSource:r.text.trim()===novelPhrase||r.text.trim()===phrase}));
   assert.fail(label+' actual failed source did not enter bibliography: '+JSON.stringify({admitted,ownerObservations,requestCount:requests.length,blockedCount:blocked.length}));
  }
  await page.waitForFunction(()=>{const q=document.querySelector('#public-excerpt-status');return q?.dataset.researchState==='idle'&&q.dataset.pending==='0';},null,{timeout:0});
  return publicQueueSnapshot();
 }
 await choose(published);
 // R17 actual local model already translated this entire source correctly;
 // the user requires no lookup when all local knowledge suffices. Do not
 // treat arbitrary Chinese text as success: bind the exact full meaning.
 await page.waitForFunction(()=>document.querySelector('.doc-tab')?.dataset.stage==='ready'&&document.querySelector('#stop').disabled,null,{timeout:0});
 const graphiteTarget='檢查氧化物蝕刻腔室內的石墨電極。';
 assert.deepEqual(await page.locator('#results pre[data-side=source]').allTextContents(),[phrase]);
 assert.deepEqual(await page.locator('#results pre[data-side=translation]').allTextContents(),[graphiteTarget]);
 assert.deepEqual(requests,[],'complete exact local reading needs no public bibliography');
 assert.deepEqual(blocked,[]);
 assert.equal(await page.evaluate(k=>localStorage.getItem(k),key),null,'no online evidence fabricated');
 await page.reload({timeout:90000});
 await choose(privateCopy);
 await page.locator('.doc-tab[data-stage=ready]').waitFor({timeout:65000});
 assert.equal(requests.length,0,'selecting the same filename with a changed, unverified document must not query');
 await page.reload({timeout:90000});
 await choose(novelPublished);
 await page.waitForFunction(()=>document.querySelector('.doc-tab')?.dataset.stage==='ready'&&document.querySelector('#stop').disabled,null,{timeout:0});
 // R18 complete real local result (exact observed source and target hashes);
 // all four terms are correct. This branch must not create web knowledge.
 assert.deepEqual(await page.locator('#results pre[data-side=source]').allTextContents(),[novelPhrase]);
 assert.deepEqual(await page.locator('#results pre[data-side=translation]').allTextContents(),['電漿蝕刻腔室 減少缺陷、 缺陷分析、 缺陷分類及 真空密封。']);
 assert.deepEqual(requests,[]);assert.deepEqual(blocked,[]);assert.deepEqual(unsupportedSupplemental,[]);
 assert.equal(await page.evaluate(k=>localStorage.getItem(k),key),null);
 await ctx.close();
 // A separate clean profile replaces ONLY the local translation transport
 // with a deterministic unsupported response. The full real bibliography
 // discovery, query scope, persistent evidence, and reuse paths stay intact.
 ctx=await newContext(true);page=await ctx.newPage();await page.goto(origin,{timeout:90000});await choose(novelPublished);
 const termQueue=await waitPublicQueue('模擬本機模型不支援：公開新術語查證');
 assert.ok(await page.evaluate(()=>globalThis.fixtureUnsupportedTranslationCalls>0),'actual local provider unsupported path must be exercised');

 const terms=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)??'[]').flatMap(r=>r.learned??[]),key);
 assert.ok([['defect reduction',31283],['defect analysis',31264],['defect classification',31267],['vacuum seal',134350]].every(([en,row])=>terms.some(x=>x.en===en&&x.row===row)),'expected all four independent term references: '+JSON.stringify({termQueue,terms,requests,blocked}));
 for(const q of [novelQuery,...additionalTerms.map(x=>x+' semiconductor wafer plasma etch')]){
  assert.deepEqual(requests.filter(r=>r.query===q),[{query:q,method:'GET',body:null,referer:undefined}]);
 }
 const beforeRecoverySupplemental=[{query:novelPhrase,langpair:'en|zh-TW',method:'GET',body:null}];
 assert.deepEqual(unsupportedSupplemental,beforeRecoverySupplemental,'only the actually unsupported exact synthetic public source may attempt a short fallback before recovery');
 assert.deepEqual(blocked,[]);
 const afterLearning=requests.length;
 await page.evaluate(({key,acceptedKey,legacyKey})=>{
  if(localStorage.getItem(legacyKey)!==null)throw Error('Reference lookup minted automatic approval');
  const accepted=JSON.parse(localStorage.getItem(acceptedKey)??'[]');
  if(!accepted.some(r=>r.learned?.some(x=>x.en==='vacuum seal')))throw Error('The separately stored learned vacuum seal is missing before rotation');
  const existing=JSON.parse(localStorage.getItem(key)??'[]');
  const cite=existing.find(r=>r.learned?.length);
  if(!cite)throw Error('new-document citation missing');
  const recent=Array.from({length:32},(_,i)=>({...cite,matches:[],learned:[],queryKey:(i+65536).toString(16).padStart(64,'0')}));
  localStorage.setItem(key,JSON.stringify(recent));
 },{key,acceptedKey,legacyKey});
 verifyReuse=true;
 await page.evaluate(()=>sessionStorage.setItem('fixture-provider-recovered','true'));
 await page.reload({timeout:90000});
 assert.match(await page.locator('#public-excerpt-results').textContent(),/國家教育研究院/u);
 // Provider recovered: the exact same pending source now has to settle
 // ready and show the complete verified current local translation, without
 // repeating its four previously captured source inquiries.
 await choose(novelPublished);
 await page.waitForFunction(()=>{const s=document.querySelector('.doc-tab')?.dataset.stage;return ['ready','error','held'].includes(s)&&document.querySelector('#stop').disabled;},null,{timeout:0});
 assert.equal((await publicQueueSnapshot()).stage,'ready','pending source must recover when local provider is available');
 assert.deepEqual(await page.locator('#results pre[data-side=source]').allTextContents(),[novelPhrase]);
 const recovered=await page.locator('#results pre[data-side=translation]').allTextContents();
 const requiredRecoveredConcepts=['電漿蝕刻腔室','減少缺陷','缺陷分析','缺陷分類','真空密封'],recoveryDiagnostics={case:'public-source-current-provider-recovered',sourceSHA:createHash('sha256').update(novelPhrase).digest('hex'),rows:recovered.length,targets:recovered.map(text=>({sha:createHash('sha256').update(text).digest('hex'),length:text.length,hasHan:/\p{Script=Han}/u.test(text),concepts:requiredRecoveredConcepts.map((term,ordinal)=>({ordinal,termSHA:createHash('sha256').update(term).digest('hex'),present:text.includes(term)}))})),status:(await publicQueueSnapshot()).stage,referenceQueries:requests.length,previouslyVerifiedQueries:afterLearning,supplementalRequests:supplemental.length,blockedRequests:blocked.length,
    blockedRouteTypes:blocked.map(r=>typeof r==='object'?{method:r.method,origin:r.origin,pathSHA:createHash('sha256').update(r.path).digest('hex')}:{method:'previous-stage',urlSHA:createHash('sha256').update(r).digest('hex')}),
    recoveredRoute:await page.evaluate(()=>{const tab=document.querySelector('.doc-tab'),status=document.querySelector('#status');let stored,engine;try{stored=JSON.parse(tab?.dataset.storedRecoveryTrace??'null');engine=JSON.parse(localStorage.getItem('paperflow.engine-diagnostic.v1')??'null');}catch{}return {restored:tab?.dataset.historyRestored==='true',pack:tab?.dataset.reviewedPackCheck??null,bundled:tab?.dataset.bundledDraftCheck??null,processing:tab?.dataset.processing??null,stored,engine:engine?{stage:engine.stage,error:engine.error,recovery:engine.recovery}:null,enginePhase:status?.dataset.enginePhase??null,workerSends:globalThis.fixtureRecoveredWorkerSends??null};})};
 assert.equal(recovered.length,1,JSON.stringify(recoveryDiagnostics));assert.ok(requiredRecoveredConcepts.every(text=>recovered[0].includes(text)),JSON.stringify(recoveryDiagnostics));
 assert.equal(requests.length,afterLearning);assert.deepEqual(unsupportedSupplemental,beforeRecoverySupplemental);assert.deepEqual(supplemental,[]);assert.deepEqual(blocked,[]);
 await page.reload({timeout:90000});
 await choose(secondPublished);
 await page.locator('.doc-tab[data-stage=ready]').waitFor({timeout:65000});
 const translated=await page.locator('#results').innerText();
 for(const term of ['減少缺陷','缺陷分析','缺陷分類','真空密封'])assert.ok(translated.includes(term), '譯文應沿用 '+term+'；實際：'+translated);
 assert.equal(requests.length,afterLearning,'all four should be reused without another request');
 assert.equal(requests.filter(x=>x.query===novelQuery).length,1,'a second verified matching manual must reuse the locally learned term, not requery it');
 const nativeModel=await page.locator('script[data-resource="mozilla-native-index"]').count()>0;
 const expectedSupplement=nativeModel?[]:[{query:secondPhrase,langpair:'en|zh-TW',method:'GET',body:null}];
 assert.deepEqual(supplemental,expectedSupplement,'complete current source-native reading must reuse known terms without a public request; legacy only allows the exact non-sensitive fallback');
 assert.deepEqual(blocked,[]);
 await page.locator('button.remove').first().click();
 await assertCurrentFixedUploadWorkflow(page,'ordinary');
 await choose(txzPublished);
 await page.locator('.doc-tab[data-stage=ready]').waitFor({timeout:65000});
 const txzRead=await page.locator('#results pre[data-side=translation]').allTextContents();
 assert.equal(txzRead.length,5,'verified edition keep all imported pages');
 for(const [i,expected] of [[1,'觀察窗'],[2,'腔室密封邊緣'],[3,'最後擦拭'],[4,'密封面']]){
  assert.match(txzRead[i],new RegExp(expected,'u'),'verified TxZ terminology at page '+(i+1));
 }
 assert.equal(requests.length,afterLearning,'embedded TxZ terms need no online search');
 assert.deepEqual(supplemental,expectedSupplement,'already embedded TxZ words must not request a fresh supplement');
 assert.deepEqual(blocked,[],'no other reference, sensitive data or filename may leave the browser');
 console.log('Verified exact 5500 TxZ reviewed edition terminology in the compiled app: '+profile);
 console.log(profile+': compiled public search and 32-history rollover, verified vocabulary retained offline, reused in a second eligible document, private PDF never sent');
}finally{
 try{await b?.close();}finally{server.closeAllConnections();await new Promise(r=>server.close(r));}
}

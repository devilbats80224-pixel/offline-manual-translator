import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {build} from 'esbuild';
import {getDocument} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {runTestWithCleanup} from './test-primary-failure-cleanup.mjs';
import {makeNativeWorkerBrowserFixture,localizedA} from './native-worker-browser-fixture.mjs';

const H=x=>createHash('sha256').update(x).digest('hex'),compact=s=>s.replace(/\s+/gu,'');
const moduleSource=await build({stdin:{contents:`import {ensureHostedNativeAsset} from './src/hosted-shared-runtime.mjs';import {inspectNativeReviewedSerifAssets} from './src/native-reviewed-serif-fonts.mjs';globalThis.nativeLazyTestProbe={ensureHostedNativeAsset,inspectNativeReviewedSerifAssets};`,resolveDir:process.cwd()},bundle:true,write:false,platform:'browser',format:'iife'});

async function saveNative(page){
 // The independent neighbor is a real printed measurement, not an
 // arbitrary untranslated English sentence in a whole-document test.
 const fixture=await makeNativeWorkerBrowserFixture('A',{scopeOnly:true});const t=performance.now();
 for(const id of ['public-auto','public-sentence-enable'])await page.locator('#'+id).evaluate(e=>{e.checked=false;e.dispatchEvent(new Event('change'));});
 await page.locator('#file').setInputFiles({name:'Native-Save-Synthetic.pdf',mimeType:'application/pdf',buffer:fixture});
 await page.waitForFunction(s=>document.querySelector('#results')?.textContent.includes(s)&&!document.querySelector('#save')?.disabled,localizedA,{timeout:35000});
 const readyMs=Math.round(performance.now()-t);
 const started=performance.now();let download;
 try{
  const received=page.waitForEvent('download',{timeout:30000});
  const failed=page.waitForFunction(()=>{const d=document.getElementById('save')?.dataset;return d?.exportFailure?{stage:d.exportStage??null,failure:d.exportFailure,composition:d.exportComposition??null}:null},null,{timeout:30000}).then(async handle=>{const x=await handle.jsonValue();throw Error('Native Save rejected: '+x.stage+' / '+x.failure);});
  // Attach both terminal waiters before clicking, even if click itself
  // rejects because Chromium or the page has already closed.
  const terminal=Promise.race([received,failed]),click=Promise.resolve().then(()=>page.locator('#save').click());[download]=await Promise.all([terminal,click]);
 }catch(error){
  let evidence=null;try{evidence=await page.evaluate(()=>{const d=document.getElementById('save')?.dataset??{},x=document.getElementById('pdf-compare-stage')?.dataset??{},status=document.getElementById('status');return {exportStage:d.exportStage??null,exportFailure:d.exportFailure??null,exportComposition:d.exportComposition??null,ordinaryNativePagePlan:d.ordinaryNativePagePlan??null,statusBad:status?.dataset.bad??null,previewRoute:x.renderPath??null,nativeWorkerInstalled:document.querySelectorAll('script[data-native-pdf-worker]').length};});}catch{}
  console.error(JSON.stringify({stage:'hosted-native-save-failure',actual:evidence,elapsedMs:Math.round(performance.now()-started)}));throw error;
 }
 const bytes=await readFile(await download.path());const saveMs=Math.round(performance.now()-started),task=getDocument({data:Uint8Array.from(bytes),isEvalSupported:false});
 await runTestWithCleanup({stage:()=> 'native-save-independent-reopen',cleanups:[['native-save-independent-parser-cleanup',()=>task.destroy()]],run:async()=>{const pdf=await task.promise;assert.equal(pdf.numPages,1);const text=compact((await (await pdf.getPage(1)).getTextContent()).items.map(x=>x.str).join(''));
 assert.ok(text.includes(compact(localizedA)),'download retains actual translated text');
 assert.ok(!text.includes('Wipedowntheaffectedchamberarea'),'old source is not duplicated in translated target');
 assert.ok(text.includes('607nm')&&text.includes('HT2345'),'unaffected neighbor and part number remain');
 }});
 return {readyMs,saveMs};
}

export async function exerciseHostedNativeLazy({browser,url,base,manifest,runtimeRequests,resetRequests,offlineUrl}){
 const outward=[];
 async function open(context,target){await context.route(/^https?:/u,r=>r.request().method()==='GET'&&r.request().url().startsWith(base+'/')?r.continue():(outward.push(r.request().method()),r.abort()));const page=await context.newPage();await page.goto(target,{waitUntil:'load',timeout:120000});return page;}
 let context,stage='hosted-native-context';
 return runTestWithCleanup({stage:()=>stage,cleanups:[['hosted-native-context-cleanup',()=>context?.close()]],run:async()=>{
  context=await browser.newContext({viewport:{width:1120,height:780},acceptDownloads:true,serviceWorkers:'block'});resetRequests();stage='hosted-native-open';let page=await open(context,url);
  stage='hosted-native-manifest';
  const groups=JSON.parse(await page.locator('#paperflow-runtime-manifest').textContent());const native=groups['native-pdf'][0],fonts=groups['native-fonts'];assert.equal(native.kind,'gzip-utf8');assert.equal(fonts.length,2);assert.equal(await page.locator('script[data-native-pdf-worker],script[data-native-serif-font]').count(),0);
  stage='hosted-native-save';const result=await saveNative(page);stage='hosted-native-worker-custody';assert.equal(runtimeRequests().filter(n=>n===native.name).length,1,'actual Save requires exactly one verified worker asset');
  const text=await page.locator('script[data-native-pdf-worker]').textContent();assert.equal(H(text),native.decodedSHA);assert.equal(Buffer.byteLength(text),native.decodedBytes);
  stage='hosted-native-font-probe';await page.addScriptTag({content:moduleSource.outputFiles[0].text});const priorFonts=runtimeRequests().filter(n=>fonts.some(f=>f.name===n)).length;assert.equal(priorFonts,0,'ordinary native Save does not read special Serif resources');
  const proof=await page.evaluate(async()=>{await Promise.all([nativeLazyTestProbe.ensureHostedNativeAsset('native-fonts'),nativeLazyTestProbe.ensureHostedNativeAsset('native-fonts')]);return nativeLazyTestProbe.inspectNativeReviewedSerifAssets();});
  assert.ok(proof?.faces?.length===2&&proof.sourceOnly&&!proof.paintAuthority,'actual exact source font package witness');
  for(const r of fonts){assert.ok(proof.faces.some(f=>f.sha===r.sha256&&f.bytes===r.bytes));assert.equal(runtimeRequests().filter(n=>r.name===n).length,1);}
  await page.evaluate(()=>nativeLazyTestProbe.ensureHostedNativeAsset('native-fonts'));assert.equal(runtimeRequests().filter(n=>fonts.some(f=>f.name===n)).length,2);
  console.log(JSON.stringify({hostedNativeSave:true,...result,workerWireBytes:manifest.shared_runtime_assets[native.name].bytes,workerOriginalBytes:native.decodedBytes,fontFaces:proof.faces.length,workerRequests:1,fontsRequests:2}));
  stage='hosted-native-context-close';await context.close();context=null;
  // Reject a corrupted asset before publishing any DOM tag.  The shared
  // runtime cannot install unverified source bytes, even when the name is pinned.
  stage='corrupt-native-context';context=await browser.newContext({viewport:{width:1120,height:780},serviceWorkers:'block'});stage='corrupt-native-open';page=await open(context,url);stage='corrupt-native-proof';
  await context.route('**/assets/runtime/'+native.name,r=>r.fulfill({status:200,contentType:'application/octet-stream',body:Buffer.alloc(48)}));
  await page.addScriptTag({content:moduleSource.outputFiles[0].text});
  assert.equal(await page.evaluate(async()=>{try{await nativeLazyTestProbe.ensureHostedNativeAsset('native-pdf');return false;}catch{return true;}}),true);
  assert.equal(await page.locator('script[data-native-pdf-worker],template[data-native-pdf-assets-ready]').count(),0);
  stage='corrupt-native-context-close';await context.close();context=null;
  // The downloadable offline file remains self-contained; the same operation
  // is verified without a single hosted request or resource materialization.
  stage='offline-native-context';context=await browser.newContext({viewport:{width:1120,height:780},serviceWorkers:'block',acceptDownloads:true});stage='offline-native-open';page=await open(context,offlineUrl);stage='offline-native-assets';
  assert.equal(await page.locator('script[data-native-pdf-worker]').count(),1);assert.equal(await page.locator('script[data-native-serif-font]').count(),2);
  stage='offline-native-save';const offline=await saveNative(page);assert.deepEqual(outward,[]);console.log(JSON.stringify({offlineLocalFileNativeSave:true,...offline,externalRequests:0,corruptWorkerHeld:true}));
 }});
}

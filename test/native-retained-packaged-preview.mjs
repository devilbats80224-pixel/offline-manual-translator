// Bounded local release-candidate assay: ordinary upload and actual app preview.
// No Save claim; independent source/render proof runs on a separate blank page.
// Run only after one common package has been built. No external requests.
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,realpath} from 'node:fs/promises';
import {createReadStream} from 'node:fs';
import {createRequire} from 'node:module';
import {createHash} from 'node:crypto';
import {dirname,join,resolve} from 'node:path';
import {buildRetainedIndependentPreview} from './native-retained-independent-preview.mjs';
import {chromium} from '@playwright/test';
import {makeRetainedLiteralSyntheticSource,makeIndependentRetainedLiteralSyntheticSource} from './native-retained-synthetic-source-fixture.mjs';
import {readRetainedNativeUltraSolvBom} from '../src/supply-labels.mjs';
import {retainedNativePreviewDiagnostic} from '../src/native-retained-preview.mjs';
const H=x=>createHash('sha256').update(x).digest('hex');
const args=process.argv.slice(2),independentOnly=args[0]==='--independent-only';
const [root,dist,executablePath,mode]=independentOnly?[null,args[1],args[2],args[0]]:args;
assert.ok(dist&&(independentOnly||root));

const req=createRequire(import.meta.url),pdfRoot=dirname(dirname(dirname(req.resolve('pdfjs-dist/legacy/build/pdf.mjs'))));
// In public synthetic mode there is no root or original-source read.
const original=independentOnly?null:await readFile(join(root,'fixtures','foamtec-17.pdf'));
if(!independentOnly)assert.equal(H(original),'da6e0490784f56777ec6ae6275dee72acaa074d0554eeaffaf82fa67a25bb680');
const htmlPath=join(dist,'維修手冊_離線翻譯.html'),digest=createHash('sha256');
for await(const chunk of createReadStream(htmlPath))digest.update(chunk);
const assetSHA=digest.digest('hex'),manifest=await readFile(join(dist,'SHA256SUMS'),'utf8');
assert.equal(assetSHA,manifest.split('\n').find(l=>l.endsWith('  維修手冊_離線翻譯.html'))?.split(' ')[0]);
const bundle=await buildRetainedIndependentPreview();
const server=createServer(async(q,r)=>{try{const p=new URL(q.url,'http://127.0.0.1').pathname;
 if(q.method!=='GET')return r.writeHead(405).end();
 if(p==='/'){r.writeHead(200,{'Content-Type':'text/html'});return createReadStream(htmlPath).pipe(r);}
 if(p==='/independent/')return r.writeHead(200,{'Content-Type':'text/html'}).end('<!doctype html>');
 if(p==='/independent.mjs')return r.writeHead(200,{'Content-Type':'text/javascript'}).end(bundle);
 if(!/^\/(?:legacy\/build\/pdf(?:\.worker)?\.mjs|standard_fonts\/[A-Za-z0-9_.-]+|wasm\/[A-Za-z0-9_.-]+)$/u.test(p))return r.writeHead(404).end();
 const f=await realpath(join(pdfRoot,p));if(!f.startsWith(pdfRoot+'/'))return r.writeHead(403).end();
 return r.writeHead(200,{'Content-Type':p.endsWith('.mjs')?'text/javascript':p.endsWith('.wasm')?'application/wasm':'application/octet-stream'}).end(await readFile(f));
 }catch{return r.writeHead(404).end();}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
let browser,outward=0,failed=false;
try{
 browser=await chromium.launch({headless:true,...(executablePath?{executablePath}:{}),args:['--disable-background-networking']});
 for(const real of independentOnly?[false]:mode==='--real-only'?[true]:[true,false]){
  let stage='launch',readingDiagnostic=null,hostDiagnostic=null;const context=await browser.newContext({serviceWorkers:'block'});
  try{
   const input=real?original:independentOnly?await makeIndependentRetainedLiteralSyntheticSource():await makeRetainedLiteralSyntheticSource(original),sourceSha=H(input);
   await context.route(/^https?:/u,r=>{if(r.request().method()==='GET'&&r.request().url().startsWith(base+'/'))return r.continue();outward++;return r.abort();});
   await context.routeWebSocket('**/*',async s=>{outward++;await s.close();});
   const page=await context.newPage();stage='upload';await page.goto(base+'/',{waitUntil:'load',timeout:120000});
   for(const selector of ['#public-auto','#public-sentence-enable','#auto-start'])await page.locator(selector).evaluate(e=>{e.checked=false;e.dispatchEvent(new Event('change'));});
   await page.locator('#page-step').evaluate(e=>{e.checked=true;e.dispatchEvent(new Event('change'));});
   await page.locator('#file').setInputFiles({name:real?'foamtec-17.pdf':'invented-retained-label.pdf',mimeType:'application/pdf',buffer:Buffer.from(input)});
   stage='one-page-start';await page.waitForFunction(()=>document.getElementById('go')?.disabled===false,null,{timeout:25000});await page.locator('#go').click();
   // Preview is a first-page user action, not a whole-document Save gate.
   stage='reading-first-page';await page.waitForFunction(()=>document.getElementById('pdf-compare-open')?.disabled===false&&document.querySelector('#results > section'),null,{timeout:90000});
   const pair=await page.locator('#results > section').evaluateAll(xs=>{const p=xs.find(x=>/^PDF 第 1 頁/u.test(x.querySelector('h3')?.textContent??''));return {source:p?.querySelector('[data-side=source]')?.textContent?.split('\n'),target:p?.querySelector('[data-side=translation]')?.textContent?.split('\n')};});
   const ordinal=real?24:0,sourceReading=pair.source?.[ordinal],targetReading=pair.target?.[ordinal],approved=typeof sourceReading==='string'?readRetainedNativeUltraSolvBom(sourceReading):null;
   readingDiagnostic={knownSource:typeof approved==='string'&&approved.length>0,targetMatches:typeof approved==='string'&&targetReading===approved,targetSHA:typeof targetReading==='string'?H(targetReading):null};
   stage='preview';if(!await page.locator('#pdf-compare').isVisible())await page.locator('#pdf-compare-open').click({timeout:15000});
   await page.waitForFunction(()=>{const d=document.getElementById('pdf-compare-stage')?.dataset;return d?.page==='1'&&d.ready==='true'&&d.imagesReady==='true'&&d.updating!=='true';},null,{timeout:60000});
   hostDiagnostic=retainedNativePreviewDiagnostic(await page.locator('#pdf-compare-stage').evaluate(e=>{try{return JSON.parse(e.dataset.retainedPreviewStage??'null');}catch{return null;}}));
   const frame=await page.evaluate(()=>{const a=document.getElementById('pdf-compare-before'),b=document.getElementById('pdf-compare-after'),encode=c=>{const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let s='';for(let i=0;i<d.length;i+=16384)s+=String.fromCharCode(...d.subarray(i,i+16384));return btoa(s);};return {width:a.width,height:a.height,beforeData:encode(a),afterData:encode(b),sameDimensions:a.width===b.width&&a.height===b.height,renderPath:document.getElementById('pdf-compare-stage').dataset.renderPath,previewSaveHeld:document.getElementById('pdf-compare-note').textContent.includes('PDF 原位匯出尚未驗證')};});
   assert.equal(frame.sameDimensions,true);assert.equal(frame.renderPath,'direct');await page.close();
   stage='independent-proof';const verifier=await context.newPage();await verifier.goto(base+'/independent/');const proof=await verifier.evaluate(async args=>(await import('/independent.mjs')).verify(args),{data:Buffer.from(input).toString('base64'),sourceSha,real,...frame});
   const {source,target,...counts}=proof;
   assert.equal(proof.stage,'proved-packaged-preview',JSON.stringify(counts));assert.equal(frame.previewSaveHeld,true);
   assert.equal(pair.source[proof.ordinal],source);assert.equal(pair.target[proof.ordinal],target);
   console.log(JSON.stringify({real,sourceSha,targetSHA:H(target),assetSHA,...counts,readingDiagnostic,hostDiagnostic,previewSaveHeld:true,outward}));
  }catch(e){failed=true;console.log(JSON.stringify({real,stage,error:e.name,detail:stage==='independent-proof'&&e.message.startsWith('{')?e.message:'held',readingDiagnostic,hostDiagnostic,outward}));}
  finally{await context.close();}
 }
 assert.equal(outward,0);if(failed)process.exitCode=1;
}finally{await browser?.close();await new Promise(r=>server.close(r));}

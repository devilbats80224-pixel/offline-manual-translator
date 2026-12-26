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
import {build} from 'esbuild';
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
const independentSource=`
import * as pdf from '/legacy/build/pdf.mjs';
import {prepareRetainedInitialPreviewPair,prepareRetainedNativePreview} from './src/native-retained-preview.mjs';
import {retainedRenderedFontDiagnostic,retainedExteriorDiagnostic} from './test/native-retained-browser-font-diagnostic.mjs';
import {extractNativePdfPageText} from './src/native-page-text.mjs';
import {nativeItemOwnershipForPage} from './src/native-item-ownership.mjs';
import {readRetainedNativeUltraSolvBom} from './src/supply-labels.mjs';
import {fo17CompactScopes,fo17CompactProtectedBand,fo17CompactProtectedPreview} from './src/public-fo17-compact-descriptor.mjs';
pdf.GlobalWorkerOptions.workerSrc='/legacy/build/pdf.worker.mjs';
const decode=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const same=(a,b,i)=>[0,1,2,3].every(k=>a[i+k]===b[i+k]);
export async function verify({data,sourceSha,beforeData,afterData,width,height,real}){
 const source=decode(data),original=decode(beforeData),actual=decode(afterData);
 const open=data=>pdf.getDocument({data,disableFontFace:false,fontExtraProperties:true,useSystemFonts:true,isEvalSupported:false,useWorkerFetch:false,standardFontDataUrl:'/standard_fonts/',wasmUrl:'/wasm/',verbosity:pdf.VerbosityLevel.ERRORS});
 const task=open(source.slice()),createCanvas=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
 const fail=(stage,detail={})=>({stage,...detail});
 try{
 const pg=await(await task.promise).getPage(1),view=pg.getViewport({scale:1}),viewport=pg.getViewport({scale:Math.min(1.8,1200/Math.max(view.width,view.height))});
 if(width!==Math.ceil(viewport.width)||height!==Math.ceil(viewport.height))return fail('dimensions');
 const {section}=await extractNativePdfPageText({pg,raw:await pg.getTextContent(),view:viewport,p:1,OPS:pdf.OPS});
 const found=section.units.flatMap((unit,ordinal)=>readRetainedNativeUltraSolvBom(unit.orig)?[{unit,ordinal}]:[]);
 if(found.length!==1)return fail('source-reading-count',{count:found.length});
 const {unit,ordinal}=found[0],owner=nativeItemOwnershipForPage(section)?.rows[ordinal];unit.tr=readRetainedNativeUltraSolvBom(unit.orig);
 const before=createCanvas(width,height),base=createCanvas(width,height),actualCanvas=createCanvas(width,height);
 const initialized=await prepareRetainedInitialPreviewPair({page:pg,ordinal,expectedSource:unit.orig,target:unit.tr,ownerGeometrySHA:owner?.geometrySHA,OPS:pdf.OPS,current:()=>true,before,after:base});if(initialized!==true)return fail('initial-source-raster');
 const sourceRender=pg.render({canvas:before,viewport,background:'white'});await sourceRender.promise;
 const sourceFont=retainedRenderedFontDiagnostic({page:pg,renderTask:sourceRender,OPS:pdf.OPS,canvas:before,fontSet:document.fonts});
 const g=before.getContext('2d'),independent=g.getImageData(0,0,width,height).data;
 const a=actualCanvas.getContext('2d'),b=base.getContext('2d');
 a.putImageData(new ImageData(new Uint8ClampedArray(actual),width,height),0,0);
 b.putImageData(new ImageData(new Uint8ClampedArray(independent),width,height),0,0);
 const project=q=>{const x=viewport.convertToViewportPoint(q[0],q[3]),y=viewport.convertToViewportPoint(q[2],q[1]);return [Math.floor(x[0]),Math.floor(x[1]),Math.ceil(y[0]),Math.ceil(y[1])];};
 const prior=real?fo17CompactScopes().map(project):[],historical=real?[project(fo17CompactProtectedBand())]:[];
 for(const [l,t,r,z] of prior)b.putImageData(a.getImageData(l,t,r-l,z-t),l,t);
 if(real&&!fo17CompactProtectedPreview(before,base,viewport))return fail('prior-compact-proof');
 const priorPixels=b.getImageData(0,0,width,height).data;
 let stage,exterior=null,cleanFont=null;
 const proof=await prepareRetainedNativePreview({source,sourceSha,pageNumber:1,ordinal,unit,ownerGeometrySHA:owner?.geometrySHA,open,OPS:pdf.OPS,viewport,before,after:base,createCanvas,current:()=>true,priorOwnerPixelBoxes:prior,historicalSourceBands:historical,postCommit:()=>!real||fo17CompactProtectedPreview(before,base,viewport),onStage:(x,d)=>{stage=x;if(x.startsWith('pixel-exterior-'))exterior=retainedExteriorDiagnostic(d);},onRenderedSourceDiagnostic:d=>{cleanFont=retainedRenderedFontDiagnostic({...d,OPS:pdf.OPS,fontSet:document.fonts});}});
 if(!proof)return fail('independent-preview-'+stage,{sourceFont,cleanFont,exterior});
 const expected=b.getImageData(0,0,width,height).data;
 let changed=0,originalMismatch=0,actualMismatch=0,priorMismatch=0;
 for(const [l,t,r,z] of proof.boxes)for(let y=t;y<z;y++)for(let x=l;x<r;x++){
  let i=(y*width+x)*4;if(!same(independent,original,i))originalMismatch++;
  if(!same(expected,actual,i))actualMismatch++;
  if(!same(priorPixels,expected,i)){changed++;a.putImageData(new ImageData(new Uint8ClampedArray(priorPixels.slice(i,i+4)),1,1),x,y);}
 }
 // Restore only independently proven changed pixels to read the existing
 // protected-band oracle on actual packaged host pixels, never a rectangle.
 if(real&&!fo17CompactProtectedPreview(before,actualCanvas,viewport))return fail('host-prior-band-proof',{changed,originalMismatch,actualMismatch});
 if(originalMismatch||actualMismatch||!changed)return fail('host-pixel-mismatch',{changed,originalMismatch,actualMismatch});
 if(!real)for(let i=0;i<actual.length;i+=4)if(!same(actual,expected,i))priorMismatch++;
 if(priorMismatch)return fail('synthetic-exterior',{priorMismatch});
 return {stage:'proved-packaged-preview',ordinal,changed,originalMismatch,actualMismatch,priorMismatch,proof:proof.pixels,historicalOwned:proof.historicalOwned,source:unit.orig,target:unit.tr};
 }finally{await task.destroy();}
}`;
const bundle=(await build({stdin:{contents:independentSource,resolveDir:process.cwd(),loader:'js'},bundle:true,write:false,format:'esm',platform:'browser',external:['/legacy/build/pdf.mjs'],target:'chrome138'})).outputFiles[0].text;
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

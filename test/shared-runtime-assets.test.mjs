import test from 'node:test';import assert from 'node:assert/strict';
import {gzipSync} from 'node:zlib';import {createHash} from 'node:crypto';
import {splitSharedRuntime,validSharedRuntimeAssets} from '../scripts/shared-runtime-assets.mjs';
const H=x=>createHash('sha256').update(x).digest('hex'),p=gzipSync('packed model bytes'),ocr=gzipSync('packed OCR bytes'),app='globalThis.applicationStarted=true;',native='native worker bytes';
const html='<!doctype html><html lang="zh-Hant"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\' blob:; img-src blob: data:; connect-src blob:;"><template id="title-surprise-data">a</template><script>'+app+'</script><script type="application/octet-stream" data-native-pdf-worker="v1">'+native+'</script><script type="application/octet-stream" data-translation-worker>translation work</script><script type="application/octet-stream" data-resource="runtime.wasm">'+p.toString('base64')+'</script><template data-translation-assets-ready></template><script>globalThis.Tesseract={};</script>'+['worker.js','core.js','eng.gz','NOTICE.txt'].map(n=>'<script type="application/octet-stream" data-ocr="'+n+'">'+ocr.toString('base64')+'</script>').join('')+'<template data-ocr-assets-ready></template></html>';
test('three entry shell refers to common exact native code and single binary model/OCR content; no startup data or fake ready marker',()=>{
 const out=splitSharedRuntime(html),entries=out.entries;
 assert.ok(validSharedRuntimeAssets(out.assets));assert.equal(entries.get(H(app)+'.js').value.toString(),app);
 assert.deepEqual(entries.get(H(p)+'.bin').value,p);assert.deepEqual(entries.get(H(ocr)+'.bin').value,ocr);
 assert.equal(out.groups.ocr.length,4);assert.equal(Object.keys(out.assets).filter(n=>n===H(ocr)+'.bin').length,1);
 assert.doesNotMatch(out.html,/data-translation-assets-ready|data-ocr-assets-ready/u);
 assert.ok(!out.html.includes(p.toString('base64'))&&!out.html.includes(app));
 const boot=[...entries.values()].find(x=>x.name.endsWith('.js')&&x.name!==H(app)+'.js');assert.ok(boot.value.toString().includes(native));
 assert.match(out.html,/integrity="sha256-/u);assert.match(out.html,/referrerpolicy="no-referrer"/u);
 assert.throws(()=>splitSharedRuntime(html,{assetRoot:'https://wrong.example/assets/runtime/'}),/outside/u);
});

test('staged website has one exact shared store and explicit standalone download; docs staging and live readback pin all bytes',async()=>{
 const {mkdtemp,writeFile,readFile,rm}=await import('node:fs/promises'),{tmpdir}=await import('node:os'),{join}=await import('node:path');
 const {stagePages}=await import('../scripts/stage-pages.mjs');
 const {stagePinnedTranslatorRuntime}=await import('../scripts/stage-pinned-sop-runtime.mjs');
 const {verifyLiveSharedRuntime}=await import('../scripts/verify-live-shared-runtime.mjs');
 const dir=await mkdtemp(join(tmpdir(),'shared-production-runtime-'));
 try{
  const original=html.replace('<template id=', '<main>fixture</main><template id='),bundle=join(dir,'bundle.html'),site=join(dir,'site');
  await writeFile(bundle,original);await writeFile(join(dir,'sop-contextual-session-v1.mjs'),'export const proof=1;');
  await stagePages(bundle,site,'1'.repeat(40));
  const m=JSON.parse(await readFile(join(site,'build.json'),'utf8'));
  assert.equal(m.offline_html_sha256,H(original));assert.equal(await readFile(join(site,'offline.html'),'utf8'),original);
  for(const n of ['index.html','sop-pdf.html','sop-full.html']){
   const page=await readFile(join(site,n),'utf8');assert.equal([...page.matchAll(/assets\/runtime\/[a-f0-9]{64}\.js/g)].length,2);
   assert.doesNotMatch(page,/data-translation-assets-ready/u);assert.ok(!page.includes(p.toString('base64')));
   if(n==='index.html')assert.match(page,/href="offline.html" download/u);
   else assert.match(page,/connect-src blob: data: https:\/\/devilbats80224-pixel\.github\.io\/offline-manual-translator\/assets\/runtime\//u);
  }
  const fixture=async url=>{const name=new URL(url).pathname.split('/offline-manual-translator/')[1];const response=new Response(await readFile(join(site,name)));Object.defineProperty(response,'url',{value:url});return response;};
  await verifyLiveSharedRuntime(site,fixture);
  const copied=join(dir,'copy');await stagePinnedTranslatorRuntime({dest:copied,expectedRuntime:m,fetcher:fixture});
  assert.deepEqual(await readFile(join(copied,'offline.html')),await readFile(bundle));
  for(const name of Object.keys(m.shared_runtime_assets))assert.deepEqual(await readFile(join(copied,'assets/runtime',name)),await readFile(join(site,'assets/runtime',name)));
 }finally{await rm(dir,{recursive:true,force:true});}
});

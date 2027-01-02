import test from 'node:test';import assert from 'node:assert/strict';
import {gzipSync,gunzipSync} from 'node:zlib';import {createHash} from 'node:crypto';
import {splitSharedRuntime,validSharedRuntimeAssets} from '../scripts/shared-runtime-assets.mjs';
const H=x=>createHash('sha256').update(x).digest('hex'),p=gzipSync('packed model bytes'),ocr=gzipSync('packed OCR bytes'),app='globalThis.applicationStarted=true;',native='native worker bytes',workerVersion='a'.repeat(64),font=Buffer.from('OTTO fixture font source'),fontSha=H(font),fontScope='b'.repeat(64);
const fonts=['Regular','Bold'].map((role,i)=>'<script type="application/octet-stream" data-native-serif-font="'+role+'" data-native-serif-version="reviewed-native-serif-v1" data-native-serif-scope="'+fontScope+'" data-native-serif-alias="Test'+role+'" data-native-serif-weight="'+(i?700:400)+'" data-native-serif-sha="'+fontSha+'" data-native-serif-bytes="'+font.length+'">'+font.toString('base64')+'</script>').join('');
const html='<!doctype html><html lang="zh-Hant"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\' blob:; img-src blob: data:; connect-src blob:;"><template id="title-surprise-data">a</template><script>'+app+'</script><script type="application/octet-stream" data-native-pdf-worker="'+workerVersion+'">'+native+'</script>'+fonts+'<script type="application/octet-stream" data-translation-worker>translation work</script><script type="application/octet-stream" data-resource="runtime.wasm">'+p.toString('base64')+'</script><template data-translation-assets-ready></template><script>globalThis.Tesseract={};</script>'+['worker.js','core.js','eng.gz','NOTICE.txt'].map(n=>'<script type="application/octet-stream" data-ocr="'+n+'">'+ocr.toString('base64')+'</script>').join('')+'<template data-ocr-assets-ready></template></html>';
test('three entry shell refers to common exact native code and single binary model/OCR content; no startup data or fake ready marker',()=>{
 const out=splitSharedRuntime(html),entries=out.entries;
 assert.ok(validSharedRuntimeAssets(out.assets));assert.equal(entries.get(H(app)+'.js').value.toString(),app);
 assert.deepEqual(entries.get(H(p)+'.bin').value,p);assert.deepEqual(entries.get(H(ocr)+'.bin').value,ocr);
 assert.equal(out.groups.ocr.length,4);assert.equal(Object.keys(out.assets).filter(n=>n===H(ocr)+'.bin').length,1);
 assert.doesNotMatch(out.html,/data-translation-assets-ready|data-ocr-assets-ready/u);
 assert.ok(!out.html.includes(p.toString('base64'))&&!out.html.includes(app));
 const boot=[...entries.values()].find(x=>x.name.endsWith('.js')&&x.name!==H(app)+'.js');assert.ok(!boot.value.toString().includes(native)&&!boot.value.toString().includes('data-native-serif-font'));
 const n=out.groups['native-pdf'][0];assert.equal(n.kind,'gzip-utf8');assert.equal(n.decodedSHA,H(native));assert.equal(n.decodedBytes,Buffer.byteLength(native));assert.equal(gunzipSync(entries.get(n.name).value).toString(),native);
 assert.deepEqual(out.groups['native-fonts'].map(r=>r.attrs['data-native-serif-font']),['Regular','Bold']);assert.deepEqual(entries.get(fontSha+'.bin').value,font);
 assert.throws(()=>splitSharedRuntime(html.replace(fontSha,'c'.repeat(64))),/native font data/u);
 assert.match(out.html,/integrity="sha256-/u);assert.match(out.html,/referrerpolicy="no-referrer"/u);
 assert.throws(()=>splitSharedRuntime(html,{assetRoot:'https://wrong.example/assets/runtime/'}),/outside/u);
});

test('byte-oriented transport retains exact UTF-8 shell, native code and all binary assets across string boundaries',()=>{
 const extra=Buffer.alloc(65539,0xa7),payload=extra.toString('base64'),rich=html.replace('<template id="title-surprise-data">a','<template id="title-surprise-data">繁體中文😀').replace(p.toString('base64'),payload);
 const string=splitSharedRuntime(rich),byte=splitSharedRuntime(Buffer.from(rich));
 assert.deepEqual(byte,string);
 assert.deepEqual(byte.entries.get(H(extra)+'.bin').value,extra);
 assert.throws(()=>splitSharedRuntime(Buffer.from(rich.replace(payload,payload.slice(0,65532)+'AA=='+payload.slice(65536)))),/Invalid exact common/u);
});

test('actual pinned legacy converter is a single lazy same-site binary; malformed identity and duplication refuse',async()=>{
 const {readFile}=await import('node:fs/promises'),pins=(await import('../src/legacy-office-pins.json',{with:{type:'json'}})).default,name='assets/vendor/zrimo-legacy-office/index_bg.wasm',b=await readFile(new URL('../'+name,import.meta.url)),p=pins.files[name];
 assert.equal(H(b),p.sha256);assert.equal(b.length,p.bytes);
 const tag='<script type="application/octet-stream" data-legacy-office-wasm="'+p.sha256+'" data-legacy-office-bytes="'+p.bytes+'">'+b.toString('base64')+'</script>';
 const candidate=html.replace('<template data-translation-assets-ready>',tag+'<template data-translation-assets-ready>'),out=splitSharedRuntime(candidate),row=out.groups['legacy-office'][0];
 assert.equal(row.sha256,p.sha256);assert.equal(row.bytes,p.bytes);assert.deepEqual(out.entries.get(row.name).value,b);assert.ok(!out.html.includes(b.toString('base64'))&&!out.html.includes('data-legacy-office-assets-ready'));
 assert.throws(()=>splitSharedRuntime(candidate.replace(tag,tag+tag)),/Invalid native asset groups/u);
 assert.throws(()=>splitSharedRuntime(candidate.replace(tag,tag.replace(p.sha256,'0'.repeat(64)))),/Invalid exact legacy Office asset/u);
});

test('staged website has one exact shared store and explicit standalone download; docs staging and live readback pin all bytes',async()=>{
 const {mkdtemp,writeFile,readFile,rm,stat}=await import('node:fs/promises'),{join}=await import('node:path');
 const {stagePages}=await import('../scripts/stage-pages.mjs');
 const {stagePinnedTranslatorRuntime}=await import('../scripts/stage-pinned-sop-runtime.mjs');
 const {verifyLiveSharedRuntime}=await import('../scripts/verify-live-shared-runtime.mjs');
 const {offlineDownloadParts}=await import('../scripts/hosted-offline-download.mjs');
 const dir=await mkdtemp(join(process.cwd(),'.shared-production-runtime-'));
 try{
  const original=html.replace('<template id=', '<main>fixture</main><template id='),bundle=join(dir,'bundle.html'),site=join(dir,'site');
  await writeFile(bundle,original);await writeFile(join(dir,'sop-contextual-session-v1.mjs'),'export const proof=1;');
  await stagePages(bundle,site,'1'.repeat(40));
  const m=JSON.parse(await readFile(join(site,'build.json'),'utf8'));
  assert.equal(m.offline_html_sha256,H(original));assert.equal(m.offline_delivery,'assembled-v1');await assert.rejects(stat(join(site,'offline.html')),/ENOENT/);
  for(const n of ['index.html','sop-pdf.html','sop-full.html']){
   const page=await readFile(join(site,n),'utf8');assert.equal([...page.matchAll(/src="[^"]*assets\/runtime\/[a-f0-9]{64}\.js"/g)].length,2);
   assert.doesNotMatch(page,/data-translation-assets-ready/u);assert.ok(!page.includes(p.toString('base64')));
   if(n==='index.html')assert.match(page,/id="paperflow-offline-download"/u);
   else assert.match(page,/connect-src blob: data: https:\/\/devilbats80224-pixel\.github\.io\/offline-manual-translator\/assets\/runtime\//u);
  }
  const fixture=async url=>{const name=new URL(url).pathname.split('/offline-manual-translator/')[1];const response=new Response(await readFile(join(site,name)));Object.defineProperty(response,'url',{value:url});return response;};
  await verifyLiveSharedRuntime(site,fixture);
  const readRecipe=async root=>JSON.parse((await readFile(join(root,'index.html'),'utf8')).match(/<script type="application\/json" id="paperflow-offline-recipe">([^<]+)<\/script>/u)[1]);
  const assemble=async root=>{const pieces=[],recipe=await readRecipe(root);await offlineDownloadParts(recipe,{location:{origin:'https://devilbats80224-pixel.github.io'},crypto:globalThis.crypto,fetch:async url=>{const name=new URL(url).pathname.split('/offline-manual-translator/')[1];const response=new Response(await readFile(join(root,name)));Object.defineProperty(response,'url',{value:url});return response;},Response,Blob,DecompressionStream,btoa},()=>{},bytes=>pieces.push(bytes));return Buffer.concat(pieces);};
  assert.deepEqual(await assemble(site),Buffer.from(original));
  const copied=join(dir,'copy');await stagePinnedTranslatorRuntime({dest:copied,expectedRuntime:m,fetcher:fixture});
  await assert.rejects(stat(join(copied,'offline.html')),/ENOENT/);
  assert.deepEqual(await assemble(copied),await readFile(bundle));
  for(const name of Object.keys(m.shared_runtime_assets))assert.deepEqual(await readFile(join(copied,'assets/runtime',name)),await readFile(join(site,'assets/runtime',name)));
 }finally{await rm(dir,{recursive:true,force:true});}
});

test('assembled offline recipe reconstructs byte-for-byte from the one shared store; direct main remains supported',async()=>{
 const {mkdtemp,writeFile,readFile,rm,stat}=await import('node:fs/promises'),{join}=await import('node:path');
 const {stagePages}=await import('../scripts/stage-pages.mjs'),{stagePinnedTranslatorRuntime}=await import('../scripts/stage-pinned-sop-runtime.mjs'),{offlineDownloadParts}=await import('../scripts/hosted-offline-download.mjs'),{verifyLiveSharedRuntime}=await import('../scripts/verify-live-shared-runtime.mjs');
 const dir=await mkdtemp(join(process.cwd(),'.assembled-offline-'));
 try{
  const frame=gzipSync('actual frame payload'.repeat(900)),edition='b'.repeat(64),tag='<script type="application/octet-stream" data-core-frame-edition="'+edition+'">'+frame.toString('base64')+'</script>\n';
  const original=html.replace('<template id=', '<main>繁體中文😀</main><template id=').replace('</html>',tag+'</html>'),bundle=join(dir,'bundle.html'),site=join(dir,'site');
  await writeFile(bundle,original);await writeFile(join(dir,'sop-contextual-session-v1.mjs'),'export const proof=1;');
  await stagePages(bundle,site,'1'.repeat(40));
  const m=JSON.parse(await readFile(join(site,'build.json'),'utf8')),index=await readFile(join(site,'index.html'),'utf8');
  assert.equal(m.offline_html_sha256,H(original));assert.equal(m.offline_delivery,'assembled-v1');assert.equal(m.offline_html_bytes,Buffer.byteLength(original));
  await assert.rejects(stat(join(site,'offline.html')),/ENOENT/);
  assert.match(index,/id="paperflow-offline-download"/u);
  assert.ok(!index.includes(frame.toString('base64')));
  const recipe=JSON.parse(index.match(/<script type="application\/json" id="paperflow-offline-recipe">([^<]+)<\/script>/u)[1]);
  const sourceURL='https://devilbats80224-pixel.github.io',fixture=async url=>{const name=new URL(url).pathname.split('/offline-manual-translator/')[1];const response=new Response(await readFile(join(site,name)));Object.defineProperty(response,'url',{value:url});return response;};
  const env={location:{origin:sourceURL},crypto:globalThis.crypto,fetch:fixture,Response,Blob,DecompressionStream,btoa},out=[];
  await offlineDownloadParts(recipe,env,()=>{},bytes=>out.push(bytes));
  assert.deepEqual(Buffer.concat(out),Buffer.from(original));assert.equal(recipe.sha256,m.offline_html_sha256);
  const corrupted={...env,fetch:async url=>{const response=await fixture(url),bytes=new Uint8Array(await response.arrayBuffer());bytes[0]^=1;const changed=new Response(bytes);Object.defineProperty(changed,'url',{value:url});return changed;}},none=[];
  await assert.rejects(offlineDownloadParts(recipe,corrupted,()=>{},b=>none.push(b)),/指紋不符/u);assert.deepEqual(none,[]);
  const calls=[];await verifyLiveSharedRuntime(site,async url=>{calls.push(url);return fixture(url);},{primaryAlreadyAssigned:true});
  assert.equal(calls.length,new Set(calls).size);assert.equal(calls.filter(u=>u.includes('/assets/core-frames/')).length,Object.keys(m.shared_frame_assets).length);assert.equal(calls.filter(u=>u.includes('/assets/runtime/')).length,Object.keys(m.shared_runtime_assets).length);assert.ok(!calls.some(u=>u.endsWith('/index.html')));
  const copy=join(dir,'copy');await stagePinnedTranslatorRuntime({dest:copy,expectedRuntime:m,fetcher:fixture});
  assert.deepEqual(await readFile(join(copy,'build.json')),await readFile(join(site,'build.json')));
  await assert.rejects(stat(join(copy,'offline.html')),/ENOENT/);
  for(const name of Object.keys(m.shared_runtime_assets))assert.deepEqual(await readFile(join(copy,'assets/runtime',name)),await readFile(join(site,'assets/runtime',name)));
  for(const name of Object.keys(m.shared_frame_assets))assert.deepEqual(await readFile(join(copy,'assets/core-frames',name)),await readFile(join(site,'assets/core-frames',name)));
 }finally{await rm(dir,{recursive:true,force:true});}
});

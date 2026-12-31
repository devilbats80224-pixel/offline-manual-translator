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

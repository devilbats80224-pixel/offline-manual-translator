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

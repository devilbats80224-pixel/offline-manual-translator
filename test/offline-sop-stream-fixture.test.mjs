import test from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {offlineSopStreamFixture} from './offline-sop-stream-fixture.mjs';
import {localSopBundle} from '../scripts/stage-pages.mjs';

test('streaming mobile fixture serves byte-identical offline SOP policy transform and unchanged remainder',async()=>{
 const path='src/shell.html',original=await readFile(path,'utf8'),serve=await offlineSopStreamFixture(path);
 const server=createServer((_,res)=>void serve(res).catch(err=>res.destroy(err)));
 try{
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  const response=await fetch('http://127.0.0.1:'+server.address().port),buffer=Buffer.from(await response.arrayBuffer());
  assert.deepEqual(buffer,Buffer.from(localSopBundle(original)));
  assert.equal(Number(response.headers.get('content-length')),buffer.length);
 }finally{server.closeAllConnections();await new Promise(r=>server.close(r));}
});

test('hosted mobile fixture serves canonical Pages bridge and exact runtime and frame assets',async()=>{
 const {mkdtemp,writeFile,rm}=await import('node:fs/promises');
 const {join}=await import('node:path');const {gzipSync}=await import('node:zlib');const {createHash}=await import('node:crypto');
 const {hostedSopFixture}=await import('./offline-sop-stream-fixture.mjs');const {stagePages}=await import('../scripts/stage-pages.mjs');
 const dir=await mkdtemp(join(process.cwd(),'.sop-stream-fixture-')),path=join(dir,'offline.html'),out=join(dir,'pages');
 let fixture;
 const server=createServer((q,res)=>q.url==='/sop-pdf.html'?fixture.serveBundle(res):fixture.isAsset(q.url)?fixture.serveAsset(q.url,res):res.writeHead(404).end());
 try{
  await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
  const packed=gzipSync('振動元件原圖'),edition='a'.repeat(64),assetTag='<script type="application/octet-stream" data-core-frame-edition="'+edition+'">'+packed.toString('base64')+'</script>';
  const html='<!doctype html><html lang="zh-Hant"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\' blob:; img-src blob: data:; connect-src blob:;"><main><template id="title-surprise-data">a</template></main>'+assetTag+'<script>globalThis.booted=true;</script><script type="application/octet-stream" data-translation-worker>translation work</script><script type="application/octet-stream" data-resource="runtime.wasm">'+packed.toString('base64')+'</script><template data-translation-assets-ready></template>'+['worker.js','core.js','eng.gz'].map(n=>'<script type="application/octet-stream" data-ocr="'+n+'">'+packed.toString('base64')+'</script>').join('')+'<template data-ocr-assets-ready></template></html>';
  await writeFile(path,html);await writeFile(join(dir,'sop-contextual-session-v1.mjs'),'export {};');
  fixture=await hostedSopFixture(path,base);await stagePages(path,out,'a'.repeat(40),{assetRoot:base+'/offline-manual-translator/assets/core-frames/'});
  const actual=Buffer.from(await(await fetch(base+'/sop-pdf.html')).arrayBuffer());assert.deepEqual(actual,await readFile(join(out,'sop-pdf.html')));
  const m=JSON.parse(await readFile(join(out,'build.json'),'utf8'));
  assert.equal(m.offline_delivery,'assembled-v1');
  const root=await readFile(join(out,'index.html'),'utf8'),recipe=JSON.parse(root.match(/<script type="application\/json" id="paperflow-offline-recipe">([^<]+)<\/script>/u)[1]);
  assert.equal(recipe.sha256,m.offline_html_sha256);
  const rootOnly=[];
  for(const [folder,assets] of [['core-frames',m.shared_frame_assets],['runtime',m.shared_runtime_assets]])for(const name of Object.keys(assets)){
   const route='/offline-manual-translator/assets/'+folder+'/'+name,bytes=await readFile(join(out,'assets',folder,name));
   if(fixture.isAsset(route)){assert.deepEqual(Buffer.from(await(await fetch(base+route)).arrayBuffer()),bytes);continue;}
   // The complete offline download recipe adds literal syntax chunks to the
   // root site. The SOP-only bridge does not request those and must not build
   // a second complete offline recipe solely for its test fixture.
   assert.equal(folder,'runtime');
   assert.ok(recipe.parts.some(part=>part.path==='assets/'+folder+'/'+name&&part.wireSHA===createHash('sha256').update(bytes).digest('hex')&&part.wireBytes===bytes.length));
   assert.equal(actual.toString('utf8').includes(name),false);
   assert.equal((await fetch(base+route)).status,404);
   rootOnly.push(name);
  }
  assert.ok(rootOnly.length>0,'verify root-only reconstruction chunks separately from the SOP bridge');
  assert.equal((await fetch(base+'/offline-manual-translator/assets/runtime/not-pinned.js')).status,404);
 }finally{server.closeAllConnections();await new Promise(r=>server.close(r));await rm(dir,{recursive:true,force:true});}
});

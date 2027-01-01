// Small authored transport fixture: no model inference or user files.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {gzipSync} from 'node:zlib';
import {createServer} from 'node:http';
import {createReadStream} from 'node:fs';
import {mkdtemp,readFile,writeFile,rm,stat,rename} from 'node:fs/promises';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {chromium,webkit,devices} from '@playwright/test';
import {stagePages} from '../scripts/stage-pages.mjs';
import {stagedSharedPaths,serveStagedShared} from './hosted-shared-assets.mjs';
const H=x=>createHash('sha256').update(x).digest('hex'),bin=gzipSync('test public bytes'),frame=gzipSync('frame exact'.repeat(1600)),prefix='/offline-manual-translator/';
const original='<!doctype html><html lang="zh-Hant"><head><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\' blob:; img-src blob: data:; connect-src blob:;"><title>offline fixture</title></head><body><main>繁中離線測試😀</main><template id="title-surprise-data">a</template><script>window.offlineOriginalStarted=true;</script><script type="application/octet-stream" data-translation-worker>worker</script><script type="application/octet-stream" data-resource="runtime.wasm">'+bin.toString('base64')+'</script><template data-translation-assets-ready></template><script>window.Tesseract={};</script>'+['worker.js','core.js','eng.gz'].map(n=>'<script type="application/octet-stream" data-ocr="'+n+'">'+bin.toString('base64')+'</script>').join('')+'<template data-ocr-assets-ready></template><script type="application/octet-stream" data-core-frame-edition="'+'a'.repeat(64)+'">'+frame.toString('base64')+'</script>\n</body></html>';
const dir=await mkdtemp(join(process.cwd(),'.assembled-offline-browser-')),site=join(dir,'site'),bundle=join(dir,'original.html');
let browser,server;
try{
 await writeFile(bundle,original);await writeFile(join(dir,'sop-contextual-session-v1.mjs'),'export const synthetic=1;');
 server=createServer(async(q,r)=>{if(paths&&serveStagedShared(paths,site,q,r))return;if(q.method!=='GET'||q.url!==prefix)return r.writeHead(404).end();const file=join(site,'index.html');r.writeHead(200,{'content-type':'text/html;charset=utf-8','content-length':(await stat(file)).size});createReadStream(file).pipe(r);});
 let paths;await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
 await stagePages(bundle,site,'1'.repeat(40),{assetRoot:base+prefix+'assets/core-frames/'});
 const manifest=JSON.parse(await readFile(join(site,'build.json'),'utf8'));paths=stagedSharedPaths(manifest);
 assert.equal(manifest.offline_delivery,'assembled-v1');await assert.rejects(stat(join(site,'offline.html')),/ENOENT/u);
 const ios=process.argv.includes('--ios-webkit');
 browser=await (ios?webkit.launch():chromium.launch({executablePath:process.env.CHROME_PATH,args:['--disable-background-networking','--disable-component-update']}));
 for(const profile of ios?['ios-webkit']:['desktop','android']){
  const ctx=await browser.newContext({...profile==='android'?devices['Pixel 7']:ios?devices['iPhone 13']:{},acceptDownloads:true,serviceWorkers:'block'});const errors=[],external=[],p=await ctx.newPage();let namedPath=null;
  try{
   p.on('pageerror',e=>errors.push(e.message));
   await ctx.route(/^https?:/u,r=>{const url=new URL(r.request().url());if(url.origin===base&&r.request().method()==='GET')return r.continue();external.push(url.origin);return r.abort();});
   await p.goto(base+prefix);
   const dl=await Promise.all([p.waitForEvent('download',{timeout:20000}),p.locator('#paperflow-offline-download').click()]).then(x=>x[0]);
   const mode=await p.locator('#paperflow-offline-progress').getAttribute('data-download-mode');assert.ok(['opfs','blob'].includes(mode));const bytes=await readFile(await dl.path());assert.equal(H(bytes),manifest.offline_html_sha256);assert.deepEqual(bytes,Buffer.from(original));assert.equal(dl.suggestedFilename(),'維修手冊_離線翻譯.html');
   const downloaded=await dl.path();namedPath=downloaded+'.html';await rename(downloaded,namedPath);await ctx.setOffline(true);await p.goto(pathToFileURL(namedPath).href);assert.equal(await p.evaluate(()=>window.offlineOriginalStarted),true);assert.deepEqual(external,[]);assert.deepEqual(errors,[]);
   console.log(JSON.stringify({profile,mode,bytes:bytes.length,sha256:H(bytes),standalone:true,outward:external.length}));
  }finally{await ctx.close();if(namedPath)await rm(namedPath,{force:true});}
 }
}finally{await browser?.close();if(server){server.closeAllConnections();await new Promise(r=>server.close(r));}await rm(dir,{recursive:true,force:true});}

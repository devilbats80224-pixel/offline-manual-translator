// Real locked browser parity before one selected material Preview; no raw
// sources or pixels leave this process. Existing installed tools only.
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {build} from 'esbuild';
import {chromium} from '@playwright/test';
const lock=JSON.parse(await readFile('package-lock.json','utf8'));assert.equal(lock.packages['node_modules/pdfjs-dist'].version,'6.5.438');
const bundle=await build({entryPoints:['test/native-ordinary-direct-glyph-browser-entry.mjs'],bundle:true,platform:'browser',format:'iife',target:'chrome138',loader:{'.wasm':'binary'},define:{'import.meta.url':'location.href'},write:false,logLevel:'silent'});assert.equal(bundle.outputFiles.length,1);
const files=new Map([['/',['text/html; charset=utf-8',Buffer.from('<!doctype html><meta charset="utf-8"><script defer src="/probe.js"></script>')]],['/probe.js',['text/javascript; charset=utf-8',bundle.outputFiles[0].contents]]]);
const server=createServer((q,r)=>{const item=q.method==='GET'&&files.get(q.url);if(!item)return r.writeHead(404).end();r.writeHead(200,{'Content-Type':item[0],'Cache-Control':'no-store'}).end(item[1]);});await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port;
let browser,ctx,outward=0,errors=0;
try{
 browser=await chromium.launch({headless:true,args:['--disable-background-networking'],timeout:20000});ctx=await browser.newContext({serviceWorkers:'block'});
 await ctx.route(/^https?:/u,route=>{const u=new URL(route.request().url());if(u.origin===url&&files.has(u.pathname)&&!u.search)return route.continue();outward++;return route.abort();});
 await ctx.routeWebSocket('**/*',async s=>{outward++;await s.close();});
 const p=await ctx.newPage();p.on('pageerror',()=>errors++);await p.goto(url+'/',{waitUntil:'load',timeout:45000});await p.waitForFunction(()=>typeof globalThis.runOrdinaryDirectGlyphParity==='function',null,{timeout:30000});
 let timeout;const result=await Promise.race([p.evaluate(()=>globalThis.runOrdinaryDirectGlyphParity()),new Promise(r=>timeout=setTimeout(()=>r({ok:false,stage:'actual-browser-timeout'}),90000))]);clearTimeout(timeout);
 console.log(JSON.stringify({result,outward,errors}));assert.equal(result.ok,true);assert.equal(outward+errors,0);assert.equal(result.proofRows.length,2);assert.ok(result.proofRows.every(q=>q.exact&&q.source>0&&q.target>0));assert.equal(result.saveVerified,false);
}finally{await ctx?.close();await browser?.close();await new Promise(r=>server.close(r));}

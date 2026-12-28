import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createServer} from 'node:http';
import {build} from 'esbuild';
import {chromium} from '@playwright/test';
const lock=JSON.parse(await readFile('package-lock.json','utf8'));assert.equal(lock.packages['node_modules/pdfjs-dist'].version,'6.5.438');
const bundle=await build({entryPoints:['test/adaptive-optical-direct-raster-browser-entry.mjs'],bundle:true,platform:'browser',format:'iife',target:'chrome138',loader:{'.wasm':'binary'},define:{'import.meta.url':'location.href'},write:false,logLevel:'silent'});
assert.equal(bundle.outputFiles.length,1);
const server=createServer((q,r)=>{if(q.method==='GET'&&q.url==='/'){r.writeHead(200,{'Content-Type':'text/html'});r.end('<!doctype html><meta charset=utf-8><script defer src="/probe.js"></script>');}else if(q.method==='GET'&&q.url==='/probe.js'){r.writeHead(200,{'Content-Type':'text/javascript'});r.end(bundle.outputFiles[0].contents);}else r.writeHead(404).end();});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port+'/';
let browser,ctx,outward=0,errors=0;try{browser=await chromium.launch({headless:true,args:['--disable-background-networking']});ctx=await browser.newContext({serviceWorkers:'block',deviceScaleFactor:1});await ctx.route(/^https?:/u,r=>{if([url,url+'probe.js',url+'favicon.ico'].includes(r.request().url())&&r.request().method()==='GET')return r.continue();outward++;return r.abort();});await ctx.routeWebSocket('**/*',async s=>{outward++;await s.close();});const page=await ctx.newPage();page.on('pageerror',()=>errors++);await page.goto(url,{waitUntil:'load',timeout:30000});const result=await page.evaluate(()=>globalThis.runAdaptiveDirectRasterParity());console.log(JSON.stringify({...result,outward,errors}));assert.equal(outward+errors,0);assert.equal(result.rows.length,16);assert.ok(result.rows.every(r=>r.equal),'direct optical raster not byte-exact: retain isolated PDF fallback');assert.ok(result.unsupportedHeld&&result.rawMutationHeld);}finally{await ctx?.close();await browser?.close();await new Promise(r=>server.close(r));}

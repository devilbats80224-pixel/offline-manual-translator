// Exact packaged browser boot / cold profile readback only. No PDF upload,
// renderer, translation provider, export or source data.
import assert from 'node:assert/strict';
import {createReadStream,statSync} from 'node:fs';
import {createServer} from 'node:http';
import {chromium,webkit,devices} from '@playwright/test';
import {verifyContextualBackfillBoot} from './contextual-backfill-browser-proof.mjs';
const profile=process.argv[2]??'android-chromium',ios=profile==='ios-webkit',android=profile==='android-chromium';
if(!['desktop','ios-webkit','android-chromium'].includes(profile))throw Error('unsupported browser profile');
const file=process.env.PAPERFLOW_TEST_HTML??'dist/維修手冊_離線翻譯.html',bytes=statSync(file).size;
const server=createServer((q,r)=>{if(q.method!=='GET'||q.url!=='/')return r.writeHead(404).end();r.writeHead(200,{'Content-Type':'text/html;charset=utf-8','Content-Length':bytes,'Cache-Control':'no-store'});createReadStream(file).pipe(r);});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const link='http://127.0.0.1:'+server.address().port+'/';let browser;
try{
 browser=await (ios?webkit:chromium).launch(ios?{}:{executablePath:process.env.CHROME_PATH});
 const context=await browser.newContext({...ios?devices['iPhone 13']:android?devices['Pixel 7']:{},serviceWorkers:'block'});
 let outside=0;await context.route(/^https?:/u,r=>r.request().isNavigationRequest()&&r.request().url()===link?r.continue():(outside++,r.abort()));
 let page=await context.newPage();await page.goto(link,{timeout:90000});
 const initial=await verifyContextualBackfillBoot(page,{fresh:true});await page.close();page=await context.newPage();await page.goto(link,{timeout:90000});
 const cold=await verifyContextualBackfillBoot(page,{fresh:false});assert.equal(cold.revision,initial.revision);assert.equal(outside,0);
 console.log(JSON.stringify({stage:'verified-contextual-history-boot-cold-readback',profile,initial,cold,additionalWrites:0,networkRequests:outside,pdfOpened:false,saveVerified:false}));
}finally{await browser?.close();server.closeAllConnections();await new Promise(r=>server.close(r));}

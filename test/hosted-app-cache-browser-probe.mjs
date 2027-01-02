// Direct browser cache diagnosis for the exact existing content-addressed
// application bytes. Does not execute application code or read a document.
import {createServer} from 'node:http';
import {createReadStream} from 'node:fs';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {createGzip,gzipSync} from 'node:zlib';
import {chromium} from '@playwright/test';
import {publicAppCachePolicy} from '../src/public-app-cache.mjs';
import {exactHostedAppObjectURL} from '../scripts/hosted-app-bootstrap.mjs';
const asset=process.argv[2];if(!asset)throw Error('Path to existing exact application asset required');
const sha=createHash('sha256');for await(const bytes of createReadStream(asset))sha.update(bytes);
const digest=sha.digest('hex');if(!asset.endsWith('/'+digest+'.js'))throw Error('Existing application asset hash mismatch');
const integrity='sha256-'+Buffer.from(digest,'hex').toString('base64'),route='/offline-manual-translator/assets/runtime/'+digest+'.js';
let requests=[],retry=true,mode='stream',compressed=null;const server=createServer((q,r)=>{
 if(q.url==='/'||q.url==='/length'){return r.writeHead(200,{'content-type':'text/html','cache-control':'no-cache'}).end('<!doctype html><body>cache probe</body>');}
 if(q.url!==route)return r.writeHead(404).end();
 requests.push({mode,cacheControl:q.headers['cache-control']??null,pragma:q.headers.pragma??null,acceptEncoding:q.headers['accept-encoding']??null,status:retry?503:200});
 if(retry){retry=false;return r.writeHead(503).end();}
 const h={'content-type':'text/javascript','cache-control':'public, max-age=31536000, immutable','content-encoding':'gzip'};
 if(mode==='length')return r.writeHead(200,{...h,'content-length':compressed.length,'vary':'Accept-Encoding'}).end(compressed);
 r.writeHead(200,h);createReadStream(asset).pipe(createGzip({level:6})).pipe(r);
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;
try{
 browser=await chromium.launch({executablePath:process.env.CHROME_PATH});
 const base='http://127.0.0.1:'+server.address().port,config={appURL:base+route,appIntegrity:integrity};
 async function probe(modeName){
  requests=[];retry=true;mode=modeName;
  const context=await browser.newContext({serviceWorkers:'block'});try{
   const p=await context.newPage();await p.goto(base+'/',{waitUntil:'load'});
   const fetcher=async retry=>p.evaluate(async({code,cacheCode,retry,config})=>{try{const fn=(0,eval)('('+code+')'),url=await fn(config,retry,globalThis,(0,eval)('('+cacheCode+')'));URL.revokeObjectURL(url);return {ok:true,resource:performance.getEntriesByName(config.appURL).at(-1)?.toJSON()??null};}catch(error){return {ok:false,reason:String(error?.message)};}},{code:exactHostedAppObjectURL.toString(),cacheCode:publicAppCachePolicy.toString(),retry,config});
   const bad=await fetcher(false),good=await fetcher(true);await p.waitForFunction(async url=>!!await (await caches.open('paperflow.public-app.v1')).match(url),config.appURL,{timeout:5000});await p.reload({waitUntil:'load'});const warm=await fetcher(false);
   console.log(JSON.stringify({modeName,bad,good,warm,requests}));
   if(bad.ok||!good.ok||!warm.ok)throw Error('App cache probe failed at actual fetch');
   if(requests.length!==2)throw Error('Warm transport occurred');await p.evaluate(async url=>{await (await caches.open('paperflow.public-app.v1')).put(url,new Response('corrupted synthetic cache'));},config.appURL);await p.reload({waitUntil:'load'});const recovered=await fetcher(false);if(!recovered.ok||requests.length!==3)throw Error('Corrupt cache recovery failed');console.log(JSON.stringify({modeName,corruptRecovered:recovered.ok,requests:requests.length}));return 2;
  }finally{await context.close();}
 }
 const streamed=await probe('stream');
 // Only probe framing alternative if the existing path really transfers.
 if(streamed!==2){compressed=gzipSync(await readFile(asset),{level:6});await probe('length');}
}finally{await browser?.close();server.closeAllConnections();await new Promise(r=>server.close(r));}

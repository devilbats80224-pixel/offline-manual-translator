import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createServer} from 'node:http';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';

// Exercise the same request handler used by the physical full-origin-clear
// fixture without starting a browser or opening any user profile/data.
test('full-origin-clear fixture serves only the two exact public JSON imports',async()=>{
 const source=fileURLToPath(new URL('../src/',import.meta.url));
 const script=await readFile(new URL('./local-backup-full-origin-clear-browser.mjs',import.meta.url),'utf8');
 const from=script.indexOf('const server=createServer('),to=script.indexOf("server.listen(0,'127.0.0.1')",from);
 assert.ok(from>=0&&to>from);
 const actual=new Function('createServer','readFile','join','source','token','names',script.slice(from,to)+'return server;');
 const server=actual(createServer,readFile,join,source,'synthetic-unreachable-token',new Set());
 try{
  await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve);});
  const origin='http://127.0.0.1:'+server.address().port;
  for(const asset of ['public-technical-phrase-pack.json','public-reconstructed-body-catalog.json']){
   const response=await fetch(origin+'/src/'+asset);
   assert.equal(response.status,200,asset+' must be available to the actual browser module graph');
   assert.equal(response.headers.get('content-type'),'application/json');
   assert.deepEqual(Buffer.from(await response.arrayBuffer()),await readFile(join(source,asset)));
   assert.equal((await fetch(origin+'/src/'+asset,{method:'POST'})).status,404);
  }
  for(const asset of ['unknown.json','naer-approved-maintenance-evidence.json','raster-wordmark-allowlist.json'])
   assert.equal((await fetch(origin+'/src/'+asset)).status,404);
 }finally{server.closeAllConnections();await new Promise(resolve=>server.close(resolve));}
});

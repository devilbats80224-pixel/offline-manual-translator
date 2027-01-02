import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {createServer} from 'node:http';
import {once} from 'node:events';
import {build} from 'esbuild';
import {chromium} from '@playwright/test';
import {coreDraftCataloguePlugin} from '../scripts/core-draft-catalog-pack.mjs';
const root=process.argv[2]??'model-cache',pins=JSON.parse(await readFile(new URL('../assets.sha256.json',import.meta.url))),assets=new Map();
for(const name of ['tokenizer.json','tokenizer_config.json','config.json','native-source-tokenizer.json']){const raw=await readFile(name==='native-source-tokenizer.json'?new URL('../assets/native-marian-source-v1.json',import.meta.url):root+'/'+name);assert.equal(createHash('sha256').update(raw).digest('hex'),pins[name]);assets.set('/asset/'+name,raw);}
const compiled=(await build({entryPoints:['test/positive-native-choice-browser-entry.mjs'],bundle:true,write:false,minify:true,format:'esm',platform:'browser',loader:{'.wasm':'binary'},plugins:[coreDraftCataloguePlugin()]})).outputFiles[0].contents;
const server=createServer((q,r)=>{if(q.method!=='GET')return r.writeHead(404).end();if(q.url==='/')return r.end('<!doctype html>');if(q.url==='/entry.mjs')return r.writeHead(200,{'content-type':'text/javascript'}).end(compiled);const raw=assets.get(q.url);return raw?r.end(raw):r.writeHead(404).end();});server.listen(0,'127.0.0.1');await once(server,'listening');const base='http://127.0.0.1:'+server.address().port;let browser;
try{browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{});const context=await browser.newContext({serviceWorkers:'block'});let outbound=0;await context.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():(outbound++,r.abort()));const page=await context.newPage();await page.goto(base+'/');const result=await page.evaluate(async()=>await(await import('/entry.mjs')).run());assert.equal(result.knownGeneratorCalls,0);assert.equal(result.invalidRemainderHeld,true);assert.equal(result.shape,65001);assert.equal(outbound,0);console.log(JSON.stringify({stage:'positive-native-choice-real-browser',...result,outbound,exactAssetCount:assets.size}));}finally{await browser?.close();server.closeAllConnections();server.close();}

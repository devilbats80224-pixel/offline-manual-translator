// Explicit optional live supplier source acceptance. Runs only when invoked;
// no model, corpus, external user document or build. Real browser CORS path.
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {once} from 'node:events';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {chromium,webkit} from '@playwright/test';
const profile=process.argv[2],engine=profile==='webkit'?webkit:chromium;
assert(['chromium','webkit'].includes(profile),'Specify explicit real browser engine');
const modules=['public-catalog.mjs','public-catalog-product-types.mjs','bounded-source-sha.mjs'];
const files=new Map(await Promise.all(modules.map(async name=>['/'+name,await readFile(new URL('../src/'+name,import.meta.url))])));
const server=createServer((req,res)=>req.method==='GET'&&req.url==='/'?res.writeHead(200,{'content-type':'text/html'}).end('<!doctype html><title>Official catalogue live test</title>'):req.method==='GET'&&files.has(req.url)?res.writeHead(200,{'content-type':'text/javascript'}).end(files.get(req.url)):res.writeHead(404).end());
server.listen(0,'127.0.0.1');await once(server,'listening');const origin='http://127.0.0.1:'+server.address().port;
let browser;
try{
 browser=await engine.launch(profile==='chromium'&&process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{});
 const c=await browser.newContext({serviceWorkers:'block'});
 const events=[],details=[],pending=[],allowed=new Set(['HT4500-DM1','HT4500-DM2']);
 // Only the known official catalogue's typed, public SKU requests are sent.
 await c.route(/^https?:/u,r=>{
  const q=r.request(),u=new URL(q.url());if(q.method()==='GET'&&u.origin===origin&&(!q.postData()))return r.continue();
  if(q.method()!=='GET'||q.postData()||u.origin!=='https://www.foamtecintlwcc.com')return r.abort();
  if(u.pathname==='/wp-json/wp/v2/search'&&allowed.has(u.searchParams.get('search'))&&u.searchParams.get('per_page')==='30'&&u.searchParams.get('_fields')==='id,title,url,subtype'&&u.searchParams.size===3)return r.continue();
  if(/^\/wp-json\/wp\/v2\/product\/\d+$/u.test(u.pathname)&&u.searchParams.get('_fields')==='id,link,title,content'&&u.searchParams.size===1)return r.continue();
  return r.abort();
 });
 c.on('response',r=>{const u=new URL(r.url());if(u.hostname!=='www.foamtecintlwcc.com')return;events.push({path:u.pathname,status:r.status(),allowOrigin:r.headers()['access-control-allow-origin']??null});
  if(/^\/wp-json\/wp\/v2\/product\/\d+$/u.test(u.pathname))pending.push((async()=>{try{const raw=await r.body(),data=JSON.parse(raw.toString()),description=data.content?.rendered;details.push({id:data.id,sku:data.title?.rendered,bodySHA:createHash('sha256').update(raw).digest('hex'),descSHA:typeof description==='string'?createHash('sha256').update(description).digest('hex'):null,markup:typeof description==='string'&&description.length<=4096?description:null});}catch{details.push({path:u.pathname,readback:false});}})());
 });
 const p=await c.newPage();await p.goto(origin+'/');
 const result=await p.evaluate(async ()=>{
  const {searchPublicCatalog,renderablePublicRows,applyCatalogFacts,publicCatalogKey}=await import('/public-catalog.mjs');
  const sku1='HT4500-DM1',sku2='HT4500-DM2';
  const begin=performance.now(),hits=await Promise.allSettled([sku1,sku2].map(sku=>searchPublicCatalog({sku,approved:true})));
  const rows=hits.flatMap(x=>x.status==='fulfilled'&&x.value?[x.value]:[]);
  const sturdy=renderablePublicRows(rows);localStorage.setItem(publicCatalogKey,JSON.stringify(sturdy));
  const scoped=(sku,family)=>applyCatalogFacts(new Map(),[{units:[{text:'Foamtec International'},{text:sku+' Scrub'+family+' Maintenance Kit'}]}],rows).get(sku.toLowerCase())??null;
  return {elapsedMs:Math.round(performance.now()-begin),results:hits.map(x=>x.status==='fulfilled'?(x.value?{sku:x.value.sku,kind:x.value.kind,family:x.value.family,scope:x.value.scope,zh:x.value.zh,source:x.value.source,sourceSHA:x.value.sourceSHA,sourceRecordSHA:x.value.sourceRecordSHA,productId:x.value.productId}:null):{error:x.reason?.name??'Error'}),portable:renderablePublicRows(rows).length,matching:[scoped(sku1,'PAD'),scoped(sku2,'DISK')],mismatched:[scoped(sku1,'DISK'),scoped(sku2,'PAD')]};
 });
 await Promise.allSettled(pending);await p.reload();const restored=await p.evaluate(async()=>{const {renderablePublicRows,publicCatalogKey}=await import('/public-catalog.mjs');return renderablePublicRows(JSON.parse(localStorage.getItem(publicCatalogKey)||'[]')).map(x=>({sku:x.sku,family:x.family,sourceRecordSHA:x.sourceRecordSHA}));});
 console.log(JSON.stringify({profile,source:files.size,codeSHA:[...files].map(([name,b])=>[name,createHash('sha256').update(b).digest('hex')]),events,details,restored,...result}));
 assert.equal(result.results[0]?.family,'PAD');assert.equal(result.results[1]?.family,'DISK');assert.equal(result.portable,2);assert.equal(restored.length,2);assert(restored.every(r=>result.results.some(x=>x?.sku===r.sku&&x.family===r.family&&x.sourceRecordSHA===r.sourceRecordSHA)));
 assert.match(result.matching[0],/研磨墊保養套組/u);assert.match(result.matching[1],/研磨盤保養套組/u);assert.deepEqual(result.mismatched,[null,null]);
 assert.equal(events.length,4);assert(events.every(e=>e.status===200&&(e.allowOrigin===origin||e.allowOrigin==='*')));
 await c.close();
}finally{await browser?.close();server.closeAllConnections();await new Promise(resolve=>server.close(resolve));}

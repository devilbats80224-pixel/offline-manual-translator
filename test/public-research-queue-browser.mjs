import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {once} from 'node:events';
import {build} from 'esbuild';
import {chromium,webkit,devices} from '@playwright/test';

const profile=process.argv[2]??'desktop',ios=profile==='ios-webkit';
const registered=[
 '4f74d88ed8030adbb936d67c044069529dcc050c03f96acb92bef320d00b4e5f',
 '0aa5585ccffa3e70552d4dbcc369b586236a35f64cf7c2db72a8575f43b1ff5a',
 '165a2166ea9a43845734524ad03aeea8474becbdb2cded4d0d540d30cae1e48b',
];
const terms=['defect analysis','defect classification','defect inspection','defect reduction','vacuum seal'];
const generic='Inspect the graphite electrode in the oxide etch chamber.';
const code=await build({stdin:{resolveDir:process.cwd(),contents:`
 import {initPublicCatalog} from './src/public-catalog-ui.mjs';
 import {preflightPublicMaintenanceQueries} from './src/public-excerpt-research.mjs';
 const nodes=new Map();
 const get=id=>{if(!nodes.has(id)){const n=document.createElement(id==='public-auto'?'input':'div');n.id=id;document.body.append(n);nodes.set(id,n);}return nodes.get(id);};
 window.research={ui:initPublicCatalog(get),preflightPublicMaintenanceQueries};
`},bundle:true,format:'iife',platform:'browser',write:false,minify:true});
const body='<html><meta charset="utf-8"><body><script>'+code.outputFiles[0].text.replace(/<\/script/giu,'<\\/script')+'</script></body></html>';
const server=createServer((q,r)=>{
 if(q.url!=='/'||q.method!=='GET')return r.writeHead(404).end();
 r.writeHead(200,{'content-type':'text/html;charset=utf-8','cache-control':'no-store'}).end(body);
});
server.listen(0,'127.0.0.1');await once(server,'listening');
const origin='http://127.0.0.1:'+server.address().port+'/';
let browser;
try{
 browser=await (ios?webkit:chromium).launch(ios?{}:{executablePath:process.env.CHROME_PATH});
 const context=await browser.newContext({...ios?devices['iPhone 13']:profile==='android-chromium'?devices['Pixel 7']:{},serviceWorkers:'block'});
 let release,started;
 const gate=new Promise(r=>{release=r;}), first=new Promise(r=>{started=r;});
 const requests=[];
 await context.route(/^https?:/u,async route=>{
  const req=route.request(),u=new URL(req.url());
  if(req.isNavigationRequest()&&req.url()===origin)return route.continue();
  assert.equal(u.origin,'https://api.crossref.org');
  assert.equal(u.pathname,'/works');assert.equal(req.method(),'GET');
  assert.equal(req.postData(),null);assert.equal((await req.allHeaders()).referer,undefined);
  requests.push(u.searchParams.get('query.bibliographic'));started();await gate;
  await route.fulfill({contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:'{"message":{"items":[]}}'});
 });
 const page=await context.newPage();await page.goto(origin);
 await page.evaluate(({registered,terms,generic})=>{
  const {ui,preflightPublicMaintenanceQueries}=window.research;
  let online=true;
  Object.defineProperty(navigator,'onLine',{get:()=>online,configurable:true});
  const sections=[{units:[...terms.map(x=>({text:'Semiconductor plasma etch chamber '+x+' inspection.'})),{text:generic}]}];
  const inputs=registered.flatMap(documentDigest=>preflightPublicMaintenanceQueries(documentDigest,sections));
  if(inputs.length!==15)throw Error('Expected 15 qualified typed requests; actual '+inputs.length);
  window.pending=Promise.all([...inputs.map(input=>ui.searchExcerpt(input)),
   ui.searchExcerpt({documentDigest:registered[2],sections,page:1,text:generic}),
   ui.searchExcerpt({...inputs[0],documentDigest:'0'.repeat(64)})]);
  window.setOffline=()=>{online=false;};
  window.setOnline=()=>{online=true;window.dispatchEvent(new Event('online'));};
 },{registered,terms,generic});
 await Promise.race([first, new Promise((_,r)=>{const t=setTimeout(()=>r(Error('no first queue request')),4000);t.unref?.();})]);
 await page.evaluate(()=>window.setOffline());
 release();
 await page.waitForFunction(()=>document.querySelector('#public-excerpt-status').textContent.includes('等網路恢復'),null,{timeout:4000});
 assert.equal(requests.length,1,'only one active public request and offline queue remains pending');
 await page.evaluate(()=>window.setOnline());
 await page.evaluate(()=>window.pending);
 assert.equal(requests.length,16,'expected 15 typed and 1 generic; actual '+requests.length);
 assert.ok(requests.indexOf(generic)>=0&&requests.slice(requests.indexOf(generic)+1).some(q=>q!==generic),'generic source is independently dispatched while typed work remains');
 console.log('Verified public lookup queue drains 15 typed + 1 generic after reconnect: '+profile);
}finally{await browser?.close();server.closeAllConnections();await new Promise(r=>server.close(r));}

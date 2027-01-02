import {manufacturerDetailGrants,exactNamedLookupRequests} from './approved-named-public-lookup-receipt.mjs';
import {installFixtureTranslationReply} from './fixture-translation-worker-protocol.mjs';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {createReadStream} from 'node:fs';
import {once} from 'node:events';
import {zipSync,strToU8} from 'fflate';
import {chromium,webkit,devices} from '@playwright/test';
const profile=process.argv[2]??'desktop';
const generic='vacuum chamber calibration';
const source=['Technical term: '+generic,'Vendor P/N: HT179080D','Serial number: ZX-7781','Password: fiction'];
function docx(lines){return Buffer.from(zipSync(Object.fromEntries(Object.entries({'[Content_Types].xml':'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>','word/document.xml':'<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>'+lines.map(x=>'<w:p><w:r><w:t>'+x+'</w:t></w:r></w:p>').join('')+'<w:sectPr/></w:body></w:document>'}).map(([k,v])=>[k,strToU8(v)]))));}
const server=createServer((q,r)=>{if(q.method!=='GET'||q.url!=='/')return r.writeHead(404).end();r.writeHead(200,{'content-type':'text/html;charset=utf-8'});createReadStream(process.env.PAPERFLOW_TEST_HTML??'dist/維修手冊_離線翻譯.html').pipe(r);});
server.listen(0,'127.0.0.1');await once(server,'listening');const origin='http://127.0.0.1:'+server.address().port+'/';let browser;
try{
 browser=await (profile==='ios-webkit'?webkit:chromium).launch(profile==='ios-webkit'?{}:{executablePath:process.env.CHROME_PATH});
 for(const restricted of [false,true]){
 const ctx=await browser.newContext({...profile==='ios-webkit'?devices['iPhone 13']:profile==='android-chromium'?devices['Pixel 7']:{},serviceWorkers:'block'});
 await installFixtureTranslationReply(ctx);
 await ctx.addInitScript(()=>{const send=Worker.prototype.postMessage;Worker.prototype.postMessage=function(m,...args){const reply=globalThis.fixtureTranslationReply(m,text=>text==='Safety check'?'安全檢查':'unverified word sequence');if(reply.handled){queueMicrotask(()=>this.dispatchEvent(new MessageEvent('message',{data:{type:'result',id:m.id,value:reply.value}})));return;}return send.call(this,m,...args);};});
 const requests=[],grants=[];await ctx.route(/^https?:/u,async r=>{
  const req=r.request(),u=new URL(req.url());if(req.isNavigationRequest()&&req.url()===origin)return r.continue();
  if(u.origin==='https://api.tavily.com'&&req.method()==='OPTIONS')return r.fulfill({status:204,headers:{'access-control-allow-origin':'*','access-control-allow-methods':'POST','access-control-allow-headers':'content-type,x-tavily-access-mode'}});
  requests.push(u.origin+u.pathname+'?'+u.searchParams.toString());
  if(u.origin==='https://api.tavily.com'){assert.equal(req.method(),'POST');assert.deepEqual(JSON.parse(req.postData()),{query:generic});return r.fulfill({status:429,headers:{'access-control-allow-origin':'*'},body:'{}'});}
  assert.equal(req.method(),'GET');assert.equal(req.postData(),null);assert.doesNotMatch(u.href,/ZX-7781|fiction|confidential\.docx|ordinary\.docx/u);
  const body=u.origin==='https://api.crossref.org'?{message:{items:[{DOI:'10.1234/design.1',title:['Vacuum chamber calibration testing']}]}}:u.pathname.endsWith('/search')||u.pathname.includes('/search')?[{id:8,title:'HT179080D',subtype:'product',url:'https://www.foamtecintlwcc.com/product/ht179080d/'}]:u.pathname.endsWith('/product/8')?{id:8,link:'https://www.foamtecintlwcc.com/product/ht179080d/',title:{rendered:'HT179080D'},content:{protected:false,rendered:'<p>Rigid Tip, 8 inch Handle 800 Diamond Grit</p>'}}:[];
  grants.push(...manufacturerDetailGrants(requests.at(-1),body,'HT179080D'));
  return r.fulfill({contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify(body)});
 });
 const p=await ctx.newPage();await p.goto(origin,{timeout:60000});
 await p.locator('#file').setInputFiles({name:restricted?'confidential.docx':'ordinary.docx',mimeType:'application/vnd.openxmlformats-officedocument.wordprocessingml.document',buffer:docx(source)});
 await p.waitForFunction(()=>{const stage=document.querySelector('.doc-tab')?.dataset.stage;return document.querySelector('#stop').disabled&&['ready','error','held'].includes(stage);},null,{timeout:0});
 const snapshot=()=>p.evaluate(()=>({stage:document.querySelector('.doc-tab')?.dataset.stage,status:document.querySelector('#public-discovery-status')?.textContent??'',result:document.querySelector('#public-discovery-results')?.textContent??'',translation:document.querySelector('#results pre[data-side=translation]')?.textContent??''}));
 const ready=await snapshot();assert.equal(ready.stage,'ready','actual document did not settle ready');
 const admitted=/背景查詢公開資料|已找到公開來源線索|未找到可核對|部分公開資料來源暫不可用/u;
 if(!restricted){
  assert.ok(admitted.test(ready.status)||requests.some(u=>u.includes('query.bibliographic=vacuum+chamber+calibration'))||ready.result.includes('Vacuum chamber calibration'),'actual failed named source never dispatched: '+JSON.stringify({ready,requests}));
  // The real provider now publishes independent lead(s) immediately; a
  // terminal unavailable/no-results state is a deterministic failure, not
  // a retry or an arbitrary wait bound. This fixture controls all requests.
  await p.waitForFunction(()=>{const q=document.querySelector('#public-discovery-status')?.textContent??'',r=document.querySelector('#public-discovery-results')?.textContent??'';return r.includes('Vacuum chamber calibration')||/須核對原廠或權威來源|未找到可核對資料|未找到可核對的公開資料|來源或查詢已變更/u.test(q);},null,{timeout:0});
  const observed=await snapshot();assert.ok(observed.result.includes('Vacuum chamber calibration'),'named source discovery completed without required independent citation: '+JSON.stringify({observed,requests}));
 }else assert.ok(!admitted.test(ready.status),'restricted document entered automatic discovery');
 console.log(JSON.stringify({restricted,requests,observed:await snapshot()}));
 if(restricted)assert.deepEqual(requests,[]);
 else{
  assert.equal(requests.filter(u=>u.includes('query.bibliographic=vacuum+chamber+calibration')).length,1);
  assert.ok(exactNamedLookupRequests(requests,{generic,sku:'HT179080D',grants}),'Only exact failed named public query (and independently needed typed public SKU) may reach providers');
  assert.equal(await p.locator('#ordinary-network-start').isVisible(),false);
 }
 await ctx.close();
 }
}finally{await browser?.close();server.closeAllConnections();await new Promise(resolve=>server.close(resolve));}

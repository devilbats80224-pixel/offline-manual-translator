import {readTestWorkflowState} from './open-advanced.mjs';
import {installFixtureTranslationReply} from './fixture-translation-worker-protocol.mjs';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {createReadStream} from 'node:fs';
import {once} from 'node:events';
import {zipSync,strToU8,unzipSync,strFromU8} from 'fflate';
import {readFile} from 'node:fs/promises';
import {chromium,webkit,devices} from '@playwright/test';
const profile=process.argv[2]??'desktop',live=process.argv.includes('--live-synthetic');
const ordinary='A small blue marker sits beside a blank card.';
const sensitive='The password is a fictional secret.';
const output='一個小藍色標記位於空白卡片旁。';
const files={'[Content_Types].xml':'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>','word/document.xml':'<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>'+[ordinary,sensitive,'Wafer'].map(x=>'<w:p><w:r><w:t>'+x+'</w:t></w:r></w:p>').join('')+'<w:sectPr/></w:body></w:document>'};
const bytes=Buffer.from(zipSync(Object.fromEntries(Object.entries(files).map(([k,v])=>[k,strToU8(v)])),{mtime:new Date('2026-01-01T00:00:00Z')}));
const server=createServer((q,r)=>{if(q.url!=='/'||q.method!=='GET')return r.writeHead(404).end();r.writeHead(200,{'content-type':'text/html;charset=utf-8'});createReadStream(process.env.PAPERFLOW_TEST_HTML??'dist/維修手冊_離線翻譯.html').pipe(r);});
server.listen(0,'127.0.0.1');await once(server,'listening');const origin='http://127.0.0.1:'+server.address().port+'/';
let browser;
try{
 browser=await (profile==='ios-webkit'?webkit:chromium).launch(profile==='ios-webkit'?{}:{executablePath:process.env.CHROME_PATH});
 for(const mode of live?['live']:['success','offline','quota']){
  const ctx=await browser.newContext({...profile==='ios-webkit'?devices['iPhone 13']:profile==='android-chromium'?devices['Pixel 7']:{},acceptDownloads:true,serviceWorkers:'block'});
  await installFixtureTranslationReply(ctx);
  await ctx.addInitScript(mode=>{
   // Deterministic local failing source, not an inference health assertion.
   // This tests actual packaged automatic egress, apply-to-draft and download.
   const send=Worker.prototype.postMessage;Worker.prototype.postMessage=function(m,...args){
    const reply=globalThis.fixtureTranslationReply(m,text=>text==='Safety check'?'安全檢查':'unverified word sequence');
    if(reply.handled){queueMicrotask(()=>this.dispatchEvent(new MessageEvent('message',{data:{type:'result',id:m.id,value:reply.value}})));return;}
    return send.call(this,m,...args);
   };
   for(const key of ['paperflow.private-corrections.v1.enabled','paperflow.document-history.v1.enabled','paperflow.private-repeat.v1.enabled','paperflow.verified-public-catalog.v1.auto.enabled','paperflow.public-sentence-translation.v1.enabled'])localStorage.setItem(key,'off');
   if(mode==='quota')localStorage.setItem('paperflow.public-sentence-budget.v1',JSON.stringify({day:new Date().toISOString().slice(0,10),bytes:4999}));
   if(mode==='offline')Object.defineProperty(navigator,'onLine',{get:()=>false,configurable:true});
  },mode);
  let calls=[];await ctx.route(/^https?:/u,async r=>{
   const req=r.request(),u=new URL(req.url());
   if(req.isNavigationRequest()&&req.url()===origin)return r.continue();
   if(u.origin!=='https://api.mymemory.translated.net')return r.abort();
   calls.push(u.searchParams.get('q'));assert.equal(req.method(),'GET');assert.equal(req.postData(),null);assert.deepEqual([...u.searchParams.keys()],['q','langpair']);assert.equal(u.searchParams.get('q'),ordinary);
   if(live)return r.continue();
   return r.fulfill({contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify({responseStatus:200,responseData:{translatedText:output}})});
  });
  const p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.goto(origin,{timeout:60000});
  assert.equal(await readTestWorkflowState(p,'public-sentence-enable'),true);assert.equal(await p.locator('#workflow-state').isVisible(),false);
  await p.locator('#file').setInputFiles({name:'invented-ordinary.docx',mimeType:'application/vnd.openxmlformats-officedocument.wordprocessingml.document',buffer:bytes});
  await p.waitForFunction(()=>document.querySelector('.doc-tab')?.dataset.stage==='ready'&&document.querySelector('#stop').disabled,{},{timeout:30000});
  const translated=await p.locator('#results pre[data-side="translation"]').allTextContents(),body=translated.join('\n');
  const event=p.waitForEvent('download',{timeout:20000});await p.locator('#save').click();const file=await event;
  const xml=strFromU8(unzipSync(await readFile(await file.path()))['word/document.xml']);
  console.log(JSON.stringify({mode,calls,translation:body,userNote:await p.locator('#user-note').textContent(),file:file.suggestedFilename()}));
  assert.deepEqual(errors,[]);assert.match(body,/晶圓/u);assert.match(xml,/晶圓/u);assert.match(body,/password/u,'Sensitive source was not sent');
  if(mode==='success'){assert.deepEqual(calls,[ordinary]);assert.match(body,/一個小藍色標記/u);assert.match(xml,/一個小藍色標記/u);}
  if(mode==='offline'||mode==='quota'){assert.deepEqual(calls,[]);assert.match(body,/A small blue marker/u);assert.match(await p.locator('#user-note').textContent(),mode==='quota'?/額度/:/暫不可用/);}
  if(live)assert.deepEqual(calls,[ordinary]);
  await ctx.close();
 }
}finally{await browser?.close();server.closeAllConnections();await new Promise(resolve=>server.close(resolve));}

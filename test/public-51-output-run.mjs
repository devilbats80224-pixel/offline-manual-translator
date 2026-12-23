import {readFile,writeFile,mkdir,appendFile} from 'node:fs/promises';
import {createServer} from 'node:http';
import {once} from 'node:events';
import path from 'node:path';
import {chromium} from '@playwright/test';
import {getDocument,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {sha,validateRegistry,fetchExactPublicPdf} from './public-51-batch-gate.mjs';
import {comparePage,outputIdentity} from './public-51-output-gate.mjs';
import {installPublisherInferenceWitness} from './publisher-inference-witness.mjs';
const need=x=>{if(!x)throw Error('served output guard');};
const hex=x=>/^[a-f0-9]{64}$/u.test(x??'');
const registry=JSON.parse(await readFile(new URL('./public-51-source-pins.json',import.meta.url)));
const rows=validateRegistry(registry),shard=Number(process.env.PUBLIC_BATCH_SHARD),run=process.env.GITHUB_RUN_ID,attempt=process.env.GITHUB_RUN_ATTEMPT;
const packageSha=process.env.PUBLIC_BATCH_PACKAGE_SHA;
need(hex(packageSha)&&Number.isInteger(shard)&&shard>=0&&shard<8&&/^\d+$/u.test(run??'')&&/^\d+$/u.test(attempt??'')&&path.isAbsolute(process.env.RUNNER_TEMP??'')&&path.isAbsolute(process.env.GITHUB_OUTPUT??''));
const directory=path.join(process.env.RUNNER_TEMP,`served-51-${run}-${attempt}-${shard}`);await mkdir(directory,{mode:0o700});
const html=await readFile('dist/維修手冊_離線翻譯.html');need(sha(html)===packageSha);
async function inspect(input){
 const task=getDocument({data:new Uint8Array(input),isEvalSupported:false,disableFontFace:true,useSystemFonts:false,verbosity:VerbosityLevel.ERRORS});
 try{
  const pdf=await task.promise,pages=[];
  need(pdf.numPages<=120);
  for(let p=1;p<=pdf.numPages;p++){
   const page=await pdf.getPage(p);
   try{
    const t=await page.getTextContent();need(t.items.length<=20000);
    pages.push({geometry:JSON.stringify([page.view,page.rotate]),items:t.items.filter(i=>typeof i.str==='string'&&i.str.trim()).map(i=>({text:i.str,x:i.transform[4],y:i.transform[5],w:i.width,h:i.height}))});
   }finally{page.cleanup();}
  }
  return pages;
 }finally{await task.destroy();}
}
function domWitness(){
 const result={body:{},ocr:{}};
 for(const [id,key] of [['results','body'],['ocr-results','ocr']]){
  for(const card of document.querySelectorAll('#'+id+' > section')){
   const title=card.querySelector('h3')?.textContent??'',m=title.match(/^PDF 第 (\d+) 頁(?:$| · 圖片辨識)/u);
   if(!m)continue;
   const p=Number(m[1]);if(p<1||p>120||Object.hasOwn(result[key],p))throw Error('duplicate page card');
   const s=card.querySelector('[data-side="source"]')?.textContent,t=card.querySelector('[data-side="translation"]')?.textContent;
   if(typeof s==='string'&&typeof t==='string'&&s.length<=1_000_000&&t.length<=1_000_000)result[key][p]={source:s.split('\n'),target:t.split('\n')};
  }
 }
 const bounded=v=>Number.isSafeInteger(Number(v))&&Number(v)>=0&&Number(v)<=100000?Number(v):null;
 const progress=document.getElementById('progress'),queue=document.querySelector('#queue .doc-tab[aria-pressed=true]')?.dataset;
 result.memoryHits=bounded(progress?.dataset.memoryHits);result.procedureHits=bounded(progress?.dataset.procedureHits);
 result.reviewedPack=['text','partial','miss','atlas'].includes(queue?.reviewedPackCheck)?queue.reviewedPackCheck:'unknown';
 result.inference=globalThis.__publisherInferenceWitness?.()??[];
 return result;
}
const receipts=[];
const server=createServer((q,s)=>{if(q.method!=='GET'||q.url!=='/')return s.writeHead(404).end();s.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}).end(html);});
let browser;
try{
 server.listen(0,'127.0.0.1');await once(server,'listening');const url='http://127.0.0.1:'+server.address().port+'/';
 browser=await chromium.launch();
 for(const row of rows.filter((_,i)=>i%8===shard)){
  let context,stage='exact-public-source',sourcePages=[],body={},ocr={},layout=[],outPages=[],outputSha=null,observation=null,outward=0;
  try{
   const bytes=await fetchExactPublicPdf(row);stage='independent-native-source';sourcePages=await inspect(bytes);need(sourcePages.length===row.pages);
   stage='ordinary-package';context=await browser.newContext({acceptDownloads:true,serviceWorkers:'block',viewport:{width:1120,height:780}});
   await context.route(/^https?:/u,r=>{const req=r.request();return req.method()==='GET'&&req.url()===url&&req.isNavigationRequest()?r.continue():(outward++,r.abort());});
   await context.routeWebSocket('**/*',async socket=>{outward++;await socket.close();});
   await context.addInitScript(installPublisherInferenceWitness);
   const page=await context.newPage();const response=await page.goto(url,{waitUntil:'domcontentloaded',timeout:45000});need(response?.ok()&&page.url()===url);
   await page.locator('#public-auto').evaluate(e=>{e.checked=false;e.dispatchEvent(new Event('change'));});
   stage='ordinary-upload';await page.locator('#file').setInputFiles({name:'Public-publisher-fixture.pdf',mimeType:'application/pdf',buffer:bytes});
   stage='reading-ready';
   // One ordinary fresh installation per source. The shipped exact
   // reviewed corpus/partial result path remains active; no seed injection
   // or explicit repeated inference for accepted source rows.
   try{await page.waitForFunction(()=>document.getElementById('save')?.disabled===false,null,{timeout:180000});}
   finally{observation=await page.evaluate(domWitness);({body,ocr}=observation);}
   stage='ordinary-save';const [download]=await Promise.all([page.waitForEvent('download',{timeout:60000}),page.locator('#save').click({timeout:10000})]);
   let out;try{out=await readFile(await download.path());need(out.length>0&&out.length<=96*1024*1024);}finally{await download.delete();}
   stage='independent-reopen';outputSha=sha(out);outPages=await inspect(out);need(outPages.length===row.pages&&outward===0);
   stage='layout-report';const more=page.locator('#result-more'),feature=page.locator('#layout-download-option');
   try{
    if(await feature.getAttribute('hidden')===null){
     if(await more.getAttribute('open')===null)await more.locator('summary').click({timeout:4000});
     const [f]=await Promise.all([page.waitForEvent('download',{timeout:4000}),page.locator('#layout-report').click({timeout:4000})]);
     try{const raw=await readFile(await f.path());if(raw.length<=2*1024*1024){const report=JSON.parse(raw);layout=Array.isArray(report)?report:[];}}finally{await f.delete();}
    }
   }catch{} // Missing report remains unknown, never visual acceptance.
   stage='observed';
  }catch{}finally{await context?.close().catch(()=>{});}
  const pages=sourcePages.length===row.pages?sourcePages.map((p,i)=>comparePage({page:i+1,body:body[i+1],ocr:ocr[i+1],native:p.items,output:outPages[i]?.items??null,layout,samePageGeometry:p.geometry===outPages[i]?.geometry})):[];
  const successful=stage==='observed'&&outward===0&&pages.length===row.pages&&pages.every(p=>p.bodyPaired);
  const modelRequests=observation?.inference?.reduce((n,r)=>n+(Number.isSafeInteger(r.requests)?r.requests:0),0)??null;
  const receipt={id:row.id,sourceSha:row.sha256,packageSha,pages:row.pages,stage,successful,outputSha,resultSha:outputSha&&pages.length?outputIdentity({sourceSha:row.sha256,packageSha,outputSha,rows:pages}):null,
   memoryHits:observation?.memoryHits??null,procedureHits:observation?.procedureHits??null,reviewedPack:observation?.reviewedPack??'unknown',modelRequests,pagesObserved:pages,outward};
  receipts.push(receipt);
  const summary={};const plus=(k,n)=>summary[k]=(summary[k]??0)+n;
  for(const p of pages){for(const k of ['nativeItems','nativeBoundItems','nativeUnboundItems','bodyRows','ocrRows'])plus(k,p[k]);for(const [k,v] of Object.entries(p.reading))plus('reading_'+k,v);for(const [k,v] of Object.entries(p.placement))plus('placement_'+k,v);}
  console.log(JSON.stringify({id:row.id,stage,successful,pagesObserved:pages.length,expectedPages:row.pages,outward,memoryHits:receipt.memoryHits,procedureHits:receipt.procedureHits,modelRequests,...summary}));
 }
}finally{await browser?.close();if(server.listening)await new Promise(r=>server.close(r));}
const content=JSON.stringify({schema:1,run,attempt,shard,packageSha,receipts}),output=path.join(directory,'receipt.json');
await writeFile(output,content,{flag:'wx',mode:0o600});const check=await readFile(output);need(sha(check)===sha(content));
await writeFile(path.join(directory,'receipt.sha256'),sha(check)+'\n',{flag:'wx',mode:0o600});
await appendFile(process.env.GITHUB_OUTPUT,`receipt_ready=true\nreceipt_path=${directory}\n`);
if(receipts.some(r=>!r.successful))process.exitCode=1;

import {createHash} from 'node:crypto';
import {createServer} from 'node:http';
import {once} from 'node:events';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {chromium} from '@playwright/test';
import {createCanvas as canvas} from '@napi-rs/canvas';
import {getDocument,OPS} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {publisherSourcePdf,publicAcquisitionFailure} from './publisher-source.mjs';
import {prepareDisplayNativePageReplacement,verifyDisplayNativeProtectedPixels} from '../src/pdf-native-display-replacement.mjs';
const digest='d321224692b53902043c190366a761ac219177a4acf0c178db9c4462c36efc9c';
const hash=b=>createHash('sha256').update(b).digest('hex'),norm=s=>s.normalize('NFC').replace(/\s/gu,'');
const sourcePath='2022/10/amat-centura-5200-etch-chamber-slides.pdf';
const cases=[{p:5,source:'diamond grit',target:'鑽石磨料'},{p:5,source:'ScrubPAD®',target:'清潔研磨墊（ScrubPAD®）'},{p:7,source:'Slit valve',target:'狹縫閥'},
 {p:7,source:'area before',target:'區域（'},{p:7,source:'wet clean.',target:'濕式清潔前）'},
 {p:8,source:'Slit valve',target:'狹縫閥（Slit valve）'},{p:11,source:'MiraWIPE®',target:'高纖無塵布（MiraWIPE®）'}];
const open=data=>getDocument({data,standardFontDataUrl:fileURLToPath(new URL('../node_modules/pdfjs-dist/standard_fonts/',import.meta.url)),disableFontFace:true,useSystemFonts:true,isEvalSupported:false});
function createCanvas(w,h){const c=canvas(w,h);c.toBlob=f=>void c.encode('png').then(b=>f(new Blob([b],{type:'image/png'})));return c;}
const require=(v,message)=>{if(!v)throw Error(message);};
async function read(bytes,p){const task=open(new Uint8Array(bytes));try{const doc=await task.promise,page=await doc.getPage(p);const viewport=page.getViewport({scale:1});return {count:doc.numPages,rotation:page.rotate,view:page.view,viewport,items:(await page.getTextContent()).items.filter(x=>x.str?.trim())};}finally{await task.destroy();}}
function checkNative(old,next,c){
 require(old.count===11&&next.count===11&&old.rotation===next.rotation&&JSON.stringify(old.view)===JSON.stringify(next.view),'page geometry');
 const src=old.items.filter(x=>norm(x.str)===norm(c.source));require(src.length===1,'source identity');
 const current=next.items.find(x=>norm(x.str)===norm(c.target)&&Math.hypot(x.transform[4]-src[0].transform[4],x.transform[5]-src[0].transform[5])<.2);
 require(current&&!next.items.some(x=>norm(x.str)===norm(c.source)),'native translated text or original removal');
 const direction=(item,v)=>{const t=item.transform,s=v.convertToViewportPoint(t[4],t[5]),e=v.convertToViewportPoint(t[4]+t[0],t[5]+t[1]);return [e[0]-s[0],e[1]-s[1]];};
 const a=direction(src[0],old.viewport),b=direction(current,next.viewport);
 require(a[0]*b[0]+a[1]*b[1]>0&&Math.abs(a[0]*b[1]-a[1]*b[0])<.1,'directed native reading');
}
let server,browser,stage='pinned official source',pageNumber=0;
try{
 const input=await publisherSourcePdf(sourcePath,digest);
 // Independent changed-path test using only pinned public bytes and exact
 // source targets, no generated fixture or model used as source evidence.
 stage='native omission, visible, carrier and independent outside pixels';
 let chain=new Uint8Array(input),priorProof,p7Scopes;const signal=new AbortController().signal;
 for(const p of [...new Set(cases.map(c=>c.p))]){
  pageNumber=p;const group=cases.filter(c=>c.p===p),baseline=await read(chain,p);
  const targets=group.map(c=>{const item=baseline.items.find(x=>norm(x.str)===norm(c.source));require(item,'source row');return {original:item.str.trim(),localized:c.target,box:{x:item.transform[4],y:item.transform[5],w:item.width,h:item.height}};});
  let phase,diagnostic;const proof=await prepareDisplayNativePageReplacement({source:chain,sourceSha:hash(chain),pageNumber:p,displayRotation:baseline.rotation,targets,open,OPS,createCanvas,signal,publicCaptionPrior:priorProof,...(p===7?{publicCaptionEdition:digest,publicCaptionOriginal:new Uint8Array(input)}:{}),onStage:x=>{phase=x;},onDiagnostic:v=>{diagnostic=v;}});
  require(proof,'first failed stage '+phase+(diagnostic?' row '+diagnostic.rowIndex+' '+diagnostic.reason:''));require(proof.binding.changes.every(q=>[q.removed,q.written,q.finalDelta].every(xs=>xs.length===group.length&&xs.every(n=>n>=20))),'independent pixel proof');
  for(const c of group)checkNative(baseline,await read(proof.bytes,p),c);chain=proof.bytes;priorProof=proof;if(p===7)p7Scopes=proof.binding.scopes;
  console.log(JSON.stringify({stage:'native and visible proof',page:p,rows:group.length,scales:proof.binding.changes.map(q=>q.scale),result:'pass'}));
 }
 stage='exact packaged browser';pageNumber=0;
 const file='維修手冊_離線翻譯.html',data=await readFile('dist/'+file),manifest=await readFile('dist/SHA256SUMS','utf8');
 require(manifest.includes(hash(data)+'  '+file),'candidate package manifest');
 server=createServer((q,s)=>{if(q.method!=='GET'||q.url!=='/')return s.writeHead(404).end();s.writeHead(200,{'content-type':'text/html; charset=utf-8','cache-control':'no-store'}).end(data);});
 server.listen(0,'127.0.0.1');await once(server,'listening');const url=`http://127.0.0.1:${server.address().port}/`;
 browser=await chromium.launch();const context=await browser.newContext({acceptDownloads:true,serviceWorkers:'block',viewport:{width:1120,height:780}});let outward=0;
 await context.route(/^https?:/u,r=>r.request().url()===url&&r.request().isNavigationRequest()?r.continue():(outward++,r.abort()));
 await context.routeWebSocket('**/*',async socket=>{outward++;await socket.close();});
 const page=await context.newPage();await page.goto(url,{waitUntil:'domcontentloaded',timeout:45000});
 require(await page.locator('script[data-native-pdf-worker]').count()===1,'worker bundle');
 stage='ordinary local file chooser';await page.locator('#public-auto').evaluate(e=>{e.checked=false;e.dispatchEvent(new Event('change'));});
 await page.locator('#file').setInputFiles({name:'Public-publisher-fixture.pdf',mimeType:'application/pdf',buffer:input});
 await page.waitForFunction(()=>document.getElementById('save')?.disabled===false,null,{timeout:125000});
 stage='ordinary Save';const [download]=await Promise.all([page.waitForEvent('download',{timeout:50000}),page.locator('#save').click({timeout:10000})]);
 let output;try{output=await readFile(await download.path());}finally{await download.delete();}
 require(hash(output)!==digest&&outward===0,'distinct offline output');
 let liveTrace=null;
 // Read the actual ordinary-Save report through the existing advanced UI.
 // Keep only bounded non-content stage codes and numeric per-page counts.
 try{
  const more=page.locator('#result-more'),feature=page.locator('#layout-download-option');
  if(await feature.getAttribute('hidden')===null){
   if(await more.getAttribute('open')===null)await more.locator('summary').click({timeout:4000});
   const [file]=await Promise.all([page.waitForEvent('download',{timeout:4000}),page.locator('#layout-report').click({timeout:4000})]);
   try{const raw=await readFile(await file.path()),report=raw.length<=2*1024*1024?JSON.parse(raw):null;
    const rows=Array.isArray(report)?report:Array.isArray(report?.layout)?report.layout:[],trace=rows.find(x=>x.kind==='native-display-boundary');
    if(trace){liveTrace=trace;const stageCode=x=>typeof x==='string'&&/^[a-z-]{1,64}$/u.test(x)?x:undefined,small=x=>Number.isSafeInteger(x)&&x>=0&&x<=2000?x:undefined;
     console.log(JSON.stringify({stage:'ordinary Save native-display trace',planner:stageCode(trace.stage),provedPages:small(trace.provedPages),unresolved:small(trace.unresolved),fallback:trace.fallback===true,host:trace.host?{page:small(trace.host.page),stage:stageCode(trace.host.stage)}:undefined,pages:Array.isArray(trace.pages)?trace.pages.slice(0,24).map(x=>({page:small(x.page),rotation:small(x.rotation),typed:small(x.typed),candidates:small(x.candidates),matched:small(x.matched),verified:small(x.verified),stage:stageCode(x.stage),workerStage:stageCode(x.workerStage)})):[]}));
    }else console.log(JSON.stringify({stage:'ordinary Save native-display trace',available:false}));
   }finally{await file.delete();}
  }
 }catch{console.log(JSON.stringify({stage:'ordinary Save native-display trace',available:false}));}
 stage='ordinary Save reopen';for(const c of cases){pageNumber=c.p;checkNative(await read(input,c.p),await read(output,c.p),c);console.log(JSON.stringify({stage,page:c.p,result:'pass'}));}
 stage='ordinary Save native neighbor reproof';pageNumber=5;const p5=liveTrace?.pages?.find(r=>r.page===5);require(liveTrace?.fallback!==true&&liveTrace?.host?.stage==='host-reproof-verified'&&p5?.stage==='worker-verified'&&p5.verified>=2,'actual worker/host pixel reproof for both native neighbors');
 stage='ordinary Save complete caption native and independent pixels';pageNumber=7;const p7=liveTrace?.pages?.find(r=>r.page===7);require(p7?.stage==='worker-verified'&&p7.verified>=3,'actual all three caption slots earn native worker proof');
 require(await verifyDisplayNativeProtectedPixels({candidate:chain,output,pageNumber:7,scopes:p7Scopes,open,createCanvas}),'actual downloaded three caption source/target/neighbor pixels');
 await context.close();
}catch(error){console.error(JSON.stringify({stage,page:pageNumber,expected:'source exact; visible/native target, original removed; ordinary Save reopens',actual:publicAcquisitionFailure(error)??String(error.message).slice(0,120)}));process.exitCode=1;}
finally{await browser?.close();if(server)await new Promise(resolve=>server.close(resolve));}

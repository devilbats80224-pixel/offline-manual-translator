import {localPdfSopByteBridge,sendExactPackageBody} from './local-sop-byte-bridge.mjs';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createServer} from 'node:http';
import {createHash} from 'node:crypto';
import {resolve} from 'node:path';
import {build} from 'esbuild';
import {PDFDocument,StandardFonts} from 'pdf-lib';
import {chromium,webkit,devices} from '@playwright/test';
import {localSopBundle} from '../scripts/stage-pages.mjs';

const ios=process.argv[2]==='ios-webkit';
const actual=localPdfSopByteBridge(await readFile(process.env.SOP_WARM_PACKAGED_HTML??'dist/維修手冊_離線翻譯.html'));
const pdf=await PDFDocument.create(),font=await pdf.embedFont(StandardFonts.Helvetica);
const source='Maintenance instructions';
pdf.addPage([300,180]).drawText(source,{x:30,y:100,size:18,font});
const bytes=Buffer.from(await pdf.save());
const sha=s=>createHash('sha256').update(s).digest('hex');
const digest=sha(bytes),reviewed={1:[[[0,sha(source),'保養說明']]]};
const compiler=await build({
 entryPoints:['src/app.mjs'],bundle:true,write:false,platform:'browser',minify:true,format:'iife',
 define:{__LITE__:'true',__ANCHOR_ENGINE__:'""','import.meta.url':'location.href'},loader:{'.wasm':'binary'},
 plugins:[{name:'isolated-synthetic-reviewed-record',setup(b){
  b.onResolve({filter:/^\.\/engine\.mjs$/},()=>({path:resolve('src/engine-lite.mjs')}));
  b.onLoad({filter:/\/reviewed-pdf-reuse\.mjs$/},async ({path})=>{
   const s=await readFile(path,'utf8'),key='const scoped=Object.freeze({';
   assert.equal(s.split(key).length,2);
   // Never in dist: compiler's only content change is this run's synthetic reviewed record.
   return {contents:s.replace(key,key+JSON.stringify(digest)+':'+JSON.stringify(reviewed)+','),loader:'js'};
  });
 }}],
});
const shell=await readFile('src/shell.html','utf8');
// The growing source catalogue can make a giant inline test compiler string
// slow to parse/handoff on Android. Keep the real production inline artifact
// untouched; only the invented reviewed fixture uses exact loopback JS bytes.
const fixtureScript=Buffer.from(compiler.outputFiles[0].contents),fixturePath='/warm-reviewed-fixture-app.js';
const integrity='sha384-'+createHash('sha384').update(fixtureScript).digest('base64');
assert.ok(fixtureScript.length>0);assert.equal(shell.split('<script>@@APP@@</script>').length,2);
const synthetic=localSopBundle(shell.replace('<script>@@APP@@</script>',()=>'<script src="'+fixturePath+'" integrity="'+integrity+'"></script>').replace('@@ASSETS@@',''))
 .replace("script-src 'unsafe-inline'","script-src 'self' 'unsafe-inline'");
assert.ok(synthetic.includes('integrity="'+integrity+'"')&&synthetic.includes("script-src 'self' 'unsafe-inline'"));
const allowedNavigations=new Set(['/','/?synthetic=1','/sop-pdf.html?sopWarm=1','/sop-pdf.html?sopWarm=1&synthetic=1']);
let fixtureServed=0;
const server=createServer((req,res)=>{
 if(req.method!=='GET')return res.writeHead(404).end();
 if(req.url===fixturePath){fixtureServed++;return sendExactPackageBody(res.writeHead(200,{'content-type':'application/javascript; charset=utf-8','content-length':fixtureScript.length,'cache-control':'no-store'}),fixtureScript);}
 if(!allowedNavigations.has(req.url))return res.writeHead(404).end();
 const u=new URL(req.url,'http://127.0.0.1'),fixture=u.searchParams.get('synthetic')==='1';
 const markup='<iframe src="/sop-pdf.html?sopWarm=1'+(fixture?'&synthetic=1':'')+'"></iframe>';
 sendExactPackageBody(res.writeHead(200,{'content-type':'text/html; charset=utf-8','cache-control':'no-store'}),u.pathname==='/'?markup:fixture?synthetic:actual);
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port;
let browser;
try{
 browser=await (ios?webkit:chromium).launch(ios?{}:{executablePath:process.env.CHROME_PATH});
 for(const isFixture of [false,true]){
  const c=await browser.newContext({...ios?devices['iPhone 13']:devices['Pixel 7'],serviceWorkers:'block'}),outside=[];
  let fixtureGets=0;
  const exactNav=new Set([origin+(isFixture?'/?synthetic=1':'/'),origin+'/sop-pdf.html?sopWarm=1'+(isFixture?'&synthetic=1':'')]);
  await c.route(/^https?:/u,r=>{
   const q=r.request(),url=q.url();
   if(q.method()==='GET'&&q.isNavigationRequest()&&exactNav.has(url))return r.continue();
   if(isFixture&&q.method()==='GET'&&!q.isNavigationRequest()&&q.resourceType()==='script'&&url===origin+fixturePath){fixtureGets++;return r.continue();}
   outside.push(q.method());return r.abort();
  });
  const p=await c.newPage();await p.goto(origin+(isFixture?'/?synthetic=1':'/'),{timeout:90000});
  await p.evaluate(bytes=>{
   const ch=new MessageChannel(),nonce='a'.repeat(32),frame=document.querySelector('iframe');
   window.receipts=[];window.localPort=ch.port1;
   localPort.onmessage=e=>receipts.push(e.data);
   frame.contentWindow.postMessage({type:'sop:open-pdf:v1',nonce,page:1,file:new Blob([Uint8Array.from(bytes)],{type:'application/pdf'})},location.origin,[ch.port2]);
  },[...bytes]);
  await p.waitForFunction(()=>receipts.some(r=>r.type==='sop:preview:v1'&&r.page===1),null,{timeout:65000});
  const flags=await p.evaluate(()=>{
   const preview=receipts.find(r=>r.type==='sop:preview:v1');
   return {ready:receipts.find(r=>r.type==='sop:ready:v1')?.canonical,proof:preview.canonical??null};
  });
  assert.equal(flags.ready,'reviewed-native-direct:v1');
  if(!isFixture){assert.equal(flags.proof,null,'Unreviewed exact production artifact must not claim canonical proof');}
  else{
   assert.deepEqual(flags.proof,{revision:'reviewed-native-direct:v1',digest});
   await p.evaluate(digest=>localPort.postMessage({type:'sop:canonical-region:v1',id:'a'.repeat(32),request:'b'.repeat(32),revision:'reviewed-native-direct:v1',digest,page:1,rect:{x:.03,y:.28,w:.81,h:.31}}),digest);
   await p.waitForFunction(()=>receipts.some(r=>r.type==='sop:canonical-region-result:v1'),null,{timeout:10000});
   const r=await p.evaluate(async()=>{
    const m=receipts.find(r=>r.type==='sop:canonical-region-result:v1');if(!m.tile)return {state:m.state};
    const bmp=await createImageBitmap(m.tile),canvas=document.createElement('canvas');canvas.width=bmp.width;canvas.height=bmp.height;
    const ctx=canvas.getContext('2d');ctx.drawImage(bmp,0,0);
    const data=ctx.getImageData(0,0,bmp.width,bmp.height).data;
    let solid=0,transparent=0;for(let i=3;i<data.length;i+=4){if(data[i]===0)transparent++;if(data[i]===255)solid++;}
    return {state:m.state,solid,transparent};
   });
   assert.equal(r.state,'verified-region-render');assert.ok(r.solid>0&&r.transparent>0,JSON.stringify(r));
   console.log('Synthetic reviewed canonical producer paint',JSON.stringify(r));
  }
  assert.equal(fixtureGets,isFixture?1:0);assert.equal(fixtureServed,isFixture?1:0);assert.deepEqual(outside,[]);await c.close();
 }
}finally{await browser?.close();server.closeAllConnections();await new Promise(r=>server.close(r));}

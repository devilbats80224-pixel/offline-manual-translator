// Owner-private fixture job only. Actual package import and independent exported
// readback. No source manual/model calls, no snippets or raw artifacts in logs.
import {createHash} from 'node:crypto';
import {createServer} from 'node:http';
import {once} from 'node:events';
import {readFile} from 'node:fs/promises';
import {chromium} from '@playwright/test';
import {readCorrections} from '../src/translation-memory.mjs';
import {openAdvanced} from './open-advanced.mjs';
const sha=x=>createHash('sha256').update(x).digest('hex');
class ProofFailure extends Error{}
const require=(v,msg)=>{if(!v)throw new ProofFailure(msg);};
let browser,server,stage='source transport identity';
try{
 require(process.argv.length===7&&/^[a-f0-9]{64}$/u.test(process.argv[3])&&process.argv.slice(4).every(x=>/^[1-9][0-9]{0,2}$/u.test(x)),'exact owner transport path, SHA and expected counts');
 const [total,v2,v3]=process.argv.slice(4).map(Number);
 require(total<=500&&total===v2+v3,'bounded exact expected counts');
 const raw=await readFile(process.argv[2]);require(sha(raw)===process.argv[3],'exact owner-reviewed transport');
 const pack=JSON.parse(raw),entries=pack.entries;
 require(pack.schema==='paperflow-contextual-reviewed-pack-v1'&&entries?.length===total&&entries.filter(e=>e.association?.version===2).length===v2&&entries.filter(e=>e.association?.version===3).length===v3,'exact reviewed V2/V3 counts');
 const html=await readFile('dist/維修手冊_離線翻譯.html'),manifest=await readFile('dist/SHA256SUMS','utf8');require(manifest.includes(sha(html)+'  維修手冊_離線翻譯.html'),'exact candidate package manifest');
 server=createServer((q,s)=>{if(q.method!=='GET'||q.url!=='/')return s.writeHead(404).end();s.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}).end(html);});server.listen(0,'127.0.0.1');await once(server,'listening');const url='http://127.0.0.1:'+server.address().port+'/';
 stage='actual package offline launch';browser=await chromium.launch();const ctx=await browser.newContext({acceptDownloads:true,serviceWorkers:'block'});let outside=0;
 await ctx.route(/^https?:/u,r=>r.request().url()===url&&r.request().isNavigationRequest()?r.continue():(outside++,r.abort()));await ctx.routeWebSocket('**/*',async s=>{outside++;await s.close();});
 const page=await ctx.newPage();await page.goto(url);await page.waitForFunction(()=>!document.getElementById('memory-import').disabled);
 const status=async text=>page.waitForFunction(q=>document.getElementById('memory-status').textContent.includes(q),text,{timeout:20000});
 const select=bytes=>page.locator('#memory-import').setInputFiles({name:'owner-reviewed-pack.json',mimeType:'application/json',buffer:bytes});
 let prompts=0;
 async function upload(accept,added){const dialog=page.waitForEvent('dialog',{timeout:10000}).then(async d=>{prompts++;const msg=d.message();require(msg.includes(pack.batchSha.slice(0,12))&&msg.includes(total+' 筆譯文')&&msg.includes('新增 '+added+' 筆')&&msg.includes('不會上傳'),'one exact batch confirmation');await(accept?d.accept():d.dismiss());});await Promise.all([dialog,select(raw)]);}
 stage='cancel keeps empty';await upload(false,total);await status('批次未匯入');require(await page.locator('#memory-export').isDisabled(),'cancel leaves no imported entry');
 stage='partial atomic group rejected before confirmation';
 const groupIndex=entries.findIndex(e=>e.association.version===3&&Array.isArray(e.association.group));require(groupIndex>=0,'actual atomic group exists');
 const partial=entries.filter((_,i)=>i!==groupIndex),tampered={schema:pack.schema,batchSha:sha(JSON.stringify(partial)),entries:partial};let unexpected=0;const deny=async d=>{unexpected++;await d.dismiss();};page.on('dialog',deny);
 try{
  await page.evaluate(()=>{globalThis.__proofStatusRevision=0;new MutationObserver(()=>globalThis.__proofStatusRevision++).observe(document.getElementById('memory-status'),{childList:true,subtree:true,characterData:true});});
  await select(Buffer.from(JSON.stringify(tampered)));
  await page.waitForFunction(()=>globalThis.__proofStatusRevision>0,null,{timeout:20000});await status('批次未匯入');require(unexpected===0&&await page.locator('#memory-export').isDisabled(),'incomplete reviewed group rejected before import');}finally{page.off('dialog',deny);}
 stage='one actual owner import';await upload(true,total);await status('已新增 '+total+' 筆已審核本機譯文');
 async function verifyExport(){
  const trigger=await openAdvanced(page,'memory-export'),[download]=await Promise.all([page.waitForEvent('download',{timeout:15000}),trigger.click()]);
  let stored;try{stored=readCorrections(await readFile(await download.path(),'utf8'),{contextual:'trusted-local'});}finally{await download.delete();}
  require(stored.length===total,'exported persisted count');
  const key=e=>JSON.stringify([e.scope,e.association.page,e.association.unitSha,e.association.targetSha]),m=new Map(stored.map(e=>[key(e),e]));require(m.size===total,'unique exported source binding');
  for(const e of entries){const actual=m.get(key(e)),{state,batchSha,approvalSha,...fields}=actual?.association??{},expected={...e.association};delete expected.state;
   const b=e.association,binding=[e.scope,b.edition,b.page,b.rotation,b.unitSha,b.targetSha,b.pageSha,b.boxes.map(v=>v.map(n=>Math.round(n*1000))),b.neighbors,...(b.version===3?[3,b.role,b.sourceReviewSha,b.group]:[])];
   const expectedApproval=sha(JSON.stringify([pack.schema,pack.batchSha,b.reviewSha,...binding]));
   require(actual?.source===e.source&&actual?.translation===e.translation&&state==='owner-approved'&&batchSha===pack.batchSha&&approvalSha===expectedApproval&&JSON.stringify(fields)===JSON.stringify(expected),'all source/target and authority fields read back exactly');
  }
 }
 stage='actual stored export';await verifyExport();
 stage='fresh reopen from IndexedDB';await page.reload();await page.waitForFunction(()=>!document.getElementById('memory-import').disabled);await verifyExport();
 stage='idempotent import';await upload(true,0);await status('已新增 0 筆已審核本機譯文');await verifyExport();
 require(prompts===3&&outside===0,'exact consent/readback, no outbound');
 console.log(JSON.stringify({stage:'actual combined candidate import',count:total,v2,v3,cancelPreserved:true,partialRejected:true,storedReadback:total,reopenReadback:total,duplicateAdded:0,outbound:0,result:'pass'}));
 await ctx.close();
}catch(error){console.error(JSON.stringify({stage,expected:'exact owner-reviewed combined candidate import, durable readback and atomic refusal',actual:error instanceof ProofFailure?error.message:'unexpected package validation exception'}));process.exitCode=1;}
finally{await browser?.close();if(server)await new Promise(resolve=>server.close(resolve));}

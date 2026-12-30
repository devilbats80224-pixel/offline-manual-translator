import assert from 'node:assert/strict';
import {readFile,mkdtemp,rm} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {createServer} from 'node:http';
import {once} from 'node:events';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {chromium} from '@playwright/test';
import {PDFDocument,StandardFonts,rgb} from 'pdf-lib';
import {createCanvas} from '@napi-rs/canvas';

// Three newly generated synthetic files only. No fixture document, candidate
// data, or local receipt is inserted into the product or sent externally.
const filename='維修手冊_離線翻譯.html',H=x=>createHash('sha256').update(x).digest('hex');
const sums=(await readFile('dist/SHA256SUMS','utf8')).split(/\r?\n/u);
const pins=sums.flatMap(line=>{const m=/^([a-f0-9]{64}) [ *](.+)$/u.exec(line);return m?.[2]===filename?[m[1]]:[];});
assert.equal(pins.length,1,'exact packaged HTML pin');const html=await readFile(join('dist',filename));assert.equal(H(html),pins[0],'same tested packaged bytes');
const known='Once the etch is complete, transfer the wafers back into the cassette.';
const novel='A violet ceramic marker identifies the spare sample holder.';
const figures=['A violet ceramic marker identifies the holder.','A sample holder sits near a blue marker.'];
const common='A diagram of the inspection area is shown.',scopeA='fab:amat-p5000-pecvd',scopeB='fab:amat-p5000-chamber-a-teos';
const fixtures=[
 {title:'AMAT P5000 PE-CVD SOP',edition:'independent original reference',extra:'A blank card is shown in the margin.'},
 {title:'AMAT P5000 PE-CVD SOP',edition:'independent second reference',extra:'A plain circle is shown in the margin.'},
 {title:'AMAT P5000 Chamber A TEOS SOP',edition:'independent other module',extra:'A plain square is shown in the margin.'}
];
const canvas=createCanvas(960,200),g=canvas.getContext('2d');g.fillStyle='white';g.fillRect(0,0,960,200);g.fillStyle='black';g.font='35px Sans';g.fillText(figures[0],26,62);g.fillText(figures[1],26,142);g.strokeStyle='#4c8ab0';g.lineWidth=3;g.strokeRect(11,12,938,176);
const image=await canvas.encode('png');canvas.width=canvas.height=1;
const examples=[];
for(const fixture of fixtures){
 const pdf=await PDFDocument.create(),f=await pdf.embedFont(StandardFonts.Helvetica),page=pdf.addPage([750,500]),img=await pdf.embedPng(image);
 pdf.setTitle(fixture.edition);
 for(const [i,s] of [fixture.title,known,novel,common].entries())page.drawText(s,{font:f,x:35,y:460-i*47,size:15,color:rgb(0,0,0)});
 page.drawImage(img,{x:35,y:100,width:680,height:142});page.drawText(fixture.extra,{x:35,y:48,size:15,font:f});
 const bytes=Buffer.from(await pdf.save());examples.push({bytes,sha:H(bytes)});
}
assert.equal(new Set(examples.map(x=>x.sha)).size,3,'independent file bytes');
const server=createServer((q,r)=>q.method==='GET'&&q.url==='/'?r.writeHead(200,{'content-type':'text/html;charset=utf-8','cache-control':'no-store'}).end(html):r.writeHead(404).end());
server.listen(0,'127.0.0.1');await once(server,'listening');const base='http://127.0.0.1:'+server.address().port+'/',profile=await mkdtemp(join(tmpdir(),'paperflow-local-draft-'));
let ctx,stage='boot',outboundBlocked=0,errors=[],reports=[];
const phases=['first','same-scope-new-file','other-scope-new-file'];
const exactTarget=x=>typeof x==='string'&&/\p{Script=Han}/u.test(x);
async function boot(){
 ctx=await chromium.launchPersistentContext(profile,{executablePath:process.env.CHROME_PATH,serviceWorkers:'block'});
 await ctx.addInitScript(()=>Object.defineProperty(globalThis,'__observeLocalModelRequests',{value:true}));
 await ctx.route(/^https?:/u,r=>r.request().method()==='GET'&&r.request().isNavigationRequest()&&r.request().url()===base?r.continue():(outboundBlocked++,r.abort()));
 await ctx.routeWebSocket('**/*',async ws=>{outboundBlocked++;await ws.close();});
 const page=ctx.pages()[0]??await ctx.newPage();page.on('pageerror',e=>errors.push(e.name));
 await page.goto(base,{timeout:90000,waitUntil:'load'});return page;
}
async function storage(page,edition){
 const localKeys=[scopeA,scopeB].flatMap(scope=>[novel,...figures].map(source=>H(JSON.stringify(['verified-automatic-phrase-v1',scope,source]))));
 const knownKeys=[scopeA,scopeB].map(scope=>H(JSON.stringify(['verified-automatic-phrase-v1',scope,known])));
 return page.evaluate(async ({edition,localKeys,knownKeys})=>{
  const dbs=await indexedDB.databases(),read=async(name,store,key)=>{
   if(!dbs.some(d=>d.name===name))return null;
   const db=await new Promise((resolve,reject)=>{const req=indexedDB.open(name);req.onupgradeneeded=()=>{req.transaction.abort();reject(Error('unexpected DB creation'));};req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(Error('DB open failed'));});
   try{return await new Promise((resolve,reject)=>{const tx=db.transaction(store,'readonly'),os=tx.objectStore(store),q=key===undefined?os.getAll():os.get(key);tx.oncomplete=()=>resolve(q.result);tx.onerror=tx.onabort=()=>reject(Error('DB read failed'));});}finally{db.close();}
  };
  const ledger=await read('paperflow-vetted-memory-v1','memory','vetted'),automatic=JSON.parse(ledger?.data?.automatic||'{"rows":[]}').rows,drafts=(await read('paperflow-vetted-memory-v1','draftRows')??[]).filter(r=>r.state==='active').map(r=>r.value);
  const docs=(await read('paperflow-document-history-v1','docs')??[]).filter(r=>r.state==='saved'),doc=docs.find(r=>r.fileDigest===edition);
  return {revision:ledger?.revision??null,knownRecords:automatic.filter(r=>knownKeys.includes(r.key)),promoted:automatic.filter(r=>localKeys.includes(r.key)).length,
   drafts:drafts.filter(r=>r.kind==='local-observed-v1'&&r.status==='draft'),docs:docs.map(r=>r.fileDigest),history:doc?{body:doc.body?.map(s=>({result:s.result,unresolved:s.unresolved})),images:doc.images?.map(s=>({lines:s.lines,result:s.result,unresolved:s.unresolved}))}:null};
 },{edition,localKeys,knownKeys});
}
const focused=(state,scope,area)=>state.drafts.filter(r=>r.scope===scope&&r.area===area&&(area==='body'?r.source===novel:figures.includes(r.source)));
const rowExact=(report,row)=>row.edition===report.sha&&row.sourceSHA===H(row.source)&&row.targetSHA===H(row.target)&&row.sourceOnly===true&&row.origin==='model'&&row.occurrence.page===1&&exactTarget(row.target)&&row.target!==row.source;
function actualReading(report,row){
 const i=row.occurrence.outputOrdinal??row.occurrence.ordinal;
 if(row.area==='figure')return report.current.history?.images[0]?.lines[i]===row.source&&report.current.history.images[0]?.result[i]===row.target&&row.occurrence.confidence>=85;
 return report.current.history?.body[0]?.result[i]===row.target&&report.body.some(x=>x.source?.split('\n')[i]===row.source&&x.target?.split('\n')[i]===row.target);
}
async function visibleDraft(page){
 await page.locator('[data-open-utility="relations"]').click({timeout:5000});await page.locator('#relation-search').fill(novel);
 const rows=page.locator('#relation-list .relation-row');
 await rows.filter({hasText:novel}).first().waitFor({state:'visible',timeout:5000});
 for(let i=0;i<await rows.count();i++){const row=rows.nth(i);if(!(await row.textContent())?.includes(novel))continue;await row.click();
  const text=await page.locator('#relation-detail').textContent(),actions=await page.locator('#relation-detail button').allTextContents();
  if(text?.includes('本機草稿（未核）')&&actions.includes('編輯')&&actions.includes('刪除'))return true;
  if(await row.getAttribute('aria-expanded')==='true')await row.click();
 }
 return false;
}
try{
 for(const [i,e] of examples.entries()){
  stage=phases[i]+'-boot';const page=await boot(),before=await storage(page,e.sha);
  const defaults=await page.evaluate(()=>['auto-start','memory-enabled','public-auto','public-sentence-enable','history-enabled'].every(id=>document.getElementById(id)?.checked===true));assert.equal(defaults,true,'normal default flow');
  stage=phases[i]+'-upload';const start=performance.now();await page.locator('#file').setInputFiles({name:'new-public-learning-reference.pdf',mimeType:'application/pdf',buffer:e.bytes});
  await page.waitForFunction(()=>document.querySelector('.doc-tab')?.dataset.stage==='ready'||document.querySelector('#status')?.dataset.bad==='true',null,{timeout:90000});
  const readyMs=Math.round(performance.now()-start);
  stage=phases[i]+'-aftercare';await page.waitForFunction(()=>document.querySelector('#stop').disabled,null,{timeout:30000});
  let current=await storage(page,e.sha);for(let n=0;n<20&&!current.history;n++){await page.waitForTimeout(300);current=await storage(page,e.sha);}
  const provenance=await page.evaluate(()=>globalThis.__readLocalModelRequests?.()),body=await page.locator('#results > section').evaluateAll(xs=>xs.map(x=>({source:x.querySelector('pre[data-side=source]')?.textContent,target:x.querySelector('pre[data-side=translation]')?.textContent})));
  const localHits=Number(await page.locator('#progress').getAttribute('data-local-observed-draft-hits')??0),autoHits=Number(await page.locator('#progress').getAttribute('data-auto-memory-hits')??0);
  stage=phases[i]+'-relation';const visible=await visibleDraft(page),report={sha:e.sha,before,current,body,localHits,autoHits,provenance,visible};reports.push(report);
  console.log(JSON.stringify({stage,packageSHA:pins[0],edition:e.sha,readyMs,elapsedMs:Math.round(performance.now()-start),bodyRequests:provenance?.areas?.body??0,figureRequests:provenance?.areas?.figure??0,localHits,autoHits,drafts:current.drafts.length,history:!!current.history,visible,outboundBlocked}));
  // Real Chromium process/profile close and new launch; no injected storage.
  await ctx.close();ctx=null;
 }
 stage='independent-final-verdict';const [first,second,third]=reports,body=focused(first.current,scopeA,'body'),fig=focused(first.current,scopeA,'figure'),novelRow=body.find(r=>r.source===novel);
 const verdict={
  actualFreshBody:!!novelRow&&rowExact(first,novelRow)&&actualReading(first,novelRow)&&first.provenance?.areas?.body>0,
  actualFreshOCR:fig.some(r=>rowExact(first,r)&&actualReading(first,r))&&first.provenance?.areas?.figure>0,
  browserRestartRetains:!!novelRow&&second.before.drafts.some(x=>x.key===novelRow.key&&x.targetSHA===novelRow.targetSHA)&&fig.every(r=>second.before.drafts.some(x=>x.key===r.key&&x.targetSHA===r.targetSHA)),
  sameScopeReviewHit:second.localHits>0,
  sameScopeStillModel:second.provenance?.areas?.body>0&&second.provenance?.areas?.figure>0,
  otherScopeNoReviewHit:third.localHits===0,
  otherScopeSeparate:!!novelRow&&focused(third.current,scopeB,'body').some(r=>r.key!==novelRow.key&&rowExact(third,r)&&actualReading(third,r)),
  noDraftAutoPromotion:reports.every(r=>r.current.promoted===0)&&first.autoHits===0&&second.autoHits===1&&third.autoHits===0,
  verifiedPairSeparate:first.current.knownRecords.length===1&&first.current.knownRecords[0].translation==='蝕刻完成後，將這些晶圓移回晶圓盒。'&&second.current.knownRecords.length===1&&third.current.knownRecords.length===2,
  historyAll:reports.every(r=>!!r.current.history)&&third.current.docs.length===3,
  uiVisible:reports.every(r=>r.visible),
  noPageErrors:errors.length===0
 };
 console.log(JSON.stringify({stage,expected:'all true',actual:verdict,outboundBlocked,externalForwarded:0}));
 for(const [key,value] of Object.entries(verdict))assert.equal(value,true,key);
}catch(e){console.error(JSON.stringify({stage,error:e.name,expected:'actual scoped local draft observations remain unverified',completed:reports.length,outboundBlocked,pageErrors:errors.length}));throw e;}
finally{await ctx?.close();server.closeAllConnections();await new Promise(resolve=>server.close(resolve));await rm(profile,{recursive:true,force:true});}

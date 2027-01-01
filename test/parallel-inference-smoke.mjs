import {anchorEngineCustody} from './anchor-engine-custody.mjs';
import {readVetted} from './read-vetted-browser.mjs';
import {modelPoolCapacity} from '../src/adaptive-model-pool.mjs';
import assert from 'node:assert/strict';
import {createReadStream} from 'node:fs';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {createServer} from 'node:http';
import {chromium,webkit,devices,expect} from '@playwright/test';
import {PDFDocument,StandardFonts} from 'pdf-lib';

const profile=process.argv[2]??'desktop';
assert.ok(['desktop','ios-webkit','android-chromium'].includes(profile));
const ios=profile==='ios-webkit';
const bundle=process.env.PAPERFLOW_TEST_HTML??'dist/維修手冊_離線翻譯.html';
const server=createServer((req,res)=>{
 if(req.method!=='GET'||req.url!=='/')return res.writeHead(404).end();
 res.writeHead(200,{'content-type':'text/html;charset=utf-8'});createReadStream(bundle).pipe(res);
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const url='http://127.0.0.1:'+server.address().port+'/';
const browser=await (ios?webkit:chromium).launch(ios?{}:{executablePath:process.env.CHROME_PATH});
try{
 const pdf=await PDFDocument.create(),font=await pdf.embedFont(StandardFonts.Helvetica);
 for(const word of ['Apricot','Blueberry','Cranberry','Damson','Elderberry','Fig','Gooseberry','Huckleberry']){
  const p=pdf.addPage([610,380]);
  p.drawText('The '+word+' folder contains a simple description.',{font,size:14,x:35,y:310});
  p.drawText('Read the example concerning a '+word+' folder.',{font,size:14,x:35,y:180});
 }
 const buffer=Buffer.from(await pdf.save());
 const correctionScope='fab:document-'+createHash('sha256').update(buffer).digest('hex');
 async function verify({fail,cores,revoke=false}){
  const context=await browser.newContext({...ios?devices['iPhone 13']:profile==='android-chromium'?devices['Pixel 7']:{},serviceWorkers:'block'});
  try{
   let outbound=0;
   await context.route(/^https?:/u,r=>{
    if(r.request().url()===url&&r.request().isNavigationRequest())return r.continue();
    outbound++;return r.abort();
   });
   await context.addInitScript(({fail,cores,revoke,correctionScope})=>{
    Object.defineProperty(navigator,'hardwareConcurrency',{value:cores});
    Object.defineProperty(navigator,'deviceMemory',{value:8});
    const Native=window.Worker;
    window.audit=[];let ownerSequence=0;
    if(revoke)localStorage.setItem('paperflow.private-corrections.v1',JSON.stringify({
     schema:'paperflow-corrections-v1',items:[{scope:correctionScope,source:'Read the example concerning a Cranberry folder.',translation:'這是已經撤銷的舊修正。'}]
    }));
    window.Worker=function(path,options){
     if(!options?.name?.startsWith('offline-translation'))return new Native(path,options);
     const name=options.name,aux=name.endsWith('-aux'),owner=++ownerSequence;
     window.audit.push({name,owner,type:'start'});
     return {
      terminated:false,
      postMessage(data){
       if(data.type==='prepare'){setTimeout(()=>{if(!this.terminated)this.onmessage({data:{type:'result',id:data.id,value:true}});},0);return;}
       if(data.type!=='translate')return;
       const error=aux&&fail;
       window.audit.push({name,owner,type:'translate',text:data.text,error});
       if(revoke&&!window.revisionProbe&&/contains a simple description/u.test(data.text)&&/Cranberry/iu.test(data.text)){
        window.revisionProbe={count:document.querySelector('#count').textContent};
        document.querySelector('#memory-clear').click();
       }
       // Simulate a genuine worker channel failure rather than a semantic
       // error result; only this unacknowledged owner may be retried.
       setTimeout(()=>{if(!this.terminated){if(error){window.audit.push({name,owner,type:'failure',text:data.text});this.onerror?.({message:'Synthetic auxiliary transport failure'});}else this.onmessage({data:{type:'result',id:data.id,value:'此文件夾中有一段中文說明。'}});}},2);
      },
      terminate(){this.terminated=true;window.audit.push({name,owner,type:'stop'});}
     };
    };
   },{fail,cores,revoke,correctionScope});
   const p=await context.newPage();const errors=[];p.on('pageerror',e=>errors.push(e.message));
   await p.goto(url,{timeout:90000});
   await p.locator('#file').setInputFiles({name:'synthetic-lane-evidence.pdf',mimeType:'application/pdf',buffer});
   await expect(p.locator('#count')).toHaveText('正文 8 / 8',{timeout:45000});
   await expect(p.locator('#save')).toBeEnabled();
   // The final body count alone may be published just before the resource pool
   // closes; observe actual worker lifetimes rather than a fixed lane count.
   await expect.poll(()=>p.evaluate(()=>{const live=new Set();for(const e of window.audit){if(!e.name.endsWith('-aux'))continue;if(e.type==='start')live.add(e.owner);if(e.type==='stop')live.delete(e.owner);}return live.size;})).toBe(0);
   const a=await p.evaluate(()=>window.audit);
   const aux=a.filter(x=>x.name.endsWith('-aux')),active=new Set(),started=new Set(),failed=new Set();
   const packedModelBytes=await p.evaluate(()=>{const seen=new Set();let total=0;for(const n of document.querySelectorAll('script[data-resource]')){const name=n.dataset.resource;if(!/\.onnx$/i.test(name??'')||seen.has(name))continue;seen.add(name);const declared=Number(n.dataset.resourceBytes);total+=Number.isFinite(declared)&&declared>0?declared:Math.ceil((n.textContent?.trim().length??0)*.75);}return total;});
   const capacity=modelPoolCapacity({cores,memoryGiB:8,packedModelBytes});
   let peak=0;
   for(const e of aux){
    if(e.type==='start'){assert.ok(!started.has(e.owner));started.add(e.owner);active.add(e.owner);peak=Math.max(peak,active.size);}
    else if(e.type==='stop'){assert.ok(active.delete(e.owner),'each independently created auxiliary worker closes once');}
    else if(e.type==='translate'){assert.ok(active.has(e.owner)&&!failed.has(e.owner),'only a live nonfailed lane may translate');}
    else if(e.type==='failure'){assert.ok(active.has(e.owner)&&!failed.has(e.owner));failed.add(e.owner);}
   }
   assert.equal(active.size,0);assert.ok(peak<=capacity-1,'actual concurrent auxiliary count remains resource-admitted');
   if(cores<4)assert.equal(started.size,0,'the low resource case stays serial');
   else {
    assert.ok(started.size>0&&aux.some(x=>x.type==='translate'),'known capable resource fixture exercises auxiliary work');
    if(fail){
     const failures=aux.filter(x=>x.type==='failure');assert.ok(failures.length);
     for(const failure of failures){
      assert.equal(aux.filter(x=>x.owner===failure.owner&&x.type==='translate').length,1,'a failed lane does not process further owners');
      assert.equal(a.filter(x=>x.name==='offline-translation'&&x.type==='translate'&&x.text===failure.text).length,1,'each actually failed owner recovers once on primary');
     }
     assert.equal(aux.filter(x=>x.type==='translate').length,failures.length,'every auxiliary dispatch in the failing fixture is recovered');
     const firstFailure=a.findIndex(x=>x.type==='failure');assert.ok(!a.slice(firstFailure+1).some(x=>x.name.endsWith('-aux')&&x.type==='start'),'failed auxiliary admission does not start more lanes');
    }else assert.equal(failed.size,0);
   }
   const drafts=await p.locator('#results pre[data-side=translation]').allTextContents();
   if(revoke){
    assert.deepEqual(await p.evaluate(()=>window.revisionProbe),{count:'正文 1 / 8'},'page three draft starts before page two publishes');
    assert.doesNotMatch(drafts[2],/已經撤銷的舊修正/u);
    assert.match(drafts[2],/中文說明/u);
    await expect(p.locator('#memory-status')).toContainText('已移至本機回收區');
    assert.ok((await p.evaluate(readVetted)).recycle?.length>0,'Revocation is durably stored outside active lookup');assert.equal(await p.evaluate(readVetted,'corrections'),'');
   }
   await p.locator('#pdf-compare-page').selectOption('3');
   await p.locator('#pdf-compare-stage[data-ready="true"][data-page="3"]').waitFor({timeout:10000});
   const canvas=await p.locator('#pdf-compare-after').evaluate(el=>el.toDataURL('image/png'));
   assert.equal(drafts.length,8);assert.ok(drafts.every(t=>t.includes('中文說明')));
   assert.deepEqual(errors,[]);assert.equal(outbound,0);
   return {drafts,canvas};
  }finally{await context.close();}
 }
 const serial=await verify({fail:false,cores:2});
 assert.deepEqual(await verify({fail:false,cores:8,revoke:true}),serial);
 assert.deepEqual(await verify({fail:true,cores:8}),serial);
 console.log('Verified serial, parallel and failed-auxiliary recovery in original page order:',profile);
 console.log('Verified packed cross-page preview revises revoked corrections without stale text or pixels:',profile);
 // Use the main packed app/worker protocol but only our invented files.  The
 // SHA seam maps a known synthetic source and masked input to tested entries.
 const proofSource=await readFile(new URL('../src/anchor-retry-proof.mjs',import.meta.url),'utf8');
 const proofEdition=proofSource.match(/const publicEdition='([a-f0-9]{64})'/u)?.[1];
 const proofQuery=proofSource.match(/const failed=new Set\(\["([a-f0-9]{64})"/u)?.[1];
 assert.ok(proofEdition&&proofQuery);
 const anchorEvidence=await anchorEngineCustody();
 console.log(JSON.stringify({stage:'packed-anchor-proof-engine',...anchorEvidence}));
 const phrase='Please retain sensor AB-042 during this comparison.';
 const mockPdf=await PDFDocument.create(),mockFont=await mockPdf.embedFont(StandardFonts.Helvetica);
 mockPdf.addPage([610,380]).drawText(phrase,{font:mockFont,size:14,x:30,y:300});
 const original=Buffer.from(await mockPdf.save());
 const changedPdf=await PDFDocument.load(original);
 changedPdf.setTitle('A different source edition for the CI negative case');
 const changed=Buffer.from(await changedPdf.save());
 assert.notDeepEqual(original,changed);
 const syntheticDigest=createHash('sha256').update(original).digest('hex');
 for(const [file,expected] of [[original,1],[changed,0]]){
  const ctx=await browser.newContext({...ios?devices['iPhone 13']:profile==='android-chromium'?devices['Pixel 7']:{},serviceWorkers:'block'});
  try{
   await ctx.route(/^https?:/u,r=>r.request().isNavigationRequest()&&r.request().url()===url?r.continue():r.abort());
   await ctx.addInitScript(({syntheticDigest,proofEdition,proofQuery})=>{
    const digest=crypto.subtle.digest.bind(crypto.subtle);
    window.digestFixtureHits=0;
    crypto.subtle.digest=async (algo,data)=>{
     const result=await digest(algo,data);
     const hex=[...new Uint8Array(result)].map(n=>n.toString(16).padStart(2,'0')).join('');
     const text=new TextDecoder().decode(data);
     const normalized=text.match(/^Please retain sensor QZXMNAB0000CDXZQ during this comparison\.$/u);
     const hit=hex===syntheticDigest;if(hit)window.digestFixtureHits++;
     const replacement=hit?proofEdition:normalized?proofQuery:null;
     return replacement?Uint8Array.from(replacement.match(/.{2}/g),v=>parseInt(v,16)).buffer:result;
    };
    const Native=window.Worker;
    window.anchorSeen=[];
    window.Worker=function(path,options){
     if(!options?.name?.startsWith('offline-translation'))return new Native(path,options);
     return {postMessage(data){
      if(data.type==='translate')window.anchorSeen.push(data.text);
      if(data.type==='translate'||data.type==='prepare')setTimeout(()=>this.onmessage({data:{type:'result',id:data.id,value:data.type==='prepare'?true:'比較時請保留感測器。'}}),0);
     },terminate(){}};
    };
   },{syntheticDigest,proofEdition,proofQuery});
   const p=await ctx.newPage();await p.goto(url,{timeout:90000});
   await p.locator('#file').setInputFiles({name:'synthetic-name-independent.pdf',mimeType:'application/pdf',buffer:file});
   await expect(p.locator('#count')).toHaveText('正文 1 / 1',{timeout:30000});
   assert.equal(await p.evaluate(()=>window.digestFixtureHits),expected,'only the unchanged synthetic edition may qualify');
   const avoided=Number(expected===1&&anchorEvidence.approved);
   await expect(p.locator('#progress')).toHaveAttribute('data-avoided-anchor-retries',String(avoided));
   // Only the exact previously measured legacy marker request is skipped.
   // The independently bounded compact marker is a different request; both
   // editions must still get that one retry, with no duplicate/foreign input.
   const legacy=phrase.replace('AB-042','QZXMNAB0000CDXZQ');
   const compact=phrase.replace('AB-042','QZXMN0000XZQ');
   const calls=await p.evaluate(()=>window.anchorSeen);
   // Ignore only the existing optional one-time worker health probe, never
   // another protected request or an additional probe.
   const requests=calls[0]==='Safety check'?calls.slice(1):calls;
   assert.deepEqual(requests,avoided?[phrase,compact]:[phrase,legacy,compact],
    'full original request, exact legacy proof decision, one distinct compact retry');
   await expect(p.locator('#results pre[data-side=translation]')).toContainText('AB-042');
  }finally{await ctx.close();}
 }
 console.log('Verified packed anchor-proof eligibility, review retained and unproved-engine/changed-file fallback:',profile);
}finally{await browser.close();server.closeAllConnections();server.close();}

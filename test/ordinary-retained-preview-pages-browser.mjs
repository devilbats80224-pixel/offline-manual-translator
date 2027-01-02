// Real ordinary local integration API; no source/model mocks, no Save.
import assert from 'node:assert/strict';
import {readFile,mkdir,writeFile,rename} from 'node:fs/promises';
import {resolve,basename,join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import {chromium} from '@playwright/test';
const [html,packageSHA,planFile,out]=process.argv.slice(2),H=b=>createHash('sha256').update(b).digest('hex');
assert.equal(H(await readFile(html)),packageSHA);
const plan=JSON.parse(await readFile(planFile,'utf8')),names=new Map(),selected=new Map();
for(const r of plan){const b=await readFile(r.path);assert.equal(H(b),r.sha);assert.ok(!names.has(basename(r.path)));names.set(basename(r.path),r.id);selected.set(r.id,new Set(r.pages));}
const requested=plan.reduce((n,r)=>n+r.pages.length,0);await mkdir(out,{recursive:false,mode:0o700});await mkdir(join(out,'frames'),{mode:0o700});
const receipt={packageSHA,requested,documents:plan.map(({id,sha,documentPages,pages})=>({id,sourceSHA:sha,documentPages,pages})),evidence:{},frames:{},errors:[],unexpected:[],states:[],external:[]};
const flush=async()=>{await writeFile(join(out,'receipt.tmp'),JSON.stringify(receipt,null,2));await rename(join(out,'receipt.tmp'),join(out,'receipt.json'));};
let browser,stopped=false;process.on('SIGINT',()=>{stopped=true});
try{
 browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,args:['--no-sandbox','--disable-dev-shm-usage']});
 const context=await browser.newContext({offline:true,viewport:{width:1366,height:900},serviceWorkers:'block'});
 await context.route(/^https?:/u,r=>{receipt.external.push(r.request().method());return r.abort()});
 const page=await context.newPage(),writing=new Set();
 await page.exposeBinding('__keepSelectedFrame',async(_ctx,sha,b64)=>{
  if(!/^[a-f0-9]{64}$/.test(sha)||typeof b64!=='string'||b64.length>6000000)return;
  const b=Buffer.from(b64,'base64');if(H(b)!==sha||b.subarray(0,8).toString('hex')!=='89504e470d0a1a0a'||receipt.frames[sha]||writing.has(sha))return;
  writing.add(sha);try{await writeFile(join(out,'frames',sha+'.png'),b,{flag:'wx'});receipt.frames[sha]=b.length;}finally{writing.delete(sha);}
 });
 await page.exposeBinding('__keepSelectedEvidence',async(_ctx,name,e)=>{
  const id=names.get(name);if(!id||!e||!Number.isSafeInteger(e.page))return;
  if(!selected.get(id).has(e.page)){receipt.unexpected.push({id,page:e.page});stopped=true;return;}
  const k=id+':'+e.page,old=receipt.evidence[k];if(!old||old.partial||!e.partial)receipt.evidence[k]=e;
 });
 await page.exposeBinding('__keepSelectedMounted',async(_ctx,name,p)=>{
  const id=names.get(name);if(!id||!Number.isSafeInteger(p))return;
  if(!selected.get(id).has(p)){receipt.unexpected.push({id,page:p,mounted:true});stopped=true;}
 });
 await page.addInitScript(()=>{
  const old=HTMLCanvasElement.prototype.toBlob;HTMLCanvasElement.prototype.toBlob=function(cb,...args){return old.call(this,b=>{cb(b);if(b?.type==='image/png'&&this.width*this.height>20000&&this.width*this.height<=1440000)void b.arrayBuffer().then(async ab=>{const u=new Uint8Array(ab),sha=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',u)),x=>x.toString(16).padStart(2,'0')).join('');let s='';for(let i=0;i<u.length;i+=16384)s+=String.fromCharCode(...u.subarray(i,i+16384));await window.__keepSelectedFrame(sha,btoa(s));}).catch(()=>{});},...args);};
  new MutationObserver(()=>{const stage=document.querySelector('#pdf-compare-stage'),name=document.querySelector('#filename')?.textContent,p=Number(stage?.dataset.page);if(stage?.dataset.ready==='true'&&stage.dataset.updating==='false'&&name&&Number.isSafeInteger(p)){const k=name+':'+p;if(stage.__selectedMounted!==k){stage.__selectedMounted=k;void window.__keepSelectedMounted(name,p);}}}).observe(document,{subtree:true,attributes:true,attributeFilter:['data-ready','data-updating','data-page']});
  new MutationObserver(()=>{for(const el of document.querySelectorAll('#queue .doc-tab[data-visual-last-page-evidence]')){const v=el.dataset.visualLastPageEvidence;if(el.__selectedOld===v)continue;el.__selectedOld=v;try{void window.__keepSelectedEvidence(el.textContent.split(' · ')[0],JSON.parse(v));}catch{}}}).observe(document,{subtree:true,attributes:true,attributeFilter:['data-visual-last-page-evidence']});
 });
 page.on('pageerror',e=>receipt.errors.push(e.name));await page.goto(pathToFileURL(resolve(html)).href,{timeout:60000});
 const api=await page.evaluate(()=>{const i=document.createElement('input');i.type='file';i.multiple=true;i.id='retained-resume-input';document.body.append(i);return typeof window.requestRetainedPreviewPages;});assert.equal(api,'function');
 await page.locator('#retained-resume-input').setInputFiles(plan.map(r=>r.path));
 const meta=plan.map(({sha,documentPages,pages})=>({sha,documentPages,pages}));
 await page.evaluate(meta=>{const input=document.querySelector('#retained-resume-input'),files=[...input.files];window.__requestRetainedResult=null;void window.requestRetainedPreviewPages(meta.map((m,i)=>({...m,file:files[i]}))).then(v=>{window.__requestRetainedResult=v;},()=>{window.__requestRetainedResult=false;});input.remove();},meta);
 const start=Date.now();let last='',changed=start;
 console.log('RETAINED_PAGE_BATCH_START',JSON.stringify({files:plan.length,requested,packageSHA}));
 while(!stopped&&Date.now()-start<900000){
  const s=await page.evaluate(()=>({request:window.__requestRetainedResult,rows:[...document.querySelectorAll('#queue .doc-tab')].map(x=>({name:x.textContent.split(' · ')[0],ready:Number(x.dataset.visualReady||0),total:Number(x.dataset.visualTotal||0),complete:Number(x.dataset.visualComplete||0),peak:Number(x.dataset.visualPeak||0),stage:x.dataset.stage,sourceCheck:x.dataset.bundledDraftCheck}))}));
  const key=JSON.stringify([s,Object.keys(receipt.evidence),Object.values(receipt.evidence).map(e=>[e.rendered,e.partial,e.pngSHA])]);
  if(key!==last){last=key;changed=Date.now();receipt.states.push({elapsedMs:Date.now()-start,...s});receipt.latest=s;await flush();console.log('STATE',JSON.stringify({elapsedMs:Date.now()-start,ready:s.rows.reduce((n,r)=>n+r.ready,0),complete:s.rows.reduce((n,r)=>n+r.complete,0),peak:Math.max(0,...s.rows.map(r=>r.peak)),observed:Object.keys(receipt.evidence).length}));}
  if(s.request===false||s.rows.length===plan.length&&Object.keys(receipt.evidence).length===requested&&Object.values(receipt.evidence).every(e=>!e.partial))break;
  if(Date.now()-changed>180000){receipt.held='No requested-page progress for 180 seconds';break;}
  await page.waitForTimeout(1000);
 }
 receipt.elapsedMs=Date.now()-start;receipt.rendered=Object.values(receipt.evidence).filter(e=>e.rendered).length;receipt.complete=receipt.latest?.rows.reduce((n,r)=>n+r.complete,0)??0;
 assert.equal(receipt.unexpected.length,0,'no unrelated page may be rendered by the requested background queue');
 if(process.env.REQUIRE_VISIBLE==='1'){assert.equal(receipt.rendered,requested);assert.equal(receipt.errors.length,0);}
 console.log('RETAINED_PAGE_BATCH_END',JSON.stringify({elapsedMs:receipt.elapsedMs,requested,rendered:receipt.rendered,complete:receipt.complete,unexpected:receipt.unexpected.length}));
 await context.close();
}catch(e){receipt.error=String(e.message);process.exitCode=1;}finally{await flush();await browser?.close();}

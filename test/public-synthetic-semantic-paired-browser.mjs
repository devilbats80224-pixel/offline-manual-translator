import {navigateToFixtureReady} from './fixture-ready-navigation.mjs';
import {classifySyntheticPairFailure} from './public-synthetic-process-diagnostic.mjs';
import {openUtility,setTestWorkflowProfile} from './open-advanced.mjs';
// Actual built public candidate, invented fixture only. No owner DB, real
// manual, user Chrome, network model, private source, or release artifact.
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {once} from 'node:events';
import {readFile,mkdtemp,rm} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {chromium} from '@playwright/test';
import {createCanvas} from '@napi-rs/canvas';
import {getDocument} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {bytes,edition,examples,draft,config} from './public-synthetic-semantic-fixture.mjs';
import {make} from './contextual-pack-synthetic-fixture.mjs';
import {localFullSopBundle} from '../scripts/stage-pages.mjs';
import {splitSharedFrames} from '../scripts/shared-frame-assets.mjs';
import {splitSharedRuntime} from '../scripts/shared-runtime-assets.mjs';
import {verifyDisplayNativeAfterPaint} from '../src/pdf-native-display-replacement.mjs';
const html=await readFile('dist/public-synthetic-semantic-pair/維修手冊_離線翻譯.html');
assert(html.includes(edition)&&html.includes(config.batchSHA)&&html.includes('data-native-pdf-worker'));assert.ok(html.includes("frame-src 'self';"));assert.equal(html.indexOf("frame-src 'self';"),html.lastIndexOf("frame-src 'self';"));
// The deployed parent and SOP child already share the same content-addressed
// runtime. Exercise that real route rather than transferring two copies of
// the full offline archive. Only exact local staged assets are permitted.
const routes=new Map(),assets=new Map();
const server=createServer((q,r)=>{const pathname=new URL(q.url,'http://127.0.0.1').pathname,body=routes.get(pathname),asset=assets.get(pathname);if(body===undefined&&!asset){r.writeHead(404);r.end();return;}if(asset){r.writeHead(200,{'Content-Type':asset.mime,'Content-Length':asset.bytes.length,'Cache-Control':'public,max-age=31536000,immutable'});r.end(asset.bytes);return;}const role=pathname==='/sop-browser/'?'parent':'child';record(role+'-http-request');r.on('finish',()=>record(role+'-http-response-finished'));r.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Content-Length':Buffer.byteLength(body),'Cache-Control':'no-store'});r.end(body);});
server.listen(0,'127.0.0.1');await once(server,'listening');const origin='http://127.0.0.1:'+server.address().port;
const root=origin+'/offline-manual-translator/assets/',frames=splitSharedFrames(html,{assetRoot:root+'core-frames/'}),runtime=splitSharedRuntime(frames.html,{assetRoot:root+'runtime/'});
assert(frames.assets&&runtime.assets,'real shared package transport');
for(const {name,payload} of frames.entries.values())assets.set('/offline-manual-translator/assets/core-frames/'+name,{bytes:payload,mime:'application/octet-stream'});
for(const {name,value} of runtime.entries.values())assets.set('/offline-manual-translator/assets/runtime/'+name,{bytes:value,mime:name.endsWith('.js')?'text/javascript; charset=utf-8':'application/octet-stream'});
const sharedRoot=[frames.assetRoot,runtime.assetRoot].join(' ');
const childHTML=localFullSopBundle(runtime.html.replace("frame-src 'self';","frame-src 'none';"),{sharedRoot});
assert(childHTML.includes('connect-src blob: data: '+sharedRoot+';'));
routes.set('/sop-browser/',runtime.html);routes.set('/offline-manual-translator/sop-full.html',childHTML);
// No duplicate embedded archive in either navigation response; both must
// retain the exact same content-addressed executable URLs and integrity.
for(const body of routes.values()){
 assert(!body.includes('data-core-frame-edition="')&&!body.includes('data-translation-worker>'));
}
const executableLinks=body=>[...body.matchAll(/<script referrerpolicy="no-referrer" src="([^"]+)" integrity="([^"]+)"><\/script>/gu)].map(m=>[m[1],m[2]]);
const parentLinks=executableLinks(runtime.html),childLinks=executableLinks(childHTML);
assert(parentLinks.length>0);assert.deepEqual(childLinks,parentLinks);
for(const [url] of parentLinks)assert(assets.has(new URL(url).pathname));

const scratch=await mkdtemp(path.join(process.cwd(),'public-semantic-browser-'));let ctx,stage='launch';const outside=[],trace=[],models=[];const record=x=>{if(trace.length<128)trace.push(x);};
const scopes=draft.entries.flatMap(e=>e.association.boxes.map(([x,y,w,h])=>[x-1,y-h*.24-1,x+w+1,y+h+1]));
const open=data=>getDocument({data:new Uint8Array(data),standardFontDataUrl:fileURLToPath(new URL('../node_modules/pdfjs-dist/standard_fonts/',import.meta.url)),disableFontFace:true,isEvalSupported:false,useSystemFonts:true});
async function native(data){const task=open(data);try{const pdf=await task.promise,p=await pdf.getPage(1);return {view:p.view,count:pdf.numPages,items:(await p.getTextContent()).items.map(x=>x.str).filter(x=>typeof x==='string')};}finally{await task.destroy();}}
async function proveOriginal(output){const a=await native(bytes),b=await native(output);assert.deepEqual(a.view,b.view);assert.equal(a.count,b.count);const text=b.items.join('').replace(/\s+/gu,'');for(const [s,t] of examples){assert(text.includes(s.replace(/\s+/gu,'')));assert(!text.includes(t.replace(/\s+/gu,'')));}assert.equal(await verifyDisplayNativeAfterPaint({candidate:bytes,output,pageNumber:1,scopes,open,createCanvas}),true);}
async function closeCompareIfOpen(view){if(!await view.locator('#pdf-compare').isVisible())return;const button=view.locator('#pdf-compare-close');assert.equal(await button.isVisible(),true,'direct preview close');await button.click();await view.locator('#pdf-compare').waitFor({state:'hidden'});}
async function inspectCompare(locator){const before=locator.locator('#pdf-compare-before'),after=locator.locator('#pdf-compare-after');await locator.locator('#pdf-compare-stage[data-ready="true"][data-page="1"]').waitFor({state:'visible',timeout:30000});await after.waitFor({state:'visible',timeout:30000});await locator.locator('#pdf-compare-note').filter({hasText:'原位待核對'}).waitFor({timeout:30000});return before.evaluate((a,{scopes,w,h})=>{const b=document.getElementById('pdf-compare-after');if(!a.width||!a.height||a.width!==b.width||a.height!==b.height)return false;for(const [l,bot,r,top] of scopes){const x=Math.floor(l*a.width/w),y=Math.floor((h-top)*a.height/h),R=Math.ceil(r*a.width/w),B=Math.ceil((h-bot)*a.height/h);const aa=a.getContext('2d').getImageData(x,y,R-x,B-y).data,bb=b.getContext('2d').getImageData(x,y,R-x,B-y).data;if(aa.some((v,i)=>v!==bb[i]))return false;}return true;},{scopes,w:900,h:540});}
try{
 stage='actual-launch-context';ctx=await chromium.launchPersistentContext(scratch,{headless:true,acceptDownloads:true,downloadsPath:scratch,serviceWorkers:'block',args:['--disable-background-networking','--disable-component-update','--disable-sync']});
 stage='actual-launch-routes';await ctx.route(/^https?:/u,r=>{const u=new URL(r.request().url());return u.origin===origin&&(r.request().isNavigationRequest()&&routes.has(u.pathname)||!r.request().isNavigationRequest()&&assets.has(u.pathname))?r.continue():(outside.push(true),r.abort());});await ctx.routeWebSocket('**/*',async s=>{outside.push(true);await s.close();});
 stage='actual-launch-init';await ctx.addInitScript(()=>{
  const known=new Set(['sop:public-synthetic-ready:v1','sop:full-open:v1','sop:public-synthetic-intent:v1','sop:public-synthetic-proof:v1','sop:public-synthetic-scope:v1','sop:public-synthetic-bitmap:v1','sop:public-synthetic-accepted:v1','sop:public-synthetic-output:v1','sop:public-synthetic-output-current:v1']);
  const role=location.pathname==='/offline-manual-translator/sop-full.html'?'child':'parent';if(role==='child')window.parent.postMessage({type:'sop:full-ready:v1',nonce:'0'.repeat(32),ownerContextual:'session-document-pack-v1'},location.origin);let count=0;const note=(dir,d)=>{if(count<40&&known.has(d?.type)){count++;console.debug('PUBLIC_SYNTHETIC_TRACE '+role+' '+dir+' '+d.type);}};
  window.addEventListener('message',e=>note('receive',e.data));const post=MessagePort.prototype.postMessage;MessagePort.prototype.postMessage=function(d,...a){note('send',d);return Reflect.apply(post,this,[d,...a]);};
  window.__fixtureStorage=[];window.__fixtureModels=[];window.__fixtureCanvases=[];
  for(const [proto,names] of [[Storage.prototype,['getItem','setItem','removeItem','clear','key']],[IDBFactory.prototype,['open','deleteDatabase','databases']]])for(const name of names){if(typeof proto[name]!=='function')continue;Object.defineProperty(proto,name,{configurable:true,value(){window.__fixtureStorage.push(name);throw Error('synthetic fixture storage forbidden');}});}
  const Original=Worker;window.Worker=class extends Original{postMessage(m,...a){if(m&&['prepare','translate','translation','infer','prepare-model'].includes(m.type))window.__fixtureModels.push(m.type);return super.postMessage(m,...a);}};
  const blob=HTMLCanvasElement.prototype.toBlob;HTMLCanvasElement.prototype.toBlob=function(cb,...args){try{if(role==='child'&&this.width&&this.height&&window.__fixtureCanvases.length<8){const data=this.getContext('2d')?.getImageData(0,0,this.width,this.height).data;if(data){const w=this.width,h=this.height;const rec={w,h,sha:null};window.__fixtureCanvases.push(rec);void crypto.subtle.digest('SHA-256',data).then(x=>{rec.sha=Array.from(new Uint8Array(x),v=>v.toString(16).padStart(2,'0')).join('');});}}}catch{}return Reflect.apply(blob,this,[cb,...args]);};
 });
 stage='actual-launch-page';const p=ctx.pages()[0]??await ctx.newPage();ctx.on('close',()=>record('context-close'));p.on('close',()=>record('page-close'));p.on('crash',()=>record('page-crash'));p.on('pageerror',e=>record('page-error-'+(['TypeError','ReferenceError','SyntaxError','Error','DOMException'].includes(e.name)?e.name:'other')));
 p.on('console',m=>{const x=m.text();if(/^PUBLIC_SYNTHETIC_TRACE (?:parent|child) (?:send|receive) sop:(?:public-synthetic-(?:ready|intent|proof|scope|bitmap|accepted|output|output-current)|full-open):v1$/u.test(x))record(x);else if(m.type()==='error')record('console-error');});
 stage='actual-launch-navigation';await navigateToFixtureReady(p,origin+'/sop-browser/',()=>Boolean(document.getElementById('public-synthetic-full')&&document.getElementById('file')),phase=>record(phase));let prompts=0;const promptTypes=[];p.on('dialog',async d=>{const m=d.message();assert(m.includes('Invented'));prompts++;promptTypes.push(m.includes('native-intent')?'intent':m.includes('reviewer-scope')?'scope':'fixture');await d.accept();});
 stage='actual-foreign-rejected';await p.locator('#file').setInputFiles({name:'invented-foreign.pdf',mimeType:'application/pdf',buffer:await make(true)});
 await p.waitForFunction(()=>document.getElementById('status').textContent.includes('Synthetic fixture held'),null,{timeout:20000});assert.equal(prompts,0);assert.ok(await p.locator('#go').isDisabled());const remove=p.getByRole('button',{name:'移除 invented-foreign.pdf'});await remove.click();
 stage='actual-parent-intake';await p.locator('#file').setInputFiles({name:'invented-public-fixture.pdf',mimeType:'application/pdf',buffer:bytes});const go=p.locator('#go');await go.waitFor({state:'visible',timeout:20000});assert.ok(await go.isEnabled());await go.click();
 stage='actual-parent-body';for(const [,t] of examples)await p.locator('#results pre[data-side="translation"]').filter({hasText:t}).waitFor({timeout:30000});assert.equal(prompts,1);
 stage='actual-parent-compare';await closeCompareIfOpen(p);await p.locator('#pdf-compare-open').click();assert.equal(await inspectCompare(p),true);await closeCompareIfOpen(p);
 stage='actual-parent-save';const psave=p.locator('#save');assert.ok(await psave.isEnabled());const [parentDownload]=await Promise.all([p.waitForEvent('download',{timeout:30000}),psave.click()]);try{await proveOriginal(await readFile(await parentDownload.path()));}finally{await parentDownload.delete();}
 async function paired(mode){
  stage='actual-pair-'+mode;await p.locator('#public-synthetic-'+mode).click();await p.waitForFunction(()=>document.getElementById('public-synthetic-status').textContent.startsWith('{'),null,{timeout:48000});
  const proof=JSON.parse(await p.locator('#public-synthetic-status').textContent());for(const k of ['intent','binding','batchSHA','sourceSHA'])assert.match(proof[k],/^[a-f0-9]{64}$/u);assert.equal(proof.batchSHA,config.batchSHA);assert.equal(proof.incomplete,true);
  const same=await p.evaluate(async()=>{const image=document.getElementById('public-synthetic-bitmap'),frame=document.getElementById('public-synthetic-frame');await image.decode();const c=document.createElement('canvas');c.width=image.naturalWidth;c.height=image.naturalHeight;const ctx=c.getContext('2d');ctx.drawImage(image,0,0);const d=ctx.getImageData(0,0,c.width,c.height).data,h=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',d)),v=>v.toString(16).padStart(2,'0')).join('');const until=performance.now()+3000;while(performance.now()<until){if(frame.contentWindow.__fixtureCanvases.some(r=>r.w===c.width&&r.h===c.height&&r.sha===h))return true;await new Promise(r=>setTimeout(r,10));}return false;});assert.equal(same,true,'actual parent bitmap equals child rendered original canvas');
  const frame=p.frameLocator('#public-synthetic-frame');assert.deepEqual(await frame.locator('html').evaluate(()=>window.__fixtureStorage),[]);models.push(...await frame.locator('html').evaluate(()=>window.__fixtureModels));return {frame,proof};
 }
 const focus=await paired('page-focus'),full=await paired('full');assert.notEqual(focus.proof.intent,full.proof.intent);assert.notEqual(focus.proof.binding,full.proof.binding);assert.deepEqual(promptTypes,['fixture','intent','scope','intent','scope']);
 stage='actual-child-body';const child=full.frame;for(const [,t] of examples)await child.locator('#results pre[data-side="translation"]').filter({hasText:t}).waitFor({timeout:10000});
 stage='actual-child-foreign-drop-refused';const beforeDrop=await child.locator('#status').textContent(),beforeQueue=await child.locator('#queue li').count();
 await child.locator('#drop').evaluate(el=>{const dt=new DataTransfer();dt.items.add(new File(['foreign synthetic'],'forbidden.pdf',{type:'application/pdf'}));el.dispatchEvent(new DragEvent('drop',{bubbles:true,cancelable:true,dataTransfer:dt}));});
 assert.equal(await child.locator('#status').textContent(),beforeDrop);assert.equal(await child.locator('#queue li').count(),beforeQueue);assert.ok(await child.locator('#file').isDisabled());
 stage='actual-child-compare';const preview=child.locator('#pdf-compare-open');await p.waitForFunction(()=>document.getElementById('public-synthetic-frame')?.contentDocument?.getElementById('pdf-compare-open')?.disabled===false,null,{timeout:10000});assert.equal(await child.locator('#pdf-compare').isVisible(),false,'authenticated child must not have opened a stale pre-ACK preview');await preview.click();assert.equal(await inspectCompare(child),true);await closeCompareIfOpen(child);
 stage='actual-child-save';const save=child.locator('#save');assert.ok(await save.isEnabled());const [download]=await Promise.all([p.waitForEvent('download',{timeout:30000}),save.click()]);try{await proveOriginal(await readFile(await download.path()));}finally{await download.delete();}
 assert.deepEqual(await child.locator('html').evaluate(()=>window.__fixtureStorage),[]);assert.deepEqual(await p.evaluate(()=>window.__fixtureStorage),[]);models.push(...await child.locator('html').evaluate(()=>window.__fixtureModels),...await p.evaluate(()=>window.__fixtureModels));assert.equal(models.length,0);assert.equal(outside.length,0);assert.ok(await child.locator('#workspace-save').isDisabled());assert.ok(await child.locator('#reading').isDisabled());
 stage='actual-parent-revocation-disclosure';
 const profile=p.locator('#profile');
 // Profile selection is internal now; exercise the real change listener to
 // prove stale permission is still revoked after a programmatic scope change.
 assert.equal(await profile.isVisible(),false);
 stage='actual-parent-revocation-select';await setTestWorkflowProfile(p,config.scope.startsWith('fab:')?'litho':'fab');
 stage='actual-parent-revocation-removal';await p.locator('#public-synthetic-frame').waitFor({state:'detached',timeout:5000});assert.equal(await p.locator('#public-synthetic-bitmap').count(),0);
 stage='actual-parent-revocation-denial';assert.equal(await p.locator('#public-synthetic-status').textContent(),'held');
 assert.ok(await p.locator('#save').isDisabled());assert.ok(await p.locator('#pdf-compare-open').isDisabled());
 await p.locator('#public-synthetic-full').click();assert.equal(await p.locator('#public-synthetic-frame').count(),0);assert.equal(await p.locator('#public-synthetic-bitmap').count(),0);assert.equal(prompts,5);
 assert.deepEqual(await p.evaluate(()=>window.__fixtureStorage),[]);assert.deepEqual(await p.evaluate(()=>window.__fixtureModels),[]);assert.equal(outside.length,0);
 console.log(JSON.stringify({stage:'actual-public-invented-semantic-pair',parentBody:2,parentNativeSave:2,focusBitmap:2,fullBitmap:2,childBody:2,childNativeSave:2,scopePrompts:5,storage:0,network:0,modelRequests:0,production:false,foreignRefused:true,childDropRefused:true,oldReadyIgnored:true,trace}));
}catch(e){console.error(JSON.stringify({stage,expected:'actual current public source/body, original protected preview and actual Save, authenticated focus/full bitmap; no owner storage/model/network',actual:'failed',failureKind:classifySyntheticPairFailure(e),trace}));throw e;}
finally{await ctx?.close();server.closeAllConnections();server.close();await rm(scratch,{recursive:true,force:true});}

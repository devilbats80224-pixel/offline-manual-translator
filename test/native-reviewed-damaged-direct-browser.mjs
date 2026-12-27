// One exact original, one actual Chromium engine, no full OCR, model,
// Save, raw artifact, public network or local persistent test directory.
import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {createServer} from 'node:http';
import path from 'node:path';
import {build} from 'esbuild';
import {chromium} from '@playwright/test';
const root=process.env.PRIVATE_FIXTURE_ROOT,output=process.env.TEL_DIRECT_PROOF_PATH;
assert.ok(root&&output);
const save=process.env.TEL_DIRECT_SAVE_PROOF==='1';
const H=x=>createHash('sha256').update(x).digest('hex');
const manifest=await readFile(path.join(root,'manifest.json')),source=await readFile(path.join(root,'fixtures','tel-oxs-appnote.pdf'));
assert.equal(H(manifest),'18712042fed9d8f5d6cf903f365b2892f6be934f14910747b55de0e0e0e498a5');
assert.equal(H(source),'74e5101041acbe79c79ffbb571f20b04756fec4f42e5b6223520d47c49321e03');
const lock=JSON.parse(await readFile('package-lock.json','utf8'));assert.equal(lock.packages['node_modules/pdfjs-dist'].version,'6.5.438');
const bundle=await build({entryPoints:['test/native-reviewed-damaged-direct-browser-entry.mjs'],bundle:true,platform:'browser',format:'iife',target:'chrome138',loader:{'.wasm':'binary'},define:{'import.meta.url':'location.href'},write:false,logLevel:'silent'});
assert.equal(bundle.outputFiles.length,1);
const files=new Map([['/',['text/html; charset=utf-8',Buffer.from('<!doctype html><meta charset="utf-8"><script defer src="/probe.js"></script>')]],['/probe.js',['text/javascript; charset=utf-8',bundle.outputFiles[0].contents]],['/manifest.json',['application/json',manifest]],['/fixtures/tel-oxs-appnote.pdf',['application/pdf',source]]]);
const server=createServer((q,r)=>{const item=q.method==='GET'&&files.get(q.url);if(!item)return r.writeHead(404).end();r.writeHead(200,{'Content-Type':item[0],'Cache-Control':'no-store'}).end(item[1]);});await new Promise(r=>server.listen(0,'127.0.0.1',r));
const url='http://127.0.0.1:'+server.address().port;let browser,ctx,outward=0,pageErrors=0,report=null,stage='browser-launch',failure=null,setup=false;
try{
 browser=await chromium.launch({headless:true,args:['--disable-background-networking'],timeout:20000});ctx=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true,serviceWorkers:'block'});
 await ctx.route(/^https?:/u,route=>{const u=new URL(route.request().url());if(u.origin===url&&files.has(u.pathname)&&!u.search)return route.continue();outward++;return route.abort();});
 await ctx.routeWebSocket('**/*',async s=>{outward++;await s.close();});
 stage='browser-module';const p=await ctx.newPage();p.on('pageerror',()=>pageErrors++);await p.goto(url+'/',{waitUntil:'load',timeout:45000});await p.waitForFunction(()=>typeof globalThis.runExactTelDirectPage2==='function',null,{timeout:30000});
 stage='browser-setup';setup=await p.evaluate(()=>globalThis.proveExactTelDirectBrowserSetup());assert.equal(setup,true);
 stage='browser-source-proof';const actual=await p.evaluate(save=>globalThis.runExactTelDirectPage2(save),save);if(!actual.report){failure=actual.error;throw Error('closed-browser-source-proof');}
 report=actual.report;const direct=report.pages?.[0]?.directPreview;
 const complete=outward===0&&pageErrors===0&&report.sourceSHA===H(source)&&report.page===2&&report.expected===3&&report.identityMatched===3&&report.providerCalls===0&&report.opens===report.closes&&report.saveVerified===save&&(!save||report.pages[0].directSave?.proof?.searchableOwners===3&&report.pages[0].directSave?.proof?.layoutSHA===direct.layoutSHA&&report.pages[0].directSave?.proof?.pixelSHA===direct.targetFrameSHA)&&report.wholeDocumentSemanticAcceptance===false&&direct?.physicalAcceptance==='verified-selected-owners'&&direct?.owners?.length===3&&/^[a-f0-9]{64}$/u.test(direct.layoutSHA)&&direct.changedPixels===direct.owners.reduce((n,g)=>n+g.changedPixels,0);
 await writeFile(output,JSON.stringify({...report,browser:'chromium',setup,outward,pageErrors,saveVerified:report.saveVerified===true,wholeDocumentSemanticAcceptance:false}),{flag:'wx'});
 console.log(JSON.stringify({page:2,status:direct?.status??'held',elapsedMs:direct?.elapsedMs??null,stages:direct?.stages??[],owners:direct?.owners?.length??0,outward,pageErrors,directSave:report.pages[0].directSave??null,saveVerified:report.saveVerified===true,wholeDocumentSemanticAcceptance:false}));
 if(!complete)process.exitCode=1;
}catch(e){const kind=['Error','TypeError','RangeError','TimeoutError'].includes(e?.name)?e.name:'other',closed=failure??{stage,kind,messageSHA:H(String(e?.message??'unknown'))};if(!report)await writeFile(output,JSON.stringify({page:2,sourceSHA:H(source),status:'browser-source-or-render-held',setup,failure:closed,outward,pageErrors,saveVerified:false,wholeDocumentSemanticAcceptance:false}),{flag:'wx'});console.log(JSON.stringify({page:2,status:'browser-source-or-render-held',setup,failure:closed,outward,pageErrors,saveVerified:false}));process.exitCode=1;}
finally{await ctx?.close();await browser?.close();await new Promise(r=>server.close(r));}

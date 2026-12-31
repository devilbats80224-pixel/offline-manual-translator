import {reviewedFixtureLocalRequest} from './reviewed-fixture-local-request.mjs';
import {navigateToFixtureReady} from './fixture-ready-navigation.mjs';
import {openUtility,setTestWorkflowState} from './open-advanced.mjs';
import {contextualSeedCount,verifyContextualBackfillBoot} from './contextual-backfill-browser-proof.mjs';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {once} from 'node:events';
import {readFile,open as openFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import path from 'node:path';
import {build} from 'esbuild';
import {PDFDocument,StandardFonts,rgb} from 'pdf-lib';
import {chromium,webkit,devices} from '@playwright/test';
import {reviewedResultUnitKey} from '../src/reviewed-results-pack.mjs';
import {atlasDigest} from '../src/reviewed-preview-atlas.mjs';
import {activeReviewedBrowserPool,compileReviewedFixture,bindReviewedFixture} from './reviewed-browser-pool.mjs';
import {coreDraftCataloguePlugin} from '../scripts/core-draft-catalog-pack.mjs';
import {createCoreFrameHtmlTransport} from '../scripts/core-frame-html-transport.mjs';
import {splitSharedFrames} from '../scripts/shared-frame-assets.mjs';

const partialMode=process.env.PARTIAL_PACK_MODE==='1';
const fullOcr=partialMode&&process.env.PARTIAL_PACK_FULL_MODE==='1';
const protectedMode=process.env.PROTECTED_PACK_MODE==='1';
const rasterPack=partialMode||protectedMode||process.env.FIGURE_PACK_MODE==='1';
const atlasMode=process.env.ATLAS_PACK_MODE==='1';
const conflictMode=process.env.CONFLICT_PACK_MODE==='1';
const conflictSku='HT99123';
// The isolated recovery-time row must preserve its actual printed unit.
const conflictRecoverySource='Recovery Time: 135 hours.';
const conflictRecoveryTarget='恢復時間：135 小時。';
const conflictRecoveryOrdinary='機台恢復時間：135 小時';
const nPages=conflictMode?5:atlasMode||protectedMode||partialMode?18:2;
const atlasReference=atlasMode?JSON.parse(await readFile(new URL('./reviewed-atlas-18page-synthetic.fixture.json',import.meta.url),'utf8')):null;
const pair=['UklGRioAAABXRUJQVlA4TB4AAAAvF8ADAA8w//M///MfeCCTtqH+PS/3HET0P9A+AAA=','UklGRiwAAABXRUJQVlA4TB8AAAAvF8ADAA8w//M///MfeCDMNsr8Zc+g7zOI6H+gfQAAAA=='].map(x=>Buffer.from(x,'base64'));
const atlasBytes=Buffer.concat(Array.from({length:nPages},()=>pair).flat());
const atlasSha=await atlasDigest(atlasBytes);
const atlasPath='/assets/reviewed-atlas/'+atlasSha+'.webp-pairs';
const rasterData=['iVBORw0KGgoAAAANSUhEUgAAABQAAAAOCAAAAAAKr2MsAAAAHElEQVR4nGO4BAQKQIBMM1AoiC4AoikVHFB3AgBwZ4chBhJEEgAAAABJRU5ErkJggg==', 'iVBORw0KGgoAAAANSUhEUgAAABQAAAAOCAAAAAAKr2MsAAAAHElEQVR4nGNQAIJLQIBMM1AoiC4AoikVHFB3AgCXzoGR3jShFQAAAABJRU5ErkJggg=='];
const guard=s=>s.replace(/<\/script/giu,'<\\/script');
const html=await readFile('src/shell.html','utf8');
// Take the OCR scripts from the exact packaged HTML under test. Do not
// include the model; this fixture uses known text and measures OCR separately.
async function readPackagedOcr(){
 const bytes=await readFile(process.env.PAPERFLOW_TEST_HTML??'dist/維修手冊_離線翻譯.html');
 const tail=bytes.indexOf('data-resource="onnx/decoder_model_merged_quantized.onnx"');
 const close=bytes.indexOf('</script>',tail);
 const end=bytes.indexOf('<script type="text/plain" data-license="pdf-jbig2">',close);
 assert.ok(tail>0&&close>tail&&end>close,'the exact CI artifact must contain authentic OCR assets');
 const ocr=bytes.toString('utf8',close+'</script>'.length,end);
 for(const script of ['worker.js','core.js','eng.gz'])assert.ok(ocr.includes('data-ocr="'+script+'"'));
 return ocr;
}
const packagedOcr=fullOcr?await readPackagedOcr():'';
const lite={name:'lite',setup(b){b.onResolve({filter:/^\.\/engine\.mjs$/},()=>({path:path.resolve('src/engine-lite.mjs')}));}};
const def={__LITE__:JSON.stringify(!fullOcr),'import.meta.url':'location.href'};
const config={bundle:true,minify:true,write:false,platform:'browser',define:def,format:'iife',loader:{'.wasm':'binary'}};
// Same lazy core archive as the checked artifact, not the raw 209 MB
// source shards embedded as executable JavaScript in every fixture. The
// pool owns the archive once; page navigations fetch only selected data.
const sharedCore=await compileReviewedFixture('shared-core-archive',async()=>{
 const file=await openFile(process.env.PAPERFLOW_TEST_HTML??'dist/維修手冊_離線翻譯.html','r');let recipe;
 try{const buf=Buffer.alloc(4096),read=await file.read(buf,0,buf.length,0);recipe=/name="paperflow-build" content="([a-f0-9]{64})"/u.exec(buf.toString('utf8',0,read.bytesRead))?.[1];}finally{await file.close();}
 assert.ok(recipe,'exact checked bundle recipe required');
 const transport=createCoreFrameHtmlTransport(),plugin=coreDraftCataloguePlugin({recipe,htmlFrameTransport:transport});let ready;
 return {plugin,assets:()=>ready??=(async()=>{const tags=[];await transport.writeTags(async s=>tags.push(s));const staged=splitSharedFrames('<meta http-equiv="Content-Security-Policy" content="connect-src blob:;">'+tags.join(''));assert.ok(staged.assets);return new Map([...staged.entries.values()].map(e=>['/offline-manual-translator/assets/core-frames/'+e.name,e.payload]));})()};
});
let probe=await compileReviewedFixture('probe',async ()=>(await build({...config,plugins:[sharedCore.plugin],stdin:{contents:`
import {openLayout} from './layout.mjs';
import {reviewedPdfPageProof} from './reviewed-pdf-page-proof.mjs';
import {pdfjs} from './read.mjs';
import * as worker from 'pdfjs-dist/legacy/build/pdf.worker.mjs';
globalThis.pdfjsWorker=worker;
import {publicPdfIdentity,normalizeSourcePage} from './public-reviewed-identification.mjs';
window.inspectFixture=async (data,allowOcr)=>{
 const buf=Uint8Array.from(data),task=pdfjs.getDocument({data:buf.slice()}),d=await task.promise,pages=[];
 try{
  for(let p=1;p<=d.numPages;p++){
   const pg=await d.getPage(p), raw=await pg.getTextContent();
   pages.push(normalizeSourcePage({view:pg.view,rotate:pg.rotate,items:raw.items}));
  }
 }finally{await task.destroy();}
 const source=new File([buf],'synthetic.pdf',{type:'application/pdf'});
 const j=await openLayout(source,null,{allowOcr:allowOcr===true});
 return {key:await publicPdfIdentity(pages),visual:await reviewedPdfPageProof(source),lines:j.sections.map(s=>s.units.map(u=>u.text)),
  ...(allowOcr===true?{graphics:j.sections.map(s=>j.graphicInventoryAt(s.p))}:{})};
};`,resolveDir:path.resolve('src'),loader:'js'}})).outputFiles[0].text);
const sharedFrames=await sharedCore.assets();
let app='',appEntry='';
const integrity=s=>'sha256-'+createHash('sha256').update(s).digest('base64');
let frameGets=0;

const reference={
 key:'ed88d69fa15708ff931dc92cd843e218b92282d16b84a906ae689ccf0655518f',
 visual:['7c2b466c5d3f8b32346c7ecc4fabd5bacba87ec903c35e1456e00e230d1023f1','ac17263d2b26754ffba017a901ba6ed8974811956593649fe6485580445000c4'],
 lines:[['Flow cell'],['Blue label 135']],
};
const server=createServer((req,res)=>{
 if(req.method!=='GET')return res.writeHead(405).end();
 if(atlasMode&&req.url===atlasPath)return res.writeHead(200,{'content-type':'application/octet-stream'}).end(atlasBytes);
 if(req.url==='/probe')return res.writeHead(200,{'content-type':'text/html; charset=utf-8'}).end('<meta name="paperflow-shared-frames" content="'+sharedRoot+'"><script src="/probe.js" integrity="'+integrity(probe)+'"></script>');
 if(req.url==='/probe.js')return res.writeHead(200,{'content-type':'text/javascript; charset=utf-8'}).end(probe);
 if(req.url==='/fixture-app.js')return res.writeHead(200,{'content-type':'text/javascript; charset=utf-8'}).end(appEntry);
 if(sharedFrames.has(req.url)){frameGets++;return res.writeHead(200,{'content-type':'application/octet-stream'}).end(sharedFrames.get(req.url));}
 if(req.url==='/')return res.writeHead(200,{'content-type':'text/html; charset=utf-8'}).end(app);
 res.writeHead(404).end();
});
server.listen(0,'127.0.0.1');await once(server,'listening');const url='http://127.0.0.1:'+server.address().port+'/';
const sharedRoot=url+'offline-manual-translator/assets/core-frames/';
async function make(editedText=false,editedFigure=false){
 const d=await PDFDocument.create(), f=await d.embedFont(StandardFonts.Helvetica);
 for(let i=0;i<nPages;i++){
  const p=d.addPage([360,260]);
  if(conflictMode&&i===0){
   p.drawText(conflictSku+' 360 Grit Diamond ScrubPAD',{x:24,y:210,font:f,size:14});
   p.drawText(conflictSku+' 800 Grit Diamond ScrubPAD',{x:24,y:160,font:f,size:14});
  }else if(conflictMode&&i===1)p.drawText(editedText?'Recovery Time: 136 hours.':conflictRecoverySource,{x:24,y:210,font:f,size:14});
  else p.drawText(i===0?(protectedMode?'Do not proceed until the access cover is installed.':'Flow cell'):partialMode?'Recovery Time: '+(i===7&&editedText?136:135+i)+' hours.':editedText?'Blue label 136':'Blue label 135',{x:24,y:210,font:f,size:14});
  p.drawRectangle({x:24,y:90,width:20,height:20,color:rgb(i===1&&editedFigure&&!rasterPack?.2:.7,.2,.5)});
  if(rasterPack&&(i===(partialMode?7:1)||fullOcr&&i===8))p.drawImage(await d.embedPng(Buffer.from(rasterData[+(editedFigure&&i===(partialMode?7:1))],'base64')),{x:110,y:60,width:70,height:46});
 }
 return Buffer.from(await d.save());
}
const orig=await make(), changedDiagram=await make(false,true), changedText=await make(true);
const copy=await PDFDocument.load(orig);copy.setTitle('Resaved on another computer');const resaved=Buffer.from(await copy.save({useObjectStreams:false}));
assert.notDeepEqual(orig,resaved);
const channels=process.env.PAPERFLOW_REVIEWED_PROFILE?[process.env.PAPERFLOW_REVIEWED_PROFILE]:process.argv.slice(2);
try {
 for(const name of (channels.length?channels:['ios-webkit','android-chromium','desktop-chromium'])){
  const ios=name==='ios-webkit',engine=ios?webkit:chromium,launch=!ios&&process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{};
  const shared=activeReviewedBrowserPool;
  const open=()=>engine.launch({headless:true,...launch});
  const b=await (shared?shared.acquire(name,open):open());
  try{
   const producerContext=await b.newContext({serviceWorkers:'block'});
   const producer=await producerContext.newPage();await navigateToFixtureReady(producer,url+'probe',()=>Boolean(window.inspectFixture));
   const proof=await producer.evaluate(({bytes,allowOcr})=>window.inspectFixture(bytes,allowOcr),{bytes:[...orig],allowOcr:fullOcr});await producerContext.close();assert.equal(frameGets,0,"invented probe never requests unrelated original page frames");
   const fixed=protectedMode||partialMode||conflictMode?proof:atlasMode?atlasReference:rasterPack?{...reference,visual:[reference.visual[0],'d3debbb428c09218b2fcdaf99e84ca4d64fe979e165a8721332513c561086a3e']}:reference;
   assert.deepEqual(proof,fixed,name+' must use the same fixed pack');
   const id={id:'test-build-only',kind:'PDF',count:nPages,key:fixed.key,title:'自製測試'};
   const pack={schema:rasterPack||conflictMode?2:1,id:id.id,edition:id.key,revision:'fixture-v1',distribution:'approved',pages:await Promise.all(fixed.lines.map(async (p,i)=>({visual:fixed.visual[i],units:await Promise.all(p.map(async l=>[await reviewedResultUnitKey(l),i===0?(protectedMode?'裝好護蓋前，不得繼續。':'測試用流槽'):conflictMode&&i===1?conflictRecoveryTarget:'測試用藍色標籤 135']))})))};
   if(rasterPack){
    for(const p of pack.pages)p.figureCoverage='none';
    if(fullOcr){
     // make() explicitly paints one solid, invented rectangle on each
     // page. The actual original probe must see that known graphic owner;
     // the synthetic pack declares no text caption for that shape only.
     assert.equal(fixed.graphics.length,nPages);
     for(const [i,g] of fixed.graphics.entries()){
      assert.ok(g&&g.vector&&g.needsQuickScan&&!g.annotationUnknown&&!g.annotation&&!g.unboundRaster);
      assert.equal(g.rasterCount,i===7||i===8?1:0,'only fixture pages 8/9 contain a raster');
      pack.pages[i].figureCoverage='reviewed';pack.pages[i].captions=[];
     }
    }
    const figure=pack.pages[partialMode?7:1];
    figure.figureCoverage='reviewed';
    figure.captions=[{box:{x:.34,y:.63,w:.10,h:.05},translation:'圖中的量測標記'}];
    if(fullOcr){pack.pages[8].figureCoverage='reviewed';pack.pages[8].captions=[];}
   }
   if(partialMode)pack.isolatedPages=[8];
   if(conflictMode){
    assert.equal(fixed.lines[0].length,2);
    for(const page of pack.pages)page.figureCoverage='none';
    for(const row of pack.pages[0].units)row.splice(1,1,conflictSku,'keep-catalog-conflict');
    pack.isolatedPages=[2];
   }
   const atlas={schema:1,id:id.id,edition:id.key,revision:pack.revision,distribution:'approved',format:'webp',sha:atlasSha,bytes:atlasBytes.length,pages:fixed.visual.map((proof,i)=>({page:i+1,proof,width:24,height:16,left:pair[0].length,right:pair[1].length}))};
   const binding=(name)=>JSON.stringify('PAPERFLOW_TEST_FIXTURE_'+name+'_V1');
   const fixtures={name:'synthetic-fixtures-only',setup(builder){
    builder.onLoad({filter:/public-reviewed-identification\.mjs$/},async ({path})=>({loader:'js',contents:(await readFile(path,'utf8')).replace('Object.freeze([','Object.freeze(['+binding('IDENTITY')+',')}));
    builder.onLoad({filter:/reviewed-preview-atlas\.mjs$/},async ({path})=>({loader:'js',contents:(await readFile(path,'utf8')).replace('Object.freeze([])','Object.freeze('+binding('ATLAS')+')')}));
    builder.onLoad({filter:/reviewed-results-pack\.mjs$/},async ({path})=>({loader:'js',contents:(await readFile(path,'utf8')).replace('Object.freeze([])','Object.freeze('+binding('RESULT')+')')}));
   }};
   const template=await compileReviewedFixture(fullOcr?'full-app':'lite-app',async ()=>(await build({...config,entryPoints:['src/app.mjs'],plugins:fullOcr?[fixtures,sharedCore.plugin]:[lite,fixtures,sharedCore.plugin]})).outputFiles[0].text);
   const entry=bindReviewedFixture(template,[[binding('IDENTITY'),id],[binding('ATLAS'),atlasMode?[atlas]:[]],[binding('RESULT'),[pack]]]);
   appEntry=entry;
   app=html.replace('<script>@@APP@@</script>',()=>'<script src="/fixture-app.js" integrity="'+integrity(entry)+'"></script>').replace('@@ASSETS@@',()=>packagedOcr)
    .replace("script-src 'unsafe-inline'","script-src 'self' 'unsafe-inline'")
    .replace('connect-src blob:','connect-src blob: '+sharedRoot)
    .replace('<meta name="paperflow-build"', '<meta name="paperflow-shared-frames" content="'+sharedRoot+'"><meta name="paperflow-build"');
   if(atlasMode)app=app.replace('https://devilbats80224-pixel.github.io/offline-manual-translator/assets/reviewed-atlas/',url+'assets/reviewed-atlas/');
   const results=[];
   for(const [label,payload,reused] of [['fresh-rename',orig,true],['fresh-resave',resaved,true],['changed-number',changedText,false],['changed-diagram',changedDiagram,false]]){
    if(fullOcr&&reused)continue;
    const cx=await b.newContext({...ios?devices['iPhone 13']:name==='android-chromium'?devices['Pixel 7']:{},serviceWorkers:'block'});
    let network=0,workers=0,atlasGets=0;
    await cx.route(/^https?:/u,r=>{if(reviewedFixtureLocalRequest(r.request(),url))return r.continue();if(atlasMode&&r.request().url()===new URL(atlasPath,url).href&&r.request().method()==='GET'){atlasGets++;return r.continue();}network++;return r.abort();});
    const seedsLegacy=(reused&&label==='fresh-rename')||(partialMode&&label==='changed-number');
    if(seedsLegacy)await cx.addInitScript(entries=>localStorage.setItem('paperflow.private-corrections.v1',JSON.stringify({schema:'paperflow-corrections-v1',items:entries})),[
     {scope:'fab',source:'Inspect the chamber with a lamp.',translation:'用照明燈檢查腔室。'},
     {scope:'fab:amat-endura-degas',source:'Inspect the chamber with a lamp.',translation:'用照明燈檢查腔室。'},
    ]);
    const p=await cx.newPage();p.on('worker',()=>workers++);
    await p.goto(url);
    assert.equal(await p.evaluate(()=>localStorage.length),seedsLegacy?1:0,'only legacy migration fixture may pre-seed one key');
    await setTestWorkflowState(p,'saved-results-enabled',false);assert.equal(await p.locator('#repeat-enabled').isChecked(),false);
    if(seedsLegacy){
     assert.equal(await p.locator('#memory-enabled').isChecked(),true);
     await p.waitForFunction(()=>/1 筆可套用的修正.*1 筆舊記錄/u.test(document.getElementById('memory-count').textContent));
     const base=await verifyContextualBackfillBoot(p,{fresh:true});assert.equal(base.verified,contextualSeedCount);assert.match(await p.locator('#memory-count').textContent(),new RegExp(contextualSeedCount+' 筆自動驗過的句子','u'),'old unscoped record must not add to independently approved base');
    }
    const start=performance.now();
    await p.locator('#file').setInputFiles({name:label+'.pdf',mimeType:'application/pdf',buffer:payload});
    let previewMs=null;
    if(partialMode&&!reused){
     const tab=p.locator('.doc-tab[data-reviewed-pack-check="partial"]');
     await tab.waitFor({timeout:20000});
     await p.waitForFunction(()=>document.querySelector('#count').textContent==='正文 18 / 18',null,{timeout:22000});
     assert.equal(await p.locator('#progress').getAttribute('data-reused-body'),'17','only changed page may take the ordinary body route');
     const text=await p.locator('#results section').nth(7).locator('pre[data-side="translation"]').innerText();
     assert.doesNotMatch(text,/測試用藍色標籤 135/u,'the changed page must never show the old preset wording');
     assert.match(text,label==='changed-number'?/136/u:/142/u,'fresh translation must retain the selected original value');
     assert.equal(await p.locator('#repair-results').textContent().then(x=>x.includes('圖中的量測標記')),false,'no stale image annotation can survive');
     if(fullOcr){
      await p.waitForFunction(()=>document.querySelector('#status').textContent.includes('已辨識 18 / 18')||document.querySelector('#status').dataset.bad==='true',null,{timeout:30000});
      assert.match(await p.locator('#status').textContent(),/已辨識 18 \/ 18/u,'changed bitmap must finish actual packaged OCR');
      assert.equal(await p.locator('#progress').getAttribute('data-reused-images'),'17','all unchanged pages must bypass the OCR workflow, including an independently reviewed illustration');
      assert.equal(await p.locator('#ocr-results section').count(),18);
      assert.equal(workers,1,'only one OCR worker; no embedded translation model in this fixture');
      await p.locator('#pdf-compare-page').selectOption('18');
      await p.locator('#pdf-compare-stage[data-ready="true"][data-page="18"][data-images-ready="true"]').waitFor({timeout:10000});
     }

    }else if(conflictMode&&label==='changed-diagram'){
     const tab=p.locator('.doc-tab[data-reviewed-pack-check="partial"]');
     await tab.waitFor({timeout:18000});
     await p.waitForFunction(()=>document.querySelector('#count').textContent==='正文 5 / 5',null,{timeout:16000}).catch(async error=>{
      throw new Error('Short reviewed fixture failed to finish changed page; actual '+await p.locator('#status').textContent()+', '+await p.locator('#count').textContent(),{cause:error});
     });
     assert.equal(await p.locator('#progress').getAttribute('data-reused-body'),'4','edited illustration page alone is processed again');
     assert.equal(await p.locator('#results [data-reviewed-conflict]').count(),1);
     assert.match(await p.locator('#results [data-reviewed-conflict]').innerText(),new RegExp(conflictSku));
     const translatedConflict=await p.locator('#results section').first().locator('pre[data-side="translation"]').innerText();
     assert.match(translatedConflict,/360 Grit[^\n]*鑽石研磨墊/u);assert.match(translatedConflict,/800 Grit[^\n]*鑽石研磨墊/u);assert.equal((translatedConflict.match(new RegExp(conflictSku,'gu'))??[]).length,2);
     const changedSection=p.locator('#results section').nth(1).locator('pre[data-side="translation"]');
     assert.equal((await changedSection.innerText()).trim(),conflictRecoveryOrdinary,'changed page must use its actual ordinary unit-preserving reading, never the old approved overlay');
     assert.notEqual(conflictRecoveryOrdinary,conflictRecoveryTarget);
    }else if(reused){
     const candidate=p.locator('.doc-tab[data-reviewed-pack-check]');
     await candidate.waitFor({timeout:15000});
     assert.ok(['text','atlas'].includes(await candidate.getAttribute('data-reviewed-pack-check')),label+': corrections from another scope must not block the prepared result');
     if(protectedMode){
      const tab=p.locator('.doc-tab[data-reviewed-pack-check]');
      await tab.waitFor({timeout:15000});
      assert.equal(await tab.getAttribute('data-reviewed-pack-check'),'text','protected line cannot veto the entire approved pack');
     }
     await p.waitForFunction(conflict=>document.querySelector('#status').textContent.includes(conflict?'品名依原文翻譯':'網站內建的已校對譯文'),conflictMode);
     if(conflictMode){
      const warning=p.locator('#results [data-reviewed-conflict]');
      assert.equal(await warning.count(),1);
      assert.match(await warning.innerText(),new RegExp(conflictSku));
      const row=await p.locator('#results section').first().locator('pre[data-side="translation"]').innerText();
      assert.notEqual(row,fixed.lines[0].join('\n'));assert.match(row,/360 Grit[^\n]*鑽石研磨墊/u);assert.match(row,/800 Grit[^\n]*鑽石研磨墊/u);assert.equal((row.match(new RegExp(conflictSku,'gu'))??[]).length,2);
      assert.equal((await p.locator('#results section').nth(1).locator('pre[data-side="translation"]').innerText()).trim(),conflictRecoveryTarget,'disjoint reviewed recovery-time page retains the exact printed unit');
      assert.equal(await p.locator('[data-public-atlas]').count(),0);
      await p.locator('#pdf-compare-stage[data-ready="true"][data-page="1"]').waitFor({timeout:10000});
      assert.equal(await p.evaluate(()=>document.querySelector('#pdf-compare-before').toDataURL()!==document.querySelector('#pdf-compare-after').toDataURL()),true,'printed product descriptions visibly replace English while exact disputed SKU and grit survive');
     }
     assert.equal(await p.locator('#results section').count(),nPages);
     assert.match(await p.locator('#results').textContent(),/測試用藍色標籤 135/u);
     assert.equal(await p.locator('[data-public-result="fixture-v1"]').count(),conflictMode?0:1,'changed conflict reading must not impersonate the immutable original public pack');
     await p.locator('#pdf-compare-stage[data-ready="true"][data-page="1"]').waitFor({timeout:10000});
     previewMs=Math.round(performance.now()-start);
     if(protectedMode){
      assert.match(await p.locator('#results').textContent(),/裝好護蓋前，不得繼續/u,'reviewed text is available immediately in reading pane');
      assert.equal(await p.evaluate(()=>document.querySelector('#pdf-compare-before').toDataURL()===document.querySelector('#pdf-compare-after').toDataURL()),true,
       'a warning not validated for overwrite stays unmodified on the source page');
      assert.equal(await p.locator('[data-public-atlas]').count(),0);
     }

     await p.locator('#pdf-compare-page').selectOption(String(nPages));
     await p.locator('#pdf-compare-stage[data-ready="true"][data-page="'+nPages+'"]').waitFor({timeout:10000});
     assert.equal(await p.evaluate(()=>{
      const a=document.querySelector('#pdf-compare-before'),b=document.querySelector('#pdf-compare-after');
      return a.width===b.width&&a.height===b.height&&a.toDataURL()!==b.toDataURL();
     }),true,'page 2 output must differ visually without changing size');
     if(protectedMode||conflictMode){
      for(let pageNo=2;pageNo<nPages;pageNo++){
       await p.locator('#pdf-compare-page').selectOption(String(pageNo));
       await p.locator('#pdf-compare-stage[data-ready="true"][data-page="'+pageNo+'"]').waitFor({timeout:10000});
       assert.equal(await p.evaluate(pageNo=>{
        const stage=document.getElementById('pdf-compare-stage'),a=document.getElementById('pdf-compare-before'),b=document.getElementById('pdf-compare-after');
        return stage?.dataset.page===String(pageNo)&&stage.dataset.ready==='true'&&a?.width>0&&a.width===b?.width&&a.height===b?.height&&a.toDataURL()!==b.toDataURL();
       },pageNo),true,'disjoint reviewed page '+pageNo+' must visibly translate at unchanged geometry');
      }
     }
     if(rasterPack)assert.match(await p.locator('#repair-results').textContent(),/圖中的量測標記/u);
     assert.equal(workers,0);
     if(atlasMode){assert.equal(await p.locator('[data-public-atlas="'+nPages+'"]').count(),1);assert.equal(await p.locator('#pdf-compare-stage').getAttribute('data-layout-pages'),'0');assert.match(await p.locator('#pdf-compare-note').textContent(),/整份 18 頁/u);}
    }else{
     // The local fallback may use the browser's built-in model. CI proves
     // the exact pack was rejected, not how long unrelated inference takes.
     await p.locator('.doc-tab[data-reviewed-pack-check="miss"]').waitFor({timeout:15000}).catch(async e=>{
      const status=await p.locator('#status').textContent();
      throw new Error(label+' expected a completed rejection before prebuilt asset fetch; actual status: '+status,{cause:e});
     });
     assert.equal(await p.locator('[data-public-result]').count(),0);
    }
    assert.equal(network,0);
    assert.equal(atlasGets,atlasMode&&reused?1:0,'unmatched input must not request the prepared deck');
    results.push({label,reused,...(partialMode&&!reused?{reusedPages:17,processedPages:1,...(fullOcr?{reusedImagePages:17,scannedImagePages:1}:{})}:{}),previewMs,ms:Math.round(performance.now()-start)});
    await cx.close();
   }
   if(protectedMode){
    const local=await b.newContext({...ios?devices['iPhone 13']:name==='android-chromium'?devices['Pixel 7']:{},serviceWorkers:'block'});
    await local.route(/^https?:/u,r=>reviewedFixtureLocalRequest(r.request(),url)?r.continue():r.abort());
    // Prove actual UI readiness instead of bypassing the disabled file input.
    await local.addInitScript(()=>{
     const open=IDBFactory.prototype.open;let delayed=false;
     IDBFactory.prototype.open=function(name,...args){
      const req=open.call(this,name,...args);
      if(name==='paperflow-vetted-memory-v1'&&!delayed){
       delayed=true;
       Object.defineProperty(req,'onsuccess',{set(handler){
        req.addEventListener('success',()=>setTimeout(()=>handler.call(req),500),{once:true});
       }});
      }
      return req;
     };
    });
    const page=await local.newPage();await navigateToFixtureReady(page,url,()=>document.querySelector('#memory-import')?.onchange instanceof Function);
    const scope='fab:document-'+createHash('sha256').update(orig).digest('hex');
    const correction={scope,source:'Do not proceed until the access cover is installed.',translation:'外蓋還沒裝好前，不可繼續。'};
    await page.waitForFunction(()=>document.querySelector('#memory-import')?.disabled===false,null,{timeout:10000}).catch(async cause=>{
     const actual=await page.locator('#memory-status').textContent();
     throw Error('Protected-pack correction import: expected enabled after local memory bootstrap; actual memory status: '+actual,{cause});
    });
    await page.locator('#memory-import').setInputFiles({name:'reviewed-correction.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({schema:'paperflow-corrections-v1',items:[correction]}))});
    await page.waitForFunction(()=>document.getElementById('memory-status').textContent==='已新增 1 筆修正；已有的保留。').catch(async cause=>{
     const actual=await page.locator('#memory-status').textContent();
     throw Error('Protected-pack correction import: expected one confirmed durable correction; actual memory status: '+actual,{cause});
    });
    await page.reload();
    await page.locator('#file').setInputFiles({name:'same-document-with-confirmed-correction.pdf',mimeType:'application/pdf',buffer:orig});
    await page.locator('.doc-tab[data-reviewed-pack-check="miss"]').waitFor({timeout:20000});
    await page.locator('#results section').first().locator('pre[data-side="translation"]').filter({hasText:correction.translation}).waitFor({timeout:20000});
    await page.locator('#pdf-compare-stage[data-ready="true"][data-page="1"]').waitFor({timeout:15000});
    assert.equal(await page.locator('[data-public-result], [data-public-atlas]').count(),0,'Matching corrections must bypass stale prepared overlays');
    assert.notEqual(await page.locator('#pdf-compare-before').evaluate(c=>c.toDataURL()),await page.locator('#pdf-compare-after').evaluate(c=>c.toDataURL()),'The exact validated correction must reach the in-place preview');
    await local.close();
   }
   if(conflictMode)console.log('Verified short reviewed manual retains exact conflicting text and reuses unaffected pages: '+name);
   console.log(JSON.stringify({name,results}));
  }finally{if(!shared)await b.close();}
 }
}finally{app='';probe='';server.closeAllConnections();await new Promise(done=>server.close(done));}

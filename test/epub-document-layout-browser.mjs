// Focused real document parser+preview+same-EPUB export in a browser;
// no full translator build, user documents, external network or models.
import assert from 'node:assert/strict';import {build} from 'esbuild';import {chromium,webkit} from '@playwright/test';import {zipSync,strToU8,unzipSync,strFromU8} from 'fflate';
import {createHash} from 'node:crypto';
import {syntheticEpubArchive} from './epub-document-fixture.mjs';
const archive=syntheticEpubArchive();
const bytes=zipSync(archive),hash=x=>createHash('sha256').update(x).digest('hex');
const built=await build({stdin:{contents:"import {epubDocumentLayout} from './src/epub-document-layout.mjs';import {unzipSync} from 'fflate';globalThis.parseEpub=bytes=>epubDocumentLayout(bytes,{readZip:unzipSync});",resolveDir:process.cwd(),sourcefile:'epub-browser-fixture.mjs'},bundle:true,write:false,format:'iife',platform:'browser'});
const engine=process.env.EPUB_BROWSER==='webkit'?webkit:chromium,browser=await engine.launch(engine===chromium&&process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{}),context=await browser.newContext(),page=await context.newPage(),requests=[];
try{
 page.on('request',r=>{if(/^https?:/u.test(r.url()))requests.push(r.url());});await page.route('**/*',r=>r.abort());
 await page.setContent('<main id="source"></main><main id="target"></main>');await page.addScriptTag({content:built.outputFiles[0].text});
 const result=await page.evaluate(async b=>{
  const raw=Uint8Array.from(b),d=parseEpub(raw),before=document.querySelector('#source'),after=document.querySelector('#target');
  const source=d.sections.map(s=>s.units.map(u=>u.text));d.sections[0].units[0].put('操作前');d.sections[1].units[0].put('檢查腔室');d.sections[1].units[1].put('按下');d.sections[1].units[2].put('開始');
  const receipt=d.renderOfficeComparison({before,after,current:()=>true}),saved=await d.export(),reopen=parseEpub(new Uint8Array(await saved.blob.arrayBuffer()));
  return {source,receipt,before:before.textContent,after:after.textContent,bold:after.querySelector('strong')?.textContent,localImages:after.querySelectorAll('img').length,badScript:globalThis.epubBadScript??false,reopened:reopen.sections.map(s=>s.units.map(u=>u.text)),type:saved.blob.type,output:Array.from(new Uint8Array(await saved.blob.arrayBuffer()))};
 },Array.from(bytes));
 assert.equal(result.type,'application/epub+zip');assert.equal(result.source[0][0],'Before operation');assert.equal(result.source[1][0],'Inspect chamber');assert.equal(result.receipt.translatedVisible,4);assert.match(result.before,/Inspect chamber/);assert.match(result.after,/檢查腔室/);assert.equal(result.bold,'開始');assert.equal(result.localImages,1);assert.equal(result.badScript,false);assert.deepEqual(requests,[]);assert.equal(result.reopened[0][0],'操作前');assert.equal(result.reopened[1][0],'檢查腔室');
 const actual=unzipSync(Uint8Array.from(result.output)),orig=unzipSync(bytes);
 assert.deepEqual(Object.keys(actual).sort(),Object.keys(orig).sort());for(const name of Object.keys(orig).filter(n=>!n.endsWith('.xhtml')))assert.equal(hash(actual[name]),hash(orig[name]),name);assert.match(strFromU8(actual['OPS/Text/a.xhtml']),/<strong>開始<\/strong>/u);
 console.log(JSON.stringify({actualEpub:true,sourceSpineOrder:true,translatedVisible:4,localImage:1,externalRequests:0,originalUnmodifiedMembers:5,reopened:true}));
}finally{await context.close();await browser.close();}

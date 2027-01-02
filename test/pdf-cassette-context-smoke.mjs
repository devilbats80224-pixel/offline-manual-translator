import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {createReadStream} from 'node:fs';
import {once} from 'node:events';
import {PDFDocument,StandardFonts} from 'pdf-lib';
import {getDocument,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {chromium,webkit,devices,expect} from '@playwright/test';
import {openAdvanced,setTestWorkflowState,assertTestWorkflowState} from './open-advanced.mjs';

const mode=process.argv[2]??'desktop',isIos=mode==='ios-webkit';
const server=createServer((q,r)=>{
 if(q.method!=='GET'||q.url!=='/')return r.writeHead(404).end();
 r.writeHead(200,{'content-type':'text/html; charset=utf-8','cache-control':'no-store'});
 createReadStream(process.env.PAPERFLOW_TEST_HTML??'dist/維修手冊_離線翻譯.html').pipe(r);
});
server.listen(0,'127.0.0.1');await once(server,'listening');
const url='http://127.0.0.1:'+server.address().port+'/';
const expected='FEED HOLD 指令只會阻止後續晶圓從進料晶圓匣送入設備處理。';
const original=['The ','FEED HOLD',' command only prevents additional wafers from the input cassette from entering the tool for processing.'];
async function fixture(name,{manual=false,typo=false,edit=false}={}){
 const doc=await PDFDocument.create(),font=await doc.embedFont(StandardFonts.Helvetica),bold=await doc.embedFont(StandardFonts.HelveticaBold);
 doc.setSubject(name);
 const p=doc.addPage([720,300]);
 const lines=[
  'The single-wafer processor runs in '+(manual?'manual':'automatic')+' mode with cassette-to-cassette transfer.',
  'The handler takes a wafer from the input cassette.',
  'Press the STOP button after the first wafer starts loading.',
 ];
 lines.forEach((text,i)=>p.drawText(text,{x:35,y:250-26*i,size:12,font}));
 const q=doc.addPage([720,300]);
 const full=original[2].replace('cassette from',typo?'cassette form':'cassette from').replace('from the input',''+(edit?'into the input':'from the input'));
 let x=35;
 for(const [text,f] of [[original[0],font],[original[1],bold],[full,font]]){
  q.drawText(text,{x,y:250,size:12,font:f});
  x+=f.widthOfTextAtSize(text,12);
 }
 return {name:name+'.pdf',mimeType:'application/pdf',buffer:Buffer.from(await doc.save())};
}
// Compare original-source identity independently of the browser's viewport,
// raster sampling, font rendering, or regenerated PDF file metadata.
async function pageTwoSource(fixture){
 const task=getDocument({data:new Uint8Array(fixture.buffer),disableFontFace:true,useSystemFonts:false,isEvalSupported:false,verbosity:VerbosityLevel.ERRORS});
 try{const doc=await task.promise,page=await doc.getPage(2),content=await page.getTextContent();return content.items.map(x=>x.str??'').join(' ').replace(/\s+/gu,' ').trim();}
 finally{await task.destroy();}
}
let browser;
try{
 browser=await (isIos?webkit:chromium).launch(isIos?{}:{executablePath:process.env.CHROME_PATH});
 const profile=isIos?devices['iPhone 13']:mode==='android-chromium'?devices['Pixel 7']:{};
 const ctx=await browser.newContext({...profile,serviceWorkers:'block'});
 const external=[];
 await ctx.route(/^https?:/u,r=>{if(r.request().url()===url&&r.request().isNavigationRequest())return r.continue();external.push(r.request().method());return r.abort();});
 const p=await ctx.newPage();await p.goto(url,{timeout:60000});
 await assertTestWorkflowState(p,'repeat-enabled',true);
 const open=async f=>{await p.locator('#file').setInputFiles(f);await expect(p.locator('#count')).toHaveText('正文 2 / 2',{timeout:65000});};
 const remove=()=>p.locator('.remove').first().click();
 const pixels=async()=>{
  await p.locator('#pdf-compare-page').selectOption('2');
  await p.locator('#pdf-compare-stage[data-ready="true"][data-page="2"][data-images-ready="true"]:not([data-updating="true"])').waitFor({timeout:15000});
  return p.evaluate(()=>['#pdf-compare-before','#pdf-compare-after'].map(id=>document.querySelector(id).toDataURL()));
 };
 const coldFixture=await fixture('cold'),coldSource=await pageTwoSource(coldFixture);
 await open(coldFixture);
 await expect(p.locator('#results')).toContainText(expected);
 await p.waitForFunction(()=>JSON.parse(localStorage.getItem('paperflow.private-repeat.v1')||'{}').rows?.some(r=>r.pageProof?.keys?.length===2),null,{timeout:15000});
 const cold=await pixels();
 assert.notEqual(cold[0],cold[1],'validated feed limit must be painted');
 await remove();
 const warmFixture=await fixture('renamed');assert.equal(await pageTwoSource(warmFixture),coldSource);
 await open(warmFixture);
 await p.waitForFunction(()=>document.querySelector('#status').textContent.includes('已沿用'),null,{timeout:20000});
 await expect(p.locator('#results')).toContainText(expected);
 const warm=await pixels();
 assert.notEqual(warm[1],warm[0],'restored scope must actually paint its verified Chinese reading; raster typography need not be byte-identical');
 await remove();
 const wrongFixture=await fixture('wrong-context',{manual:true});assert.equal(await pageTwoSource(wrongFixture),coldSource,'wrong context has the same exact native page-two text');
 await open(wrongFixture);
 await expect(p.locator('#results')).not.toContainText(expected);
 const wrong=await pixels();
 assert.ok(wrong[1]===wrong[0],'manual scope may not inherit verified control paint from unchanged page');
 await remove();
 const typoFixture=await fixture('typo-stranger',{typo:true});assert.notEqual(await pageTwoSource(typoFixture),coldSource);
 await open(typoFixture);
 await expect(p.locator('#results')).not.toContainText(expected);
 const typo=await pixels();
 assert.equal(typo[1],typo[0],'unknown edition may not approve a printed transposition');
 assert.ok(external.every(x=>x==='GET'),'no manual data may be sent');
 console.log('cassette feed original and warm paint agree; same page with edited scope and unverified print typo stay original');
}finally{await browser?.close();server.closeAllConnections();server.close();}

import {chromium} from '@playwright/test';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import fs from 'node:fs/promises';
import {stat} from 'node:fs/promises';
import {PDFDocument,StandardFonts,degrees} from 'pdf-lib';
import {makeWorkspace} from '../src/workspace.mjs';
import {defaultTerms} from '../src/glossary.mjs';
import assert from 'node:assert/strict';
const name=resolve('dist/維修手冊_輕量翻譯.html');
assert.ok((await stat(name)).size<5e6,'Light build accidentally carries a large model');
const b=await chromium.launch({executablePath:process.env.CHROME_PATH,headless:true,args:['--disable-background-networking']});
try{
 const c=await b.newContext({offline:true,acceptDownloads:true});const p=await c.newPage();
 const attempted=[];await c.route(/^https?:/u,x=>{attempted.push(x.request().url());return x.abort();});
 // Simulate site feature policy denying model creation; this test must never download a language pack.
 await p.addInitScript(()=>Object.defineProperty(globalThis,'Translator',{value:undefined,configurable:false}));
 await p.goto(pathToFileURL(name).href);
 assert.equal(await p.locator('script[data-resource]').count(),0);
 await p.locator('#prep').click();
 assert.match(await p.locator('#status').textContent(),/不提供本機翻譯/u);
 assert.ok(await p.locator('#go').isDisabled());
 assert.deepEqual(attempted,[]);
 const fresh=await c.newPage();
 await fresh.addInitScript(()=>Object.defineProperty(globalThis,'Translator',{value:{
   availability:async()=> 'downloadable',
   create:async()=>{window.unexpectedModelRequest=true;throw Error('language-pack download attempted');},
 },configurable:false}));
 await fresh.goto(pathToFileURL(name).href);
 await fresh.locator('#prep').click();
 await fresh.waitForFunction(()=>document.getElementById('status').textContent.includes('未回報'));
 assert.equal(await fresh.evaluate(()=>Boolean(window.unexpectedModelRequest)),false);
 assert.ok(await fresh.locator('#go').isDisabled());
 const reader=fresh;
 const narrow=await PDFDocument.create(), pdfPage=narrow.addPage([120,150]);
 const nf=await narrow.embedFont(StandardFonts.Helvetica);
 pdfPage.drawText('OK',{x:10,y:110,font:nf,size:12});
 const cautionPage=narrow.addPage([400,150]), caution='Never load a mask without stripping off the photoresist.';
 cautionPage.drawText(caution,{x:10,y:110,font:nf,size:12});
 const rotatePage=narrow.addPage([400,150]);
 rotatePage.drawText('Rotated caption',{x:100,y:20,font:nf,size:12,rotate:degrees(90)});
 const terms=defaultTerms('fab');
 const narrowFile=new File([await narrow.save()],'narrow.pdf',{type:'application/pdf'});
 const narrowWork=await makeWorkspace([{file:narrowFile,glossary:terms,sections:[{label:'PDF 第 1 頁',lines:['OK'],result:['保護蓋必須確認沒有變形和破裂'],caution:false,review:false},{label:'PDF 第 2 頁',lines:[caution],result:['請先卸載光罩。'],caution:false,review:false},{label:'PDF 第 3 頁',lines:['Rotated caption'],result:['旋轉的圖說'],caution:false,review:false}]}],terms,'fab');
 await reader.locator('#workspace-open').setInputFiles({name:'narrow.paperflow',mimeType:'application/octet-stream',buffer:Buffer.from(await narrowWork.arrayBuffer())});
 await reader.waitForFunction(()=>document.querySelector('#filename').textContent==='narrow.pdf');
 const pdfDl=reader.waitForEvent('download');
 await reader.locator('#save').click();
 const exported=await pdfDl;
 assert.match(exported.suggestedFilename(),/有待排版/u);
 assert.match(await reader.locator('#status').textContent(),/1 處操作指令保留英文/u);
 const restored=await PDFDocument.load(await fs.readFile(await exported.path()));
 assert.deepEqual(restored.getPages()[1].node.Contents().toString(),cautionPage.node.Contents().toString(),'Safety instruction page must not receive a translation overlay');
 const reportDl=reader.waitForEvent('download');
 await reader.locator('#layout-report').click();
 const report=JSON.parse(await fs.readFile(await (await reportDl).path(),'utf8'));
 assert.equal(report[0].page,1);
 assert.equal(report[0].state,'overflow');
 assert.equal(report[0].originalLines,1);
 assert.ok(report[0].linesAtOriginalSize>1);
 assert.equal(report[0].fontPercent,null);
 assert.deepEqual([report[1].page,report[1].state],[3,'unsupported-layout']);
 assert.equal(restored.getPages()[2].node.Contents().toString(),rotatePage.node.Contents().toString());
 assert.deepEqual(attempted,[]);
 console.log('LIGHT BUILD: no weights; disabled/unrecognized model fails closed without attempting download; no requests');
}finally{await b.close();}

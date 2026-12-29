// Current full package and CI-only controlled fixture, invented PDF only. The controlled fixture provider
// is deliberately adversarial and no model downloads or network are allowed.
import assert from 'node:assert/strict';
import {chromium} from '@playwright/test';
import {PDFDocument,StandardFonts} from 'pdf-lib';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import {defaultTerms} from '../src/glossary.mjs';
import {parseGlossary} from '../src/core.mjs';
import {makeWorkspace} from '../src/workspace.mjs';
import {openAdvanced,openUtility} from './open-advanced.mjs';

const full=resolve('dist/維修手冊_離線翻譯.html'),lite=resolve('dist/ci-no-model-test-fixture.html');
const terms=new Map(parseGlossary(defaultTerms('fab')));
for(const row of [['traction tool','牽引工具'],['university','大學'],['etch tool','牽引工具'],['chamber wall','牽引工具']])terms.set(...row);
const glossary=[...terms].map(([en,zh])=>en+' = '+zh).join('\n');
const badSource='Prepare the sample.',known=['Etch tool','Chamber wall','Yale University Cleanroom'];
async function fixture(rows){
 const pdf=await PDFDocument.create(),font=await pdf.embedFont(StandardFonts.Helvetica);
 for(const block of rows){const p=pdf.addPage([612,792]);block.forEach((s,i)=>p.drawText(s,{x:72,y:670-i*100,size:14,font}));}
 return Buffer.from(await pdf.save());
}
const sourcePdf=await fixture([[badSource],known]),fresh=await fixture([[badSource,...known]]),stored=await makeWorkspace([{
 file:new File([sourcePdf],'synthetic-domain-carryover.pdf',{type:'application/pdf'}),
 sections:[{label:'PDF 第 1 頁',lines:[badSource],result:['準備大學。'],review:false,caution:false}],
 glossary,imageSections:[],imageGlossary:'',repairs:[]
}],glossary,'fab'),snapshot=Buffer.from(await stored.arrayBuffer());
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH,args:['--disable-background-networking']});
let outward=0;
async function usePackage(file,task){
 const c=await browser.newContext({offline:true,serviceWorkers:'block',acceptDownloads:true});
 try{
  await c.route(/^https?:/u,r=>{outward++;return r.abort();});await c.routeWebSocket('**/*',async s=>{outward++;await s.close();});
  await c.addInitScript(()=>Object.defineProperty(globalThis,'Translator',{value:{availability:async()=> 'available',create:async()=>({translate:async()=> '準備大學。'})},configurable:false}));
  const page=await c.newPage();await page.goto(pathToFileURL(file).href);
  for(const id of ['public-auto','public-sentence-enable'])await page.locator('#'+id).evaluate(e=>{e.checked=false;e.dispatchEvent(new Event('change'));});
  await task(page);
 }finally{await c.close();}
}
async function pair(page,p){
 return page.locator('#results > section').nth(p-1).evaluate(e=>({source:e.querySelector('[data-side=source]').textContent.split('\n'),target:e.querySelector('[data-side=translation]').textContent.split('\n')}));
}
function verifyKnown(data){
 for(const [source,expected] of [[known[0],'蝕刻設備'],[known[1],'腔室壁'],[known[2],'耶魯大學無塵室']]){
  const i=data.source.indexOf(source);assert.ok(i>=0);assert.ok(data.target[i].includes(expected));assert.doesNotMatch(data.target[i],/牽引工具/u);
 }
}
try{
 for(const file of [full,lite])await usePackage(file,async page=>{
  // Old stored source row must not become active just because it was saved.
  const input=await openAdvanced(page,'workspace-open');await input.setInputFiles({name:'synthetic-domain-carryover.paperflow',mimeType:'application/octet-stream',buffer:snapshot});
  await page.waitForFunction(()=>document.getElementById('count')?.textContent==='正文 1 / 2',null,{timeout:30000});
  const first=await pair(page,1);assert.deepEqual(first.source,[badSource]);assert.deepEqual(first.target,[badSource]);
  await page.locator('#go').click();await page.waitForFunction(()=>document.getElementById('count')?.textContent==='正文 2 / 2',null,{timeout:30000});
  verifyKnown(await pair(page,2));assert.deepEqual((await pair(page,1)).target,[badSource]);
 });
 await usePackage(lite,async page=>{
  await openUtility(page,'settings');
  
  const text=page.locator('#terms');await text.evaluate((el,value)=>{el.value=value;el.dispatchEvent(new Event('change',{bubbles:true}));},glossary);assert.equal(await page.locator('#prep').isVisible(),false);await page.locator('#prep').dispatchEvent('click');
  await page.waitForFunction(()=>document.getElementById('status')?.textContent.includes('已啟用'),null,{timeout:10000});
  await page.locator('#file').setInputFiles({name:'synthetic-fresh-source.pdf',mimeType:'application/pdf',buffer:fresh});
  await page.waitForFunction(()=>document.getElementById('count')?.textContent==='正文 1 / 1',null,{timeout:30000});
  const one=await pair(page,1);const i=one.source.indexOf(badSource);assert.ok(i>=0);assert.equal(one.target[i],badSource);verifyKnown(one);
 });
 assert.equal(outward,0);console.log('Packaged full and controlled fixture: historical partial/reopen source senses held; controlled fixture provider rejected unrelated draft, approved mechanical and printed institution names unchanged; outward 0.');
}finally{await browser.close();}

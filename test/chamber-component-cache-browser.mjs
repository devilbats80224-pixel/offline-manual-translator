import assert from 'node:assert/strict';
import {chromium} from '@playwright/test';
import {PDFDocument,StandardFonts} from 'pdf-lib';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';

// Two pages share the same verbatim list and the same maintenance family.
const paper=resolve(process.env.PAPERFLOW_TEST_LITE_HTML??'dist/維修手冊_輕量翻譯.html');
const raw='SLIT VALVE, CHAMBER, PUMP PORT . . . .';
const typed='Vacuum Chamber Components:',other='Other Field:';
const expected='狹縫閥、Chamber、抽氣口……';
const launch=process.env.PAPERFLOW_TEST_CHROMIUM?{executablePath:process.env.PAPERFLOW_TEST_CHROMIUM}:{};
const browser=await chromium.launch({...launch,args:['--disable-background-networking']});
async function run(tags,label){
 const c=await browser.newContext({offline:true,serviceWorkers:'block'});
 try{
  await c.route(/^https?:/u,r=>r.abort());
  const p=await c.newPage();
  await p.addInitScript(()=>{
   Object.defineProperty(globalThis,'Translator',{value:{availability:async()=> 'available',create:async()=>({translate:async()=> '合成模型對照結果。'})}});
  });
  const pdf=await PDFDocument.create(),font=await pdf.embedFont(StandardFonts.Helvetica);
  for(const t of tags){
   const page=pdf.addPage([612,792]);
   for(const [content,y] of [['Vacuum Chamber Preventive Maintenance',680],[t,610],[raw,575]])
    page.drawText(content,{x:100,y,font,size:14});
  }
  await p.goto(pathToFileURL(paper).href);
  await p.locator('#prep').dispatchEvent('click');
  await p.waitForFunction(()=>document.getElementById('status').textContent.includes('已啟用'),null,{timeout:10000});
  await p.locator('#file').setInputFiles({name:'synthetic-component-fields.pdf',mimeType:'application/pdf',buffer:Buffer.from(await pdf.save())});
  await p.waitForFunction(n=>document.getElementById('count').textContent==='正文 '+n+' / '+n,tags.length,{timeout:22000});
  const all=await p.locator('#results pre').allTextContents();
  assert.equal(all.length,tags.length*2,`${label}: expected one reading and original per page`);
  const last=(text)=>text.trim().split('\n').at(-1);
  tags.forEach((tag,i)=>assert.equal(last(all[i*2+1]),raw,`${label}: synthetic target not present as native original on page ${i+1} (${tag})`));
  return tags.map((_,i)=>last(all[i*2]));
 }finally{await c.close();}
}
try{
 const [generic]=await run([other],'control (no typed field)');
 assert.notEqual(generic,expected,'control must exercise fallback independently of native field approval');
 assert.deepEqual(await run([typed,other],'typed first then generic'),[expected,generic],
  'typed first: generic page must equal independent fallback, not reuse scoped translation');
 assert.deepEqual(await run([other,typed],'generic first then typed'),[generic,expected],
  'generic first: typed page must use approved names, not reuse generic page draft');
 console.log('Packaged Lite: scoped typed component and ordinary fallback remain distinct in both page orders (3 synthetic documents).');
}finally{await browser.close();}

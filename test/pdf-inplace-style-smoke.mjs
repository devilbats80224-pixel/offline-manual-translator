import {chromium,devices} from '@playwright/test';
import {PDFDocument,StandardFonts,rgb} from 'pdf-lib';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';

const browser=await chromium.launch({executablePath:process.env.CHROME_PATH});
try{
 const pdf=await PDFDocument.create(),page=pdf.addPage([500,500]),f=await pdf.embedFont(StandardFonts.HelveticaBold);
 const source='Vacuum Chamber Components:', x=50,y=400,size=12;
 page.drawText(source,{x,y,size,font:f,color:rgb(0,0,0)});
 page.drawLine({start:{x:x+.25,y:y-2.25},end:{x:x+f.widthOfTextAtSize(source.slice(0,-1),size),y:y-2.25},thickness:1,color:rgb(0,0,0)});
 page.drawLine({start:{x:30,y:370},end:{x:380,y:370},thickness:1,color:rgb(0,0,0)});
 const bytes=Buffer.from(await pdf.save());
 for(const [label,profile] of [['desktop',{}],['mobile',devices['Pixel 7']]]){
  const context=await browser.newContext({...profile,offline:true}),p=await context.newPage();
  await p.goto(pathToFileURL(resolve(process.env.PAPERFLOW_TEST_HTML??'dist/維修手冊_離線翻譯.html')).href,{timeout:60000});
  await p.locator('#file').setInputFiles({name:'in-place-style.pdf',mimeType:'application/pdf',buffer:bytes});
  await p.waitForFunction(()=>{const s=document.querySelector('#pdf-compare-stage');return s.dataset.ready==='true'&&s.dataset.imagesReady==='true';},null,{timeout:90000});
  const r=await p.evaluate(()=>{
    const canvases=['before','after'].map(i=>document.querySelector('#pdf-compare-'+i));
    return canvases.map(c=>{
      const ctx=c.getContext('2d'),s=c.width/500;
      const span=(a,b,y)=>{
        const rows=[-1,0,1].map(d=>ctx.getImageData(Math.round(a*s),Math.round((500-y)*s)+d,Math.round((b-a)*s),1).data);
        return Math.max(...rows.map(a=>Array.from({length:a.length/4},(_,i)=>a[i*4]<125?1:0).reduce((a,b)=>a+b,0)));
      };
      return {whole:span(49,290,397.75),oldTail:span(155,210,397.75),rule:span(32,375,370)};
    });
  });
  assert.ok(r[0].whole>245,label+': original underline missing '+JSON.stringify(r));
  assert.ok(r[1].whole>110&&r[1].whole<205,label+': translated underline did not resize '+JSON.stringify(r));
  assert.equal(r[1].oldTail,0,label+': old English underline tail still visible '+JSON.stringify(r));
  assert.equal(r[1].rule,r[0].rule,label+': unrelated separator was changed '+JSON.stringify(r));
  await context.close();
  console.log(label+': expected shortened black underline and unchanged separator; actual '+JSON.stringify(r));
 }
}finally{await browser.close();}

await import("./pdf-maintenance-timing-smoke.mjs");

await import("./pdf-kit-underline-smoke.mjs");

await import("./pdf-ui-tab-ink-smoke.mjs");

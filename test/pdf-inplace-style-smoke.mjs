import {chromium,devices} from '@playwright/test';
import {PDFDocument,StandardFonts,rgb} from 'pdf-lib';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import {withOwnerGlyphStyle,assertSameSourcePixels} from './fixture-owner-glyph-style.mjs';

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
  const r=await p.evaluate(withOwnerGlyphStyle(({owner,x,y,size})=>{
   return ['before','after'].map(id=>{
    const c=document.querySelector('#pdf-compare-'+id),ctx=c.getContext('2d'),s=c.width/500;
    const raw=ctx.getImageData(0,0,c.width,c.height).data;
    const rect=(l,h,r,b)=>[l*s,(500-h)*s,r*s,(500-b)*s];
    const glyph=owner({rgba:raw,width:c.width,height:c.height,rect:rect(x-size,y+size,500,y-size),ink:'black',underline:true});
    const [l,t,rr,bb]=rect(30,370+1,380,370-1).map(Math.round);
    return {glyph,rule:Array.from(ctx.getImageData(l,t,rr-l,bb-t).data)};
   });
  }),{x,y,size});
  assert.ok(r.every(v=>v.glyph.attached),label+': underline must physically follow each rendered heading '+JSON.stringify(r.map(v=>v.glyph)));
  assertSameSourcePixels(assert,r[0].rule,r[1].rule,label+': unrelated separator was changed');
  await context.close();
  console.log(label+': expected attached black underline and unchanged separator; actual '+JSON.stringify(r.map(v=>v.glyph)));
 }
}finally{await browser.close();}

await import("./pdf-maintenance-timing-smoke.mjs");

await import("./pdf-kit-underline-smoke.mjs");

await import("./pdf-ui-tab-ink-smoke.mjs");

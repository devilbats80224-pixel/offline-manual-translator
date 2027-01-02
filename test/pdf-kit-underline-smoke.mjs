import {chromium,devices} from '@playwright/test';
import {PDFDocument,StandardFonts,rgb} from 'pdf-lib';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import {withOwnerGlyphStyle,assertSameSourcePixels} from './fixture-owner-glyph-style.mjs';
const doc=await PDFDocument.create(),p=doc.addPage([612,792]),font=await doc.embedFont(StandardFonts.HelveticaBold);
const x=66,h=10.98,ink=rgb(0,0,0),blue=rgb(0,.44,.75),code='HT4500-DGAS4',prefix='PM Kit P/N: ';
const w=t=>font.widthOfTextAtSize(t,h);
function text(t,y,color=ink){p.drawText(t,{x,y,size:h,font,color});}
function line(l,r,y,color){p.drawLine({start:{x:l,y},end:{x:r,y},thickness:1.08,color});}
const heading='Vacuum Chamber Products';
text(heading+':',199.14);line(x,x+w(heading),197.82,ink);
text('AMAT ENDURA® Degas Chamber PM Kit',185.987);
text(prefix+code,172.72,blue);const codeLeft=x+w(prefix);
line(codeLeft,x+w(prefix+code),170.69,blue);
line(50,375,213,ink);
const bytes=Buffer.from(await doc.save());
const b=await chromium.launch({executablePath:process.env.CHROME_PATH});
try{
 for(const [label,options] of [['desktop',{}],['mobile',devices['Pixel 7']]]){
  const c=await b.newContext({...options,offline:true}),p=await c.newPage();
  await p.goto(pathToFileURL(resolve(process.env.PAPERFLOW_TEST_HTML??'dist/維修手冊_離線翻譯.html')).href);
  await p.locator('#file').setInputFiles({name:'cover-kit-underlines.pdf',mimeType:'application/pdf',buffer:bytes});
  await p.waitForFunction(()=>document.querySelector('#pdf-compare-stage').dataset.ready==='true',null,{timeout:25000});
  const probe=await p.evaluate(withOwnerGlyphStyle(({x,h,codeLeft,codeEnd,owner})=>{
   return ['before','after'].map(key=>{
    const v=document.querySelector('#pdf-compare-'+key),g=v.getContext('2d'),s=v.height/792;
    const rect=(l,hi,r,lo)=>[l*s,(792-hi)*s,r*s,(792-lo)*s];
    const data=g.getImageData(0,0,v.width,v.height).data;
    const get=(box)=>{const [l,t,r,b]=box.map(Math.round);return Array.from(g.getImageData(l,t,r-l,b-t).data);};
    return {heading:owner({rgba:data,width:v.width,height:v.height,rect:rect(x-h,199.14+h,612,199.14-h/2),ink:'black',underline:true}),
      code:get(rect(codeLeft+1,172.72+h,codeEnd+1,170.69-1)),rule:get(rect(50,214,375,212))};
   });
  }),{x,h,codeLeft,codeEnd:x+w(prefix+code)});
  assert.ok(probe.every(v=>v.heading.attached),label+' heading underline follows actual rendered glyphs '+JSON.stringify(probe.map(v=>v.heading)));
  assertSameSourcePixels(assert,probe[0].code,probe[1].code,label+' original blue SKU and underline stays untouched');
  assertSameSourcePixels(assert,probe[0].rule,probe[1].rule,label+' unrelated horizontal divider stays untouched');
  assert.match(await p.locator('#results').textContent(),/料號：HT4500-DGAS4/u);
  await c.close();
 }
}finally{await b.close();}

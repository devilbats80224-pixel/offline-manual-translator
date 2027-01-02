import {chromium} from '@playwright/test';
import {PDFDocument,StandardFonts,rgb} from 'pdf-lib';
import assert from 'node:assert/strict';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {withOwnerGlyphStyle,assertSameSourcePixels} from './fixture-owner-glyph-style.mjs';
const source='Trace Display Options',zh='曲線顯示選項';
const doc=await PDFDocument.create(),page=doc.addPage([400,400]);
const regular=await doc.embedFont(StandardFonts.Helvetica),bold=await doc.embedFont(StandardFonts.HelveticaBold),quoteFont=await doc.embedFont(StandardFonts.HelveticaOblique);
let x=40;
for(const [text,font,color] of [
 ['6. Click on the "',regular,rgb(0,0,0)],
 [source,bold,rgb(.10,.44,.75)],
 ['"',quoteFont,rgb(0,0,0)],
 [' tab',regular,rgb(0,0,0)],
]){
 page.drawText(text,{x,y:300,font,size:12,color});
 x+=font.widthOfTextAtSize(text,12);
}
page.drawLine({start:{x:40,y:273},end:{x:330,y:273},thickness:2,color:rgb(.9,.1,.1)});
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH});
try{
 const ctx=await browser.newContext({offline:true}),p=await ctx.newPage();
 await p.goto(pathToFileURL(resolve(process.env.PAPERFLOW_TEST_HTML??'dist/維修手冊_離線翻譯.html')).href,{timeout:60000});
 await p.locator('#terms').evaluate((e,value)=>{e.value+='\n'+value;e.dispatchEvent(new Event('input',{bubbles:true}));},source+' = '+zh);
 await p.locator('#file').setInputFiles({name:'synthetic-tab.pdf',mimeType:'application/pdf',buffer:Buffer.from(await doc.save())});
 await p.waitForFunction(()=>{const s=document.querySelector('#pdf-compare-stage');return s.dataset.ready==='true'&&s.dataset.imagesReady==='true';},null,{timeout:90000});
 const output=await p.locator('#results [data-side=translation]').textContent();
 assert.match(output,/點選「曲線顯示選項（Trace Display Options）」頁籤/u);
 const samples=await p.evaluate(withOwnerGlyphStyle(({owner})=>{
  return ['before','after'].map(id=>{
   const c=document.querySelector('#pdf-compare-'+id),g=c.getContext('2d'),s=c.width/400;
   const rgba=g.getImageData(0,0,c.width,c.height).data;
   const body=[40*s,(400-312)*s,400*s,(400-294)*s];
   const identify=(ink)=>owner({rgba,width:c.width,height:c.height,rect:body,ink});
   const [l,t,r,b]=[39*s,(400-275)*s,331*s,(400-271)*s].map(Math.round);
   return {neutral:identify('black'),blue:identify('blue'),line:Array.from(g.getImageData(l,t,r-l,b-t).data)};
  });
 }),{});
 assert.ok(samples.every(v=>v.neutral.glyph&&v.blue.glyph&&v.neutral.glyph[0]<v.blue.glyph[0]),'only the tab label may inherit blue ink: '+JSON.stringify(samples.map(v=>({neutral:v.neutral,blue:v.blue}))));
 assertSameSourcePixels(assert,samples[0].line,samples[1].line,'adjacent rule must not be changed');
 await ctx.close();
 console.log('Verified tab preview: translated once; finite neighboring black ink, blue label and unchanged separator');
}finally{await browser.close();}

import {chromium,devices} from '@playwright/test';
import {PDFDocument,StandardFonts,rgb} from 'pdf-lib';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';

const browser=await chromium.launch({executablePath:process.env.CHROME_PATH});
try{
 const pdf=await PDFDocument.create(),pg=pdf.addPage([612,792]),plain=await pdf.embedFont(StandardFonts.Helvetica),bold=await pdf.embedFont(StandardFonts.HelveticaBold);
 const blue=rgb(0,.35,.73),yellow=rgb(1,1,0), x=234, size=12;
 const t=(text,y,left=x,font=plain)=>pg.drawText(text,{x:left,y,font,size,color:blue});
 t('New Procedure:',270,90,bold);
 t('1 hour using Diamond ScrubPAD, ScrubWRIGHT Pen,',270);
 t('MiraWIPE and MiraSWABS',256);
 t('Recovery time:',241,x,bold);
 t('24 hours',241,342);
 const lead='Interval: ',tail='ABLE TO EXTEND CHAMBER PM OUT 1.5X to';
 const start=x+bold.widthOfTextAtSize(lead,size);
 pg.drawRectangle({x:start,y:224,width:bold.widthOfTextAtSize(tail,size),height:14,color:yellow});
 t(lead+tail,227,x,bold);
 pg.drawRectangle({x,y:210,width:bold.widthOfTextAtSize('2X CURRENT INTERVAL',size),height:14,color:yellow});
 t('2X CURRENT INTERVAL',213,x,bold);
 const bytes=Buffer.from(await pdf.save());
 for(const [label,profile] of [['desktop',{}],['mobile',devices['Pixel 7']]]){
  const context=await browser.newContext({...profile,offline:true}),p=await context.newPage();
  await p.goto(pathToFileURL(resolve(process.env.PAPERFLOW_TEST_HTML??'dist/維修手冊_離線翻譯.html')).href,{timeout:60000});
  await p.locator('#file').setInputFiles({name:'maintenance-timing-rows.pdf',mimeType:'application/pdf',buffer:bytes});
  await p.waitForFunction(()=>document.querySelector('#pdf-compare-stage').dataset.ready==='true',null,{timeout:80000});
  const body=await p.locator('#results pre[data-side=translation]').textContent();
  assert.match(body,/(?:^|\n)機台恢復時間：\s*\n24 小時(?:\s*\n|$)/u,label+': Recovery label and its value must not be appended to the consumables');
  assert.match(body,/(?:^|\n)保養週期：可延長至目前的 1.5～2 倍。/u,label+': Interval label and translated range must be retained');
  const pixels=await p.evaluate(()=>{
   const cols=['before','after'].map(z=>document.querySelector('#pdf-compare-'+z));
   return cols.map(c=>{
    const g=c.getContext('2d'),s=c.height/792;
    const tally=(l,r,hi,lo)=>{
      const d=g.getImageData(Math.round(l*s),Math.round((792-hi)*s),Math.round((r-l)*s),Math.round((hi-lo)*s)).data;
      let blue=0,yellow=0;for(let i=0;i<d.length;i+=4){if(d[i+2]>d[i]+55&&d[i+2]>d[i+1]+30)blue++;if(d[i]>220&&d[i+1]>220&&d[i+2]<95)yellow++;}
      return {blue,yellow};
    };
    return {recovery:tally(234,322,252,239),hours:tally(342,390,252,239),interval:tally(234,540,238,211),otherRow:tally(234,540,268,254)};
   });
  });
  assert.ok(pixels[1].recovery.blue>55&&pixels[1].hours.blue>45,label+': both blue glyph groups still sit on same recovery baseline '+JSON.stringify(pixels));
  assert.ok(pixels[1].interval.yellow>250,label+': interval keeps a visible yellow emphasis '+JSON.stringify(pixels));
  assert.ok(pixels[1].interval.yellow<pixels[0].interval.yellow,label+': the yellow emphasis follows the shorter Traditional Chinese width '+JSON.stringify(pixels));
  await context.close();
  console.log(label+': confirmed separate recovery and interval bands, preserved color and resized emphasis');
 }
}finally{await browser.close();}

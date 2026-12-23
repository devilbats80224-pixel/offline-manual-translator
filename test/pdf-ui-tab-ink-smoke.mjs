import {chromium} from '@playwright/test';
import {PDFDocument,StandardFonts,rgb} from 'pdf-lib';
import assert from 'node:assert/strict';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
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
 // Use the actual reviewed glossary UI, not programmatic injection of
 // an unapproved pair. The visual/translation acceptance below is unchanged.
 await p.locator('#reference-tools > summary').click();
 await p.getByText('進階：指定現場術語',{exact:true}).click();
 await p.waitForFunction(()=>!document.querySelector('#memory-enabled').disabled,null,{timeout:10000});
 const field=p.locator('#terms'),baseGlossary=await field.inputValue();
 await field.fill(baseGlossary+'\n'+source+' = '+zh+'\npump assembly = 舞蹈社');
 await field.press('Tab');
 const review=p.locator('#custom-glossary-review');
 const box=review.getByRole('checkbox',{name:new RegExp(source+' = '+zh,'iu')});
 const unrelated=review.getByRole('checkbox',{name:'pump assembly = 舞蹈社'});
 assert.equal(await box.isChecked(),false,'new UI glossary candidate must be dormant by default');
 assert.equal(await unrelated.isChecked(),false,'unreviewed unrelated meaning remains dormant');
 assert.equal(await p.locator('#custom-glossary-approve').isDisabled(),true);
 await unrelated.evaluate(el=>{el.checked=true;el.dispatchEvent(new Event('change',{bubbles:true}));el.checked=false;});
 assert.equal(await p.locator('#custom-glossary-approve').isDisabled(),true,'untrusted synthetic selection must not confer approval');
 await box.check();
 await p.locator('#custom-glossary-approve').click();
 await p.waitForFunction(()=>document.querySelector('#memory-status').textContent.includes('已確認 1 個自訂術語'),null,{timeout:10000});
 assert.equal(await unrelated.isChecked(),false,'the unrelated pasted candidate was not selected or approved');
 assert.equal(await p.locator('#custom-glossary-approve').isDisabled(),true);
 await p.locator('#file').setInputFiles({name:'synthetic-tab.pdf',mimeType:'application/pdf',buffer:Buffer.from(await doc.save())});
 await p.waitForFunction(()=>{const s=document.querySelector('#pdf-compare-stage');return s.dataset.ready==='true'&&s.dataset.imagesReady==='true';},null,{timeout:90000});
 const output=await p.locator('#results [data-side=translation]').textContent();
 assert.match(output,/點選「曲線顯示選項（Trace Display Options）」頁籤/u);
 const samples=await p.evaluate(()=>{
  return ['before','after'].map(id=>{
   const c=document.querySelector('#pdf-compare-'+id),g=c.getContext('2d'),scale=c.width/400;
   const count=(x0,y0,w0,h0)=>{
    const a=g.getImageData(Math.floor(x0*scale),Math.floor(y0*scale),Math.ceil(w0*scale),Math.ceil(h0*scale)).data;
    let neutral=0,blue=0,red=0;
    for(let i=0;i<a.length;i+=4){
     const [r,g,b]=a.slice(i,i+3);
     neutral+=r<110&&Math.max(r,g,b)-Math.min(r,g,b)<18?1:0;
     blue+=b>r+48&&b>g+20?1:0;
     red+=r>g+75&&r>b+75?1:0;
    }
    return {neutral,blue,red};
   };
   return {body:count(40,86,245,20),lead:count(40,86,21,20),line:count(39,124,293,7)};
  });
 });
 assert.ok(samples.every(x=>x.body.neutral>20&&x.body.blue>20),JSON.stringify(samples));
 assert.ok(samples[1].lead.neutral>16&&samples[1].lead.blue===0,'only the tab label may inherit blue ink: '+JSON.stringify(samples));
 assert.equal(samples[1].line.red,samples[0].line.red,'adjacent rule must not be changed');
 await ctx.close();
 console.log('Verified tab preview: translated once; finite neighboring black ink, blue label and unchanged separator');
}finally{await browser.close();}

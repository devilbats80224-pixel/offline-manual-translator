import {chromium,devices} from '@playwright/test';
import {PDFDocument,StandardFonts,rgb} from 'pdf-lib';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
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
  const probe=await p.evaluate(({x,codeLeft,headingEnd})=>{
   return ['before','after'].map(key=>{
    const v=document.querySelector('#pdf-compare-'+key),g=v.getContext('2d'),s=v.height/792;
    function region(l,r,y,target,color){
     const Y=Math.floor((792-y)*s),L=Math.floor(l*s),W=Math.ceil((r-l)*s);
     const q=Array.from({length:target},(_,i)=>g.getImageData(L,Y+i-Math.floor(target/2),W,1).data);
     const count=Math.max(...q.map(row=>Array.from({length:W},(_,i)=>{
      const p=i*4;return color==='black'?row[p]<120&&row[p+1]<120&&row[p+2]<120:row[p+2]>row[p]+60&&row[p+2]>row[p+1]+35;
     }).filter(Boolean).length));
     return count;
    }
    const crop=g.getImageData(Math.ceil((codeLeft+1)*s),Math.floor((792-182)*s),Math.ceil((239-codeLeft)*s),Math.ceil(14*s)).data;
    return {bar:region(x-1,headingEnd+1,197.82,3,'black'),tail:region(x+110,headingEnd,197.82,3,'black'),blue:region(codeLeft,239,170.69,3,'blue'),rule:region(50,375,213,3,'black'),
      codeChecksum:Array.from(crop).reduce((a,n,i)=>(a+(n*(i+1))%65521)%4294967291,0)};
   });
  },{x,codeLeft,headingEnd:x+w(heading)});
  assert.ok(probe[0].bar-probe[1].bar>25&&probe[1].bar>70&&probe[1].tail===0,label+' heading underline must end with translated glyphs '+JSON.stringify(probe));
  assert.equal(probe[1].blue,probe[0].blue,label+' original exact SKU underline stays attached to unchanged SKU');
  assert.equal(probe[1].codeChecksum,probe[0].codeChecksum,label+' exact original blue SKU glyphs and underline must remain in the source row');
  assert.equal(probe[1].rule,probe[0].rule,label+' unrelated horizontal divider stays untouched');
  assert.match(await p.locator('#results').textContent(),/料號：HT4500-DGAS4/u);
  await c.close();
 }
}finally{await b.close();}

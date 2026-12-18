import assert from 'node:assert/strict';
import {createReadStream,statSync} from 'node:fs';
import {readFile} from 'node:fs/promises';
import {createServer} from 'node:http';
import {chromium} from '@playwright/test';
import {PDFDocument,PDFDict,PDFName,StandardFonts,rgb} from 'pdf-lib';

const html=process.env.PAPERFLOW_TEST_HTML??'dist/維修手冊_離線翻譯.html', size=statSync(html).size;
const control='7. Be sure to wipe every pump port, slit valve, and O-ring surface.';
const reflector='8) Use a freshly IPA-saturated MiraWIPE® to wipe the upper reflector plate.';
const changed=reflector.replace('upper','lower');
const zh1='務必擦拭所有泵浦孔、狹縫閥和 O 型環表面。';
const zh2='用剛以 IPA 浸透的 MiraWIPE® 高纖無塵布擦拭上方反射板。';

async function fixture(second,tag){
 const pdf=await PDFDocument.create(),font=await pdf.embedFont(StandardFonts.Helvetica);
 pdf.setTitle(tag);
 const page=pdf.addPage([680,288]);
 for(const [line,y] of [
  ['Process chamber – final wipe: IPA-saturated MiraWIPE®',240],
  [control,171],[second,101],
 ])page.drawText(line,{x:44,y,size:13,font});
 page.drawRectangle({x:557,y:112,width:54,height:36,color:rgb(.10,.44,.84)});
 return Buffer.from(await pdf.save());
}
const pair=await Promise.all([fixture(reflector,'fixture A'),fixture(changed,'fixture B'),fixture(reflector,'distinct re-open fixture C')]);
const server=createServer((q,r)=>{
 if(q.url!=='/'||q.method!=='GET')return r.writeHead(404).end();
 r.writeHead(200,{'Content-Type':'text/html;charset=utf-8','Content-Length':size});createReadStream(html).pipe(r);
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const url='http://127.0.0.1:'+server.address().port+'/';
let browser,phase='launch';
try{
 browser=await chromium.launch({executablePath:process.env.CHROME_PATH});
 const context=await browser.newContext({serviceWorkers:'block'});
 const outside=[];
 await context.route(/^https?:/u,r=>r.request().isNavigationRequest()&&r.request().url()===url?r.continue():(outside.push(r.request().method()),r.abort()));
 await context.addInitScript(()=>{
  window.syntheticWipeCalls=[];
  const Native=Worker;
  window.Worker=function(url,options){
   if(!options?.name?.startsWith('offline-translation'))return new Native(url,options);
   return {onmessage:null,onerror:null,terminate(){},postMessage(m){
    if(m.type!=='prepare')window.syntheticWipeCalls.push(m.text);
    const value=m.type==='prepare'?true:m.text==='Safety check'?'安全檢查':m.text;
    queueMicrotask(()=>this.onmessage?.({data:{type:'result',id:m.id,value}}));
   }};
  };
  window.Worker.prototype=Object.create(Native.prototype);
 });
 async function inspect(data,label,positive){
  phase=label+' read/translate';
  const page=await context.newPage();
  await page.goto(url,{timeout:90000});
  await page.locator('#file').setInputFiles({name:'synthetic.pdf',mimeType:'application/pdf',buffer:data});
  await page.locator('.doc-tab[data-stage=ready]').waitFor({timeout:35000});
  const output=await page.locator('#results pre[data-side=translation]').first().textContent();
  assert.ok(output.includes(zh1),'missing approved all-targets instruction');
  assert.equal(output.includes(zh2),positive,'only the approved upper reflector role may render');
  const calls=await page.evaluate(()=>window.syntheticWipeCalls);
  assert.equal(calls.some(x=>/every pump port|upper reflector plate/i.test(x)),false,'approved relationship reached the mock model');
  if(!positive){
   // Existing glossary can translate tools in a held row without approving its action.
   // Assert the actual lower direction survives for review and no upper-role wording crosses scope.
   const lowerRow=output.split(/\n/u).find(t=>t.includes('lower reflector plate'));
   assert.ok(lowerRow?.includes('to wipe the lower reflector plate'),'the held original action/direction disappeared or changed');
   assert.ok(calls.some(t=>t.includes('lower reflector plate')),'unapproved role must take the ordinary translation path');
   const warning=await page.locator('#results small').allTextContents();
   assert.ok(warning.some(t=>/有待校對|待核對|需核對/u.test(t)),'an unresolved action must be flagged visibly: '+JSON.stringify(warning));
  }
  phase=label+' original-position preview';
  await page.locator('#pdf-compare-stage[data-ready=true]').waitFor({timeout:20000});
  const diff=await page.evaluate(()=>{
   const a=document.querySelector('#pdf-compare-before'),b=document.querySelector('#pdf-compare-after');
   return [[40,159,460,191],[40,89,460,121],[560,117,608,144]].map(([l,bottom,r,top])=>{
    const x=Math.round(l*a.width/680),y=Math.round((288-top)*a.height/288);
    const w=Math.round((r-l)*a.width/680),h=Math.round((top-bottom)*a.height/288);
    const i=a.getContext('2d').getImageData(x,y,w,h).data,j=b.getContext('2d').getImageData(x,y,w,h).data;
    return i.reduce((n,c,k)=>n+(c!==j[k]),0);
   });
  });
  assert.ok(diff[0]>30,'approved target row unchanged in preview: '+diff);
  assert.equal(diff[1]>30,positive,'reflector ROI should change only in approved case: '+diff);
  assert.equal(diff[2],0,'figure region changed: '+diff);
  if(positive){
   phase=label+' independent PDF reopen';
   const event=page.waitForEvent('download',{timeout:25000});await page.locator('#save').click();
   const download=await event;
   const pdf=await PDFDocument.load(await readFile(await download.path()));
   assert.equal(pdf.getPageCount(),1);
   const paint=pdf.getPage(0).node.Resources().lookupMaybe(PDFName.of('XObject'),PDFDict)?.entries().length??0;
   assert.ok(paint>=2,'independently reopened PDF lacks the two native row overlays');
  }
  await page.close();
 }
 await inspect(pair[0],'fresh packaged tab',true);
 await inspect(pair[1],'scope negative in distinct tab',false);
 await inspect(pair[2],'reopened packaged tab on distinct bytes',true);
 assert.equal(outside.length,0,'synthetic manuals stay offline');
 console.log('Controlled role handling passes packaged tabs, target/figure paint and independent PDF reopen; no review-policy promotion.');
}catch(cause){throw Error('Controlled relations failed at '+phase,{cause});}finally{
 await browser?.close();server.closeAllConnections();await new Promise(r=>server.close(r));
}

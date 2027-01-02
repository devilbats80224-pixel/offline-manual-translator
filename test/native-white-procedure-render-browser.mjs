import {installFixtureTranslationReply} from './fixture-translation-worker-protocol.mjs';
import assert from 'node:assert/strict';
import {chromium,expect} from '@playwright/test';
import {PDFDocument,PDFName,PDFString,StandardFonts,rgb} from 'pdf-lib';
import {readFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import {openAdvanced,setTestWorkflowState} from './open-advanced.mjs';

// Synthetic source, generated independently: split PDF text paints above a
// white raster and a second, colored raster. Only the white row may change.
const source='Do not remove the sample without first moving the chuck out by selecting MAN LOAD.';
const target='必須先選擇 MAN LOAD（手動裝載），等夾盤（Chuck）移出後，才能取下樣品。';
const pdf=await PDFDocument.create(),p=pdf.addPage([612,500]),font=await pdf.embedFont(StandardFonts.Helvetica),N=PDFName.of;
p.node.setFontDictionary(N('Source'),font.ref);
for(const [name,color] of [['Paper',[255,255,255]],['Artwork',[95,165,210]]]){
 const pixels=new Uint8Array(8*8*3);
 for(let i=0;i<pixels.length;i+=3)pixels.set(color,i);
 const image=pdf.context.register(pdf.context.flateStream(pixels,{Type:'XObject',Subtype:'Image',ColorSpace:'DeviceRGB',BitsPerComponent:8,Width:8,Height:8}));
 p.node.setXObject(N(name),image);
}
let raw='';
for(const [y,name] of [[360,'Paper'],[270,'Paper'],[200,'Artwork']]){
 raw+='q 530 0 0 54 40 '+(y-25)+' cm /'+name+' Do Q\n';
 let x=65;
 for(const part of source.split(/( )/u)){
  raw+='q BT /Source 11 Tf 1 0 0 1 '+x+' '+y+' Tm 0 0 0 rg 0 0 0 RG ('+part+') Tj ET Q\n';
  x+=font.widthOfTextAtSize(part,11);
 }
}
p.node.addContentStream(pdf.context.register(pdf.context.flateStream(raw)));
// Hidden annotations are not displayed but still own the overlapping region.
p.node.addAnnot(pdf.context.register(pdf.context.obj({Type:'Annot',Subtype:'Text',Rect:[120,266,185,283],F:2,Contents:PDFString.of('synthetic hidden marker')})));
p.drawRectangle({x:100,y:70,width:100,height:40,color:rgb(.19,.51,.8)});
p.drawText('327um/0.1953125A',{x:60,y:50,size:11,font});
const input={name:'synthetic-native-white-procedure.pdf',mimeType:'application/pdf',buffer:Buffer.from(await pdf.save())};
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH});
try{
 const context=await browser.newContext({offline:true,acceptDownloads:true,serviceWorkers:'block'});
 const requests=[];await context.route(/^https?:/u,r=>{requests.push(r.request().method());return r.abort();});
 await installFixtureTranslationReply(context);
 await context.addInitScript(()=>{
  const Native=Worker;window.fixtureModelCalls=[];
  window.Worker=function(url,options){
   if(!options?.name?.startsWith('offline-translation'))return new Native(url,options);
   return {onmessage:null,onerror:null,terminate(){},postMessage(m){
    const reply=globalThis.fixtureTranslationReply(m,text=>{window.fixtureModelCalls.push(text);return text==='Safety check'?'安全檢查':'unverified output';});
    if(reply.handled)queueMicrotask(()=>this.onmessage?.({data:{type:'result',id:m.id,value:reply.value}}));
   }};
  };
  window.Worker.prototype=Object.create(Native.prototype);
 });
 const page=await context.newPage();
 await page.goto(pathToFileURL(resolve(process.env.PAPERFLOW_TEST_HTML??'dist/維修手冊_離線翻譯.html')).href,{timeout:60000});
 await page.locator('#public-auto').evaluate(x=>{x.checked=false;x.dispatchEvent(new Event('change'));});
 await setTestWorkflowState(page,'page-step',true);
 await page.locator('#file').setInputFiles(input);await page.locator('#go').click();
 await expect(page.locator('#count')).toHaveText('正文 1 / 1',{timeout:80000});
 await expect(page.locator('#results pre[data-side=translation]')).toContainText(target);
 await expect(page.locator('#results pre[data-side=translation]')).toContainText('327um/0.1953125A');
 assert.ok(!(await page.evaluate(()=>window.fixtureModelCalls)).some(x=>x.includes('remove the sample')));
 const pixels=ids=>page.evaluate(([l,r])=>{
  const a=document.getElementById(l),b=document.getElementById(r);
  if(a.width!==b.width||a.height!==b.height)return null;
  const x=a.getContext('2d').getImageData(0,0,a.width,a.height).data,y=b.getContext('2d').getImageData(0,0,b.width,b.height).data;
  let inside=0,outside=0;
  for(let i=0;i<x.length;i+=4){
   if(x[i]===y[i]&&x[i+1]===y[i+1]&&x[i+2]===y[i+2]&&x[i+3]===y[i+3])continue;
   const col=(i/4)%a.width/a.width*612,row=500-Math.floor(i/4/a.width)/a.height*500;
   if(col>=62&&col<=487&&row>=353&&row<=374)inside++;else outside++;
  }
  return {inside,outside};
 },ids);
 const check=(r,label)=>assert.ok(r?.inside>100&&r.outside===0,label+': '+JSON.stringify(r));
 await page.locator('#pdf-compare-open').click();await expect(page.locator('#pdf-compare-stage')).toHaveAttribute('data-ready','true',{timeout:45000});
 const preview=await pixels(['pdf-compare-before','pdf-compare-after']);check(preview,'preview');
 // The deliberate page-step body test can leave image work unprocessed;
 // Save must not pretend a physically checked preview is a complete job.
 if(await page.locator('.doc-tab').getAttribute('data-stage')!=='ready'){
  await expect(page.locator('#save')).toBeDisabled();
  await setTestWorkflowState(page,'page-step',false);
  await page.locator('#go').click();
 }
 await expect(page.locator('.doc-tab')).toHaveAttribute('data-stage','ready',{timeout:55000});
 await expect(page.locator('#save')).toBeEnabled({timeout:15000});
 const [download]=await Promise.all([page.waitForEvent('download',{timeout:55000}),page.locator('#save').click()]);
 const bytes=await readFile(await download.path());assert.equal((await PDFDocument.load(bytes)).getPageCount(),1);
 assert.equal(await page.locator('#finished-pair').isVisible(),false,'two-file comparison stays closed until requested');await page.locator('#compare-existing').click();assert.equal(await page.locator('#finished-pair').isVisible(),true,'two-file comparison is reachable through the actual chooser action');await page.locator('#pair-source').setInputFiles(input);
 await page.locator('#pair-translation').setInputFiles({name:'independently-reopened-output.pdf',mimeType:'application/pdf',buffer:bytes});
 await page.locator('#pair-open').click();await expect(page.locator('#pair-stage')).toHaveAttribute('data-ready','true',{timeout:45000});
 const saved=await pixels(['pair-before','pair-after']);check(saved,'save independent PDF reopen');
 assert.deepEqual(requests,[]);
 console.log(JSON.stringify({scope:'actual packaged native white procedural row, annotated white row + colored row + outside figure + literal unchanged',preview,saved,externalRequests:requests.length}));
}finally{await browser.close();}

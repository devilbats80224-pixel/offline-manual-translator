import {installFixtureTranslationReply} from './fixture-translation-worker-protocol.mjs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {createCanvas} from '@napi-rs/canvas';
import {getDocument} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {createReadStream,statSync} from 'node:fs';
import {readFile} from 'node:fs/promises';
import {createServer} from 'node:http';
import {chromium} from '@playwright/test';
import {PDFDocument,PDFDict,PDFName,PDFOperator,StandardFonts,rgb,beginText,endText,setFontAndSize,
 setTextMatrix,setFillingColor,setStrokingColor,setCharacterSpacing,showText} from 'pdf-lib';
import {materialListReading,siblingMaterialReading,syntheticMaterialList} from './controlled-material-list-fixture.mjs';

const html=process.env.PAPERFLOW_TEST_HTML??'dist/維修手冊_離線翻譯.html', size=statSync(html).size;
const control='7. Be sure to wipe every pump port, slit valve, and O-ring surface.';
const reflector='8) Use a freshly IPA-saturated MiraWIPE® to wipe the upper reflector plate.';
const changed=reflector.replace('upper','lower');
const zh1='務必擦拭所有泵浦孔、狹縫閥和 O 型環表面。';
const zh2='用剛沾透 IPA 的 MiraWIPE® 高纖無塵布擦拭上方反射板。';
const hash=value=>createHash('sha256').update(value).digest('hex');
async function reopenedProtectedFigure(bytes){
 const task=getDocument({data:new Uint8Array(bytes),disableFontFace:true,useSystemFonts:true,isEvalSupported:false});
 try{
  const doc=await task.promise,page=await doc.getPage(1),viewport=page.getViewport({scale:1}),canvas=createCanvas(viewport.width,viewport.height),ctx=canvas.getContext('2d');
  await page.render({canvasContext:ctx,viewport}).promise;
  // The interior of the original non-text blue figure must remain exact in
  // independent PDF.js reopen of the actual Save output, not just UI preview.
  return hash(Buffer.from(ctx.getImageData(560,288-144,48,27).data));
 }finally{await task.destroy();}
}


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
// Native single-op labels sit on a raster-backed white field. Synthetic gray
// control occupies only the caution rectangle and must never be overpainted.
const paperRows=[334,292,250,208,166,124],cautionY=64,paperW=440,paperH=370;
async function safetyFixture(gray,marked=false){
 const pdf=await PDFDocument.create(),font=await pdf.embedFont(StandardFonts.Helvetica);
 const paper=await pdf.embedPng(Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAIAAAD91JpzAAAADklEQVR4nGP4DwYMEAoAU7oL9ZisIGcAAAAASUVORK5CYII=','base64'));
 const page=pdf.addPage([paperW,paperH]);
 page.drawImage(paper,{x:0,y:0,width:paperW,height:paperH});
 if(gray)page.drawRectangle({x:40,y:54,width:155,height:33,color:rgb(.79,.79,.79)});
 page.drawRectangle({x:310,y:62,width:40,height:32,color:rgb(.16,.5,.77)});
 const key=page.node.newFontDictionary(font.name,font.ref);
 const cautionFont=marked?await pdf.embedFont(StandardFonts.HelveticaBold):null;
 const cautionKey=cautionFont&&page.node.newFontDictionary(cautionFont.name,cautionFont.ref);
 for(const [s,y] of [...paperRows.map(y=>['Instructions',y]),['CAUTION',cautionY]]){
  if(marked&&s==='CAUTION'){
   // A distinct native font forces a separate dependency. This BDC/EMC
   // group is a normal native PDF warning, not a directly injected draft.
   page.pushOperators(beginText(),
    PDFOperator.of('BDC',[PDFName.of('Artifact'),pdf.context.obj({})]),
    setFillingColor(rgb(0,0,0)),setFontAndSize(cautionKey,1),setCharacterSpacing(-.0002),
    setTextMatrix(14,0,0,14,54,y),showText(cautionFont.encodeText(s)),
    PDFOperator.of('EMC',[]),endText());
   continue;
  }
  page.pushOperators(beginText(),setFontAndSize(key,14),setTextMatrix(1,0,0,1,54,y),
   setFillingColor(rgb(0,0,0)),setStrokingColor(rgb(0,0,0)),showText(font.encodeText(s)),endText());
 }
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
 await installFixtureTranslationReply(context);
 await context.addInitScript(()=>{
  window.syntheticWipeCalls=[];
  const Native=Worker;
  window.Worker=function(url,options){
   if(!options?.name?.startsWith('offline-translation'))return new Native(url,options);
   return {onmessage:null,onerror:null,terminate(){},postMessage(m){
    const reply=globalThis.fixtureTranslationReply(m,text=>{window.syntheticWipeCalls.push(text);return text==='Safety check'?'安全檢查':text;});
    if(reply.handled)queueMicrotask(()=>this.onmessage?.({data:{type:'result',id:m.id,value:reply.value}}));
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
  const coverage=await page.locator('#count').evaluate(e=>JSON.parse(e.dataset.sourceCoverage));
  assert.ok(coverage.body>=2,'actual source occurrence ledger absent');
  assert.equal(coverage.semanticAccepted,false);assert.equal(coverage.visualAccepted,false);
  assert.ok(coverage.graphicSourceUnknown>0,'negative/positive figure cannot imply full source coverage');
  if(!positive)assert.ok((coverage.counts['unresolved-target']??0)+(coverage.counts['quality-screen']??0)+(coverage.counts['unchanged-needs-role-review']??0)+(coverage.counts['target-needs-role-review']??0)>0);
  await page.waitForFunction(()=>{const q=JSON.parse(document.querySelector('#count').dataset.residualAssociationQueue??'null');return Number.isSafeInteger(q?.selectionEpoch)&&q?.rows?.length>=2;},null,{timeout:20000});
  const residual=await page.locator('#count').evaluate(e=>JSON.parse(e.dataset.residualAssociationQueue));
  assert.equal(residual.edition,hash(data));assert.equal(residual.rows.length,coverage.body);
  assert.equal(residual.automaticStore,false);assert.equal(residual.activeApproval,false);assert.equal(residual.paintAuthority,false);assert.equal(residual.physicalOwnerProven,false);assert.equal(residual.visualAccepted,false);assert.equal(residual.actualOutput,null);
  const exactControl=residual.rows.find(r=>r.sourceSHA===hash(control));assert.ok(exactControl,'typed source identity missing');
  // The approved body includes the original printed step ordinal.
  // Hash the whole source-bound target, not the displayed phrase substring.
  assert.equal(exactControl.targetSHA,hash('7. '+zh1));
  assert.ok(['contextual-review-pending','reproof-complete-physical-pending','explicitly-held'].includes(exactControl.actionState));
  assert.ok(!JSON.stringify(residual).includes(control));assert.ok(!JSON.stringify(residual).includes(zh1));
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
   const savedBytes=await readFile(await download.path());
   const pdf=await PDFDocument.load(savedBytes);
   assert.equal(pdf.getPageCount(),1);
   await page.waitForFunction(()=>JSON.parse(document.querySelector('#count').dataset.sourceCoverage??'{}').actualOutputOverflow!==null&&Number.isInteger(JSON.parse(document.querySelector('#count').dataset.sourceCoverage??'{}').actualOutputOverflow));
   const savedCoverage=await page.locator('#count').evaluate(e=>JSON.parse(e.dataset.sourceCoverage));
   assert.equal(savedCoverage.body,coverage.body);assert.equal(savedCoverage.visualAccepted,false);
   await page.waitForFunction(()=>Number.isSafeInteger(JSON.parse(document.querySelector('#count').dataset.residualAssociationQueue??'null')?.actualOutput?.overflow),null,{timeout:20000});
   const savedResidual=await page.locator('#count').evaluate(e=>JSON.parse(e.dataset.residualAssociationQueue));
   assert.equal(savedResidual.selectionEpoch,residual.selectionEpoch);assert.equal(savedResidual.edition,residual.edition);
   assert.deepEqual(savedResidual.actualOutput,{overflow:savedCoverage.actualOutputOverflow,layoutRows:savedCoverage.actualOutputLayoutRows});
   const identity=({edition,page,ordinal,sourceSHA,targetSHA,anchorSHA,groupSHA})=>({edition,page,ordinal,sourceSHA,targetSHA,anchorSHA,groupSHA});
   assert.deepEqual(savedResidual.rows.map(identity),residual.rows.map(identity));assert.deepEqual(savedResidual.batches,residual.batches);
   assert.equal(savedResidual.visualAccepted,false);assert.equal(savedResidual.paintAuthority,false);
   assert.equal(await reopenedProtectedFigure(savedBytes),await reopenedProtectedFigure(data),'independent Save reopen changed protected figure pixels');


   const paint=pdf.getPage(0).node.Resources().lookupMaybe(PDFName.of('XObject'),PDFDict)?.entries().length??0;
   assert.ok(paint>=2,'independently reopened PDF lacks the two native row overlays');
  }
  await page.close();
 }
 async function inspectSafety(isGray,marked=false){
  const label=(marked?'Artifact BDC caution':'native caution')+(isGray?' nonwhite negative':' after five generic labels');
  phase=label+' read and propose';
  const page=await context.newPage();
  await page.goto(url,{timeout:90000});
  await page.locator('#file').setInputFiles({name:'synthetic-paper-labels.pdf',mimeType:'application/pdf',buffer:await safetyFixture(isGray,marked)});
  await page.locator('.doc-tab[data-stage=ready]').waitFor({timeout:35000});
  const output=await page.locator('#results pre[data-side=translation]').first().textContent();
  assert.ok(output.split('\n').includes('注意'),'the exact current Chinese reading draft must exist before testing placement');
  phase=label+' settled layout';
  await page.locator('#pdf-compare-stage[data-ready=true]').waitFor({timeout:20000});
  const diff=await page.evaluate(({paperRows,cautionY,paperW,paperH})=>{
   const a=document.querySelector('#pdf-compare-before'),b=document.querySelector('#pdf-compare-after');
   const A=a.getContext('2d').getImageData(0,0,a.width,a.height).data;
   const B=b.getContext('2d').getImageData(0,0,b.width,b.height).data;
   const rows=[...paperRows,cautionY].map(y=>[50,y-7,148,y+17]);
   const counts=rows.map(()=>0);let outside=0;
   for(let p=0;p<A.length;p+=4)if(A[p]!==B[p]||A[p+1]!==B[p+1]||A[p+2]!==B[p+2]||A[p+3]!==B[p+3]){
    const x=(p/4%a.width)*paperW/a.width,y=paperH-Math.floor(p/4/a.width)*paperH/a.height;
    const i=rows.findIndex(([l,bt,r,t])=>x>=l&&x<r&&y>bt&&y<=t);
    if(i<0)outside++;else counts[i]++;
   }
   return {counts,outside};
  },{paperRows,cautionY,paperW,paperH});
  const generic=diff.counts.slice(0,paperRows.length);
  assert.equal(generic.filter(x=>x>30).length,5,'five generic proof slots must paint before the warning: '+JSON.stringify(diff));
  assert.equal(diff.counts[paperRows.length]>30,!isGray,'preview warning mask not held/placed as expected: '+JSON.stringify(diff));
  assert.equal(diff.outside,0,'neighbor or image changed outside source strips');
  phase=label+' normal Save and reopen';
  const event=page.waitForEvent('download',{timeout:25000});await page.locator('#save').click();
  const download=await event;
  const out=await PDFDocument.load(await readFile(await download.path()));
  assert.equal(out.getPageCount(),1);
  const images=out.getPage(0).node.Resources().lookupMaybe(PDFName.of('XObject'),PDFDict)?.entries().length??0;
  const paintedGenerics=generic.filter(x=>x>30).length;
  assert.equal(images,1+paintedGenerics+(isGray?0:1),'saved file must retain background plus exactly the verified overlays');
  await page.close();
 }
 async function inspectMaterial(which){
  phase='native material list '+which+' read and layout';
  const fixture=await syntheticMaterialList(which);
  const page=await context.newPage();
  await page.goto(url,{timeout:90000});
  await page.locator('#file').setInputFiles({name:'synthetic-materials.pdf',mimeType:'application/pdf',buffer:fixture.data});
  await page.locator('.doc-tab[data-stage=ready]').waitFor({timeout:35000});
  const reading=await page.locator('#results pre[data-side=translation]').first().textContent();
  if(which!=='positive'&&which!=='headed'){
   assert.ok(!reading.includes(materialListReading),'unsupported material contents/order borrowed controlled reading');
   await page.close();return;
  }
  await page.locator('#pdf-compare-stage[data-ready=true]').waitFor({timeout:20000});
  const diff=await page.evaluate(({W,H,x,y,w,h,siblingY,siblingW,headings})=>{
   const a=document.querySelector('#pdf-compare-before'),b=document.querySelector('#pdf-compare-after');
   const A=a.getContext('2d').getImageData(0,0,a.width,a.height).data;
   const B=b.getContext('2d').getImageData(0,0,b.width,b.height).data;
   let inside=0,sibling=0,outside=0,neighborInk=0;
   const headingsPainted=new Set();
   for(let p=0;p<A.length;p+=4){
    const X=(p/4%a.width)*W/a.width,Y=H-Math.floor(p/4/a.width)*H/a.height;
    if(X>=345&&X<=372&&Y>=133&&Y<=158&&A[p+2]>A[p]+40)neighborInk++;
    if(A[p]===B[p]&&A[p+1]===B[p+1]&&A[p+2]===B[p+2]&&A[p+3]===B[p+3])continue;
    if(X>=x-4&&X<=x+w+4&&Y>=y-h*.42&&Y<=y+h*1.35)inside++;
    else if(X>=x-4&&X<=x+siblingW+4&&Y>=siblingY-h*.42&&Y<=siblingY+h*1.35)sibling++;
    else {
     const heading=headings.findIndex(([yy,ww])=>X>=x-4&&X<=x+ww+4&&Y>=yy-h*.42&&Y<=yy+h*1.35);
     if(heading<0)outside++;else headingsPainted.add(heading);
    }
   }
   return {inside,sibling,outside,neighborInk,headingsPainted:headingsPainted.size};
  },fixture.frame);
  assert.ok(diff.neighborInk>40,'fixture needs existing protected neighbor artwork');
  assert.deepEqual({sourceBrandAndFourRoles:reading.includes(materialListReading),painted:diff.inside>30,
   siblingBrandAndFourRoles:reading.includes(siblingMaterialReading),siblingPainted:diff.sibling>30,outside:diff.outside},
   {sourceBrandAndFourRoles:true,painted:true,siblingBrandAndFourRoles:true,siblingPainted:true,outside:0},
   'preserve both printed spellings, all material roles, and every pixel outside the two native rows');
  phase='native material list normal Save and independent reopen';
  const event=page.waitForEvent('download',{timeout:25000});await page.locator('#save').click();
  const download=await event;
  const doc=await PDFDocument.load(await readFile(await download.path()));
  assert.equal(doc.getPageCount(),1);
  const paint=doc.getPage(0).node.Resources().lookupMaybe(PDFName.of('XObject'),PDFDict)?.entries().length??0;
  assert.equal(paint,2+diff.headingsPainted,'saved PDF must contain the two material overlays and only the observed heading overlays');
  await page.close();
 }
 await inspectMaterial('positive');
 await inspectMaterial('headed');
 await inspectMaterial('reorder');
 await inspectMaterial('plainWater');
 await inspectSafety(false);
 await inspectSafety(true);
 await inspectSafety(false,true);
 await inspectSafety(true,true);
 await inspect(pair[0],'fresh packaged tab',true);
 await inspect(pair[1],'scope negative in distinct tab',false);
 await inspect(pair[2],'reopened packaged tab on distinct bytes',true);
 assert.equal(outside.length,0,'synthetic manuals stay offline');
 console.log('Controlled role handling passes packaged tabs, target/figure paint and independent PDF reopen; no review-policy promotion.');
}catch(cause){throw Error('Controlled relations failed at '+phase,{cause});}finally{
 await browser?.close();server.closeAllConnections();await new Promise(r=>server.close(r));
}

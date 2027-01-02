import {installFixtureTranslationReply} from './fixture-translation-worker-protocol.mjs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {expectedFixtureContextualKey} from './expected-fixture-contextual-key.mjs';
import {readVetted} from './read-vetted-browser.mjs';
import {openAdvanced,setTestWorkflowState} from './open-advanced.mjs';
import {createReadStream,statSync} from 'node:fs';
import {readFile} from 'node:fs/promises';
import {createServer} from 'node:http';
import {chromium,expect} from '@playwright/test';
import {PDFDocument,StandardFonts,rgb,beginText,endText,setFontAndSize,setTextMatrix,setFillingColor,showText} from 'pdf-lib';

const file=process.env.PAPERFLOW_TEST_HTML??'dist/維修手冊_離線翻譯.html';
const legacyKey='paperflow.verified-automatic-sentences.v1';
const title='Title: P5000 Chamber A - TEOS';
const axis='4.3.7 Select Home all Robot Axes and confirm. Keep clear of wafer handler as it moves.';
const target='4.3.7 選擇「Home all Robot Axes」（所有機器人軸歸原點）並確認。晶圓搬送機構移動時，請保持距離。';
const wiper='MiraWIPES® are the key step for defect reduction and improved tool recovery';
const outcome='使用高纖無塵布（MiraWIPES®）是減少缺陷並改善復機的關鍵步驟。';
const tolerance='± 0.870 nm';
const fixture=async(label,heading,rows,shift=0)=>{
 const pdf=await PDFDocument.create(),font=await pdf.embedFont(StandardFonts.Helvetica),p=pdf.addPage([1200,500]);
 pdf.setTitle(label);
 [heading,'Preventive maintenance procedure',...rows].forEach((text,i)=>p.drawText(text,{x:64+shift,y:450-i*38,size:15,font}));
 p.drawRectangle({x:115,y:80,width:150,height:62,color:rgb(.19,.51,.8)});
 p.drawLine({start:{x:290,y:70},end:{x:460,y:100},thickness:2,color:rgb(.17,.43,.27)});
 return {name:label+'.pdf',mimeType:'application/pdf',buffer:Buffer.from(await pdf.save())};
};
// Generated colored raster below the label; negative adds a second colored
// stripe actually under the text. No real source pixels enter this fixture.
const paperPng='iVBORw0KGgoAAAANSUhEUgAAAAgAAAAMCAIAAADQ/GvKAAAAFklEQVR4nGP4jwMwDBcJs9jZWBHpEgC8p/N5X2K4XwAAAABJRU5ErkJggg==';
const inkPng='iVBORw0KGgoAAAANSUhEUgAAAAgAAAAMCAIAAADQ/GvKAAAAGUlEQVR4nGP4jwMwkC5hFjsbKyJDYlC6CgDmo8gRBXz4pgAAAABJRU5ErkJggg==';
async function paperFixture(art){
 const doc=await PDFDocument.create(),p=doc.addPage([612,500]),font=await doc.embedFont(StandardFonts.Helvetica);
 const key=p.node.newFontDictionary(font.name,font.ref);
 const picture=await doc.embedPng(Buffer.from(art?inkPng:paperPng,'base64'));
 p.drawImage(picture,{x:54,y:272,width:152,height:60});
 p.drawText('Movement',{x:64,y:350,size:14,font});
 p.pushOperators(beginText(),setFontAndSize(key,14),setTextMatrix(1,0,0,1,64,304),setFillingColor(rgb(0,0,0)),showText(font.encodeText('Speed')),endText());
 p.drawText('Start Button',{x:64,y:255,size:14,font});
 p.drawText('± 0.870 nm',{x:64,y:190,size:14,font});
 return {name:art?'synthetic-colored-underlay.pdf':'synthetic-white-island.pdf',mimeType:'application/pdf',buffer:Buffer.from(await doc.save())};
}
const first=await fixture('first-synthetic',title,[axis,wiper,tolerance]);
const second=await fixture('second-synthetic','P5000 Chamber A TEOS SOP',[axis,wiper,tolerance],13);
const foreign=await fixture('different-equipment','AMAT P5000 PE-CVD SOP',[axis,axis,'Press the Home button.']);
assert.notEqual(Buffer.compare(first.buffer,second.buffer),0);
const server=createServer((req,res)=>{
 if(req.method!=='GET'||req.url!=='/')return res.writeHead(404).end();
 res.writeHead(200,{'content-type':'text/html; charset=utf-8','content-length':statSync(file).size});createReadStream(file).pipe(res);
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const url='http://127.0.0.1:'+server.address().port+'/';
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH});
try{
 const c=await browser.newContext({acceptDownloads:true,serviceWorkers:'block'});
 const attempts=[],publicModelQueries=[];
 await c.route(/^https?:/u,r=>{
  const req=r.request(),u=new URL(req.url());
  if(req.isNavigationRequest()&&req.url()===url)return r.continue();
  // Default discovery may ask for the independently printed public model
  // alone, not the foreign reading context, filename, or any document bytes.
  const keys=[...u.searchParams.keys()].sort().join(',');
  if(req.method()==='GET'&&u.origin==='https://www.foamtecintlwcc.com'&&u.pathname==='/wp-json/wp/v2/media'&&keys==='_fields,per_page,search'&&u.searchParams.get('search')==='amat-p5000'&&u.searchParams.get('per_page')==='20'&&u.searchParams.get('_fields')==='slug,source_url,mime_type'&&req.postData()===null){
   publicModelQueries.push('AMAT P5000');return r.abort();
  }
  attempts.push({method:req.method(),origin:u.origin,path:u.pathname});return r.abort();
 });
 await installFixtureTranslationReply(c);
 await c.addInitScript(()=>{
  const Native=Worker;window.knownModelQueries=[];window.fixtureWorkerPhases=[];
  window.Worker=function(url,options){
   if(!options?.name?.startsWith('offline-translation'))return new Native(url,options);
   return {onmessage:null,onerror:null,terminate(){},postMessage(m){
    window.fixtureWorkerPhases.push(m.type);
    // Satisfy only the production engine's health probe; no document input
    // can receive Chinese from this test double. Every native vector member
    // also remains counted for the independent no-model assertion.
    const reply=globalThis.fixtureTranslationReply(m,text=>{window.knownModelQueries.push(text);return text==='Safety check'?'安全檢查':'unverified output';});
    if(reply.handled)queueMicrotask(()=>this.onmessage?.({data:{type:'result',id:m.id,value:reply.value}}));
   }};
  };
  window.Worker.prototype=Object.create(Native.prototype);
 });
 let page=await c.newPage();
 async function load(input,{nativePageOnly=false}={}){
  if(nativePageOnly)await setTestWorkflowState(page,'page-step',true);
  await page.locator('#file').setInputFiles(input);
  if(nativePageOnly)await page.locator('#go').click();
  try{
   await page.waitForFunction(nativeOnly=>{
    if(document.querySelector('.doc-tab[data-stage=ready],#status[data-bad=true]'))return true;
    // Internal page-only fixture deliberately defers OCR; the whole-document
    // queue must remain pending. Require actual committed body and idle.
    return nativeOnly&&document.querySelector('.doc-tab[data-stage=pending]')?.textContent.includes('等待辨識圖片')&&document.querySelector('#count')?.textContent==='正文 1 / 1'&&document.querySelector('#stop')?.disabled&&!!document.querySelector('#results pre[data-side=translation]')
   },nativePageOnly,{timeout:55000});
   assert.notEqual(await page.locator('#status').getAttribute('data-bad'),'true');
   await expect(page.locator('#count')).toHaveText('正文 1 / 1',{timeout:15000});
  }catch(cause){
   const phase=await page.evaluate(()=>({status:document.querySelector('#status')?.textContent,body:document.querySelector('#count')?.textContent,
    queue:Array.from(document.querySelectorAll('.doc-tab'),x=>({stage:x.dataset.stage,description:x.textContent})),worker:window.fixtureWorkerPhases,
    imageProgress:document.querySelector('#progress')?.dataset.prefetchedImage??null})).catch(()=>null);
   console.error('Scoped reuse first failure; expected parsed native text + finished automatic preview:',JSON.stringify({fixture:input.name,phase,blockedHttp:attempts.length}));
   throw cause;
  }
 }
 async function assertions(){
  for(const zh of [target,outcome,tolerance])await expect(page.locator('#results')).toContainText(zh);
  const model=await page.evaluate(()=>window.knownModelQueries);
  assert.ok(model.every(x=>!/Home all Robot Axes|are the key step for defect reduction|0\.870 nm/iu.test(x)),JSON.stringify(model));
 }
 const imageReady=(id,full)=>page.locator('#'+id+'[data-ready="true"]'+(full?'[data-images-ready="true"]':'')).waitFor({timeout:25000});
 async function verifyPixels(left,right){
  const pixel=await page.evaluate(([l,r])=>{
   const a=document.getElementById(l),b=document.getElementById(r);
   if(a.width!==b.width||a.height!==b.height)return null;
   const x=a.getContext('2d').getImageData(0,0,a.width,a.height).data,y=b.getContext('2d').getImageData(0,0,b.width,b.height).data;
   let changedHome=0,changedNarrative=0,changedTolerance=0,changedArt=0;
   for(let i=0;i<x.length;i+=4){
    if(x[i]===y[i]&&x[i+1]===y[i+1]&&x[i+2]===y[i+2]&&x[i+3]===y[i+3])continue;
    const yy=Math.floor((i/4)/a.width)/a.height,xx=((i/4)%a.width)/a.width;
    if(yy>.20&&yy<.27)changedHome++;
    if(yy>.27&&yy<.35)changedNarrative++;
    if(yy>.35&&yy<.44)changedTolerance++;
    if(xx<.40&&yy>.67&&yy<.93)changedArt++;
   }
   return {changedHome,changedNarrative,changedTolerance,changedArt};
  },[left,right]);
  assert.ok(pixel&&pixel.changedHome>10&&pixel.changedNarrative>10&&pixel.changedArt===0&&pixel.changedTolerance===0,JSON.stringify(pixel));
  return pixel;
 }
 if(process.env.PAPERFLOW_ONLY_NATIVE_PAPER_FIXTURE!=='1'){
 await page.goto(url,{timeout:55000});await load(first);await assertions();
 await expect.poll(async()=>JSON.parse(await page.evaluate(readVetted,'automatic')??'{}').rows
  ?.some(q=>q.translation.includes('所有機器人軸歸原點'))??false,{timeout:12000}).toBe(true);
 const stored=await page.evaluate(readVetted,'automatic');
 const storedRows=JSON.parse(stored).rows;
 assert.equal(storedRows.filter(r=>r.translation===target).length,1,'exact current reusable axis relation stored');
 const sha=value=>createHash('sha256').update(value).digest('hex'),scope='fab:amat-p5000-chamber-a-teos',scopePhraseKey=source=>sha(JSON.stringify(['verified-automatic-phrase-v1',scope,source.trim().replace(/\s+/gu,' ')]));
 const actualGlossary=await page.locator('#terms').inputValue(),expectedWiper=expectedFixtureContextualKey([[title,'Preventive maintenance procedure',axis,wiper,tolerance]],1,3,scope,actualGlossary);
 const wiperRows=storedRows.filter(r=>r.translation===outcome);
 assert.equal(wiperRows.length,1,'one independently verified exact current Wiper context must persist');
 assert.equal(wiperRows[0].key,expectedWiper,'context-only Wiper relation requires exact source neighbors and terms');
 assert.equal(storedRows.some(r=>r.key===scopePhraseKey(wiper)),false,'context-only Wiper reading must not gain generic module authority');
 assert.ok(storedRows.some(r=>r.key===scopePhraseKey(axis)&&r.translation===target));

 assert.equal(await page.evaluate(k=>localStorage.getItem(k),legacyKey),null,'vetted rows must not be duplicated into legacy storage');
 assert.ok(stored&&!stored.includes(axis)&&!stored.includes('first-synthetic'));
 await page.close();page=await c.newPage();await page.goto(url,{timeout:55000});
 await load(second);await assertions();
 await expect(page.locator('#progress')).toHaveAttribute('data-auto-memory-hits','2');
 assert.equal((await page.evaluate(readVetted,'automatic'))===stored,true,'exact axis and exact scoped Wiper context are reused without growing/replacing memory');
 await imageReady('pdf-compare-stage',true);
 const preview=await verifyPixels('pdf-compare-before','pdf-compare-after');
 const [download]=await Promise.all([page.waitForEvent('download',{timeout:35000}),page.locator('#save').click()]);
 const bytes=await readFile(await download.path());assert.equal((await PDFDocument.load(bytes)).getPageCount(),1);
 assert.equal(await page.locator('#finished-pair').isVisible(),false,'two-file comparison stays closed until requested');await page.locator('#compare-existing').click();assert.equal(await page.locator('#finished-pair').isVisible(),true,'two-file comparison is reachable through the actual chooser action');
 await page.locator('#pair-source').setInputFiles(second);
 await page.locator('#pair-translation').setInputFiles({name:'independent-output.pdf',mimeType:'application/pdf',buffer:bytes});
 await page.locator('#pair-open').click();await imageReady('pair-stage',false);
 const exportPixels=await verifyPixels('pair-before','pair-after');
 await page.close();page=await c.newPage();await page.goto(url,{timeout:55000});await load(foreign);
 await expect(page.locator('#progress')).toHaveAttribute('data-auto-memory-hits','0');
 await expect(page.locator('#results')).not.toContainText(target);
 await expect(page.locator('#results pre[data-side="translation"]')).toContainText('4.3.7 選取所有機器人軸歸原點（Home all Robot Axes）並確認。晶圓搬送機構移動時，請遠離。');
 await expect(page.locator('#results pre[data-side="translation"]')).toContainText('Press the Home button.');
 await expect(page.locator('#results small')).toContainText('有待校對');
 assert.equal(await page.evaluate(readVetted,'automatic'),stored,'foreign/ambiguous result cannot grow reusable memory');
 assert.deepEqual(await page.evaluate(()=>['paperflow.verified-public-catalog.v1','paperflow.accepted-public-vocabulary.v1','paperflow.public-reference-candidates.v1'].map(k=>localStorage.getItem(k))),[null,null,null],
  'a rejected source must not claim or write new glossary evidence');
 // Import an actual old workspace containing the two incorrectly approved
 // TEOS canonical strings under the foreign source. addOne must refresh
 // both duplicates and restore review flags, not only a fresh translation.
 await page.locator('.remove').first().click();
 await page.locator('#profile').evaluate(x=>{x.value='fab';x.dispatchEvent(new Event('change'));});
 const glossary=await page.locator('#terms').inputValue();
 const body=[{label:'PDF 第 1 頁',lines:['AMAT P5000 PE-CVD SOP','Preventive maintenance procedure',axis,axis,'Press the Home button.'],
  result:['AMAT P5000 PE-CVD SOP','預防保養流程',target,target,'Press the Home button.'],review:false,caution:false}];
 const header=Buffer.from(JSON.stringify({schema:'paperflow-workspace-v1',preset:'fab',glossary,jobs:[{name:foreign.name,mime:foreign.mimeType,bytes:foreign.buffer.length,sections:body,imageSections:[],glossary,imageGlossary:glossary,repairs:[]}]}));
 const prefix=Buffer.alloc(4);prefix.writeUInt32BE(header.length);
 await page.locator('#workspace-open').setInputFiles({name:'stale-foreign.paperflow',mimeType:'application/octet-stream',buffer:Buffer.concat([prefix,header,foreign.buffer])});
 await expect(page.locator('#count')).toHaveText('正文 1 / 1',{timeout:25000});
 await expect(page.locator('#results')).not.toContainText(target);
 const restored=await page.locator('#results pre[data-side="translation"]').textContent();
 assert.equal(restored.split('4.3.7 選取所有機器人軸歸原點（Home all Robot Axes）並確認。晶圓搬送機構移動時，請遠離。').length-1,2);
 await expect(page.locator('#results small')).toContainText('有待校對');
 assert.equal(await page.evaluate(readVetted,'automatic'),stored,'foreign stale workspace cannot grow trusted automatic memory');

 console.log(JSON.stringify({preview,exportPixels,contextHitAcrossDistinctPDFs:true,foreignScopeNoHit:true,verifiedTargetModelCalls:0,outside:attempts.length,publicModelQueries:publicModelQueries.length}));
 await page.close();page=await c.newPage();
 }
 for(const occupied of [false,true]){
  if(occupied){await page.close();page=await c.newPage();}
  const input=await paperFixture(occupied);
  await page.goto(url,{timeout:55000});
  await page.locator('#public-auto').evaluate(x=>{x.checked=false;x.dispatchEvent(new Event('change'));});
  // Keep the targeted native test deterministic: unrelated background
  // OCR can read this synthetic label again on different system fonts.
  await load(input,{nativePageOnly:true});
  await expect(page.locator('#results pre[data-side=translation]')).toContainText('速度');
  await expect(page.locator('#results pre[data-side=translation]')).toContainText(tolerance);
  assert.ok(!(await page.evaluate(()=>window.knownModelQueries)).includes('Speed'));
  await page.locator('#pdf-compare-open').click();
  await imageReady('pdf-compare-stage',false);
  const read=async(ids)=>page.evaluate(([a,b])=>{
   const ca=document.getElementById(a),cb=document.getElementById(b),{width:w,height:h}=ca;
   if(w!==cb.width||h!==cb.height)return null;
   const x=ca.getContext('2d').getImageData(0,0,w,h).data,y=cb.getContext('2d').getImageData(0,0,w,h).data;
   let changedLabel=0,changedArt=0,changedLiteral=0;
   for(let i=0;i<x.length;i+=4){if(x[i]===y[i]&&x[i+1]===y[i+1]&&x[i+2]===y[i+2]&&x[i+3]===y[i+3])continue;
    const col=i/4%w/w*612,row=500-Math.floor(i/4/w)/h*500;
    if(col>61&&col<112&&row>298&&row<321)changedLabel++;
    if(col>54&&col<206&&row>272&&row<287)changedArt++;
    if(col>61&&col<150&&row>180&&row<205)changedLiteral++;
   }
   return {changedLabel,changedArt,changedLiteral};
  },ids);
  const check=x=>assert.ok(x&&(occupied?x.changedLabel===0:x.changedLabel>25)&&x.changedArt===0&&x.changedLiteral===0,JSON.stringify({occupied,x}));
  const preview=await read(['pdf-compare-before','pdf-compare-after']);check(preview);
  // The native-only preview is a diagnostic stage, not a completed job.
  // Resume actual image work and require whole-document readiness before Save.
  if(await page.locator('.doc-tab').getAttribute('data-stage')!=='ready'){
   await expect(page.locator('#save')).toBeDisabled();
   await setTestWorkflowState(page,'page-step',false);
   await page.locator('#go').click();
   await expect(page.locator('.doc-tab')).toHaveAttribute('data-stage','ready',{timeout:55000});
   await expect(page.locator('#save')).toBeEnabled({timeout:15000});
  }
  const [download]=await Promise.all([page.waitForEvent('download',{timeout:35000}),page.locator('#save').click()]);
  const bytes=await readFile(await download.path());assert.equal((await PDFDocument.load(bytes)).getPageCount(),1);
  assert.equal(await page.locator('#finished-pair').isVisible(),false,'two-file comparison stays closed until requested');await page.locator('#compare-existing').click();assert.equal(await page.locator('#finished-pair').isVisible(),true,'two-file comparison is reachable through the actual chooser action');
  await page.locator('#pair-source').setInputFiles(input);
  await page.locator('#pair-translation').setInputFiles({name:'independent-synthetic-paper.pdf',mimeType:'application/pdf',buffer:bytes});
  await page.locator('#pair-open').click();
  await imageReady('pair-stage',false);
  const exported=await read(['pair-before','pair-after']);check(exported);
  console.log(JSON.stringify({case:'native-label-on-paper-island',occupied,preview,exported}));
 }
 assert.deepEqual(attempts,[]);
 assert.deepEqual(publicModelQueries,process.env.PAPERFLOW_ONLY_NATIVE_PAPER_FIXTURE==='1'?[]:['AMAT P5000'],'Only one exact non-sensitive public model discovery may occur; no other source context or repeat lookup');
}finally{await browser.close();server.closeAllConnections();server.close();}

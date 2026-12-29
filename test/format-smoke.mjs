import {openAdvanced} from './open-advanced.mjs';
import {installFormatAutoLifecycleWitness} from './format-auto-lifecycle-witness.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {createServer} from 'node:http';
import {createReadStream} from 'node:fs';
import {once} from 'node:events';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import {chromium} from '@playwright/test';
import {unzipSync,zipSync,strToU8,strFromU8} from 'fflate';
import { PDFDocument,PDFName,PDFRawStream, StandardFonts, rgb } from 'pdf-lib';
import {createHash} from 'node:crypto';
import PptxGenJS from 'pptxgenjs';

const t='Degas Heater AB-042';
const docxName='設備手冊自動換行測試_部品AB-123456789012345678901234567890_synthetic.docx';
const docxSrc={
 '[Content_Types].xml':'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>',
 'word/document.xml':'<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body><w:p w:rsidR="AB"><w:pPr><w:jc w:val="center"/></w:pPr><w:r><w:rPr><w:b/></w:rPr><w:t>'+t+'</w:t></w:r></w:p><w:tbl><w:tr><w:tc><w:p><w:r><w:t>Do not remove the Coil</w:t></w:r></w:p></w:tc></w:tr></w:tbl><w:p><w:r><w:t>LITHIUS Pro™ Z</w:t></w:r></w:p><w:p><w:r><w:t>metal oxide resist</w:t></w:r></w:p><w:p><w:r><w:t>Wafer alignment, reticle alignment and overlay metrology.</w:t></w:r></w:p><w:p><w:r><w:t>Target</w:t></w:r></w:p><w:p><w:r><w:t>Using proper procedures and safety guidelines remove Degas Heater lift ring from heater assembly (See Fig 1 &amp; 2)</w:t></w:r></w:p><w:p><w:r><w:t>6.3.3 Press Man Load button. See Figure 3.</w:t></w:r></w:p><w:p><w:r><w:t>Wipe the panel with Aero-Coat®.</w:t></w:r></w:p><w:p><w:bookmarkStart w:id="17" w:name="fixtureJump"/><w:r><w:t>Wafer</w:t></w:r><w:hyperlink w:anchor="fixtureJump"><w:r><w:t>Chamber</w:t></w:r></w:hyperlink><w:r><w:t>Wafer Cassette</w:t></w:r><w:bookmarkEnd w:id="17"/></w:p><w:p><w:r><w:t>A translucent calibration token marks the inspection record.</w:t></w:r></w:p><w:p><w:r><w:t>The reference ledger contains a violet witness label.</w:t></w:r></w:p><w:p><w:r><w:t>Photoluminescent microgrid bookmark</w:t></w:r></w:p><w:sectPr/></w:body></w:document>',
 'word/media/mock.bin':'identity_for_graphic_fixture',
};
const xlsxSrc={
 '[Content_Types].xml':'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/></Types>',
 'xl/workbook.xml':'<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheets><sheet name="Main" sheetId="1"/></sheets></workbook>',
 'xl/_rels/workbook.xml.rels':'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/></Relationships>',
 'xl/worksheets/sheet1.xml':'<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><cols><col min="1" max="1" width="39"/></cols><sheetData><row r="1"><c r="A1" t="s"><v>0</v></c><c r="B1" s="7"><f>SUM(C1:C5)</f><v>42</v></c><c r="C1"><v>2.5</v></c><c r="D1" t="inlineStr"><is><t>Inspect the Shaft</t></is></c><c r="E1" t="inlineStr"><is><t>Target</t></is></c></row></sheetData></worksheet>',
 'xl/sharedStrings.xml':'<sst xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><si><t>'+t+'</t></si></sst>',
 'xl/styles.xml':'<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="1"><font/></fonts></styleSheet>',
};
const imageOne='iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMBAAZ/h1sAAAAASUVORK5CYII=';
const sample=await PDFDocument.create();
const latin=await sample.embedFont(StandardFonts.Helvetica);
const graphic=await sample.embedPng(Buffer.from(imageOne,'base64'));
for(let i=0;i<2;i++){
  const p=sample.addPage([370,420]);
  if(i===0)p.drawText('CHAMBER AFTER PM',{x:33,y:218,font:latin,size:5.8});
  p.drawImage(graphic,{x:28,y:161,width:72,height:110});
  if(i===0)p.drawRectangle({x:24,y:326,width:312,height:20,color:rgb(1,.94,.12)});
  p.drawText(i===0?'The Degas Heater AB-042 is shown in this figure.':'CAUTION: DO NOT tighten the screw to 2.5 N-m.',{x:24,y:330,font:latin,size:14,color:i===0?rgb(0,.34,.66):rgb(0,0,0)});
  if(i===0){
   p.drawText('1. Scope ............................................ 1',{x:24,y:310,font:latin,size:12});
   p.drawText('2. Table of Contents ............................ 2',{x:24,y:294,font:latin,size:12});
   p.drawText('CHAMBER BEFORE PM',{x:34,y:171,font:latin,size:9});
   p.drawText('Fig 14:',{x:156,y:270,font:latin,size:10});
   p.drawText('ScrubPAD loaded with deposition',{x:156,y:256,font:latin,size:10});
  }else{
   p.drawText('4.3 Go to the Recipe menu.',{x:24,y:350,font:latin,size:12});
   for(const [number,at,stem,tail] of [
     ['6.3.2',307,'Place sample in the middle of the chuck. See','Figure 1, Sample Loading.'],
     ['6.3.5',268,'Wait about 1 minute for the yellow bar at the','bottom of the screen to disappear.']
   ]){
     p.drawText(number,{x:103,y:at,font:latin,size:11});
     p.drawText(stem,{x:142,y:at,font:latin,size:11});
     p.drawText(tail,{x:142,y:at-13.3,font:latin,size:11});
   }
   const sky=rgb(0,.34,.66), marker=rgb(1,1,0);
   for(const [j,line] of [
     '• (1) HT9423 CushionPAD 24” X 24”',
     '• (2) HT4536D-10-1 360 Grit Diamond ScrubPAD',
   ].entries()){
     const [lead,count,id,...tail]=line.split(' '),y=140-j*14,x=31,size=11;
     p.drawText(lead+' '+count,{x,y,font:latin,size});
     const idX=64,idW=latin.widthOfTextAtSize(id,size);
     p.drawText(id,{x:idX,y,font:latin,size,color:sky});
     p.drawLine({start:{x:idX,y:y-1.4},end:{x:idX+idW,y:y-1.4},thickness:.7,color:sky});
     p.drawText(tail.join(' '),{x:idX+idW+2.7,y,font:latin,size});
   }
   const underlined='Vacuum Chamber Products:';
   const bound=latin.widthOfTextAtSize(underlined,14);
   p.drawLine({start:{x:24,y:90.3},end:{x:24+bound,y:90.3},thickness:.9,color:sky});
   p.drawText(underlined,{x:24,y:92,font:latin,size:14,color:sky});
   const intervals=['Interval: ABLE TO EXTEND CHAMBER PM OUT 1.5X to','2X CURRENT INTERVAL'];
   for(const [j,line] of intervals.entries()){
     const x=24,y=64-j*13,sz=10,skip=j?0:latin.widthOfTextAtSize('Interval: ',sz);
     p.drawRectangle({x:x+skip,y:y-1.8,width:latin.widthOfTextAtSize(line,sz)-skip,height:10.2,color:marker});
     p.drawText(line,{x,y,font:latin,size:sz,color:sky});
   }

  }
}
const pdf=await sample.save();
const srcZip=a=>zipSync(Object.fromEntries(Object.entries(a).map(([k,v])=>[k,strToU8(v)])));
const ppt=new PptxGenJS();ppt.layout='LAYOUT_WIDE';
const deckA=ppt.addSlide(),deckB=ppt.addSlide();
deckA.addText('LITHIUS Pro™ Z',{x:1.1,y:.8,w:6,h:.55,bold:true,fontSize:24});
deckA.addNotes('Tokyo Electron');
deckB.addText(t,{x:1.2,y:1.15,w:5.8,h:.55,bold:true,color:'336699',fontSize:22});
deckB.addTable([['Yaw Angle','Degas Heater']],{x:1.2,y:2.2,w:4.2,rowH:.55,border:{pt:1,color:'005566'}});
deckB.addImage({data:'image/png;base64,'+imageOne,x:8.2,y:1.6,w:.5,h:.5});
const pptInitial=unzipSync(new Uint8Array(await ppt.write({outputType:'arraybuffer'})));
const presPath='ppt/presentation.xml';
const pptOrder=strFromU8(pptInitial[presPath]).replace(/<p:sldIdLst>([\s\S]*?)<\/p:sldIdLst>/u,(_,body)=>{
 const links=body.match(/<p:sldId\b[^>]*\/>/gu);
 assert.equal(links?.length,2,'Expected two linked real slides in the generated fixture');
 return '<p:sldIdLst>'+links.reverse().join('')+'</p:sldIdLst>';
});
assert.notEqual(pptOrder,strFromU8(pptInitial[presPath]),'Fixture must distinguish logical order and filename order');
pptInitial[presPath]=strToU8(pptOrder);
const inputs=[[docxName,srcZip(docxSrc)],['synthetic.xlsx',srcZip(xlsxSrc)],['synthetic.pptx',zipSync(pptInitial)],['synthetic.pdf',pdf]];

const browser=await chromium.launch({executablePath:process.env.CHROME_PATH,headless:true,args:['--disable-background-networking','--disable-component-update','--disable-sync']});
let closed=false;
try {
 const ctx=await browser.newContext({offline:true,acceptDownloads:true,hasTouch:true,isMobile:true,viewport:{width:390,height:900}});
 const attempted=[];
 await ctx.route(/^https?:/u,r=>{attempted.push(r.request().url());return r.abort();});
 await ctx.addInitScript(installFormatAutoLifecycleWitness);
 const page=await ctx.newPage();
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(pathToFileURL(resolve('dist/維修手冊_離線翻譯.html')).href,{timeout:60_000});
 const readState=()=>page.locator('#status').textContent();
 for(const width of [320,390,430,1440]){
  await page.setViewportSize({width,height:900});
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1), 'Horizontal overflow '+width);
 }
 await page.locator('#file').setInputFiles(inputs.map(([name,b])=>({name,mimeType:'application/octet-stream',buffer:Buffer.from(b)})));
 // The default path requires exactly one action: selecting files.
 try{
  await page.waitForFunction(()=>document.querySelectorAll('#queue .doc-tab').length===4&&
   [...document.querySelectorAll('#queue .doc-tab')].every(b=>b.dataset.stage==='ready')&&document.querySelector('#stop').disabled,{},{timeout:Number(process.env.AUTO_SMOKE_TIMEOUT??60000)});
 }catch(e){
  const witness=await page.evaluate(()=>globalThis.__formatAutoLifecycleWitness?.()).catch(()=>null);
  console.log('FORMAT_AUTO_LIFECYCLE',JSON.stringify(witness));
  throw Error('Automatic file translation did not complete. Expected four ready documents without pressing start. Actual: '+await readState(),{cause:e});
 }
 const witness=await page.evaluate(()=>globalThis.__formatAutoLifecycleWitness?.()).catch(()=>null);
 console.log('FORMAT_AUTO_LIFECYCLE',JSON.stringify(witness));
 assert.notEqual(await page.locator('#status').getAttribute('data-bad'),'true');
 assert.ok(await page.locator('#results pre').count()>0);
 for(const [name,b] of inputs){
  await page.locator('.doc-tab').filter({hasText:name}).click();
  if(!name.endsWith('.pdf'))assert.equal(await page.locator('#pdf-compare-open').isVisible(),false);
  const translated=await page.locator('#results pre[data-side="translation"]').allTextContents();
  for(const width of [320,390,430]){
   await page.setViewportSize({width,height:850});
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Loaded '+name+' overflow at '+width);
   assert.ok(await page.locator('#save').evaluate(x=>x.getBoundingClientRect().height>=44),'Download control tap target is too short');
  }

  assert.ok(translated.some(x=>x.includes('除氣加熱器（Degas Heater）')&&x.includes('AB-042')),JSON.stringify(translated));
  // Snapshot the actual layout notice synchronously at the browser-download link.
  // This catches a delayed notice even when the history write completes before Playwright receives the download event.
  await page.evaluate(()=>{
   const capture=e=>{
    const link=e.target.closest('a[download]');
    if(!link)return;
    const notice=document.getElementById('layout-summary');
    document.documentElement.dataset.layoutAtDownload=notice.hidden?'':notice.textContent;
    document.removeEventListener('click',capture,true);
   };
   document.addEventListener('click',capture,true);
  });
  const dl=page.waitForEvent('download',{timeout:60_000});
  await page.locator('#save').click();
  const f=await dl;
  if(!name.endsWith('.pdf'))assert.match(await page.locator('html').getAttribute('data-layout-at-download'),/可能重新換行/u,
   name+': expected layout warning to be visible at download, not after history persistence');
  const bytes=await fs.readFile(await f.path());
  if(name.endsWith('docx')){
   assert.match(translated.join(' '),/標靶（Target）/u);
   assert.match(translated.join(' '),/Aero-Coat/iu,'The hyphenated brand must not stop local translation or disappear');
   assert.match(translated.join(' '),/按下 Man Load（手動裝載）按鈕。見圖 3。/u);
   assert.match(translated.join(' '),/依正確程序及安全規範，從加熱器總成（Heater Assembly）拆下除氣加熱器（Degas Heater）的升降環（Lift Ring）（見圖 1、2）。/u);
   const z=unzipSync(bytes),xml=strFromU8(z['word/document.xml']);
   assert.match(xml,/<w:jc w:val="center"/u);assert.match(xml,/<w:b/u);assert.match(xml,/<w:tbl>/u);assert.match(xml,/除氣加熱器（Degas Heater）/u);assert.match(xml,/Do not remove the Coil/u);assert.match(xml,/6\.3\.3 Press Man Load button/u);assert.match(xml,/塗布顯影設備（LITHIUS Pro™ Z）/u);assert.match(xml,/金屬氧化物光阻（metal oxide resist）/u);
   assert.equal(strFromU8(z['word/media/mock.bin']),docxSrc['word/media/mock.bin']);
   // All three distinct owners must stay in original reading order across an
   // actual linked Word run and the downloaded XML must keep the link target.
   const linkedParagraph=xml.match(/<w:p><w:bookmarkStart[^>]+w:id="17"[\s\S]*?<\/w:p>/u)?.[0];
   assert.ok(linkedParagraph,'Word link fixture was not preserved in export');
   assert.match(linkedParagraph,/<w:t>[^<]*晶圓[^<]*<\/w:t>[\s\S]*?<w:hyperlink w:anchor="fixtureJump">[\s\S]*?<w:t>[^<]*腔室[^<]*<\/w:t>[\s\S]*?<\/w:hyperlink>[\s\S]*?<w:t>[^<]*晶圓(?:匣|盒)[^<]*<\/w:t>/u,
     'Word text on both sides of an embedded hyperlink must not be moved across that hyperlink');
   const independentDraft=translated.join('\n').split('\n').find(line=>/校正（calibration）/u.test(line)&&/檢查（inspection）/u.test(line));
   assert.ok(independentDraft&&/\p{Script=Han}/u.test(independentDraft)&&!/[A-Za-z]{2,}/u.test(independentDraft.replace(/（[^）]*）/gu,'')),
     'A source-bound approved alias must permit the complete ordinary Office draft, not a fragment of untranslated English');
   assert.match(translated.join('\n'),/紫色見證標籤/u,'Visible violet and inspection witness label may not become UV and person label');
   assert.match(translated.join('\n'),/光致發光微型網格/u,'Optical microgrid draft must not become an electrical microgrid');



  }else if(name.endsWith('.pptx')){
   assert.match(f.suggestedFilename(),/\.pptx$/u);
   assert.match((await page.locator('#results h3').allTextContents())[0],/^PPT 第 1 張/u);
   assert.match(translated[0],/除氣加熱器（Degas Heater）.*AB-042/u);
   assert.match(translated.at(-1),/東京威力科創（Tokyo Electron）/u);
   const z=unzipSync(bytes);
   assert.equal(strFromU8(z[presPath]),pptOrder,'PPTX slide order and size must not be repacked by filename');
   const actual=strFromU8(z['ppt/slides/slide2.xml']),orig=strFromU8(pptInitial['ppt/slides/slide2.xml']);
   assert.match(actual,/除氣加熱器（Degas Heater）/u);
   assert.match(actual,/<a:tbl>/u);
   assert.deepEqual(actual.match(/<a:(?:off|ext|rPr)\b[^>]*>/gu),orig.match(/<a:(?:off|ext|rPr)\b[^>]*>/gu),'Keep positioning, sizing and run styling');
   const pptUntouched=Object.keys(pptInitial).filter(k=>/^ppt\/(?:media|slideMasters|slideLayouts)\//u.test(k)||k.endsWith('.rels'));
   assert.ok(pptUntouched.some(k=>k.startsWith('ppt/media/')));
   for(const k of pptUntouched)assert.deepEqual(z[k],pptInitial[k],k+' must remain byte-identical');
   assert.match(strFromU8(z['ppt/notesSlides/notesSlide1.xml']),/東京威力科創/u);
  }else if(name.endsWith('xlsx')){
   assert.match(translated.join(' '),/靶材（Target）/u);
   const z=unzipSync(bytes),sheet=strFromU8(z['xl/worksheets/sheet1.xml']);
   assert.match(sheet,/<f>SUM\(C1:C5\)<\/f><v>42<\/v>/u);assert.match(sheet,/<v>2\.5<\/v>/u);assert.match(sheet,/width="39"/u);assert.match(strFromU8(z['xl/sharedStrings.xml']),/除氣加熱器（Degas Heater）/u);assert.equal(strFromU8(z['xl/styles.xml']),xlsxSrc['xl/styles.xml']);
  }else{
   assert.match(translated.join('\n'),/1\. 適用範圍 ······ 1\n2\. 目錄 ······ 2/u);
   assert.match(translated.join(' '),/圖 14：沾有沉積物的清潔研磨墊（ScrubPAD）/u);
   const rows=translated.join('\n').split('\n');
   assert.ok(rows.includes('4.3 開啟 Recipe（配方）選單。'),'Equipment menu and number must remain exact: '+JSON.stringify(rows));
   assert.ok(rows.some(x=>x.includes('6.3.2')&&x.includes('夾盤（Chuck）中央')&&x.includes('見圖 1（樣品裝載）')),'The figure reference must stay attached to its numbered instruction: '+JSON.stringify(rows));
   assert.ok(rows.some(x=>x.includes('6.3.5 等約 1 分鐘')&&x.includes('畫面下方的黃色進度條消失')),'The wait qualifier, position and condition must stay together on the numbered instruction: '+JSON.stringify(rows));

   assert.ok(rows.some(x=>x.includes('HT9423')&&x.includes('泡棉防護墊')&&!x.includes('HT4536D-10-1')),
     'Expected first consumable to keep a separate row; actual: '+rows.filter(x=>x.includes('HT9423')).join(' | '));
   assert.ok(rows.some(x=>x.includes('HT4536D-10-1')&&x.includes('360 Grit 鑽石研磨墊')&&(x.match(/360 Grit/gu)??[]).length===1&&!x.includes('HT9423')),
     'Expected second consumable to keep a separate row; actual: '+rows.filter(x=>x.includes('HT4536D-10-1')).join(' | '));

   const cmp=await PDFDocument.load(bytes);
   assert.equal(cmp.getPageCount(),2);
   for(const pg of cmp.getPages())assert.deepEqual(pg.getSize(),{width:370,height:420});
   const images=d=>d.context.enumerateIndirectObjects().map(x=>x[1]).filter(p=>p instanceof PDFRawStream&&p.dict.get(PDFName.of('Subtype'))===PDFName.of('Image')).map(p=>createHash('sha256').update(p.getContents()).digest('hex'));
   const before=images(await PDFDocument.load(pdf)),after=images(cmp);
   assert.ok(before.length>0 && before.every(h=>after.includes(h)));assert.ok(after.length>before.length);
   const layoutDownload=page.waitForEvent('download');
   await (await openAdvanced(page,'layout-report')).click();
   const annotations=JSON.parse(await fs.readFile(await (await layoutDownload).path(),'utf8'));
   assert.doesNotMatch(f.suggestedFilename(),/有待排版/u,JSON.stringify(annotations));
   assert.ok(annotations.some(x=>x.state==='image-caption'&&x.source==='CHAMBER BEFORE PM'&&x.translation==='保養前的腔室'),JSON.stringify(annotations));
   assert.ok(annotations.some(x=>x.state==='not-visible'&&x.source==='CHAMBER AFTER PM'),JSON.stringify(annotations));

  }
  console.log(name,'offline file-format verified',bytes.length);
 }
 // Same document/page toggle, then registered split view of the exact exported PDF.
 await page.locator('.doc-tab').filter({hasText:'synthetic.pdf'}).click();
 const headings=await page.locator('#results h3').allTextContents();
 await page.locator('#view-source').click({timeout:4000});
 assert.match(await page.locator('#results pre[data-side="source"]').first().innerText(),/The Degas Heater AB-042/u);
 assert.equal(await page.locator('#results pre[data-side="translation"]').first().isVisible(),false);
 assert.deepEqual(await page.locator('#results h3').allTextContents(),headings);
 await page.locator('#view-translation').click();
 assert.equal(await page.locator('#results pre[data-side="translation"]').first().isVisible(),true);
 await page.locator('#pdf-compare-open').click();
 await page.waitForFunction(()=>document.getElementById('pdf-compare-stage').dataset.ready==='true',{},{timeout:12000});
 const before=await page.locator('#pdf-compare-before').evaluate(x=>[x.width,x.height]);
 const after=await page.locator('#pdf-compare-after').evaluate(x=>[x.width,x.height]);
 assert.deepEqual(before,after);
 assert.ok(before.every(x=>x>100));
 const colorEvidence=await page.evaluate(()=>{
   const counts=id=>{
     const c=document.getElementById(id),cx=c.getContext('2d'),rx=c.width/370,ry=c.height/420;
     const p=cx.getImageData(Math.floor(24*rx),Math.floor(74*ry),Math.floor(257*rx),Math.floor(20*ry)).data;
     let blue=0,yellow=0;
     for(let i=0;i<p.length;i+=4){
       if(p[i]<70&&p[i+1]>40&&p[i+1]<140&&p[i+2]>120)blue++;
       if(p[i]>230&&p[i+1]>200&&p[i+2]<80)yellow++;
     }
     return {blue,yellow};
   };
   return [counts('pdf-compare-before'),counts('pdf-compare-after')];
 });
 assert.ok(colorEvidence.every(v=>v.blue>30&&v.yellow>400),JSON.stringify(colorEvidence));
 assert.ok(colorEvidence[1].yellow>=colorEvidence[0].yellow*.80,'Yellow highlight cannot disappear under the translated line');


 await page.locator('#pdf-compare-range').fill('26');
 assert.equal(await page.locator('#pdf-compare-stage').evaluate(x=>x.style.getPropertyValue('--split')),'26%');
 const compareStage=page.locator('#pdf-compare-stage');
 await compareStage.scrollIntoViewIfNeeded();
 const bounds=await compareStage.boundingBox();
 await page.mouse.move(bounds.x+bounds.width*.26,bounds.y+45);await page.mouse.down();
 await page.mouse.move(bounds.x+bounds.width*.73,bounds.y+45,{steps:3});await page.mouse.up();
 assert.ok(Math.abs(Number(await page.locator('#pdf-compare-range').inputValue())-73)<=1,'Dragging the image split must change the displayed ratio');
 await page.setViewportSize({width:390,height:850});
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Loaded comparison overflow on mobile');
 assert.ok(await page.locator('#pdf-compare-after').evaluate(x=>x.getBoundingClientRect().width<innerWidth),'PDF preview must fit the mobile viewport');
 await page.locator('#pdf-compare-page').selectOption('2');
 await page.waitForFunction(()=>document.getElementById('pdf-compare-stage').dataset.page==='2',{},{timeout:12000});
 const decorations=await page.evaluate(()=>{
   function count(id,x,y,w,h,kind){
     const c=document.getElementById(id),r=c.width/370,v=c.height/420;
     const data=c.getContext('2d').getImageData(Math.round(x*r),Math.round((420-y-h)*v),Math.round(w*r),Math.round(h*v)).data;
     let n=0;
     for(let i=0;i<data.length;i+=4){
       if(kind==='yellow'?(data[i]>225&&data[i+1]>215&&data[i+2]<80):(data[i]<70&&data[i+1]>30&&data[i+2]>120))n++;
     }
     return n;
   }
   return ['pdf-compare-before','pdf-compare-after'].map(id=>({
     usedYellow:count(id,60,62.4,45,7,'yellow'),unusedYellow:count(id,218,62.4,37,7,'yellow'),
     emptyWrap:count(id,35,50,70,7,'yellow'),underlineTail:count(id,166,89.7,25,1.2,'blue')
   }));
 });
 const [srcMarks,dstMarks]=decorations;
 const anchoredInk=await page.evaluate(()=>{
   const pixels=id=>{
     const c=document.getElementById(id),x=c.width/370,y=c.height/420;
     return Array.from(c.getContext('2d').getImageData(Math.floor(63*x),Math.floor((420-150)*y),Math.floor(36*x),Math.floor(12*y)).data);
   };
   return ['pdf-compare-before','pdf-compare-after'].map(pixels);
 });
 assert.deepEqual(anchoredInk[0],anchoredInk[1],'Full-size part-number glyphs and blue underline must remain in their original coordinates');
 assert.ok(srcMarks.unusedYellow>30&&srcMarks.emptyWrap>30&&srcMarks.underlineTail>10,
   'Original fixture must contain a long yellow highlight, wrapped yellow, and blue underline: '+JSON.stringify(decorations));
 assert.ok(dstMarks.unusedYellow<srcMarks.unusedYellow*.18&&dstMarks.emptyWrap<srcMarks.emptyWrap*.18&&dstMarks.usedYellow>20,
   'Translated PDF highlight should follow the sentence, not the unused old wrap: '+JSON.stringify(decorations));
 assert.ok(dstMarks.underlineTail<srcMarks.underlineTail*.20,
   'Translated PDF underline should not run past its translated heading: '+JSON.stringify(decorations));

 const previewNote=await page.locator('#pdf-compare-note').textContent();
 assert.match(previewNote,/^自動翻譯預覽。第 2 頁至少 1 段保留英文，尚未校對。/u,'待校對案例預期須指出有英文未覆蓋，不可讓原稿看起來已完成');
 assert.ok(previewNote.endsWith('目前頁面套用與 PDF 匯出相同的排版。可安全放置的圖字譯文在圖旁，其餘列在閱讀對照；原圖不塗蓋。'),'既有的原圖保護與對照提示仍須存在');
 assert.equal(await page.locator('#pdf-compare-stage').getAttribute('data-layout-pages'),'1','預覽只排版所選頁面');
 const pageTwoPixels=await page.locator('#pdf-compare-after').evaluate(x=>x.toDataURL());
 await page.evaluate(()=>{
   const original=Blob.prototype.arrayBuffer;
   window.previewPdfReads=0;
   window.directPageTwoCanvas=document.getElementById('pdf-compare-after');
   Blob.prototype.arrayBuffer=function(...args){
     if(this.type==='application/pdf')window.previewPdfReads++;
     return original.apply(this,args);
   };
 });
 for(const number of ['1','2']){
   await page.locator('#pdf-compare-page').selectOption(number);
   await page.waitForFunction(n=>document.getElementById('pdf-compare-stage').dataset.page===n,number,{timeout:12000});
 }
 assert.equal(await page.evaluate(()=>window.previewPdfReads),0,'Page 2 → 1 → 2 expects zero temporary PDF reads while the exact same translated canvas is reused');
 assert.equal(await page.locator('#pdf-compare-stage').getAttribute('data-render-path'),'direct','normal horizontal page must use direct painting');
 assert.equal(await page.evaluate(()=>window.directPageTwoCanvas===document.getElementById('pdf-compare-after')),true,'Returning to a recent page must reuse its same canvas object');
 assert.equal(await page.locator('#pdf-compare-after').evaluate(x=>x.toDataURL()),pageTwoPixels,'Returning to a page must show the same translated pixels');
 await page.evaluate(()=>{
   const page=document.getElementById('pdf-compare-page');
   for(const n of ['1','2','1']){
     page.value=n;page.dispatchEvent(new Event('change'));
   }
 });
 await page.waitForFunction(()=>document.getElementById('pdf-compare-stage').dataset.page==='1',{},{timeout:12000});
 await (await openAdvanced(page,'pdf-compare-close')).click();
 assert.deepEqual(await page.locator('#pdf-compare-after').evaluate(x=>[x.width,x.height]),[0,0],'Closing releases the display canvas');
 const readsBeforeReopen=await page.evaluate(()=>window.previewPdfReads);
 await page.locator('#pdf-compare-open').click();
 await page.waitForFunction(()=>document.getElementById('pdf-compare-stage').dataset.ready==='true',{},{timeout:12000});
 assert.equal(await page.evaluate(()=>window.previewPdfReads),readsBeforeReopen,'Reopening after canvas cleanup expects no temporary PDF reads');
 assert.equal(await page.locator('#pdf-compare-stage').getAttribute('data-render-path'),'direct','normal preview remains direct after reopening');
 assert.equal(await page.locator('#pdf-compare-stage').getAttribute('data-layout-pages'),'1','重新開啟仍只排版所選頁面');
 const snapshotEvent=page.waitForEvent('download');
 await (await openAdvanced(page,'workspace-save')).click();
 const snapshot=await snapshotEvent;
 const file=await snapshot.path();
 const reader=await ctx.newPage();
 await reader.goto(pathToFileURL(resolve('dist/維修手冊_離線翻譯.html')).href,{timeout:60_000});
 await reader.locator('#workspace-open').setInputFiles({name:'restore.paperflow',mimeType:'application/octet-stream',buffer:await fs.readFile(file)});
 await reader.waitForFunction(()=>document.querySelector('#status').textContent.includes('已讀回')||document.querySelector('#status').dataset.bad==='true');
 assert.match(await reader.locator('#status').textContent(),/已讀回/u);
 assert.equal(await reader.locator('#queue .doc-tab').count(),4);
 await reader.locator('.doc-tab').filter({hasText:'synthetic.xlsx'}).click();
 assert.match(await reader.locator('#results pre').first().textContent(),/除氣加熱器（Degas Heater）/u);
 assert.ok(await reader.locator('#save').isEnabled(),'Closed/reopened workspace can export without retranslating');
 // Migrate a genuine old unresolved Office receipt without touching normal
 // saved rows or invalidating the complete exact-file history identity.
 // The file:// suite above deliberately permits browsers to disable IndexedDB.
 // Exercise durable history against an isolated loopback origin, with all other
 // requests blocked, so the real persistence path is available on every OS.
 const historyServer=createServer((req,res)=>{
  if(req.url!=='/'||req.method!=='GET')return res.writeHead(404).end();
  res.writeHead(200,{'content-type':'text/html;charset=utf-8'});createReadStream(resolve('dist/維修手冊_離線翻譯.html')).pipe(res);
 });
 historyServer.listen(0,'127.0.0.1');await once(historyServer,'listening');
 const historyURL='http://127.0.0.1:'+historyServer.address().port+'/';
 const historyCtx=await browser.newContext({acceptDownloads:true,hasTouch:true,isMobile:true,viewport:{width:390,height:900}});
 try{
 await historyCtx.route(/^https?:/u,r=>r.request().isNavigationRequest()&&r.request().url()===historyURL?r.continue():(attempted.push(r.request().url()),r.abort()));
 await historyCtx.addInitScript(installFormatAutoLifecycleWitness);
 await historyCtx.addInitScript(()=>Object.defineProperty(navigator,'onLine',{get:()=>false,configurable:true}));
 const historyPage=await historyCtx.newPage();historyPage.on('pageerror',e=>errors.push(e.message));
 await historyPage.goto(historyURL,{timeout:60_000});
 await historyPage.locator('#file').setInputFiles({name:docxName,mimeType:'application/vnd.openxmlformats-officedocument.wordprocessingml.document',buffer:Buffer.from(inputs[0][1])});
 await historyPage.waitForFunction(()=>document.querySelector('.doc-tab')?.dataset.stage==='ready'&&document.querySelector('#stop').disabled,{},{timeout:60000});
 await historyPage.waitForFunction(()=>document.querySelector('#history-status').textContent.includes('已自動保存譯文'));
 const oldSource='A translucent calibration token marks the inspection record.';
 const sourceSections=(await historyPage.locator('#results pre[data-side="source"]').allTextContents()).map(t=>t.split('\n'));
 const previousRows=await historyPage.evaluate(async ({name,oldSource,sourceSections})=>{
  const db=await new Promise((resolve,reject)=>{const q=indexedDB.open('paperflow-document-history-v1');q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error??Error('Cannot open durable history'));});
  try{return await new Promise((resolve,reject)=>{
   const tx=db.transaction('docs','readwrite'),store=tx.objectStore('docs'),q=store.getAll();
   let rows;
   q.onsuccess=()=>{
    const record=q.result.find(r=>r.name===name);
    if(!record){reject(Error('Expected actual saved Word receipt'));return;}
    if(record.body.length!==sourceSections.length||record.body.some((s,k)=>s.result.length!==sourceSections[k].length)){reject(Error('Saved receipt must align exactly with actual source sections'));return;}
    const sectionIndex=sourceSections.findIndex(s=>s.includes(oldSource)),section=record.body[sectionIndex],i=sourceSections[sectionIndex]?.indexOf(oldSource);
    if(!section||i<0){reject(Error('Missing old Office source'));return;}
    rows=record.body.flatMap((s,k)=>sourceSections[k].map((source,i)=>({source,target:s.result[i]})));
    section.result[i]='A translucent 校正（calibration） token marks the 檢查（inspection） record.';
    (section.unresolved??=section.result.map(()=>false))[i]=true;
    section.review=true;record.status='draft';record.exportMeta.warningCount++;
    const knownDrafts=[
      ['The reference ledger contains a violet witness label.','參考分類賬中包含紫外線證人標籤。'],
      ['Photoluminescent microgrid bookmark','光亮微電網書籤'],
    ];
    for(const [source,target] of knownDrafts){
     const ownerIndex=sourceSections.findIndex(s=>s.includes(source)),owner=record.body[ownerIndex],k=sourceSections[ownerIndex]?.indexOf(source);
     if(!owner||k<0){reject(Error('Missing context-bound old review draft'));return;}
     owner.result[k]=target;owner.review=true;
    }
    store.put(record,record.key);
   };
   tx.oncomplete=()=>resolve(rows);tx.onerror=e=>reject(e.target?.error??Error('Durable history write failed'));tx.onabort=()=>reject(tx.error??Error('Durable history write aborted'));
  });}finally{db.close();}
 },{name:docxName,oldSource,sourceSections});
 const recovered=await historyCtx.newPage();
 await recovered.goto(historyURL,{timeout:60_000});
 await recovered.locator('#file').setInputFiles({name:docxName,mimeType:'application/vnd.openxmlformats-officedocument.wordprocessingml.document',buffer:Buffer.from(inputs[0][1])});
 await recovered.waitForFunction(()=>document.querySelector('.doc-tab')?.dataset.stage==='ready'&&document.querySelector('#stop').disabled,{},{timeout:30000});
 assert.equal(await recovered.locator('.doc-tab').getAttribute('data-history-restored'),'true');
 const currentRows=await recovered.locator('#results pre[data-side="translation"]').allTextContents();
 const expectedRows=previousRows.map(r=>r.target).join('\n').split('\n');
 assert.deepEqual(currentRows.join('\n').split('\n'),expectedRows,
   'Restored Office receipt must repair exactly the stale row and retain other saved rows');
 const recoveryWitness=await recovered.evaluate(()=>globalThis.__formatAutoLifecycleWitness());
 assert.equal(recoveryWitness.operations['translation-inference']?.posts,2,'Only one stale row inference plus engine safety check; no other saved row gets model inference');
 await recovered.waitForFunction(()=>document.querySelector('#history-status').textContent.includes('已自動保存譯文'));
 await recovered.close();
 }finally{await historyCtx.close();historyServer.closeAllConnections();await new Promise(r=>historyServer.close(r));}

 assert.deepEqual(attempted,[]);assert.deepEqual(errors,[]);
 console.log('ACTUAL EMBEDDED MODEL + NETWORK OFF + PDF/DOCX/PPTX/XLSX OK');
}finally{if(!closed)await browser.close();}

// Keep this as part of the existing required offline browser check.
await import('./ocr-smoke.mjs');

// Exercise the figure commit path inside the existing cross-OS browser job.
await import("./preview-geometry-smoke.mjs");

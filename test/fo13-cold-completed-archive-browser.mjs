import {compareCurrentFo13ColdGraphicRows,currentFo13ColdGraphicTotal} from './fo13-current-cold-search-census.mjs';
// Distinct ordinary cold-archive regression. This test does not replace the
// native/SOP source, omission, font or original-object Save proofs. The
// real downloaded ordinary draft is checked without native authority.
import {chromium} from '@playwright/test';
import {readFile,lstat,realpath} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {resolve,join,dirname,basename} from 'node:path';
import {pathToFileURL} from 'node:url';
import {PDFDocument,PDFName,PDFDict,PDFRawStream,decodePDFRawStream} from 'pdf-lib';
import {createCanvas,loadImage} from '@napi-rs/canvas';
import {getDocument,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {validateCompletedVisualFrameRecord} from '../src/reviewed-results-pack.mjs';
import {readRetainedSearchablePage} from '../src/retained-searchable-archive.mjs';
import {readRetainedGraphicSearchRows} from '../src/retained-graphic-search.mjs';
import {installPublisherInferenceWitness} from './publisher-inference-witness.mjs';
const H=x=>createHash('sha256').update(x).digest('hex'),N=PDFName.of;
const norm=x=>String(x??'').replace(/\s+/gu,'').normalize('NFC');
const edition='fb13fa4bc3db01823fa9c11b8425efb7b217bf77f2fb5c4f4c368acbede93899';
const expectedManifest='18712042fed9d8f5d6cf903f365b2892f6be934f14910747b55de0e0e0e498a5';
const [rootArg,packageArg]=process.argv.slice(2);
let stage='artifact-and-source',failure=null,browser,context,page,task;
const need=(ok,code,details={})=>{if(!ok){failure??={code,...details};throw Error(code);}};
const outward=[],pageErrors=[];
const receipt={schema:'hosted-fo13-cold-complete-archive-v1',edition,stages:[],pages:[],saveVerified:false};
const mark=(name,details={})=>{receipt.stages.push({stage:name,...details});console.log(JSON.stringify({stage:name,...details}));};
const pngPixels=async(bytes,w,h)=>{
 const image=await loadImage(bytes);need(image.width===w&&image.height===h,'decoded PNG dimensions',{expected:[w,h],actual:[image.width,image.height]});
 const canvas=createCanvas(w,h),ctx=canvas.getContext('2d');ctx.drawImage(image,0,0);return ctx.getImageData(0,0,w,h).data;
};
const rgbaDiff=(a,b)=>{
 need(a.length===b.length,'decoded RGBA size',{expected:a.length,actual:b.length});let changed=0;
 for(let i=0;i<a.length;i+=4)if(a[i]!==b[i]||a[i+1]!==b[i+1]||a[i+2]!==b[i+2]||a[i+3]!==b[i+3])changed++;
 return changed;
};
const decoded=s=>Buffer.from(decodePDFRawStream(s).decode()).toString('ascii');
function verifyExactSearchCarrier(page,rows,ordinal){
 const fonts=page.node.Resources().lookup(N('Font')),contents=page.node.Contents();
 need(fonts instanceof PDFDict&&contents?.size()===2,'visual-only page resource shape',{page:ordinal});
 const primary=decoded(contents.lookup(0)),commands=decoded(contents.lookup(1)).trim().split('\n');
 need(!/\b(?:BT|Tj|TJ|Tr)\b/u.test(primary),'unexpected original/native text stream',{page:ordinal});
 const expected=rows.flatMap(r=>{const letters=[...r.translation.replace(/[\r\n\t]+/gu,' ')],parts=[];for(let i=0;i<letters.length;i+=120)parts.push(letters.slice(i,i+120).join(''));return parts;});
 need(commands.length===expected.length&&fonts.keys().length===expected.length,'exact search segment count',{page:ordinal,expected:expected.length,actual:commands.length});
 for(const [i,line] of commands.entries()){
  const m=/^q BT \/(VisualDraftSearch\d+) ([\d.]+) Tf ([\d.]+) Tz 3 Tr (?:-?[\d.]+ ){5}-?[\d.]+ Tm <([A-F0-9]+)> Tj ET Q$/u.exec(line);
  need(m&&m[1]==='VisualDraftSearch'+i,'invisible isolated search command',{page:ordinal,index:i});
  const [,id,,,encoded]=m,font=fonts.lookup(N(id)),cmap=font?.lookup(N('ToUnicode')),procs=font?.lookup(N('CharProcs'));
  need(font instanceof PDFDict&&String(font.get(N('Subtype')))==='/Type3'&&cmap instanceof PDFRawStream&&procs instanceof PDFDict&&procs.keys().length>0,'blank searchable Type3 font',{page:ordinal,index:i});
  for(const name of procs.keys())need(decoded(procs.lookup(name)).trim()==='1000 0 0 0 1000 1000 d1','nonblank searchable glyph carrier',{page:ordinal,index:i});
  const map=new Map([...decoded(cmap).matchAll(/^<([0-9A-F]{2})> <((?:[0-9A-F]{4})+)>$/gmu)].map(x=>[x[1],String.fromCharCode(...x[2].match(/.{4}/gu).map(v=>parseInt(v,16)))]));
  const actual=encoded.match(/.{2}/gu)?.map(k=>map.get(k)).join('');
  need(actual===expected[i],'exact ordered searchable target',{page:ordinal,index:i,expectedTargetSHA:H(expected[i]),actualTargetSHA:H(actual??'')});
 }
 return rows.length;
}
const state=()=>page.evaluate(()=>({status:document.getElementById('status')?.textContent??'',flags:{...document.getElementById('pdf-compare-stage')?.dataset},inference:window.__qaFo13Inference??[],preview:window.__qaFo13Preview??[],workerWitness:window.__publisherInferenceWitness?.()??null}));
try{
 const root=await realpath(rootArg),manifest=await readFile(join(root,'manifest.json')),packagePath=await realpath(packageArg);
 need(H(manifest)===expectedManifest,'fixed original manifest hash',{expected:expectedManifest,actual:H(manifest)});
 const source=JSON.parse(manifest).rows.filter(r=>r.id==='foamtec-13');
 need(source.length===1&&source[0].sha256===edition&&source[0].pages===6,'canonical Fo13 manifest entry');
 const rawPath=join(await realpath(join(root,'fixtures')),'foamtec-13.pdf'),stat=await lstat(rawPath),raw=await readFile(rawPath);
 need(stat.isFile()&&!stat.isSymbolicLink()&&await realpath(rawPath)===rawPath&&raw.length===source[0].bytes&&H(raw)===edition,'exact public original',{actualSHA:H(raw),actualBytes:raw.length});
 need(basename(packagePath)==='維修手冊_離線翻譯.html','ordinary package path');
 const sums=(await readFile(join(dirname(packagePath),'SHA256SUMS'),'utf8')).trim().split(/\r?\n/u).map(x=>x.match(/^([a-f0-9]{64})  ([^/\\]+)$/u)).filter(Boolean),pin=sums.filter(x=>x[2]===basename(packagePath)),html=await readFile(packagePath);
 need(pin.length===1&&H(html)===pin[0][1],'candidate HTML manifest SHA',{actualSHA:H(html)});
 receipt.packageSHA=H(html);
 const packs=JSON.parse(await readFile(new URL('../src/public-draft-result-pack.json',import.meta.url),'utf8')),pack=packs.find(p=>p.rawSHA===edition);
 const captures=(await import('../src/public-draft-first-preview.mjs')).default.filter(f=>f.edition===edition&&f.schema==='public-draft-page-frame-v1').sort((a,b)=>a.page-b.page);
 need(captures.map(f=>f.page).join(',')==='1,2,3,4,5,6','six installed exact archive captures');
 need(captures.reduce((n,f)=>n+f.rows.length,0)===112&&captures.reduce((n,f)=>n+f.rows.filter(r=>r.source===r.translation).length,0)===9,'exact archive search and literal totals');
 for(const f of captures){const v=validateCompletedVisualFrameRecord(f,pack);need(v&&v.rows?.length===f.rows.length&&[H(v.bodyStamp),H(v.imageStamp),H(v.before),H(v.after)].every((x,i)=>x===[f.bodySHA,f.imageSHA,f.beforeSHA,f.afterSHA][i]),'exact source-target archive record and PNG custody',{page:f.page});}
 mark(stage,{packageSHA:receipt.packageSHA,sourceSHA:edition,pages:6});
 stage='cold-offline-first-preview';browser=await chromium.launch({headless:true,args:['--disable-background-networking','--disable-default-apps','--disable-sync','--no-first-run','--no-sandbox','--disable-dev-shm-usage']});
 context=await browser.newContext({offline:true,acceptDownloads:true,serviceWorkers:'block',viewport:{width:1440,height:1000}});
 await context.route(/^https?:/u,r=>{outward.push(r.request().method());return r.abort();});await context.routeWebSocket('**/*',s=>{outward.push('websocket');s.close();});
 await context.addInitScript(installPublisherInferenceWitness);
 page=await context.newPage();page.on('pageerror',e=>pageErrors.push(e.name));
 await page.addInitScript(()=>{
  window.__qaFo13Inference=[];window.__qaFo13Preview=[];
  new MutationObserver(ms=>{for(const x of ms){const value=x.target.getAttribute(x.attributeName);if(value!==null&&window.__qaFo13Inference.length<64)window.__qaFo13Inference.push(x.attributeName);}}).observe(document,{subtree:true,attributes:true,attributeFilter:['data-engine-phase','data-ocr-work']});
  new MutationObserver(ms=>{for(const x of ms)if(x.target.id==='pdf-compare-stage'&&window.__qaFo13Preview.length<256)window.__qaFo13Preview.push({attribute:x.attributeName,value:x.target.getAttribute(x.attributeName)});}).observe(document,{subtree:true,attributes:true,attributeFilter:['data-early-draft','data-ready','data-page','data-native-proof-deferred']});
 });
 await page.goto(pathToFileURL(resolve(packagePath)).href,{timeout:60000});
 const start=Date.now();await page.locator('#file').setInputFiles({name:'Renamed_customer_copy_13.pdf',mimeType:'application/pdf',buffer:raw});
 await page.waitForFunction(()=>document.getElementById('count').textContent.includes('6 / 6')&&!document.getElementById('save').disabled,{},{timeout:45000});
 receipt.readyMs=Date.now()-start;mark('data-ready',{ms:receipt.readyMs});
 await page.waitForFunction(()=>{const d=document.getElementById('pdf-compare-stage')?.dataset;return d?.ready==='true'&&d.page==='1'&&d.earlyDraft==='true';},{},{timeout:15000});
 receipt.previewMs=Date.now()-start;
 const initial=await page.evaluate(()=>({before:document.getElementById('pdf-compare-before').toDataURL('image/png').split(',')[1],after:document.getElementById('pdf-compare-after').toDataURL('image/png').split(',')[1]})),f=captures[0];
 for(const side of ['before','after']){
  const [a,b]=await Promise.all([pngPixels(Buffer.from(initial[side],'base64'),f.width,f.height),pngPixels(Buffer.from(f[side],'base64'),f.width,f.height)]),changed=rgbaDiff(a,b);
  need(changed===0,'actual cold mounted archive pixel drift',{page:1,side,changed});
 }
 mark(stage,{ms:receipt.previewMs,beforeChanged:0,afterChanged:0});
 stage='cold-offline-direct-save';const saveStart=Date.now(),pending=page.waitForEvent('download',{timeout:90000});await page.locator('#save').click();
 const download=await pending,bytes=await readFile(await download.path());receipt.saveMs=Date.now()-saveStart;
 await page.waitForFunction(()=>!document.getElementById('save').disabled,{},{timeout:15000});const terminal=await state();
 need(/原位視覺草稿/u.test(download.suggestedFilename())&&terminal.status.includes('非原生可編輯'),'explicit noneditable ordinary visual draft');
 need(terminal.flags.earlyDraft==='true'&&terminal.flags.ready==='true'&&terminal.preview.every(x=>x.attribute!=='data-early-draft'||x.value==='true')&&terminal.status.includes('同一原稿已完成'),'cold archive remained mounted during Save');
 need(terminal.inference.length===0&&Array.isArray(terminal.workerWitness)&&terminal.workerWitness.length===0&&outward.length===0&&pageErrors.length===0,'zero model/OCR/outbound or page error',{engineEvents:terminal.inference.length,modelWorkers:terminal.workerWitness?.length,outward:outward.length,pageErrors:pageErrors.length});
 mark(stage,{ms:receipt.saveMs,bytes:bytes.length,outputSHA:H(bytes),model:0,ocr:0,outward:0});
 await context.close();context=null;await browser.close();browser=null;
 stage='independent-download-image-and-search';
 const pdf=await PDFDocument.load(bytes,{updateMetadata:false});need(pdf.getPageCount()===6,'exact six downloaded pages');need(pdf.getTitle()?.includes('視覺草稿')&&pdf.getSubject()?.includes('非原生'),'download PDF explicit draft metadata');
 task=getDocument({data:new Uint8Array(bytes),verbosity:VerbosityLevel.ERRORS});const doc=await task.promise;
 let rowCount=0,literalCount=0;
 for(const f of captures){
  const p=pdf.getPage(f.page-1),dim=p.getSize(),xs=p.node.Resources().lookup(N('XObject'));
  need(dim.width===612&&dim.height===792&&p.getRotation().angle===0&&xs instanceof PDFDict,'exact downloaded page and image resources',{page:f.page});
  const images=xs.entries().map(([,r])=>pdf.context.lookup(r)).filter(x=>x instanceof PDFRawStream&&String(x.dict.get(N('Subtype')))==='/Image');
  need(images.length===1&&xs.keys().length===1,'one visible image only',{page:f.page,actual:images.length});
  const im=images[0],w=im.dict.lookup(N('Width')).asNumber(),h=im.dict.lookup(N('Height')).asNumber(),rgb=decodePDFRawStream(im).decode();
  need(w===f.width&&h===f.height&&rgb.length===w*h*3,'exact embedded RGB geometry',{page:f.page});
  const a=await pngPixels(Buffer.from(f.after,'base64'),w,h);let changed=0;for(let i=0,j=0;i<a.length;i+=4,j+=3)if(a[i]!==rgb[j]||a[i+1]!==rgb[j+1]||a[i+2]!==rgb[j+2]||a[i+3]!==255)changed++;
  need(changed===0,'download embedded RGB drift',{page:f.page,changed});
  const graphic=readRetainedGraphicSearchRows({pack,frame:f,image:f.retainedSearchableProofSHA?readRetainedSearchablePage(pack,f.page).images:pack.images[f.page-1],bodyRows:f.rows,sourceDerivedProofSHA:f.retainedSearchableProofSHA??(pack.sourceWordmarkCaptionReview?.page===f.page?pack.sourceWordmarkCaptionReview.captionEvidenceSHA:undefined)}),searchRows=[...f.rows,...graphic];
  const graphicCheck=compareCurrentFo13ColdGraphicRows(f.page,graphic);need(graphicCheck.ok,'exact actual graphic caption search rows',graphicCheck);
  rowCount+=verifyExactSearchCarrier(p,searchRows,f.page);const selected=await doc.getPage(f.page),items=(await selected.getTextContent()).items.map(x=>x.str??''),joint=norm(items.join(' '));
  const missing=searchRows.filter(r=>!joint.includes(norm(r.translation))).map(r=>r.rowId),replacedOld=searchRows.filter(r=>norm(r.source)!==norm(r.translation)&&norm(r.source).length>=10&&joint.includes(norm(r.source))).map(r=>r.rowId),literals=f.rows.filter(r=>r.source===r.translation);
  need(!missing.length&&!replacedOld.length,'reopened searchable target or old source mismatch',{page:f.page,missing,replacedOld});
  literalCount+=literals.length;
  if(f.page===5){const step=f.rows.find(r=>r.rowId===8);need(step&&H(step.translation)==='bf118b7e9964bf3c31dd69aa4d8f7a5c9e978817ea69db94c2b81ab516b0a322'&&joint.includes(norm(step.translation))&&!/FinallyUtilizeanN2gun/iu.test(joint)&&f.rows.some(r=>r.rowId===20&&r.source==='RPS'&&r.translation==='RPS'),'exact Step9 draft and two retained RPS literals');}
  const record={page:f.page,pixels:w*h,changed,rows:searchRows.length,literals:literals.length,textSHA:H(items.join(' '))};receipt.pages.push(record);mark('exact-archived-output-page',record);
 }
 const expectedRows=captures.reduce((n,f)=>n+f.rows.length,0)+currentFo13ColdGraphicTotal;need(rowCount===expectedRows&&literalCount===9,'reopened total searchable rows and literals',{expectedRows,actualRows:rowCount,expectedLiterals:9,actualLiterals:literalCount});
 receipt.pass=true;mark('cold-six-archive-pass',{pages:6,rows:rowCount,literals:literalCount,readyMs:receipt.readyMs,previewMs:receipt.previewMs,saveMs:receipt.saveMs,model:0,ocr:0,outward:0,nativeEditable:false,saveVerified:false});
}catch(e){console.error(JSON.stringify({stage,firstFailure:failure??{code:e.name},pass:false,outward:outward.length,pageErrors:pageErrors.length}));process.exitCode=1;}
finally{if(task)await task.destroy();if(context)await context.close();if(browser)await browser.close();}

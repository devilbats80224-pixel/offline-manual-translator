import {installFixtureTranslationReply} from './fixture-translation-worker-protocol.mjs';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {createReadStream} from 'node:fs';
import {readFile} from 'node:fs/promises';
import {once} from 'node:events';
import {createHash} from 'node:crypto';
import {createNativeXlsSource} from '../src/legacy-xls-native.mjs';
import {createNativeDocSource} from '../src/legacy-doc-native.mjs';
import {createNativeDocFixtures} from './fixtures/legacy-office/native-doc-fixtures.mjs';
import {createNativePptSource} from '../src/legacy-ppt-native.mjs';
import CFB from '../src/vendor/cfb-legacy-office/index.mjs';
import {createNativePptFixtures,inspectNativePptCurrent} from './fixtures/legacy-office/native-ppt-fixtures.mjs';
import initLegacy,{convertLegacyToOoxml} from '../src/vendor/zrimo-legacy-office/index.mjs';
import {chromium,webkit,devices,expect} from '@playwright/test';
import {zipSync,unzipSync,strToU8,strFromU8} from 'fflate';

const profile=process.argv[2]??'desktop',ios=profile==='ios-webkit';
const ns={office:'urn:oasis:names:tc:opendocument:xmlns:office:1.0',text:'urn:oasis:names:tc:opendocument:xmlns:text:1.0',table:'urn:oasis:names:tc:opendocument:xmlns:table:1.0',draw:'urn:oasis:names:tc:opendocument:xmlns:drawing:1.0',style:'urn:oasis:names:tc:opendocument:xmlns:style:1.0',fo:'urn:oasis:names:tc:opendocument:xmlns:xsl-fo-compatible:1.0',svg:'urn:oasis:names:tc:opendocument:xmlns:svg-compatible:1.0',xlink:'http://www.w3.org/1999/xlink'};
const attrs=Object.entries(ns).map(([k,v])=>'xmlns:'+k+'="'+v+'"').join(' ');
const styles='<office:document-styles '+attrs+'><office:styles><style:style style:name="Strong" style:family="paragraph"><style:text-properties fo:font-weight="bold"/></style:style></office:styles></office:document-styles>';
const photo=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aU1sAAAAASUVORK5CYII=','base64');
const frame='<draw:frame svg:width="1cm" svg:height="1cm"><draw:image xlink:href="Pictures/one.png"/></draw:frame>';
const body={
 odt:'<office:text><text:p text:style-name="Strong">Wafer</text:p>'+frame+'</office:text>',
 ods:'<office:spreadsheet><table:table table:name="測試"><table:table-row><table:table-cell office:value-type="string"><text:p>Wafer</text:p></table:table-cell><table:table-cell table:formula="of:=SUM([.A1])" office:value-type="float" office:value="5"><text:p>5</text:p></table:table-cell></table:table-row></table:table></office:spreadsheet>',
 odp:'<office:presentation><draw:page draw:name="投影片"><draw:frame svg:x="1cm" svg:y="1cm" svg:width="4cm" svg:height="2cm"><draw:text-box><text:p>Wafer</text:p></draw:text-box></draw:frame>'+frame+'</draw:page></office:presentation>'
};
const fixtures=Object.entries(body).map(([type,owner])=>{
 const mime='application/vnd.oasis.opendocument.'+({odt:'text',ods:'spreadsheet',odp:'presentation'}[type]);
 const content='<office:document-content '+attrs+' office:version="1.2"><office:body>'+owner+'</office:body></office:document-content>';
 const manifest='<manifest:manifest xmlns:manifest="urn:oasis:names:tc:opendocument:xmlns:manifest:1.0" manifest:version="1.2"><manifest:file-entry manifest:full-path="/" manifest:media-type="'+mime+'"/><manifest:file-entry manifest:full-path="content.xml" manifest:media-type="text/xml"/><manifest:file-entry manifest:full-path="styles.xml" manifest:media-type="text/xml"/><manifest:file-entry manifest:full-path="Pictures/one.png" manifest:media-type="image/png"/></manifest:manifest>';
 const files={mimetype:[strToU8(mime),{level:0}],'content.xml':strToU8(content),'styles.xml':strToU8(styles),'Pictures/one.png':photo,'META-INF/manifest.xml':strToU8(manifest)};
 return {type,mime,buffer:Buffer.from(zipSync(files)),verify(bytes){
  assert.equal(bytes.subarray(0,4).toString('hex'),'504b0304','ODF ZIP signature');
  const a=unzipSync(new Uint8Array(bytes));assert.equal(strFromU8(a.mimetype),mime);assert.equal(strFromU8(a['styles.xml']),styles);assert.equal(strFromU8(a['META-INF/manifest.xml']),manifest);assert.deepEqual(Buffer.from(a['Pictures/one.png']),photo);
  const xml=strFromU8(a['content.xml']);assert.match(xml,/>晶圓</u);assert.doesNotMatch(xml,/>Wafer</u);
  if(type==='ods'){assert.match(xml,/table:formula="of:=SUM\(\[\.A1\]\)"/u);assert.match(xml,/office:value="5"/u);}
  if(type==='odp'){assert.match(xml,/draw:frame/u);assert.match(xml,/svg:x="1cm"/u);}
 }};
});
const exact=(type,mime,original,native,verify=null)=>({type,mime,buffer:Buffer.from(original),verify:bytes=>{if(verify)return verify(bytes);assert.deepEqual(bytes,Buffer.from(native),type+' native exact syntax');}});
fixtures.push(
 exact('rtf','application/rtf','{\\rtf1\\ansi \\b Wafer\\b0\\par}','{\\rtf1\\ansi \\b \\u26230?\\u22291?\\b0\\par}'),
 exact('csv','text/csv','"Wafer",5,=SUM(A1:A2)\r\n','"晶圓",5,=SUM(A1:A2)\r\n'),
 exact('tsv','text/tab-separated-values','Wafer\t5\r\n','晶圓\t5\r\n'),
 exact('md','text/markdown','# Wafer\r\n','# 晶圓\r\n'),
 exact('html','text/html','<h2 onclick="bad()" style="font-weight:bold">Wafer</h2><img src="https://example.invalid/private.png" alt="原圖"><script>throw Error("must never run")</script>',null,bytes=>{const s=bytes.toString();assert.match(s,/<h2 style="font-weight:bold">晶圓<\/h2>/u);assert.match(s,/外部或未支援圖片/u);assert.doesNotMatch(s,/onclick|script|example\.invalid|bad\(\)/u);}),
 exact('txt','text/plain','\uFEFFWafer\r\n','\uFEFF晶圓\r\n')
);
// Genuine BIFF8 input synthesized from the exact public OLE fixture's
// existing A1 owner. Known approved Wafer translation avoids any model call.
const legacyOriginal=await readFile(new URL('./fixtures/legacy-office/simple.xls',import.meta.url));
assert.equal(createHash('sha256').update(legacyOriginal).digest('hex'),'2b5ec8298bacffdca61c50f6f7607da0a4e63cf76fa011c62f203e6a66bc072a');
const legacyNative=createNativeXlsSource(legacyOriginal),legacyInput=legacyNative.serialize([{sheet:'Sheet1',ref:'A1',source:'replaceMe',target:'Wafer'}]);
await initLegacy({module_or_path:await readFile(new URL('../assets/vendor/zrimo-legacy-office/index_bg.wasm',import.meta.url))});
fixtures.push({type:'xls',mime:'application/vnd.ms-excel',buffer:Buffer.from(legacyInput),verify(bytes){
 assert.equal(bytes.subarray(0,8).toString('hex'),'d0cf11e0a1b11ae1');
 const actual=createNativeXlsSource(bytes);assert.deepEqual(actual.sheets,legacyNative.sheets);assert.deepEqual(actual.cells,[{sheet:'Sheet1',ref:'A1',xf:15,text:'晶圓'}]);
 const z=unzipSync(convertLegacyToOoxml(bytes,'xls')),xml=strFromU8(z['xl/worksheets/sheet1.xml']);assert.match(xml,/>晶圓</u);assert.doesNotMatch(xml,/>Wafer</u);assert.ok(z['xl/worksheets/sheet2.xml']&&z['xl/worksheets/sheet3.xml']);
}});
const authoredDoc=createNativeDocFixtures(await readFile(new URL('./fixtures/legacy-office/word97-simple-table.doc',import.meta.url)));
fixtures.push({type:'doc',mime:'application/msword',buffer:authoredDoc.plain,verify(bytes){
 assert.equal(bytes.subarray(0,8).toString('hex'),'d0cf11e0a1b11ae1');
 const original=createNativeDocSource(authoredDoc.plain),actual=createNativeDocSource(bytes);assert.deepEqual(actual.owners.map(o=>[o.role,o.text]),original.owners.map(o=>[o.role,o.index===0?'晶圓':o.index===7?'腔室':o.text]));
 const xml=strFromU8(unzipSync(convertLegacyToOoxml(bytes,'doc'))['word/document.xml']);assert.match(xml,/>晶圓</u);assert.match(xml,/>腔室</u);assert.doesNotMatch(xml,/>Wafer<|>Chamber</u);assert.equal((xml.match(/<w:tr>/gu)??[]).length,2);assert.equal((xml.match(/<w:tc>/gu)??[]).length,6);
 const src=CFB.read(authoredDoc.plain,{type:'array'}),out=CFB.read(bytes,{type:'array'}),paths=q=>q.FullPaths.filter((p,i)=>q.FileIndex[i].type===2).sort();assert.deepEqual(paths(out),paths(src));for(const path of paths(src).filter(x=>!x.endsWith('/WordDocument')&&!x.endsWith('/1Table')))assert.deepEqual([...CFB.find(out,path).content],[...CFB.find(src,path).content]);
}});
const authoredPpt=createNativePptFixtures(await readFile(new URL('./fixtures/legacy-office/basic.ppt',import.meta.url))),nativePpt=authoredPpt.uniform;
fixtures.push({type:'ppt',mime:'application/vnd.ms-powerpoint',buffer:nativePpt.bytes,verify(bytes){
 assert.equal(bytes.subarray(0,8).toString('hex'),'d0cf11e0a1b11ae1');
 const original=createNativePptSource(nativePpt.bytes),output=createNativePptSource(bytes);assert.deepEqual(output.slides.map(s=>s.id),[256,257]);const expected=structuredClone(original.slides);expected[0].texts[0].source='晶圓';expected[1].texts[0].source='腔室';expected[0].notes[0]='腔室';assert.deepEqual(output.slides,expected);assert.deepEqual(output.shapeStyle(256,0),{fontWeight:'bold'});
 const proof=inspectNativePptCurrent(bytes),beforeProof=inspectNativePptCurrent(nativePpt.bytes);
 for(const [before,after] of [[beforeProof.shapes[2],proof.shapes[2]],[beforeProof.notesRows[0],proof.notesRows[0]]]){
  const old=beforeProof.bytes(before.records.find(r=>r.kind===0xfaa)),next=proof.bytes(after.records.find(r=>r.kind===0xfaa));assert.equal(old.length,18);assert.equal(old.readUInt32LE(0)+old.readUInt32LE(8),'Chamber'.length+1);assert.equal(next.length,10);assert.equal(next.readUInt32LE(0),'腔室'.length+1);assert.equal(next.readUInt32LE(4),1);assert.equal(next.readUInt16LE(8),0);
 }

 const a=CFB.read(nativePpt.bytes,{type:'array'}),b=CFB.read(bytes,{type:'array'}),paths=q=>q.FullPaths.filter((p,i)=>q.FileIndex[i].type===2).sort();assert.deepEqual(paths(b),paths(a));for(const path of paths(a)){const src=Buffer.from(CFB.find(a,path).content),out=Buffer.from(CFB.find(b,path).content);if(path.endsWith('/PowerPoint Document'))assert.deepEqual(out.subarray(0,src.length),src);else if(path.endsWith('/Current User')){assert.deepEqual(out.subarray(0,16),src.subarray(0,16));assert.deepEqual(out.subarray(20),src.subarray(20));}else assert.deepEqual(out,src);}
}});
if(['xls-only','ppt-only','doc-only'].includes(process.argv[3])){const type=process.argv[3].slice(0,-5),only=fixtures.filter(f=>f.type===type);assert.equal(only.length,1);fixtures.splice(0,fixtures.length,...only);}
const serve=createServer((q,r)=>{
 if(q.url!=='/'||q.method!=='GET')return r.writeHead(404).end();
 r.writeHead(200,{'content-type':'text/html;charset=utf-8'});createReadStream(process.env.PAPERFLOW_TEST_HTML??'dist/維修手冊_離線翻譯.html').pipe(r);
});
serve.listen(0,'127.0.0.1');await once(serve,'listening');const origin='http://127.0.0.1:'+serve.address().port+'/';
let browser,context,stage='start',which='all',unexpectedExit=null,closing=false;
try{
 browser=await (ios?webkit:chromium).launch(ios?{}:{executablePath:process.env.CHROME_PATH});browser.on('disconnected',()=>{if(!closing)unexpectedExit='browser-disconnected';});
 context=await browser.newContext({...ios?devices['iPhone 13']:profile==='android-chromium'?devices['Pixel 7']:{},acceptDownloads:true,serviceWorkers:'block'});
 const outward=[],errors=[];
 await context.route(/^https?:/u,r=>r.request().isNavigationRequest()&&r.request().url()===origin?r.continue():(outward.push(new URL(r.request().url()).origin),r.abort()));
 await installFixtureTranslationReply(context);
 await context.addInitScript(()=>{
  Object.defineProperty(navigator,'onLine',{get:()=>false,configurable:true});
  const state=window.__nativeDocumentWork={translate:0,sourceReads:0,odfParses:0,xlsParses:0,docParses:0};
  const ab=Blob.prototype.arrayBuffer;Blob.prototype.arrayBuffer=function(...args){if(this instanceof File&&this.name.startsWith('synthetic-native.'))state.sourceReads++;return ab.apply(this,args);};
  const parse=DOMParser.prototype.parseFromString;DOMParser.prototype.parseFromString=function(s,type){if(type==='application/xml'&&typeof s==='string'&&s.includes('urn:oasis:names:tc:opendocument:xmlns:office:1.0'))state.odfParses++;if(type==='application/xml'&&typeof s==='string'&&s.includes('http://schemas.openxmlformats.org/spreadsheetml/2006/main'))state.xlsParses++;if(type==='application/xml'&&typeof s==='string'&&s.includes('http://schemas.openxmlformats.org/wordprocessingml/2006/main'))state.docParses++;return parse.call(this,s,type);};
  // Model boot only is isolated, as in the existing exact TXT fixture.
  // A translation request is recorded and rejected; actual built-in Wafer
  // relationship must provide the target. No test-controlled target output.
  const post=Worker.prototype.postMessage;Worker.prototype.postMessage=function(m,...args){
   if(m?.type==='prepare'||m?.type==='native-inventory'){const reply=globalThis.fixtureTranslationReply(m,()=>{throw Error('known source fixture must not infer')});queueMicrotask(()=>this.dispatchEvent(new MessageEvent('message',{data:{type:'result',id:m.id,value:reply.value}})));return;}
   if(m?.type==='translate'||m?.type==='translate-batch'){state.translate++;queueMicrotask(()=>this.dispatchEvent(new MessageEvent('message',{data:{type:'result',id:m.id,error:'Known source unexpectedly entered model inference'}})));return;}
   return post.call(this,m,...args);
  };
 });
 const p=await context.newPage();p.on('pageerror',e=>errors.push(e.name));p.on('crash',()=>{if(!closing)unexpectedExit='page-crashed';});p.on('close',()=>{if(!closing&&!unexpectedExit)unexpectedExit='page-closed';});
 await p.goto(origin,{timeout:60000});
 const input=p.locator('#file'),compare=p.locator('#office-compare-open'),panel=p.locator('#office-compare'),before=p.locator('#office-compare-before'),after=p.locator('#office-compare-after');
 const names=fixtures.map(x=>'synthetic-native.'+x.type);
 await p.evaluate(()=>{for(const id of ['public-auto','public-sentence-enable']){const el=document.getElementById(id);if(el?.checked){el.checked=false;el.dispatchEvent(new Event('change'));}}});
 const wanted=await input.getAttribute('accept');for(const f of fixtures)assert.ok(wanted.split(',').includes('.'+f.type),'actual selector missing '+f.type);
 stage='batch-upload';
 await input.setInputFiles(fixtures.map((f,i)=>({name:names[i],mimeType:f.mime,buffer:f.buffer})));
 await p.waitForFunction(n=>document.querySelectorAll('#queue .doc-tab').length===n&&[...document.querySelectorAll('#queue .doc-tab')].every(x=>x.dataset.stage==='ready'&&x.dataset.processing==='ready')&&document.querySelector('#stop').disabled,fixtures.length,{timeout:90000});
 const reopened=[];
 for(const [i,f] of fixtures.entries()){
  which=f.type;stage='source-target-preview';await p.locator('.doc-tab').filter({hasText:names[i]}).click();await compare.click();await panel.waitFor({state:'visible'});
  const q=JSON.parse(await panel.getAttribute('data-receipt'));assert.ok(q.translatedVisible>0,'actual source-bound Chinese placement');
  if(profile!=='desktop'){await p.locator('#office-compare-source').click();await expect(before).toBeVisible();}const sourceText=await before.textContent();if(profile!=='desktop'){await p.locator('#office-compare-target').click();await expect(after).toBeVisible();}const targetText=await after.textContent();assert.match(sourceText,/Wafer/u);assert.match(targetText,/晶圓/u);
  if(['odt','odp'].includes(f.type)){assert.equal(await before.locator('img').count(),1);assert.equal(await after.locator('img').count(),1);}
  if(['ods','csv','tsv','xls'].includes(f.type)){assert.ok(await before.locator('table').count()>0);assert.ok(await after.locator('table').count()>0);}
  if(f.type==='md'||f.type==='html'){assert.ok(await after.locator('h1,h2,h3').count()>0);}
  if(f.type==='doc'){assert.equal(await before.locator('table td').count(),6);assert.equal(await after.locator('table td').count(),6);assert.match(sourceText,/Chamber/u);assert.match(targetText,/腔室/u);}
  if(f.type==='ppt'){assert.equal(await before.locator('.office-preview-slide').count(),2);assert.equal(await after.locator('.office-preview-slide-shape').count(),4);assert.match(sourceText,/Chamber/u);assert.match(targetText,/腔室/u);assert.ok(sourceText.includes(nativePpt.notes[0])&&sourceText.includes(nativePpt.notes[1])&&targetText.includes(nativePpt.notes[1]));assert.ok(await before.locator('.office-preview-slide-shape').first().locator('span').evaluate(n=>getComputedStyle(n).fontWeight==='700'));assert.ok(await after.locator('.office-preview-slide-shape').first().locator('span').evaluate(n=>getComputedStyle(n).fontWeight==='700'));assert.match(await after.locator('.office-preview-slide-section').first().locator('p').textContent(),/腔室/u);}
  stage='save-current-preview';const prior=await p.evaluate(()=>({...window.__nativeDocumentWork}));
  await expect(p.locator('#save')).toBeEnabled({timeout:15000});
  const [download]=await Promise.all([p.waitForEvent('download',{timeout:20000}),p.locator('#save').click()]);
  try{
   assert.equal(download.suggestedFilename().split('.').at(-1).toLowerCase(),f.type);const bytes=await readFile(await download.path());f.verify(bytes);
   reopened.push({name:'reopened-native.'+f.type,mimeType:f.mime,buffer:bytes});
   const now=await p.evaluate(()=>({...window.__nativeDocumentWork}));assert.deepEqual(now,prior,'Save must serialize this current preview; no second source read, ODF parse or model translation');
   assert.equal(await after.textContent(),targetText,'current preview data unchanged by Save');
  }finally{await download.delete();}
  await p.locator('#office-compare-close').click();
  console.log(JSON.stringify({profile,format:f.type,sourcePreview:true,targetPreview:true,sameFormatDownload:true,sourceRereads:0,sourceReparses:0,translationCallsAtSave:0}));
 }
 if(fixtures.some(f=>f.type==='doc')){
  which='doc-held';stage='held-native-doc-source';await input.setInputFiles([{name:'held-native.doc',mimeType:'application/msword',buffer:authoredDoc.held}]);
  await p.waitForFunction(()=>{const x=[...document.querySelectorAll('#queue .doc-tab')].find(x=>x.textContent.startsWith('held-native.doc'));return x&&(x.dataset.processing==='error'||['ready','held'].includes(x.dataset.stage)&&['ready','body-held','source-held'].includes(x.dataset.processing)&&document.querySelector('#stop').disabled);},undefined,{timeout:90000});
  const tab=p.locator('.doc-tab').filter({hasText:'held-native.doc'});assert.notEqual(await tab.getAttribute('data-processing'),'error');await tab.click();await expect(compare).toBeEnabled();await compare.click();await panel.waitFor({state:'visible'});
  if(profile!=='desktop'){await p.locator('#office-compare-target').click();await expect(after).toBeVisible();}
  const q=JSON.parse(await panel.getAttribute('data-receipt'));assert.equal(q.translatedVisible,1);assert.equal(q.translatedUnits,2);assert.equal(await before.locator('table td').count(),6);assert.equal(await after.locator('table td').count(),6);assert.match(await after.textContent(),/腔室/u);assert.match(await after.textContent(),/Wafer/u);assert.doesNotMatch(await after.textContent(),/晶圓/u);await expect(p.locator('#office-compare-status')).toContainText('部分原位或樣式尚未確認');await expect(p.locator('#save')).toBeDisabled();await p.locator('#office-compare-close').click();await expect(p.locator('#results pre[data-side=translation]').first()).toContainText('晶圓');
  console.log(JSON.stringify({profile,format:'doc-held',actualTableCells:6,sourceOwnerPreserved:true,mixedBoldTranslationHeld:true,sameFormatSaveHeld:true}));
 }
 if(fixtures.some(f=>f.type==='ppt')){
  which='ppt-held';stage='held-native-ppt-source';await input.setInputFiles([{name:'held-native.ppt',mimeType:'application/vnd.ms-powerpoint',buffer:authoredPpt.held.bytes}]);
  await p.waitForFunction(()=>{const x=[...document.querySelectorAll('#queue .doc-tab')].find(x=>x.textContent.startsWith('held-native.ppt'));return x&&(x.dataset.processing==='error'||['ready','held'].includes(x.dataset.stage)&&['ready','body-held','source-held'].includes(x.dataset.processing)&&document.querySelector('#stop').disabled);},undefined,{timeout:90000});
  const tab=p.locator('.doc-tab').filter({hasText:'held-native.ppt'});assert.notEqual(await tab.getAttribute('data-processing'),'error');await tab.click();await expect(compare).toBeEnabled();await compare.click();await panel.waitFor({state:'visible'});
  if(profile!=='desktop'){await p.locator('#office-compare-target').click();await expect(after).toBeVisible();}
  const q=JSON.parse(await panel.getAttribute('data-receipt'));assert.equal(q.translatedVisible,2);assert.ok(q.translatedUnits>=4);assert.equal(await before.locator('.office-preview-slide').count(),2);assert.equal(await after.locator('.office-preview-slide-shape').count(),4);assert.match(await after.locator('.office-preview-slide-shape').last().textContent(),/Wafer/u);
  const heldText=await after.textContent();assert.match(heldText,/樣式位置待核對/u);assert.match(heldText,/完整譯文/u);assert.match(heldText,/晶圓/u);assert.match(heldText,/腔室/u);assert.match(heldText,/Chamber/u);await expect(p.locator('#save')).toBeDisabled();await p.locator('#office-compare-close').click();
  console.log(JSON.stringify({profile,format:'ppt-held',actualSlides:2,sourceOwnerPreserved:true,styledAndNoteTranslationsHeld:true,sameFormatSaveHeld:true}));
 }
 stage='native-reopen-batch';which='all';
 await input.setInputFiles(reopened);
 await p.waitForFunction(n=>{const rows=[...document.querySelectorAll('#queue .doc-tab')].filter(x=>x.textContent.startsWith('reopened-native.'));return rows.some(x=>x.dataset.processing==='error')||rows.length===n&&rows.every(x=>x.dataset.stage==='ready'&&x.dataset.processing==='ready')&&document.querySelector('#stop').disabled;},reopened.length,{timeout:90000});
 const reopenStates=await p.evaluate(()=>[...document.querySelectorAll('#queue .doc-tab')].filter(x=>x.textContent.startsWith('reopened-native.')).map(x=>({stage:x.dataset.stage,processing:x.dataset.processing})));assert.equal(reopenStates.length,reopened.length);assert.ok(reopenStates.every(x=>x.stage==='ready'&&x.processing==='ready'),'native reopen reached non-ready terminal state '+JSON.stringify(reopenStates));
 for(const f of fixtures){which=f.type;stage='reopened-native-preview';await p.locator('.doc-tab').filter({hasText:'reopened-native.'+f.type}).click();await expect(compare).toBeEnabled();await compare.click();await panel.waitFor({state:'visible'});if(profile!=='desktop'){await p.locator('#office-compare-source').click();await expect(before).toBeVisible();}assert.match(await before.textContent(),/晶圓/u,'reopen genuine downloaded native source');await expect(p.locator('#save')).toBeEnabled({timeout:15000});await expect(p.locator('.doc-tab').filter({hasText:'reopened-native.'+f.type})).toContainText('原文可預覽／儲存');await p.locator('#office-compare-close').click();}
 assert.equal((await p.evaluate(()=>window.__nativeDocumentWork.translate)),0,'known approved source uses no model translation');
 assert.deepEqual(outward,[]);assert.deepEqual(errors,[]);console.log(JSON.stringify({profile,formats:fixtures.length,actualNativeReopen:fixtures.length,modelTranslation:0,outward:0,pageErrors:0}));
}catch(error){console.error(JSON.stringify({profile,format:which,stage,expected:'current native upload/preview/export/reopen and no repeated source work',actual:error.name,firstFailure:error.message,unexpectedExit}));throw error;}
finally{closing=true;await context?.close();await browser?.close();serve.closeAllConnections();await new Promise(r=>serve.close(r));}

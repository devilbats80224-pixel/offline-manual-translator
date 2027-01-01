import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {createReadStream} from 'node:fs';
import {readFile} from 'node:fs/promises';
import {once} from 'node:events';
import {createHash} from 'node:crypto';
import {createNativeXlsSource} from '../src/legacy-xls-native.mjs';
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
if(process.argv[3]==='xls-only'){const only=fixtures.filter(f=>f.type==='xls');assert.equal(only.length,1);fixtures.splice(0,fixtures.length,...only);}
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
 await context.addInitScript(()=>{
  Object.defineProperty(navigator,'onLine',{get:()=>false,configurable:true});
  const state=window.__nativeDocumentWork={translate:0,sourceReads:0,odfParses:0,xlsParses:0};
  const ab=Blob.prototype.arrayBuffer;Blob.prototype.arrayBuffer=function(...args){if(this instanceof File&&this.name.startsWith('synthetic-native.'))state.sourceReads++;return ab.apply(this,args);};
  const parse=DOMParser.prototype.parseFromString;DOMParser.prototype.parseFromString=function(s,type){if(type==='application/xml'&&typeof s==='string'&&s.includes('urn:oasis:names:tc:opendocument:xmlns:office:1.0'))state.odfParses++;if(type==='application/xml'&&typeof s==='string'&&s.includes('http://schemas.openxmlformats.org/spreadsheetml/2006/main'))state.xlsParses++;return parse.call(this,s,type);};
  // Model boot only is isolated, as in the existing exact TXT fixture.
  // A translation request is recorded and rejected; actual built-in Wafer
  // relationship must provide the target. No test-controlled target output.
  const post=Worker.prototype.postMessage;Worker.prototype.postMessage=function(m,...args){
   if(m?.type==='prepare'){queueMicrotask(()=>this.dispatchEvent(new MessageEvent('message',{data:{type:'result',id:m.id,value:true}})));return;}
   if(m?.type==='translate'){state.translate++;queueMicrotask(()=>this.dispatchEvent(new MessageEvent('message',{data:{type:'result',id:m.id,error:'Known source unexpectedly entered model inference'}})));return;}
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
 stage='native-reopen-batch';which='all';
 await input.setInputFiles(reopened);
 await p.waitForFunction(n=>{const rows=[...document.querySelectorAll('#queue .doc-tab')].filter(x=>x.textContent.startsWith('reopened-native.'));return rows.some(x=>x.dataset.processing==='error')||rows.length===n&&rows.every(x=>x.dataset.stage==='ready'&&x.dataset.processing==='ready')&&document.querySelector('#stop').disabled;},reopened.length,{timeout:90000});
 const reopenStates=await p.evaluate(()=>[...document.querySelectorAll('#queue .doc-tab')].filter(x=>x.textContent.startsWith('reopened-native.')).map(x=>({stage:x.dataset.stage,processing:x.dataset.processing})));assert.equal(reopenStates.length,reopened.length);assert.ok(reopenStates.every(x=>x.stage==='ready'&&x.processing==='ready'),'native reopen reached non-ready terminal state '+JSON.stringify(reopenStates));
 for(const f of fixtures){which=f.type;stage='reopened-native-preview';await p.locator('.doc-tab').filter({hasText:'reopened-native.'+f.type}).click();await expect(compare).toBeEnabled();await compare.click();await panel.waitFor({state:'visible'});if(profile!=='desktop'){await p.locator('#office-compare-source').click();await expect(before).toBeVisible();}assert.match(await before.textContent(),/晶圓/u,'reopen genuine downloaded native source');await expect(p.locator('#save')).toBeEnabled({timeout:15000});await expect(p.locator('.doc-tab').filter({hasText:'reopened-native.'+f.type})).toContainText('原文可預覽／儲存');await p.locator('#office-compare-close').click();}
 assert.equal((await p.evaluate(()=>window.__nativeDocumentWork.translate)),0,'known approved source uses no model translation');
 assert.deepEqual(outward,[]);assert.deepEqual(errors,[]);console.log(JSON.stringify({profile,formats:fixtures.length,actualNativeReopen:fixtures.length,modelTranslation:0,outward:0,pageErrors:0}));
}catch(error){console.error(JSON.stringify({profile,format:which,stage,expected:'current native upload/preview/export/reopen and no repeated source work',actual:error.name,firstFailure:error.message,unexpectedExit}));throw error;}
finally{closing=true;await context?.close();await browser?.close();serve.closeAllConnections();await new Promise(r=>serve.close(r));}

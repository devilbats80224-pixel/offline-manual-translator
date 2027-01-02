import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {unzipSync,strFromU8} from 'fflate';
import {convertLegacyOffice,openLegacyLayout,legacyOfficeOutputExtension} from '../src/legacy-office-layout.mjs';
import {documentFormatAccepted} from '../src/document-formats.mjs';
import pins from '../src/legacy-office-pins.json' with {type:'json'};
import fixtures from './fixtures/legacy-office/manifest.json' with {type:'json'};
const H=x=>createHash('sha256').update(x).digest('hex'),root=new URL('../',import.meta.url);
const wasmPath='assets/vendor/zrimo-legacy-office/index_bg.wasm',asset=async()=>new Uint8Array(await readFile(new URL(wasmPath,root)));
test('pinned small legacy WASM and glue have exact vendor identities, no WASM network import',async()=>{
 for(const [name,p] of Object.entries(pins.files)){const bytes=await readFile(new URL(name,root));assert.equal(bytes.length,p.bytes);assert.equal(H(bytes),p.sha256);}
 const imports=WebAssembly.Module.imports(await WebAssembly.compile(await asset()));assert.deepEqual(imports,[{module:'./index_bg.js',name:'__wbindgen_cast_0000000000000001',kind:'function'}]);
});
test('actual OLE Word/Excel normalize locally; PowerPoint converter defect is observed, not accepted',async()=>{
 let reads=0;const readEngine=async()=>{reads++;return asset();};const cases={doc:{ext:'docx',part:'word/document.xml',text:'Cell 1,1',check:x=>{assert.equal((x.match(/<w:tr>/gu)??[]).length,2);assert.equal((x.match(/<w:tc>/gu)??[]).length,6);assert.match(x,/This text is below the table/u);}},xls:{ext:'xlsx',part:'xl/worksheets/sheet1.xml',text:'replaceMe',check:(x,z)=>{assert.match(x,/<c r="A1" t="inlineStr" s="15">/u);assert.ok(z['xl/worksheets/sheet3.xml']);assert.ok(z['xl/styles.xml']);}},ppt:{ext:'pptx',part:'ppt/slides/slide1.xml',text:'This is a test title',check:(x,z)=>{assert.match(x,/<a:xfrm>/u);assert.ok(z['ppt/slides/slide7.xml']);assert.ok(z['ppt/presentation.xml']);}}};
 const originalFetch=globalThis.fetch;globalThis.fetch=()=>{throw Error('No transport for legacy input');};
 try{
  await assert.rejects(async()=>convertLegacyOffice(new Uint8Array([208,207,17,224,161,177,26,225]),'doc',{readEngine:async()=>new Uint8Array([1])}),/完整性/u);
  for(const fixture of fixtures){
   const b=new Uint8Array(await readFile(new URL('./fixtures/legacy-office/'+fixture.name,import.meta.url))),c=cases[fixture.format];assert.equal(H(b),fixture.sha256);assert.deepEqual([...b.slice(0,8)],[208,207,17,224,161,177,26,225]);
   const normalized=await convertLegacyOffice(b,fixture.format,{readEngine});assert.equal(normalized.outputExtension,c.ext);assert.equal(legacyOfficeOutputExtension(fixture.format),c.ext);assert.equal(H(b),fixture.sha256);
   const zip=unzipSync(normalized.bytes),xml=strFromU8(zip[c.part]);assert.ok(xml.includes(c.text));c.check(xml,zip);
   assert.ok(zip['[Content_Types].xml']);
   await assert.rejects(async()=>convertLegacyOffice(normalized.bytes,fixture.format,{readEngine}),/二進位/u,'renamed OOXML is not legacy');
   await assert.rejects(async()=>convertLegacyOffice(b,'exe',{readEngine}),/二進位/u);
  }assert.equal(reads,1,'on-demand verified converter shared by all three real formats');
 }finally{globalThis.fetch=originalFetch;}
});

test('legacy admission no longer rejects genuine extensions, but same-format download is explicitly held until true writer',async()=>{
 const app=await readFile(new URL('src/layout.mjs',root),'utf8'),start=app.indexOf('  const type=file.name.split',app.indexOf('export async function openLayout(')),end=app.indexOf('  if(!Number.isSafeInteger(file.size)',start);assert.ok(start>0&&end>start);
 const admission=new Function('file','legacyOfficeOutputExtension','documentFormatAccepted',app.slice(start,end)+'return type;');
 for(const ext of ['doc','xls','ppt'])assert.equal(admission({name:'legacy.'+ext},legacyOfficeOutputExtension,documentFormatAccepted),ext);
 assert.throws(()=>admission({name:'legacy.exe'},legacyOfficeOutputExtension,documentFormatAccepted));
 const file=new Uint8Array(await readFile(new URL('./fixtures/legacy-office/simple.xls',import.meta.url)));let serialized=0;
 // Actual verified conversion precedes the existing file-local OOXML
 // adapter interface. This stub asserts only the adapter routing and that a
 // missing real binary writer cannot accidentally serialize modern output;
 // the actual browser preview is tested separately on packaged product.
 const doc=await openLegacyLayout(file,'xls',{readEngine:asset,openModern(bytes,type){assert.equal(type,'xlsx');assert.ok(unzipSync(bytes)['xl/workbook.xml']);return {sections:[],notes:'native adapter',renderOfficeComparison(){},async export(){serialized++;return new Blob([bytes]);}};}});
 assert.equal(doc.outputExtension,'xls');assert.equal(doc.sameFormatExportAvailable,false);await assert.rejects(doc.export(),/同格式匯出引擎尚未驗證/u);assert.equal(serialized,0);
 const ppt=new Uint8Array(await readFile(new URL('./fixtures/legacy-office/basic.ppt',import.meta.url)));await assert.rejects(openLegacyLayout(ppt,'ppt',{readEngine:asset,openModern(){assert.fail('unverified normalized slide hierarchy must not become visible');}}),/投影片來源未核對/u);
});

test('native PDF build resolver refuses foreign legacy Office host imports and has exact stub fingerprint',async()=>{
 const {nativeWorkerHostGraphicFence}=await import('../scripts/native-worker-host-graphic-fence.mjs'),{fileURLToPath}=await import('node:url'),{runInNewContext}=await import('node:vm'),p=fileURLToPath(new URL('../src/',import.meta.url)),callbacks=[];
 nativeWorkerHostGraphicFence().setup({onResolve(opts,fn){callbacks.push({opts,fn});}});
 const rule=callbacks.find(x=>x.opts.filter.test('./legacy-office-layout.mjs'));assert.ok(rule);
 const resolved=rule.fn({path:'./legacy-office-layout.mjs',resolveDir:p,importer:p+'layout.mjs'});assert.equal(resolved.path,p+'native-worker-legacy-office-unavailable.mjs');
 assert.ok(rule.fn({path:'./legacy-office-layout.mjs',resolveDir:p,importer:p+'pdf-native-worker.mjs'}).errors.length);
 const stub=await import('../src/native-worker-legacy-office-unavailable.mjs');assert.equal(stub.legacyOfficeOutputExtension('doc'),null);await assert.rejects(stub.openLegacyLayout(),/PDF worker/u);
 const recipe=await readFile(new URL('../build.mjs',import.meta.url),'utf8'),lo=recipe.indexOf('const nativeWorkerFiles='),hi=recipe.indexOf('if(new Set(nativeWorkerFiles)',lo);assert.ok(runInNewContext(recipe.slice(lo,hi)+'\nnativeWorkerFiles;',{trainedPublic:false}).includes('src/native-worker-legacy-office-unavailable.mjs'));
});

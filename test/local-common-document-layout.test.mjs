import test from 'node:test';
import assert from 'node:assert/strict';
import {delimitedLayout} from '../src/local-delimited-layout.mjs';
import {rtfLayout} from '../src/local-rtf-layout.mjs';
import {markdownLayout,htmlLayout} from '../src/local-markup-layout.mjs';
import {documentOutputExtension,documentInputAccept} from '../src/document-formats.mjs';
const enc=s=>new TextEncoder().encode(s);
const all=d=>d.sections.flatMap(s=>s.units);
test('CSV and TSV preserve quoted fields, formula, line ending, source and editable native export',async()=>{
 for(const [format,sep] of [['csv',','],['tsv','\t']]){
  const original='"Wafer"'+sep+'Chamber'+sep+'=SUM(A1:A2)\r\n';
  const d=delimitedLayout(enc(original),format);assert.deepEqual(all(d).map(u=>u.text),['Wafer','Chamber']);
  all(d)[0].put('晶圓');all(d)[1].put('腔室');
  const blob=(await d.export()).blob,output=await blob.text();assert.equal(output,'"晶圓"'+sep+'腔室'+sep+'=SUM(A1:A2)\r\n');
  assert.equal((await delimitedLayout(new Uint8Array(await blob.arrayBuffer()),format).export()).blob.size,blob.size);
  all(d)[0].put('=NEW()');assert.equal(await (await d.export()).blob.text(),'"Wafer"'+sep+'腔室'+sep+'=SUM(A1:A2)\r\n');
 }
});
test('same-format native rich text, markup and link/code protections without repeated parsing',async()=>{
 for(const [type,open,source,want] of [
  ['rtf',rtfLayout,'{\\rtf1\\ansi \\b Wafer\\b0\\par}','{\\rtf1\\ansi \\b \\u26230?\\u22291?\\b0\\par}'],
  ['md',markdownLayout,'# Wafer\n**Chamber**\n`Work` https://example.com','# 晶圓\n**腔室**\n`Work` https://example.com'],
  ['html',htmlLayout,'<h2>Wafer</h2><b>Chamber</b>','<h2>晶圓</h2><b>腔室</b>']
 ]){
  const d=open(enc(source),type);for(const u of all(d))u.put(u.text.trim()==='Wafer'?'晶圓':'腔室');
  const blob=(await d.export()).blob;assert.equal(await blob.text(),want);
  const reopened=open(new Uint8Array(await blob.arrayBuffer()),type);assert.equal(await (await reopened.export()).blob.text(),want);
  assert.equal(await (await d.export()).blob.text(),want);
 }
 assert.equal(documentOutputExtension('md',{outputExtension:'md'}),'md');assert.throws(()=>documentOutputExtension('rtf',{outputExtension:'html'}));assert.throws(()=>documentOutputExtension('docx',{sameFormatExportAvailable:false}));assert.match(documentInputAccept,/\.odt/u);
});
test('HTML native downloadable content is genuinely inert and no remote script/image/event survives',async()=>{
 const d=htmlLayout(enc('<html><body><h2 onclick="alert(1)" style="font-weight:bold;background-image:url(https://example.invalid/x)">Wafer</h2><script>bad()</script><img src="https://example.invalid/x" alt="Example"></body></html>'),'html');
 all(d)[0].put('晶圓');const native=await (await d.export()).blob.text();
 assert.match(native,/<h2 style="font-weight:bold">晶圓<\/h2>/u);assert.match(native,/外部或未支援圖片/u);assert.doesNotMatch(native,/onclick|script|example\.invalid|bad\(\)/u);
});
test('RTF Unicode fallback width and Big5 encoded source are not silently corrupted',async()=>{
 const d=rtfLayout(enc('{\\rtf1\\ansi\\ansicpg950\\uc0 Wafer \\' + "'a4\\'40"+'}'));
 const u=all(d)[0];assert.match(u.text,/Wafer 一/u);u.put('晶圓 一');
 const raw=await (await d.export()).blob.text();assert.match(raw,/\\u26230\\u22291/u);assert.doesNotMatch(raw,/\?/u);
 assert.equal(await (await rtfLayout(enc(raw)).export()).blob.text(),raw);
});

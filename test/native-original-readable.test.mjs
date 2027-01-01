import test from 'node:test';
import assert from 'node:assert/strict';
import {plainTextLayout} from '../src/plain-text-layout.mjs';
import {delimitedLayout} from '../src/local-delimited-layout.mjs';
import {rtfLayout} from '../src/local-rtf-layout.mjs';
import {htmlLayout,markdownLayout} from '../src/local-markup-layout.mjs';
import {nativeOriginalReadable,originalNativeReading,originalNativeReadingCurrent} from '../src/native-original-readable.mjs';
const enc=s=>new TextEncoder().encode(s);
test('authentic native Chinese original is readable and serializable without a translation, not a scanned PDF',async()=>{
 for(const [type,read,source] of [['txt',plainTextLayout,'晶圓\r\n'],['csv',delimitedLayout,'晶圓,5\r\n'],['rtf',rtfLayout,'{\\rtf1\\ansi \\u26230?\\u22291?\\par}'],['md',markdownLayout,'# 晶圓\n'],['html',htmlLayout,'<h2>晶圓</h2>']]){
  const d=read(enc(source),type);assert.equal(nativeOriginalReadable(d),true,type);const rows=originalNativeReading(d);assert.ok(rows&&rows.length===d.sections.length);assert.equal(originalNativeReadingCurrent(d,rows),true);if(rows[0].result.length){rows[0].result[0]='改寫';assert.equal(originalNativeReadingCurrent(d,rows),false);rows[0].result[0]=rows[0].lines[0];}assert.ok(rows.every(r=>r.lines.every((s,i)=>r.result[i]===s)));assert.equal(await (await d.export()).blob.text(),source);
 }
 assert.equal(nativeOriginalReadable({hasEnglish:false,sections:[{label:'PDF',units:[]}],renderOfficeComparison(){},export(){}}),false,'public flags cannot forge source proof');
});
test('unknown/empty graphics, actual English, stale source and held formats never get original-only ready authority',()=>{
 const english=delimitedLayout(enc('Wafer,5'),'csv');assert.equal(nativeOriginalReadable(english),false);
 const empty=htmlLayout(enc('<img src="https://example.invalid/a.png">'),'html');assert.equal(nativeOriginalReadable(empty),false);const unknown=htmlLayout(enc('<p>晶圓</p><img src="https://example.invalid/a.png">'),'html');assert.equal(nativeOriginalReadable(unknown),false);
 const d=plainTextLayout(enc('晶圓'));d.sections[0].units[0].text='Wafer';assert.equal(nativeOriginalReadable(d),false);
 const held=rtfLayout(enc('{\\rtf1\\ansi \\u26230?\\u22291?}'));held.sameFormatExportAvailable=false;assert.equal(nativeOriginalReadable(held),false);
});
test('regression: actual local Chinese CSV has no image-only completion and never needed translation',()=>{
 const d=delimitedLayout(enc('晶圓,5\r\n'),'csv'),job={doc:d,sections:[],imageSections:[]};
 // Exact previous app predicate: finished(body) or hasEnglish=false with
 // finished image-only OCR. This genuine native source had neither path.
 const finished=j=>j.sections.length===j.doc.sections.length;
 const ocrReady=j=>Boolean(j.doc.scanIllustrations&&j.imageSections.length===j.doc.sections.length);
 assert.equal(Boolean(finished(job)||job.doc.hasEnglish===false&&ocrReady(job)),false,'prior lifecycle wrongly waits for nonexistent OCR');
 job.originalOnlySource=d;job.sections=originalNativeReading(d);
 assert.equal(originalNativeReadingCurrent(d,job.sections),true,'live parser-owned original-only source creates ready body without any translation call');
});

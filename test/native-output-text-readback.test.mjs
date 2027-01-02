import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {PDFDocument,StandardFonts} from 'pdf-lib';
import {getDocument,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {copyReviewedFixedBytes,equalReviewedFixedBytes,reviewedFixedByteLength} from '../src/native-reviewed-fixed-bytes.mjs';
const source=await readFile(new URL('../src/layout.mjs',import.meta.url),'utf8');
const code=source.match(/export async function readNativeOutputText[\s\S]*?\n}\nconst artworkLookupUnavailable/)?.[0]?.replace(/^export /u,'').split('\nconst artworkLookupUnavailable')[0];
assert.ok(code,'actual native output readback function');
const read=new Function('copyReviewedFixedBytes','equalReviewedFixedBytes','reviewedFixedByteLength',code+';return readNativeOutputText')(copyReviewedFixedBytes,equalReviewedFixedBytes,reviewedFixedByteLength);
const open=data=>getDocument({data,isEvalSupported:false,disableFontFace:true,verbosity:VerbosityLevel.ERRORS});
const doc=await PDFDocument.create(),font=await doc.embedFont(StandardFonts.Helvetica);
for(const text of ['A real native selectable row','Second actual page'])doc.addPage([612,792]).drawText(text,{x:30,y:600,font});
const bytes=await doc.save(),sections=[1,2].map(p=>({p,view:{viewBox:[0,0,612,792],rotation:0}}));
const args={bytes,sections,current:()=>true,open};
test('actual PDF.js text only reads requested pages with exact geometry and native text',async()=>{
 const r=await read(args);assert.equal(r.pageCount,2);assert.deepEqual(r.pages.map(p=>p.text),['A real native selectable row','Second actual page']);assert.deepEqual(r.pages.map(p=>p.items),[['A real native selectable row'],['Second actual page']]);assert.equal(Object.isFrozen(r.pages[0].items),true);
 const one=await read({...args,pages:[2]});assert.deepEqual(one.pages.map(p=>p.page),[2]);
 assert.equal(await read({...args,pages:[2,1]}),null);assert.equal(await read({...args,pages:[1,1]}),null);assert.equal(await read({...args,pages:[3]}),null);
 const changed=structuredClone(sections);changed[1].view.viewBox[2]--;assert.equal(await read({...args,sections:changed}),null);
 assert.equal(await read({...args,sections:sections.slice(0,1)}),null);
 const rotated=structuredClone(sections);rotated[0].view.rotation=90;assert.equal(await read({...args,sections:rotated}),null);
});
test('current, abort, mutation, cleanup faults cannot yield a native reading',async()=>{
 let opened=0;assert.equal(await read({...args,current:()=>false,open:()=>{opened++;return open(bytes.slice());}}),null);assert.equal(opened,0);
 const ac=new AbortController();ac.abort();assert.equal(await read({...args,signal:ac.signal}),null);
 const candidate=bytes.slice();let valid=true,destroyed=0;
 const wrapped=data=>{const task=open(data);return {promise:task.promise.then(d=>({numPages:d.numPages,getPage:async p=>{const page=await d.getPage(p);return {view:page.view,rotate:page.rotate,cleanup:()=>page.cleanup(),getTextContent:async o=>{const t=await page.getTextContent(o);candidate[3]^=1;return t;}};}})),destroy:async()=>{destroyed++;await task.destroy();}};};
 assert.equal(await read({...args,bytes:candidate,pages:[1],open:wrapped}),null);assert.equal(destroyed,1);
 const stale=data=>{const task=open(data);return {promise:task.promise.then(d=>{valid=false;return d;}),destroy:()=>task.destroy()};};
 assert.equal(await read({...args,current:()=>valid,open:stale}),null);
 const lostCleanup=data=>{const task=open(data);return {promise:task.promise,destroy:async()=>{await task.destroy();throw Error('cleanup held');}};};assert.equal(await read({...args,open:lostCleanup}),null);
});
test('actual native last page remains independently searchable beyond old 2048 document page gate without reading earlier page text',async()=>{
 const large=await PDFDocument.create(),f=await large.embedFont(StandardFonts.Helvetica),count=2049;
 for(let n=1;n<=count;n++){const p=large.addPage([612,792]);if(n===count)p.drawText('Exact final native page',{x:30,y:600,font:f});}
 const original=await large.save(),roster=Array.from({length:count},(_,i)=>({p:i+1,view:{viewBox:[0,0,612,792],rotation:0}}));let wanted=[];
 const reader=data=>{const task=open(data);return {promise:task.promise.then(d=>({numPages:d.numPages,getPage:n=>{wanted.push(n);return d.getPage(n);}})),destroy:()=>task.destroy()};};
 const result=await read({bytes:original,sections:roster,pages:[count],current:()=>true,open:reader});assert.ok(result);assert.deepEqual(wanted,[count]);assert.equal(result.pages[0].text,'Exact final native page');
});
test('current native output reader keeps every PDF.js text item across old length and item thresholds',async()=>{
 const many=Array.from({length:32001},(_,i)=>({str:'row '+i}));many.push({str:'a'.repeat(16001)});
 // Actual reader protocol fixture: the document is genuinely opened above;
 // substitute only the selectable text payload at the PDF.js receiver seam.
 // Existing tests separately verify physical source PDF and mutation guards.
 const reader=data=>{const task=open(data);return {promise:task.promise.then(d=>({numPages:d.numPages,getPage:async n=>{const page=await d.getPage(n);return {view:page.view,rotate:page.rotate,cleanup:()=>page.cleanup(),getTextContent:async()=>({items:many})};}})),destroy:()=>task.destroy()};};
 const result=await read({...args,pages:[1],open:reader});assert.ok(result);assert.deepEqual(result.pages[0].items,many.map(x=>x.str));
 many.at(-1).str=null;assert.equal(await read({...args,pages:[1],open:reader}),null);
});

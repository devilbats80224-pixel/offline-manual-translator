import test from 'node:test';
import assert from 'node:assert/strict';
import {PDFDocument,PDFName,StandardFonts} from 'pdf-lib';
import {openNativePageSource,reopenNativeProbeBytes} from '../src/pdf-native-reopen-bridge.mjs';
const N=PDFName.of,region=[10,65,120,100];
async function fixture(shared=false){
 const doc=await PDFDocument.create(),page=doc.addPage([200,140]),other=doc.addPage([200,140]);
 const font=await doc.embedFont(StandardFonts.Courier);
 const text='BT /Courier 12 Tf 1 0 0 1 20 80 Tm (KEEP) Tj ET';
 const ref=doc.context.register(doc.context.flateStream(text));
 page.node.setFontDictionary(N('Courier'),font.ref);page.node.addContentStream(ref);
 if(shared)other.node.addContentStream(ref);
 const source=await doc.save({useObjectStreams:false});
 return {source,text};
}
test('local reopen derives first witness from actual bytes and independently reopens an exact marker stream',async()=>{
 const {source,text}=await fixture(),witness=await openNativePageSource(source,1);
 assert.ok(witness); assert.equal(witness.rawText,text);
 const replacement=text.replace('(KEEP)',' 3 Tr 0 Tr (KEEP)');
 const check=await reopenNativeProbeBytes({source,pageNumber:1,sourceSha:witness.sourceSha,streamRef:witness.streamRef,
  decodedSha:witness.decodedSha,region,replacement});
 assert.ok(check); assert.notEqual(check.draftSha,witness.sourceSha);
 assert.equal((await openNativePageSource(check.bytes,1)).rawText,replacement);
 assert.equal((await openNativePageSource(source,1)).rawText,text);
});
test('wrong hash, copied page, tainted source and a shared PDF Contents ref fail closed',async()=>{
 const {source,text}=await fixture(),old=await openNativePageSource(source,1);
 const params={source,pageNumber:1,sourceSha:old.sourceSha,streamRef:old.streamRef,decodedSha:old.decodedSha,region,replacement:text.replace('(KEEP)',' 3 Tr 0 Tr (KEEP)')};
 assert.equal(await reopenNativeProbeBytes({...params,replacement:text.replace('KEEP','INJECT')}),null);
 assert.equal(await reopenNativeProbeBytes({...params,pageNumber:2}),null);
 assert.equal(await reopenNativeProbeBytes({...params,decodedSha:'0'.repeat(64)}),null);
 assert.equal(await reopenNativeProbeBytes({...params,streamRef:'9999 0 R'}),null);
 assert.equal(await reopenNativeProbeBytes({...params,source:new Uint8Array(32)}),null);
 const copy=await fixture(true);
 assert.equal(await openNativePageSource(copy.source,1),null);
});

test('separate PDF.js loads see one marker pair and identical native text, order and origin',async()=>{
 const {getDocument,OPS}=await import('pdfjs-dist/legacy/build/pdf.mjs');
 const {fileURLToPath}=await import('node:url');
 const {source,text}=await fixture(),w=await openNativePageSource(source,1);
 const probe=await reopenNativeProbeBytes({...w,source,region,replacement:text.replace('(KEEP)',' 3 Tr 0 Tr (KEEP)')});
 async function observe(bytes){
  const task=getDocument({data:bytes.slice(),standardFontDataUrl:fileURLToPath(new URL('../node_modules/pdfjs-dist/standard_fonts/',import.meta.url))});
  try{
   const doc=await task.promise,page=await doc.getPage(1),ops=await page.getOperatorList();
   return {pages:doc.numPages,view:page.view,rotate:page.rotate,
    markers:ops.fnArray.flatMap((op,i)=>op===OPS.setTextRenderingMode?ops.argsArray[i]:[]),
    text:(await page.getTextContent()).items.map(({str,transform,width,height})=>({str,transform,width,height}))};
  }finally{await task.destroy();}
 }
 const o=await observe(source),d=await observe(probe.bytes);
 assert.equal(o.text[0].str,'KEEP');
 assert.deepEqual(o.markers,[]);assert.deepEqual(d.markers,[3,0]);
 assert.deepEqual({...d,markers:[]},o);
});

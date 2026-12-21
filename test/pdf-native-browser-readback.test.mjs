import test from 'node:test';
import assert from 'node:assert/strict';
import {PDFDocument,StandardFonts,rgb} from 'pdf-lib';
import {rereadNativeOmission,rereadNativeFinal} from '../src/pdf-native-browser-readback.mjs';
import {fileURLToPath} from 'node:url';
const plan={pageCount:1,pageNumber:1,scope:[13,24,135,59],source:'OWNED LABEL',localized:'CHECKED TEXT'};
async function pdf(text,neighbor=80){
 const doc=await PDFDocument.create(),p=doc.addPage([190,115]),f=await doc.embedFont(StandardFonts.Courier);
 if(text)p.drawText(text,{x:17,y:35,size:12,font:f});
 p.drawText('NEIGHBOR',{x:17,y:neighbor,size:12,font:f});
 return doc.save({useObjectStreams:false});
}
test('independent native reads reject the first foreign shift and residual old text',async()=>{
 const {getDocument}=await import('pdfjs-dist/legacy/build/pdf.mjs');
 const sourcePdf=await pdf(plan.source),omitted=await pdf(''),final=await pdf(plan.localized),moved=await pdf('',79),residual=await pdf(plan.source);
 const open=data=>getDocument({data,standardFontDataUrl:fileURLToPath(new URL('../node_modules/pdfjs-dist/standard_fonts/',import.meta.url))});
 const check=(draftPdf,fn=rereadNativeOmission)=>fn({sourcePdf,draftPdf,plan,open});
 assert.deepEqual(await check(omitted),{oldOwnedTextAbsent:true,foreignGeometryExact:true});
 assert.equal(await check(moved),null);
 assert.equal(await check(residual),null);
 assert.equal(await check(omitted,rereadNativeFinal),null);
 assert.equal((await check(final,rereadNativeFinal))?.nativeText,plan.localized);
});
test('unsupported full plan terminates before touching the document or allocating a canvas',async()=>{
 const {produceLocalNativeReplacement}=await import('../src/pdf-native-local-provider.mjs');
 let opens=0;
 const input={source:new Uint8Array(9*1024*1024),plan,open(){opens++;throw Error('not permitted');}};
 assert.equal(await produceLocalNativeReplacement(input),null);
 assert.equal(opens,0);
});

test('the same native text on another page cannot hide changed sibling graphics',async()=>{
 const {getDocument}=await import('pdfjs-dist/legacy/build/pdf.mjs');
 const {createCanvas}=await import('@napi-rs/canvas');
 async function make(text,artX){
  const doc=await PDFDocument.load(await pdf(text));
  const sibling=doc.addPage([190,115]);
  sibling.drawRectangle({x:artX,y:34,width:19,height:16,color:rgb(.1,.4,.8)});
  return doc.save({useObjectStreams:false});
 }
 const open=data=>getDocument({data,standardFontDataUrl:fileURLToPath(new URL('../node_modules/pdfjs-dist/standard_fonts/',import.meta.url))});
 const options={sourcePdf:await make(plan.source,36),plan:{...plan,pageCount:2},open,createCanvas};
 const good=await rereadNativeFinal({...options,draftPdf:await make(plan.localized,36)});
 assert.equal(good?.otherPagesExact,true);
 assert.equal(await rereadNativeFinal({...options,draftPdf:await make(plan.localized,37)}),null);
});

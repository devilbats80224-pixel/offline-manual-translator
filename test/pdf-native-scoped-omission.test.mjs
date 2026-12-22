import test from 'node:test';
import assert from 'node:assert/strict';
import {PDFDocument,PDFName,StandardFonts} from 'pdf-lib';
import {getDocument,OPS} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {fileURLToPath} from 'node:url';
import {prepareSourceBoundTextOmission} from '../src/pdf-native-scoped-omission.mjs';
const N=PDFName.of;
const standardFontDataUrl=fileURLToPath(new URL('../node_modules/pdfjs-dist/standard_fonts/',import.meta.url));
const open=data=>getDocument({data,standardFontDataUrl,isEvalSupported:false,disableFontFace:true,useSystemFonts:false});
async function fixture(shared=false,cross=false){
 const doc=await PDFDocument.create(),p=doc.addPage([300,180]),s=doc.addPage([300,180]),f=await doc.embedFont(StandardFonts.Courier);
 p.node.setFontDictionary(N('Courier'),f.ref);s.node.setFontDictionary(N('Courier'),f.ref);
 const first='BT /Courier 12 Tf 1 0 0 1 20 115 Tm (UNCHANGED) Tj ET\nBT /Courier 12 Tf 1 0 0 1 20 80 Tm ';
 const second='(REPLACE THIS) Tj ( KEEP) Tj ET\n';
 const pieces=cross?[first+'(REPLACE THIS) ',second.slice('(REPLACE THIS) '.length)]:[first,second];
 const refs=pieces.map(v=>doc.context.register(doc.context.flateStream(v)));
 p.node.set(N('Contents'),doc.context.obj(refs));
 s.node.set(N('Contents'),shared?refs[1]:doc.context.register(doc.context.flateStream('BT /Courier 12 Tf 1 0 0 1 20 80 Tm (SIBLING) Tj ET')));
 return await doc.save({useObjectStreams:false});
}
test('an owned show on the second content stream can be removed without moving same-baseline or sibling text',async()=>{
 const source=await fixture();
 const result=await prepareSourceBoundTextOmission({source,open,OPS,pageNumber:1,scope:[19,76,106.5,94],original:'REPLACE THIS'});
 assert.ok(result);
 assert.equal(result.binding.operators,1);
 assert.equal(result.binding.changedStreams,1);
 const job=open(result.bytes);
 try{
  const doc=await job.promise;
  assert.equal(doc.numPages,2);
  const p=await (await doc.getPage(1)).getTextContent();
  assert.equal(p.items.some(x=>x.str.includes('REPLACE')),false);
  assert.ok(p.items.some(x=>x.str.trim()==='KEEP'&&x.transform[4]>106));
  assert.ok(p.items.some(x=>x.str==='UNCHANGED'));
  assert.equal((await (await doc.getPage(2)).getTextContent()).items[0].str,'SIBLING');
 }finally{await job.destroy();}
});
test('unrelated request, duplicate content owner, or scope over a neighbor is not an omission receipt',async()=>{
 for(const [source,original,scope] of [[await fixture(),'UNRELATED',[19,76,106.5,94]],[await fixture(true),'REPLACE THIS',[19,76,106.5,94]], [await fixture(),'REPLACE THIS',[19,76,146,94]]]){
  assert.equal(await prepareSourceBoundTextOmission({source,open,OPS,pageNumber:1,scope,original}),null);
 }
});

test('a single exact renderer-owned show can cross two source streams without touching adjacent bytes',async()=>{
 const source=await fixture(false,true);
 const proof=await prepareSourceBoundTextOmission({source,open,OPS,pageNumber:1,scope:[19,76,106.5,94],original:'REPLACE THIS'});
 assert.ok(Boolean(proof));
 assert.equal(proof.binding.operators,1);
 assert.equal(proof.binding.changedStreams,2);
});

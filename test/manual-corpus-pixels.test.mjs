import assert from 'node:assert/strict';
import test from 'node:test';
import {createCanvas} from '@napi-rs/canvas';
import {PDFDocument,rgb} from 'pdf-lib';
import {manualCropSha,openManualPdf,pngPageCanvas,renderReopenedPage} from '../scripts/manual-corpus-pixels.mjs';
const roi=[20,650,120,675];
async function pdf(wrong){
 const d=await PDFDocument.create();
 const pages=[d.addPage([612,792]),d.addPage([612,792])];
 pages[wrong?1:0].drawRectangle({x:30,y:654,width:60,height:12,color:rgb(0,0,0)});
 return openManualPdf(await d.save());
}
test('independent exact row crop detects a same-length wrong export and a wrong-page capture',async()=>{
 const original=await pdf(false),good=await pdf(false),shift=await pdf(true);
 try{
  const source=await (await original.promise).getPage(1);
  const goodPdf=await good.promise,wrongPdf=await shift.promise;
  assert.equal(goodPdf.numPages,wrongPdf.numPages);
  const rendered=await renderReopenedPage(await goodPdf.getPage(1),source);
  const wrongExport=await renderReopenedPage(await wrongPdf.getPage(1),source);
  const wrongPage=await renderReopenedPage(await goodPdf.getPage(2),source);
  const direct=manualCropSha(rendered,source,roi);
  const goodPng=await pngPageCanvas(rendered.toBuffer('image/png'));
  const badPng=await pngPageCanvas(wrongPage.toBuffer('image/png'));
  assert.equal(manualCropSha(goodPng,source,roi),direct);
  assert.notEqual(manualCropSha(wrongExport,source,roi),direct);
  assert.notEqual(manualCropSha(badPng,source,roi),direct);
  const blankBorder=manualCropSha(goodPng,source,[20,350,120,375]);
  assert.notEqual(blankBorder,direct,'two rows can reuse the same full PNG but have different ROI evidence');
  assert.throws(()=>manualCropSha(createCanvas(612,396),source,roi),/aspect/u);
  assert.throws(()=>manualCropSha(rendered,source,[-2,650,120,675]),/roi/u);
 }finally{await Promise.all([original.destroy(),good.destroy(),shift.destroy()]);}
});

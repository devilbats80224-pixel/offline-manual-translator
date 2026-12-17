import test from 'node:test';
import assert from 'node:assert/strict';
import {PDFDocument} from 'pdf-lib';
import {reviewedPdfPageProof} from '../src/reviewed-pdf-page-proof.mjs';
import {reviewedFigurePlan} from '../src/reviewed-figure-scope.mjs';
import {getPdfDirectPreview,loadPageStepFigurePreview} from '../src/pdf-preview-scope.mjs';
test('page-step supplies the exact verified figure to the same canonical canvas renderer',async()=>{
 const imageAnchor=[10,20,50,60];
 const make=async altered=>{
  const pdf=await PDFDocument.create();const p=pdf.addPage([100,100]);if(altered)p.drawRectangle({x:30,y:40,width:4,height:2});
  return new File([await pdf.save()],'synthetic.pdf');
 };
 const source={id:'synthetic',key:'a'.repeat(64)},original=await make(false);
 const proof=await reviewedPdfPageProof(original), records=[{id:source.id,edition:source.key,proof,reviewedPhotoOnly:[],reviewedWordmarks:[{page:1,anchor:imageAnchor}]}];
 assert.equal(proof?.length,1);
 for(const [name,file,boxes,mode,expected] of [
  ['same proof',original,[imageAnchor],{},true],
  ['edited',await make(true),[imageAnchor],{},false],
  ['ambiguous',original,[imageAnchor,imageAnchor],{},false],
  ['custom terms',original,[imageAnchor],{standardDefaults:false},false],
  ['SOP export',original,[imageAnchor],{fullSopOffline:true},false]
 ]){
  const calls=[],sections=[{p:1}],job={sections,doc:{sections,publicManual:source,export:async (...args)=>{calls.push(args);return {direct:true};}}};
  await loadPageStepFigurePreview(job,{standardDefaults:true,fullSopOffline:false,...mode,reviewedFigures:()=>
    reviewedFigurePlan({source,records,prove:()=>reviewedPdfPageProof(file),rasterAt:()=>boxes})});
  const canvases=[{},{}];
  await getPdfDirectPreview(job,1,()=>canvases);
  assert.equal(calls[0][3],canvases,name);
  assert.deepEqual(calls[0][0]?.[0],expected?{imageAnchor,verifiedWordmark:true}:undefined,name);
 }
});

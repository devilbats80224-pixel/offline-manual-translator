import assert from 'node:assert/strict';
import test from 'node:test';
import {createHash} from 'node:crypto';
import {PDFDocument,StandardFonts} from 'pdf-lib';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {extractNativePdfPageText} from '../src/native-page-text.mjs';
import {bindNativeItemOwnershipDocument} from '../src/native-item-ownership.mjs';
import {renderClosedNativeLabelGroup,renderText,isMarianBudgetHold,parseGlossary} from '../src/core.mjs';
import {defaultTerms} from '../src/glossary.mjs';
import {readReceipt} from '../src/workspace.mjs';
const terms=()=>parseGlossary(defaultTerms('fab'));
async function source(labels,xs=[]){
 const pdf=await PDFDocument.create(),page=pdf.addPage([500,400]),font=await pdf.embedFont(StandardFonts.Helvetica);
 labels.forEach((text,i)=>page.drawText(text,{x:xs[i]??50,y:340-i*18,size:10,font}));
 const bytes=await pdf.save(),fileDigest=createHash('sha256').update(bytes).digest('hex');
 const task=getDocument({data:bytes,disableFontFace:true,useSystemFonts:false,verbosity:VerbosityLevel.ERRORS});
 try{
  const pg=await(await task.promise).getPage(1);
  const {section}=await extractNativePdfPageText({pg,raw:await pg.getTextContent(),view:pg.getViewport({scale:1}),p:1,OPS});
  const sections=[section],doc={sections,fileDigest,nativeSourceItemAt:bindNativeItemOwnershipDocument(sections,fileDigest)};
  const unit=section.units[0];
  return {doc,page:1,unit,terms:terms(),profile:'fab',context:{nativeDocumentRef:doc,nativeSectionRef:section,nativePageUnits:section.units,documentDigest:fileDigest,nativePageLines:section.units.map(u=>u.text)},current:()=>true,blocked:()=>false};
 }finally{await task.destroy();}
}
const known=['Through-Glass Via','Flexible Copper Clad Laminate'];
test('actual hosted synthetic native extraction groups two complete known labels; no engine or paint authority',async()=>{
 const args=await source(known),{unit}=args;assert.equal(unit.text,known.join(' '));assert.equal(unit.boxes.length,2);
 let calls=0;const old=await renderText(unit.text,args.terms,()=>{calls++;throw Object.assign(Error('typed limit'),{code:'MARIAN_OUTPUT_TOKEN_LIMIT'});},args.context);
 assert.equal(calls,1);assert.ok(isMarianBudgetHold(old));
 const found=await renderClosedNativeLabelGroup(args);
 assert.equal(found?.draft.text,'玻璃穿孔（Through-Glass Via）\n軟性銅箔基板（Flexible Copper Clad Laminate）');
 assert.equal(found.draft.sourceOnlyCandidate,true);assert.equal(found.draft.verifiedProcedure,false);assert.equal(unit.tr,null);
 assert.ok(found.current());unit.boxes[0].x+=1;assert.equal(found.current(),false);unit.boxes[0].x-=1;assert.equal(found.current(),false);
});
test('unseen independent label arrangement and fail-closed mixed/number/condition/foreign/override',async()=>{
 const args=await source([...known].reverse());assert.ok(await renderClosedNativeLabelGroup(args));
 for(const labels of [[known[0],'Unknown Fabrication Operation'],[known[0],'Flexible Copper Clad Laminate 5'],[known[0],'Before Flexible Copper Clad Laminate'],[known[0],known[0]]])assert.equal(await renderClosedNativeLabelGroup(await source(labels)),null);
 assert.equal(await renderClosedNativeLabelGroup(await source(known,[50,54])),null);
 assert.equal(await renderClosedNativeLabelGroup({...args,blocked:x=>x===known[0]}),null);
 assert.equal(await renderClosedNativeLabelGroup({...args,context:{...args.context,documentDigest:'0'.repeat(64)}}),null);
 args.terms.set(known[0].toLowerCase(),'不同含義');assert.equal(await renderClosedNativeLabelGroup(args),null);
});
test('typed budget hold affects only actual row; unrelated faults propagate; next known rows still complete',async()=>{
 for(const code of ['MARIAN_INPUT_TOKEN_LIMIT','MARIAN_OUTPUT_TOKEN_LIMIT']){
  const input='The fictional device reports an unusual telemetry characteristic during the operation.';
  let calls=0;const result=[];
  for(const src of [known[0],input,known[1]])result.push(await renderText(src,terms(),()=>{calls++;throw Object.assign(Error('budget'),{code});}));
  assert.equal(calls,1);assert.equal(result[1].text,input);assert.ok(isMarianBudgetHold(result[1]));assert.equal(result[1].verifiedProcedure,false);
  assert.match(result[0].text,/玻璃穿孔/u);assert.match(result[2].text,/軟性銅箔基板/u);
  await assert.rejects(renderText(input,terms(),()=>{throw Error('unexpected transport');}),/unexpected transport/);
 }
});
test('reading-only history marker remains an index, not a placement receipt',()=>{
 const row={label:'1',lines:['synthetic label'],result:['標籤'],nativeLabelReadings:[0]};
 assert.deepEqual(readReceipt([row])[0].nativeLabelReadings,[0]);
 assert.throws(()=>readReceipt([{...row,nativeLabelReadings:[0,0]}]));
 assert.throws(()=>readReceipt([{...row,nativeLabelReadings:[1]}]));
});

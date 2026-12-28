import assert from 'node:assert/strict';
import test from 'node:test';
import {createHash} from 'node:crypto';
import {PDFDocument,StandardFonts} from 'pdf-lib';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {extractNativePdfPageText} from '../src/native-page-text.mjs';
import {bindNativeItemOwnershipDocument} from '../src/native-item-ownership.mjs';
import {renderClosedNativeLabelGroup,revalidateClosedNativeStepBody,renderText,isMarianBudgetHold,parseGlossary} from '../src/core.mjs';
import {defaultTerms} from '../src/glossary.mjs';
import {readReceipt,makeWorkspace,readWorkspace} from '../src/workspace.mjs';
const terms=()=>parseGlossary(defaultTerms('fab'));
async function source(labels,xs=[],ys=[],bodyOrdinal=0){
 const pdf=await PDFDocument.create(),page=pdf.addPage([500,400]),font=await pdf.embedFont(StandardFonts.Helvetica);
 labels.forEach((text,i)=>page.drawText(text,{x:xs[i]??50,y:ys[i]??340-i*18,size:10,font}));
 return sourceBytes(await pdf.save(),bodyOrdinal);
}
async function sourceBytes(input,bodyOrdinal){
 const bytes=new Uint8Array(input),file=new File([bytes],'invented.pdf',{type:'application/pdf'}),fileDigest=createHash('sha256').update(bytes).digest('hex');
 const task=getDocument({data:bytes,disableFontFace:true,useSystemFonts:false,verbosity:VerbosityLevel.ERRORS});
 try{
  const pg=await(await task.promise).getPage(1);
  const {section}=await extractNativePdfPageText({pg,raw:await pg.getTextContent(),view:pg.getViewport({scale:1}),p:1,OPS});
  const sections=[section],doc={sections,fileDigest,nativeSourceItemAt:bindNativeItemOwnershipDocument(sections,fileDigest)};
  const unit=section.units[bodyOrdinal];
  return {file,doc,page:1,unit,terms:terms(),profile:'fab',context:{nativeDocumentRef:doc,nativeSectionRef:section,nativePageUnits:section.units,documentDigest:fileDigest,nativePageLines:section.units.map(u=>u.text)},current:()=>true,blocked:()=>false};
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

test('exact same-baseline native Step label carries closed complete action into ordinary primary body without changing either owner',async()=>{
 const printed=['Step 73:','Using the same technique, wipe the inside of the VAT valve with','the HT4754 UltraSOLV Sponge'];
 const args=await source(printed,[48,105,105],[340,340,328],1);
 const {unit}=args,label=args.doc.sections[0].units[0],before=unit.boxes.slice();
 assert.equal(label.text,printed[0]);assert.equal(unit.text,printed.slice(1).join(' '));assert.equal(unit.boxes.length,2);
 const found=await renderClosedNativeLabelGroup(args);
 assert.ok(found?.current());assert.equal(found.draft.nativeClosedStepBody,true);
 assert.equal(found.draft.text,'沿用相同手法，使用 HT4754 UltraSOLV Sponge 無塵清潔海綿擦拭 VAT 閥內部。');
 assert.equal(found.draft.verifiedProcedure,false);assert.equal(found.draft.pageBoundRecovery,true);assert.equal(found.draft.sourceOnlyCandidate,true);
 assert.equal(unit.tr,null);assert.equal(label.tr,null);
 assert.equal(found.draft.caution,false);unit.put(found.draft.text);assert.equal(unit.tr,found.draft.text);assert.deepEqual(unit.boxes,before);assert.equal(label.tr,null);
 assert.equal(await renderClosedNativeLabelGroup({...args,blocked:x=>x===label.text}),null);
 assert.equal(await renderClosedNativeLabelGroup({...args,blocked:x=>x===label.text+' '+unit.text}),null);
 assert.equal(await renderClosedNativeLabelGroup({...args,profile:'general'}),null);
 assert.equal(await renderClosedNativeLabelGroup({...args,context:{...args.context,documentDigest:'0'.repeat(64)}}),null);
 const saved=args.terms.get('vat valve');args.terms.set('vat valve','相異的閥');assert.equal(found.current(),false);
 if(saved===undefined)args.terms.delete('vat valve');else args.terms.set('vat valve',saved);
 assert.equal(found.current(),false);
 const foreign=await source(printed,[48,105,105],[354,340,328],1);assert.equal(await renderClosedNativeLabelGroup(foreign),null);
});

test('native Step receipt reopens only with fresh exact two-owner source and complete target, never an index-only grant',async()=>{
 const printed=['Step 73:','Using the same technique, wipe the inside of the VAT valve with','the HT4754 UltraSOLV Sponge'];
 const args=await source(printed,[48,105,105],[340,340,328],1),{unit}=args;
 const found=await renderClosedNativeLabelGroup(args);assert.ok(found?.current());
 const row={label:'1',lines:[printed[0],unit.text],result:['步驟 73：',found.draft.text],nativeStepReadings:[1]};
 const saved=await makeWorkspace([{file:args.file,sections:[row]}],'','fab'),opened=await readWorkspace(saved);
 const snapshot=opened.jobs[0].sections[0],reopened=await sourceBytes(await opened.jobs[0].file.arrayBuffer(),1);
 assert.equal(reopened.doc.fileDigest,args.doc.fileDigest);assert.notEqual(reopened.doc,args.doc);
 const restored=await revalidateClosedNativeStepBody(reopened,snapshot.result[1]);assert.ok(restored?.current());
 reopened.unit.put(restored.draft.text);assert.equal(reopened.unit.tr,row.result[1]);assert.equal(reopened.doc.sections[0].units[0].tr,null);
 const left=reopened.doc.sections[0].units[0];left.text='Step 74:';assert.equal(restored.current(),false);assert.equal(await revalidateClosedNativeStepBody(reopened,snapshot.result[1]),null);
 left.text=printed[0];assert.equal(restored.current(),false);
 assert.deepEqual(snapshot.nativeStepReadings,[1]);assert.equal(unit.tr,null);
 const fresh=await revalidateClosedNativeStepBody(args,snapshot.result[1]);assert.ok(fresh?.current());assert.equal(fresh.draft.text,snapshot.result[1]);assert.equal(fresh.draft.verifiedProcedure,false);
 assert.equal(await revalidateClosedNativeStepBody(args,'不相干的譯文'),null);
 assert.equal(await revalidateClosedNativeStepBody({...args,blocked:x=>x===printed[0]},snapshot.result[1]),null);
 args.terms.set('vat valve','不相干的術語');assert.equal(fresh.current(),false);
 assert.equal(await revalidateClosedNativeStepBody(args,snapshot.result[1]),null);
 for(const bad of [[0],[2],[1,1],['1'],Array(1)])assert.throws(()=>readReceipt([{...snapshot,nativeStepReadings:bad}]));
 assert.throws(()=>readReceipt([{...snapshot,nativeLabelReadings:[1]}]));
 const label=await source(known);const other=await renderClosedNativeLabelGroup(label);
 assert.equal(await revalidateClosedNativeStepBody(label,other.draft.text),null);
});

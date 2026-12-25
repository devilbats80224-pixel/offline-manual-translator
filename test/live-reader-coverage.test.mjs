import test from 'node:test';import assert from 'node:assert/strict';
import {createLiveReaderLedger,liveCoverageLabel} from '../src/live-reader-coverage.mjs';
import {captureImageCoverageContext,recordImageCoverage} from '../src/upload-coverage.mjs';
const fixture=()=>{
 const units=['The panel is visible.','https://example.test','Wait 40 nm.'].map((text,i)=>({text,orig:text,tr:null,boxes:[{x:1,y:i*20,w:30,h:10}]}));
 const doc={fileDigest:'a'.repeat(64),sections:[{p:1,units}],renderComparison(){},scanIllustrations(){},graphicInventoryAt:()=>({rasterCount:2,needsQuickScan:true,vector:false,annotation:false})};
 const revision=['terms1'];return {doc,units,revision};
};
test('source inventory before target; live row commits distinguish draft, literal, missing, image and placement',()=>{
 const {doc,units,revision}=fixture(),l=createLiveReaderLedger(doc,revision,{maintenance:true});assert.ok(l);
 let a=l.snapshot();assert.equal(a.total,3);assert.equal(a.processed,0);assert.equal(a.counts['not-processed'],3);assert.equal(a.graphicPending,1);assert.equal(a.unscanned,1);assert.equal(a.sections[0].graphic.rasterCount,2);
 units[0].tr='面板可見。';assert.equal(l.row(0,0,units[0],units[0].tr,false),true);
 a=l.snapshot();assert.equal(a.processed,1);assert.equal(a.counts['draft-reading'],1);assert.equal(a.placementPending,1);assert.equal(a.sections[0].rows[0].placement,'native-draft-set');
 assert.equal(l.row(0,1,units[1],units[1].text,false),true);assert.equal(l.row(0,2,units[2],'等待 40 mm。',false),true);
 const section={lines:units.map(u=>u.text),result:[units[0].tr,units[1].text,'等待 40 mm。']};
 assert.equal(l.refreshPage(0,section,null,revision),true);
 a=l.snapshot({bodyFinished:true});assert.equal(a.processed,3);assert.equal(a.processState,'processed-incomplete');assert.equal(a.counts['protected-literal'],1);assert.equal(a.counts['target-reproof-pending'],1);assert.equal(a.semanticAccepted,false);assert.equal(a.visualAccepted,false);assert.match(liveCoverageLabel(a),/仍待核對/);
 assert.ok(!JSON.stringify(a).includes(units[0].text));assert.ok(!JSON.stringify(a).includes(units[0].tr));
});
test('source/revision drift and foreign unit fail closed; abort resets provisional rows, not completed source',()=>{
 const {doc,units,revision}=fixture(),l=createLiveReaderLedger(doc,revision,{maintenance:true});
 assert.equal(l.row(0,0,{...units[0]},'面板可見。',false),false);
 assert.equal(l.row(0,0,units[0],'面板可見。',false),true);
 assert.equal(l.sync([],[],revision,true),true);assert.equal(l.snapshot().processed,1);
 assert.equal(l.sync([],[],revision,false),true);assert.equal(l.snapshot().processed,0);
 units[0].boxes[0].x=2;assert.equal(l.snapshot(),null);assert.equal(l.sync([],[],revision),false);
 assert.equal(l.current(['changed']),false);
});
test('immutable source denominator survives malformed extra, missing, reordered and minus output',()=>{
 const {doc,units,revision}=fixture(),l=createLiveReaderLedger(doc,revision,{maintenance:true});
 const source=units.map(u=>u.text),target=['面板可見。',source[1],'等待 40 nm。'];
 const initial=l.snapshot();assert.equal(initial.total,3);
 for(const malformed of [
  {lines:[...source,'Foreign'],result:[...target,'外來']},
  {lines:source.slice(0,2),result:target.slice(0,2)},
  {lines:[source[1],source[0],source[2]],result:[target[1],target[0],target[2]]},
  {lines:source,result:target.slice(0,2)}
 ]){
  assert.equal(l.refreshPage(0,malformed,null,revision),true);
  const s=l.snapshot({bodyFinished:true});
  assert.equal(s.total,initial.total);assert.equal(s.sections[0].expectedRows,initial.total);assert.equal(s.processed,malformed.lines[0]===source[1]?1:0);
  assert.equal(s.processState,'processed-incomplete');assert.equal(s.foreignOutputRows,malformed.lines.length>3?1:0);
  assert.ok(s.foreignOutputRows+s.mismatchedSourceRows>0);
  assert.deepEqual(s.sections[0].rows.map(r=>r.ordinal),initial.sections[0].rows.map(r=>r.ordinal));
 }
 assert.equal(l.refreshPage(0,{lines:source,result:target},null,revision),true);
 assert.equal(l.snapshot({bodyFinished:true}).processed,3);
});

test('current OCR receipt binds actual region census count and inventory, not inferred raster owners',()=>{
 const {doc,revision}=fixture();
 let inventory={rasterCount:2,needsQuickScan:true,vector:false,annotation:false,annotationCount:0,annotationUnknown:false,tiny:0,unboundRaster:false};
 doc.graphicInventoryAt=()=>inventory;
 const ledger=createLiveReaderLedger(doc,revision,{maintenance:true});
 const image={label:'PDF 第 1 頁 · 圖片辨識待校（1 段）',lines:['AFTER'],result:['之後'],unresolved:[false],imageReview:{images:1,labels:1,uncertain:0,untranslated:0,unplaced:1}};
 const observed=[{ordinal:0,source:'AFTER',target:'之後',ownerBound:false,placement:'unplaced'}];
 assert.equal(recordImageCoverage(doc,1,image,observed,{context:captureImageCoverageContext(doc,1,revision),revision,diagnostics:{empty:null,uncertainRows:0,sourceHeld:0,untranslated:0}}),true);
 const census={...inventory,quickDone:true,planned:1,completed:1,regions:[{index:0,planned:1,completed:1,observed:1,mapped:0,state:'observed-unmapped'}]};
 assert.equal(ledger.recordGraphicScan(0,image,{...census,regions:[]},revision),false);
 assert.equal(ledger.recordGraphicScan(0,image,{...census,vector:true},revision),false);
 assert.equal(ledger.recordGraphicScan(0,{...image},census,revision),false);
 assert.equal(ledger.recordGraphicScan(0,image,census,revision),true);
 assert.equal(ledger.refreshPage(0,null,image,revision),true);
 let p=ledger.snapshot().sections[0];assert.equal(p.graphic.rasterCount,2);assert.equal(p.graphic.regionCount,1);assert.equal(p.graphic.rasterOwnerScope,'not-proved');assert.equal(p.graphic.expectedRasterOwnersMissing,null);
 assert.equal(p.regions[0].state,'observed-unmapped');
 inventory={...inventory,unboundRaster:true};assert.equal(ledger.refreshPage(0,null,image,revision),true);p=ledger.snapshot().sections[0];assert.equal(p.regions,null);assert.equal(p.graphic.rasterOwnerScope,'unbound-raster');assert.equal(p.graphic.expectedRasterOwnersMissing,null);
 const zero={...image,imageReview:{...image.imageReview,images:0}};
 assert.equal(recordImageCoverage(doc,1,zero,observed,{context:captureImageCoverageContext(doc,1,revision),revision,diagnostics:{empty:null,uncertainRows:0,sourceHeld:0,untranslated:0}}),true);
 assert.equal(ledger.recordGraphicScan(0,zero,{...census,...inventory,planned:0,completed:0,regions:[]},revision),true);
 assert.equal(ledger.refreshPage(0,null,zero,revision),true);p=ledger.snapshot().sections[0];
 assert.equal(p.graphic.rasterCount,2);assert.equal(p.graphic.regionCount,0);assert.equal(p.graphic.expectedRasterOwnersMissing,true);
});

test('missing or malformed live target does not count as processed; empty is explicit pending',()=>{
 const {doc,units,revision}=fixture(),l=createLiveReaderLedger(doc,revision,{maintenance:true});
 for(const target of [undefined,null,3,{},[]])assert.equal(l.row(0,0,units[0],target,false),false);
 for(const unresolved of [undefined,null,0,'false'])assert.equal(l.row(0,0,units[0],'面板可見。',unresolved),false);
 assert.equal(l.snapshot().processed,0);
 assert.equal(l.row(0,0,units[0],'   ',false),true);
 let q=l.snapshot();assert.equal(q.processed,0);assert.equal(q.sections[0].rows[0].state,'missing-target');
 assert.equal(l.refreshPage(0,{lines:units.map(x=>x.text),result:['',units[1].text,'等待 40 nm。']},null,revision),true);
 q=l.snapshot({bodyFinished:true});assert.equal(q.total,3);assert.equal(q.processed,2);assert.equal(q.processState,'processed-incomplete');assert.equal(q.sections[0].rows[0].state,'missing-target');
});

test('live graphic work reports completed context classification held separately from uncovered owner work, never acceptance',async()=>{
 const {graphicFragmentAreas}=await import('../src/ocr-coverage.mjs'),{sourceCoverageCensus}=await import('../src/source-graphic-inventory.mjs');
 const {doc,revision}=fixture(),inventory={rasterCount:6,needsQuickScan:true,vector:false,annotation:false,annotationCount:0,annotationUnknown:false,tiny:6,unboundRaster:false};
 doc.graphicInventoryAt=()=>inventory;
 const regions=Array.from({length:5},(_,i)=>({x:10+i*4,y:20,w:4,h:9,ownerFigure:[10+i*4,100,14+i*4,109]}));regions.push({x:120,y:100,w:3,h:3,ownerFigure:[120,10,123,13]});
 const context={regions,inventory,paintReceipts:regions.map((_,i)=>({operatorIndex:i,expected:1,bound:1,malformed:false})),uprightNamed:[],textRegions:[],width:200,height:200,rotation:0,reviewedGroups:[]};
 const plan=graphicFragmentAreas(context)[0];assert.equal(plan.members.length,5);
 const census=sourceCoverageCensus(inventory,{regions,groupContext:context,plans:[plan],completed:1,quickDone:true,labels:[]});
 const image={label:'PDF 第 1 頁 · 圖片辨識待校（1 段）',lines:['AFTER'],result:['之後'],unresolved:[false],imageReview:{images:6,labels:1,uncertain:0,untranslated:0,unplaced:1}};
 assert.equal(recordImageCoverage(doc,1,image,[{ordinal:0,source:'AFTER',target:'之後',ownerBound:false,placement:'unplaced'}],{context:captureImageCoverageContext(doc,1,revision),revision,diagnostics:{empty:null,uncertainRows:0,sourceHeld:0,untranslated:0}}),true);
 const ledger=createLiveReaderLedger(doc,revision);
 function check(receipt,held,uncovered,unknown){
  assert.equal(ledger.recordGraphicScan(0,image,receipt,revision),true);assert.equal(ledger.refreshPage(0,null,image,revision),true);
  const s=ledger.snapshot({bodyFinished:true});assert.equal(s.graphicPending,1);assert.equal(s.unscanned,0);
  assert.equal(s.graphicSourceWork.contextScannedClassificationHeld,held);assert.equal(s.graphicSourceWork.uncoveredSourceCropPending,uncovered);assert.equal(s.graphicSourceWork.receiptUnknownPages,unknown);
  assert.equal(s.semanticAccepted,false);assert.equal(s.visualAccepted,false);
  if(held)assert.match(liveCoverageLabel(s),/群組脈絡已掃、待判讀 5 區/);
 }
 check(census,5,1,0);
 doc.graphicInventoryAt=()=>({...inventory});assert.equal(ledger.refreshPage(0,null,image,revision),true);
 assert.equal(ledger.snapshot().graphicSourceWork.contextScannedClassificationHeld,0);
 assert.equal(ledger.snapshot().graphicSourceWork.receiptUnknownPages,1);
 doc.graphicInventoryAt=()=>inventory;assert.equal(ledger.refreshPage(0,null,image,revision),true);
 assert.equal(ledger.snapshot().graphicSourceWork.contextScannedClassificationHeld,0,'same-valued restored inventory does not resurrect');
 check({...census},0,0,1);
 check(census,5,1,0);
 regions[0].ownerFigure[0]++;
 assert.equal(ledger.snapshot().graphicSourceWork.contextScannedClassificationHeld,0,'same region drift without re-record');
 regions[0].ownerFigure[0]--;assert.equal(ledger.refreshPage(0,null,image,revision),true);
 assert.equal(ledger.snapshot().graphicSourceWork.contextScannedClassificationHeld,0,'restored geometry cannot resurrect retired work');
 check(census,5,1,0);context.width++;
 assert.equal(ledger.refreshPage(0,null,image,revision),true);assert.equal(ledger.snapshot().graphicSourceWork.contextScannedClassificationHeld,0);
 context.width--;assert.equal(ledger.refreshPage(0,null,image,revision),true);
 assert.equal(ledger.snapshot().graphicSourceWork.contextScannedClassificationHeld,0,'same-valued restored viewport cannot resurrect');
});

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

test('entire exact observed graphic text-layer rejection set is attributed to current native reading only, never placement',async()=>{
 const {imageTextCandidates,projectNativeOverlap}=await import('../src/ocr-coverage.mjs');
 const {graphicSourceBinding,sourceCoverageCensus}=await import('../src/source-graphic-inventory.mjs');
 const {recordNativeItemOwnership,nativeLineSourceProjection,bindNativeItemOwnershipDocument}=await import('../src/native-item-ownership.mjs');
 function make({variant='',trusted=true,tokenOnly=false}={}){
  // Invented complete warning heading and instruction; same geometry/role
  // as the independently observed complete safety panel, not a page patch.
  const texts=['NOTICE','Close the access panel before starting.'];
  const raw={items:texts.map((str,i)=>({str,dir:'ltr',transform:[10,0,0,10,20,80-i*20],width:i?160:38,height:10,hasEOL:true,fontName:'f'}))};
  const boxes=raw.items.map(x=>({...nativeLineSourceProjection([x]),noOverlay:false}));
  const units=boxes.map(x=>({...x,boxes:[x],tr:null}));
  const view={width:220,height:120,rotation:0,transform:[1,0,0,-1,0,120],viewBox:[0,0,220,120],convertToPdfPoint:(x,y)=>[x,120-y]};
  const sections=[{p:1,view,units}],edition='e'.repeat(64);
  if(trusted)recordNativeItemOwnership(raw,sections[0],new Map(boxes.map((b,i)=>[b,[i]])));
  const inventory={rasterCount:1,vector:false,annotation:false,annotationUnknown:false,annotationCount:0,tiny:0,unboundRaster:false,needsQuickScan:true};
  const doc={fileDigest:edition,sections,renderComparison(){},scanIllustrations(){},graphicInventoryAt:()=>inventory,nativeSourceItemAt:bindNativeItemOwnershipDocument(sections,edition)};
  const revision=['terms'],body={lines:texts.slice(),result:['注意','啟動前請關閉檢修面板。'],unresolved:[false,false]};
  const sourceRegion={x:10,y:20,w:190,h:65,ownerFigure:[10,35,200,100]};
  const regions=[sourceRegion],textRegions=boxes.map(b=>({x:b.x,y:120-b.y-b.h,w:b.w,h:b.h*1.23}));
  const ocr=texts.map((text,i)=>({text,confidence:95,bbox:{x0:20,y0:31+i*20,x1:20+raw.items[i].width,y1:40+i*20}}));
  if(variant==='duplicate')ocr.push({...ocr[0]});
  if(variant==='partial')ocr[1].text='Close the access panel';
  if(variant==='confidence')ocr[1].confidence=81;
  if(variant==='weak-competing')ocr.push({text:'Replace the cover',confidence:40,bbox:{x0:20,y0:70,x1:130,y1:80}});
  if(variant==='unverified-competing')ocr.push({text:'X Y',confidence:97,bbox:{x0:20,y0:70,x1:45,y1:80}});
  if(variant==='edge-competing')ocr.push({text:'Foreign observation',confidence:97,bbox:{x0:190,y0:70,x1:212,y1:80}});
  if(variant==='unknown-geometry')ocr.push({text:'Foreign observation',confidence:97,bbox:null});
  if(variant==='foreign')sourceRegion.ownerFigure=[10,35,30,100];
  if(variant==='unknown-owner')regions.push({...sourceRegion});
  if(variant==='missing-body')body.result[1]='';
  const source={edition:variant==='foreign-edition'?'b'.repeat(64):edition,section:sections[0],binding:graphicSourceBinding(sections[0],inventory),view,inventory,revision:variant==='revision-mismatch'?['old']:revision};
  const found=imageTextCandidates(ocr,{imageRegions:regions,textRegions,observeNativeOverlap:source});
  assert.equal(found.labels.length,0);assert.ok(found.rejected.textLayer>=2);
  const projected=variant==='foreign-token'?make({tokenOnly:true}):projectNativeOverlap(found,variant==='foreign-view'?{...view}:view);
  if(tokenOnly)return projected;
  const censusArgs={regions,plans:regions,completed:regions.length,quickDone:true,labels:found.labels,nativeOverlap:variant==='copied-token'?{...projected}:projected};
  if(variant==='reused-token')sourceCoverageCensus(inventory,censusArgs);
  if(variant==='region-drift')sourceRegion.ownerFigure[0]++;
  const census=sourceCoverageCensus(inventory,censusArgs);
  return {doc,revision,body,census,units,sourceRegion};
 }
 const {noConfirmedImageText}=await import('../src/image-review.mjs');
 function ledgerFor(f){
  const image={label:'image',lines:[noConfirmedImageText,'圖像或向量來源範圍尚未完整核對。'],result:['可能無英文，或辨識不清。請查看原圖。','仍待核對來源範圍；不能視為全部翻譯完成。'],imageReview:{images:f.census.regions.length,labels:0,uncertain:1,untranslated:0}};
  assert.equal(recordImageCoverage(f.doc,1,image,[],{context:captureImageCoverageContext(f.doc,1,f.revision),revision:f.revision,diagnostics:{empty:'unknown-image',uncertainRows:0,sourceHeld:1,untranslated:0}}),true);
  const ledger=createLiveReaderLedger(f.doc,f.revision);
  assert.equal(ledger.recordGraphicScan(0,image,f.census,f.revision),true);
  assert.equal(ledger.refreshPage(0,f.body,image,f.revision),true);return {ledger,image};
 }
 const f=make(),{ledger,image}=ledgerFor(f);
 let s=ledger.snapshot({bodyFinished:true});
 assert.equal(s.graphicSourceWork.nativeReadingAlreadyCoveredRegions,1);
 assert.equal(s.graphicSourceWork.nativeReadingAlreadyCoveredRows,2);
 assert.equal(s.sections[0].regions[0].nativeReadingCoverage.physicalReplacement,'held');
 assert.equal(s.sections[0].regions[0].state,'negative-unverified');
 assert.equal(s.graphicPending,1);assert.equal(s.semanticAccepted,false);assert.equal(s.visualAccepted,false);
 assert.equal(s.processState,'processed-incomplete');
 assert.match(liveCoverageLabel(s),/正文來源完全相符 2 段/);
 assert.ok(!JSON.stringify(s).includes(f.body.lines[1]));
 for(const variant of ['duplicate','partial','confidence','weak-competing','unverified-competing','edge-competing','unknown-geometry','foreign','unknown-owner','missing-body','foreign-edition','copied-token','foreign-token','foreign-view','revision-mismatch','reused-token','region-drift']){
  const q=ledgerFor(make({variant})).ledger.snapshot({bodyFinished:true});
  assert.equal(q.graphicSourceWork.nativeReadingAlreadyCoveredRows,0,variant);
 }
 assert.equal(ledgerFor(make({trusted:false})).ledger.snapshot().graphicSourceWork.nativeReadingAlreadyCoveredRows,0);
 assert.equal(ledgerFor(f).ledger.snapshot().graphicSourceWork.nativeReadingAlreadyCoveredRows,0,'current scan receipt cannot be rebound to another image');
 f.units[0].boxes[0].x++;
 assert.equal(ledger.snapshot(),null);
 f.units[0].boxes[0].x--;
 assert.equal(ledger.refreshPage(0,f.body,image,f.revision),true);
 assert.equal(ledger.snapshot().graphicSourceWork.nativeReadingAlreadyCoveredRows,0,'observed source drift stays retired');
});

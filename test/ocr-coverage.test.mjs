import test from 'node:test';
import assert from 'node:assert/strict';
import {imageTextCandidates} from '../src/ocr-coverage.mjs';
const row=(text,x0,y0,x1,y1,confidence=91)=>({text,bbox:{x0,y0,x1,y1},confidence});
test('OCR picks image labels without counting PDF text, outside regions or nonsense as translated',()=>{
 const result=imageTextCandidates([
  row('SHUTTER SENSOR',15,20,90,30),
  row('Safety Notes',20,51,90,64),
  row('Chamber ready',100,20,160,30),
  row('OVERRIDE',20,32,60,44,55),
  row('---',20,36,60,44),
  row('SHUTTER SENSOR',15,20,90,30)
 ],{imageRegions:[{x:10,y:10,w:80,h:60}],textRegions:[{x:20,y:50,w:70,h:16}]});
 assert.deepEqual(result.labels.map(x=>x.text),['SHUTTER SENSOR']);
 assert.equal(result.rejected.lowConfidence,1);
 assert.equal(result.rejected.textLayer,1);
});
test('image text candidate coordinates are numerically valid and duplicates on distinct photos survive',()=>{
 const result=imageTextCandidates([
  row('A1',10,10,23,20),row('A1',60,10,74,20),row('BAD',1,2,0,5), row('INVALID',NaN,2,60,5)
 ],{imageRegions:[{x:0,y:0,w:29,h:30},{x:50,y:0,w:29,h:30}],textRegions:[]});
 assert.equal(result.labels.length,2);
 assert.equal(result.rejected.invalid,2);
});

test('preserves readable reference marks but does not turn photo date stamps or random fragments into translated instructions',()=>{
 const result=imageTextCandidates([
  row('a 2007/05/26 16:19',2,2,100,10),
  row('E 7] —',2,12,65,20),
  row('1 N',2,22,45,30),
  row('A1',2,32,36,40),
  row('RF',2,42,28,50),
  row('DEGAS HEATER',2,52,90,60)
 ],{imageRegions:[{x:0,y:0,w:120,h:70}],textRegions:[]});
 assert.deepEqual(result.labels.map(x=>[x.text,x.kind]),[['A1','reference'],['RF','label'],['DEGAS HEATER','label']]);
 assert.equal(result.rejected.unverified,3);
});

test('plans zoomed image crops in page coordinates without duplicating overlapping ordinary source regions',()=>{
 const detected=[{rect:{x:18,y:20,w:28,h:15}}];
 const crops=planImageCrops([
  {x:0,y:10,w:80,h:90},
  {x:280,y:190,w:130,h:45},
  {x:280,y:190,w:130,h:45}, // repeated PDF image instruction
  {x:50,y:40,w:6,h:10}, // decoration
 ],detected,360,230);
 assert.equal(crops.length,1);
 assert.deepEqual([crops[0].x,crops[0].y,crops[0].w,crops[0].h],[276,186,84,44]);
 assert.ok(crops[0].zoom>1);
 assert.deepEqual(projectOcrRows([row('COIL',24,12,72,36)],crops[0])[0].bbox,{
   x0:276+24/crops[0].zoom,y0:186+12/crops[0].zoom,x1:276+72/crops[0].zoom,y1:186+36/crops[0].zoom
 });
});
import {planImageCrops,planSuspectCrops,projectOcrRows} from '../src/ocr-coverage.mjs';

test('a second faint label in an already recognized image gets a bounded retry crop',()=>{
 const settings={imageRegions:[{x:20,y:10,w:200,h:170}],textRegions:[{x:30,y:135,w:95,h:14}]};
 const s=imageTextCandidates([
  row('CHAMBER',32,30,103,45), row('EXHAUST VALVE',36,100,112,112,48),
  row('PDF HEADER',30,135,110,147,41), row('A DATE MARK',280,100,380,115,40),
 ],settings);
 assert.deepEqual(s.labels.map(x=>x.text),['CHAMBER']);
 const plans=planSuspectCrops(s.suspects,s.labels,320,220);
 assert.equal(plans.length,1);
 assert.deepEqual([plans[0].x,plans[0].y,plans[0].w,plans[0].h],[27,94,94,24]);
 assert.ok(plans[0].zoom>=2);
});

import {continuousGraphicStripAreas,groupedGraphicOcrObservations,heldGraphicStripSpan} from '../src/ocr-coverage.mjs';
function stripAreaFixture(length=57){
 const regions=Array.from({length},(_,i)=>({x:100,y:50+i*2,w:160,h:2,ownerFigure:[40,300-i*.8,104,300.8-i*.8]}));
 const paintReceipts=regions.map((r,i)=>({operatorIndex:100+i*5,expected:1,bound:1,malformed:false}));
 const uprightNamed=regions.map((r,i)=>({operatorIndex:paintReceipts[i].operatorIndex,anchor:r.ownerFigure.slice(),width:160,height:1}));
 return {regions,paintReceipts,uprightNamed,textRegions:[],width:500,height:500,rotation:0,inventory:{annotationUnknown:false,annotation:false,unboundRaster:false}};
}
test('continuous exact physical strips create one bounded reading-area crop, not 57 unowned labels or paint',()=>{
 const f=stripAreaFixture();
 const p=continuousGraphicStripAreas(f);assert.equal(p.length,1);
 assert.deepEqual(planImageCrops(f.regions,[],f.width,f.height,{groupedPlans:p,groupContext:f}),[],'actual current grouped source avoids redundant per-member OCR');assert.equal(p[0].members.length,57);
 assert.deepEqual(p[0].members.map(x=>x.operatorIndex),f.paintReceipts.map(x=>x.operatorIndex));
 const observed=groupedGraphicOcrObservations([row('CONTROL PANEL',110,60,190,76,96)],p[0],f);
 assert.equal(observed.length,1);assert.equal(observed[0].sourceGroupedObservation,true);assert.equal(observed[0].readingOnly,true);assert.ok(observed[0].graphicMemberIDs.length>=2);assert.equal(observed[0].box,undefined);assert.equal(observed[0].figure,undefined);
 assert.deepEqual(groupedGraphicOcrObservations([row('CONTROL PANEL',110,60,190,76,80)],p[0],f),[]);
 assert.deepEqual(groupedGraphicOcrObservations([row('FIG 1',110,60,190,76,96)],p[0],f),[]);
 const span=heldGraphicStripSpan({text:'CONTROL PANEL',kind:'label',confidence:96,rect:{x:110,y:60,w:80,h:16},box:[1,2,3,4],figure:[1,2,30,40]},p[0],f);assert.ok(span&&span.sourceGroupedObservation);assert.equal(span.box,undefined);assert.equal(span.figure,undefined);
 assert.deepEqual(groupedGraphicOcrObservations([row('CONTROL PANEL',110,60,190,76,96)],{...p[0]},f),[],'forged region plan has no source custody');
 f.textRegions.push({x:109,y:59,w:81,h:20});
 assert.deepEqual(groupedGraphicOcrObservations([row('CONTROL PANEL',110,60,190,76,96)],p[0],f),[],'native source changed');
});
test('strip grouping rejects source/foreign ownership and reuses exact reviewed bounded subset without OCR',()=>{
 for(const mutate of [
  f=>f.regions[20].x+=1,
  f=>f.paintReceipts[20].operatorIndex=f.paintReceipts[19].operatorIndex,
  f=>f.paintReceipts[20].bound=0,
  f=>f.uprightNamed[20].anchor[0]-=1,
  f=>f.rotation=90,
  f=>f.inventory.annotation=true,
  f=>f.inventory.unboundRaster=true,
  f=>f.textRegions.push({x:120,y:50,w:50,h:114}),
  f=>{f.regions.push({x:110,y:50,w:30,h:114,ownerFigure:[44,250,56,300]});f.paintReceipts.push({operatorIndex:1000,expected:1,bound:1,malformed:false});}
 ]){
  // A damaged physical member must not join the complete original group.
  const q=stripAreaFixture();mutate(q);
  const p=continuousGraphicStripAreas(q);assert.ok(!p.some(x=>x.members.length===57));
 }
 const f=stripAreaFixture(70),owners=f.uprightNamed.slice(3,60).map(x=>({operatorIndex:x.operatorIndex,anchor:x.anchor,dimensions:[x.width,x.height]}));
 const p=continuousGraphicStripAreas({...f,reviewedGroups:[{owners}]});
 assert.equal(p[0].reviewedGeometry,true);assert.equal(p[0].members.length,57);
 assert.deepEqual(groupedGraphicOcrObservations([row('CONTROL PANEL',110,60,190,76,96)],p[0],f),[],'already reviewed physical group is not re-OCR');
});

test('grouped OCR remains uncertain before translation, hint or paint admission in the actual upload route',async()=>{
 const {readFile}=await import('node:fs/promises');
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
 const a=app.indexOf('if(!__LITE__&&x.sourceGroupedObservation===true)'),b=app.indexOf('const learned=',a);
 assert.ok(a>=0&&b>a);
 const branch=app.slice(a,b);assert.match(branch,/ownerBound:false,placement:"reading-only",unresolved:true/);
 assert.match(branch,/publicImageOcrObservations\.push\(ordinal\)/);
 assert.match(branch,/sourceObservationUncertain\+\+/);assert.match(branch,/continue;/);
 assert.doesNotMatch(branch,/renderText|pendingTermHints|labelBoxes\.push|recordLearning/);
 const f=stripAreaFixture(),p=continuousGraphicStripAreas(f)[0];
 assert.deepEqual(groupedGraphicOcrObservations([row('a 2007/05/26 16:19',110,60,190,76,97),row('---',110,60,190,76,97),row('FIG 8',110,60,190,76,97)],p,f),[]);
});

test('held strip spans preserve literal/reference, existing measurement, invalid or low-confidence source roles',()=>{
 const f=stripAreaFixture(),p=continuousGraphicStripAreas(f)[0],label={text:'CONTROL PANEL',kind:'label',confidence:96,rect:{x:110,y:60,w:80,h:16}};
 assert.ok(heldGraphicStripSpan(label,p,f));
 for(const bad of [
  {...label,text:'FIG 1',kind:'reference'}, {...label,text:'FIG 1'},
  {...label,text:'CONTROL PANEL',readingOnly:true}, {...label,text:'',confidence:0},
  {...label,confidence:0},{...label,confidence:'96'},{...label,text:'---'}
 ])assert.equal(heldGraphicStripSpan(bad,p,f),null);
 let getters=0;const getter={...label};Object.defineProperty(getter,'readingOnly',{get(){getters++;return false;}});
 assert.equal(heldGraphicStripSpan(getter,p,f),null);assert.equal(getters,0);
});
test('actual strip source role fence binds physical receipts, named dimensions, annotation and member identities at consumption',()=>{
 const label={text:'CONTROL PANEL',kind:'label',confidence:96,rect:{x:110,y:60,w:80,h:16}},ocr=[row('CONTROL PANEL',110,60,190,76,96)];
 for(const mutate of [
  f=>f.paintReceipts[0].operatorIndex++,f=>f.uprightNamed[0].height=2,f=>f.inventory.annotation=true,
  f=>f.paintReceipts[0]={...f.paintReceipts[0]},f=>f.uprightNamed[0].anchor=f.uprightNamed[0].anchor.slice(),
  f=>f.regions=f.regions.slice(),f=>f.inventory={...f.inventory},f=>f.paintReceipts[0].bound='1'
 ]){
  const f=stripAreaFixture(),p=continuousGraphicStripAreas(f)[0];assert.ok(heldGraphicStripSpan(label,p,f));mutate(f);
  assert.equal(heldGraphicStripSpan(label,p,f),null);assert.deepEqual(groupedGraphicOcrObservations(ocr,p,f),[]);
 }
 const f=stripAreaFixture(),p=continuousGraphicStripAreas(f)[0];let getters=0;
 Object.defineProperty(f.paintReceipts[0],'operatorIndex',{get(){getters++;return 100;}});
 assert.equal(heldGraphicStripSpan(label,p,f),null);assert.deepEqual(groupedGraphicOcrObservations(ocr,p,f),[]);
 assert.deepEqual(continuousGraphicStripAreas(f),[]);assert.equal(getters,0);
});

test('a distinct partially read raster receives a bounded current crop, not a completeness exemption',()=>{
 const imageRegions=[{x:20,y:20,w:200,h:120},{x:250,y:20,w:100,h:60}];
 const settings={imageRegions,textRegions:[{x:30,y:100,w:90,h:18}]};
 const initial=[row('CHAMBER',40,30,100,44)];
 const first=imageTextCandidates(initial,settings);
 const plans=planImageCrops(imageRegions,first.labels,400,200);
 assert.equal(plans.length,2);
 assert.equal(plans[0].partialOwner,undefined);
 assert.equal(plans[1].partialOwner,true);
 assert.equal(plans[1].unscannedResidualBounds.length,3);
 assert.deepEqual([plans[1].x,plans[1].y,plans[1].w,plans[1].h],[20,51,200,89]);
 // Simulate two genuinely distinct local OCR rows and native overlapping
 // text; existing source/geometry classification, not crop count, admits.
 const result=imageTextCandidates([...initial,row('EXHAUST VALVE',45,70,150,84),row('PDF HEADER',30,100,120,118)],settings);
 assert.deepEqual(result.labels.map(x=>x.text),['CHAMBER','EXHAUST VALVE']);
 assert.equal(result.rejected.textLayer,1);
});

test('partial-owner recognition cannot overwrite an earlier label and remains scheduled past former crop slots',async()=>{
 const {distinctPartialOwnerRows}=await import('../src/ocr-coverage.mjs');
 const owner={x:20,y:20,w:200,h:120},labels=[{rect:{x:40,y:30,w:60,h:14}}];
 assert.deepEqual(distinctPartialOwnerRows([row('CONFLICT',39,30,100,44),row('NEW LABEL',50,80,110,95),row('FOREIGN',219,80,240,95)],labels,owner),
 {rows:[row('NEW LABEL',50,80,110,95)],held:2});
 assert.equal(planImageCrops([owner,{...owner}],labels,400,200).length,0);
 const others=Array.from({length:12},(_,i)=>({x:250+(i%4)*100,y:20+Math.floor(i/4)*100,w:60,h:60}));
 const full=planImageCrops([owner,...others],labels,800,400);
 assert.equal(full.length,13);assert.equal(full.filter(p=>p.partialOwner).length,1);
 assert.equal(planImageCrops([owner],[{rect:{x:25,y:25,w:190,h:110}}],400,200).length,0);
});

test('a partially observed owner never accepts mutually overlapping new crop rows',async()=>{
 const {distinctPartialOwnerRows}=await import('../src/ocr-coverage.mjs');
 const owner={x:20,y:20,w:200,h:120},labels=[{rect:{x:40,y:30,w:60,h:14}}];
 const ambiguous=[row('EXHAUST VALVE',40,65,115,78),row('INLET VALVE',45,66,100,79),row('INLET VALVE',45,66,100,79)];
 const distinct=[row('CHAMBER WALL',40,90,100,104),row('COIL',130,90,160,104)];
 assert.deepEqual(distinctPartialOwnerRows([...ambiguous,...distinct],labels,owner),{rows:distinct,held:3});
 assert.deepEqual(distinctPartialOwnerRows([...distinct,...ambiguous].reverse(),labels,owner),{rows:distinct.slice().reverse(),held:3});
});

test('partial-owner overlap analysis refuses an oversized unexamined crop',async()=>{
 const {distinctPartialOwnerRows}=await import('../src/ocr-coverage.mjs');
 const rows=Array.from({length:1501},()=>row('TEXT',40,65,115,78));
 assert.deepEqual(distinctPartialOwnerRows(rows,[],{x:20,y:20,w:200,h:120}),{rows:[],held:1501});
});

test('partial owner fresh source viewport preserves exact original crop projection and existing bounds',async()=>{
 const {partialOwnerSourceCropFrame}=await import('../src/ocr-coverage.mjs');
 const view={width:2200,height:2200,scale:2.2};
 const owner={x:154,y:462,w:462,h:308};
 const plan=planImageCrops([owner],[{rect:{x:174,y:480,w:150,h:30}}],2200,2200)[0];
 assert.equal(plan.partialOwner,true);
 const frame=partialOwnerSourceCropFrame(plan,view);
 assert.deepEqual(frame,{width:Math.ceil(plan.w*plan.zoom),height:Math.ceil(plan.h*plan.zoom),scale:2.2*plan.zoom,transform:[1,0,0,1,-plan.x*plan.zoom,-plan.y*plan.zoom]});
 const [x,y]=[200,500],cropPoint=[x*plan.zoom+frame.transform[4],y*plan.zoom+frame.transform[5]];
 assert.ok(Math.abs(cropPoint[0]/plan.zoom+plan.x-x)<1e-9);
 assert.ok(Math.abs(cropPoint[1]/plan.zoom+plan.y-y)<1e-9);
 for(const bad of [{...plan,partialOwner:false},{...plan,zoom:0},{...plan,x:-1},{...plan,w:2201},{...plan,ownerBounds:{...owner,x:0}},{...plan,x:NaN}])assert.equal(partialOwnerSourceCropFrame(bad,view),null);
 assert.ok(partialOwnerSourceCropFrame({...plan,zoom:4},view));
 assert.ok(partialOwnerSourceCropFrame(plan,{...view,scale:3}));
 assert.equal(partialOwnerSourceCropFrame(plan,{...view,scale:Infinity}),null);
});

test('one residual owner crop excludes known label and leaves other disjoint bands explicitly held',async()=>{
 const {distinctPartialOwnerRows,partialOwnerSourceCropFrame}=await import('../src/ocr-coverage.mjs');
 const {sourceCoverageCensus}=await import('../src/source-graphic-inventory.mjs');
 const owner={x:20,y:20,w:200,h:120},labels=[{rect:{x:40,y:30,w:60,h:14}}],plans=planImageCrops([owner],labels,400,200),p=plans[0];
 assert.deepEqual(p.residualBounds,{x:20,y:51,w:200,h:89});
 assert.deepEqual(p.excludedKnownBounds,{x:33,y:23,w:74,h:28});
 assert.deepEqual(p.unscannedResidualBounds,[{x:20,y:20,w:200,h:3},{x:20,y:23,w:13,h:28},{x:107,y:23,w:113,h:28}]);
 const newRow=row('EXHAUST VALVE',45,70,150,84),foreign=row('OTHER BAND',110,29,180,40);
 assert.deepEqual(distinctPartialOwnerRows([newRow,foreign],labels,owner,p.residualBounds),{rows:[newRow],held:1});
 const inventory={needsQuickScan:true},census=sourceCoverageCensus(inventory,{regions:[owner],plans,completed:1,quickDone:true,labels});
 assert.equal(census.regions[0].fullyCropped,false);
 assert.deepEqual(census.regions[0].partialResidual,{planned:true,completed:true,unscannedBands:3,ownerRemainderHeld:true});
 assert.equal(census.held,1);
 assert.equal(sourceCoverageCensus(inventory,{regions:[owner],plans,completed:0,quickDone:true,labels}).regions[0].partialResidual.completed,false);
 const view={scale:2,width:400,height:200};
 assert.equal(partialOwnerSourceCropFrame({...p,unscannedResidualBounds:[p.residualBounds]},view),null);
 assert.equal(partialOwnerSourceCropFrame({...p,excludedKnownBounds:p.residualBounds},view),null);
 assert.equal(partialOwnerSourceCropFrame({...p,unscannedResidualBounds:[]},view),null);
 const tall=planImageCrops([owner],[{rect:{x:40,y:30,w:60,h:32}}],400,200)[0];
 assert.deepEqual(tall.excludedKnownBounds,{x:24,y:20,w:92,h:58});
 assert.equal(tall.residualBounds.y,78);
 assert.equal(tall.unscannedResidualBounds.every(r=>r!==tall.residualBounds),true);
});

test('a single bounded independent original owner confirmation cannot lower the existing confidence or admit a conflicting row',async()=>{
 const {planHeldImageLabelConfirmation,takeConfirmedImageLabel}=await import('../src/ocr-coverage.mjs');
 const label={text:'WAFER',kind:'label',confidence:81,rect:{x:100,y:80,w:40,h:6.333333333333333}},labels=[label],imageRegions=[{x:50,y:50,w:150,h:100}],textRegions=[];
 const context={labels,imageRegions,textRegions,width:500,height:500,completedCrops:3,plannedCrops:3,suspectCrops:0,inventory:{vector:false,annotation:false,annotationCount:0,annotationUnknown:false,unboundRaster:false,rasterCount:1},protectedRegions:[]};
 const plan=planHeldImageLabelConfirmation(label,context);assert.ok(plan);assert.equal(plan.zoom,4);assert.equal(plan.mode,7);
 assert.ok(plan.w*plan.zoom<=1441&&plan.h*plan.zoom<=1441);
 const row={text:'WAFER',confidence:96,bbox:{x0:(100-plan.x)*4,y0:(80-plan.y)*4,x1:(140-plan.x)*4,y1:(86.33333333333333-plan.y)*4}};
 const accepted=takeConfirmedImageLabel(plan,[row],context,()=>true);assert.equal(accepted.row.confidence,96);assert.equal(accepted.row.text,'WAFER');
 assert.equal(takeConfirmedImageLabel(plan,[row],context,()=>true).state,'stale');
 for(const [rows,state] of [[[ {...row,confidence:81} ],'confidence-held'],[[ {...row,text:'FOCUS'} ],'source-conflict'],[[row,row],'source-conflict'],[[ {...row,bbox:{...row.bbox,x0:0,x1:4}} ],'geometry-held']]){
  const p=planHeldImageLabelConfirmation(label,context);assert.equal(takeConfirmedImageLabel(p,rows,context,()=>true).state,state);
 }
 assert.ok(planHeldImageLabelConfirmation(label,{...context,plannedCrops:12,completedCrops:12}));
 assert.equal(planHeldImageLabelConfirmation(label,{...context,plannedCrops:4}),null);
 assert.ok(planHeldImageLabelConfirmation(label,{...context,suspectCrops:4}));
 assert.equal(planHeldImageLabelConfirmation(label,{...context,textRegions:[{x:98,y:78,w:5,h:5}]}),null);
 assert.equal(planHeldImageLabelConfirmation(label,{...context,imageRegions:[...imageRegions,{x:90,y:70,w:12,h:12}],inventory:{...context.inventory,rasterCount:2}}),null);
 for(const edit of [{vector:true},{unboundRaster:true},{annotationUnknown:true},{annotationCount:1},{rasterCount:2}])
  assert.equal(planHeldImageLabelConfirmation(label,{...context,inventory:{...context.inventory,...edit}}),null);
 const annotated={...context,inventory:{...context.inventory,annotation:true,annotationCount:1},protectedRegions:[{x:100,y:70,w:5,h:5}]};
 assert.equal(planHeldImageLabelConfirmation(label,annotated),null);
 assert.equal(planHeldImageLabelConfirmation(label,{...annotated,protectedRegions:[{x:NaN,y:0,w:1,h:1}]}),null);
 assert.equal(planHeldImageLabelConfirmation(label,{...annotated,protectedRegions:new Array(1)}),null);
 const disjoint={...annotated,protectedRegions:[{x:190,y:120,w:5,h:5}]},disjointPlan=planHeldImageLabelConfirmation(label,disjoint);assert.ok(disjointPlan);
 disjoint.protectedRegions[0].x=100;assert.equal(takeConfirmedImageLabel(disjointPlan,[row],disjoint,()=>true).state,'stale');
 const stale=planHeldImageLabelConfirmation(label,context);label.rect.x++;assert.equal(takeConfirmedImageLabel(stale,[row],context,()=>true).state,'stale');label.rect.x--;
 const stopped=planHeldImageLabelConfirmation(label,context);assert.equal(takeConfirmedImageLabel(stopped,[row],context,()=>false).state,'stale');
});

test('confirmed source receipt stays nonserializable and irrevocably stale across asynchronous consumer boundaries',async()=>{
 const {stickyHeldConfirmationCurrent,bindHeldConfirmationRecord,takeHeldConfirmationRecord}=await import('../src/ocr-coverage.mjs');
 let live=true;const guard=stickyHeldConfirmationCurrent(()=>live);
 const record={labels:[{text:'WAFER',confidence:96}],labelConfirmation:{state:'confirmed'}};
 assert.equal(bindHeldConfirmationRecord(record,guard),true);
 assert.equal(takeHeldConfirmationRecord(JSON.parse(JSON.stringify(record)))(),false);
 const current=takeHeldConfirmationRecord(record);assert.equal(current(),true);
 await Promise.resolve();live=false;assert.equal(current(),false);
 await Promise.resolve();live=true;assert.equal(current(),false);
 assert.equal(takeHeldConfirmationRecord(record)(),false);
 assert.equal(bindHeldConfirmationRecord(record,()=>true),false);
 const stripped={labels:[{text:'FOCUS',confidence:96}],labelConfirmation:{state:'confirmed'}};
 assert.equal(bindHeldConfirmationRecord(stripped,()=>true),true);stripped.labelConfirmation.state='held';
 assert.equal(takeHeldConfirmationRecord(stripped)(),false);
 const changed={labels:[{text:'FOCUS'}],labelConfirmation:{state:'confirmed'}};
 assert.equal(bindHeldConfirmationRecord(changed,()=>true),true);
 const check=takeHeldConfirmationRecord(changed);changed.labels[0].text='WAFER';assert.equal(check(),false);
 changed.labels[0].text='FOCUS';assert.equal(check(),false);
});

test('exact graphic source fence detects same-reference native geometry drift after annotation read and cannot be re-certified on restoration',async()=>{
 const {graphicSourceBinding,currentGraphicInventory}=await import('../src/source-graphic-inventory.mjs');
 const {stickyHeldConfirmationCurrent,bindHeldConfirmationRecord,takeHeldConfirmationRecord}=await import('../src/ocr-coverage.mjs');
 const section={p:1,label:'fixture',view:{width:500,height:500,rotation:0,transform:[1,0,0,-1,0,500],viewBox:[0,0,500,500]},
  units:[{text:'SOURCE',orig:'SOURCE',boxes:[{x:5,y:10,w:20,h:8}]}]};
 const inventory={annotationCount:0,annotationUnknown:false,annotation:false,vector:false,unboundRaster:false,rasterCount:1};
 const binding=graphicSourceBinding(section,inventory);assert.ok(binding);
 const graph=()=>stickyHeldConfirmationCurrent(()=>currentGraphicInventory(binding,section)===inventory);
 const source=graph();assert.equal(source(),true);
 await Promise.resolve();section.units[0].boxes[0].x=6;assert.equal(source(),false);
 section.units[0].boxes[0].x=5;assert.equal(source(),false,'restored same reference cannot revive observed stale geometry');
 const next=graph();assert.equal(next(),true);
 const record={labels:[{text:'FOCUS',confidence:96}],labelConfirmation:{state:'confirmed'}};
 assert.equal(bindHeldConfirmationRecord(record,next),true);
 const consumer=takeHeldConfirmationRecord(record);assert.equal(consumer(),true);
 await Promise.resolve();section.units[0].boxes[0].w=21;assert.equal(consumer(),false);
 section.units[0].boxes[0].w=20;assert.equal(consumer(),false);
});

test('exact current uncovered owner queue completes every distinct remaining source without arbitrary total or elapsed caps',async()=>{
 const {prepareUncoveredImageContinuation,planImageCrops}=await import('../src/ocr-coverage.mjs');
 const make=(count=40)=>{
  const regions=Array.from({length:count},(_,i)=>({x:10+i%8*60,y:10+Math.floor(i/8)*60,w:30,h:24,ownerFigure:[10+i%8*60,100+Math.floor(i/8)*60,40+i%8*60,124+Math.floor(i/8)*60]}));
  const context={regions,width:540,height:400,rotation:0,inventory:{rasterCount:count,vector:false,annotation:false,annotationUnknown:false,annotationCount:0,unboundRaster:false,needsQuickScan:true},paintReceipts:regions.map((_,operatorIndex)=>({operatorIndex,bound:1,expected:1,malformed:false})),uprightNamed:[],textRegions:[],reviewedGroups:[]};
  const all=planImageCrops(regions,[],context.width,context.height);assert.equal(all.length,count);const initial=all.slice(0,12);return {context,initial};
 };
 function queue(f,current=()=>true,now=()=>0){return prepareUncoveredImageContinuation(f.context,{initialImagePlans:f.initial,completedPlans:f.initial,labels:[],current,now});}
 const f=make(),q=queue(f);assert.equal(f.initial.length,12);
 const completed=[];for(let next;(next=q.takeBatch([])).length;){assert.equal(next.length,1);for(const p of next){assert.equal(q.ready(p,[]),true);assert.equal(q.complete(p),true);completed.push(p);}}
 assert.equal(new Set(completed.map(p=>p.sourceOwnerIndex)).size,28);
 assert.deepEqual(q.status(),{candidates:28,scheduled:28,completed:28,remaining:0,reason:'complete'});
 const {sourceCoverageCensus,readGraphicSourceWork}=await import('../src/source-graphic-inventory.mjs');
 const census=sourceCoverageCensus(f.context.inventory,{regions:f.context.regions,plans:[...f.initial,...completed],completed:40,quickDone:true,labels:[],groupContext:f.context,ownerContinuation:q.status()});
 assert.deepEqual(census.ownerContinuation,q.status());assert.equal(census.held,1);
 const work=readGraphicSourceWork(census,f.context.inventory);assert.equal(work.filter(v=>v==='uncovered-source-crop-pending').length,0);assert.equal(work.filter(v=>v==='individual-crop-completed').length,40);
 census.ownerContinuation={...census.ownerContinuation,remaining:1};assert.equal(readGraphicSourceWork(census,f.context.inventory),null);
 assert.equal(queue(make(5)),null,'all source already covered does not trigger another pass');
 const stale=make(),a=queue(stale);const batch=a.takeBatch([]);stale.context.regions[15].ownerFigure[0]++;assert.equal(a.current(),false);stale.context.regions[15].ownerFigure[0]--;assert.equal(a.complete(batch[0]),false);assert.equal(a.status().reason,'stale');assert.deepEqual(a.takeBatch([]),[]);
 let active=true;const canceled=queue(make(),()=>active);const selected=canceled.takeBatch([]);active=false;assert.equal(canceled.complete(selected[0]),false);assert.equal(canceled.status().reason,'stale');
 let ms=0;const bounded=queue(make(),()=>true,()=>ms);const delayed=bounded.takeBatch([])[0];ms=30001;assert.equal(bounded.current(),true);assert.equal(bounded.complete(delayed),true);assert.equal(bounded.sourceCurrent(),true,'elapsed time alone cannot revoke exact current source');
 const vector=make();vector.context.inventory.vector=true;assert.equal(queue(vector),null);
 const padded=make(),r=padded.context.regions[39],label={rect:{x:r.x-3,y:r.y,w:2,h:2}};const paddingQueue=prepareUncoveredImageContinuation(padded.context,{initialImagePlans:padded.initial,completedPlans:padded.initial,labels:[label],current:()=>true,now:()=>0});assert.equal(paddingQueue.status().candidates,27);
 const mid=queue(make()),midBatch=mid.takeBatch([]);assert.equal(mid.ready(midBatch[0],[]),true);assert.equal(mid.complete(midBatch[0]),true);
 const next=mid.takeBatch([])[0];assert.equal(mid.ready(next,[{rect:{x:next.x,y:next.y,w:1,h:1}}]),false);assert.equal(mid.status().reason,'observed-owner-held');assert.equal(mid.sourceCurrent(),true);
 const failed=mid.takeBatch([])[0];assert.equal(mid.reject(failed),true);const afterFailure=mid.takeBatch([])[0];assert.ok(afterFailure);assert.notEqual(afterFailure.sourceOwnerIndex,failed.sourceOwnerIndex);assert.equal(mid.complete(afterFailure),true);assert.equal(mid.status().reason,'ocr-held');
 const buffered=make(),producer=new AbortController();let liveSource=true;
 const eof=prepareUncoveredImageContinuation(buffered.context,{initialImagePlans:buffered.initial,completedPlans:buffered.initial,labels:[],current:()=>!producer.signal.aborted,sourceCurrent:()=>liveSource,now:()=>0});
 const bufferedPlan=eof.takeBatch([])[0];assert.equal(eof.ready(bufferedPlan,[]),true);assert.equal(eof.complete(bufferedPlan),true);
 const {bindOwnerContinuationRecord,takeOwnerContinuationRecord,stickyHeldConfirmationCurrent}=await import('../src/ocr-coverage.mjs');
 const record={labels:[],sourceCoverage:{ownerContinuation:{completed:1}}};assert.equal(bindOwnerContinuationRecord(record,eof.sourceCurrent),true);
 const {prefetchImagePages}=await import('../src/image-prefetch.mjs');
 let eofReached;const ended=new Promise(resolve=>eofReached=resolve);
 const prefetched=prefetchImagePages(async emit=>{try{emit(1,record);}finally{producer.abort();eofReached();}});
 await ended;assert.equal(eof.current(),false,'normal producer closed');assert.equal(eof.sourceCurrent(),true,'buffered source custody is independent of producer EOF');
 assert.equal(prefetched.current(),true);const consumer=takeOwnerContinuationRecord(await prefetched.take(1));let jobCanceled=false,selection=1,revision=1;
 const live=stickyHeldConfirmationCurrent(()=>!jobCanceled&&prefetched.current()&&selection===1&&revision===1&&consumer());assert.equal(live(),true,'normal EOF buffered source may be consumed');
 prefetched.cancel();assert.equal(live(),false,'actual prefetch cancel revokes buffered source consumption');await prefetched.close();
 jobCanceled=false;assert.equal(live(),false,'real job cancellation sticky');
 liveSource=false;assert.equal(consumer(),false);
 const overlap=make();overlap.context.regions[39].x=overlap.context.regions[38].x;overlap.context.regions[39].y=overlap.context.regions[38].y;const isolated=queue(overlap);assert.equal(isolated.status().candidates,26);
});

test('actual reader resumes only after exact complete first pass, guards new OCR at dispatch and before result, and publishes held count',async()=>{
 const {readFile}=await import('node:fs/promises'),source=await readFile(new URL('../src/layout.mjs',import.meta.url),'utf8');
 const begin=source.indexOf('const initialImagePlans=partition?partitionPending.flatMap'),end=source.indexOf('let labelConfirmation=',begin);
 assert.ok(begin>=0&&end>begin);const loop=source.slice(begin,end);
 assert.match(loop,/partition\?partitionPending\.flatMap[\s\S]*?:planImageCrops\(imageRegions,first.labels/u);
 assert.match(loop,/completedCrops===crops.length&&stripContext&&continuationCurrent\(\)/u);
 assert.match(loop,/const labels=imageTextCandidates\(rows,settings\).labels;[\s\S]*?initialImagePlans,completedPlans,labels,current:continuationCurrent,sourceCurrent:continuationSourceCurrent/u);
 assert.match(loop,/const next=ownerContinuation\?\.takeBatch[\s\S]*?crops.push\(\.\.\.next\)/u);
 assert.match(loop,/observe\?\.\([\s\S]*?if\(plan.sourceOwnerContinuation&&!ownerContinuation.ready\(plan,imageTextCandidates\(rows,settings\).labels\)\)continue;\s*(?:\/\/[^\n]*\s*)?const ordinaryUnownedCrop=!plan.partialOwner&&!plan.maskedOwnerGap&&!plan.sourceOwnerContinuation&&!plan.readingOnly;\s*const ordinaryExactCrop=ordinaryUnownedCrop&&[\s\S]*?const recognized=await recognize\(crop,plan.mode,ordinaryExactCrop\);[\s\S]*?const projected=projectOcrRows\(recognized,plan\);\s*if\(plan.sourceOwnerContinuation\)\{[\s\S]*?currentOwnerContinuationRows\(projected,plan\)[\s\S]*?ownerContinuation.complete\(plan\)/u);
 assert.match(loop,/if\(!plan.sourceOwnerContinuation\)throw error;if\(!ownerContinuation.reject\(plan\)\)break;/u);
 assert.match(source,/ownerContinuation:ownerContinuation\?\.status\(\)/u);
 assert.match(source,/initialImagePlans.every\(p=>actualCompletedPlans.includes\(p\)\)\?await allFlatLabelAnnotationBoxes/u);
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
 assert.match(app,/const consume=async\(index,data,sourcePrefetch=null\)/u);
 assert.match(app,/!sourcePrefetch\|\|sourcePrefetch.current\?\.\(\)===true/u);
 assert.match(app,/await consume\(item.page,item.data,prefetch\);\s*next=j.imageSections.length\+1/u);
 assert.match(app,/await prefetch.close\(\);[\s\S]*?let end=Math.min\(page\+3,last\);[\s\S]*?if\(staged.has\(p\)\)\{end=p-1;break;\}[\s\S]*?await scanImageRange\(j,page,end,consume,stopped,ocr\)/u);

});

test('additional owner crop output may not escape its exact frame; one-use source witness remains sticky after producer and consumer awaits',async()=>{
 const {currentOwnerContinuationRows,bindOwnerContinuationRecord,takeOwnerContinuationRecord,stickyHeldConfirmationCurrent}=await import('../src/ocr-coverage.mjs');
 const plan={x:10,y:20,w:20,h:10,sourceOwnerContinuation:true},row={text:'TEST',bbox:{x0:11,y0:21,x1:22,y1:28}};
 assert.deepEqual(currentOwnerContinuationRows([row],plan),[row]);
 for(const altered of [{...row,bbox:{...row.bbox,x0:9}},{...row,bbox:{...row.bbox,x1:31}},{...row,words:[{bbox:{x0:11,y0:21,x1:22,y1:31}}]}])assert.equal(currentOwnerContinuationRows([altered],plan),null);
 let sourceLive=true;
 const current=stickyHeldConfirmationCurrent(()=>sourceLive),record={labels:[row],sourceCoverage:{ownerContinuation:{completed:1}}};
 assert.equal(bindOwnerContinuationRecord(record,current),true);
 assert.equal(takeOwnerContinuationRecord(structuredClone(record))(),false);
 const consume=takeOwnerContinuationRecord(record);assert.equal(consume(),true);
 await Promise.resolve();sourceLive=false;assert.equal(consume(),false);sourceLive=true;assert.equal(consume(),false);assert.equal(takeOwnerContinuationRecord(record)(),false);
 const stale={labels:[row],sourceCoverage:{ownerContinuation:{completed:1}}};sourceLive=false;assert.equal(bindOwnerContinuationRecord(stale,()=>sourceLive),false,'producer drift immediately before consume refuses');
});

test('actual consume guard permits a fresh direct fallback after queue close, not a cancelled buffered record or stale source',async()=>{
 const {readFile}=await import('node:fs/promises');
 const {takeHeldConfirmationRecord,takeOwnerContinuationRecord,bindOwnerContinuationRecord,stickyHeldConfirmationCurrent}=await import('../src/ocr-coverage.mjs');
 const {captureImageCoverageContext,captureDocumentSourceContext,pageSourceContextCurrent}=await import('../src/upload-coverage.mjs');
 const {prefetchImagePages}=await import('../src/image-prefetch.mjs');
 const raw=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),a=raw.indexOf('const confirmationRecord=data,confirmationCurrent=takeHeldConfirmationRecord(data),'),b=raw.indexOf('requireConfirmation();',a);
 assert.ok(a>=0&&b>a);
 const execute=new Function('data','sourcePrefetch','takeHeldConfirmationRecord','takeOwnerContinuationRecord','bindOwnerContinuationRecord','stickyHeldConfirmationCurrent','captureImageCoverageContext','pageSourceContextCurrent','imageJobDocument','imageJobRevision','imageDocumentContext','index','current','nativeSelectionEpoch','running','j','imageWorkCurrent','stopped','coverageRevision',raw.slice(a,b)+'requireConfirmation();return requireConfirmation;');
 const unit={text:'Invented source',orig:'Invented source',boxes:[{x:10,y:10,w:20,h:8}]},doc={fileDigest:'a'.repeat(64),sections:[{p:1,units:[unit]}],renderComparison(){}},job={doc};
 const revision=['current terms'],whole=captureDocumentSourceContext(doc);assert.ok(whole);let canceled=false,activeJob=job;
 const closed=prefetchImagePages(async()=>{});await closed.close();assert.equal(closed.current(),false);
 const record=()=>{const r={labels:[],sourceCoverage:{ownerContinuation:{completed:1}}};assert.equal(bindOwnerContinuationRecord(r,()=>true),true);return r;};
 const invoke=(data,origin)=>execute(data,origin,takeHeldConfirmationRecord,takeOwnerContinuationRecord,bindOwnerContinuationRecord,stickyHeldConfirmationCurrent,captureImageCoverageContext,pageSourceContextCurrent,doc,revision,whole,1,job,3,job,job,()=>activeJob===job,()=>canceled,()=>revision);
 const current=invoke(record(),null);assert.doesNotThrow(current,'fresh fallback ignores unrelated closed prefetch');
 assert.throws(()=>invoke(record(),closed),/原始圖字辨識範圍或用語已變動/u);
 unit.boxes[0].x++;assert.throws(current,/原始圖字辨識範圍或用語已變動/u);unit.boxes[0].x--;assert.throws(current,/原始圖字辨識範圍或用語已變動/u);
 const moved=invoke(record(),null);activeJob={};assert.throws(moved,/原始圖字辨識範圍或用語已變動/u);activeJob=job;assert.throws(moved,/原始圖字辨識範圍或用語已變動/u);
 const fresh=invoke(record(),null);canceled=true;assert.throws(fresh,/原始圖字辨識範圍或用語已變動/u);
});

test('spare masked owner gap keeps interior unknown lines eligible without source or paint authority',async()=>{
 const {planImageCrops,prepareMaskedOwnerGap,maskedOwnerGapFrame,acceptMaskedOwnerGapRows,appendMaskedOwnerGapLabels,bindOwnerContinuationRecord,takeOwnerContinuationRecord}=await import('../src/ocr-coverage.mjs');
 const {sourceCoverageCensus}=await import('../src/source-graphic-inventory.mjs');
 const setup=()=>{
  const owner={x:20,y:20,w:300,h:220,ownerFigure:[20,20,320,240]},regions=[owner],inventory={vector:true,annotation:false,annotationCount:0,annotationUnknown:false,unboundRaster:false,rasterCount:1,needsQuickScan:true};
  const labels=[{text:'ALPHA',kind:'label',confidence:99,rect:{x:50,y:70,w:50,h:20}},{text:'BETA',kind:'label',confidence:99,rect:{x:220,y:150,w:50,h:20}}];
  const context={regions,paintReceipts:[{operatorIndex:3,expected:1,bound:1,malformed:false}],uprightNamed:[],textRegions:[],width:360,height:280,rotation:0,inventory,reviewedGroups:[]};
  const view={width:360,height:280,rotation:0,scale:1,transform:[1,0,0,-1,0,280],viewBox:[0,0,360,280]};
  const initialImagePlans=planImageCrops(regions,labels,360,280);assert.equal(initialImagePlans.length,1);assert.equal(initialImagePlans[0].partialOwner,true);
  const old=initialImagePlans[0],missing={x:130,y:110,w:70,h:20},contains=(a,b)=>a.x<=b.x&&a.y<=b.y&&a.x+a.w>=b.x+b.w&&a.y+a.h>=b.y+b.h;assert.ok(contains(old.excludedKnownBounds,missing));assert.ok(!contains(old,missing));
  let live=true;const args={initialImagePlans,completedPlans:initialImagePlans.slice(),labels,view,current:()=>live,sourceCurrent:()=>live};
  return {context,owner,regions,inventory,labels,view,old,missing,args,stop:()=>{live=false;},restore:()=>{live=true;}};
 };
 const f=setup(),plan=prepareMaskedOwnerGap(f.context,f.args);assert.ok(plan);assert.equal(plan.readingOnly,true);
 const frame=maskedOwnerGapFrame(plan,f.view,f.labels);assert.ok(frame);assert.equal(frame.masks.length,3);assert.equal(maskedOwnerGapFrame({...plan},f.view,f.labels),null);assert.equal(maskedOwnerGapFrame(plan,{...f.view},f.labels),null);
 const project=r=>({x0:(r.x-plan.x)*plan.zoom,y0:(r.y-plan.y)*plan.zoom,x1:(r.x+r.w-plan.x)*plan.zoom,y1:(r.y+r.h-plan.y)*plan.zoom});
 const raw=[{text:'UNSEEN LABEL',confidence:100,bbox:project(f.missing)}, {text:'ALPHA',confidence:100,bbox:project(f.labels[0].rect)}, {text:'FOREIGN',confidence:100,bbox:{x0:0,y0:0,x1:10,y1:10}}, {text:'INCOMPLETE LINE',confidence:100,bbox:{x0:700,y0:500,x1:780,y1:520},words:[{text:'WRONG',bbox:{x0:710,y0:505,x1:730,y1:515}}]}];
 const receipt=acceptMaskedOwnerGapRows(plan,raw,f.labels);assert.ok(receipt);assert.equal(receipt.rows.length,1);assert.equal(receipt.rows[0].text,'UNSEEN LABEL');assert.equal(receipt.held,3);assert.equal(acceptMaskedOwnerGapRows(plan,raw,f.labels),null);
 const census=sourceCoverageCensus(f.inventory,{regions:f.regions,plans:[f.old,plan],completed:2,quickDone:true,labels:f.labels});assert.equal(census.regions[0].fullyCropped,false);assert.equal(census.regions[0].sourceWork,'uncovered-source-crop-pending');assert.equal(census.held,1);
 const marker={maskedOwnerGap:{completed:1,readingOnly:true}},fake={labels:[{text:'UNOBSERVED DIFFERENT',readingOnly:true}],sourceCoverage:marker};
 assert.equal(bindOwnerContinuationRecord(fake,receipt.sourceCurrent,receipt),false);
 assert.throws(()=>{receipt.rows[0].text='UNOBSERVED DIFFERENT';},TypeError);assert.equal(appendMaskedOwnerGapLabels({...receipt},[]),null);
 const finalLabels=f.labels.slice(),projection=appendMaskedOwnerGapLabels(receipt,finalLabels);assert.deepEqual(projection,{added:1,held:0});
 const observed=finalLabels.at(-1);assert.equal(observed.text,'UNSEEN LABEL');assert.equal(observed.readingOnly,true);assert.equal(observed.maskedOwnerGapReading,true);assert.equal(observed.figure,undefined);assert.throws(()=>{observed.figure=[1,2,3,4];},TypeError);
 const record={labels:finalLabels,sourceCoverage:marker};assert.equal(bindOwnerContinuationRecord({...record,labels:[]},receipt.sourceCurrent,receipt),false);assert.equal(bindOwnerContinuationRecord({...record,labels:[...finalLabels]},receipt.sourceCurrent,receipt),false);
 assert.equal(bindOwnerContinuationRecord(record,receipt.sourceCurrent),false);assert.equal(bindOwnerContinuationRecord(record,receipt.sourceCurrent,{...receipt}),false);assert.equal(bindOwnerContinuationRecord(record,receipt.sourceCurrent,receipt),true);
 const retained=takeOwnerContinuationRecord(record);assert.equal(retained(),true);finalLabels[finalLabels.length-1]={...observed,text:'UNOBSERVED DIFFERENT'};assert.equal(retained(),false);finalLabels[finalLabels.length-1]=observed;assert.equal(retained(),false);assert.equal(takeOwnerContinuationRecord(record)(),false);
 const dup=setup(),dp=prepareMaskedOwnerGap(dup.context,dup.args),dr=acceptMaskedOwnerGapRows(dp,raw,dup.labels);assert.ok(dr);const duplicate=[...dup.labels,{text:'UNSEEN LABEL',kind:'label',confidence:100,rect:dup.missing}];assert.deepEqual(appendMaskedOwnerGapLabels(dr,duplicate),{added:0,held:1});const drRecord={labels:duplicate,sourceCoverage:marker};assert.equal(bindOwnerContinuationRecord(drRecord,dr.sourceCurrent,dr),true);const drCurrent=takeOwnerContinuationRecord(drRecord);assert.equal(drCurrent(),true);dup.stop();assert.equal(drCurrent(),false);dup.restore();assert.equal(drCurrent(),false);
 const stale=setup(),sp=prepareMaskedOwnerGap(stale.context,stale.args);stale.labels[0].rect.x++;assert.equal(maskedOwnerGapFrame(sp,stale.view,stale.labels),null);stale.labels[0].rect.x--;assert.equal(maskedOwnerGapFrame(sp,stale.view,stale.labels),null);
 const foreign=setup();foreign.context.regions.push({...foreign.owner});foreign.context.inventory.rasterCount=2;assert.equal(prepareMaskedOwnerGap(foreign.context,foreign.args),null);
 const noSpare=setup();noSpare.args.initialImagePlans=Array.from({length:12},()=>noSpare.old);assert.equal(prepareMaskedOwnerGap(noSpare.context,noSpare.args),null);
 const oldIncomplete=setup();oldIncomplete.args.completedPlans=[];assert.equal(prepareMaskedOwnerGap(oldIncomplete.context,oldIncomplete.args),null);
 const bad=setup(),bp=prepareMaskedOwnerGap(bad.context,bad.args);assert.ok(bp);assert.equal(acceptMaskedOwnerGapRows(bp,{},bad.labels),null);assert.equal(acceptMaskedOwnerGapRows(bp,[],bad.labels),null);
});


import {originalImageSourceCropFrame} from '../src/ocr-coverage.mjs';
test('ordinary and suspect recognition crop renders actual source scale instead of upsampling the page bitmap',()=>{
 const view={scale:2,width:800,height:1000};
 const [plan]=planImageCrops([{x:100,y:200,w:300,h:150}],[],800,1000);
 const frame=originalImageSourceCropFrame(plan,view);
 assert.deepEqual(frame,{width:Math.ceil(plan.w*plan.zoom),height:Math.ceil(plan.h*plan.zoom),scale:view.scale*plan.zoom,transform:[1,0,0,1,-plan.x*plan.zoom,-plan.y*plan.zoom]});
 const point={x0:18,y0:30,x1:60,y1:45};
 assert.deepEqual(projectOcrRows([{text:'Valve',bbox:point}],plan)[0].bbox,{x0:plan.x+18/plan.zoom,y0:plan.y+30/plan.zoom,x1:plan.x+60/plan.zoom,y1:plan.y+45/plan.zoom});
 assert.equal(originalImageSourceCropFrame({...plan,x:-1},view),null);
 const larger=originalImageSourceCropFrame({...plan,zoom:20},view);assert.ok(larger.width>1441&&larger.scale===40);
 assert.equal(originalImageSourceCropFrame({...plan,zoom:Number.MAX_VALUE},view),null);
 assert.equal(originalImageSourceCropFrame({...plan,w:900},view),null);
 const [suspect]=planSuspectCrops([{rect:{x:120,y:220,w:50,h:12},confidence:12}],[],800,1000);
 assert.ok(originalImageSourceCropFrame(suspect,view));
});
test('surviving actual uncertain English is a distinct reading only, not owner or paint credit',()=>{
 const settings={imageRegions:[{x:0,y:0,w:200,h:120}],textRegions:[{x:20,y:80,w:100,h:15}],preserveUncertain:true,wideSuspectRetry:true};
 const input=[row('EXHAUST VALVE',10,10,75,23,12),row('EXHAUST VALVE',10,10,75,23,30),row('CHAMBER',10,40,75,53,50),row('CHAMBER',10,40,75,53,91),row('PDF HEADER',30,81,110,94,12),row('OUTSIDE',300,10,375,23,15)];
 const found=imageTextCandidates(input,settings);
 assert.deepEqual(found.labels.map(q=>[q.text,q.confidence,q.readingOnly??false]),[['CHAMBER',91,false],['EXHAUST VALVE',30,true]]);
 assert.equal(found.labels[1].lowConfidenceSourceObservation,true);
 assert.equal(found.labels[1].box,undefined);assert.equal(found.labels[1].figure,undefined);
 assert.ok(found.suspects.some(q=>q.confidence===12));
 const legacy=imageTextCandidates(input,{...settings,preserveUncertain:false,wideSuspectRetry:false});
 assert.deepEqual(legacy.labels.map(q=>q.text),['CHAMBER']);
 assert.equal(legacy.suspects.some(q=>q.confidence===12),false,'old special caller remains unchanged');
 const noWide=imageTextCandidates(input,{...settings,wideSuspectRetry:false});
 assert.equal(noWide.labels[1].lowConfidenceSourceObservation,true);
 assert.equal(noWide.suspects.some(q=>q.confidence===12),false);
 const overflow=Array.from({length:1501},(_,i)=>row('LABEL',i*8,2,i*8+4,6,10));
 const bounded=imageTextCandidates(overflow,{imageRegions:[{x:0,y:0,w:15010,h:20}],textRegions:[],preserveUncertain:true});
 assert.equal(bounded.labels.length,1501);assert.equal(bounded.rejected.lowConfidence,1501);
});

test("current OCR word geometry is retained only from exact same projected recognized label",()=>{
 const regions=[{x:0,y:0,w:100,h:50}],line={text:'CLEAN ROLLER',confidence:96,bbox:{x0:10,y0:10,x1:90,y1:25},words:[{text:'CLEAN',confidence:95,bbox:{x0:10,y0:10,x1:40,y1:25}},{text:'ROLLER',confidence:96,bbox:{x0:45,y0:10,x1:90,y1:25}}]};
 const actual=imageTextCandidates([line],{imageRegions:regions,textRegions:[]}).labels[0];assert.deepEqual(actual.sourceWordRects,[[10,10,40,25],[45,10,90,25]]);
 const mismatch=imageTextCandidates([{...line,words:[{...line.words[0],text:'OTHER'},line.words[1]]}],{imageRegions:regions,textRegions:[]}).labels[0];assert.equal(mismatch.sourceWordRects,undefined);
});

test('positive source geometry admits tiny independent and near-full-page large rasters, long real labels and source-scale reading without numeric fit omissions',async()=>{
 const {planImageCrops,planHeldImageLabelConfirmation,planSuspectCrops}=await import('../src/ocr-coverage.mjs');
 const tiny={x:1950,y:1950,w:2,h:9},large={x:0,y:0,w:1900,h:2000};
 const plans=planImageCrops([large,tiny],[],2000,2000);assert.equal(plans.length,2);
 assert.equal(plans[0].zoom,1,'large actual source never requires downsampling below original page scale');assert.equal(plans[0].w,1904);assert.equal(plans[1].w,10);
 const label={text:'Long independently recognized source label with multiple technical words',kind:'label',confidence:81,rect:{x:100,y:80,w:330,h:24}},owner={x:20,y:20,w:600,h:400};
 const context={labels:[label],imageRegions:[owner],textRegions:[],width:1000,height:1000,plannedCrops:43,completedCrops:43,suspectCrops:17,inventory:{vector:false,unboundRaster:false,annotationUnknown:false,annotation:false,annotationCount:0,rasterCount:1},protectedRegions:[]};
 const confirmation=planHeldImageLabelConfirmation(label,context);assert.ok(confirmation);assert.ok(confirmation.w>256);assert.ok(confirmation.zoom>=1);
 const suspects=planSuspectCrops([{rect:{x:40,y:40,w:1500,h:200},confidence:40}],[],2000,2000);assert.equal(suspects.length,1);assert.equal(suspects[0].zoom,1);
});

test('every distinct partial raster gets its own remaining source mask and an actual failed owner does not erase independent completed work',async()=>{
 const {planImageCrops,prepareMaskedOwnerGap,maskedOwnerGapFrame,acceptMaskedOwnerGapRows,appendMaskedOwnerGapLabels,bindOwnerContinuationRecord,takeOwnerContinuationRecord}=await import('../src/ocr-coverage.mjs');
 const {sourceCoverageCensus}=await import('../src/source-graphic-inventory.mjs');
 const regions=[20,380].map(x=>({x,y:20,w:300,h:220,ownerFigure:[x,20,x+300,240]}));
 const labels=regions.map(({x})=>({text:'KNOWN LABEL',kind:'label',confidence:99,rect:{x:x+30,y:60,w:50,h:20}}));
 const inventory={vector:true,annotation:false,annotationCount:0,annotationUnknown:false,unboundRaster:false,rasterCount:2,needsQuickScan:true};
 const context={regions,paintReceipts:regions.map((_,i)=>({operatorIndex:i+3,expected:1,bound:1,malformed:false})),uprightNamed:[],textRegions:[],width:720,height:280,rotation:0,inventory,reviewedGroups:[]};
 const view={width:720,height:280,rotation:0,scale:1,transform:[1,0,0,-1,0,280],viewBox:[0,0,720,280]},initialImagePlans=planImageCrops(regions,labels,720,280);
 assert.equal(initialImagePlans.length,2);assert.ok(initialImagePlans.every(p=>p.partialOwner));
 let live=true;const current=()=>live,args={initialImagePlans,completedPlans:initialImagePlans.slice(),labels,view,current,sourceCurrent:current};
 const plans=initialImagePlans.map(ownerPlan=>prepareMaskedOwnerGap(context,{...args,ownerPlan}));assert.ok(plans.every(Boolean));assert.deepEqual(plans.map(p=>p.sourceOwnerIndex),[0,1]);
 for(const p of plans)assert.ok(maskedOwnerGapFrame(p,view,labels));
 const rows=plans.map((p,i)=>[{text:i?'SECOND MISSING LABEL':'FIRST MISSING LABEL',confidence:99,bbox:{x0:130*p.zoom,y0:45*p.zoom,x1:200*p.zoom,y1:59*p.zoom}}]);
 const receipts=plans.map((p,i)=>acceptMaskedOwnerGapRows(p,rows[i],labels));assert.ok(receipts.every(r=>r?.rows.length===1));
 assert.equal(appendMaskedOwnerGapLabels([receipts[0],receipts[0]],labels.slice()),null);
 const final=labels.slice();assert.deepEqual(appendMaskedOwnerGapLabels(receipts,final),{added:2,held:0});assert.deepEqual(final.slice(-2).map(r=>r.text),['FIRST MISSING LABEL','SECOND MISSING LABEL']);assert.ok(final.slice(-2).every(r=>r.readingOnly&&!r.figure));
 const record={labels:final,sourceCoverage:{maskedOwnerGap:{completed:2,readingOnly:true}}};assert.equal(bindOwnerContinuationRecord(record,current,receipts.slice(0,1)),false);assert.ok(bindOwnerContinuationRecord(record,current,receipts));const guard=takeOwnerContinuationRecord(record);assert.equal(guard(),true);live=false;assert.equal(guard(),false);
 // The first mask fails, second completes: actual identity, not prefix count,
 // determines coverage. The first source remains explicitly incomplete.
 const census=sourceCoverageCensus(inventory,{regions,plans:[...initialImagePlans,...plans],completed:3,actualCompletedPlans:[...initialImagePlans,plans[1]],quickDone:true,labels});
 assert.equal(census.regions[0].state,'scan-incomplete');assert.notEqual(census.regions[1].state,'scan-incomplete');assert.equal(census.regions[0].completed,1);assert.equal(census.regions[1].completed,2);
});

test('exact native horizontal or vertical contiguous strips admit every real source member independent of projected dimension and group size',async()=>{
 const {continuousGraphicStripAreas,heldGraphicStripSpan,graphicFragmentContextAreas}=await import('../src/ocr-coverage.mjs');
 const make=(regions,dim,width,height)=>({regions:regions.map(r=>({...r,ownerFigure:[r.x,r.y,r.x+r.w,r.y+r.h]})),paintReceipts:regions.map((_,i)=>({operatorIndex:i+1,bound:1,expected:1,malformed:false})),uprightNamed:regions.map((r,i)=>({operatorIndex:i+1,width:dim[0],height:dim[1],name:'strip'+i,anchor:[r.x,r.y,r.x+r.w,r.y+r.h]})),textRegions:[],width,height,rotation:0,inventory:{annotationUnknown:false,annotation:false,unboundRaster:false},reviewedGroups:[]});
 const narrow=make([{x:10,y:10,w:5,h:2},{x:10,y:12,w:5,h:2}],[5,1],100,100),a=continuousGraphicStripAreas(narrow);assert.equal(a.length,1);assert.equal(a[0].members.length,2);
 const observation=heldGraphicStripSpan({text:'FLOW',kind:'label',confidence:90,rect:{x:11,y:11,w:3,h:2}},a[0],narrow);assert.ok(observation?.readingOnly);assert.equal(observation.figure,undefined);
 const wide=make([{x:0,y:0,w:900,h:1800},{x:900,y:0,w:900,h:1800}],[1,1800],2000,2000),b=continuousGraphicStripAreas(wide);assert.equal(b.length,1);assert.equal(b[0].zoom,1);assert.equal(b[0].members.length,2);
 wide.regions[1].x+=1;assert.equal(continuousGraphicStripAreas(wide).length,0,'actual source gap cannot create a contiguous group');
 const fragments=make([{x:10,y:10,w:4,h:3},{x:14,y:10,w:4,h:3}],[4,3],100,100);fragments.uprightNamed=[];const c=graphicFragmentContextAreas(fragments);assert.equal(c.length,1);assert.equal(c[0].members.length,2);
});

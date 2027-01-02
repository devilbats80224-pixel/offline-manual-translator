import test from 'node:test';
import assert from 'node:assert/strict';
import {graphicFragmentAreas,continuousGraphicStripAreas,groupedGraphicOcrObservations,heldGraphicStripSpan,planImageCrops} from '../src/ocr-coverage.mjs';
import {sourceCoverageCensus} from '../src/source-graphic-inventory.mjs';
const row=(text,x,y,w,h,confidence=96)=>({text,confidence,bbox:{x0:x,y0:y,x1:x+w,y1:y+h}});
function fixture(){
 const regions=Array.from({length:10},(_,i)=>({x:10+i*4,y:20,w:4,h:9,ownerFigure:[10+i*4,100,14+i*4,109]}));
 // Same coordinate, distinct physical paint ordinal; cannot disappear.
 regions.push({...regions[0],ownerFigure:regions[0].ownerFigure.slice()});
 const paintReceipts=regions.map((r,i)=>({operatorIndex:100+i,expected:1,bound:1,malformed:false}));
 return {regions,paintReceipts,uprightNamed:[],textRegions:[],width:200,height:200,rotation:0,inventory:{annotationUnknown:false,annotation:false,unboundRaster:false,needsQuickScan:true}};
}
test('unseen fragmented raster label now gets one grouped source crop; exact members and literal/native exclusions preserved',()=>{
 const f=fixture();assert.equal(continuousGraphicStripAreas(f).length,0);
 const plans=graphicFragmentAreas(f);assert.equal(planImageCrops(f.regions,[],f.width,f.height,{groupedPlans:plans,groupContext:f}).length,0);assert.equal(plans.length,1);const p=plans[0];assert.equal(p.members.length,11);assert.equal(new Set(p.members.map(m=>m.operatorIndex+':'+m.ordinal)).size,11);
 const out=groupedGraphicOcrObservations([row('CONTROL PANEL',12,21,32,6)],p,f);assert.equal(out.length,1);assert.equal(out[0].sourceGroupedObservation,true);assert.equal(out[0].readingOnly,true);assert.equal(out[0].box,undefined);assert.equal(out[0].figure,undefined);assert.ok(out[0].graphicMemberIDs.length>=2);
 for(const x of [row('CONTROL PANEL',12,21,32,6,80),row('FIG 2',12,21,32,6),row('CONTROL PANEL',0,21,32,6),row('CONTROL PANEL',10,21,3,6)])assert.deepEqual(groupedGraphicOcrObservations([x],p,f),[]);
 assert.deepEqual(groupedGraphicOcrObservations([row('CONTROL PANEL',12,21,32,6)],{...p},f),[]);
 f.textRegions.push({x:11,y:20,w:34,h:9});assert.deepEqual(groupedGraphicOcrObservations([row('CONTROL PANEL',12,21,32,6)],p,f),[]);const newPlan=graphicFragmentAreas(f)[0];assert.deepEqual(groupedGraphicOcrObservations([row('CONTROL PANEL',12,21,32,6)],newPlan,f),[],'source native text first');
});
test('changed, foreign, off-page or forged fragment plan refuses or stays held; no owner authority',()=>{
 const line={text:'CONTROL PANEL',confidence:96,kind:'label',rect:{x:12,y:21,w:32,h:6}};
 for(const mutate of [f=>f.paintReceipts[0].operatorIndex++,f=>f.regions[0].ownerFigure[0]++,f=>f.inventory.annotation=true,f=>f.inventory.unboundRaster=true,f=>f.regions=f.regions.slice(),f=>f.width++,f=>f.rotation=90,f=>f.reviewedGroups=[],f=>f.paintReceipts[0].bound=0]){
  const f=fixture(),p=graphicFragmentAreas(f)[0];assert.ok(heldGraphicStripSpan(line,p,f));mutate(f);assert.equal(heldGraphicStripSpan(line,p,f),null);
 }
 const f=fixture();let getter=0;Object.defineProperty(f.paintReceipts[0],'operatorIndex',{get(){getter++;return 100;}});assert.deepEqual(graphicFragmentAreas(f),[]);assert.equal(getter,0);
 const g=fixture();g.regions[0].x=-5;const p=graphicFragmentAreas(g)[0];assert.ok(!p.members.some(x=>x.index===0));
 const h=fixture(),q=graphicFragmentAreas(h)[0];assert.deepEqual(graphicFragmentAreas(h,[{...q}]),[]);assert.deepEqual(graphicFragmentAreas(h,[q]),[]);
});
test('grouped crop completion is not individual OCR, negative is not no-text, and unmapped/unplanned stay unknown',()=>{
 const f=fixture(),plan=graphicFragmentAreas(f)[0];
 const foreign={x:15,y:21,w:3,h:3,ownerFigure:[200,200,203,203]};
 const data={regions:[...f.regions,foreign],plans:[plan],completed:1,quickDone:true,labels:[]};
 const n=sourceCoverageCensus(f.inventory,data);assert.equal(n.held,1);assert.equal(n.regions[0].fullyCropped,false);assert.equal(n.regions[0].groupContextCropCompleted,true);assert.equal(n.regions[0].state,'group-context-negative-unverified');assert.equal(n.regions.at(-1).groupContextCropCompleted,false);assert.equal(n.regions.at(-1).state,'quick-only-unverified');
 const incomplete=sourceCoverageCensus(f.inventory,{...data,completed:0});assert.equal(incomplete.regions[0].state,'scan-incomplete');assert.equal(incomplete.regions[0].groupContextCropCompleted,false);
 const positive=sourceCoverageCensus(f.inventory,{...data,labels:[{rect:{x:12,y:21,w:32,h:6},readingOnly:true}]});assert.equal(positive.regions[0].state,'observed-unmapped');assert.equal(positive.regions[0].mapped,0);assert.equal(positive.held,1);
});

import {graphicFragmentContextAreas,wholePageGraphicFragmentPlan,takeWholePageGraphicFragmentObservation,imageTextCandidates} from '../src/ocr-coverage.mjs';
test('same actual whole-page OCR row previously outside individual raster now becomes only a distinct grouped held observation',()=>{
 const f=fixture(),raw=[row('CONTROL PANEL',12,21,32,6)];
 assert.deepEqual(imageTextCandidates(raw,{imageRegions:f.regions,textRegions:f.textRegions}).labels,[]);
 assert.equal(imageTextCandidates(raw,{imageRegions:f.regions,textRegions:f.textRegions}).rejected.outsideImage,1);
 const areas=graphicFragmentContextAreas(f),p=wholePageGraphicFragmentPlan(raw,areas,f);
 assert.equal(p.observations.length,1);assert.equal(p.crops.length,1);
 const h=takeWholePageGraphicFragmentObservation(p.observations[0],f);
 assert.equal(h.text,'CONTROL PANEL');assert.equal(h.sourceGroupedObservation,true);assert.equal(h.readingOnly,true);assert.equal(h.figure,undefined);assert.equal(h.box,undefined);
 assert.ok(h.graphicMemberIDs.length>=2);
 assert.equal(takeWholePageGraphicFragmentObservation(p.observations[0],f,[h]),null);
 assert.equal(takeWholePageGraphicFragmentObservation({},f),null);
 f.paintReceipts[0].bound=0;
 assert.equal(takeWholePageGraphicFragmentObservation(p.observations[0],f),null);
});
test('whole-page grouped attribution denies low confidence, reference/value/native/foreign/ambiguous evidence and cannot replace old owners',()=>{
 for(const bad of [row('CONTROL PANEL',12,21,32,6,84),row('FIG 2',12,21,32,6),row('CONTROL PANEL',0,21,32,6),row('CONTROL PANEL',12,21,4,6)]){
  const f=fixture();assert.equal(wholePageGraphicFragmentPlan([bad],graphicFragmentContextAreas(f),f).observations.length,0);
 }
 const o=row('CONTROL PANEL',12,21,32,6),f=fixture(),areas=graphicFragmentContextAreas(f);
 const existing={text:'CONTROL PANEL',rect:{x:12,y:21,w:32,h:6},box:[1,2,3,4],figure:[1,2,3,4]};
 assert.equal(wholePageGraphicFragmentPlan([o],areas,f,[existing]).observations.length,0);
 assert.equal(wholePageGraphicFragmentPlan([o,row('OTHER WORD',13,21,31,6)],areas,f).observations.length,0);
 assert.equal(wholePageGraphicFragmentPlan([o,{...o,bbox:{...o.bbox}}],areas,f).observations.length,1);
 const native=fixture();native.textRegions.push({x:12,y:21,w:32,h:6});
 assert.equal(wholePageGraphicFragmentPlan([o],graphicFragmentContextAreas(native),native).observations.length,0);
 const foreign=fixture();foreign.regions.push({x:12,y:20,w:40,h:30,ownerFigure:[12,80,52,110]});foreign.paintReceipts.push({operatorIndex:999,expected:1,bound:1,malformed:false});
 assert.equal(wholePageGraphicFragmentPlan([o],graphicFragmentContextAreas(foreign),foreign).observations.length,0);
 let reads=0;const forged={...o};Object.defineProperty(forged,'bbox',{get(){reads++;return o.bbox;}});
 assert.equal(wholePageGraphicFragmentPlan([forged],areas,f).observations.length,0);assert.equal(reads,0);
});
test('all distinct grouped source contexts are scheduled, observed ones first; no fixed eight-crop omission',()=>{
 const f=fixture(),base=f.regions.slice(0,10);
 f.regions=Array.from({length:12},(_,group)=>base.map((r,i)=>({...r,y:20+group*16,ownerFigure:[r.x,100+group*16,r.x+r.w,109+group*16]}))).flat();
 f.paintReceipts=f.regions.map((r,i)=>({operatorIndex:100+i,expected:1,bound:1,malformed:false}));f.height=240;
 const areas=graphicFragmentContextAreas(f),old=graphicFragmentAreas(f);
 assert.equal(areas.length,12);assert.equal(old.length,12);
 const no=wholePageGraphicFragmentPlan([],areas,f);assert.equal(no.crops.length,12);assert.equal(no.candidateMembers,120);assert.equal(no.heldGeometryMembers,0);assert.equal(no.observations.length,0);
 const rows=[8,9,10].map(k=>row('CONTROL PANEL',12,21+k*16,32,6)),q=wholePageGraphicFragmentPlan(rows,areas,f);
 assert.equal(q.observations.length,3);assert.equal(q.crops.length,12);assert.equal(q.priorityCrops.length,3);assert.deepEqual(q.priorityCrops,areas.slice(8,11));
 assert.equal(q.heldGeometryMembers,0);assert.equal(q.scheduledMembers,120);
 assert.equal(wholePageGraphicFragmentPlan(new Array(1501).fill(null),areas,f).crops.length,12,'invalid observation cannot erase ordinary geometry scan');
});

test('effective member source coverage requires a current genuine complete context, not a copied plan or missing member',()=>{
 const f=fixture(),plan=graphicFragmentAreas(f)[0],source={regions:f.regions,groupContext:f,plans:[plan],completed:1,quickDone:true,labels:[]};
 const count=c=>c.regions.filter(r=>r.sourceWork==='context-scanned-classification-held').length;
 assert.equal(count(sourceCoverageCensus(f.inventory,source)),f.regions.length);
 for(const data of [{...source,completed:0},{...source,plans:[{...plan}]},{...source,groupContext:{...f}},{...source,regions:f.regions.slice()}])assert.equal(count(sourceCoverageCensus(f.inventory,data)),0);
 f.regions[0].ownerFigure[0]++;
 assert.equal(count(sourceCoverageCensus(f.inventory,source)),0);
});

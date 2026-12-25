import test from 'node:test';
import assert from 'node:assert/strict';
import {pageCoverage} from '../src/upload-coverage.mjs';
const box=(text,x,y,w=155,h=10)=>({text,orig:text,x,y,w,h,styleRuns:[]});
const unit=(...boxes)=>({text:boxes.map(b=>b.text).join(' '),orig:boxes.map(b=>b.text).join(' '),boxes,tr:null});
const page=(p,units)=>({p,view:{width:600,height:800,rotation:0,viewBox:[0,0,600,800],transform:[1,0,0,-1,0,800]},units});
const edition='a'.repeat(64);
const source=(...pages)=>({fileDigest:edition,renderComparison:true,sections:pages});
const output=p=>({lines:p.units.map(u=>u.text),result:p.units.map(u=>u.text)});
test('whole native source clauses are grouped by exact physical members, not treated as individual coverage',()=>{
 const p=page(1,[unit(box('Before removing the',40,720)),unit(box('cover, isolate power.',40,707)),unit(box('2. Check the valve.',40,690))]),d=source(p);
 const c=pageCoverage(d,0,output(p));
 assert.equal(c.rows[0].sourceSemanticGroupRole,'adjacent-native-clause');
 assert.deepEqual(c.rows[0].sourceSemanticGroupMembers,[{page:1,ordinal:0},{page:1,ordinal:1}]);
 assert.equal(c.rows[1].sourceSemanticGroupReading,'whole-reading-not-proved');
 assert.equal(c.rows[1].placement,'not-assessed');
 assert.equal(c.rows[2].sourceSemanticGroupRole,undefined);
 assert.equal(c.counts['unchanged-needs-role-review'],3);
});
import {nativeSemanticGroupsForPage,nativeSemanticGroupCurrent,screenNativeSemanticGroup,composeSemanticChunkDraft} from '../src/source-semantic-group.mjs';
test('adjacent clause receipt remains source-only and binds actual page/row/geometry/ref',()=>{
 const a=unit(box('Before removing the',40,720)),b=unit(box('cover, isolate power.',40,707)),other=unit(box('2. Check the valve.',40,690));
 const p=page(1,[a,b,other]),d=source(p);
 const [g]=nativeSemanticGroupsForPage(d,0);
 assert.equal(g.source,'Before removing the cover, isolate power.');
 assert.equal(nativeSemanticGroupCurrent(g,d),true);
 const target={text:'拆除蓋板之前，隔離電源。'};
 assert.deepEqual(screenNativeSemanticGroup(g,d,target),{role:'adjacent-native-clause',members:[{page:1,ordinal:0},{page:1,ordinal:1}],sourceProvenance:'native-geometry-only',reading:'whole-reading-screened',semanticAcceptance:'unknown',placementAcceptance:'unknown',automaticMemory:false});
 assert.equal(screenNativeSemanticGroup(g,d,{text:'拆除蓋板之後，隔離電源。'}),null);
 for(const change of [
  ()=>{b.boxes[0].x+=10},()=>{d.fileDigest='b'.repeat(64)},()=>{p.units.reverse()},
  ()=>{p.units[2].boxes[0].y-=10},()=>{p.units[1]=unit(...b.boxes)},()=>{b.boxes[0]={...b.boxes[0]}},
  ()=>{p.view.viewBox=[0,0,600,800]},()=>{b.text='cover, restore power.';b.orig=b.text}
 ]){
  const copy=source(page(1,[unit(box('Before removing the',40,720)),unit(box('cover, isolate power.',40,707))]));
  // Test exact current graph on original, then recreate fresh graph for next check.
  assert.equal(nativeSemanticGroupCurrent(nativeSemanticGroupsForPage(copy,0)[0],copy),true);
  const before={d:d.fileDigest,units:p.units.slice(),btext:b.text,orig:b.orig,boxes:b.boxes.slice(),bx:b.boxes[0].x,otherY:other.boxes[0].y,vb:p.view.viewBox};
  change();assert.equal(nativeSemanticGroupCurrent(g,d),false);assert.equal(screenNativeSemanticGroup(g,d,target),null);
  d.fileDigest=before.d;p.units.splice(0,p.units.length,...before.units);b.text=before.btext;b.orig=before.orig;b.boxes.splice(0,b.boxes.length,...before.boxes);b.boxes[0].x=before.bx;other.boxes[0].y=before.otherY;p.view.viewBox=before.vb;
 }
});
test('cross-page candidate requires exact single-column physical page boundary and explicit interrupted condition',()=>{
 const a=page(1,[unit(box('Before removing the',40,70))]),b=page(2,[unit(box('cover, isolate power.',40,730))]);
 const d=source(a,b),g=nativeSemanticGroupsForPage(d,0)[0];
 assert.equal(g.role,'cross-page-native-clause');assert.deepEqual(g.members,[{page:1,ordinal:0},{page:2,ordinal:0}]);
 assert.equal(nativeSemanticGroupsForPage(d,1)[0].role,g.role);
 for(const mutate of [
  (a,b)=>b.units[0].boxes[0].x=340,
  (a,b)=>b.units[0].boxes[0].y=450,
  (a,b)=>a.units[0].boxes[0].y=450,
  (a,b)=>b.units[0]=unit(box('2. Check power.',40,730)),
  (a,b)=>b.units.push(unit(box('Foreign column.',340,715))),
  (a,b)=>b.units.push(unit(box('cover, isolate power.',40,730))),
  (a,b)=>b.view.rotation=90,
  (a,b)=>b.p=3,
  (a,b)=>a.units.push(unit(box('Footer.',40,20))),
 ]){
  const c=source(page(1,[unit(box('Before removing the',40,70))]),page(2,[unit(box('cover, isolate power.',40,730))]));mutate(...c.sections);
  assert.equal(nativeSemanticGroupsForPage(c,0).some(g=>g.role==='cross-page-native-clause'),false);
 }
});
test('independent adjacent foreign column, missing/duplicate source, next step, or malformed geometry remain separate',()=>{
 for(const b of [
  unit(box('cover, isolate power.',340,707)),unit(box('2. Check the valve.',40,707)),
  unit(box('cover, isolate power.',40,720)),unit(box('cover, isolate power.',40,680)),
  unit(box('cover, isolate power.',40,707,0)),unit(box('cover, isolate power.',40,707,155,NaN)),
  {...unit(box('cover, isolate power.',40,707)),orig:'foreign'},
 ]){
  const p=page(1,[unit(box('Before removing the',40,720)),b]);
  assert.equal(nativeSemanticGroupsForPage(source(p),0).some(g=>g.role==='adjacent-native-clause'),false);
 }
 const p=page(1,[unit(box('Clean the cover.',40,720),box('Dry the cover.',40,707))]);
 const [g]=nativeSemanticGroupsForPage(source(p),0);assert.equal(g.role,'native-multiline-unit');
 assert.equal(g.source,'Clean the cover. Dry the cover.');
});
test('split drafts require exact contiguous source slices, complete sentence boundaries and whole-source QA',()=>{
 const s='Clean the cover. Set the value to 5 V.';
 const parts=['Clean the cover.',' Set the value to 5 V.'];
 const drafts=[{text:'清潔蓋板。',verifiedProcedure:true},{text:'將數值設為 5 V。',verifiedProcedure:true}];
 const out=composeSemanticChunkDraft(s,parts,drafts);
 assert.equal(out.untranslated,false);assert.equal(out.review,true);assert.equal(out.verifiedProcedure,false);assert.equal(out.sourceGroupReading,'whole-reading-screened');
 for(const [p,d,current] of [
  [[parts[1],parts[0]],drafts,()=>true],
  [parts,[drafts[0],{text:'將數值設為 5 A。'}],()=>true],
  [parts,[drafts[0],{text:'將數值設為 5。'}],()=>true],
  [parts,[drafts[0],{text:parts[1],untranslated:false}],()=>true],
  [parts,drafts,()=>false],
  [parts,[drafts[0]],()=>true],
  [parts,[{text:'清潔蓋板。',untranslated:true},drafts[1]],()=>true],
 ]){
   const out=composeSemanticChunkDraft(s,p,d,{current});assert.equal(out.untranslated,true);assert.equal(out.issue,'whole-source-group-unproved');
 }
 const clause='Before removing the cover, isolate power.';
 const cut=['Before removing the',' cover, isolate power.'];
 assert.equal(composeSemanticChunkDraft(clause,cut,[{text:'在拆除之前'},{text:'蓋板，隔離電源。'}]).untranslated,true);
 const protectedText='Use 5 volts per centimeter. Clean the cover.';
 assert.equal(composeSemanticChunkDraft(protectedText,['Use 5 volts per centimeter.',' Clean the cover.'],[{text:'使用 5 伏特。'},{text:'清潔蓋板。'}]).untranslated,true);
 assert.equal(composeSemanticChunkDraft('Before checking power. Clean the cover.',['Before checking power.',' Clean the cover.'],[{text:'檢查電源之後。'},{text:'清潔蓋板。'}]).untranslated,true);
 const one={text:'清潔蓋板。',verifiedProcedure:true};assert.equal(composeSemanticChunkDraft('Clean the cover.',['Clean the cover.'],[one]),one);
});
import {extractNativePdfPageText} from '../src/native-page-text.mjs';
import {bindNativeItemOwnershipDocument,nativeItemOwnershipForDocument,nativeItemOwnershipForPage} from '../src/native-item-ownership.mjs';
const pdfRun=(str,x,y,width,hasEOL)=>({str,dir:'ltr',fontName:'F1',transform:[10,0,0,10,x,y],width,height:10,hasEOL});
test('actual native extraction gives exact raw item-to-row provenance, not visual ownership',async()=>{
 const v=page(1,[]).view;
 const raw={items:[pdfRun('Clean the',40,720,50,false),pdfRun('cover.',92,720,34,true),
  pdfRun('',40,710,0,true),pdfRun('2. Inspect valve.',40,695,85,true)]};
 const {section:p}=await extractNativePdfPageText({pg:{rotate:0},raw,view:v,p:1,OPS:{}});
 assert.deepEqual(p.units.map(u=>u.text),['Clean the cover.','2. Inspect valve.']);
 const d=source(p);d.nativeSourceItemAt=bindNativeItemOwnershipDocument(d.sections,d.fileDigest);
 const receipt=nativeItemOwnershipForDocument(d,1);
 assert.equal(receipt.itemCount,4);assert.equal(receipt.boundItemCount,3);assert.equal(receipt.unboundItemCount,1);
 assert.deepEqual(receipt.rows.map(r=>r.indices),[[0,1],[3]]);
 assert.ok(receipt.rows[0].sourceSHA.match(/^[a-f0-9]{64}$/u));
 assert.equal(receipt.visualOwnership,'unknown');
 const c=pageCoverage(d,0,output(p));assert.deepEqual(c.rows[0].nativeSourceItems.indices,[0,1]);
 assert.equal(c.nativeItemScope.sourceAcceptance,'unknown');assert.equal(c.counts['unchanged-needs-role-review'],2);
 const copy={...d,sections:d.sections.slice()};assert.equal(nativeItemOwnershipForDocument(copy,1),null);
 assert.equal(nativeItemOwnershipForDocument({...d,fileDigest:'b'.repeat(64)},1),null);
 assert.equal(pageCoverage({...d,nativeSourceItemAt:()=>receipt},0,output(p)).nativeItemScope,undefined);
 assert.equal(nativeItemOwnershipForPage({...p}),null);
 p.units[0].boxes[0].x+=10;
 const moved=nativeItemOwnershipForDocument(d,1);
 assert.equal(moved.rows[0],null);assert.deepEqual(moved.rows[1].indices,[3]);assert.equal(moved.boundItemCount,1);
 p.view.transform[0]=2;assert.equal(nativeItemOwnershipForDocument(d,1),null);
});
test('source item route holds duplicate raw references and malformed rotated view, without changing extracted rows',async()=>{
 const item=pdfRun('Clean cover.',40,720,60,true),v=page(1,[]).view;
 const {section:p}=await extractNativePdfPageText({pg:{rotate:0},raw:{items:[item,item]},view:v,p:1,OPS:{}});
 assert.equal(p.units.length,2);assert.equal(nativeItemOwnershipForPage(p).boundItemCount,0);
 const {section:r}=await extractNativePdfPageText({pg:{rotate:90},raw:{items:[item]},view:{...v,rotation:90},p:1,OPS:{}});
 assert.equal(nativeItemOwnershipForPage(r),null);
});
test('caller cannot mutate exact chunk inputs while current predicate is evaluated',()=>{
 const source='Clean the cover.',parts=[source],d={text:'清潔蓋板。',verifiedProcedure:true},drafts=[d];
 assert.equal(composeSemanticChunkDraft(source,parts,drafts,{current:()=>{drafts[0]={text:'不清潔蓋板。',verifiedProcedure:true};return true;}}).untranslated,true);
 const a=['Clean the cover.',' Inspect the valve.'],b=[{text:'清潔蓋板。'},{text:'檢查閥門。'}];
 assert.equal(composeSemanticChunkDraft(a.join(''),a,b,{current:()=>{a[0]='Clean the chamber.';return true;}}).untranslated,true);
 const p=['Clean the cover.',' Inspect the valve.'],q=[{text:'清潔蓋板。'},{text:'檢查閥門。'}];let checks=0;
 assert.equal(composeSemanticChunkDraft(p.join(''),p,q,{current:()=>{if(++checks===2)q[1].text='不檢查閥門。';return true;}}).untranslated,true);
});
test('multi-piece reading rejects added prohibition and reversed protected direction',()=>{
 for(const [s,t] of [
 ['Clean the cover.','不要清潔蓋板。'],
 ['Inspect the valve.','不得檢查閥門。'],
 ['Turn clockwise.','逆時針轉動。'],
 ['Move inward.','向外移動。'],
 ['Move left.','向右移動。']
 ]){
 const parts=[s,' Clean the surface.'];const drafts=[{text:t},{text:'清潔表面。'}];
 assert.equal(composeSemanticChunkDraft(parts.join(''),parts,drafts).untranslated,true,s);
 }
 const parts=['Turn clockwise.',' Clean the surface.'];assert.equal(composeSemanticChunkDraft(parts.join(''),parts,[{text:'順時針轉動。'},{text:'清潔表面。'}]).untranslated,false);
});
test('actual native multiline row is screened as one reading, while separate groups remain pending',async()=>{
 const v=page(1,[]).view;
 const raw={items:[pdfRun('Clean the cover and',40,720,110,true),pdfRun('inspect the valve.',40,707,95,true)]};
 const {section:p}=await extractNativePdfPageText({pg:{rotate:0},raw,view:v,p:1,OPS:{}});
 assert.equal(p.units.length,1);assert.equal(p.units[0].boxes.length,2);
 const d=source(p);d.nativeSourceItemAt=bindNativeItemOwnershipDocument(d.sections,d.fileDigest);
 const section={lines:p.units.map(u=>u.text),result:['清潔蓋板並檢查閥門。'],unresolved:[false]};
 const c=pageCoverage(d,0,section);
 assert.equal(c.rows[0].sourceSemanticGroupProvenance,'native-item-bound');assert.equal(c.rows[0].sourceSemanticGroupReading,'whole-reading-screened');
 assert.equal(c.rows[0].placement,'native-placement-held');
 section.unresolved[0]=true;assert.equal(pageCoverage(d,0,section).rows[0].sourceSemanticGroupReading,'whole-reading-not-proved');
});

test('oriented single-run raw item provenance preserves noOverlay and rejects changed frame/identity',async()=>{
 const directionCases=[[90,[0,10,-10,0,50,100],[0,1,1,0,0,0],800,600],[180,[-10,0,0,-10,120,100],[-1,0,0,1,600,0],600,800],[270,[0,-10,10,0,100,150],[0,-1,-1,0,800,600],800,600],[0,[0,10,-10,0,50,100],[1,0,0,-1,0,800],600,800]];
 for(const [rotation,transform,viewport,width,height] of directionCases){
  const raw={items:[{...pdfRun('Source label.',50,100,30,true),transform:transform.slice()}]};
  const view={rotation,transform:viewport.slice(),width,height,viewBox:[0,0,600,800]};
  const {section}=await extractNativePdfPageText({pg:{rotate:rotation},raw,view,p:1,OPS:{}});
  const proof=nativeItemOwnershipForPage(section);assert.equal(proof?.boundItemCount,1);
  const r=proof.rows[0];assert.equal(r.role,'native-oriented-extraction-source-items-only');assert.equal(r.paintAuthority,false);assert.equal(r.visualOwnership,'unknown');
  assert.equal(section.units[0].boxes[0].noOverlay,true);
  const d=source(section);d.nativeSourceItemAt=bindNativeItemOwnershipDocument(d.sections,d.fileDigest);
  assert.equal(pageCoverage(d,0,output(section)).rows[0].nativeSourceItems.sourceOnly,true);
  assert.equal(pageCoverage(d,0,output(section)).rows[0].placement,'not-assessed');
  raw.items[0].transform[5]+=.125;assert.equal(nativeItemOwnershipForPage(section).rows[0],null);
  raw.items[0].transform[5]-=.125;assert.equal(nativeItemOwnershipForPage(section).rows[0].sourceSHA,r.sourceSHA);
  raw.items[0]={...raw.items[0]};assert.equal(nativeItemOwnershipForPage(section).rows[0],null);
 }
});
test('oriented provenance refuses noncardinal, mirrored, duplicate, and multi-run source without changing extraction',async()=>{
 const view={rotation:90,transform:[0,1,1,0,0,0],width:800,height:600,viewBox:[0,0,600,800]};
 const item=(str,m,eol=true)=>({...pdfRun(str,50,100,30,eol),transform:m});
 for(const raw of [
  {items:[item('Source label.',[1,10,-10,0,50,100])]},
  {items:[item('Source label.',[0,10,10,0,50,100])]},
  {items:[item('Source label.',[0,10,-10,0,900,900])]},
  {items:[item('Source label.',[0,10,-10,0,50,100,false],true)]},
  // Two distinct same-baseline items form one extracted row; no oriented
  // whole-run admission until exact cardinal spacing/group proof exists.
  {items:[item('Source',[0,10,-10,0,50,100],false),item(' label.',[0,10,-10,0,50,100],true)]},
  {items:[item('Source label.',[0,10,-10,0,50,100]),item('Other label.',[0,10,-10,0,50,100])]},
 ]){
  // Independent duplicate strings/positions may still be exact distinct
  // raw identities; only actual duplicate item reference is refused.
  if(raw.items.length>1&&raw.items[0].hasEOL)raw.items[1]=raw.items[0];
  const {section}=await extractNativePdfPageText({pg:{rotate:90},raw,view,p:1,OPS:{}});
  assert.equal(nativeItemOwnershipForPage(section),null);
  assert.ok(section.units.every(u=>u.boxes.every(b=>b.noOverlay)));
 }
});

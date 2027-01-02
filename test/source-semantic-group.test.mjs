import test from 'node:test';
import assert from 'node:assert/strict';
import {readReconstructedFullRawDraftSection} from '../src/native-main-body-projection.mjs';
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
import {extractNativePdfPageText,readNativeRecoveredLegacyOwnerMap,readNativeAuthoredProseUnit} from '../src/native-page-text.mjs';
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

import {completeParagraphParts,completeParagraphSentences,translateNativeContinuedParagraph,continuedParagraphReadingCurrent} from '../src/source-semantic-group.mjs';
const paragraphLines=[
 'The red cover remains on the table throughout this procedure. The gray tray',
 'holds the clean parts in a separate area near the table. The yellow box is used',
 'to identify the prepared parts during the visual inspection. The blue tag',
 'indicates that the parts have not yet been checked. The white label lists the',
 'approved part numbers and is visible from the front. Before moving the cover,',
 'make sure that the tray remains stable and the alignment mark is clearly visible',
 'from the front of the table. The light remains on until the meter reads 5 V.'
];
async function continuedFixture(mutate=()=>{}){
 const v=page(1,[]).view,raw={items:paragraphLines.map((s,i)=>pdfRun(s,40,720-i*13,400,true))};
 mutate(raw,v);
 const {section:current}=await extractNativePdfPageText({pg:{rotate:0},raw,view:v,p:1,OPS:{}});
 // These existing contracts exercise the retained old reading-only pipeline
 // against its actual old source projection, not a reintroduced six-line cap
 // in the current native extractor.
 const map=readNativeRecoveredLegacyOwnerMap(raw,current),p=map?.current()?map.legacy:current;
 const d=source(p);d.nativeSourceItemAt=bindNativeItemOwnershipDocument(d.sections,d.fileDigest);
 return {d,p,current,groups:nativeSemanticGroupsForPage(d,0).filter(g=>g.role==='native-continued-paragraph')};
}
test('closed native paragraph runs cross only exact same-column six-line source cap; group translation never overwrites physical rows',async()=>{
 const {d,p,current,groups}=await continuedFixture();
 assert.equal(current.units.length,1,'current actual extractor retains one complete authored owner');
 assert.equal(current.units[0].text,paragraphLines.join(' '));
 assert.equal(readNativeAuthoredProseUnit(current,current.units[0])?.current(),true);
 assert.equal(groups.length,1);const g=groups[0];assert.deepEqual(g.members,[{page:1,ordinal:0},{page:1,ordinal:1}]);assert.equal(g.sourceProvenance,'native-item-bound');
 assert.equal(g.source,paragraphLines.join(' '));assert.equal(p.units.length,2);assert.deepEqual(p.units.map(u=>u.boxes.length),[6,1]);
 const parts=completeParagraphParts(g.source);assert.ok(parts);assert.equal(parts.join(''),g.source);assert.deepEqual(parts,[g.source]);
 const target='紅色蓋板在整個程序期間留在桌上。灰色托盤將乾淨的零件放在桌旁的獨立區域。黃色盒子用於目視檢查時辨識已準備的零件。藍色標籤表示零件尚未檢查。白色標籤列有核准料號，從前方可看見。移動蓋板之前，請確認托盤保持穩定，並可從桌子前方清楚看見對位標記。指示燈持續亮著，直到電表讀值為 5 V。';
 assert.equal(parts.length,1,'synthetic complete paragraph has one bounded local request');
 let calls=0,live=true;
 const reading=await translateNativeContinuedParagraph(g,d,{current:()=>live,translate:async part=>{calls++;assert.equal(part,g.source);return {text:target};}});
 assert.ok(reading);assert.equal(calls,1);assert.equal(reading.text,target);assert.equal(reading.paintAuthority,false);assert.equal(reading.automaticMemory,false);assert.ok(p.units.every(u=>u.tr===null));
 assert.equal(continuedParagraphReadingCurrent(reading,d),true);live=false;assert.equal(continuedParagraphReadingCurrent(reading,d),false);live=true;assert.equal(continuedParagraphReadingCurrent(reading,d),false);
 for(const bad of [target.replace('之前','之後'),target.replace('直到電表讀值為','電表讀值為'),target.replace('尚未檢查','已檢查'),target.replace('5 V','5 A')]){
  assert.equal(await translateNativeContinuedParagraph(g,d,{current:()=>true,translate:async()=>({text:bad})}),null);
 }
 const negated='Never move the cover before checking the valve. Keep the light on until completion.';
 assert.ok(completeParagraphParts(negated));
 assert.equal(completeParagraphParts('Never move the cover before'),null);
 assert.equal(completeParagraphParts('checking the valve.'),null);
 assert.equal(completeParagraphParts('A '+('word '.repeat(120))+'end.'),null,'not an admitted paragraph-start role, independent of length');
});
test('continued source refuses cross-column, distant page/heading, foreign font and unmatched native ownership',async()=>{
 for(const mutate of [
  raw=>raw.items[6].transform[4]+=240,
  raw=>raw.items[6].transform[5]-=50,
  raw=>raw.items[6].str='2. Inspect the valve.',
  raw=>raw.items[6].fontName='Foreign',
  raw=>raw.items[6].str='A new independent paragraph starts here.',
  raw=>raw.items[6].str='from the front of the table',
 ]){
  const {groups}=await continuedFixture(mutate);assert.equal(groups.length,0);
 }
 const {d,p,groups}=await continuedFixture();const g=groups[0];assert.ok(g);
 const prior=p.units[1].boxes[0].styleRuns[0].fontName;p.units[1].boxes[0].styleRuns[0].fontName='foreign';assert.equal(nativeSemanticGroupCurrent(g,d),false);p.units[1].boxes[0].styleRuns[0].fontName=prior;
 delete d.nativeSourceItemAt;assert.equal(nativeSemanticGroupsForPage(d,0).some(x=>x.role==='native-continued-paragraph'),false);
 const a=page(1,[unit(...paragraphLines.slice(0,6).map((s,i)=>box(s,40,130-i*13,400)))]),b=page(2,[unit(box(paragraphLines[6],40,730,400))]);assert.equal(nativeSemanticGroupsForPage(source(a,b),0).some(x=>x.role==='native-continued-paragraph'),false);
});

test('actual app shared grouped reader schedules complete source once, never publishes members as native or learned target',async()=>{
 const {readFile}=await import('node:fs/promises'),app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
 const start=app.indexOf('async function paragraphDraft(u,lane)'),end=app.indexOf('async function resolveDraft(u,lane)',start);
 assert.ok(start>=0&&end>start);
 const {d,p,groups}=await continuedFixture(),group=groups[0],members=p.units;
 const {captureDocumentSourceContext,captureImageCoverageContext,pageSourceContextCurrent}=await import('../src/upload-coverage.mjs');
 const {captureAutomaticMemberMemory,serializeAutomaticMemory}=await import('../src/automatic-translation-memory.mjs');
 const {commitContinuedParagraphReading,currentApprovedCommittedParagraphReading}=await import('../src/source-semantic-group.mjs');
 const {nativeParagraphMemberEstablished,splitLong,renderText:actualRender}=await import('../src/core.mjs');
 const revision=['exact'],token=captureImageCoverageContext(d,1,revision,captureDocumentSourceContext(d)),terms=new Map();assert.ok(token);
 const target='紅色蓋板在整個程序期間留在桌上。灰色托盤將乾淨的零件放在桌旁的獨立區域。黃色盒子用於目視檢查時辨識已準備的零件。藍色標籤表示零件尚未檢查。白色標籤列有核准料號，從前方可看見。移動蓋板之前，請確認托盤保持穩定，並可從桌子前方清楚看見對位標記。指示燈持續亮著，直到電表讀值為 5 V。';
 const run=new Function('bindings', 'const {paragraphByUnit,paragraphPromises,coverageRevision,j,signal,coverageDoc,index,s,automaticRevision,terms,batchTerms,batchSession,batchSessionState,paragraphMemory,paragraphMemoryStamp,captureAutomaticMemberMemory,serializeAutomaticMemory,pageSourceContextCurrent,alternatePageContext,paragraphBlocked,currentAutomaticHit,nativeParagraphMemberEstablished,splitLong,completeParagraphParts,completeParagraphSentences,noteImmediateSemanticComparison,translateNativeContinuedParagraph,maintenance,renderText,translateDraft,requestMeta,renderContext,acceptsApprovedEtchText,acceptsApprovedBrandText,memoryOption,logicalGroupSourceBlocked,lookupVerifiedContextualGroupMemory}=bindings;let automaticMemory=bindings.automaticMemory;const historicalDraftPage=null;'+app.slice(start,end)+'return {draft:paragraphDraft,replaceMemory:value=>{automaticMemory=value;}};');
 let calls=0,automaticHits=0,blocked=false;const memory=[];
 const bindings={paragraphByUnit:new Map(members.map(u=>[u,{group,members}])),paragraphPromises:new Map(),coverageRevision:()=>revision,j:{doc:d},signal:{aborted:false},coverageDoc:d,index:0,s:p,automaticRevision:revision.slice(),terms,batchTerms:'[]',batchSession:undefined,batchSessionState:'null',automaticMemory:memory,paragraphMemory:memory,paragraphMemoryStamp:serializeAutomaticMemory(memory),serializeAutomaticMemory,captureAutomaticMemberMemory,pageSourceContextCurrent,alternatePageContext:token,paragraphBlocked:()=>blocked,nativeParagraphMemberEstablished,splitLong,completeParagraphParts,completeParagraphSentences,noteImmediateSemanticComparison:()=>{},currentAutomaticHit:async()=>{automaticHits++;return blocked?{text:'已核對'}:null;},translateNativeContinuedParagraph,maintenance:false,renderText:async(part,_terms,call)=>{calls++;assert.equal(part,group.source);await call(part,'primary');return {text:target};},translateDraft:async()=>null,requestMeta:()=>({}),renderContext:{},acceptsApprovedEtchText:()=>true,acceptsApprovedBrandText:()=>true,memoryOption:{checkbox:{checked:false}}};
 let parallelReader;
 const priorHit=bindings.currentAutomaticHit;
 bindings.currentAutomaticHit=async u=>{if(automaticHits===0)parallelReader.replaceMemory([{key:'b'.repeat(64),translation:'無關內容'}]);return priorHit(u);};
 parallelReader=run(bindings);
 const {draft,replaceMemory}=parallelReader,values=await Promise.all(members.map(u=>draft(u,0)));
 assert.equal(calls,1);assert.equal(automaticHits,2);assert.equal(values[0].nativeParagraph,values[1].nativeParagraph);
 assert.ok(values.every(x=>x.a.text===x.u.text&&x.a.untranslated&&x.a.sourceOnlyCandidate&&x.nativeParagraph.paintAuthority===false));
 assert.ok(p.units.every(u=>u.tr===null));
 assert.equal(values[0].paragraphCurrent(),true);
 const reading=values[0].nativeParagraph,body={label:'PDF',lines:members.map(u=>u.text),result:members.map(u=>u.text),unresolved:members.map(()=>true)};
 bindings.j.sections=[body];
 const sr=app.slice(app.indexOf('const nativeParagraphReadings=new WeakMap();'),app.indexOf('function card(s,j=null)'));
 const view=new Function('continuedParagraphReadingCurrent','nativeSemanticGroupCurrent','document',sr+'return {nativeParagraphSection,nativeParagraphReadings,nativeParagraphObservation,nativeParagraphAttempts,appendNativeParagraphObservation};')(continuedParagraphReadingCurrent,nativeSemanticGroupCurrent,{createElement:tag=>({tag,dataset:{},children:[],append(...nodes){this.children.push(...nodes);}})});
 assert.ok(commitContinuedParagraphReading(reading,d,values[0].paragraphReadCurrent));view.nativeParagraphReadings.set(body,Object.freeze([reading]));
 const {bindNativeParagraphPhysicalReading,nativeParagraphPhysicalReadingCurrent}=await import('../src/native-paragraph-physical-runtime.mjs');
 const {committedContinuedParagraphReadingCurrent}=await import('../src/source-semantic-group.mjs');assert.equal(committedContinuedParagraphReadingCurrent(reading,d),true);assert.equal(currentApprovedCommittedParagraphReading(reading,d,1),null,'screened model draft never becomes independently approved');
 const {currentCommittedNativeWholeCandidate}=await import('../src/source-semantic-group.mjs');
 const wholeCandidate=currentCommittedNativeWholeCandidate(reading,d,1);assert.ok(wholeCandidate);assert.deepEqual(wholeCandidate.ordinals,[0,1]);assert.equal(wholeCandidate.target,target);assert.equal(currentCommittedNativeWholeCandidate({...reading},d,1),null);assert.equal(currentCommittedNativeWholeCandidate(reading,d,2),null);
 const {captureOrdinaryVisualReadingBody}=await import('../src/ordinary-archive-body.mjs');
 const projected=captureOrdinaryVisualReadingBody({doc:d,page:1,body,readings:[reading],current:()=>true});assert.ok(projected?.current());assert.equal(projected.effective.result[0],target);assert.equal(projected.effective.result[1],'');assert.deepEqual(projected.effective.unresolved,[false,false]);assert.equal(projected.automaticStore,false);assert.equal(projected.paintAuthority,false);assert.deepEqual(body.unresolved,[true,true]);
 assert.equal(captureOrdinaryVisualReadingBody({doc:d,page:1,body,readings:[{...reading}],current:()=>true}),null);
 const {ordinaryVisualPageComplete}=await import('../src/ordinary-visual-completion.mjs'),visual={page:1,current:()=>true,rows:[{rowId:0,memberOrdinals:[0,1],source:group.source,translation:target,boxes:[[10,10,20,20]]}],layout:[],overflow:[]};assert.equal(ordinaryVisualPageComplete(visual,projected.effective,{lines:[],result:[]}),true);assert.equal(ordinaryVisualPageComplete({...visual,rows:[]},projected.effective,{lines:[],result:[]}),false);
 const {sealTranslationAssociationPage,currentNativeWholeContextualLearningRows}=await import('../src/translation-time-association.mjs');
 const rows=members.map(unit=>({unit,source:unit.orig,target:unit.orig,disposition:'untranslated'}));
 assert.equal(await sealTranslationAssociationPage({doc:d,section:p,entry:body,rows,token,revision,readRevision:()=>revision,current:()=>true,verify:async()=>false,committedReadings:[reading]}),true);
 const candidates=currentNativeWholeContextualLearningRows(d,body,1);assert.equal(candidates.length,1);assert.equal(candidates[0].approved,false);assert.equal(candidates[0].target,target);
 assert.deepEqual(currentNativeWholeContextualLearningRows(d,{...body},1),[]);
 const {prepareVerifiedContextualGroupLearning}=await import('../src/verified-contextual-memory.mjs');
 const {detectDocumentProfile}=await import('../src/document-profile.mjs'),{maintenanceContext}=await import('../src/translation-quality.mjs');
 const all=members.map(u=>u.orig),profile=detectDocumentProfile(d.sections);
 const candidateInput={doc:d,page:1,ordinals:wholeCandidate.ordinals,source:group.source,profile,terms,context:{nativeDocumentRef:d,nativeSectionRef:p,nativePageUnits:members,nativePageView:p.view,nativePageRotation:p.view.rotation,documentDigest:d.fileDigest,sourcePage:1,nativePageLines:all,nativeDocumentLines:all,nativeAdjacentPageLines:{prev:null,next:null},maintenanceContext:maintenanceContext(all),documentMaintenanceContext:maintenanceContext(all)},sourceProof:token,readRevision:()=>revision,current:()=>true,blocked:()=>false};
 assert.equal(await prepareVerifiedContextualGroupLearning(candidateInput,{body,target}),null,'screened unknown whole target never becomes durable without independent semantic verification');
 assert.equal(await prepareVerifiedContextualGroupLearning({...candidateInput,ordinals:[1,0]},{body,target}),null);
 assert.equal(await prepareVerifiedContextualGroupLearning(candidateInput,{body:{...body},target}),null);


 d.prepareNativeParagraphReadingSource=()=>null; // The source-only binder is tested at the actual app commit seam, without rendering.
 const actualPhysical=new Function('continuedParagraphReadingCurrent','bindNativeParagraphPhysicalReading','nativeParagraphPhysicalReadingCurrent',sr+'return {nativeParagraphReadings,registerNativeParagraphPhysicalReadings,nativeParagraphPhysicalReadingsFor};')(continuedParagraphReadingCurrent,bindNativeParagraphPhysicalReading,nativeParagraphPhysicalReadingCurrent);
 actualPhysical.nativeParagraphReadings.set(body,Object.freeze([reading]));actualPhysical.registerNativeParagraphPhysicalReadings(bindings.j,body);
 const [physical]=actualPhysical.nativeParagraphPhysicalReadingsFor(bindings.j,body);assert.equal(nativeParagraphPhysicalReadingCurrent(physical),true);assert.equal(physical.paintAuthority,false);
 body.result[0]='foreign';assert.equal(nativeParagraphPhysicalReadingCurrent(physical),false);body.result[0]=body.lines[0];assert.equal(nativeParagraphPhysicalReadingCurrent(physical),false);
 assert.match(app,/j.sections.push\(entry\);prepareCommittedImagePreview\(j,i\);\s*registerNativeParagraphPhysicalReadings\(j,entry\);[\s\S]{0,450}publishCurrentNativePageCompletion\(j,s.p\);\s*observeBodyCommitPhase\('page-completion-end',s\.p\);\s*scheduleOrdinaryVisualCompletion\(j\);readyFigures\?\.notify\(j\);\s*observeBodyCommitPhase\('figures-notified',s\.p\);\s*if\(associationToken&&drafts.some\(d=>d.localObservedFresh===true\)\)await collectLocalObservedBodyDrafts\(j,associationDoc,s,entry,drafts,associationToken\);/u);
 assert.ok(view.nativeParagraphSection(bindings.j,body)?.current());
 view.nativeParagraphAttempts.set(body,Object.freeze([{group,reading,current:values[0].paragraphReadCurrent}]));
 assert.deepEqual(view.nativeParagraphObservation(bindings.j,body),[{members:[{page:1,ordinal:1},{page:1,ordinal:2}],status:'whole-reading-screened',source:group.source,target}]);
 view.nativeParagraphAttempts.set(body,Object.freeze([{group,reading:null,current:values[0].paragraphReadCurrent}]));
 assert.equal(view.nativeParagraphObservation(bindings.j,body)[0].status,'whole-reading-held');
 assert.equal(view.nativeParagraphObservation(bindings.j,body)[0].target,null);
 body.result[0]='foreign';assert.deepEqual(view.nativeParagraphObservation(bindings.j,body),[{members:[{page:1,ordinal:1},{page:1,ordinal:2}],status:'whole-reading-unbound',source:null,target:null}]);body.result[0]=body.lines[0];assert.equal(view.nativeParagraphObservation(bindings.j,body)[0].status,'whole-reading-unbound');
 view.nativeParagraphAttempts.set(body,Object.freeze([{group,reading,current:values[0].paragraphReadCurrent}]));
 const after=[{key:'b'.repeat(64),translation:'無關內容'}];replaceMemory(after);
 assert.equal(values[0].paragraphCurrent(),true);
 assert.equal(view.nativeParagraphSection(bindings.j,body)?.section.result[0],target);
 // Execute the actual reading-export handler and actual native supplemental
 // selector together. The projection callback is controlled here so this
 // tests only routing (the source authority and projection have separate
 // native fixtures), including its current and unavailable transitions.
 assert.equal(view.nativeParagraphSection(bindings.j,body,{excludeSingleton:true,excludedRecords:[reading]}),null);
 assert.equal(view.nativeParagraphSection(bindings.j,body,{excludeSingleton:true,excludedRecords:[]})?.section.result[0],target);
 const handlerStart=app.indexOf("$('reading').onclick=async()=>"),handlerEnd=app.indexOf("$('overflow').onclick=",handlerStart);
 assert.ok(handlerStart>=0&&handlerEnd>handlerStart);
 const unrelated={label:'other',lines:['other'],result:['other']},singleton={label:'singleton',lines:['third'],result:['third']};
 const exportJob={...bindings.j,file:{name:'fixture.pdf'},sections:[body,unrelated,singleton]};
 let projectionLive=true,projectionAvailable=true,exported=null;
 const projection={records:[reading],result:[target,''],current:()=>projectionLive};
 const flags=[];
 const selector=(job,row,options)=>{
   flags.push({row,options});
   if(row===body)return view.nativeParagraphSection(job,row,options);
   if(row===unrelated&&options.excludeSingleton)return {current:()=>true,section:{...row,result:['獨立補充']}};
   if(row===singleton&&options.singletonOnly)return {current:()=>true,section:{...row,result:['獨立單列']}};
   return null;
 };
 const controls={reading:{}};
 new Function('$','current','awaitingImages','finished','ocrReady','reconstructedBodySection','mainBodyProjection','crossMainNeighbor','crossMainPair','readCrossPageMainProjection','nativeParagraphSection','reviewedCrossPageSection','save','makeExport','translatedName','keepImageReading','repairCard','readReconstructedFullRawDraftSection','freshRotatedDisplayRow',app.slice(handlerStart,handlerEnd))(
   id=>controls[id],exportJob,()=>false,()=>true,()=>true,async()=>null,(rowJob,row)=>rowJob===exportJob&&row===body&&projectionAvailable?projection:null,
   ()=>null,()=>null,()=>null,selector,()=>null,()=>{},(_name,sections)=>{exported=sections;return '';},()=>'',()=>true,x=>x,readReconstructedFullRawDraftSection,()=>null);
 async function checkReadingExport(live,available){
   projectionLive=live;projectionAvailable=available;flags.length=0;exported=null;
   await controls.reading.onclick();
   assert.ok(exported);
   assert.equal(exported.length,live&&available?5:6);
   assert.deepEqual(exported[0].result,live&&available?projection.result:body.result);
   assert.equal(exported.flatMap(s=>s.result).filter(x=>x===target).length,1,'whole target is visible exactly once');
   assert.equal(exported.flatMap(s=>s.result).filter(x=>x==='獨立補充').length,1,'unrelated supplemental reading retained');
   assert.equal(exported.flatMap(s=>s.result).filter(x=>x==='獨立單列').length,1,'singleton reading retained');
   assert.equal(flags.find(x=>x.row===body&&x.options.excludeSingleton).options.excludedRecords,live&&available?projection.records:null);
   assert.ok(flags.some(x=>x.row===body&&x.options.singletonOnly));
 }
 await checkReadingExport(true,true);
 await checkReadingExport(false,true);
 await checkReadingExport(false,false);

 blocked=true;const stale=view.nativeParagraphObservation(bindings.j,body);assert.deepEqual(stale,[{members:[{page:1,ordinal:1},{page:1,ordinal:2}],status:'whole-reading-stale',source:group.source,target:null}]);assert.equal(view.nativeParagraphSection(bindings.j,body),null);assert.deepEqual(view.nativeParagraphObservation(bindings.j,body),stale,'redraw retains attempted stale marker');
 const redraw={children:[],append(...nodes){this.children.push(...nodes);}};
 view.appendNativeParagraphObservation(redraw,bindings.j,body);
 assert.equal(redraw.children.length,1);
 assert.equal(redraw.children[0].dataset.nativeParagraphObservation,'whole-reading-stale');
 assert.equal(redraw.children[0].children.length,1);
 assert.equal(redraw.children[0].children[0].textContent,group.source);
 assert.equal(redraw.children[0].children.some(n=>n.dataset.nativeParagraphTarget),false);
 blocked=false;assert.equal(view.nativeParagraphSection(bindings.j,body),null);assert.deepEqual(view.nativeParagraphObservation(bindings.j,body),stale,'revoked attempt cannot return after terms ABA');
 replaceMemory(memory);bindings.paragraphPromises.clear();blocked=true;assert.equal(await draft(members[0],0),undefined);assert.equal(calls,1);
 // A real core deterministic alignment reading defeats the prior group-first
 // selection even though physical lines look like a continuation.
 const alignment='two pre-alignment marks are located 10 mm apart near the corners of the wafer. They are used to pre-align the wafer to the wafer stage.';
 const aligned=await continuedFixture(raw=>{raw.items[6]=pdfRun(alignment,40,720-6*13,400,true);raw.items.splice(7);});
 assert.equal(aligned.groups.length,1);const member=aligned.p.units[1];assert.equal(member.text,alignment);
 const alignmentContext={nativePageLines:aligned.p.units.map(u=>u.text)};
 const canonical=await actualRender(alignment,terms,()=>{throw Error('unexpected provider');},alignmentContext);
 assert.equal(canonical.text,'兩個預對位標記相距 10 mm，位於晶圓的角落附近，用來將晶圓預對位至晶圓載台。');
 assert.equal(await nativeParagraphMemberEstablished(alignment,terms,alignmentContext),true);
 const alignedToken=captureImageCoverageContext(aligned.d,1,revision,captureDocumentSourceContext(aligned.d));
 assert.ok(alignedToken);
 const alignedBindings={...bindings,paragraphByUnit:new Map(aligned.p.units.map(u=>[u,{group:aligned.groups[0],members:aligned.p.units}])),paragraphPromises:new Map(),
   j:{doc:aligned.d},coverageDoc:aligned.d,s:aligned.p,alternatePageContext:alignedToken,paragraphBlocked:()=>false,currentAutomaticHit:async()=>null,
   renderContext:alignmentContext};
 const alignedRun=run(alignedBindings);assert.deepEqual(await Promise.all(aligned.p.units.map(u=>alignedRun.draft(u,0))),[undefined,undefined]);
 assert.equal(calls,1);
 assert.match(app,/if\(readings.length\)nativeParagraphReadings.set\(entry,Object.freeze\(readings\)\)/);
 // Current workflow no longer exposes the old optional general collection
 // switch. The actual proposal gate requires a newly verified procedure,
 // exact ordinary scope, absent earlier memory, and active memory. The
 // grouped source-only members above must never enter this generic route.
 const guard=app.match(/if\((!isOfficeSourceDocument\(j\.doc\)[\s\S]+?memoryOption\.checkbox\.checked)\)\s*offerAutomaticProposal/);
 assert.ok(guard,'actual automatic verified procedure proposal gate');
 const eligible=new Function('a','j','memoryOption','remembered','builtinText','autoHit','isOfficeSourceDocument','return '+guard[1]);
 const j={doc:d,automaticScope:'fab:synthetic'},memoryOption={checkbox:{checked:true}};
 const admits=(a,options={})=>Boolean(eligible(a,options.j??j,options.memoryOption??memoryOption,options.remembered??null,options.builtinText??null,options.autoHit??null,()=>options.office===true));
 assert.equal(admits({verifiedProcedure:true}),true);
 for(const value of values)assert.equal(admits(value.a),false,'actual grouped source-only member may not become generic verified learning');
 for(const a of [{},{verifiedProcedure:false,sourceOnlyCandidate:true},{verifiedProcedure:true,pageBoundRecovery:true},{verifiedProcedure:true,review:true},{verifiedProcedure:true,issue:'held'}])assert.equal(admits(a),false);
 const yes={verifiedProcedure:true};assert.equal(admits(yes,{j:{doc:d}}),false);assert.equal(admits(yes,{memoryOption:{checkbox:{checked:false}}}),false);assert.equal(admits(yes,{office:true}),false);
 for(const k of ['remembered','builtinText','autoHit'])assert.equal(admits(yes,{[k]:'既有核對'}),false);
 // Actual contextual path retains independently verified whole relations
 // while source-only member candidates require their own complete proof.
 const enabledStart=app.indexOf('function contextualLearningEnabled(job)'),enabledEnd=app.indexOf('async function collectCommittedContextualPage',enabledStart);assert.ok(enabledStart>=0&&enabledEnd>enabledStart);
 const contextual=new Function('fullSopOffline','syntheticPublic','memoryOption','cancelled','jobs',app.slice(enabledStart,enabledEnd)+'return contextualLearningEnabled;');
 const job={doc:{renderComparison:true}};assert.equal(contextual(false,false,memoryOption,false,[job])(job),true);assert.equal(contextual(false,false,{checkbox:{checked:false}},false,[job])(job),false);
 assert.equal(contextual(false,true,memoryOption,false,[job])(job),false);assert.equal(contextual(false,false,memoryOption,false,[])(job),false);

});

test('one synchronous current paragraph proof reads each complete native page snapshot and owner only once',async()=>{
 const {d,p,groups}=await continuedFixture(),g=groups[0];assert.ok(g);
 // Descriptor observation is passive and synchronous. Count the full page
 // reads on the actual helper, never mock source proof or accept stale data.
 const descriptor=Object.getOwnPropertyDescriptor;let pageViewReads=0;
 Object.getOwnPropertyDescriptor=function(obj,key){if(obj===p&&key==='view')pageViewReads++;return descriptor(obj,key);};
 try{assert.equal(nativeSemanticGroupCurrent(g,d),true);}
 finally{Object.getOwnPropertyDescriptor=descriptor;}
 assert.equal(pageViewReads,2,'one page snapshot and one complete owner read only');
 const box=p.units[1].boxes[0],before=box.x;
 box.x+=1;assert.equal(nativeSemanticGroupCurrent(g,d),false);box.x=before;
 assert.equal(nativeSemanticGroupCurrent(g,d),true,'fresh synchronous proof must recompute, not cache across calls');
});

test('failed closed multi-sentence chunk is repaired without repeating good chunks or exposing English',async()=>{
 const {repairSemanticChunkDraft}=await import('../src/source-semantic-group.mjs');
 const parts=['Clean the cover.',' Inspect the valve. Set the value to 5 V.'],source=parts.join('');
 const good={text:'清潔蓋板。',verifiedProcedure:true},bad={text:parts[1],untranslated:true};
 assert.equal(composeSemanticChunkDraft(source,parts,[good,bad]).untranslated,true);
 const seen=[];
 const out=await repairSemanticChunkDraft(source,parts,[good,bad],{async translate(part){seen.push(part.trim());return {text:part.includes('Inspect')?'檢查閥門。':'將數值設為 5 V。'};}});
 assert.deepEqual(seen,['Inspect the valve.','Set the value to 5 V.']);assert.equal(out.untranslated,false);assert.equal(out.verifiedProcedure,false);assert.match(out.text,/清潔蓋板。.*檢查閥門。.*將數值設為 5 V。/u);
});
test('closed chunk retry does not invent or accept loss of protected units or stale source',async()=>{
 const {repairSemanticChunkDraft}=await import('../src/source-semantic-group.mjs');
 const parts=['Clean the cover.',' Inspect the valve. Set the value to 5 V.'],source=parts.join(''),good={text:'清潔蓋板。'},bad={text:parts[1],untranslated:true};
 for(const mode of ['bad-unit','stale']){
  let current=true;const out=await repairSemanticChunkDraft(source,parts,[good,bad],{current:()=>current,async translate(part){if(mode==='stale')current=false;return {text:part.includes('Inspect')?'檢查閥門。':'將數值設為 5 A。'};}});
  assert.equal(out.untranslated,true);
 }
 let calls=0;const out=await repairSemanticChunkDraft('Before removing the cover, isolate power.',['Before removing the',' cover, isolate power.'],[{untranslated:true},{untranslated:true}],{async translate(){calls++;return {text:'不安全的片段'};}});assert.equal(calls,0);assert.equal(out.untranslated,true);
});

test('primary long paragraph plan preserves every closed sentence without arbitrary character splits',async()=>{
 const {completeParagraphSentences,completeParagraphParts}=await import('../src/source-semantic-group.mjs');
 const s=['Inspect the protective cover and confirm the mounting surface remains dry before beginning the maintenance operation.','Verify the pressure shown on the display and compare it against the approved value in the maintenance instruction.','Clean the exposed surface with a lint-free wipe and do not change the position of the aligned assembly.','Check the valve and confirm that all connections are secure without applying additional force to the fitting.','Record the observed value in the maintenance record before returning the equipment to the approved condition.','Remove the protective cover only after the authorized inspection has been completed and all conditions are confirmed.'].join(' ');
 assert.ok(s.length>550);const plan=completeParagraphSentences(s);assert.ok(plan.length>completeParagraphParts(s).length);assert.equal(plan.join(''),s);assert.equal(plan.length,6);assert.ok(plan.every(x=>x.trim().endsWith('.')));
 const app=await (await import('node:fs/promises')).readFile(new URL('../src/app.mjs',import.meta.url),'utf8');assert.doesNotMatch(app,/source\.length>550\?completeParagraphSentences/);assert.match(app,/completeParagraphSentences\(source\)\?\?\[source\]/);assert.match(app,/if\(!wholeEngine&&a\.untranslated&&!pieces\.some\(isMarianBudgetHold\)\)a=await repairSemanticChunkDraft/);
});

test('hanging short ordered steps need exact sequential source, font and physical lines; no reviewed relation means no group provider',async()=>{
 async function fixture(mutate=()=>{}){
  const v=page(1,[]).view,raw={items:[pdfRun('Procedure overview.',40,740,110,true),pdfRun('a. Start the prepared equipment only after confirming the pressure',100,700,400,true),pdfRun('is within the permitted range.',118,687,155,true),pdfRun('b. Inspect the panel.',100,674,150,true)]};
  mutate(raw);
  const {section:p}=await extractNativePdfPageText({pg:{rotate:0},raw,view:v,p:1,OPS:{}}),d=source(p);d.nativeSourceItemAt=bindNativeItemOwnershipDocument(d.sections,d.fileDigest);
  return {d,p,groups:nativeSemanticGroupsForPage(d,0,{includeReviewedShortSteps:true}).filter(g=>g.role==='native-reviewed-short-step')};
 }
 const {d,p,groups}=await fixture();assert.equal(groups.length,1);const g=groups[0];assert.deepEqual(g.members.map(m=>m.ordinal),[1,2]);assert.equal(g.sourceProvenance,'native-item-bound');
 assert.equal(nativeSemanticGroupsForPage(d,0).some(g=>g.role==='native-reviewed-short-step'),false);
 let provider=0;assert.equal(await translateNativeContinuedParagraph(g,d,{current:()=>true,translate:async()=>{provider++;return null;}}),null);assert.equal(provider,0);assert.ok(p.units.every(u=>u.tr===null));
 for(const mutate of [raw=>{raw.items[2].transform[4]+=100;},raw=>{raw.items[2].transform[5]-=35;},raw=>{raw.items[2].fontName='Foreign';},raw=>{raw.items[2].str='2. Inspect another panel.';},raw=>{raw.items[2].str='is within the permitted range';},raw=>{raw.items[3].str='d. Inspect the panel.';}])assert.equal((await fixture(mutate)).groups.length,0);
 p.units[2].boxes[0].styleRuns[0].fontName='foreign';assert.equal(nativeSemanticGroupCurrent(g,d),false);
});

test('reviewed standalone lexical boundary accepts original unpunctuated imperative or printed bullet only with strict whole-source evidence',async()=>{
 const {screenClosedSourceOnlyDraft,screenReviewedStandaloneSourceOnlyDraft}=await import('../src/source-semantic-group.mjs');
 const source='If time allows, place the part in the oven for 4 hours',target='若時間允許，將零件放入烤箱中 4 小時。';
 assert.equal(screenClosedSourceOnlyDraft(source,target),false);
 assert.equal(screenReviewedStandaloneSourceOnlyDraft(source,target),true);
 assert.equal(screenReviewedStandaloneSourceOnlyDraft(source,'將零件放入烤箱中 4 小時。'),false);
 assert.equal(screenReviewedStandaloneSourceOnlyDraft(source,'若時間允許，將零件放入烤箱中 5 小時。'),false);
 assert.equal(screenReviewedStandaloneSourceOnlyDraft('o Clean and maintain the pad.','o 清潔並維護研磨墊。'),true);
 for(const bad of ['Use the pad with','Use the pad because','Use the pad and','Using the pad,','x Clean the pad.','The pad and the cover','The user is ready because'])assert.equal(screenReviewedStandaloneSourceOnlyDraft(bad,'清潔研磨墊。'),false,bad);
});

test('explicit original not-able-to inability has exact operational polarity rather than a false missing-language hold',async()=>{
 const {conditionScreen}=await import('../src/whole-source-operational-screen.mjs');
 assert.equal(conditionScreen('Not able to remove the residue','無法去除殘留物'),true);assert.equal(conditionScreen('Not able to remove the residue','未能去除殘留物'),true);assert.equal(conditionScreen('Not able to remove the residue','不得去除殘留物'),false);
 assert.equal(conditionScreen('Not able to remove the residue','去除殘留物'),false);
 assert.equal(conditionScreen('Able to remove the residue','無法去除殘留物'),false);
 assert.equal(conditionScreen('Do not remove the residue','去除殘留物'),false);
});

test('conditional lexical inability is paired across the same original sentence and numeric clause',async()=>{
 const {conditionScreen}=await import('../src/whole-source-operational-screen.mjs');
 const a='If you cannot find a 15 mm clamp, ask staff. Check the bracket.',b='如果找不到 15 mm 夾具，請詢問工作人員。檢查支架。';
 assert.equal(conditionScreen(a,b),true);
 assert.equal(conditionScreen("If we can't find an adapter, ask staff.",'若我們找不到轉接器，請詢問工作人員。'),true);
 assert.equal(conditionScreen('If you cannot find a 15 mm clamp you will need to contact staff.','如果找不到 15 mm 夾具，須聯絡工作人員。'),true);
 assert.equal(conditionScreen('If you cannot find a 15 mm clamp contact staff.','如果找不到 15 mm 夾具，須聯絡工作人員。'),false);
 assert.equal(conditionScreen('If you cannot find a 15 mm clamp you will need to contact staff.','如果找不到 15 mm 夾具，聯絡工作人員。'),false);
 assert.equal(conditionScreen('If you cannot find a 15 mm clamp you will need to ask what you must select.','如果找不到 15 mm 夾具，須詢問如何選擇。'),false);
 for(const bad of [
  '如果找到 15 mm 夾具，請詢問工作人員。檢查支架。',
  '如果找到 15 mm 夾具，請詢問工作人員。找不到支架。',
  '找不到 15 mm 夾具。如果有人在這裡，請詢問工作人員。檢查支架。',
  '如果找不到 16 mm 夾具，請詢問工作人員。檢查支架。',
  '如果找不到夾具，請詢問 15 mm 工作人員。檢查支架。',
  '如果找不到 15 mm 夾具，不能詢問工作人員。檢查支架。',
  '如果找不到 15 mm 夾具，請詢問工作人員。找不到支架。',
  '如果找不到 15 mm 夾具，找不到工作人員。檢查支架。'
 ])assert.equal(conditionScreen(a,bad),false);
 assert.equal(conditionScreen('If you cannot remove the pad, ask staff.','如果找不到墊片，請詢問工作人員。'),false);
 assert.equal(conditionScreen('If you cannot find a clamp and must not open the lid, ask staff.','如果找不到夾具且不能打開蓋子，請詢問工作人員。'),false);
 assert.equal(conditionScreen('If you cannot find a clamp, ask staff.','如果無法找到夾具，請詢問工作人員。'),true);
});

test('exact printed brand order canonicalizes only registered brand casing',async()=>{
 const {exactBrandOrder}=await import('../src/whole-source-operational-screen.mjs');
 const {acceptsApprovedBrandText}=await import('../src/approved-consumable-brands.mjs');
 const source='Clean with SCOTCH-BRITE™ and MiraWIPE®.',target='使用 Scotch-Brite™ 和 MiraWIPE® 清潔。';
 assert.equal(acceptsApprovedBrandText(source,target),true);
 assert.equal(exactBrandOrder(source,target),true);
 for(const changed of ['使用 Scotch-Brite® 和 MiraWIPE® 清潔。','使用 Scotch-Brite™ 清潔。','使用 Scotch-Brite™ Scotch-Brite™ 和 MiraWIPE® 清潔。','使用 MiraWIPE® 和 Scotch-Brite™ 清潔。','使用 ScotchBrite™ 和 MiraWIPE® 清潔。','使用 Scotch-Brite™ 和 MIRAWIPE® 清潔。','使用 Scotch-Brite™ 和 Foreign™ 清潔。'])assert.equal(exactBrandOrder(source,changed),false);
 assert.equal(exactBrandOrder('Clean with SCOTCH-BRIT™.','使用 Scotch-Brite™ 清潔。'),false);
 assert.equal(exactBrandOrder('Clean with SCOTCH-BRITE℠.','使用 Scotch-Brite™ 清潔。'),false);
 assert.equal(exactBrandOrder('Clean the UNKNOWN™.','清潔 Unknown™。'),false);
 assert.equal(exactBrandOrder('Clean with SCOTCH-BRITE™.','使用 SCOTCH-BRITE™ 清潔。'),true);
});

test('approved catalogue equivalence identity needs complete unchanged SKU and brand literals, not partial substrings',async()=>{
 const {catalogueIdentityTokensPreserved:preserved}=await import('../src/source-semantic-group.mjs');
 const value='纖維擦拭布（TestWIPE）（ZX4401）',core='纖維擦拭布',key='zx4401',source='Use ZX4401 TestWIPE. Repeat TestWIPE.',target='使用 ZX4401 TestWIPE 纖維擦拭布。再次使用 TestWIPE。';
 assert.equal(preserved(value,core,key,source,target),true);
 for(const altered of [target.replace('ZX4401','ZX44010'),target.replace('TestWIPE','TestWIPE2'),target.replace('再次使用 TestWIPE','再次使用'),target.replace('纖維擦拭布','纖維擦拭布 ZX4401')])assert.equal(preserved(value,core,key,source,altered),false);
 assert.equal(preserved(value+'（未印規格）',core,key,source,target),false);
 assert.equal(preserved(value,core,'zx4402',source,target),false);
});

test('actual extractor short body heading-word boundary permits a complete source-only continuation, not headings or foreign rows',async()=>{
 const lines=[
  'The trained operator should inspect the red cover and keep the gray tray on the table',
  'throughout the work and ensure that all items remain in their original arrangement',
  'until the inspection is complete according to the established documented procedure',
  'described in the current manual and applicable work instructions for this area',
  'before returning the cover to the original storage location.'
 ];
 const fixture=async(mutate=()=>{})=>{
  const v=page(1,[]).view,raw={items:lines.map((s,i)=>pdfRun(s,40,720-i*13,i===4?190:370,true))};
  mutate(raw);const {section:current}=await extractNativePdfPageText({pg:{rotate:0},raw,view:v,p:1,OPS:{}});
  const map=readNativeRecoveredLegacyOwnerMap(raw,current),p=map?.current()?map.legacy:current;
  const d=source(p);d.nativeSourceItemAt=bindNativeItemOwnershipDocument(d.sections,d.fileDigest);
  return {p,d,current,groups:nativeSemanticGroupsForPage(d,0).filter(g=>g.role==='native-continued-paragraph')};
 };
 const {p,d,current,groups}=await fixture();assert.equal(current.units.length,1);assert.equal(current.units[0].text,lines.join(' '));assert.equal(readNativeAuthoredProseUnit(current,current.units[0])?.current(),true);
 assert.equal(groups.length,1);assert.equal(groups[0].source,lines.join(' '));assert.equal(groups[0].sourceProvenance,'native-item-bound');assert.deepEqual(p.units.map(u=>u.boxes.length),[3,2]);assert.ok(p.units.every(u=>u.tr===null));
 assert.equal(nativeSemanticGroupCurrent(groups[0],d),true);
 for(const [i,mutation] of [
  raw=>raw.items[2].str='Maintenance procedure',
  raw=>raw.items[3].fontName='Foreign',
  raw=>raw.items[3].transform[4]+=150,
  raw=>raw.items[3].transform[5]-=40,
  raw=>raw.items[1].width=85,
  raw=>raw.items[3].str='2. Maintain the lid.',
  raw=>raw.items[4].str='before returning the cover',
  raw=>raw.items[3].str='The new independent procedure begins here.',
  raw=>raw.items.splice(0,2)
 ].entries()) assert.equal((await fixture(mutation)).groups.length,0,'negative '+i);
 delete d.nativeSourceItemAt;assert.equal(nativeSemanticGroupsForPage(d,0).some(g=>g.role==='native-continued-paragraph'),false);
});

test('held whole native paragraph exposes only live closed-vocabulary failure, never a target or approval',async()=>{
 const {d,p,groups}=await continuedFixture(),group=groups[0];
 const run=async(issue)=>{
  const seen=[];let calls=0;
  const reading=await translateNativeContinuedParagraph(group,d,{current:()=>true,translate:async part=>{calls++;return {text:part,untranslated:true,issue};},observeFailure:value=>seen.push(value)});
  assert.equal(reading,null);assert.ok(calls>=1);assert.equal(seen.length,1);assert.equal(seen[0].stage,'local-renderer');assert.equal(seen[0].issue,issue==='foreign text should never leak'?'other':issue);assert.ok(Object.isFrozen(seen[0]));assert.ok(p.units.every(u=>u.tr===null));
 };
 await run('protected-anchor-unmatched');await run('marian-input-token-limit');await run('foreign text should never leak');
 const seen=[];let live=true;
 assert.equal(await translateNativeContinuedParagraph(group,d,{current:()=>live,translate:async()=>{live=false;return {text:'foreign',untranslated:true,issue:'draft-empty'};},observeFailure:value=>seen.push(value)}),null);assert.deepEqual(seen,[]);
});

test('whole-source conditional preference keeps its exact negation and zero setting',async()=>{
 const {conditionScreen}=await import('../src/whole-source-operational-screen.mjs');
 // Invented separate technical sentence, not the original manual.
 const s='If we do not want any variations, set increment to zero. Inspect the panel.',t='若我們不希望有任何變異，請將增量設定為零。檢查面板。';
 assert.equal(conditionScreen(s,t),true);
 for(const wrong of [t.replace('不希望','希望'),t.replace('零','一'),t.replace('我們','你'),t.replace('。檢查面板。','且不要檢查。'),t.replace('檢查面板','不希望檢查面板'),t+'不希望有任何變異。',t.split('。').filter(Boolean).reverse().join('。')+'。'])assert.equal(conditionScreen(s,wrong),false);
 assert.equal(conditionScreen(s.replace('do not want','want'),t),false);
 assert.equal(conditionScreen(s.replace('any variations','the door open'),t),false);
 assert.equal(conditionScreen(s.replace('zero','one'),t),false);
 assert.equal(conditionScreen('Do not inspect the panel.','檢查面板。'),false);
});

// Prefix grammar is only a source-role diagnostic; private current group
// membership and exact reviewed target are still required in production.
test('numbered reviewed paragraph syntax preserves exact printed numbering without treating open fragments as complete',async()=>{
 const {reviewedNumberedParagraphPrefix,completeParagraphParts}=await import('../src/source-semantic-group.mjs');
 const prose='Remove the cover. Inspect the valve.';
 for(const prefix of ['6.4.11 ','16. ']){
  const source=prefix+prose,target=prefix+'取下蓋板。檢查閥門。';
  assert.equal(completeParagraphParts(source),null);assert.equal(reviewedNumberedParagraphPrefix(source,target),prefix);
  for(const wrong of ['6.4.12 取下蓋板。','16 取下蓋板。','取下蓋板。',prefix+' Remove the cover.'])assert.equal(reviewedNumberedParagraphPrefix(source,wrong),null);
  assert.equal(reviewedNumberedParagraphPrefix(prefix+'Remove the cover with',target),null);
 }
 assert.equal(reviewedNumberedParagraphPrefix('5 V remains on the meter.','5 V 電表保持顯示。'),null);
});

test('reviewed alphabetic substep grammar keeps literal marker and only closed remainder',async()=>{
 const {reviewedLetterParagraphPrefix}=await import('../src/source-semantic-group.mjs');
 assert.equal(reviewedLetterParagraphPrefix('f. Remove the cover. Inspect the valve.','f. 取下蓋板。檢查閥門。'),'f. ');
 assert.equal(reviewedLetterParagraphPrefix('a.) Remove the cover','a.) 取下蓋板。'),'a.) ');
 for(const [src,target] of [['a.) Remove the cover with','a.) 取下蓋板。'],['a.) Remove the cover','b.) 取下蓋板。'],['a. Remove the cover','a. 取下蓋板。'],['a.) Remove the cover','a.) 取下蓋板'],['a.) Remove the cover.','a.) Remove the cover.']])assert.equal(reviewedLetterParagraphPrefix(src,target),null);
});


test('closed reviewed compound reach-and-wipe may have an unpunctuated terminal command; unknown/dangling roles held',async()=>{
 const {screenReviewedSingleMemberMainRole}=await import('../src/source-semantic-group.mjs');
 const source='Using the pad, proceed to reach into the VAT valve and wipe out as much of the VAT valve as possible. Replace the pad as it becomes dirty';
 const target='使用擦拭墊，伸入 VAT 閥內，盡可能擦拭 VAT 閥。擦拭墊髒污時請更換。';
 assert.equal(screenReviewedSingleMemberMainRole(source,target,'closed-standalone-v1'),true);
 assert.equal(screenReviewedSingleMemberMainRole(source.replace('VAT valve as possible','isolation valve as possible'),target,'closed-standalone-v1'),false);
 assert.equal(screenReviewedSingleMemberMainRole(source+' and',target,'closed-standalone-v1'),false);
 assert.equal(screenReviewedSingleMemberMainRole(source.replace('reach into','open'),target,'closed-standalone-v1'),false);
});

test('authored full source over old total-character gate is partitioned into exact complete requests, without losing any text',()=>{
 const whole=Array.from({length:48},()=> 'The operator checks the original approved record before moving the cover. ').join('').trimEnd();
 const parts=completeParagraphParts(whole);
 assert.ok(whole.length>2400);assert.deepEqual(parts,[whole]);assert.equal(completeParagraphSentences(whole)?.length,48);
 assert.equal(completeParagraphParts(whole+' incomplete tail'),null);
});
test('whole exact conditional roles remain screened beyond arbitrary character and sentence counts',async()=>{
 const {conditionScreen}=await import('../src/whole-source-operational-screen.mjs');
 const source=Array(65).fill('If you cannot find a 15 mm clamp, ask staff.').join(' '),target=Array(65).fill('如果找不到 15 mm 夾具，請詢問工作人員。').join('');
 assert.ok(source.length>2400);assert.equal(conditionScreen(source,target),true);
 assert.equal(conditionScreen(source,target.replace('找不到','找到')),false);
});

test('one independently-authored closed sentence beyond old character ceiling remains exact whole source, and open tail still refuses',()=>{
 const long='Inspect the valve and verify '+Array.from({length:40},(_,i)=>'the original approved position and recorded condition of component '+(i+1)).join(', ')+' before returning equipment to the approved state.';
 assert.ok(long.length>550);
 assert.deepEqual(completeParagraphParts(long),[long]);
 assert.deepEqual(completeParagraphSentences(long),[long]);
 assert.equal(completeParagraphParts(long.replace(/\.$/u,' and')),null);
});

test('actual continued native reader sends whole source first and only splits on real tokenizer exhaustion, with immediate independent clause results',async()=>{
 const {d,groups}=await continuedFixture(),group=groups[0],parts=completeParagraphSentences(group.source);
 const targets=['紅色蓋板在整個程序期間留在桌上。','灰色托盤將乾淨的零件放在桌旁的獨立區域。','黃色盒子用於目視檢查時辨識已準備的零件。','藍色標籤表示零件尚未檢查。','白色標籤列有核准料號，從前方可看見。','移動蓋板之前，請確認托盤保持穩定，並可從桌子前方清楚看見對位標記。','指示燈持續亮著，直到電表讀值為 5 V。'];
 assert.equal(parts.length,targets.length);
 const requests=[],observed=[];
 const reading=await translateNativeContinuedParagraph(group,d,{current:()=>true,translate:async part=>{
  requests.push(part);return part===group.source?{text:part,untranslated:true,issue:'marian-input-token-limit'}:{text:targets[parts.indexOf(part)]};
 },observeCapacityPart:result=>observed.push(result)});
 assert.deepEqual(requests,[group.source,...parts]);assert.deepEqual(observed.map(r=>r.source),parts);
 assert.ok(observed.every(r=>r.translated));assert.ok(reading);assert.equal(reading.text.replace(/\s+/gu,''),targets.join('').replace(/\s+/gu,''));assert.equal(reading.paintAuthority,false);
});

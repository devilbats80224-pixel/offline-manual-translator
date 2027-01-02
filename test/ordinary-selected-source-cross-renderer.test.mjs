import {ordinarySourceStage} from '../src/ordinary-source-stage-diagnostic.mjs';
import test from 'node:test';import assert from 'node:assert/strict';
import * as visual from '../src/ordinary-selected-source-delta.mjs';
import {captureCurrentLocalMultilineReadings} from '../src/pdf-local-multiline-preview.mjs';
import {selectCurrentIntactOrdinaryReading} from '../src/ordinary-current-intact-reading.mjs';
const fixture=()=>{
 const width=9,height=5,original=new Uint8ClampedArray(width*height*4).fill(255),clean=original.slice(),at=(p,x,y,rgba)=>p.set(rgba,(y*width+x)*4),read=(p,x,y)=>[...p.subarray((y*width+x)*4,(y*width+x)*4+4)];
 // Two genuine-source colored ink pixels; independently selected plane
 // omits them. A foreign glyph has a different antialias presentation.
 at(original,2,1,[0,80,160,255]);at(original,3,1,[128,168,208,255]);at(original,7,2,[40,50,60,255]);at(clean,7,2,[41,51,61,255]);
 return {width,height,L:0,T:0,original,clean,rows:[{scope:[1,0,5,4],supports:[[2,1,4,3]],ink:'#0050a0'}],protectedPixels:[[6,1,9,4]],at,read};
};
test('controlled selected source: old hard exterior equality refuses harmless foreign AA, owner-only normalized clean retains exact foreign image and restores only independently proved source ink',()=>{
 const a=fixture();assert.equal(visual.exactSelectedSourceDelta({...a,supports:a.rows.flatMap(r=>r.supports)}),null);
 const r=visual.reconcileRetainedSelectedSourceCrop(a);assert.ok(r);assert.equal(r.changed,2);assert.equal(r.ignoredExteriorPixels,1);assert.deepEqual(a.read(r.pixels,2,1),[255,255,255,255]);assert.deepEqual(a.read(r.pixels,7,2),a.read(a.original,7,2));
 assert.deepEqual(a.read(a.original,2,1),[0,80,160,255]);assert.deepEqual(a.read(a.clean,7,2),[41,51,61,255]);
});
test('unowned source ink inside the selected scope, protected removal, non-flat backing, foreign non-authored color and distinct overlapping owners stay held',()=>{
 for(const change of [a=>a.at(a.original,1,1,[0,80,160,255]),a=>a.protectedPixels.push([2,1,3,2]),a=>a.at(a.clean,3,2,[250,250,250,255]),a=>a.at(a.original,3,1,[80,30,208,255]),a=>a.rows.push({scope:[2,1,6,4],supports:[[3,1,5,3]],ink:'#0050a0'})]){const a=fixture();change(a);assert.equal(visual.reconcileRetainedSelectedSourceCrop(a),null);}
});
const readingFixture=(source,target)=>{
 const unit={orig:source,text:source,tr:target,boxes:[{x:1,y:2,w:30,h:8}]},section={p:1,units:[unit]},doc={fileDigest:'a'.repeat(64),sections:[section]},body={lines:[source],result:[target],unresolved:[false]},terms=new Map(),current=()=>true,blocked=()=>false;
 const direct=captureCurrentLocalMultilineReadings({section,body,current,blocked})[0];return {doc,section,unit,ordinal:0,body,direct,terms,current,blocked};
};
test('new independently current intact source reading with one reasonable Chinese synonym change is used, not compared to prior target text or pixels',()=>{
 const old='確認腔室清潔且乾燥。',fresh='確認腔室乾淨且乾燥。',a=readingFixture('Verify the chamber is clean and dry.',fresh);
 assert.notEqual(old,fresh);const r=selectCurrentIntactOrdinaryReading(a);assert.ok(r.present&&r.reading?.current());assert.equal(r.reading.text,fresh);assert.equal(r.reading.source,a.unit.orig);assert.equal(r.reading.saveAuthority,false);
 a.body.result[0]=old;assert.equal(r.reading.current(),false);a.body.result[0]=fresh;assert.equal(r.reading.current(),false);
});
test('new intact target with changed number, unit, SKU, missing authenticated receipt, foreign source, contradictory condition is not substituted by old target',()=>{
 for(const target of ['使用 HT1733 料件，距離 15 mm。','使用 HT1732 料件，距離 15 nm。','使用 HT1732 料件，距離 16 mm。']){
  const a=readingFixture('Use part HT1732 at 15 mm.',target),r=selectCurrentIntactOrdinaryReading(a);assert.equal(r.present,true);assert.equal(r.reading,null);
 }
 const a=readingFixture('Verify the chamber is clean and dry.','確認腔室乾淨且乾燥。');assert.equal(selectCurrentIntactOrdinaryReading({...a,direct:{...a.direct}}).reading,null);assert.equal(selectCurrentIntactOrdinaryReading({...a,direct:null}).reading,null);const foreign=readingFixture(a.unit.orig,a.unit.tr);assert.equal(selectCurrentIntactOrdinaryReading({...a,direct:foreign.direct}).reading,null);
 const bad=readingFixture('Do not remove the cover.','移除上蓋。');assert.equal(selectCurrentIntactOrdinaryReading(bad).reading,null);
 const damaged=readingFixture('Verify the cham�er.','確認腔室。');assert.equal(selectCurrentIntactOrdinaryReading(damaged).reading,null);
});

test('production selected-source binding branch copies no exterior AA and refuses an unauthenticated or protected source owner',async()=>{
 const {readFile}=await import('node:fs/promises'),src=await readFile(new URL('../src/ordinary-selected-clean-crop.mjs',import.meta.url),'utf8'),start=src.indexOf('let next=g.getImageData'),end=src.indexOf('const stamp=new Uint8ClampedArray(next)',start);assert.ok(start>=0&&end>start);
 const run=async(legit=true,protectedSource=false)=>{
  const a=fixture(),w=a.width,h=a.height,L=0,T=0,old=a.original,rows=[{scope:a.rows[0].scope,bounds:a.rows[0].supports,shows:[10]}],flat=[10],supports=a.rows[0].supports,protectedPixels=protectedSource?[...a.protectedPixels,[2,1,3,2]]:a.protectedPixels;
  let pixels=a.clean.slice(),writes=0,localAttempts=0;const g={getImageData:()=>({data:pixels.slice()}),createImageData:()=>({data:new Uint8ClampedArray(pixels.length)}),putImageData:v=>{writes++;pixels=v.data.slice();}};
  const runSource=new Function('g','old','w','h','L','T','supports','protectedPixels','rows','flat','native','project','exactSelectedSourceDelta','reconcileRetainedSelectedSourceCrop','readOrdinaryWhiteRenderedShowRoles','source','section','a','OPS','edition','sourceSession','live','hold','note','eq','createCanvas','return (async()=>{'+src.slice(start,end)+'return {changed,next};})()');
  const value=await runSource(g,old,w,h,L,T,supports,protectedPixels,rows,flat,[],v=>v,visual.exactSelectedSourceDelta,visual.reconcileRetainedSelectedSourceCrop,async()=>legit?{roles:[{index:10,ink:'#0050a0'}],current:()=>true}:null,{}, {p:1},{page:{},list:{},terminal:()=>true},{},'a'.repeat(64),{},()=>true,v=>({held:v}),()=>{},(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]),()=>{localAttempts++;return null;});
  return {a,value,writes,localAttempts};
 };
 const good=await run();assert.equal(good.value.changed,2);assert.equal(good.writes,1);assert.equal(good.localAttempts,0);assert.deepEqual(good.a.read(good.value.next,7,2),good.a.read(good.a.original,7,2));
 for(const bad of [await run(false),await run(true,true)]){assert.equal(bad.value.held,'foreign-pixel');assert.equal(bad.writes,0);}
});
test('production exact-recovered intact branch picks genuine current wording before old pin and holds non-admitted changed target',async()=>{
 const {readFile}=await import('node:fs/promises'),src=await readFile(new URL('../src/ordinary-exact-recovered-visual.mjs',import.meta.url),'utf8'),start=src.indexOf('for(const [i,u]of section.units.entries()){',src.indexOf('const grouped=new Set()')),end=src.indexOf('if(!rows.length)',start);assert.ok(start>=0&&end>start);
 const {printedNumericInvariant}=await import('../src/printed-literal-policy.mjs'),{admitsDomainSentence}=await import('../src/domain-candidate-admission.mjs'),{conditionScreen,exactBrandOrder}=await import('../src/whole-source-operational-screen.mjs');
 const run=(x,historical)=>{
  const {doc,section,body,direct,terms,current,blocked}=x,added=[],held=[];
  const f=new Function('doc','section','body','terms','current','blocked','grouped','selectedOrdinals','byUnit','prepareExactRecoveredRetainedBodyReading','prepareExactRetainedIntactReading','retained','ordinary','selectCurrentIntactOrdinaryReading','printedNumericInvariant','admitsDomainSentence','conditionScreen','exactBrandOrder','held','add','gather','ownerHeld','const protectedApprovedOccurrences=null;'+src.slice(start,end)+'return null;');
  f(doc,section,[body],terms,current,blocked,new Set(),null,new Map(),()=>null,()=>({source:body.lines[0],text:historical,current:()=>true}),[],direct?[direct]:[],selectCurrentIntactOrdinaryReading,printedNumericInvariant,admitsDomainSentence,conditionScreen,exactBrandOrder,held,(o,reading)=>added.push(reading.text),()=>({}),(ordinal,stage,ordinals)=>held.push({ordinal,stage,...(ordinals?{ordinals}:{})}));
  return {added,held};
 };
 const fresh=readingFixture('Verify the chamber is clean and dry.','確認腔室乾淨且乾燥。');assert.deepEqual(run(fresh,'確認腔室清潔且乾燥。').added,['確認腔室乾淨且乾燥。']);
 const invalid=readingFixture('Use part HT1732 at 15 mm.','使用 HT1733 料件，距離 15 mm。'),bad=run(invalid,'使用 HT1732 料件，距離 15 mm。');assert.deepEqual(bad.added,[]);assert.deepEqual(bad.held,[{ordinal:0,stage:'current-reading-held'}]);
});

test('production recovered-group fallback preserves previous neighboring host paint and refuses overwritten selected source',async()=>{
 const {readFile}=await import('node:fs/promises'),src=await readFile(new URL('../src/ordinary-recovered-group-preview.mjs',import.meta.url),'utf8'),start=src.indexOf('const cleaned=g.getImageData'),end=src.indexOf('let plan,members,counts,output,inkAt',start);assert.ok(start>=0&&end>start);
 const run=async(changedSource=false,edge='none',supplement=false,role='current')=>{
  const a=fixture(),w=a.width,h=a.height,L=0,T=0,original={data:a.original},prior={data:a.original.slice()},base=prior.data.slice(),supports=a.rows[0].supports,hard=a.protectedPixels;
  if(edge!=='none'){a.at(a.clean,7,2,a.read(a.original,7,2));a.at(a.original,4,1,edge==='wrong-color'?[40,50,60,255]:[128,168,208,255]);a.at(prior.data,4,1,a.read(a.original,4,1));if(edge==='protected')hard.push([4,1,5,2]);}a.at(prior.data,7,2,[77,88,99,255]);if(changedSource)a.at(prior.data,2,1,[200,100,50,255]);base.set(prior.data);
  let repeatedRoleReads=0;const sourceRoleProof={current:()=>role!=='stale',roles:[{index:role==='foreign'?11:10,ink:'#0050a0'}]},proof={exactLocalVisual:false,rows:[{scope:a.rows[0].scope,shows:[10]}],selectedShows:[10],sourceRoleProof,distinctTargetLines:true},trace={out:[{i:10,bounds:supports[0]}]};
  // This actual color/foreign-owner fixture contains no authored underline.
  // The production planner now owns separate exact authored/legacy underline
  // bindings. Supply genuine empty sets, not its removed old ternary source.
  assert.match(src,/const productUnderlines=\[\.\.\.legacyUnderlines,\.\.\.authoredUnderlines/);
  const fn=new Function('g','w','h','L','T','original','prior','base','supports','blocked','proof','white','eq','contains','readOrdinaryWhiteRenderedShowRoles','source','section','a','OPS','edition','sourceSession','live','trace','project','reconcileRetainedSelectedSourceCrop','hard','native','hold','note','shows','scopes','quantizedOrdinaryAuthoredInk','ordinarySourceStage','supplement','return (async()=>{const inline=null,boundary=ordinarySourceStage,productUnderlines=[],legacyUnderlines=[],authoredUnderlines=[],projectExact=project;'+src.slice(start,end)+'return {removed,retainedForeign};})()');
  const value=await fn({getImageData:()=>({data:a.clean})},w,h,L,T,original,prior,base,supports,(x,y)=>hard.some(q=>q[0]<=x&&x<q[2]&&q[1]<=y&&y<q[3]),proof,(p,k)=>p.subarray(k,k+4).every(x=>x===255),(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]),(q,x,y)=>q[0]<=x&&x<q[2]&&q[1]<=y&&y<q[3],async()=>{repeatedRoleReads++;return sourceRoleProof;},{}, {p:1},{page:{},list:{},terminal:()=>true},{},'a'.repeat(64),{},()=>true,trace,x=>x,visual.reconcileRetainedSelectedSourceCrop,hard,[],v=>({held:v}),()=>{},trace.out,proof.rows.map(r=>r.scope),visual.quantizedOrdinaryAuthoredInk,ordinarySourceStage,supplement);
  return {a,value,base,prior,repeatedRoleReads};
 };
 const good=await run();assert.equal(good.value.removed,2);assert.equal(good.value.retainedForeign,1);assert.deepEqual(good.a.read(good.base,7,2),good.a.read(good.prior.data,7,2));assert.deepEqual(good.a.read(good.base,2,1),[255,255,255,255]);const bad=await run(true);assert.equal(bad.value.held,'source-host');assert.deepEqual(bad.a.read(bad.base,2,1),[200,100,50,255]);
 const reused=await run(false,'none',true);assert.equal(reused.value.removed,2);assert.equal(reused.repeatedRoleReads,0,'already authenticated exact SHOW roles must not be reconstructed');
 for(const role of ['foreign','stale']){const held=await run(false,'none',true,role);assert.equal(held.value.held,'foreign-source-pixel');assert.equal(held.repeatedRoleReads,0);}
 const edge=await run(false,'valid');assert.equal(edge.value.removed,3);assert.deepEqual(edge.a.read(edge.base,4,1),[255,255,255,255]);
 for(const kind of ['protected','wrong-color']){const badEdge=await run(false,kind);assert.ok(badEdge.value.held);assert.deepEqual(badEdge.a.read(badEdge.base,4,1),badEdge.a.read(badEdge.prior.data,4,1));}
});

test('actual native overlap receipt: protected neighbor is not waived; only confirmed owner ink with matching foreign-retaining white backing can be removed',()=>{
 for(const shade of [248,225,225,225,249]){
  const original=[shade,shade,shade,255],white=[255,255,255,255],args={original,host:original.slice(),clean:white,foreignOnly:white.slice(),ink:[0,0,0]};
  assert.equal(visual.exactApprovedNativeSharedPixel(args),true);
  assert.equal(visual.exactApprovedNativeSharedPixel({...args,foreignOnly:[shade,shade,shade,255]}),false);
  assert.equal(visual.exactApprovedNativeSharedPixel({...args,host:[1,2,3,255]}),false);
  assert.equal(visual.exactApprovedNativeSharedPixel({...args,foreignOnly:[255,255,255,0]}),false);
  assert.equal(visual.exactApprovedNativeSharedPixel({...args,ink:[250,0,0]}),false);
 }
});

test('first retained-source crop refusal identifies actual closed reason and coordinate without granting exterior paint',async()=>{
 const a=fixture(),error=[];a.at(a.original,1,1,[0,80,160,255]);
 assert.equal(visual.reconcileRetainedSelectedSourceCrop({...a,onRefusal:e=>error.push(e)}),null);
 assert.deepEqual(error,[{reason:'unowned-original-ink',x:1,y:1,row:0}]);
 const b=fixture(),fail=[];b.protectedPixels.push([2,1,3,2]);
 assert.equal(visual.reconcileRetainedSelectedSourceCrop({...b,onRefusal:e=>fail.push(e)}),null);assert.deepEqual(fail,[{reason:'protected-owner',x:2,y:1,row:0}]);
 const {ordinaryVisualStageEvidence}=await import('../src/ordinary-visual-completion.mjs');assert.equal(ordinaryVisualStageEvidence({stage:'complete-supplement-foreign-source-delta-protected-owner-x-2-y-1-row-0-held'},1).stage,'complete-supplement-foreign-source-delta-protected-owner-x-2-y-1-row-0-held');
});

// Actual Fo03 p1 closed R13 source-only operator geometry: raw76's
// conservative sheared bounds contain x439/y779, but its actual SHOW544
// does not. The exact selected SHOW556 does. The independent
// counterfactual, not the unselected glyph-envelope eligibility, decides.
test('actual conservative sheared foreign envelope requires selected-only counterfactual, not eligible foreign SHOW intersection',()=>{
 const input={x:439,y:779,selectedSupports:[[340,777,479,798]],foreignNative:[[315,753,583,790]],nonNative:[],sameShowForeign:[[479,777,589,798]]};
 assert.equal(visual.ordinarySharedNativeCounterfactualCandidate(input),true);
 for(const change of [{selectedSupports:[[340,781,479,798]]},{foreignNative:[]},{nonNative:[[439,779,440,780]]},{sameShowForeign:[[439,779,440,780]]}])assert.equal(visual.ordinarySharedNativeCounterfactualCandidate({...input,...change}),false);
 const original=[225,225,225,255],clean=[255,255,255,255],pixel={original,host:original.slice(),clean,foreignOnly:clean.slice(),ink:[0,0,0]};
 assert.equal(visual.exactApprovedNativeSharedPixel(pixel),true);
 assert.equal(visual.exactApprovedNativeSharedPixel({...pixel,foreignOnly:original}),false,'real foreign ink retained independently must not be erased');
 assert.equal(visual.exactApprovedNativeSharedPixel({...pixel,host:[224,224,224,255]}),false,'changed mounted owner cannot clear');
});

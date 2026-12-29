import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {readApprovedDomainRelation} from '../src/approved-domain-relations.mjs';
import {contextualEmphasisMapper,bindContextualEmphasisRow,reviewedEquipmentEmphasisRanges} from '../src/pdf-contextual-emphasis.mjs';
import {pdfEmphasisPlan} from '../src/pdf-style.mjs';

const run=(text,bold=false,italic=false)=>({text,bold,italic});
const source='Using 100% IPA, dampen the HT5790S MiraWIPES® and perform a THOROUGH AND EFFECTIVE FINAL WIPE-DOWN of the ETCH Chamber, chamber door, slit valve, turbo tunnel, o-ring grooves and all sealing surfaces';
const runs=[run('Using 100% IPA, dampen the HT5790S MiraWIPES® and perform a '),run('THOROUGH',true),run(' AND ',true),run('EFFECTIVE FINAL',true),run(' WIPE-DOWN',true),run(' of the ETCH Chamber, chamber door, slit valve, turbo tunnel, o-ring grooves and all sealing surfaces')];
const target=readApprovedDomainRelation(source,[source]);
test('generic exact reviewed procedure maps contiguous equally styled runs and preserves original legacy precedence',()=>{
 assert.ok(target);
 assert.equal(pdfEmphasisPlan(runs,target,{source,singleLine:true}),null);
 const plan=pdfEmphasisPlan(runs,target,{source,singleLine:true,nativePageLines:[source]});
 assert.deepEqual(plan,{base:{bold:false,italic:false},spans:[{target:'徹底且有效地最終擦拭',bold:true,italic:false}],contextual:true});
 for(const bad of [target.replace('100%','90%'),target.replace('徹底且有效地最終擦拭','快速擦拭'),target+'徹底且有效地最終擦拭'])
  assert.equal(pdfEmphasisPlan(runs,bad,{source,singleLine:true,nativePageLines:[source]}),null);
 assert.equal(pdfEmphasisPlan(runs,target,{source,singleLine:true,nativePageLines:[source,source]}),null);
 const split=runs.map((r,i)=>i===2?{...r,bold:false,italic:true}:r);
 assert.equal(pdfEmphasisPlan(split,target,{source,singleLine:true,nativePageLines:[source]}),null);
 const oldSource='Safety guidelines apply',oldTarget='安全規範適用',oldRuns=[run('Safety guidelines',true),run(' apply')];
 assert.deepEqual(pdfEmphasisPlan(oldRuns,oldTarget,{source:oldSource,nativePageLines:[oldSource]}),{base:{bold:false,italic:false},spans:[{target:'安全規範',bold:true,italic:false}]});
});
test('unseen structural ordinal and step prefix preserve exact source role, not arbitrary numerals or same-looking words',()=>{
 const source='42. Calibration',target='42. 校正';
 assert.deepEqual(pdfEmphasisPlan([run('42.',true),run(' Calibration')],target,{source,singleLine:true}),{base:{bold:false,italic:false},spans:[{target:'42.',bold:true,italic:false}],contextual:true});
 const step='Step 42: Inspect the equipment.',translated='步驟 42：檢查設備。';
 assert.ok(contextualEmphasisMapper(step,translated)('Step 42')==='步驟 42');
 for(const [s,t,a] of [['2.5 minutes remain','2.5 分鐘','2.5'],['42. Calibration','43. 校正','42.'],['Check Step 42','步驟 42：檢查','Step 42'],['42. Calibration 42.','42. 校正 42.','42.'],['Step 42: Inspect step 42','步驟 42：檢查步驟 42','Step 42'],['Step 42: Inspect','步驟 42x：檢查','Step 42'],['Go THOROUGH AND EFFECTIVE FINAL WIPE-DOWN','徹底且有效地最終擦拭','THOROUGH AND EFFECTIVE FINAL WIPE-DOWN']])
  assert.equal(contextualEmphasisMapper(s,t,{nativePageLines:[s]})(a),null);
});
test('generic contextual source and native geometry custody remains stale across asynchronous changes',async()=>{
 const make=()=>{
  const r={text:'42.',fontName:'F1',x:10,y:100,w:12};
  const u={orig:'42. Calibration',text:'42. Calibration',tr:'42. 校正',boxes:[{x:10,y:100,w:100,h:10,styleRuns:[r,{text:' Calibration',fontName:'F2',x:22,y:100,w:88}]}]};
  const section={p:2,view:{rotation:0,viewBox:[0,0,612,792]},units:[u]},prev={p:1,units:[{orig:'Intro',text:'Intro'}]},next={p:3,units:[{orig:'Next',text:'Next'}]},sections=[prev,section,next];
  let revision=0,active=true;
  const proof=bindContextualEmphasisRow({sections,section,unit:u,ordinal:1,revision:()=>revision,current:()=>active});
  return {r,u,section,prev,next,sections,proof,bump:()=>revision++,cancel:()=>active=false};
 };
 for(const mutate of [x=>x.u.tr+='!',x=>x.u.orig+='!',x=>x.r.x++,x=>x.u.boxes[0].styleRuns=x.u.boxes[0].styleRuns.slice(),x=>x.section.units.push({orig:'Other',text:'Other'}),x=>x.prev.units[0].orig+='!',x=>x.sections[2]={...x.next},x=>x.bump(),x=>x.cancel()]){
  const x=make();assert.ok(x.proof?.current());await Promise.resolve();mutate(x);assert.equal(x.proof.current(),false);assert.equal(x.proof.current(),false);
 }
 const x=make();assert.ok(x.proof?.current());assert.deepEqual(x.proof.nativePageLines,['42. Calibration']);assert.deepEqual(x.proof.nativeAdjacentPageLines,['Intro','42. Calibration','Next']);
 const layout=readFileSync(new URL('../src/layout.mjs',import.meta.url),'utf8');
 assert.match(layout,/contextualStyleRevisions\.set\(unit,contextualStyleRevisions\.get\(unit\)\+1\)/u);
 assert.match(layout,/procedureGuards\.push\(contextualStyle\.current\)/u);
 assert.match(layout,/owner,klaBoldBinding\|\|contextualActive\?styleCurrent:undefined,seamClip,reviewedTile\)/u);
});

test('actual contextual ink path must preserve minority red source run instead of whole-box black, and refuse missing or late-stale evidence',async()=>{
 const layout=readFileSync(new URL('../src/layout.mjs',import.meta.url),'utf8');
 const from=layout.indexOf('        function sourceInk('),to=layout.indexOf('        async function replaceFlatOcrLabel(',from);
 const {pdfInk}=await import('../src/pdf-style.mjs');
 const source='42. Calibration',target='42. 校正',runs=[{text:'42.',bold:true,italic:false,x:0,w:10},{text:' Calibration',bold:false,italic:false,x:10,w:100}];
 const box={x:0,y:10,w:110,h:1},initial=pdfEmphasisPlan(runs,target,{source,singleLine:true});
 assert.equal(initial.contextual,true);
 const pixels=(x,w,missing=false)=>Uint8ClampedArray.from(Array.from({length:w},(_,i)=>x+i<10?(missing?[255,255,255,255]:[255,0,0,255]):[0,0,0,255]).flat());
 const fresh=(missing=false,read=()=>{})=>({pv:{scale:1,convertToViewportPoint:(x,y)=>[x,12-y]},proof:{width:120,height:20},
   context:{getImageData:(x,y,w,h)=>{read(x,w);return {data:Uint8ClampedArray.from(Array.from({length:h},()=>pixels(x,w,missing)).flatMap(a=>Array.from(a)))}}},
   clean:{canvas:{},context:{getImageData:(x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4).fill(255)})}}});
 const make=(getTextFreeProof,mapper=pdfEmphasisPlan)=>new Function('getTextFreeProof','pdfInk','styledRuns','pdfEmphasisPlan','exactEdition','s',layout.slice(from,to)+'return {colorPlan,styleAt,confirmContextualStyleInk};')(getTextFreeProof,pdfInk,()=>runs,mapper,null,{p:1});
 const trace=[];const a=make(()=>fresh(false,(x,w)=>trace.push([x,w])));
 const old=await a.styleAt(box,110,1,1,initial);assert.equal(old.ink,'rgb(0, 0, 0)');trace.length=0;
 const result=await a.confirmContextualStyleInk(initial,[box],target,1,{source,ordinal:1},()=>true);
 assert.equal(result.base.ink,'rgb(0, 0, 0)');assert.equal(result.spans[0].ink,'rgb(255, 0, 0)');assert.equal(result.spans[0].target,'42.');assert.equal(result.spans[0].bold,true);
 assert.ok(trace.every(([,w])=>w<110));assert.equal(trace.length,2);
 assert.equal(await make(()=>fresh(true)).confirmContextualStyleInk(initial,[box],target,1,{source},()=>true),null);
 let live=true;assert.equal(await make(async()=>{live=false;return fresh();}).confirmContextualStyleInk(initial,[box],target,1,{source},()=>live),null);
 assert.equal(await make(()=>{throw Error('held');}).confirmContextualStyleInk(initial,[box],target,1,{source},()=>true),null);
 const altered=make(()=>fresh(),(r,t,o)=>{const p=pdfEmphasisPlan(r,t,o);return {...p,spans:p.spans.map(s=>({...s,target:'校正'}))}});
 assert.equal(await altered.confirmContextualStyleInk(initial,[box],target,1,{source},()=>true),null);
 assert.match(layout,/if\(emphasis\?\.contextual\)\{\s*emphasis=await confirmContextualStyleInk/u);
 assert.match(layout,/if\(!klaBoldBinding&&!emphasis\?\.contextual&&\(countedSkuProof\|\|styles\.some\(x=>!x\)\)\)/u);
 assert.match(layout,/if\(exactColor\.contextual\)\{\s*exactColor=await confirmContextualStyleInk/u);
});

test('paired reservation controls retain two identical source preconditions and distinct printed command emphasis',()=>{
 // A synthetic complete source role in the same reviewed grammar. The
 // source clauses, not an unrestricted occurrence of "before", confer role.
 const s='Before using the system, you must first RESERVE THE SYSTEM in CORAL. Before using this system, you must use the ENGAGE THE MACHINE in CORAL.';
 const lines=['Inspect the tool.',s,'Load the wafers.'];
 const target=readApprovedDomainRelation(s,lines);
 assert.ok(target);
 const r=[run('Before',true),run('using the system, you must first'),run('RESERVE THE SYSTEM',true),run('in CORAL.'),run('Before',true),run('using this system, you must use the'),run('ENGAGE THE MACHINE',true),run('in CORAL.')];
 const opts={source:s,nativePageLines:lines,singleLine:false};
 const expected={base:{bold:false,italic:false},spans:[{target:'前',bold:true,italic:false},{target:'RESERVE THE SYSTEM',bold:true,italic:false},{target:'ENGAGE THE MACHINE',bold:true,italic:false}],contextual:true};
 assert.deepEqual(pdfEmphasisPlan(r,target,opts),expected);
 const ink=r.map((q,i)=>({...q,ink:i===0||i===4?'rgb(255, 0, 0)':i===2?'rgb(0, 0, 255)':i===6?'rgb(0, 120, 0)':'rgb(0, 0, 0)'}));
 assert.deepEqual(pdfEmphasisPlan(ink,target,opts),{base:{...expected.base,ink:'rgb(0, 0, 0)'},spans:expected.spans.map((q,i)=>({...q,ink:['rgb(255, 0, 0)','rgb(0, 0, 255)','rgb(0, 120, 0)'][i]})),contextual:true});
 for(const [rr,tt,oo] of [
  [r,target,{...opts,nativePageLines:[s]}], [r,target,{...opts,nativePageLines:[lines[0],s,s,lines[2]]}],
  [r,target,{...opts,nativePageLines:['Unrelated.',s,'Unrelated.']}], [r,target,{...opts,source:s.replace('must first','may first')}],
  [r,target.replace('前','後'),opts], [r,target+'前',opts], [r,target.replace('RESERVE THE SYSTEM','ENGAGE THE MACHINE'),opts],
  [r,target.replace('CORAL','CORAL2'),opts], [r.slice(0,7),target,opts],
  [r.map((q,i)=>i===4?{...q,bold:false}:q),target,opts],
  [r.map((q,i)=>i===1?{...q,bold:true}:q),target,opts],
  [r.map((q,i)=>i===6?{...q,text:'RESERVE THE SYSTEM'}:q),target,opts],
  [ink.map((q,i)=>i===4?{...q,ink:'rgb(0, 0, 255)'}:q),target,opts],
  [ink.map((q,i)=>i===5?{...q,ink:undefined}:q),target,opts],
 ]) assert.equal(pdfEmphasisPlan(rr,tt,oo),null);
});

test('reviewed whole equipment-name emphasis preserves both complete ordered model roles, never changes an identifier',()=>{
 const a='TEST 710 DSW 4X g-line Wafer Stepper',b='DEMO 920DSW i-line Wafer Stepper',x='TEST 710 DSW 4X g-line 晶圓步進式曝光機',y='DEMO 920 DSW i-line 晶圓步進式曝光機';
 const src='Both '+a+' and '+b.replace('920DSW','920 DSW')+' are calibrated.',target='兩台 '+x+' 與 '+y+' 均已校正。';
 const ranges=reviewedEquipmentEmphasisRanges(src,target,[a,b]);assert.deepEqual(ranges?.map(r=>target.slice(r.start,r.end)),[x,y]);assert.ok(ranges[0].end<ranges[1].start);
 for(const [source,translated,spans] of [[src,target,[b,a]],[src,target,[a,a]],[src,target,[a,b+' ERROR']],[src,target.replace(y,'機台'),[a,b]],[src,target.replace('920 DSW','921 DSW'),[a,b]],[src,target.replace('i-line','g-line'),[a,b]],[src,target.replace(y,x),[a,b]],[src,'兩台 '+y+' 與 '+x+' 均已校正。',[a,b]],[src,target+' '+y,[a,b]],[src+' '+b,target,[a,b]]])assert.equal(reviewedEquipmentEmphasisRanges(source,translated,spans),null);
});

test('embedded foreign role and alternate DSW source alias cannot select a later standalone name',()=>{
 const a='TEST 710 DSW 4X g-line Wafer Stepper',x='TEST 710 DSW 4X g-line 晶圓步進式曝光機';
 const src='X'+a+' and '+a+' are calibrated.',target='XTEST 710 DSW 4X g-line 原機，'+x+' 已校正。';
 assert.equal(reviewedEquipmentEmphasisRanges(src,target,[a]),null);
 const b='DEMO 920DSW i-line Wafer Stepper',y='DEMO 920 DSW i-line 晶圓步進式曝光機';
 const aliasSrc='X'+b+' and '+b.replace('920DSW','920 DSW')+' are calibrated.',aliasTarget='XDEMO 920DSW i-line 原機，'+y+' 已校正。';
 assert.equal(reviewedEquipmentEmphasisRanges(aliasSrc,aliasTarget,[b]),null);
});

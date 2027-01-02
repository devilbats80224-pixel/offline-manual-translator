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

test('actual native Save audit admits the exact paired reservation source owner, not foreign or stale rows',async()=>{
 const {bindPairedReservationNativeIntent}=await import('../src/pdf-contextual-emphasis.mjs');
 const {currentOrdinarySaveRoute}=await import('../src/mixed-visual-draft-route.mjs');
 const atoms=['Before','using the system, you must first','RESERVE THE SYSTEM','in CORAL.','Before','using this system, you must use the','ENGAGE THE MACHINE','in CORAL.'];
 const source=atoms.join(' '),neighbors=['Inspect the tool.',source,'Load the wafers.'];
 const target=readApprovedDomainRelation(source,neighbors);assert.ok(target);
 const make=()=>{const styleRuns=atoms.map((text,i)=>({text,fontName:'font-'+(i%2),x:20+i*10,y:i<4?200:184,w:10})),unit={orig:source,text:source,tr:target,boxes:[0,1].map(i=>({x:20,y:i?184:200,w:220,h:14,styleRuns:styleRuns.slice(i*4,i*4+4)}))},other=text=>({orig:text,text}),section={p:1,view:{rotation:0,viewBox:[0,0,612,792]},units:[other(neighbors[0]),unit,other(neighbors[2])]},sections=[section];let revision=0;return {unit,section,sections,revision:()=>revision,current:()=>true,ordinal:2,edition:'a'.repeat(64),retire:()=>revision++};};
 const a=make(),intent=bindPairedReservationNativeIntent(a);assert.ok(intent?.current());assert.equal(intent.sourceOnly,true);assert.equal(intent.paintAuthority,false);
 const layout=readFileSync(new URL('../src/layout.mjs',import.meta.url),'utf8'),from=layout.indexOf('async hasCurrentStrictNativeSaveRoute('),to=layout.indexOf('async readCurrentNativeOutputText(',from);assert.ok(from>=0&&to>from);
 const actual=layout.slice(from,to);assert.match(actual,/bindPairedReservationNativeIntent\(/u);assert.match(actual,/add\(section,'paired-reservation-emphasis',paired,unitRows\(section,\[unit\]\)\)/u);
 const audit={pages:[{page:1,hasStrictIntent:!!intent,allCurrentTranslatedRowsCovered:false,sourceOnly:true,paintAuthority:false}]};
 assert.equal(currentOrdinarySaveRoute({audit,selectedPage:1,knownDraft:true,hasCurrentFrame:true,images:[false]}).route,'native');
 a.retire();assert.equal(intent.current(),false);
 for(const modify of [x=>x.unit.tr=target+'前',x=>x.unit.boxes[1].styleRuns[0].fontName='foreign',x=>x.unit.boxes[0].styleRuns[2].text='ENGAGE THE MACHINE',x=>x.section.units[0].orig=x.section.units[0].text='Unrelated.',x=>x.unit.boxes[1].noOverlay=true,x=>x.section.view.rotation=90]){
  const q=make();modify(q);assert.equal(bindPairedReservationNativeIntent(q),null);
 }
 const b=make(),held=bindPairedReservationNativeIntent(b);assert.ok(held);b.unit.boxes[0].x++;assert.equal(held.current(),false);
});

// Exact Fo27 p5:8 source from native items19–27; only a current approved
// terminology projection of the complete verified relation supplies style.
test('Fo27 current complete metal etch chamber reading keeps the exact source emphasis and rejects foreign target',async()=>{
 const {createHash}=await import('node:crypto'),{readApprovedDomainRelation}=await import('../src/approved-domain-relations.mjs'),{projectRequiredTerminology}=await import('../src/required-chamber-terminology.mjs');
 const H=s=>createHash('sha256').update(s).digest('hex'),pack=(await import('../src/public-draft-result-pack.json',{with:{type:'json'}})).default.find(p=>p.id==='foamtec-27'),page=pack.body[4],source=page.lines[7],context={edition:pack.rawSHA,page:5,nativePageLines:page.lines,nativeAdjacentPageLines:pack.body.slice(3,6).flatMap(p=>p.lines)};
 assert.equal(H(source),'2db3a001b138725f7f8217d0962b9478ffd6909392ce79dd7f1ef2d0302fd5c0');
 const raw=readApprovedDomainRelation(source,page.lines,{documentDigest:context.edition,sourcePage:5,nativeAdjacentPageLines:context.nativeAdjacentPageLines}),target=projectRequiredTerminology(source,raw);
 assert.equal(H(raw),'46a2bbb75442bc0eb0b41cda62e91ca231b6a8329b4b014fee30b0d5f992655f','current exact source canonical authority wins before generic terminology projection');
 assert.equal(H(target),'46a2bbb75442bc0eb0b41cda62e91ca231b6a8329b4b014fee30b0d5f992655f');assert.equal(target,page.result[7]);
 assert.equal(contextualEmphasisMapper(source,target,context)('SCRUB – WIPE – RINSE'),'刷洗、擦拭、沖洗');
 assert.equal(contextualEmphasisMapper(source,target.replace('不得','可以'),context)('SCRUB – WIPE – RINSE'),null);
 assert.equal(contextualEmphasisMapper(source,target,{...context,nativePageLines:[]})('SCRUB – WIPE – RINSE'),null);
});

test('current complete duration reading emphasizes the same exact numeric value in Chinese, never the superseded English unit',()=>{
 const source='2.5 HOURS, Foamtec PM Kit with DI water',target='2.5 小時，使用豐美國際保養套件搭配去離子水。',context={nativePageLines:[source]};
 assert.equal(contextualEmphasisMapper(source,target,context)('2.5 HOURS'),'2.5 小時');
 assert.equal(contextualEmphasisMapper(source,target.replace('2.5','3.5'),context)('2.5 HOURS'),null);
 assert.equal(contextualEmphasisMapper(source,target,{nativePageLines:[]})('2.5 HOURS'),null);
 assert.equal(contextualEmphasisMapper(source,target.replace('小時','分鐘'),context)('2.5 HOURS'),null);
});
test('complete ordered equipment emphasis supports the actual number of verified distinct source/target names',()=>{
 const names=Array.from({length:30},(_,i)=>'Model '+(4100+i)+' DSW i-line');
 const src=names.map(n=>n+' Wafer Stepper').join('; '),target=names.map(n=>n+' 晶圓步進式曝光機').join('；');
 const spans=names.map(n=>n+' Wafer Stepper');
 const result=reviewedEquipmentEmphasisRanges(src,target,spans);
 assert.equal(result?.length,30);assert.deepEqual(result.map(r=>target.slice(r.start,r.end)),names.map(n=>n+' 晶圓步進式曝光機'));
 assert.equal(reviewedEquipmentEmphasisRanges(src,target,[...spans.slice(0,29),spans[0]]),null);
});

test('all nine retained original style-owner pins use exact approved target successors while preserving the same emphasis spans',async()=>{
 const {contextualEmphasisFixturePins:pins,currentContextualEmphasisFixtureTarget:resolve}=await import('./contextual-emphasis-source-fixture.mjs'),{default:packs}=await import('../src/public-draft-result-pack.json',{with:{type:'json'}}),{createHash}=await import('node:crypto');const H=s=>createHash('sha256').update(s).digest('hex');
 const atoms={'amat-wxp-wxz-correct:6:12':'THOROUGH AND EFFECTIVE FINAL WIPE-DOWN','foamtec-03:8:9':'CRITICAL','foamtec-27:5:8':'SCRUB – WIPE – RINSE','foamtec-20:1:18':'2.5 HOURS','foamtec-02:4:11':'THOROUGH AND EFFECTIVELY WIPEDOWN'};
 let changed=0;for(const pin of pins){const [id,page,ordinal,edition,sourceSHA,oldTargetSHA]=pin,d=packs.find(x=>x.id===id),s=d.nativeSkeleton[page-1],lines=s.units.map(u=>u.orig),source=lines.find(x=>H(x)===sourceSHA),adj=d.nativeSkeleton.slice(Math.max(0,page-2),page+1).flatMap(x=>x.units.map(u=>u.orig));assert.ok(source);
  const a=resolve(pin,source,lines,adj);assert.equal(H(a.target),a.expectedTargetSHA);
  if(a.expectedTargetSHA!==oldTargetSHA){const atom=atoms[[id,page,ordinal].join(':')],map=contextualEmphasisMapper(source,a.target,{edition,page,nativePageLines:lines,nativeAdjacentPageLines:adj});assert.ok(atom);const targetSpan=map(atom);assert.ok(targetSpan);assert.equal(H(targetSpan),a.expectedSpanSHA);assert.equal(contextualEmphasisMapper(source,a.target,{edition,page,nativePageLines:[],nativeAdjacentPageLines:adj})(atom),null);changed++;}
 }
 assert.equal(changed,5);
});

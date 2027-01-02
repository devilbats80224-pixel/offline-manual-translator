import {compileSourceExtraction,layoutFixtureSource,layoutSingletonSelectionSource} from './source-extraction-closure.mjs';
import assert from 'node:assert/strict';
import test from 'node:test';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {runInNewContext} from 'node:vm';
import {hasPublicTrailingUrlPage,preparePublicTrailingUrlHostIntent,publicTrailingUrlRows} from '../src/public-trailing-url-host-intent.mjs';
import {fo13HostReading} from '../src/public-fo13-native-binding.mjs';
import {bindReviewedKlaBoldRow} from '../src/pdf-style.mjs';
const text=path=>readFile(new URL('../'+path,import.meta.url),'utf8');

test('compact BOM, contextual emphasis and grouped source transitive sources change the actual native worker version',async()=>{
 const packager=await text('build.mjs');
 const first=packager.indexOf('const nativeWorkerFiles='),last=packager.indexOf('const nativePdfWorker=',first);
 assert.ok(first>=0&&last>first);
 const dependencies=['src/public-dual-bom-descriptor.mjs','src/public-dual-bom-worker-proof.mjs',
  'src/reconstructed-bom-omission-budget.mjs','src/public-reconstructed-body-reading.mjs','src/public-reconstructed-body-catalog.json','src/vendor-catalog-terms.mjs','src/pdf-contextual-emphasis.mjs','src/approved-domain-relations.mjs','src/protected-operational-relations.mjs','src/publisher-wipe-operation-relations.mjs','src/publisher-repeat-relations.mjs','src/native-raised-degree-groups.mjs','src/ocr-coverage.mjs','src/source-graphic-inventory.mjs'];
 async function version(opaque,modified){
  const source='(async()=>{'+packager.slice(first,last)+'return nativeWorkerVersion;})()';
  return runInNewContext(source,{nativeWorkerBuild:true,trainedPublic:false,nativeOpaqueReview:opaque,createHash,
   readFile:async path=>path===modified?(await text(path))+'\n// exact mutation':text(path)});
 }
 for(const opaque of [false,true]){
  const before=await version(opaque);
  for(const path of dependencies)assert.notEqual(await version(opaque,path),before,path);
 }
});

test('stale compact BOM reviews never fall through to ordinary composition',async()=>{
 const src=await text('src/layout.mjs');
 const a=src.indexOf('    const pendingCurrent='),b=src.indexOf('    if(!pendingCurrent()){observeGeneric(',a);
 assert.ok(a>0&&b>a,'exact pending-current gate must exist');
 const constructGate=new Function('pending','singletonPending','publicBomStartCurrent','telStartCurrent','urlCurrent','klaBoldStartCurrent','fo13Current','fitCurrent','atomicCurrent','visualAdmissionCurrent','joinedFo13',src.slice(a,b)+'return pendingCurrent;');
 const gate=(pending,publicBomStartCurrent,urlCurrent=()=>true,klaBoldStartCurrent=()=>true,fo13Current=()=>true,fitCurrent=()=>true,atomicCurrent=()=>true)=>constructGate(pending,null,publicBomStartCurrent,()=>true,urlCurrent,klaBoldStartCurrent,fo13Current,fitCurrent,atomicCurrent,()=>true);
 assert.equal(constructGate(null,null,()=>true,()=>false,()=>true,()=>true,()=>true,()=>true,()=>true,()=>true)(),false,'TEL stale guard stays independent');
 let live=true;const pending={displayPages:[{rows:[{kind:'public-bom',current:()=>live}]}]};
 assert.equal(gate(pending,()=>true)(),true);live=false;assert.equal(gate(pending,()=>true)(),false);
 assert.equal(gate(null,()=>false)(),false,'worker refusal cannot erase initial marker supersession');
 assert.equal(gate(null,()=>true,()=>false)(),false,'independent URL custody also rejects stale source');
 assert.equal(gate(null,()=>true,()=>true,()=>false)(),false,'independent KLA custody rejects stale source');
 assert.equal(gate(null,()=>true,()=>true,()=>true,()=>false)(),false,'Fo13 initial custody rejects stale after refusal');
 assert.equal(gate(null,()=>true,()=>true,()=>true,()=>true,()=>false)(),false,'fit custody stays independent');
 assert.equal(gate(null,()=>true,()=>true,()=>true,()=>true,()=>true,()=>false)(),false,'atomic custody stays independent');
 assert.equal(constructGate(null,null,()=>true,()=>true,()=>true,()=>true,()=>true,()=>true,()=>true,()=>true,{current:()=>false})(),false,'stale joined native receipt cannot fall through');
 for(const kind of ['trailing-url-prefix','trailing-url-companion','fo13-two-line','atomic-primary','disjoint-fit']){
  let urlLive=true;const urlPending={displayPages:[{rows:[{kind,current:()=>urlLive}]}]};
  assert.equal(gate(urlPending,()=>true)(),true,kind);urlLive=false;assert.equal(gate(urlPending,()=>true)(),false,kind);
 }
 const start=src.indexOf('\n    if(pending){',src.indexOf('    const settled=await settleNativeWhiteProcedureAttempt(',b));
 const end=src.indexOf('  }};',start);
 assert.ok(start>0&&end>start,'exercise actual outer fallback');
 const run=new Function('pending','pendingCurrent','attempt','rejected','staleProcedure','discardAdopted','scopedDiagnostic','explicitSave','retryTarget','artwork','nativeOnce','adoptedHostCanvas',
  'const observeGeneric=()=>{},singletonCompositionTrace=null,fo13AttemptPage=null;return (async()=>{'+src.slice(start,end)+'})()');
 let calls=0;
 assert.equal(await run(null,gate(null,()=>false),async()=>{calls++;return 'ordinary';},Symbol(),Symbol(),()=>{},null,true,null,{stopped:()=>false},null,null),null);
 assert.equal(calls,0,'failed worker cannot restart stale original group');
 for(const mode of ['before','during-reply','during-error']){
  live=mode!=='before';let ordinary=0,native=0,discard=0;
  const result=await run(pending,gate(pending,()=>true),async input=>{
   if(input===null){ordinary++;return 'ordinary';}
   native++;live=false;
   if(mode==='during-error')throw Error('private stale work');
   return 'candidate';
  },Symbol(),Symbol(),()=>discard++,null,true,null,{stopped:()=>false},null,null);
  assert.equal(result,null,mode);assert.equal(ordinary,0,mode);
  assert.equal(native,mode==='before'?0:1,mode);assert.equal(discard,1,mode);
 }
});

test('initial exact BOM custody survives intervening selection awaits and refusal fallback cleanup',async()=>{
 const src=await text('src/layout.mjs'),a=src.indexOf('    const editionHex=await digest;'),b=src.indexOf('    let adoptedHostCanvas,retryTarget;',a);
 assert.ok(a>=0&&b>a);
 const atomicA=src.indexOf('  let atomicPrimaryRevision=0;'),atomicB=src.indexOf('  let disjointFitRevision=0;',atomicA);
 assert.ok(atomicA>=0&&atomicB>atomicA);
 const phaseStart=src.indexOf('const uiLayoutPhase='),phaseEnd=src.indexOf('if(uiCheckpoint)await uiCheckpoint();',phaseStart);assert.ok(phaseStart>=0&&phaseEnd>phaseStart);const phaseLine=src.slice(phaseStart,phaseEnd);
 const select=await compileSourceExtraction({sourceURL:layoutFixtureSource,source:src,body:'return (async function(){\nconst uiCheckpoint=null,visualLane=null,backgroundOrdinaryVisual=false;'+phaseLine+src.slice(atomicA,atomicB)+layoutSingletonSelectionSource(src)+src.slice(a,b),async:true,
  mockImports:['prepareDualBomMarkerPlan','prepareFo17CompactMarkerPlan'],prelude:`const {digest,sections,checkedTelCompositeSave,checkedDisplaySave,checkedNativeReview,checkedScopedSave}=ctx;
  const previewPage=null,directCanvases=null,hostRenderer=null,nativeHostPreview=null,documentBuffer={byteLength:1},
  artworkControl={nativeExplicitSave:true,signal:new AbortController().signal},artwork={stopped:()=>false},reconstructedBodyProofs=new Map(),nativeReplacementProducer=null,klaBoldRevisions=new WeakMap(),fo13Revisions=new WeakMap();`,suffix:'return pending;}).call({sections});'});
 // Edition is now captured once before selection. Exercise the remaining actual
 // awaited review boundaries; Fo17 intentionally skips legacy/scoped review.
 for(const lane of ['public-bom','fo17-compact'])for(const phase of lane==='public-bom'?['native-review','scoped-review','tel-refusal']:['tel-refusal']){
  let live=true,reads=0,display=0,tel=0,native=0,scoped=0;
  const plan=()=>({current:()=>live}),none=()=>null;
  const digest={then(ok){reads++;ok('a'.repeat(64));}};
  assert.equal(await select({digest,sections:[{p:1,units:[],view:{rotation:0,viewBox:[0,0,612,792]}}],prepareDualBomMarkerPlan:lane==='public-bom'?plan:none,prepareFo17CompactMarkerPlan:lane==='fo17-compact'?plan:none,
   hasPublicTrailingUrlPage,preparePublicTrailingUrlHostIntent,publicTrailingUrlRows,fo13HostReading,bindReviewedKlaBoldRow,
   checkedNativeReview:async()=>{native++;if(phase==='native-review')live=false;return null;},
   checkedScopedSave:async()=>{scoped++;if(phase==='scoped-review')live=false;return null;},
   checkedTelCompositeSave:async()=>{tel++;if(phase==='tel-refusal')live=false;return null;},
   checkedDisplaySave:async()=>{display++;return null;}}),null);
  assert.equal(display,0,lane+' '+phase+' stale source dispatched display worker');
  assert.equal(tel,phase==='tel-refusal'?1:0);assert.equal(reads,1,'exact edition read once');
  assert.equal(native,lane==='public-bom'?1:0);assert.equal(scoped,lane==='public-bom'&&phase!=='native-review'?1:0);
 }
 const g=src.indexOf('    const procedureGuards='),h=src.indexOf('\n',g);
 const guards=new Function('telStart','telStartCurrent','publicBomStart','fo17Start','publicBomStartCurrent','review','klaBoldStart','fo13Start','fo13Page4Start','fo13Current','fitCurrent','atomicCurrent',src.slice(g,h)+'return procedureGuards;');
 for(const lane of ['public-bom','fo17-compact']){
  let live=true,fn=()=>live;const list=guards(null,()=>true,lane==='public-bom'?[{}]:[],lane==='fo17-compact'?[{}]:[],fn,null,[],null,null,()=>true,()=>true,()=>true);
  assert.ok(list.every(check=>check()));live=false;assert.ok(list.some(check=>!check()),lane+' fallback cleanup has no initial guard');
 }
 for(const kind of ['fit','atomic']){
  let live=true;const fn=()=>live,list=guards(null,()=>true,[],[],()=>true,null,[],null,null,()=>true,kind==='fit'?fn:()=>true,kind==='atomic'?fn:()=>true);
  assert.ok(list.every(check=>check()));live=false;assert.ok(list.some(check=>!check()),kind+' fallback cleanup has no initial guard');
 }
 for(const lane of ['kla-bold','fo13-two-line','fo13-page4']){let live=true,fn=()=>live;const list=guards(null,()=>true,[],[],()=>true,null,lane==='kla-bold'?[{current:fn}]:[],lane==='fo13-two-line'?{}:null,lane==='fo13-page4'?{}:null,fn,()=>true,()=>true);assert.ok(list.every(check=>check()));live=false;assert.ok(list.some(check=>!check()),lane+' fallback cleanup has no initial guard');}
});

test('actual display selection never queues a new worker after initial compact custody changes',async()=>{
 const src=await text('src/layout.mjs'),a=src.indexOf('  async function checkedDisplaySave('),b=src.indexOf('  const canWarm=',a);
 assert.ok(a>=0&&b>a);
 const run=await compileSourceExtraction({sourceURL:layoutFixtureSource,source:src,body:src.slice(a,b),
  mockImports:['pdfjs','prepareFo17CompactMarkerPlan','prepareDualBomMarkerPlan','planScopedSavePages','nativeDisplayCandidate'],prelude:`const {documentBuffer,digest,sections,nativeReplacementProducer}=ctx;
  const pipePDF=()=>({}),imageGeometry=new Map();`,suffix:'return checkedDisplaySave;'});
 for(const lane of ['public-bom','fo17-compact'])for(const phase of ['document-open','worker-null','worker-refused','already-stale']){
  let live=phase!=='already-stale',calls=0,opens=0,disposed=0;
  const view={rotation:0,viewBox:[0,0,612,792]},unit={},compact={p:phase==='document-open'?2:1,units:[unit],view},competingUnit={orig:'foreign display source',tr:'外部顯示',boxes:[{x:100,y:100,w:30,h:10}]},competing={p:1,units:[competingUnit],view};
  // The current selected-only compact producer does not need an extra
  // parser. To genuinely revoke during document-open, supply a preceding
  // independent display candidate that must enter the original-source path
  // before the compact page. Never simulate a parser event that cannot occur.
  const sections=phase==='document-open'?[competing,compact]:[compact];
  const plan=({section})=>section===compact?{current:()=>live,rows:[{}],entries:[{unit}]}:null,none=()=>null;
  const ctx={planScopedSavePages:()=>[],nativeDisplayCandidate:({unit})=>unit===competingUnit?{rowIndex:0,kind:'display',original:unit.orig,localized:unit.tr,boxes:unit.boxes}:null,documentBuffer:new ArrayBuffer(1),digest:Promise.resolve('a'.repeat(64)),sections,
   pdfjs:{getDocument:()=>{opens++;return {promise:Promise.resolve().then(()=>{assert.equal(phase,'document-open');live=false;return {getPage:()=>{throw Error('stale source reached page read');}};}),destroy:async()=>{disposed++;}};}},
   prepareFo17CompactMarkerPlan:lane==='fo17-compact'?plan:none,prepareDualBomMarkerPlan:lane==='public-bom'?plan:none,
   nativeReplacementProducer:async()=>{calls++;live=false;return phase==='worker-refused'?{refused:true}:null;}};
  assert.equal(await run(ctx)(undefined,undefined,null,null,()=>live),null);
  assert.equal(calls,phase==='worker-null'||phase==='worker-refused'?1:0,lane+' '+phase);
  assert.equal(opens,phase==='document-open'?1:0,lane+' '+phase+' actual source parser');
  assert.equal(disposed,opens,lane+' '+phase+' exact parser disposal');
 }
});

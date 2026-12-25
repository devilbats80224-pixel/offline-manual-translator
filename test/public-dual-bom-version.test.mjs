import assert from 'node:assert/strict';
import test from 'node:test';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {runInNewContext} from 'node:vm';
const text=path=>readFile(new URL('../'+path,import.meta.url),'utf8');

test('every compact BOM transitive source changes the actual native worker version',async()=>{
 const packager=await text('build.mjs');
 const first=packager.indexOf('const nativeWorkerFiles='),last=packager.indexOf('const nativePdfWorker=',first);
 assert.ok(first>=0&&last>first);
 const dependencies=['src/public-dual-bom-descriptor.mjs','src/public-dual-bom-worker-proof.mjs',
  'src/reconstructed-bom-omission-budget.mjs','src/public-reconstructed-body-reading.mjs','src/public-reconstructed-body-catalog.json','src/vendor-catalog-terms.mjs'];
 async function version(opaque,modified){
  const source='(async()=>{'+packager.slice(first,last)+'return nativeWorkerVersion;})()';
  return runInNewContext(source,{nativeWorkerBuild:true,nativeOpaqueReview:opaque,createHash,
   readFile:async path=>path===modified?(await text(path))+'\n// exact mutation':text(path)});
 }
 for(const opaque of [false,true]){
  const before=await version(opaque);
  for(const path of dependencies)assert.notEqual(await version(opaque,path),before,path);
 }
});

test('stale compact BOM reviews never fall through to ordinary composition',async()=>{
 const src=await text('src/layout.mjs');
 const a=src.indexOf('    const pendingCurrent='),b=src.indexOf('    if(!pendingCurrent())return null;',a);
 assert.ok(a>0&&b>a,'exact pending-current gate must exist');
 const constructGate=new Function('pending','publicBomStartCurrent','telStartCurrent',src.slice(a,b)+'return pendingCurrent;');
 const gate=(pending,publicBomStartCurrent)=>constructGate(pending,publicBomStartCurrent,()=>true);
 assert.equal(constructGate(null,()=>true,()=>false)(),false,'TEL stale guard stays independent');
 let live=true;const pending={displayPages:[{rows:[{kind:'public-bom',current:()=>live}]}]};
 assert.equal(gate(pending,()=>true)(),true);live=false;assert.equal(gate(pending,()=>true)(),false);
 assert.equal(gate(null,()=>false)(),false,'worker refusal cannot erase initial marker supersession');
 const start=src.indexOf('    if(pending){',b);
 const end=src.indexOf('  }};',start);
 assert.ok(start>0&&end>start,'exercise actual outer fallback');
 const run=new Function('pending','pendingCurrent','attempt','rejected','staleProcedure','discardAdopted','scopedDiagnostic','explicitSave','retryTarget','artwork','nativeOnce','adoptedHostCanvas',
  'return (async()=>{'+src.slice(start,end)+'})()');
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
 const AsyncFunction=Object.getPrototypeOf(async function(){}).constructor;
 const select=new AsyncFunction('ctx',`const {digest,sections,prepareDualBomMarkerPlan,prepareFo17CompactMarkerPlan,checkedTelCompositeSave,checkedDisplaySave}=ctx;
 const previewPage=null,directCanvases=null,hostRenderer=null,nativeHostPreview=null,documentBuffer={byteLength:1},
 artworkControl={nativeExplicitSave:true,signal:new AbortController().signal},artwork={stopped:()=>false},
 pdfPreviewSections=s=>s,readPublicPrimaryBodyReading=()=>null,readReviewedContextualNative=()=>null,
 telCompositeEdition='foreign',telCompositeBytes=2,prepareTelCompositeHostPlan=()=>null,
 checkedNativeReview=async()=>null,checkedScopedSave=async()=>null;
 ${src.slice(a,b)}return pending;`);
 for(const lane of ['public-bom','fo17-compact'])for(const phase of ['active-edition','tel-refusal']){
  let live=true,reads=0,display=0,tel=0;
  const plan=()=>({current:()=>live}),none=()=>null;
  const digest={then(ok){if(++reads===2&&phase==='active-edition')live=false;ok('a'.repeat(64));}};
  assert.equal(await select({digest,sections:[{units:[]}],prepareDualBomMarkerPlan:lane==='public-bom'?plan:none,prepareFo17CompactMarkerPlan:lane==='fo17-compact'?plan:none,
   checkedTelCompositeSave:async()=>{tel++;if(phase==='tel-refusal')live=false;return null;},
   checkedDisplaySave:async()=>{display++;return null;}}),null);
  assert.equal(display,0,lane+' '+phase+' stale source dispatched display worker');
  assert.equal(tel,phase==='active-edition'?0:1);
 }
 const g=src.indexOf('    const procedureGuards='),h=src.indexOf('\n',g);
 const guards=new Function('telStart','telStartCurrent','publicBomStart','fo17Start','publicBomStartCurrent','review',src.slice(g,h)+'return procedureGuards;');
 for(const lane of ['public-bom','fo17-compact']){
  let live=true,fn=()=>live;const list=guards(null,()=>true,lane==='public-bom'?[{}]:[],lane==='fo17-compact'?[{}]:[],fn,null);
  assert.ok(list.every(check=>check()));live=false;assert.ok(list.some(check=>!check()),lane+' fallback cleanup has no initial guard');
 }
});

test('actual display selection never queues a new worker after initial compact custody changes',async()=>{
 const src=await text('src/layout.mjs'),a=src.indexOf('  async function checkedDisplaySave('),b=src.indexOf('  const canWarm=',a);
 assert.ok(a>=0&&b>a);
 const run=new Function('ctx',`const {documentBuffer,digest,pdfjs,sections,nativeReplacementProducer,prepareFo17CompactMarkerPlan,prepareDualBomMarkerPlan}=ctx;
 const pipePDF=()=>({}),pdfPreviewSections=s=>s,planScopedSavePages=()=>[],imageGeometry=new Map(),
 readReviewedContextualNative=()=>null,nativeDisplayCandidate=()=>null,readPublicPrimaryBodyReading=()=>null;
 ${src.slice(a,b)}return checkedDisplaySave;`);
 for(const lane of ['public-bom','fo17-compact'])for(const phase of ['document-open','worker-null','worker-refused']){
  let live=true,calls=0,disposed=0;
  const unit={},section={p:1,units:[unit],view:{rotation:0,viewBox:[0,0,612,792]}},plan=()=>({current:()=>true,rows:[{}],entries:[{unit}]}),none=()=>null;
  const ctx={documentBuffer:new ArrayBuffer(1),digest:Promise.resolve('a'.repeat(64)),sections:[section],
   pdfjs:{getDocument:()=>({promise:Promise.resolve().then(()=>{if(phase==='document-open')live=false;return {}; }),destroy:async()=>{disposed++;}})},
   prepareFo17CompactMarkerPlan:lane==='fo17-compact'?plan:none,prepareDualBomMarkerPlan:lane==='public-bom'?plan:none,
   nativeReplacementProducer:async()=>{calls++;live=false;return phase==='worker-refused'?{refused:true}:null;}};
  assert.equal(await run(ctx)(undefined,undefined,null,null,()=>live),null);
  assert.equal(calls,phase==='document-open'?0:1,lane+' '+phase);
  assert.equal(disposed,1);
 }
});

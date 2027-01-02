import {currentFo13NativeSaveOwners} from '../src/fo13-native-preview-custody.mjs';
import {ordinarySourceStage} from '../src/ordinary-source-stage-diagnostic.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {createReviewedSingletonCompositionTrace} from '../src/native-reviewed-singleton-carrier.mjs';
import {readFileSync} from 'node:fs';
import {nativeWhiteProcedureRowPlan,sameNativeWhiteProcedureRow,nativeWhiteProcedureCropProof,bindNativeWhiteProcedureRow,nativeWhiteProcedureAnnotationBoxes,settleNativeWhiteProcedureAttempt} from '../src/native-white-procedure-row.mjs';
const ops=Object.fromEntries(['save','restore','paintFormXObjectBegin','paintFormXObjectEnd','transform','setTextRenderingMode','setTextMatrix','endText','showText','setCharSpacing','setStrokeRGBColor','setFillRGBColor','setFont','beginText','dependency'].map((k,i)=>[k,i+10]));
const source='Do not remove the sample first.';
const box={x:100,y:500,w:180,h:11};
const item={str:source,dir:'ltr',transform:[11,0,0,11,100,500],width:180,height:11};
const row=(x,text,color='#000000')=>[
 [ops.beginText,null],[ops.setFont,['one',11]],[ops.setTextMatrix,[[1,0,0,1,x,500]]],
 [ops.setFillRGBColor,[color]],[ops.setStrokeRGBColor,[color]],[ops.showText,[[...text].map(unicode=>({unicode}))]],[ops.endText,null]
];
const rows=[...row(100,'Do not '),...row(135,'remove the sample first.')];
const list=rs=>({fnArray:rs.map(r=>r[0]),argsArray:rs.map(r=>r[1])});
const plan=(rs=rows,items=[item])=>nativeWhiteProcedureRowPlan({source,box,items,opList:list(rs),ops});
test('white procedure proof binds complete native text and display operator geometry',()=>{
 const a=plan();assert.ok(a);assert.equal(a.length,2);assert.equal(sameNativeWhiteProcedureRow(a,plan()),true);
 const shifted=plan([...row(100,'Do not '),...row(136,'remove the sample first.')]);assert.ok(shifted);
 assert.equal(sameNativeWhiteProcedureRow(a,shifted),false);
 assert.equal(sameNativeWhiteProcedureRow(a,shifted.map(r=>({...r,x:a[shifted.indexOf(r)].x,font:'another'}))),false);
 const dep=[rows[0],[ops.dependency,['one']],...rows.slice(1)];assert.ok(plan(dep));
 assert.equal(plan([rows[0],[ops.dependency,['foreign']],...rows.slice(1)]),null);
});
test('row proof rejects incomplete, foreign, colored, wrong order, transformed, and nonfill text',()=>{
 for(const rs of [row(100,'Do not '),[...rows,...row(280,'other')],[...row(100,'Do not '),...row(135,'remove the sample first.','#0000ff')],
    [...row(135,'remove the sample first.'),...row(100,'Do not ')],[[ops.transform,[2,0,0,2,0,0]],...rows],
    [[ops.setTextRenderingMode,[1]],...rows], [...row(100,'Do not '),...row(135,'remove the sample next.')]])
   assert.equal(plan(rs),null);
 assert.equal(plan(rows,[item,item]),null);
 assert.equal(plan(rows,[{...item,width:179}]),null);
});
test('wide independent crop proves white backing and exact outside, without weakening legacy caps',()=>{
 const W=1050,H=50,scope={x:5,y:3,w:1040,h:44},blank=new Uint8ClampedArray(W*H*4).fill(255),original=blank.slice();
 for(let y=10;y<32;y++)for(let x=12;x<120;x++){const j=(y*W+x)*4;original[j]=original[j+1]=original[j+2]=30;}
 assert.equal(nativeWhiteProcedureCropProof(original,blank,W,H,scope),true);
 const art=blank.slice();art[(10*W+130)*4]=0;assert.equal(nativeWhiteProcedureCropProof(original,art,W,H,scope),false);
 const outside=blank.slice();outside[0]=200;assert.equal(nativeWhiteProcedureCropProof(original,outside,W,H,scope),false);
 const clipped=original.slice();clipped[(3*W+10)*4]=0;assert.equal(nativeWhiteProcedureCropProof(clipped,blank,W,H,scope),false);
 assert.equal(nativeWhiteProcedureCropProof(blank,blank,W,H,scope),false);
 assert.equal(nativeWhiteProcedureCropProof(original,blank,W,H,{...scope,w:1041,h:60}),false);
});

test('asynchronously changed source, target, row owner or geometry never remains current',async()=>{
 for(const mutate of [u=>u.tr='其他文字',u=>u.orig+='?',u=>u.boxes=[...u.boxes],u=>u.boxes[0]={...u.boxes[0]},u=>u.boxes[0].x++,u=>u.boxes[0].noOverlay=true]){
  const unit={orig:source,tr:'已確認的譯文',boxes:[{...box}]};
  const binding=bindNativeWhiteProcedureRow(unit,()=>true);
  assert.ok(binding.current());await Promise.resolve();mutate(unit);assert.equal(binding.current(),false);
  assert.equal(binding.target,'已確認的譯文');assert.equal(binding.box.x,box.x);
 }
 const unit={orig:source,tr:'已確認的譯文',boxes:[{...box}]};let owner=true;
 const binding=bindNativeWhiteProcedureRow(unit,()=>owner);await Promise.resolve();owner=false;assert.equal(binding.current(),false);
});
test('all-intent annotation rectangles are retained even when hidden or print-only; malformed lists fail closed',()=>{
 const hidden={rect:[1,2,3,4],hidden:true},print={rect:[5,6,7,8],viewable:false,printable:true};
 assert.deepEqual(nativeWhiteProcedureAnnotationBoxes([hidden,print]),[[1,2,3,4],[5,6,7,8]]);
 let getterCalled=false;
 const accessor={};Object.defineProperty(accessor,'rect',{get(){getterCalled=true;throw Error('untrusted getter');}});
 const rect=[0,1,2,3];Object.defineProperty(rect,'1',{get(){getterCalled=true;throw Error('untrusted getter');}});
 for(const value of [null,[{}],[{rect:[0,0,0,1]}],[{rect:[0,0,1,NaN]}],Array(1),[{rect:[0,,2,3]}],[accessor],[{rect}]])assert.equal(nativeWhiteProcedureAnnotationBoxes(value),null);
 assert.equal(getterCalled,false);
});

test('actual export attempt dispatch never falls back or exposes a stale procedure result',async()=>{
 const layout=readFileSync(new URL('../src/layout.mjs',import.meta.url),'utf8');
 const start=layout.lastIndexOf('\n    const fo13NativeSaveCurrent=')+1;
 const end=layout.indexOf('\n  }};',start);
 assert.ok(start>=0&&end>start,'actual dispatch boundary');
 const AsyncFunction=Object.getPrototypeOf(async function(){}).constructor;
 const dispatch=new AsyncFunction('pending','attempt','staleProcedure','rejected','discardAdopted','adoptedHostCanvas',
   'artwork','nativeOnce','explicitSave','retryTarget','scopedDiagnostic','pendingCurrent','observeGeneric','singletonCompositionTrace','fo13Start','fo13Page4Start','currentFo13NativeSaveOwners',layout.slice(start,end));
 const stale=Symbol('stale'),rejected=Symbol('review rejection'),good={blob:'fixture'};
 const run=async(pending,responses,retry=false,fo13Start=null)=>{
  let calls=0,discarded=0;const stages=[],details=[],trace=pending?createReviewedSingletonCompositionTrace():null;const composition=trace?.begin();
  const result=await dispatch(pending,async()=>{if(calls===0&&responses[0]===null){composition?.plan('generic-plan-ready');composition?.stage('generic-stamp-fit-held');composition?.stage('composition-output');}return responses[calls++];},stale,rejected,()=>discarded++,null,
    {stopped:()=>false},null,retry||fo13Start!==null,retry?{}:null,{},()=>true,(stage,detail)=>{if(stage==='native-export-fallback-composition-held')details.push(detail);else stages.push(stage);},trace,fo13Start,null,currentFo13NativeSaveOwners);
  if(trace){assert.equal(trace.begin(),null);const first=responses[0]===null?{plan:'generic-plan-ready',stage:'generic-stamp-fit-held'}:{plan:null,stage:'composition-entered'};assert.deepEqual(trace.read('composition-held'),first);assert.deepEqual(details,stages.includes('native-export-fallback-entered')?[first]:[]);}else assert.deepEqual(details,[]);
  return {result,calls,discarded,stages};
 };
 assert.deepEqual(await run({scoped:true},[stale,good]),{result:null,calls:1,discarded:1,stages:['native-export-null-pending-stale']});
 assert.deepEqual(await run({scoped:true},[rejected,stale,good],true),{result:null,calls:2,discarded:1,stages:['native-export-null-retry-stale']});
 assert.deepEqual(await run(null,[stale,good]),{result:null,calls:1,discarded:0,stages:['native-export-null-fallback-stale']});
 assert.deepEqual(await run({scoped:true},[null,good]),{result:good,calls:2,discarded:1,stages:['native-export-fallback-entered']});
 assert.deepEqual(await run({scoped:true},[good]),{result:good,calls:1,discarded:0,stages:[]});
 assert.deepEqual(await run(null,[null]),{result:null,calls:1,discarded:0,stages:['native-export-null-fallback-empty']});
 const requiredFo13={section:{p:4},current:()=>true};
 assert.deepEqual(await run({scoped:true},[good],false,requiredFo13),{result:null,calls:1,discarded:0,stages:['native-export-null-fo13-owner-held']});
 assert.deepEqual(await run(null,[good],false,requiredFo13),{result:null,calls:0,discarded:0,stages:['native-export-null-fo13-owner-held']});
});

test('mixed stale plus competing native rejection or cleanup failure always keeps stale priority',async()=>{
 const stale=Symbol('stale'),rejected=Symbol('review rejection'),ok={blob:'good'},failure=Error('cleanup');
 for(const concurrent of [rejected,null,ok,failure]){
  let live=true,cleanup=0;
  const run=async()=>{try{await Promise.resolve();if(concurrent===failure)throw failure;return concurrent;}
   finally{live=false;cleanup++;}};
  assert.equal(await settleNativeWhiteProcedureAttempt(run,[()=>live],stale),stale);
  assert.equal(cleanup,1);
 }
 assert.equal(await settleNativeWhiteProcedureAttempt(async()=>rejected,[()=>true],stale),rejected);
 assert.equal(await settleNativeWhiteProcedureAttempt(async()=>ok,[()=>true],stale),ok);
 await assert.rejects(settleNativeWhiteProcedureAttempt(async()=>{throw failure;},[()=>true],stale),failure);
 // Verify this actual boundary encloses both composition AND disposal, and
 // is routed through the previously exercised actual dispatch.
 const layout=readFileSync(new URL('../src/layout.mjs',import.meta.url),'utf8');
 const start=layout.indexOf('    const settled=await settleNativeWhiteProcedureAttempt(async()=>{');
 const end=layout.indexOf('\n    }\n    const fo13NativeSaveCurrent=',start);
 assert.ok(start>=0&&end>start,'actual settlement and final lease boundary must be present');
 const AsyncFunction=Object.getPrototypeOf(async function(){}).constructor;
 const phaseStart=layout.indexOf('const uiLayoutPhase='),phaseEnd=layout.indexOf('if(uiCheckpoint)await uiCheckpoint();',phaseStart);assert.ok(phaseStart>=0&&phaseEnd>phaseStart);const phaseLine=layout.slice(phaseStart,phaseEnd);
 const invoke=new AsyncFunction('ordinarySourceStage','settleNativeWhiteProcedureAttempt','direct','directSource','compose','alternate',
  'pdfjs','pipePDF','documentBuffer','procedureGuards','staleProcedure','retainedGenericFinalCurrent','const uiCheckpoint=null,artworkControl={},visualLane=null;'+phaseLine+layout.slice(start,end).trimEnd().replace(/\n    \}$/u,''));
 for(const direct of [true,false]){
  let live=true,cleanup=0;
  const compose=async()=>{await Promise.resolve();return rejected;},dispose=async()=>{live=false;cleanup++;};
  const result=await invoke(ordinarySourceStage,settleNativeWhiteProcedureAttempt,direct,{withDocument:compose},compose,{destroy:dispose},
   {getDocument:()=>({promise:Promise.resolve({}),destroy:dispose})},()=>({}),new ArrayBuffer(0),[()=>live],stale,null);
  assert.equal(result,stale);assert.equal(cleanup,1);
  for(const invalidate of [false,true]){
   let retainedLive=true,retainedCleanup=0;
   const good=async()=>ok,discard=async()=>{if(invalidate)retainedLive=false;retainedCleanup++;};
   const retained=await invoke(ordinarySourceStage,settleNativeWhiteProcedureAttempt,direct,{withDocument:good},good,{destroy:discard},
    {getDocument:()=>({promise:Promise.resolve({}),destroy:discard})},()=>({}),new ArrayBuffer(0),[()=>true],stale,()=>retainedLive);
   assert.equal(retained,invalidate?stale:ok);assert.equal(retainedCleanup,1);
  }
 }
});


test('explicit generic unsupported owner rolls back as rejection, never masks genuine stale custody',async()=>{
 const {beginProtectedOwnerPdf,protectedOwnerPdfCommitState,stageProtectedOwnerPdfCommit}=await import('../src/pdf-native-scoped-layout.mjs');
 const source=readFileSync(new URL('../src/native-generic-commit-collector.mjs',import.meta.url),'utf8'),layout=readFileSync(new URL('../src/layout.mjs',import.meta.url),'utf8');
 const from=source.indexOf('const hex='),to=source.indexOf('export function createReviewedGenericCommitCollector(');assert.ok(from>=0&&to>from);
 class PDFDocument{}
 const makeView=scale=>({viewBox:[0,0,100,100],rotation:0,userUnit:1,scale,transform:[scale,0,0,-scale,0,100*scale],convertToViewportPoint:(x,y)=>[x*scale,100*scale-y*scale],clone:({scale})=>makeView(scale)});
 const build=new Function('PDFDocument','beginProtectedOwnerPdf','protectedOwnerPdfCommitState','captureReviewedGenericNativeTransactionOwner','fastExactPhysicalSourceBytesEqual',source.slice(from).replaceAll('export ','')+'return createReviewedGenericCommitCollector;');
 const start=layout.indexOf('          let ownerTransaction=null,ownerFailed=false,pdfOwner=null,genericOwnerRefusal=null,ordinaryStampRow=null,ordinaryStampCommitted=false;'),declEnd=layout.indexOf('          if(protectSavedOwners)',start);
 const finalStart=layout.indexOf("          }catch(error){ownerFailed=true;if(genericCollector)noteGeneric('generic-stamp-exception-held');throw error;}\n          finally{",start),finalEnd=layout.indexOf('            if(ownerTransaction){',finalStart);
 const noteStart=layout.indexOf('    const noteGeneric=(stage,detail)=>'),noteEnd=layout.indexOf('\n',noteStart),fitStart=layout.indexOf('          if(genericPageToken&&!found){measuredFallback=true;fit();if(!found)return rejectGenericOwner(',declEnd),fitEnd=layout.indexOf('\n',fitStart);
 assert.ok(noteStart>=0&&noteEnd>noteStart&&start>=0&&declEnd>start&&fitStart>declEnd&&fitEnd>fitStart&&finalStart>fitEnd&&finalEnd>finalStart);
 const AsyncFunction=Object.getPrototypeOf(async function(){}).constructor;
 const run=new AsyncFunction('composition','observeGeneric','genericCollector','tx','rejected','staleProcedure','rollbackOwner','savedCurrent','beforeReject','ownerArrays','ownerLengths','stampedRegions','savedScopes','overlapsNativeReview','layout','overflow','s','t',
  'let savedOwner=null,genericPageToken=true,found=false,measuredFallback=false;const fit=()=>{};'+layout.slice(noteStart,noteEnd)+layout.slice(start,declEnd)+'pdfOwner=tx;try{beforeReject();'+layout.slice(fitStart,fitEnd)+layout.slice(finalStart,finalEnd)+'}');
 const rejected=Symbol('ordinary fallback'),stale=Symbol('stale'),sha='a'.repeat(64);
 for(const mode of ['current','source','terms','abort','foreign','prior-invalid','mixed-error','stale-after-cancel']){
  let live=true,terms=true,aborted=false,ownerLive=true,commands=0,rollbacks=0;const candidate=Uint8Array.of(1,2,3),pageToken={},doc=new PDFDocument(),view=makeView(1),owner={doc:{},edition:sha,page:1,ordinal:0,view,current:()=>ownerLive};
  const collector=build(PDFDocument,beginProtectedOwnerPdf,protectedOwnerPdfCommitState,(p,o)=>p===pageToken&&o===0?owner:null,()=>null)({doc,sourceSha:sha,candidate,candidateSha:sha,current:()=>live&&!aborted});
  const tx=collector.beginOwner({pageToken,ordinal:0,protectedScopes:[[20,20,30,30]],viewports:[makeView(1),makeView(1.5)],current:()=>terms&&!aborted});assert.ok(tx);
  assert.ok(stageProtectedOwnerPdfCommit(tx,[1,1,2,2],()=>commands++));
  if(mode==='mixed-error')collector.holdUnsupported();
  const beforeReject=()=>{if(mode==='source')candidate[0]^=1;if(mode==='terms')terms=false;if(mode==='abort')aborted=true;if(mode==='prior-invalid')ownerLive=false;};
  const trace=createReviewedSingletonCompositionTrace(),composition=trace.begin(),observed=[];
  const actual=await run(composition,stage=>observed.push(stage),collector,mode==='foreign'?{}:tx,rejected,stale,()=>rollbacks++,()=>mode!=='stale-after-cancel'&&live&&terms&&!aborted,beforeReject,[],[],[],[],()=>false,[],[],{p:1},{orig:'',tr:''});
  assert.equal(actual,mode==='current'?rejected:stale,mode);assert.equal(commands,0,mode);assert.equal(rollbacks,1,mode);
  trace.seal();assert.deepEqual(observed,['generic-stamp-fit-held'],mode);assert.deepEqual(trace.read('composition-held'),{plan:null,stage:'generic-stamp-fit-held'},mode);
  assert.equal(collector.readFinalizedLedger(),null,mode);assert.equal(collector.beginOwner({pageToken,ordinal:0,protectedScopes:[[20,20,30,30]],viewports:[makeView(1),makeView(1.5)]}),null,mode);
 }
});
test('large genuine white procedure scope and many exact SHOWs stream without an omission quota',async()=>{
 const long=Array.from({length:80},()=> 'read ').join('').trim(),b={x:100,y:500,w:640,h:11},raw={str:long,dir:'ltr',transform:[11,0,0,11,100,500],width:640,height:11};
 const rr=Array.from({length:80},(_,i)=>row(100+i*8,i===79?'read':'read ')).flat();
 const actual=nativeWhiteProcedureRowPlan({source:long,box:b,items:[raw],opList:list(rr),ops});assert.equal(actual?.length,80);
 const W=1200,H=300,scope={x:10,y:6,w:1180,h:280},blank=new Uint8ClampedArray(W*H*4).fill(255),original=blank.slice();
 for(let y=20;y<40;y++)for(let x=20;x<40;x++)original.set([0,0,0,255],(y*W+x)*4);
 assert.ok(scope.w*scope.h>60000);assert.equal(nativeWhiteProcedureCropProof(original,blank,W,H,scope),true);
 const {nativeWhiteProcedureCropProofRows}=await import('../src/native-white-procedure-row.mjs');let reads=0;
 const read=plane=>(x,y,w,h)=>{reads++;assert.ok(w*h*4<=512*1024);return plane.subarray(y*W*4,(y+h)*W*4);};
 assert.equal(nativeWhiteProcedureCropProofRows(W,H,scope,read(original),read(blank)),true);assert.ok(reads>2);
 const changed=blank.slice();changed[(W*H-1)*4]=0;
 assert.equal(nativeWhiteProcedureCropProofRows(W,H,scope,read(original),read(changed)),false);
 let live=true;assert.equal(nativeWhiteProcedureCropProofRows(W,H,scope,read(original),(...q)=>{live=false;return read(blank)(...q)},()=>live),false);
});

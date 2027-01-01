import test from 'node:test';
import assert from 'node:assert/strict';
test('a live preview phase reaches the external observer before a blocked frame can answer evaluate',async()=>{
 const {installPreviewSchedulingTrace,recordPreviewSchedulingConsole,previewSchedulingPhases}=await import('./preview-scheduling-witness.mjs');
 const oldWindow=globalThis.window,oldDocument=globalThis.document,oldConsole=console.debug;
 const messages=[],outside=[];let receive;
 globalThis.window={};
 globalThis.document={addEventListener(type,cb){assert.equal(type,'paperflow-preview-ui-phase');receive=cb;}};
 console.debug=text=>messages.push(text);
 try{
  installPreviewSchedulingTrace(previewSchedulingPhases);
  const event={target:{id:'pdf-compare-stage'},detail:{page:7,ticket:2,phase:'ui-direct-export-start',at:0}};
  receive(event);
  receive({...event,detail:{...event.detail,phase:'private raw value'}});
  receive({...event,target:{id:'foreign'}});
  assert.equal(messages.length,1);
  assert.equal(recordPreviewSchedulingConsole(outside,messages[0]),true);
  assert.deepEqual(outside,[event.detail]);
  assert.equal(recordPreviewSchedulingConsole(outside,'paperflow-qa-preview-phase:'+JSON.stringify({...event.detail,source:'private raw content'})),false);
  assert.equal(recordPreviewSchedulingConsole(outside,'paperflow-qa-preview-phase:'+JSON.stringify({...event.detail,phase:'private raw value'})),false);
  assert.equal(recordPreviewSchedulingConsole(outside,'paperflow-qa-preview-phase:'+JSON.stringify({...event.detail,at:-1})),false);
  assert.equal(outside.length,1);
  for(let i=0;i<30;i++)recordPreviewSchedulingConsole(outside,'paperflow-qa-preview-phase:'+JSON.stringify({...event.detail,ticket:i+1}));
  assert.equal(outside.length,24);
  assert.equal(outside.at(-1).ticket,30);
  assert.doesNotMatch(JSON.stringify(outside),/private/);
 }finally{globalThis.window=oldWindow;globalThis.document=oldDocument;console.debug=oldConsole;}
});

test('all closed atomic intent, worker, and host stages reach the independent witness',async()=>{
 const {installPreviewSchedulingTrace,recordPreviewSchedulingConsole,previewSchedulingPhases}=await import('./preview-scheduling-witness.mjs');
 const exact=['ui-layout-atomic-background-deferred','ui-layout-atomic-intent-current','ui-layout-atomic-intent-held','ui-layout-atomic-worker-start','ui-layout-atomic-worker-end','ui-layout-atomic-worker-held','ui-layout-atomic-host-start','ui-layout-atomic-host-proved','ui-layout-atomic-host-held','ui-layout-atomic-incompatible'];
 const oldWindow=globalThis.window,oldDocument=globalThis.document,oldConsole=console.debug;const messages=[],outside=[];let receive;
 globalThis.window={};globalThis.document={addEventListener(type,cb){assert.equal(type,'paperflow-preview-ui-phase');receive=cb;}};console.debug=text=>messages.push(text);
 try{installPreviewSchedulingTrace(previewSchedulingPhases);
  for(const phase of exact)receive({target:{id:'pdf-compare-stage'},detail:{page:7,ticket:4,phase,at:0}});
  assert.equal(messages.length,exact.length,'every fixed atomic phase must survive the in-page observer');for(const m of messages)assert.equal(recordPreviewSchedulingConsole(outside,m),true);
  assert.deepEqual(outside.map(r=>r.phase),exact);assert.deepEqual(window.__qaPreviewSchedulingPhases().map(r=>r.phase),exact);
  const foreign={page:7,ticket:4,phase:'ui-layout-atomic-private-raw-text',at:0};receive({target:{id:'pdf-compare-stage'},detail:foreign});assert.equal(messages.length,exact.length);assert.equal(recordPreviewSchedulingConsole(outside,'paperflow-qa-preview-phase:'+JSON.stringify(foreign)),false);
 }finally{globalThis.window=oldWindow;globalThis.document=oldDocument;console.debug=oldConsole;}
});

test('actual ordinary fast painter typed holds reach external witness without arbitrary text',async()=>{
 const {recordPreviewSchedulingConsole,previewSchedulingPhases}=await import('./preview-scheduling-witness.mjs');
 const {ordinaryFastHoldStages}=await import('../src/ordinary-source-stage-diagnostic.mjs');
 const rows=[],prefix='paperflow-qa-preview-phase:';
 assert.ok(ordinaryFastHoldStages.includes('ordinary-fast-source-owner-held'));
 for(const hold of ordinaryFastHoldStages){
  const phase='ui-layout-'+hold;assert.ok(previewSchedulingPhases.includes(phase));
  assert.ok(recordPreviewSchedulingConsole(rows,prefix+JSON.stringify({page:7,ticket:1,at:100,phase})));
 }
 assert.equal(recordPreviewSchedulingConsole(rows,prefix+JSON.stringify({page:7,ticket:1,at:100,phase:'ui-layout-ordinary-fast-private-content-held'})),false);
});

test('style scope diagnostic forwards only opaque current owner identity and rejects private or unrelated variant',async()=>{
 const {installPreviewSchedulingTrace,recordPreviewSchedulingConsole,previewSchedulingPhases}=await import('./preview-scheduling-witness.mjs');
 const oldWindow=globalThis.window,oldDocument=globalThis.document,oldConsole=console.debug,messages=[],outside=[];let receive;
 globalThis.window={};globalThis.document={addEventListener(type,cb){receive=cb;}};console.debug=text=>messages.push(text);
 try{
  installPreviewSchedulingTrace(previewSchedulingPhases);
  const correct={page:7,ticket:2,phase:'ui-layout-ordinary-fast-source-style-p6',at:0,styleOwner:{ordinal:19,session:2,scope:3,selected:5}},send=detail=>receive({target:{id:'pdf-compare-stage'},detail});
  send(correct);send({...correct,styleOwner:{...correct.styleOwner,source:'private'}});send({...correct,phase:'ui-layout-ordinary-fast-source-style-held'});send({...correct,styleOwner:{...correct.styleOwner,ordinal:-1}});
  assert.equal(messages.length,1);assert.ok(recordPreviewSchedulingConsole(outside,messages[0]));assert.deepEqual(outside,[correct]);
  for(const q of [{...correct,styleOwner:{...correct.styleOwner,source:'private'}},{...correct,phase:'ui-layout-ordinary-fast-source-style-held'},{...correct,styleOwner:{...correct.styleOwner,scope:0}}])assert.equal(recordPreviewSchedulingConsole(outside,'paperflow-qa-preview-phase:'+JSON.stringify(q)),false);
 }finally{globalThis.window=oldWindow;globalThis.document=oldDocument;console.debug=oldConsole;}
});

test('actual atomic intent first refusal is finite and survives a blocked later frame',async()=>{
 const {readFile}=await import('node:fs/promises'),{atomicIntentHoldStages}=await import('../src/ordinary-source-stage-diagnostic.mjs'),{recordPreviewSchedulingConsole}=await import('./preview-scheduling-witness.mjs');
 const layout=await readFile(new URL('../src/layout.mjs',import.meta.url),'utf8'),lo=layout.indexOf('function atomicPrimaryHostIntent('),hi=layout.indexOf('let legacyPrimarySingleRevision',lo);assert.ok(lo>=0&&hi>lo);
 const source=layout.slice(lo,hi),compile=new Function('sections','reconstructedBodyProofs','readPublicReconstructedPrimaryGroups','readPublicReconstructedBodyReading','readPublicPrimaryBodyReading','nativeItemOwnershipForPage','atomicPrimaryWireRequest','renderUnitRevision','let atomicPrimaryRevision=0;'+source+'return atomicPrimaryHostIntent;');
 const u=()=>({orig:'source',text:'source',tr:null,boxes:[{x:1,y:2,w:3,h:4,text:'source'}]}),a=u(),b=u(),s={p:1,view:{rotation:0,viewBox:[0,0,100,100]},units:[a,b]},edition='a'.repeat(64),group={group:'closed',nativeOnly:true,rows:[0,1].map(index=>({index,sourceSHA:'b'.repeat(64),targetSHA:'c'.repeat(64),target:'文字',literal:false}))},groups=[group],markers=new Map([a,b].map(u=>[u,{primaryOnly:true,group:'closed',sourceSHA:'b'.repeat(64),targetSHA:'c'.repeat(64),text:'文字',literal:false}])),owner={rows:[a,b].map(()=>({sourceSHA:'b'.repeat(64),lineItemSHAs:['line']}))};
 const run=({proof=true,read=groups,owned=owner,wire=true,current=true,mutate=null}={})=>{const seen=[],undo=mutate?.(),f=compile([s],new Map(proof?[[1,{edition,section:s,token:{}}]]:[]),()=>read,()=>({}),u=>markers.get(u),()=>owned,()=>wire?{}:null,()=>0);try{return {value:f(edition,s,()=>current,true,r=>seen.push(r)),seen};}finally{undo?.();}};
 const cases=[[{proof:false},'group-proof'],[{read:[]},'group-role'],[{owned:null},'ownership'],[{mutate(){const old=markers.get(a);markers.delete(a);return()=>markers.set(a,old);}},'marker'],[{mutate(){a.tr='other';return()=>{a.tr=null;};}},'translation'],[{owned:{rows:[{},owner.rows[1]]}},'member-owner'],[{wire:false},'wire'],[{current:false},'live']];
 for(const [config,why] of cases){const r=run(config),phase='ui-layout-atomic-intent-'+why+'-held';assert.equal(r.value,null);assert.deepEqual(r.seen,[phase]);assert.ok(atomicIntentHoldStages.includes(phase));}
 const ok=run();assert.ok(ok.value.current());assert.deepEqual(ok.seen,[]);
 const rows=[],prefix='paperflow-qa-preview-phase:',first={page:7,ticket:2,phase:'ui-layout-atomic-intent-marker-held',at:1};assert.equal(recordPreviewSchedulingConsole(rows,prefix+JSON.stringify(first)),true);
 for(let i=0;i<50;i++)assert.ok(recordPreviewSchedulingConsole(rows,prefix+JSON.stringify({page:7,ticket:2,phase:'ui-layout-ordinary-start',at:i+2})));
 assert.equal(rows.length,24);assert.ok(rows.some(r=>r.phase===first.phase));assert.equal(rows.at(-1).at,51);
 assert.equal(recordPreviewSchedulingConsole(rows,prefix+JSON.stringify({...first,phase:'ui-layout-atomic-intent-private-source-held'})),false);
 assert.equal(recordPreviewSchedulingConsole(rows,prefix+JSON.stringify({...first,source:'private'})),false);
});

test('ordinary owner timing includes paired ordinal and rejects missing or private details end to end',async()=>{
 const {installPreviewSchedulingTrace,recordPreviewSchedulingConsole,previewSchedulingPhases}=await import('./preview-scheduling-witness.mjs');
 const oldWindow=globalThis.window,oldDocument=globalThis.document,oldConsole=console.debug,messages=[],outside=[];let receive;
 globalThis.window={};globalThis.document={addEventListener(type,cb){receive=cb;}};console.debug=text=>messages.push(text);
 try{installPreviewSchedulingTrace(previewSchedulingPhases);
  const start={page:7,ticket:2,phase:'ui-layout-ordinary-owner-white-procedure-start',at:0,timingOwner:{ordinal:7}},end={...start,phase:'ui-layout-ordinary-owner-white-procedure-end',at:1};
  const {timingOwner,...missing}=start;const bad={...start,timingOwner:{ordinal:7,source:'private'}};
  for(const detail of [start,end,missing,bad])receive({target:{id:'pdf-compare-stage'},detail});
  assert.equal(messages.length,2);for(const row of messages)assert.ok(recordPreviewSchedulingConsole(outside,row));assert.deepEqual(outside,[start,end]);
  for(const row of [missing,bad])assert.equal(recordPreviewSchedulingConsole(outside,'paperflow-qa-preview-phase:'+JSON.stringify(row)),false);
 }finally{globalThis.window=oldWindow;globalThis.document=oldDocument;console.debug=oldConsole;}
});
test('closed ordinary boundary and group/row substages reach external witness without source or owner detail',async()=>{
 const {installPreviewSchedulingTrace,recordPreviewSchedulingConsole,previewSchedulingPhases}=await import('./preview-scheduling-witness.mjs');
 const phases=['remainder-start','remainder-end','initial-groups-start','initial-groups-end','row-loop-start','row-loop-end'].map(x=>'ui-layout-ordinary-'+x);
 const oldWindow=globalThis.window,oldDocument=globalThis.document,oldConsole=console.debug;const messages=[],outside=[];let receive;
 globalThis.window={};globalThis.document={addEventListener(type,cb){assert.equal(type,'paperflow-preview-ui-phase');receive=cb;}};console.debug=text=>messages.push(text);
 try{installPreviewSchedulingTrace(previewSchedulingPhases);for(const phase of phases)receive({target:{id:'pdf-compare-stage'},detail:{page:7,ticket:3,phase,at:1}});
  assert.equal(messages.length,phases.length);for(const msg of messages)assert.equal(recordPreviewSchedulingConsole(outside,msg),true);assert.deepEqual(outside.map(x=>x.phase),phases);
  assert.equal(recordPreviewSchedulingConsole(outside,'paperflow-qa-preview-phase:'+JSON.stringify({page:7,ticket:3,phase:'ui-layout-ordinary-private',at:1})),false);
 }finally{globalThis.window=oldWindow;globalThis.document=oldDocument;console.debug=oldConsole;}
});

test('in-flight RIT atomic host proof stage and fixture earliest failure survive before preview mount',async()=>{
 const {atomicPrimaryHostPreviewPhase,atomicPrimaryHostPreviewPhases}=await import('../src/pdf-native-atomic-primary-wire.mjs');
 const {recordPreviewSchedulingConsole,previewSchedulingPhases}=await import('./preview-scheduling-witness.mjs');
 const {readFile}=await import('node:fs/promises'),phases=['host-source-plan','host-font-fit','host-resource-projection','host-original-render','host-outline-candidate-render','host-source-visibility','host-proved'].map(atomicPrimaryHostPreviewPhase);
 assert.ok(phases.every(p=>atomicPrimaryHostPreviewPhases.includes(p)&&previewSchedulingPhases.includes(p)));assert.equal(atomicPrimaryHostPreviewPhase('external raw source'),null);
 const rows=[];for(const phase of phases)assert.equal(recordPreviewSchedulingConsole(rows,'paperflow-qa-preview-phase:'+JSON.stringify({page:7,ticket:2,phase,at:0})),true);assert.deepEqual(rows.map(r=>r.phase),phases);
 const layout=await readFile(new URL('../src/layout.mjs',import.meta.url),'utf8');assert.match(layout,/onStage:stage=>\{if\(pageTrace\)pageTrace\.atomicHostStage=stage;const observed=atomicPrimaryHostPreviewPhase\(stage\);if\(observed\)phase\(observed\);\}/u);
 const {atomicPreviewWaitFailure}=await import('./atomic-preview-failure-summary.mjs');
 const fixture=await readFile(new URL('./public-technical-phrase-browser.mjs',import.meta.url),'utf8'),first=fixture.indexOf('async function verifyAtomicPreview(ui,hostContext){'),last=fixture.indexOf('async function verifyAtomicOutput(output){',first),run=new Function('atomicSourceInfo','atomicPreviewWaitFailure',`let firstVisualFailure;const previewSchedulingOutside=new WeakMap(),atomicCrashedPages=new WeakSet(),atomicClosedContexts=new WeakSet(),atomicLifecycle=[],browser={isConnected:()=>true},wallStart=performance.now();${fixture.slice(first,last)}return (async()=>{try{await verifyAtomicPreview({},{});}catch{}return firstVisualFailure;})();`);
 const result=await run(async()=>{throw Error('private arbitrary source error');},atomicPreviewWaitFailure);assert.ok(Number.isSafeInteger(result.elapsedMs));delete result.elapsedMs;assert.deepEqual(result,{case:'atomic-preview-stage',page:7,phase:'exact-source-plan',reason:'other-runtime-error',lastHostStage:'unknown',ticket:null,browserConnected:true,contextClosed:false});
});

test('atomic ordinary supplementary owner stages carry only current ticket, ordinal and existing deep boundary',async()=>{
 const {atomicOrdinarySupplementBoundaryPhase,ordinaryOwnerTimingStages}=await import('../src/ordinary-source-stage-diagnostic.mjs');
 const {recordPreviewSchedulingConsole,previewSchedulingPhases}=await import('./preview-scheduling-witness.mjs');
 const stages=['whole-source-enter','whole-source-end','whole-scene-enter','whole-vacancy-enter','whole-selected-render-enter','whole-source-delta-enter','whole-target-plan-enter','whole-target-occupancy-enter','whole-target-fit-enter','whole-target-mask-end','whole-output-proof-end'];
 const phases=stages.map(atomicOrdinarySupplementBoundaryPhase),outside=[];
 assert.ok(phases.every(p=>ordinaryOwnerTimingStages.includes(p)&&previewSchedulingPhases.includes(p)));
 for(const phase of phases)assert.equal(recordPreviewSchedulingConsole(outside,'paperflow-qa-preview-phase:'+JSON.stringify({page:7,ticket:2,phase,at:1,timingOwner:{ordinal:9}})),true);
 assert.deepEqual(outside.map(r=>r.timingOwner.ordinal),Array(phases.length).fill(9));
 assert.equal(atomicOrdinarySupplementBoundaryPhase('private source string'),null);
 assert.equal(recordPreviewSchedulingConsole(outside,'paperflow-qa-preview-phase:'+JSON.stringify({page:7,ticket:2,phase:phases[0],at:1,timingOwner:{ordinal:9,source:'private source string'}})),false);
});

test('closed atomic host proof survives later ordinary owner phases and reports last matching group',async()=>{
 const {atomicOrdinarySupplementBoundaryPhase,atomicOrdinaryAdmissionPhases}=await import('../src/ordinary-source-stage-diagnostic.mjs');
 const {recordPreviewSchedulingConsole}=await import('./preview-scheduling-witness.mjs');
 const {atomicPreviewWaitFailure}=await import('./atomic-preview-failure-summary.mjs');
 const rows=[],push=(phase,ordinal,ticket=2)=>assert.equal(recordPreviewSchedulingConsole(rows,'paperflow-qa-preview-phase:'+JSON.stringify({page:7,ticket,phase,at:1,...(ordinal===undefined?{}:{timingOwner:{ordinal}})})),true);
 push('ui-layout-atomic-proof-host-proved');
 for(const p of atomicOrdinaryAdmissionPhases)push(p);
 for(let i=0;i<30;i++)push(atomicOrdinarySupplementBoundaryPhase(i===29?'whole-target-plan-enter':'whole-source-enter'),i===29?26:9);
 const r=atomicPreviewWaitFailure({error:new Error('Target page, context or browser has been closed'),phase:'wait-current-preview',stages:rows});
 assert.equal(r.lastHostStage,'host-proved');
 assert.deepEqual(r.lastOrdinary,{phase:'ui-layout-ordinary-owner-atomic-supplement-whole-target-plan-start',ordinal:26});
 assert.equal(rows.length,24);
});


test('actual atomic browser closure discriminates transport, context, page and renderer before fixture cleanup without raw diagnostics',async()=>{
 const {atomicBrowserLifecycle,atomicPreviewWaitFailure}=await import('./atomic-preview-failure-summary.mjs');
 const rows=[{kind:'browser-launched',elapsedMs:1},{kind:'page-closed',elapsedMs:31000},{kind:'browser-disconnected',elapsedMs:31001},{kind:'private path',elapsedMs:31002},{kind:'page-crashed',elapsedMs:31002,text:'private raw'}];
 assert.deepEqual(atomicBrowserLifecycle(rows),rows.slice(0,3));
 const error=new Error('Target page, context or browser has been closed'),phase='wait-current-preview';
 for(const [state,reason] of [[{browserConnected:false,contextClosed:true,frameDetached:true},'browser-disconnected'],[{browserConnected:true,contextClosed:true},'context-closed'],[{browserConnected:true,pageClosed:true},'page-closed'],[{browserConnected:true,frameDetached:true},'frame-detached'],[{browserConnected:false,crashed:true},'page-crash']]){const r=atomicPreviewWaitFailure({error,phase,state:{...state,elapsedMs:31002,lifecycle:rows}});assert.equal(r.reason,reason);assert.deepEqual(r.lifecycle,rows.slice(0,3));assert.equal(r.elapsedMs,31002);}
 const {readFile}=await import('node:fs/promises'),fixture=await readFile(new URL('./public-technical-phrase-browser.mjs',import.meta.url),'utf8');assert.match(fixture,/browser\.on\('disconnected',\(\)=>noteAtomicLifecycle\('browser-disconnected'\)\)/);assert.match(fixture,/finally\{noteAtomicLifecycle\('fixture-context-close'\);await c\.close\(\);\}/);
});

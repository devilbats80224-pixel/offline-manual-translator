import test from 'node:test';import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';
const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
function fixture(){
 const a={doc:{}},b={doc:{}},frames=new Map(),attempted=new Set(),q={doc:a.doc,generation:{current:()=>true},frames,attempted};
 let active=true,selected=a,mounts=[],stops=[],scheduled=0;let progress=Promise.withResolvers(),ended=Promise.withResolvers();
 const run={promise:ended.promise,waitSaveProgress:()=>progress.promise};
 const pulse=()=>{const prev=progress;progress=Promise.withResolvers();prev.resolve();};
 const getShared=()=>active?run:null,uiCurrent=()=>selected===a;
 const branchStart=app.indexOf('  if(!fullSopOffline&&!__LITE__&&!syntheticPublic){await stopOrdinaryVisualCompletion(j);');
 const revisedStart=app.indexOf('  if(!fullSopOffline&&!__LITE__&&!syntheticPublic){\n    if(background&&sharedOrdinaryVisualRun)');
 const start=branchStart>=0?branchStart:revisedStart,end=app.indexOf('  delete stage.dataset.visualDraftSnapshot;',start);assert.ok(start>=0&&end>start);
 const helperStart=app.indexOf('async function waitForAutomaticOrdinaryPreviewPage(');
 const helpers=helperStart<0?'':app.slice(helperStart,app.indexOf('async function stopOrdinaryVisualCompletion(',helperStart));
 const branch=new Function('j','p','stage','uiCurrent','explicitSelection','background','getShared','ordinaryVisualCompletionStates','stopOrdinaryVisualCompletion','mountOrdinaryVisualCompletionFrame','scheduleOrdinaryVisualCompletion','pdfPreviewSaveReserved',`return (async()=>{const fullSopOffline=false,__LITE__=false,syntheticPublic=false,imagesReady=true;const sharedOrdinaryVisualRun=getShared();${helpers}${app.slice(start,end)}return 'foreground';})();`);
 const invoke=(background,explicitSelection=false)=>branch(a,1,{},uiCurrent,explicitSelection,background,getShared,new Map([[a,q]]),async j=>{stops.push(j);active=false;ended.resolve();},async(j,p)=>{const f=frames.get(p);if(!f?.current())return false;mounts.push([j,p]);return true;},()=>{scheduled++;},()=>false);
 return {a,b,q,run,invoke,pulse,stops,mounts,finish(){active=false;ended.resolve();},foreign(){selected=b;pulse();},frames,attempted,scheduled:()=>scheduled};
}
test('automatic selected-page refresh joins its existing current producer without cancelling an independent document',async()=>{
 const f=fixture();const pending=f.invoke(true);await Promise.resolve();await Promise.resolve();assert.deepEqual(f.stops,[]);
 f.frames.set(1,{page:1,current:()=>true});f.pulse();await pending;assert.deepEqual(f.mounts,[[f.a,1]]);assert.deepEqual(f.stops,[]);f.finish();
 const manual=fixture();await manual.invoke(false,true);assert.deepEqual(manual.stops,[manual.a]);
});
test('automatic producer join honors stale selection and never mounts a foreign or stale frame',async()=>{
 const f=fixture();const pending=f.invoke(true);await Promise.resolve();f.frames.set(1,{page:1,current:()=>false});f.foreign();await pending;assert.deepEqual(f.mounts,[]);assert.deepEqual(f.stops,[]);f.finish();
 const held=fixture();const p=held.invoke(true);await Promise.resolve();held.attempted.add(1);held.pulse();await p;assert.deepEqual(held.mounts,[]);assert.deepEqual(held.stops,[]);held.finish();
});

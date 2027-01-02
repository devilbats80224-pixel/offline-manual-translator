import test from 'node:test';import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';
import {bindCommittedRenderFramePair,committedRenderFrameGeneration,committedRenderFramePairCurrent} from '../src/current-render-generation.mjs';
const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
function fixture(){
 const a={doc:{}},b={doc:{}},frames=new Map(),attempted=new Set(),q={doc:a.doc,generation:{current:()=>true},frames,attempted};
 let active=true,selected=a,mounts=[],stops=[],scheduled=0,pairCurrent=true;const stage={isConnected:true,dataset:{ready:'true',page:'1',updating:'true',imagesReady:'true'}},before={isConnected:true,width:20,height:20},after={isConnected:true,width:20,height:20},pair={current:()=>pairCurrent};bindCommittedRenderFramePair(before,after,pair);const controls={'pdf-compare-before':before,'pdf-compare-after':after,'pdf-compare-stage':stage,'pdf-compare':{hidden:false}};let progress=Promise.withResolvers(),ended=Promise.withResolvers();
 const run={promise:ended.promise,waitSaveProgress:()=>progress.promise};
 const pulse=()=>{const prev=progress;progress=Promise.withResolvers();prev.resolve();};
 const getShared=()=>active?run:null,uiCurrent=()=>selected===a;
 const branchStart=app.indexOf('  if(!fullSopOffline&&!__LITE__&&!syntheticPublic){await stopOrdinaryVisualCompletion(j);');
 const revisedStart=app.lastIndexOf('  if(!fullSopOffline&&!__LITE__&&!syntheticPublic){',app.indexOf('if(background&&sharedOrdinaryVisualRun)'));
 const start=branchStart>=0?branchStart:revisedStart,end=app.indexOf('  delete stage.dataset.visualDraftSnapshot;',start);assert.ok(start>=0&&end>start);
 const helperStart=app.indexOf('async function waitForAutomaticOrdinaryPreviewPage(');
 const helpers=helperStart<0?'':app.slice(helperStart,app.indexOf('async function stopOrdinaryVisualCompletion(',helperStart));
 const branch=new Function('j','p','stage','uiCurrent','explicitSelection','background','getShared','ordinaryVisualCompletionStates','stopOrdinaryVisualCompletion','mountOrdinaryVisualCompletionFrame','scheduleOrdinaryVisualCompletion','pdfPreviewSaveReserved','retain','$','committedRenderFrameGeneration','committedRenderFramePairCurrent',`return (async()=>{const fullSopOffline=false,__LITE__=false,syntheticPublic=false,imagesReady=true;const sharedOrdinaryVisualRun=getShared();${helpers}${app.slice(start,end)}return 'foreground';})();`);
 const invoke=(background,explicitSelection=false)=>branch(a,1,stage,uiCurrent,explicitSelection,background,getShared,new Map([[a,q]]),async j=>{stops.push(j);active=false;ended.resolve();},async(j,p)=>{const f=frames.get(p);if(!f?.current())return false;mounts.push([j,p]);return true;},()=>{scheduled++;},()=>false,true,id=>controls[id],committedRenderFrameGeneration,committedRenderFramePairCurrent);
 return {a,b,q,run,invoke,pulse,stops,mounts,stage,stalePair:()=>pairCurrent=false,finish(){active=false;ended.resolve();},foreign(){selected=b;pulse();},frames,attempted,scheduled:()=>scheduled};
}
test('automatic selected-page refresh joins its existing current producer without cancelling an independent document',async()=>{
 const f=fixture();const pending=f.invoke(true);await Promise.resolve();await Promise.resolve();assert.deepEqual(f.stops,[]);
 f.frames.set(1,{page:1,current:()=>true});f.pulse();await pending;assert.deepEqual(f.mounts,[[f.a,1]]);assert.deepEqual(f.stops,[]);f.finish();
 const manual=fixture();await manual.invoke(false,true);assert.deepEqual(manual.stops,[manual.a]);
});
test('automatic producer join honors stale selection and never mounts a foreign or stale frame',async()=>{
 const f=fixture();const pending=f.invoke(true);await Promise.resolve();f.frames.set(1,{page:1,current:()=>false});f.foreign();await pending;assert.deepEqual(f.mounts,[]);assert.deepEqual(f.stops,[]);f.finish();
 const held=fixture();const p=held.invoke(true);await Promise.resolve();held.attempted.add(1);held.pulse();await p;assert.deepEqual(held.mounts,[]);assert.deepEqual(held.stops,[]);assert.equal(held.stage.dataset.ready,'true');assert.equal(held.stage.dataset.page,'1');assert.equal(held.stage.dataset.updating,undefined);held.finish();
 const stale=fixture();stale.stalePair();const wait=stale.invoke(true);await Promise.resolve();stale.attempted.add(1);stale.pulse();await wait;assert.deepEqual(stale.stops,[]);assert.equal(stale.stage.dataset.ready,'false');assert.equal(stale.stage.dataset.page,undefined);assert.equal(stale.stage.dataset.updating,undefined);stale.finish();
});


test('closing actual mounted comparison clears obsolete readiness without touching another producer or forcing a new render',()=>{
 const start=app.indexOf('function closeComparison(){'),end=app.indexOf("$('pdf-compare-close').onclick=",start);assert.ok(start>=0&&end>start);
 const stage={dataset:{page:'1',ready:'true',updating:'true',imagesReady:'true',visualDraftSnapshot:'true',nativeBodyOnly:'true',preparedNativeSHA:'old'}},before={width:20,height:20},after={width:20,height:20},panel={hidden:false},controls={'pdf-compare-stage':stage,'pdf-compare-before':before,'pdf-compare-after':after,'pdf-compare':panel,'count':{dataset:{}}};
 const job={id:'1',doc:{fileDigest:'a'.repeat(64),closeComparison(){closed++;}}};let closed=0,cleared=0;
 const close=new Function('$','j','setRegionMode','currentNativeCompletionNotes','clearPdfDirectPreview',`let earlyDraftPreviewJob=null,compareJob=j,current=j,compareTicket=1;${app.slice(start,end)}return ()=>{closeComparison();return {compareJob,compareTicket};};`)(id=>controls[id],job,()=>{},new WeakMap(),()=>cleared++);
 assert.deepEqual(close(),{compareJob:null,compareTicket:2});assert.equal(panel.hidden,true);assert.equal(before.width,0);assert.equal(after.width,0);assert.equal(closed,1);assert.equal(cleared,1);
 assert.equal(stage.dataset.ready,'false');for(const field of ['page','updating','imagesReady','visualDraftSnapshot','nativeBodyOnly','preparedNativeSHA'])assert.equal(stage.dataset[field],undefined,field);
});

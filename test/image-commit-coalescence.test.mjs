import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createOrderedImageCommitBuffer} from '../src/image-prefetch.mjs';
import {createLiveReaderLedger} from '../src/live-reader-coverage.mjs';
import {captureImageCoverageContext,recordImageCoverage} from '../src/upload-coverage.mjs';

// The actual app append + image-consumer terminal branch. Synthetic source
// geometry only; no provider, PDF paint, browser or fake export acceptance.
export async function verifyActualImageCommitCoalescence(app){
 const AsyncFunction=Object.getPrototypeOf(async function(){}).constructor;
 const appendStart=app.indexOf('function appendImageSection('),appendEnd=app.indexOf('async function translateImages',appendStart);
 const storeStart=app.indexOf('const commit=(index,section,scan)',appendEnd),storeEnd=app.indexOf('const consume=async',storeStart);
 const terminalStart=app.indexOf('const recorded=alternateSourceCurrent()&&recordImageCoverage',storeEnd),terminalEnd=app.indexOf('}catch(error){throw tagImagePipelineFailure',terminalStart);
 const readyStart=app.indexOf('const finished=j=>'),readyEnd=app.indexOf('const hasSourceReviewedRaster',readyStart);
 const saveStart=app.indexOf('const readyDocument=j=>'),saveEnd=app.indexOf('\n',saveStart);
 assert.ok(appendStart>0&&appendEnd>appendStart&&storeStart>appendEnd&&terminalStart>storeEnd&&terminalEnd>terminalStart&&readyStart>0&&readyEnd>readyStart&&saveStart>0);
 const ready=new Function('j',app.slice(readyStart,readyEnd)+app.slice(saveStart,saveEnd)+'return readyDocument(j);');
 const append=app.slice(appendStart,appendEnd),store=app.slice(storeStart,storeEnd),terminal=app.slice(terminalStart,terminalEnd);
 function make(){
  const revision=['same terms'],inventory={rasterCount:1,needsQuickScan:true,vector:false,annotation:false,annotationCount:0,annotationUnknown:false,tiny:0,unboundRaster:false};
  const sections=Array.from({length:13},(_,i)=>({p:i+1,units:[{text:'A panel is visible.',orig:'A panel is visible.',tr:null,boxes:[{x:1,y:10,w:32,h:10}]}]}));
  const doc={fileDigest:'a'.repeat(64),sections,renderComparison(){},scanIllustrations(){},graphicInventoryAt:()=>inventory};
  const j={doc,autoOcr:true,sections:sections.map(s=>({lines:s.units.map(u=>u.text),result:['面板可見。'],unresolved:[false]})),imageSections:[]};
  const ledger=createLiveReaderLedger(doc,revision,{maintenance:true});assert.ok(ledger);assert.equal(ledger.sync(j.sections,j.imageSections,revision),true);
  const counts={snapshots:0,scans:0,refresh:0,preview:0,cards:0};let latest=null;
  const liveReader=(job,{scan=null,page=null}={})=>{
   assert.equal(job,j);
   if(scan){counts.scans++;ledger.recordGraphicScan(...scan,revision);}
   if(page!==null){counts.refresh++;assert.ok(ledger.refreshPage(page,j.sections[page],j.imageSections[page],revision));}
   counts.snapshots++;latest=ledger.snapshot({bodyFinished:true});assert.ok(latest);return latest;
  };
  const common={j,current:j,early:null,liveReader,$:()=>({append(){counts.cards++;}}),card:s=>s,showImageProgress:()=>{},offerProgressivePreview:()=>{counts.preview++;},publishCurrentNativePageCompletion:()=>{},scheduleOrdinaryVisualCompletion:()=>{}};
  const create=(index)=>{
   const section={label:'image',lines:['AFTER'],result:['之後'],unresolved:[false],imageReview:{images:1,labels:1,uncertain:0,untranslated:0,unplaced:1}};
   const observations=[{ordinal:0,source:'AFTER',target:'之後',ownerBound:false,placement:'unplaced'}];
   const sourceCoverage={...inventory,quickDone:true,planned:1,completed:1,regions:[{index:0,planned:1,completed:1,observed:1,mapped:0,state:'observed-unmapped'}]};
   return {section,observations,sourceCoverage,coverageContext:captureImageCoverageContext(doc,index,revision)};
  };
  async function run(index,{reference=false,stale=false,focus=false,reviewedRevisit=false}={}){
   const {section,observations,sourceCoverage,coverageContext}=create(index),data={sourceCoverage};
   const bindings={...common,imageFailurePhase:'figure-translation',section,index,data,observations,graphicRepairCommits:[],imageDraftProposals:[],pendingOnlineImageDrafts:new WeakMap(),pendingLocalImageDrafts:new WeakMap(),localObservedDraftProposalCurrent:()=>false,localObservedFigureRows:[],draftPreviewLabels:[],coverageContext,alternateSourceCurrent:()=>!stale,recordImageCoverage,coverageRevision:()=>revision,empty:null,uncertainRows:0,sourceHeld:0,untranslated:0,focus,prefetch:null,reviewedRevisit,reviewedNativeOcrPage:()=>reviewedRevisit,acceptedNativeOcrReading:null,start:2,replaceFreshNativeOcrSection:()=> 'held',redraw:()=>{},requireConfirmation:()=>{},status:()=>{},total:13,stopped:()=>false,createOrderedImageCommitBuffer,pipelineTiming:null,reportImagePipelineTiming:()=>{},retainStagedFigurePreview:()=>false,nativeTitleGuards:[],nativeDuplicateGuards:[],closedOcrGuards:[],bulkRecovery:null,publicImageRecovery:null,publicImageSourceReadings:[]};
   if(reference){
    assert.ok(recordImageCoverage(doc,index,section,observations,{context:coverageContext,revision,diagnostics:{empty:null,uncertainRows:0,sourceHeld:0,untranslated:0}}));
    liveReader(j,{scan:[index-1,section,sourceCoverage]});
    new Function(...Object.keys(common), 'section',append+'appendImageSection(j,section);')(...Object.values(common),section);
   }else await new AsyncFunction(...Object.keys(bindings),append+'let focused;'+store+'\n'+terminal)(...Object.values(bindings));
   return section;
  }
  return {j,run,counts,latest:()=>latest,ready:()=>ready(j)};
 }
 const before=make(),after=make();
 for(let p=1;p<=13;p++){
  await before.run(p,{reference:true});await after.run(p);
  assert.deepEqual(after.latest(),before.latest(),'same independent source/region/reading/placement snapshot at each committed page');
  assert.equal(after.ready(),before.ready());assert.equal(after.ready(),p===13);
 }
 assert.equal(before.counts.snapshots,26);assert.equal(after.counts.snapshots,13);
 assert.deepEqual({...before.counts,snapshots:13},after.counts);assert.equal(after.counts.scans,13);assert.equal(after.counts.preview,13);
 assert.equal(after.latest().semanticAccepted,false);assert.equal(after.latest().visualAccepted,false);
 const stale=make();await assert.rejects(stale.run(1,{stale:true}),/來源已變動/);assert.equal(stale.counts.scans,0);assert.equal(stale.counts.snapshots,0);assert.equal(stale.j.imageSections.length,0);assert.equal(stale.ready(),false);
 const focus=make();await focus.run(1,{focus:true});assert.equal(focus.j.imageSections.length,0);assert.equal(focus.counts.snapshots,0);
 const revisit=make();const original=await revisit.run(1);await revisit.run(1,{reviewedRevisit:true});assert.equal(revisit.counts.scans,2);assert.equal(revisit.counts.snapshots,2);assert.equal(revisit.j.imageSections.length,1);assert.equal(revisit.j.imageSections[0],original);assert.equal(revisit.counts.preview,1);
 const foreign=make();await foreign.run(2);assert.equal(foreign.counts.snapshots,0);assert.equal(foreign.j.imageSections.length,0);assert.equal(foreign.ready(),false);
 return {before:before.counts.snapshots,after:after.counts.snapshots,scanned:after.counts.scans,preview:after.counts.preview,rejected:4};
}
test('actual accepted OCR append coalesces only exact scan/page snapshots; coverage and readiness stay identical',async()=>{
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
 assert.deepEqual(await verifyActualImageCommitCoalescence(app),{before:26,after:13,scanned:13,preview:13,rejected:4});
});

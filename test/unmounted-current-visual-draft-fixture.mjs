// Execute the actual app admission against the fixture's genuinely empty
// mounted completion registry. No optical proof, current frame or Save
// authority is manufactured for these native/queue/telemetry tests.
import assert from 'node:assert/strict';
export function unmountedCurrentVisualDraft(app){
 const lo=app.indexOf('function currentOrdinaryMountedVisualDraftFrames('),hi=app.indexOf('async function saveIndependentMountedVisualDraft(',lo);
 assert.ok(lo>=0&&hi>lo);
 return new Function('ordinaryVisualCompletionStates','__LITE__','fullSopOffline','syntheticPublic',app.slice(lo,hi)+'return currentIndependentMountedVisualDraft;')(new WeakMap(),false,false,false);
}

export function unmountedMixedCompletePlan(app){
 const lo=app.indexOf('function currentCompleteMixedMountedVisualPlan('),hi=app.indexOf('function currentIndependentMountedVisualDraft(',lo);assert.ok(lo>=0&&hi>lo);
 return new Function('ordinaryVisualCompletionStates','fullSopOffline','syntheticPublic','__LITE__',app.slice(lo,hi)+'return currentCompleteMixedMountedVisualPlan;')(new WeakMap(),false,false,false);
}

// The direct completed-archive guard uses the exact app source and genuine
// installed-archive reader. Native/unknown fixture jobs have no mounted
// private archive; an absent queue must not be interpreted as authority.
import {currentCompleteInstalledArchiveFrames} from '../src/sop-current-visual-archive-route.mjs';
import {createCurrentOrdinaryArchiveReader} from '../src/ordinary-current-archive-reader.mjs';
export function currentArchiveFramesFixture(app,{queue=new WeakMap(),reader=createCurrentOrdinaryArchiveReader({eligible:()=>false,captureLease:()=>()=>false}),fullSopOffline=false,syntheticPublic=false,lite=false,cancelled=false,authenticatedSopVisualArchiveEligible=()=>false,jobs=null,activeGlossary=j=>j.glossary}={}){
 const lo=app.indexOf('function currentCompleteArchiveFrames('),hi=app.indexOf('function publishCurrentOrdinaryArchive(',lo);assert.ok(lo>=0&&hi>lo);
 const compile=new Function('ordinaryVisualCompletionStates','currentCompleteInstalledArchiveFrames','currentOrdinaryArchiveReader','fullSopOffline','syntheticPublic','__LITE__','cancelled','authenticatedSopVisualArchiveEligible','jobs','activeGlossary',app.slice(lo,hi)+'return currentCompleteArchiveFrames;');
 return (job,current)=>compile(queue,currentCompleteInstalledArchiveFrames,reader,fullSopOffline,syntheticPublic,lite,cancelled,authenticatedSopVisualArchiveEligible,jobs??[job],activeGlossary)(job,current);
}

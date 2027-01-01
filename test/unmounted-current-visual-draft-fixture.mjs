// Execute the actual app admission against the fixture's genuinely empty
// mounted completion registry. No optical proof, current frame or Save
// authority is manufactured for these native/queue/telemetry tests.
import assert from 'node:assert/strict';
export function unmountedCurrentVisualDraft(app){
 const lo=app.indexOf('function currentOrdinaryMountedVisualDraftFrames('),hi=app.indexOf('async function saveIndependentMountedVisualDraft(',lo);
 assert.ok(lo>=0&&hi>lo);
 return new Function('ordinaryVisualCompletionStates','__LITE__','fullSopOffline','syntheticPublic',app.slice(lo,hi)+'return currentIndependentMountedVisualDraft;')(new WeakMap(),false,false,false);
}

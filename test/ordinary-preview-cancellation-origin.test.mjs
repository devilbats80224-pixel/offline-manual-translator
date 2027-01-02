import test from 'node:test';import assert from 'node:assert/strict';
import * as runtime from '../src/ordinary-preview-cancellation.mjs';
import {isRetainedPhysicalStage} from '../src/ordinary-source-stage-diagnostic.mjs';
import {ordinaryVisualStageEvidence} from '../src/ordinary-visual-completion.mjs';
test('ordinary cancellation records only closed origin and preserves native AbortError and first ownership',()=>{
 const left=new AbortController(),right=new AbortController(),global=new AbortController(),origin=runtime.ordinaryPreviewAbortOrigin,abort=runtime.abortOrdinaryPreview;
 abort(left,'job-cancel');assert.equal(left.signal.aborted,true);assert.equal(left.signal.reason.name,'AbortError');assert.equal(origin(left.signal),'job-cancel');assert.equal(right.signal.aborted,false);
 abort(left,'navigation');assert.equal(origin(left.signal),'job-cancel','first cancellation owner cannot be overwritten');
 abort(global,'automatic-private-value');assert.equal(global.signal.aborted,true);assert.equal(origin(global.signal),null);assert.equal(global.signal.reason.name,'AbortError');
 for(const reason of ['navigation','save-drain','save-reservation','resource-drain','job-clear','job-cancel','batch-finish','global-cancel','parent-abort']){
  const source=new AbortController(),lane=new AbortController();abort(source,reason);abort(lane,origin(source.signal));assert.equal(origin(lane.signal),reason);
  const stage='ordinary-final-source-session-signal-'+reason+'-held';assert.equal(isRetainedPhysicalStage(stage),true);assert.deepEqual(ordinaryVisualStageEvidence({stage},1),{stage,elapsedMs:1});
 }
 assert.equal(isRetainedPhysicalStage('ordinary-final-source-session-signal-private-value-held'),false);
});

test('closed cancellation origin module participates in exact worker and semantic packaging fingerprints',async()=>{
 const {readFile}=await import('node:fs/promises'),recipe=await readFile(new URL('../build.mjs',import.meta.url),'utf8');
 const native=recipe.slice(recipe.indexOf('const nativeWorkerFiles='),recipe.indexOf('const nativeWorkerVersion=')),semantic=recipe.slice(recipe.indexOf('const semanticFiles='),recipe.indexOf('const portions='));
 assert.equal(native.split("'src/ordinary-preview-cancellation.mjs'").length-1,1);assert.equal(semantic.split("'ordinary-preview-cancellation'").length-1,1);
});

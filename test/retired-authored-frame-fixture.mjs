// A physically rejected old frame is source-reading audit evidence, never
// an acceptable current visual result. Use only the independent exact pin.
import assert from 'node:assert/strict';
import {currentAuthoredInlineSourceScope} from '../src/current-authored-inline-frame-revision.mjs';
import {readRetainedSearchablePage} from '../src/retained-searchable-archive.mjs';
import {readBundledCompletedVisualFrame} from '../src/reviewed-results-pack.mjs';
export function exactRetiredAuthoredReading(pack,page,prior){
 const r=currentAuthoredInlineSourceScope(pack,page);if(!r)return null;
 const q=readRetainedSearchablePage(pack,page);assert.ok(q);assert.equal(q.proofSHA,r.proofSHA);assert.equal(q.record.beforeSHA,r.beforeSHA);assert.equal(q.record.afterSHA,r.afterSHA);
 assert.ok(prior);assert.ok(!prior.completedFramePages?.includes(page));assert.deepEqual(prior.body[page-1].lines,q.body.lines);assert.deepEqual(prior.body[page-1].result,q.body.result);assert.deepEqual(prior.images[page-1].lines,q.images.lines);assert.deepEqual(prior.images[page-1].result,q.images.result);
 assert.equal(prior.paintAuthority,false);assert.equal(prior.automaticStore,false);return r;
}
export async function assertExactRetiredAuthoredFrame(pack,page,prior){
 const r=exactRetiredAuthoredReading(pack,page,prior);if(!r)return null;
 assert.equal(await readBundledCompletedVisualFrame(prior,page,{current:()=>true}),null,'independently rejected old authored frame must not acquire a visual lease');return r;
}

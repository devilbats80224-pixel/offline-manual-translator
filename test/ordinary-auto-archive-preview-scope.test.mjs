import test from 'node:test';
import assert from 'node:assert/strict';
import {isAutomaticRetainedArchivePreview} from '../src/partial-archive-preparation-budget.mjs';
import {readFileSync} from 'node:fs';
const app=readFileSync(new URL('../src/app.mjs',import.meta.url),'utf8');
test('normal byte-different text cache keeps direct selected-page layout; automatic same-edition retained source alone uses shared queue',()=>{
 const prior={completedFramePages:[]};
 assert.equal(isAutomaticRetainedArchivePreview({pageReuse:{count:4}}),false);
 assert.equal(isAutomaticRetainedArchivePreview({bundledDraftPrior:prior}),false);
 assert.equal(isAutomaticRetainedArchivePreview({ordinaryAutomaticArchivePrior:prior,bundledDraftPrior:prior}),true);
 assert.equal(isAutomaticRetainedArchivePreview({ordinaryAutomaticArchivePrior:prior,bundledDraftPrior:{}}),false);
 assert.match(app,/archive=isAutomaticRetainedArchivePreview\(j\)&&q.complete.has\(preferred\)/);
 assert.match(app,/readCompletedOrdinaryAutoMount\(\{job:j,queue:q,preferred,allowFresh:/);
 assert.match(app,/if\(automatic&&background&&isAutomaticRetainedArchivePreview\(j\)&&ordinaryVisualCompletionEligible/);
 assert.match(app,/if\(background&&entry.current\(\)\)j.ordinaryAutomaticArchivePrior=j.bundledDraftPrior\?\?j.lazyDraftPrior/);
});

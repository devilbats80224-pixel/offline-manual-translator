import test from 'node:test';
import assert from 'node:assert/strict';
import {ordinaryArchivePreparationSlots} from '../src/partial-archive-preparation-budget.mjs';
import {readFileSync} from 'node:fs';
const source=readFileSync(new URL('../src/app.mjs',import.meta.url),'utf8');
test('ready ordinary visual pages reserve a lane across independent archive sources',()=>{
 assert.equal(ordinaryArchivePreparationSlots({ceiling:4,archiveActive:1,readyVisual:true}),2);
 assert.equal(ordinaryArchivePreparationSlots({ceiling:1,readyVisual:true}),0);
 assert.equal(ordinaryArchivePreparationSlots({ceiling:1,readyVisual:false}),1);
 assert.equal(ordinaryArchivePreparationSlots({ceiling:6,archiveActive:2,admissionActive:1,bodyActive:1,visualActive:1,sourceActive:1,readyVisual:true}),0);
});
test('ordinary automatic archive admission is bounded and independent of selected UI source',()=>{
 assert.match(source,/ordinaryArchivePreparationJobs=new Set\(\)/);
 assert.match(source,/ordinaryArchivePreparationSlots\(/);
 assert.match(source,/initialArchiveUnavailable=true/);
 assert.match(source,/externalActive:ordinaryInitialAdmissionResources/);
 assert.match(source,/ordinaryArchivePreparationJobs\.size/);
 assert.doesNotMatch(source,/let ordinaryArchivePreparationJob=null/);
});

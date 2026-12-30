import test from 'node:test';import assert from 'node:assert/strict';
import {retainedPreviewPagePlan,retainedPreviewIncludes,retainedPreviewFirst,retainedPreviewCount} from '../src/ordinary-retained-preview-plan.mjs';
import {verifiedCanonicalPublicSourceOrigin} from '../src/verified-public-query.mjs';
import manifest from '../src/public-manual-source-manifest.json' with {type:'json'};
test('exact installed original missing pages are queued, untouched pages never count as done',()=>{
 const row=manifest.rows.find(r=>r.id==='amat-p5000-rit-teos'),args={sha:row.sha256,bytes:row.bytes,documentPages:row.pages,pages:[8,1,5,7],verifyOrigin:verifiedCanonicalPublicSourceOrigin};
 const plan=retainedPreviewPagePlan(args);assert.deepEqual(plan.pages,[1,5,7,8]);assert.ok(Object.isFrozen(plan.pages));
 const job={retainedPreviewPlan:plan},doc={sections:Array.from({length:row.pages},(_,i)=>({p:i+1}))};
 assert.deepEqual(doc.sections.filter(s=>retainedPreviewIncludes(job,s.p)).map(s=>s.p),[1,5,7,8]);
 assert.equal(retainedPreviewFirst(job),1);assert.equal(retainedPreviewCount(job,doc),4);assert.equal(doc.sections.length,8);
 for(const bad of [{pages:[1,1]},{pages:[0]},{pages:[9]},{sha:'0'.repeat(64)},{bytes:row.bytes-1},{documentPages:7}])assert.equal(retainedPreviewPagePlan({...args,...bad}),null);
 assert.equal(retainedPreviewCount({},doc),8);assert.equal(retainedPreviewIncludes({},2),true);
});

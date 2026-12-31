import test from 'node:test';import assert from 'node:assert/strict';
import {ordinaryCommittedPageReady} from '../src/ordinary-visual-completion.mjs';
test('a committed body and image page is ready even when 383 later pages are unfinished',()=>{
 const doc={sections:Array.from({length:384},(_,i)=>({p:i+1})),illustratedPages:[1,2]};
 const job={doc,sections:[{}],imageSections:[{}],autoOcr:true};
 assert.equal(ordinaryCommittedPageReady(job,1),true);assert.equal(ordinaryCommittedPageReady(job,2),false);
 job.sections[1]={};assert.equal(ordinaryCommittedPageReady(job,2),false);
 job.imageSections[1]={};assert.equal(ordinaryCommittedPageReady(job,2),true);
 assert.equal(ordinaryCommittedPageReady(job,384),false);
});

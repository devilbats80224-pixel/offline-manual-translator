import test from 'node:test';
import assert from 'node:assert/strict';
import {addLearningHints,pendingTermHints,readLearningQueue,serializeLearningQueue} from '../src/learning-queue.mjs';
const s='Verify the state of AB-742 before opening the cover.';
test('candidate notes aggregate repeated cases, keep source context and stay unapproved',()=>{
 const hints=[{scope:'fab:amat-endura-degas',kind:'translation',reason:'missing-condition',source:s}];
 const first=addLearningHints([],hints,{file:'first.pdf',page:2});
 const twice=addLearningHints(first,hints,{file:'second.pdf',page:4});
 const again=addLearningHints(twice,hints,{file:'second.pdf',page:4});
 assert.equal(again.length,1);
 assert.deepEqual(again[0].examples,[{file:'first.pdf',page:2},{file:'second.pdf',page:4}]);
 assert.equal(again[0].source,s);
 assert.equal(again[0].approved,undefined);
 assert.deepEqual(readLearningQueue(serializeLearningQueue(again)),again);
});
test('technical identifiers can be grouped without treating every code or version as a product',()=>{
 const known=new Map([['ab-742','已知料號']]);
 assert.deepEqual(pendingTermHints('fab','Use AB-742 and HT-9441 near AMAT Endura with 5 min.',known),
  [{scope:'fab',kind:'identifier',reason:'unknown-identifier',term:'HT-9441',source:'Use AB-742 and HT-9441 near AMAT Endura with 5 min.'}]);
 assert.equal(pendingTermHints('fab','Visit https://fake.invalid/AB-123 and inspect figure 5.',new Map()).length,0);
 assert.equal(pendingTermHints('fab','Wait 5 min; rev 2.',new Map()).length,0);
});
test('distinct evidence and original source are never silently truncated at arbitrary record, example, source or identifier counts',()=>{
 const source='Actual original context '.repeat(40)+'END-OF-CONTEXT',hints=Array.from({length:401},(_,i)=>({scope:'fab',kind:'translation',reason:'missing-source',source:source+' '+i}));
 let rows=addLearningHints([],hints,{file:'first.pdf',page:1});assert.equal(rows.length,401);
 for(let n=2;n<=6;n++)rows=addLearningHints(rows,[hints[0]],{file:'source'+n+'.pdf',page:n});
 assert.equal(rows[0].examples.length,6);assert.equal(rows[400].source,hints[400].source);
 assert.deepEqual(readLearningQueue(serializeLearningQueue(rows)),rows);
 const terms=Array.from({length:9},(_,i)=>'HT-'+(1000+i)).join(' ');assert.equal(pendingTermHints('fab',terms,new Map()).length,9);
});

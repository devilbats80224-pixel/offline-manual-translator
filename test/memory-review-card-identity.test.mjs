import test from 'node:test';import assert from 'node:assert/strict';
import {createMemoryReviewCardCustody} from '../src/memory-review-card-identity.mjs';
test('same live document, page sources and current translations preserve only the exact correction card',()=>{
 const c=createMemoryReviewCardCustody(),section={lines:['source A','source B'],result:['甲','乙']},doc={},job={doc,sections:[section]},node={open:true,value:'未儲存的校對文字'};
 assert.equal(c.read(job,section,'fab'),null);const ticket=c.retain(job,section,'fab',node);assert.ok(ticket);assert.equal(c.read(job,section,'fab')?.node,node);assert.equal(c.current(ticket,job,section,'fab'),true);
 assert.equal(c.read({...job},section,'fab'),null,'different job must not reuse an old correction');assert.equal(c.current(ticket,job,section,'fab'),false,'ownership mismatch is sticky');
});
test('source, target, original document, page identity, glossary scope or detached section invalidate old corrections permanently',()=>{
 for(const mutate of [({s})=>s.lines[0]='new source',({s})=>s.result[1]='新譯文',({job})=>job.doc={},({job})=>job.sections=[],({job,s})=>job.sections=[{...s}]]){
  const c=createMemoryReviewCardCustody(),s={lines:['source A','source B'],result:['甲','乙']},job={doc:{},sections:[s]},ticket=c.retain(job,s,'fab',{});assert.ok(ticket);mutate({job,s});assert.equal(c.current(ticket,job,s,'fab'),false);assert.equal(c.read(job,s,'fab'),null);
 }
 const c=createMemoryReviewCardCustody(),s={lines:['x'],result:['甲']},j={doc:{},sections:[s]},t=c.retain(j,s,'fab',{});assert.equal(c.current(t,j,s,'litho'),false);assert.equal(c.current(t,j,s,'fab'),false);
});

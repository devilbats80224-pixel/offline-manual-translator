import test from 'node:test';import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';
const raw=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
test('actual committed body collector retains fresh model readings only and keeps them review-only',async()=>{
 const a=raw.indexOf('async function collectLocalObservedBodyDrafts('),b=raw.indexOf('async function saveOnlineDraftProposals(',a);assert.ok(a>=0&&b>a);
 const u=[{text:'fresh body',tr:'新草稿'},{text:'approved body',tr:'核准'},{text:'held body',tr:null}],section={p:1,units:u},entry={lines:u.map(x=>x.text),result:['新草稿','核准','待核草稿'],unresolved:[false,false,false]},doc={sections:[section]},j={doc,sections:[entry],automaticScope:'fab:amat-p5000-pecvd',profile:'fab'},terms=new Map(),seen=[];let revision=true;
 const fn=new Function('fullSopOffline','syntheticPublic','memoryOption','memoryEpoch','activeGlossary','termsFor','jobs','pageSourceContextCurrent','coverageRevision','captureLocalObservedDraftContext','makeLocalObservedDraft','documentMaintenanceFor',raw.slice(a,b)+'return collectLocalObservedBodyDrafts;')(false,false,{checkbox:{checked:true}},1,()=>1,()=>terms,[j],()=>revision,()=>[1],async q=>{seen.push(q);return q;},async(q,t,_terms,opts)=>{assert.ok(opts.current());assert.equal(opts.outputSection,entry);return {kind:'local-observed-v1',target:t,ordinal:q.ordinal};},()=>true);
 await fn(j,doc,section,entry,[{u:u[0],localObservedFresh:true},{u:u[1],localObservedFresh:false},{u:u[2],localObservedFresh:true}],{});
 assert.deepEqual(seen.map(q=>q.ordinal),[0,2]);assert.deepEqual(j.localObservedDraftProposals.map(q=>q.target),['新草稿','待核草稿']);assert.equal(u[2].tr,null);revision=false;await fn(j,doc,section,entry,[{u:u[0],localObservedFresh:true}],{});assert.equal(seen.length,2);
});
test('exact local observation app path uses actual worker call and durable source/output checks, separate from verified memory',()=>{
 assert.match(raw,/localModelObserved=true;/);assert.match(raw,/localObservedFresh:freshDraft&&localModelObserved&&!a\.untranslated&&!a\.verifiedProcedure/);
 assert.match(raw,/localObservedFigureRows\.push\(/);assert.match(raw,/if\(recorded&&!focus&&commitCurrent\(\)&&localObservedFigureRows\.length/);
 assert.match(raw,/if\(localObservedDraftProposalCurrent\(proposal\)\)\(j\.localObservedDraftProposals\?\?=\[\]\)\.push\(proposal\)/);
 assert.match(raw,/readback\?\.data\?\.drafts===bytes/);assert.match(raw,/localObservedDraftCandidates\(snapshot,token,terms/);assert.match(raw,/kind:'draft',context:relationScopeLabel/);assert.match(raw,/type:'move-local-draft',record:entry/);
});

import test from 'node:test';import assert from 'node:assert/strict';import {createFreshAuditModelScope,instrumentAffectedFreshAuditRequestScope} from './fresh-audit-model-scope.mjs';
test('affected visual selection never attributes full ordinary inference or an ambiguous cross-page group to selected pages',()=>{
 const audit=createFreshAuditModelScope(),job={},selected={},excluded={},unbound={},revoked={};let live=true;
 assert.equal(audit.register(job,{documentPages:5,pages:[2,5]},()=>live),true);
 assert.equal(audit.bind(job,2,selected),true);assert.equal(audit.bind(job,3,excluded),true);assert.equal(audit.bind(job,5,revoked),true);
 for(const ctx of [selected,excluded,excluded,unbound])audit.record(ctx,'figure');
 audit.record(selected,'body','native');audit.record(excluded,'figure','local-fallback');
 audit.comparison(job,2,[{page:2}]);audit.comparison(job,3,[{page:3}]);audit.comparison(job,5,[{page:4},{page:5}]);
 assert.equal(audit.bind(job,5,selected),false);audit.record(selected,'body');live=false;audit.record(revoked,'body');
 const q=audit.read();assert.equal(q.semanticExecution,'whole-document-ordinary');assert.equal(q.selectedOnlyLatency,false);
 assert.deepEqual(q.workerOwnerAttempts,{selected:1,unselected:2,unbound:3});assert.deepEqual(q.nativeAlternateAttempts,{selected:1,unselected:0,unbound:0});assert.deepEqual(q.localFallbackAttempts,{selected:0,unselected:1,unbound:0});
 assert.deepEqual(q.documents[0],{documentPages:5,selectedPages:[2,5],unselectedPages:[1,3,4],actualComparedPages:[2,3,4,5],comparisonEvents:{selected:1,unselected:1,unbound:1}});
 assert.equal(JSON.stringify(q).includes('text'),false);
});
test('test-only instrumentation refuses normal product or missing model boundaries rather than inventing selected-scope coverage',()=>{
 assert.throws(()=>instrumentAffectedFreshAuditRequestScope({app:'normal app',observer:'normal observer'}),/not an affected/);
 assert.throws(()=>instrumentAffectedFreshAuditRequestScope({app:'requestFreshCorpusAudit freshCorpusAuditJobs',observer:''}),/exact audit instrumentation anchor/);
});

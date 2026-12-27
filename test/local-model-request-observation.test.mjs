import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {createRequestObservation,requestMeta,recordLocalModelRequest,typedModelRequestObservation} from '../src/local-model-request-observation.mjs';
test('same exact model input, captured context, source and reason are distinct from same input in foreign context',()=>{
 const a={},b={},r={},s={},o=createRequestObservation(),meta=(ctx,source,reason='primary')=>requestMeta('body',ctx,source,reason);
 o.record('invented alpha',meta(a,r));o.record('invented alpha',meta(a,r));o.record('invented alpha',meta(a,s));o.record('invented alpha',meta(b,r));o.record('invented alpha',meta(a,r,'compact-retry'));
 o.record('invented beta',requestMeta('figure',a,s,'primary'));
 o.record('Safety check',requestMeta('health',null,null,'health'));o.record('invented alpha',null);
 o.record('invented alpha',meta(b,r),'native');o.record('invented alpha',meta(b,r),'local-fallback');
 const actual=o.read();assert.equal(actual.workerRequests,8);assert.equal(actual.nativeAlternateRequests,1);assert.equal(actual.localFallbackRequests,1);assert.equal(actual.duplicateInputRequests,5);
 assert.equal(actual.sameCapturedContextDuplicates,3);assert.equal(actual.sameSourceContextDuplicates,2);assert.equal(actual.sameReasonSourceContextDuplicates,1);assert.equal(actual.differentCapturedContextOnly,1);assert.equal(actual.sourceGroups,2);assert.equal(actual.unknownProvenance,1);assert.equal(actual.unboundSourceRequests,2);assert.deepEqual(actual.nativeAreas,{body:1});assert.deepEqual(actual.localFallbackAreas,{body:1});
 assert.deepEqual(actual.areas,{body:5,figure:1,health:1,other:1});assert.deepEqual(actual.reasons,{primary:5,'compact-retry':1,health:1,other:1});
 assert.doesNotMatch(JSON.stringify(actual),/invented|Safety check/);assert.deepEqual(typedModelRequestObservation(actual),actual);assert.equal(typedModelRequestObservation({...actual,areas:{...actual.areas,'raw prompt':1}}),null);assert.equal(typedModelRequestObservation({...actual,workerRequests:9}),null);
});
test('unbound and bounded oversize observations remain unknown, and default runtime emits no diagnostic',()=>{
 const o=createRequestObservation(),ctx={},src={};
 o.record('x'.repeat(65537),requestMeta('body',ctx,src,'primary'));o.record('same',null);o.record('same',requestMeta('body',ctx,src,'primary'));
 assert.equal(o.read().untrackedRequests,1);assert.equal(o.read().unknownProvenance,1);assert.equal(o.read().differentCapturedContextOnly,0);
 recordLocalModelRequest('unobserved',null);assert.equal(globalThis.__readLocalModelRequests,undefined);
});
test('actual app and engine carry passive request provenance through existing dispatch; no worker payload change',()=>{
 const engine=readFileSync(new URL('../src/engine.mjs',import.meta.url),'utf8'),core=readFileSync(new URL('../src/core.mjs',import.meta.url),'utf8'),app=readFileSync(new URL('../src/app.mjs',import.meta.url),'utf8');
 assert.match(engine,/owner\.postMessage\(\{type,id,\.\.\.rest\}\);if\(type==='translate'\)recordLocalModelRequest\(rest\.text,provenance\)/u);
 assert.match(engine,/call\('translate',\{text:t\},opts\?\.provenance\)/u);
 for(const reason of ['primary','compact-retry','case-retry','anchor-retry','sentence-retry','instruction-retry'])assert.ok(core.includes("'"+reason+"'"));
 for(const area of ['body','body-conflict','figure','figure-conflict','region','restore','late-retry','health'])assert.ok(app.includes("requestMeta('"+area+"'")||app.includes("'"+area+"'"));
});

import test from 'node:test';import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';
import {documentDisallowsEgress} from '../src/document-egress-scope.mjs';
import {suggestPublicQueries,validSku,validModel} from '../src/public-catalog.mjs';
import {ordinaryEquipmentPlan} from '../src/ordinary-equipment-lookup.mjs';
const sections=lines=>[{p:1,units:lines.map(text=>({text,orig:text}))}];
test('actual automatic confined source is local while explicit public SKU/model values remain separate legal source vocabulary',()=>{
 const named=sections(['Foamtec International','Vacuum Chamber: LAM 4520 oxide etch','HT4580D 800 Grit Diamond ScrubPAD']);
 const confidential=sections(['CONFIDENTIAL - PRIVATE MARKER 715149',...named[0].units.map(u=>u.text)]);
 const job={file:{name:'private-715149.pdf'},doc:{sections:confidential}};
 assert.equal(documentDisallowsEgress(job),true);assert.deepEqual(ordinaryEquipmentPlan(job),[]);
 assert.deepEqual(suggestPublicQueries(confidential),{skus:['HT4580D'],models:['LAM 4520']});
 assert.equal(validSku('HT4580D'),'HT4580D');assert.equal(validModel('LAM 4520'),'LAM 4520');
 assert.equal(validSku('PRIVATE MARKER 715149'),null);assert.equal(validModel('PRIVATE MARKER 715149'),null);
 const ordinary=sections(['Foamtec International PRIVATE MARKER 715149','LAM 4520 oxide etch','HT4580D ScrubPAD']);
 const normal={file:{name:'ordinary-private-marker-715149.pdf'},doc:{sections:ordinary}};
 assert.equal(documentDisallowsEgress(normal),false);assert.ok(ordinaryEquipmentPlan(normal).some(x=>x.kind==='catalog-part'&&x.query==='HT4580D'));
 assert.ok(ordinaryEquipmentPlan(normal).every(x=>!x.query.includes('715149')));
});
test('required hosted full catalog fixture uses actual automatic body and trusted Stop rather than removed toggle or pending state',async()=>{
 const fixture=await readFile(new URL('./public-catalog-smoke.mjs',import.meta.url),'utf8'),hosted=await readFile(new URL('./hosted-smoke.mjs',import.meta.url),'utf8');
 assert.match(hosted,/\['test\/public-catalog-smoke\.mjs',viewport\][\s\S]*?TEST_CATALOG_RESUME:viewport==='desktop'/u);
 assert.doesNotMatch(fixture,/#auto-start|dataset\.stage==='pending'|讀到 1 份/u);
 assert.match(fixture,/waitAutomaticCatalogSource\(pg\)[\s\S]*?dataset\.stage==='ready'.*?data-side=translation/u);
 assert.match(fixture,/armRealStopAfterBody\(pg\)[\s\S]*?1 \/ 2[\s\S]*?#go'\)\.click\(\)[\s\S]*?2 \/ 2/u);
 assert.match(fixture,/Already rendered page unchanged/u);assert.match(fixture,/req\.cookie,undefined/u);assert.match(fixture,/req\.referrer,undefined/u);
 assert.match(fixture,/HT4580D ScrubPAD/u);assert.match(fixture,/Automatic unknown public SKU queries its exact search\/detail/u);
});

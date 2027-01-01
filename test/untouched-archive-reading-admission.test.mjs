import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {translationIssues as regionIssues} from '../src/translation-quality.mjs';

// Evaluate the actual app predicate of the untouched current reading branch:
// the previous approved owner is visited only when another owner changes.
test('current untouched approved archive reading reaches exact admission without an unresolved QA symbol',()=>{
 const app=readFileSync(new URL('../src/app.mjs',import.meta.url),'utf8');
 const match=app.match(/if\((previous&&currentRequiredReadingEquivalent[^\n]+)\)\{/u);
 assert.ok(match,'actual untouched archive source branch');
 const decide=Function('previous','u','currentReviewed','projectRequiredTerminology','termMap','context','currentRequiredReadingEquivalent','printedNumericInvariant','conditionScreen','regionIssues','guardDomainSenseDraft','return '+match[1]);
 const source='Clean the chamber.',target='清潔腔室。',u={text:source};
 const run=previous=>decide(previous,u,target,()=>target,new Map(),{maintenanceContext:true},()=>true,()=>({exact:true}),()=>true,regionIssues,()=>({issue:false}));
 assert.equal(run({target}),true);assert.equal(run(null),null);
});

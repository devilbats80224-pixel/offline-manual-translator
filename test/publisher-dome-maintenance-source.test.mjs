import test from 'node:test';
import assert from 'node:assert/strict';
import {readPublisherPrepRelation} from '../src/publisher-prep-relations.mjs';
import {readAcceptedPageAssociation} from '../src/reviewed-accepted-page-associations.mjs';
import {projectRequiredTerminology} from '../src/required-chamber-terminology.mjs';
import {printedNumericInvariant} from '../src/printed-literal-policy.mjs';
import {exactBrandOrder,conditionScreen} from '../src/whole-source-operational-screen.mjs';
const source='Using proper procedures and safety guidelines prepare AMAT CENTURA®* HDP Chamber for Dome Scrub PM';
const edition='7aa52f4996f7c78b6d61d3768cba3408fa5bb1f2b7af23d18c473ad967b6c451';
test('actual independently accepted Fo03 complete publisher source agrees with the canonical direct role',()=>{
 const approved=readAcceptedPageAssociation({edition,page:2,kind:'body',source});
 assert.equal(approved?.targetSHA,'6a62b5b0182a3127e400225a2def422f5a85dd2584158756ca5caf12778a24ca');
 const raw=readPublisherPrepRelation(source,true),target=projectRequiredTerminology(source,raw,new Map());
 assert.equal(target,approved.translation);assert.ok(printedNumericInvariant(source,target).exact);assert.ok(exactBrandOrder(source,target));assert.ok(conditionScreen(source,target));
 assert.equal(readPublisherPrepRelation(source,false),null);
 assert.equal(readPublisherPrepRelation(source.replace('Dome Scrub PM','Unknown Scrub PM'),true),null);
 assert.equal(readPublisherPrepRelation(source.replace('AMAT CENTURA®* HDP Chamber','UNKNOWN Dome Chamber'),true),null);
 assert.match(readPublisherPrepRelation(source.replace('Dome Scrub PM','wet clean'),true),/濕式清潔/u);
});

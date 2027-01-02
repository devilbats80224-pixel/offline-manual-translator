import test from 'node:test';import assert from 'node:assert/strict';import {createHash} from 'node:crypto';import {readFileSync} from 'node:fs';
import docs from '../src/public-draft-result-pack.json' with {type:'json'};
import {bundledReviewedPairSourcePins} from '../src/reviewed-pair-bundled.mjs';
import {readAcceptedPageAssociation} from '../src/reviewed-accepted-page-associations.mjs';
import {currentReviewedPairTargetAvailable} from '../src/reviewed-pair-index.mjs';
const H=s=>createHash('sha256').update(s).digest('hex');
test('old text-bearing physical source proof cannot offer obsolete current-scope target, only current approved target; old custody retained for physical proof',()=>{
 const exact=bundledReviewedPairSourcePins().find(r=>r.sourceSHA==='0c0025e07172f8ddf59886a51e7cc7a2c9ad94ffdaf5301550b98aee205b55d1'&&r.targetSHA==='1196258a915e704ec1559f30bd7ef5573a9f4b06736fcba5365bf5b0dae03a21');assert.ok(exact?.target);
 const d=docs.find(x=>x.rawSHA===exact.edition),source=d.nativeSkeleton[exact.page-1].units.find(u=>H(u.orig)===exact.sourceSHA).orig,current=readAcceptedPageAssociation({edition:exact.edition,page:exact.page,kind:'body',source});assert.ok(current);assert.notEqual(current.targetSHA,exact.targetSHA);
 const req={edition:exact.edition,page:exact.page,source};assert.equal(currentReviewedPairTargetAvailable({...req,target:exact.target}),false);assert.equal(currentReviewedPairTargetAvailable({...req,target:current.translation}),true);assert.equal(currentReviewedPairTargetAvailable({...req,target:current.translation+' '}),true);
 const code=readFileSync(new URL('../src/reviewed-pair-index.mjs',import.meta.url),'utf8'),lookup=code.slice(code.indexOf('export async function lookupReviewedPairs'));assert.ok(lookup.indexOf('currentReviewedPairTargetAvailable(')<lookup.indexOf('ix.bySource.has('));
});

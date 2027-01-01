import test from 'node:test';
import assert from 'node:assert/strict';
import {reviewedReconstructedSingle,reviewedReconstructedSingleTargetCompatible} from '../src/reviewed-reconstructed-reading.mjs';
import {readPositiveApprovedSense} from '../src/reviewed-accepted-page-associations.mjs';
import {boundedSourceSHA256 as H} from '../src/bounded-source-sha.mjs';
test('exact reviewed recovered OXS title supersedes obsolete English Chamber without granting authority',()=>{
 const args={edition:'74e5101041acbe79c79ffbb571f20b04756fec4f42e5b6223520d47c49321e03',page:1,ordinal:0,originalSourceSHA:'8106ab8265e66a1e787b2bfd3a6d25a6f7a30e0474326f29b65f543f3668aee1',source:'Vacuum Chamber Preventive Maintenance Procedure to Wet Clean *TEL OXS® Modules'};
 const target='*TEL OXS® 模組濕式清潔的真空腔室預防保養程序',r=reviewedReconstructedSingle(args);assert.ok(r);assert.equal(r.text,target);assert.equal(r.targetSHA,H(target));assert.equal(r.priorTargetSHA,'705164578e58d7b54a9940e17c3714ad26c35aa19b3866162fb73835e82cae01');
 assert.equal(r.sourceOnly,true);assert.equal(r.paintAuthority,false);assert.equal(r.automaticStore,false);
 const exact=readPositiveApprovedSense('Vacuum Chamber Preven�ve Maintenance Procedure to Wet Clean *TEL OXS® Modules',{edition:args.edition,page:1,kind:'body'});assert.equal(exact?.scope,'exact-source-origin');assert.equal(exact.targetSHA,r.targetSHA);
 assert.equal(reviewedReconstructedSingleTargetCompatible({...args,targetSHA:r.targetSHA}),true);assert.equal(reviewedReconstructedSingleTargetCompatible({...args,targetSHA:r.priorTargetSHA}),false);
 for(const delta of [{edition:'f'.repeat(64)},{page:2},{ordinal:4},{originalSourceSHA:'f'.repeat(64)},{source:args.source.replace('TEL','AMAT')}])assert.equal(reviewedReconstructedSingle({...args,...delta}),null);
});

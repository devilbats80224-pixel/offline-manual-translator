import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import catalog from '../src/public-reconstructed-body-catalog.json' with {type:'json'};
test('Fo27 exact existing closed source roles preserve printed identity and use correct chamber terminology',()=>{
 const g=catalog.find(x=>x.edition==='9c0cd91bef50a834fa9d6a4d501840527ef10d81ce1041571d9ec88535e9c784'&&x.page===6);
 assert.ok(g?.nativeGroups);assert.equal(g.members.length,3);assert.equal(g.legacyCompleteGroups.length,2);assert.ok(!Object.hasOwn(g,'primaryGroups'));
 const pins=[["ab3c88c8ea3a7e5ff292056de7f3ed77372cdf5a2c4d9e31da7c0cc538c51487","cdb8caf039bbdf9fa908213ee51b20d30dcad32ccea2c9ea9777cf1b2799f070",[5,6]],["2d4431cf9f3e8576d22203080b19da32415509be799269d703a6c730f9a45376","489bdd8f1c712674b2d84d963885b0d003b67728b5348786c9dc0cd503b9ed6e",[11,12]]];
 for(const [i,[sourceSHA,targetSHA,indices]] of pins.entries()){
  const m=g.members[i],p=g.legacyCompleteGroups[i];
  assert.equal(m.sourceSHA,sourceSHA);assert.equal(p.sourceSHA,sourceSHA);assert.deepEqual(m.nativeIndices,indices);assert.deepEqual(p.rows.map(x=>x.index),indices);
  assert.equal(m.targetSHA,targetSHA);assert.equal(p.targetSHA,targetSHA);assert.equal(createHash('sha256').update(m.target).digest('hex'),targetSHA);
  assert.match(m.target,/蝕刻腔室/u);assert.doesNotMatch(m.target,/Chamber/iu);assert.equal(p.role,'reviewed-closed-whole');
 }
 assert.match(g.members[0].target,/DI water/u);assert.match(g.members[1].target,/LAM.*FOAMTEC INTERNATIONAL.*完整|LAM.*完整.*FOAMTEC INTERNATIONAL/u);
});

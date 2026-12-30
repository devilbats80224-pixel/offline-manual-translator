import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {legacyPrimaryConditionSource} from '../src/public-reconstructed-body-reading.mjs';
import {conditionScreen} from '../src/whole-source-operational-screen.mjs';
import {boundedSourceSHA256 as sha} from '../src/bounded-source-sha.mjs';
test('exact already-reviewed damaged source direction retains both original and recovered target provenance',async()=>{
 const edition='74e5101041acbe79c79ffbb571f20b04756fec4f42e5b6223520d47c49321e03',page=7,ordinal=5;
 const catalog=JSON.parse(await readFile(new URL('../src/public-reconstructed-body-catalog.json',import.meta.url),'utf8'));
 const pack=JSON.parse(await readFile(new URL('../src/public-draft-result-pack.json',import.meta.url),'utf8'));
 const g=catalog.find(x=>x.edition===edition&&x.page===page),r=g.members[g.legacyCompletePrimary[0].member],source=pack.find(x=>x.rawSHA===edition).body[page-1].lines[ordinal],target=r.target;
 assert.equal(sha(source),r.sourceSHA);assert.equal(sha(target),r.targetSHA);assert.equal(conditionScreen(source,target),false);
 const args={edition,page,ordinal,source,target},logical=legacyPrimaryConditionSource(args);
 assert.equal(sha(logical),'6ee07e02341fa1ddb02e63ff415f67fa2588196d156fd46459424901bd052724');
 assert.equal(conditionScreen(logical,target),true);
 for(const change of [{edition:'0'.repeat(64)},{page:6},{ordinal:4},{source:source.replace('bo�om','�ottom')},{source:source+' �'},{target:target.replace('由上而下','由下而上')},{target:target+'。'}])assert.equal(legacyPrimaryConditionSource({...args,...change}),null);
 assert.equal(conditionScreen(source,target),false,'generic damaged-source screen remains unchanged');
});

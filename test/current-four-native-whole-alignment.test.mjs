import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import technical from '../src/public-technical-phrase-pack.json' with {type:'json'};
import accepted from '../src/reviewed-accepted-page-associations.json' with {type:'json'};
import source from '../src/public-draft-result-pack.json' with {type:'json'};
import {readAcceptedPageAssociation,readTrainedNativeCanonicalTarget,readTrainedNativeCanonicalOrigin} from '../src/reviewed-accepted-page-associations.mjs';
const H=x=>createHash('sha256').update(x).digest('hex');
const targets=[['tel-lithius-8',1431],['asml-cornell-stepper-training-role-v8-9-2',3570],['foamtec-16-role-v8-6-6',615],['foamtec-20-role-v8-6-7',3794]];
test('same four exact native whole source groups have one current approved complete reading, no competing technical target',()=>{
 for(const [id,ordinal] of targets){
  const g=technical.find(x=>x.group===id),pair=accepted.pairs[ordinal],o=pair.origins[0],doc=source.find(x=>x.rawSHA===g.edition),units=doc.nativeSkeleton[g.page-1].units;
  assert.equal(g.edition,o.edition);assert.equal(g.page,o.page);assert.equal(o.kind,'body-group');assert.equal(pair.origins.length,1);
  const original=g.rows.map(r=>{const s=units[r.index].orig;assert.equal(H(s),r.sourceSHA);assert.equal(H(r.target),r.targetSHA);return s;}).join(' ');assert.equal(H(original),pair.sourceSHA);
  const a=readAcceptedPageAssociation({edition:g.edition,page:g.page,kind:'body-group',source:original});assert.ok(a);
  assert.equal(g.rows.map(r=>r.target).join(''),a.translation,id);
  assert.equal(readTrainedNativeCanonicalTarget({pairOrdinal:ordinal,sourceSHA:a.sourceSHA,targetSHA:a.targetSHA}),a.translation);
  const ref={pairOrdinal:ordinal,sourceSHA:a.sourceSHA,targetSHA:a.targetSHA,edition:g.edition,page:g.page,role:o.kind,evidenceSHA:a.evidenceSHA};assert.equal(readTrainedNativeCanonicalOrigin(ref),a.translation);assert.equal(readTrainedNativeCanonicalOrigin({...ref,page:g.page+1}),null);
  if(ordinal===3794){assert.equal(accepted.pairs[94].translation,'豐美國際');assert.match(a.translation,/豐美國際的最終擦拭程序/);assert.equal(readTrainedNativeCanonicalTarget({pairOrdinal:ordinal,sourceSHA:a.sourceSHA,targetSHA:pair.targetSHA}),null);}
 }
});

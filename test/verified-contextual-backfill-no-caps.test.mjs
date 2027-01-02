import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {buildVerifiedContextualBackfillIndex,readBundledVerifiedContextualBackfillPage} from '../src/verified-contextual-backfill.mjs';
import {readAutomaticMemory,serializeAutomaticMemory} from '../src/automatic-translation-memory.mjs';
const hash=value=>createHash('sha256').update(value).digest('hex');
test('exact currently approved long translation and page 401 keep the entire current backfill index usable',()=>{
 const edition=hash('synthetic known edition'),contextSHA=hash('context'),reviewEvidenceSHA=hash('independent proof');
 const make=(page,ordinal,translation)=>({key:hash('key '+page+':'+ordinal),edition,page,ordinal,sourceSHA:hash('source '+page+':'+ordinal),targetSHA:hash(translation),contextSHA,reviewEvidenceSHA,translation});
 const row=make(401,0,'已核准的完整程序說明。'.repeat(7000)),other=make(1,3,'另一個已核准的程序。');
 const pack={schema:'approved-contextual-backfill-v1',rows:[row,other]};
 const pins=pack.rows.map(r=>({...r,target:r.translation,role:'complete-native-prose',state:'approved-complete'}));
 const binding=r=>pack.rows.some(q=>q.edition===r.edition&&q.page===r.page&&r.kind==='body'&&q.sourceSHA===r.sourceSHA&&q.targetSHA===r.targetSHA);
 const index=buildVerifiedContextualBackfillIndex(pack,pins,binding);
 assert.ok(index);assert.equal(index.rows.length,2);assert.deepEqual(index.page(401,1),[]);
 assert.equal(index.page(edition,401)[0].row.translation,row.translation);
 assert.equal(index.page(edition,1)[0].row.translation,other.translation);
 assert.deepEqual(readAutomaticMemory(serializeAutomaticMemory(index.rows),{auditHistoricalShape:true}),index.rows);
 assert.deepEqual(index.page(hash('foreign'),401),[]);
 for(const modified of [{...row,targetSHA:hash('wrong')},{...row,edition:hash('wrong')},{...row,page:402},{...row,ordinal:2}]){
  assert.equal(buildVerifiedContextualBackfillIndex({...pack,rows:[modified,other]},pins,binding),null);
 }
 assert.equal(buildVerifiedContextualBackfillIndex(pack,[{...pins[0],role:'image'},pins[1]],binding),null);
 const stale=buildVerifiedContextualBackfillIndex(pack,pins,b=>b.page===1&&binding(b));
 assert.deepEqual(stale.page(edition,401),[]);assert.equal(stale.rows.length,1);
 assert.deepEqual(readBundledVerifiedContextualBackfillPage(hash('foreign'),401),[]);
});

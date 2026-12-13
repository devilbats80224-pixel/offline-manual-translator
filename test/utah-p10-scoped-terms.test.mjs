import test from 'node:test';
import assert from 'node:assert/strict';
import {reviewedCorpusTerms} from '../src/verified-corpus-terms.mjs';
const source=(heading,revision,count=7,extra=[])=>Array.from({length:count},(_,i)=>({units:[heading,'Page '+(i+1)+' of '+count,revision,...extra].map(text=>({text}))}));
test('exact Utah P-10 revision gets reviewed tool labels without borrowing from P-7',()=>{
 const terms=reviewedCorpusTerms(source('Tencor Profilometer SOP','Revision 1-051910'));
 assert.equal(terms.get('man load'),'手動裝卸');
 assert.equal(terms.get('stylus force'),'觸針施力');
 assert.equal(terms.get('scan recipe'),'掃描配方');
 assert.equal(terms.get('recipe editor'),'量測配方編輯器');
 for(const d of [
  source('Tencor Profilometer SOP','Revision 1-051911'),
  source('Tencor Profilometer SOP','Revision 1-051910',8),
  source('KLA Tencor P-7 Profiler','Revision 1-051910'),
  source('Related equipment: Tencor Profilometer SOP','Revision 1-051910'),
  source('Tencor Profilometer SOP','Revision 1-051910',7,['KLA Tencor P-7 Profiler']),
 ])assert.equal(reviewedCorpusTerms(d).has('stylus force'),false);
});

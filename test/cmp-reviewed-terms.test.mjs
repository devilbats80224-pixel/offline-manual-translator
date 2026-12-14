import test from 'node:test';
import assert from 'node:assert/strict';
import {reviewedCorpusTerms} from '../src/verified-corpus-terms.mjs';

const fixture=(title='TUNGSTEN AND OXIDE SLURRY CLEAN',label='FS206 ScrubCLEAN® Sponge')=>[
 ['AMAT CMP',title],['Scotch-Brite™ residual'],['TUNGSTEN SLURRY CLEAN'],
 ['CMP POLISHING HEAD CLEAN'],['LEXAN PANEL CLEAN',label]
].map(page=>({units:page.map(text=>({text}))}));

test('the reviewed AMAT CMP guide reuses its verified tools and component labels without inventing a grit or chamber',()=>{
 const hit=reviewedCorpusTerms(fixture());
 assert.equal(hit.get('fs206'),'FS206 ScrubCLEAN® 海綿');
 assert.equal(hit.get('cmp polishing head'),'CMP 拋光頭');
 assert.equal(hit.get('cmp pedestal'),'CMP 承座');
 assert.equal(hit.size,13);
 const joined=fixture();
 joined[0].units=[{text:'AMAT CMP TUNGSTEN AND OXIDE SLURRY CLEAN'}];
 assert.equal(reviewedCorpusTerms(joined).size,13);
 assert.equal(hit.has('grit'),false);
 assert.equal(hit.has('chamber'),false);
 for(const miss of [fixture('Reference: TUNGSTEN AND OXIDE SLURRY CLEAN'),fixture(undefined,'FS207 ScrubCLEAN® Sponge'),fixture().slice(0,4)])
  assert.equal(reviewedCorpusTerms(miss).has('fs206'),false);
});

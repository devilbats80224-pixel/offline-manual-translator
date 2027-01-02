import assert from 'node:assert/strict';
import {test} from 'node:test';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import proof from '../src/public-retained-searchable-fo21-cover-package-proof.json' with {type:'json'};
import {readExactRetainedSourceDispositions} from '../src/retained-source-dispositions.mjs';
const pack=packs.find(p=>p.rawSHA===proof.edition);
const input=(page)=>({q:structuredClone(proof.pages.find(q=>q.page===page)),raw:pack.body[page-1],native:pack.nativeSkeleton[page-1],oldImage:pack.images[page-1]});
test('actual source-defined invisible cover rows and unreadable package fine print are not searchable target boxes',()=>{
 const a=readExactRetainedSourceDispositions(input(1)),b=readExactRetainedSourceDispositions(input(8));
 assert.deepEqual(a.concealedOrdinals,[30,31]);assert.equal(a.projection.length,2);assert.deepEqual(a.projection.map(r=>r.target),['之前','清潔後']);assert.equal(b.concealedOrdinals.length,0);assert.deepEqual(b.unreadableImageOrdinals,[1]);assert.equal(a.unreadableFinePrint.length,1);assert.equal(b.unreadableFinePrint.length,1);
});
test('reject earlier cover, foreign asset, incomplete glyph containment, stale source, invented target box, damaged photo, stale unknown identifier',()=>{
 for(const change of [
  q=>q.concealedSource[0].opaqueCoverPaintSequence=59,
  q=>q.concealedSource[0].opaqueCoverAssetSHA=q.photos[1].assetSHA,
  q=>q.concealedSource[0].sourceLetterBoxesPDF[0][0]=0,
  q=>q.concealedSource[0].source='OTHER',
  q=>q.concealedSource[0].targetBox=[1,1,2,2],
  q=>q.photos[0].changedPixels=1,
  q=>q.unreadableOriginalFinePrint[0].literalUnknownNotInferred=false
 ]){const a=input(1);change(a.q);assert.equal(readExactRetainedSourceDispositions(a),null);}
 const a=input(8);a.q.unreadableOriginalFinePrint[0].oldImageSourceSHA='0'.repeat(64);assert.equal(readExactRetainedSourceDispositions(a),null);
});

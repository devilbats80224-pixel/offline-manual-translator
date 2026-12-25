import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {OPS} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {extractNativePdfPageText} from '../src/native-page-text.mjs';
import {bindNativeItemOwnershipDocument,nativeItemOwnershipForPage} from '../src/native-item-ownership.mjs';
import {pageCoverage} from '../src/upload-coverage.mjs';
import {createLiveReaderLedger} from '../src/live-reader-coverage.mjs';
const edition='d321224692b53902043c190366a761ac219177a4acf0c178db9c4462c36efc9c',H=t=>createHash('sha256').update(t).digest('hex');
const expected=[
 [2,3,'95ab32a58fd9587ebdbe86c704dfa47bf34f3c35fe1fc328a6edffc57011804e'],
 [3,4,'d3dd49454777cd920c12d1b271ca54f108604835b1bdf843d809af8a7f62cc84'],
 [7,12,'aaa9402664f1a41f40ebbc52c9993eb66aeb366602958fdfaa283b71e64db123']
];
// Actual bounded source extraction alone. No operator omission, render,
// target reading, original position, or visual ownership assertion.
export async function verifyOrientedNativeSourceDocument(d){
 const page=await d.getPage(1),raw=await page.getTextContent(),view=page.getViewport({scale:1});
 assert.equal(page.rotate,90);assert.deepEqual(view.transform,[0,1,1,0,0,0]);assert.equal(raw.items.length,21);
 const {section}=await extractNativePdfPageText({pg:page,raw,view,p:1,OPS});assert.equal(section.units.length,12);
 const owner=nativeItemOwnershipForPage(section);assert.equal(owner?.itemCount,21);assert.equal(owner.boundItemCount,10);assert.equal(owner.visualOwnership,'unknown');
 const doc={fileDigest:edition,sections:[section],renderComparison:true};doc.nativeSourceItemAt=bindNativeItemOwnershipDocument(doc.sections,edition);
 const ledger=pageCoverage(doc,0,null),live=createLiveReaderLedger(doc,['source-only']).snapshot();
 assert.deepEqual(live.sections[0].items,{total:21,bound:10,unbound:11});assert.equal(live.semanticAccepted,false);assert.equal(live.visualAccepted,false);
 assert.equal(live.sourceItems,21);assert.equal(live.unboundItems,11);
 for(const [ordinal,index,sourceSHA] of expected){
  const u=section.units[ordinal],r=owner.rows[ordinal];
  assert.equal(H(u.orig),sourceSHA);assert.equal(r.sourceSHA,sourceSHA);assert.deepEqual(r.indices,[index]);
  assert.equal(r.role,'native-oriented-extraction-source-items-only');assert.equal(r.sourceOnly,true);assert.equal(r.paintAuthority,false);
  assert.ok(u.boxes.length===1&&u.boxes[0].noOverlay===true&&!u.tr);
  assert.deepEqual(ledger.rows[ordinal].nativeSourceItems,r);assert.deepEqual(live.sections[0].rows[ordinal].nativeItems,r);assert.equal(ledger.rows[ordinal].placement,'not-assessed');
 }
 assert.equal(owner.rows[8],null,'ambiguous multi-run source remains held');
 const rawMatrix=raw.items[3].transform;rawMatrix[5]+=.2;
 assert.equal(nativeItemOwnershipForPage(section).rows[2],null);rawMatrix[5]-=.2;
 // No source paint/translation authority is claimed even with valid item IDs.
 return {edition,page:1,itemCount:21,boundItems:10,positive:3,ambiguousHeld:1,sourceOnly:true,paintAuthority:false};
}

import top from '../src/current-fo13-p2-top-source-authority.json' with {type:'json'};
import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import pack from '../src/reviewed-accepted-page-associations.json' with {type:'json'};
import positive from '../src/positive-approved-semantic-reference-index.json' with {type:'json'};
import docs from '../src/public-draft-result-pack.json' with {type:'json'};
import {readAcceptedPageAssociation,readPositiveApprovedSense,acceptedReviewedContextualSeedsForPage,hasCurrentApprovedAssociationBinding} from '../src/reviewed-accepted-page-associations.mjs';
const H=x=>createHash('sha256').update(x).digest('hex'),bits=Buffer.from(positive.eligibleBits,'base64'),eligible=i=>!!(bits[i>>3]&(1<<(i%8)));
test('all current historical-excluded source scopes and seeds are absent from active association query, independent of private raw history availability',()=>{
 let checked=0;const excluded=[],negatives=[];
 for(const [i,p] of pack.pairs.entries()){if(eligible(i))continue;excluded.push(i);
  for(const o of p.origins){const d=docs.find(x=>x.rawSHA===o.edition),native=d?.nativeSkeleton?.[o.page-1]?.units?.map(u=>u.orig)??[],body=d?.body?.[o.page-1]?.lines??[],image=d?.images?.[o.page-1]?.lines??[];let hits=o.kind==='image'?image:o.kind==='body'?[...native,...body]:[];
   if(o.kind==='body-group')for(let a=0;a<native.length;a++)for(let b=a+1;b<native.length;b++)hits.push(native.slice(a,b+1).join(' '));
   const source=hits.find(s=>typeof s==='string'&&H(s)===p.sourceSHA);if(!source)continue;checked++;
   const current=readAcceptedPageAssociation({...o,source}),positive=readPositiveApprovedSense(source,o);
   if(current?.targetSHA===p.targetSHA||positive?.targetSHA===p.targetSHA)negatives.push({pairOrdinal:i,page:o.page});
   assert.ok(!acceptedReviewedContextualSeedsForPage(o.edition,o.page).some(s=>s.unitSha===p.sourceSHA&&s.targetSha===p.targetSHA));
  }
 }
 // Prior exact historical-excluded roster, not a fixed quality/count gate.
 // R16 restores six independently scoped, current positive image owners.
 const priorExcluded=[16,44,45,62,117,211,235,251,339,352,420,421,426,428,434,435,437,446,454,459,536,566,583,593,600,1080,1081,1082,1283,1307,1309,1316,1320,1451,1582,1590,2181,2331,2700,2753,2765,2771,2800,2812,3117,3300,3619,3747];
 const restored=[
 [2700,2,'7aee23d5ed758f5669f4cb81d0936eaa2f9cfa4f060b8b5340dd2781e5f640ab'],
 [2753,5,'4012d3a84056256a2b44ad50154fec1bf9e4b2a2e82b2c3f2b18681dbd4edaaa'],
 [2771,14,'d673aad20836c13edd5266ac7a981aeb5bcb805759f30b312bca243a8a354687'],
 [2800,13,'e3b35ffa06638de4220471efc529895e0f3563a9b490b736ae638b368ba54393'],
 [3300,3,'428cb8f76afa2c2aa95a7544f5732c34cacda5de38d4f98ba969339e694a4333'],
 [3747,7,'7bf7e27edfe4733486c6ae4ea8d9b9abdf83aca1a4f485abbd37c79f7526ac68']
 ];
 const reinstated=new Set([...restored.map(r=>r[0]),top.pairOrdinal]);assert.deepEqual(excluded,priorExcluded.filter(i=>!reinstated.has(i)));
 let restoredAvailable=0;
 for(const [i,page,evidenceSHA] of restored){
  assert.ok(eligible(i));const p=pack.pairs[i];assert.equal(p.origins.length,1);const [o]=p.origins;
  assert.equal(o.page,page);assert.equal(o.kind,'image');assert.equal(o.evidenceSHA,evidenceSHA);
  assert.ok(hasCurrentApprovedAssociationBinding({...o,sourceSHA:p.sourceSHA,targetSHA:p.targetSHA}));
  const d=docs.find(x=>x.rawSHA===o.edition),source=d?.images?.[page-1]?.lines?.find(s=>typeof s==='string'&&H(s)===p.sourceSHA);
  if(source){restoredAvailable++;assert.equal(readAcceptedPageAssociation({...o,source})?.targetSHA,p.targetSHA);assert.equal(readPositiveApprovedSense(source,o)?.targetSHA,p.targetSHA);}
 }
 // R17/R21 exact original native arrow Top reactivated, never broad term approval.
 const topPair=pack.pairs[top.pairOrdinal],scope={edition:top.edition,page:top.page,kind:top.role,source:'Top'};
 assert.equal(top.pairOrdinal,420);assert.ok(eligible(top.pairOrdinal));assert.deepEqual(topPair.origins,[{edition:top.edition,page:2,kind:'body',evidenceSHA:top.evidenceSHA}]);assert.equal(topPair.sourceSHA,top.sourceSHA);assert.equal(topPair.targetSHA,top.targetSHA);
 assert.ok(hasCurrentApprovedAssociationBinding({...scope,sourceSHA:top.sourceSHA,targetSHA:top.targetSHA}));
 assert.equal(readAcceptedPageAssociation(scope)?.targetSHA,top.targetSHA);assert.equal(readPositiveApprovedSense('Top',scope)?.scope,'exact-source-origin');
 assert.equal(readAcceptedPageAssociation({...scope,edition:'0'.repeat(64)}),null);assert.equal(readAcceptedPageAssociation({...scope,kind:'image'}),null);assert.equal(readAcceptedPageAssociation({...scope,page:3}),null);assert.equal(readPositiveApprovedSense('Top')?.status,'approved-scope-required');
 const topDoc=docs.find(d=>d.rawSHA===top.edition);assert.ok(topDoc?.nativeSkeleton[top.page-1].units.some(u=>H(u.orig)===top.sourceSHA)||topDoc?.body[top.page-1].lines.some(u=>H(u)===top.sourceSHA));restoredAvailable++;
 assert.equal(checked+restoredAvailable,165,'all available formerly excluded source scopes independently examined');assert.deepEqual(negatives,[]);
});

test('R9 reinstates only the exact seven Fo03 continued-heading source scopes with the current approved target',()=>{
 const p=pack.pairs[99];assert.ok(eligible(99));assert.equal(p.sourceSHA,H("PM PROCEDURE USING FOAMTEC'S PM KIT (CONT’D):"));assert.equal(p.targetSHA,H('使用豐美國際保養套件的保養程序（續）：'));
 assert.deepEqual(p.origins.map(o=>o.page).sort((a,b)=>a-b),[3,4,5,6,7,8,9]);
 for(const o of p.origins){const d=docs.find(x=>x.rawSHA===o.edition);assert.equal(d?.id,'foamtec-03');const source=d.body[o.page-1].lines.find(s=>H(s)===p.sourceSHA);const current=readPositiveApprovedSense(source,o);assert.equal(current?.scope,'exact-source-origin');assert.equal(current?.targetSHA,p.targetSHA);}
});

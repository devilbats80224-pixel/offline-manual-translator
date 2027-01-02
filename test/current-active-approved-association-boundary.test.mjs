import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import pack from '../src/reviewed-accepted-page-associations.json' with {type:'json'};
import positive from '../src/positive-approved-semantic-reference-index.json' with {type:'json'};
import docs from '../src/public-draft-result-pack.json' with {type:'json'};
import {readAcceptedPageAssociation,readPositiveApprovedSense,acceptedReviewedContextualSeedsForPage} from '../src/reviewed-accepted-page-associations.mjs';
const H=x=>createHash('sha256').update(x).digest('hex'),bits=Buffer.from(positive.eligibleBits,'base64'),eligible=i=>!!(bits[i>>3]&(1<<(i%8)));
test('all current historical-excluded source scopes and seeds are absent from active association query, independent of private raw history availability',()=>{
 let excluded=0,checked=0;const negatives=[];
 for(const [i,p] of pack.pairs.entries()){if(eligible(i))continue;excluded++;
  for(const o of p.origins){const d=docs.find(x=>x.rawSHA===o.edition),native=d?.nativeSkeleton?.[o.page-1]?.units?.map(u=>u.orig)??[],body=d?.body?.[o.page-1]?.lines??[],image=d?.images?.[o.page-1]?.lines??[];let hits=o.kind==='image'?image:o.kind==='body'?[...native,...body]:[];
   if(o.kind==='body-group')for(let a=0;a<native.length;a++)for(let b=a+1;b<native.length;b++)hits.push(native.slice(a,b+1).join(' '));
   const source=hits.find(s=>typeof s==='string'&&H(s)===p.sourceSHA);if(!source)continue;checked++;
   const current=readAcceptedPageAssociation({...o,source}),positive=readPositiveApprovedSense(source,o);
   if(current?.targetSHA===p.targetSHA||positive?.targetSHA===p.targetSHA)negatives.push({pairOrdinal:i,page:o.page});
   assert.ok(!acceptedReviewedContextualSeedsForPage(o.edition,o.page).some(s=>s.unitSha===p.sourceSHA&&s.targetSha===p.targetSHA));
  }
 }
 assert.equal(excluded,48);assert.equal(checked,165);assert.deepEqual(negatives,[]);
});

test('R9 reinstates only the exact seven Fo03 continued-heading source scopes with the current approved target',()=>{
 const p=pack.pairs[99];assert.ok(eligible(99));assert.equal(p.sourceSHA,H("PM PROCEDURE USING FOAMTEC'S PM KIT (CONT’D):"));assert.equal(p.targetSHA,H('使用豐美國際保養套件的保養程序（續）：'));
 assert.deepEqual(p.origins.map(o=>o.page).sort((a,b)=>a-b),[3,4,5,6,7,8,9]);
 for(const o of p.origins){const d=docs.find(x=>x.rawSHA===o.edition);assert.equal(d?.id,'foamtec-03');const source=d.body[o.page-1].lines.find(s=>H(s)===p.sourceSHA);const current=readPositiveApprovedSense(source,o);assert.equal(current?.scope,'exact-source-origin');assert.equal(current?.targetSHA,p.targetSHA);}
});

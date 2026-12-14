import test from 'node:test';
import assert from 'node:assert/strict';
import {verifiedPageDraft} from '../src/page-draft-revision.mjs';

test('a conflicting catalog update after page two precomputation cannot replace its source in either view',async()=>{
 const first={drafts:[{text:'第 1 頁',overlay:'第 1 頁'}],revision:['registered-term-v1']};
 const stale={drafts:[{text:'鑽石研磨頭',overlay:'鑽石研磨頭'}],revision:['registered-term-v1']};
 let revision=['new-exact-sku-conflict']; const recomputed=[];
 const final=await verifiedPageDraft(stale,()=>revision,async()=>{
  recomputed.push(2);
  return {drafts:[{text:'HT179080 Original',overlay:null,review:true}],revision};
 });
 assert.deepEqual(recomputed,[2]);
 assert.deepEqual(first.drafts,[{text:'第 1 頁',overlay:'第 1 頁'}]);
 assert.equal(final.drafts[0].text,'HT179080 Original');
 assert.equal(final.drafts[0].overlay,null);
 assert.equal(final.drafts[0].review,true);
});
test('unchanged pages are reused, and continued revision churn cannot commit an earlier draft',async()=>{
 const original={revision:['scope-a',null],drafts:[{text:'orig'}]};
 assert.equal(await verifiedPageDraft(original,()=>['scope-a',null],()=>{throw Error('unnecessary rerun');}),original);
 let t=1;
 assert.equal(await verifiedPageDraft(original,()=>[t],async()=>({revision:[t++],drafts:[]})),null);
});

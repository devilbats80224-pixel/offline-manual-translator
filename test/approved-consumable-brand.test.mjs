import assert from 'node:assert/strict';
import test from 'node:test';
import {parseGlossary,glossarySeed,renderText} from '../src/core.mjs';
const terms=parseGlossary(glossarySeed);
terms.set('scotchbrite','大學');

test('the verified Scotch-Brite identity is bound before any sentence inference',async()=>{
 const queries=[];
 const result=await renderText('The film is difficult to remove with ScotchBrite™.',terms,q=>{
   queries.push(q);
   const span=q.match(/QZXMNAB\d{4}CDXZQ/u)?.[0];
   return '用'+(span??'大學')+'很難去除這層膜。';
 });
 assert.deepEqual(queries,['The film is difficult to remove with QZXMNAB0000CDXZQ.']);
 assert.equal(result.text,'用Scotch-Brite™很難去除這層膜。');
 assert.notEqual(result.untranslated,true);
});
test('a verified consumable identity and trademark footer do not go to the model',async()=>{
 const model=()=>assert.fail('fixed brand must not be guessed');
 assert.equal((await renderText('Scotch-Brite®',terms,model)).text,'Scotch-Brite®');
 assert.equal((await renderText('*Scotch-Brite™ is a trademark of 3M',terms,model)).text,'* Scotch-Brite™ 是 3M 的商標。');
});
test('cached or fallback drafts must preserve each brand; unrelated uses of university remain valid',async()=>{
 const {acceptsApprovedBrandText}=await import('../src/approved-consumable-brands.mjs');
 assert.equal(acceptsApprovedBrandText('introduced by ScotchBrite™','由蘇格蘭佈雷特姆大學介紹。'),false);
 assert.equal(acceptsApprovedBrandText('with ScotchBrite™','使用 Scotch-Brite™'),true);
 assert.equal(acceptsApprovedBrandText('ScotchBrite™ and Scotch-Brite®','Scotch-Brite™'),false);
 assert.equal(acceptsApprovedBrandText('the University of Example','範例大學'),true);
});

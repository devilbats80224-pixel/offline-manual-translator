import test from 'node:test';
import assert from 'node:assert/strict';
import {renderText,parseGlossary,glossarySeed} from '../src/core.mjs';
const terms=parseGlossary(glossarySeed);
test('published metal-etch caption uses the verified meaning, not model guesses',async()=>{
 const result=await renderText('LAM METAL ETCHER (**THIS TECHNIQUE IS A SIMILAR METHOD USED FOR OTHER ETCH TOOLS)',terms,()=>{assert.fail('approved caption must not be sent to the model');});
 assert.equal(result.text,'LAM 金屬蝕刻機（其他蝕刻設備也有類似的清潔做法）。');
 assert.equal(result.review,false);
});
test('the common engine gives the model only a placeholder for approved equipment senses',async()=>{
 for(const [source,expected] of [
  ['Inspect the etch tool.','檢查蝕刻設備。'],
  ['Inspect the wet etching equipment.','檢查濕式蝕刻設備。'],
  ['Inspect the dry etch tools.','檢查乾式蝕刻設備。'],
  ['Inspect the plasma etcher.','檢查電漿蝕刻機。'],
 ]){
   const map=new Map(terms); map.set('etch tool','牽引工具');
   const calls=[];
   const result=await renderText(source,map,input=>{
    calls.push(input);
    return '檢查'+(input.match(/QZXMNAB\d{4}CDXZQ/u)?.[0]??'牽引工具')+'。';
   });
   assert.deepEqual(calls,['Inspect the QZXMNAB0000CDXZQ.']);
   assert.equal(result.text,expected);
   assert.notEqual(result.untranslated,true);
 }
});
test('a traction tool and an etching hand tool are outside the equipment rule',async()=>{
 for(const phrase of ['traction tool','etching hand tool','scraping tool']){
  const seen=[];
  await renderText('Inspect the '+phrase+'.',terms,input=>{ seen.push(input);return '檢查工具。';});
  assert.equal(seen[0],'Inspect the '+phrase+'.');
 }
});
test('a stale learned entry cannot override the approved sense, even on bare figure labels',async()=>{
 const {acceptsApprovedEtchText}=await import('../src/etch-equipment-terms.mjs');
 assert.equal(acceptsApprovedEtchText('Other etch tools','其他牽引工具'),false);
 assert.equal(acceptsApprovedEtchText('Other etch tools','其他蝕刻設備'),true);
 assert.equal(acceptsApprovedEtchText('Inspect the traction tool.','檢查牽引工具。'),true);
 const poisoned=new Map([['wet etching equipment','牽引工具']]);
 const result=await renderText('Wet etching equipment',poisoned,()=>{assert.fail('standalone approved label');});
 assert.equal(result.text,'濕式蝕刻設備');
});

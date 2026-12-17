import {test} from 'node:test';
import assert from 'node:assert/strict';
import {renderText} from '../src/core.mjs';
const source='The checked alignment path needs a complete independent inspection.';
test('unchanged English, unreadable output, and true anchor mismatches are separate held draft reasons',async()=>{
 for(const [draft,expected] of [[source,'draft-source-echo'],['   ','draft-empty'],['unrelated English only','draft-no-target-script']]){
  const got=await renderText(source,new Map(),async()=>draft);
  assert.equal(got.untranslated,true);
  assert.equal(got.issue,expected);
 }
 const held=await renderText('The clearance above the material is 440 μm.',new Map(),async()=>'材質上方的間隙是 440 毫米。');
 assert.equal(held.untranslated,true);
 assert.equal(held.issue,'protected-anchor-unmatched');
});

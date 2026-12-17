import {test} from 'node:test';
import assert from 'node:assert/strict';
import {renderText} from '../src/core.mjs';
const terms=new Map();
test('standalone figure reference keeps exact immutable figure IDs without trusting corrupted model anchors',async()=>{
 for(const [source,expected] of [['Fig 2','圖 2'],['FIG. 28b:','圖 28b:'],['(See Figures 04a–06c & 7)','（見圖 04a–06c、7）'],['Refer to Figs. 18, 19 and 21.','見圖 18、19、21。']]){
  const result=await renderText(source,terms,()=>assert.fail('reference needs no model draft'));
  assert.equal(result.text,expected);
  assert.equal(result.untranslated,false);
 }
});
test('caption prose, incomplete references, measurements and safety commands still reach existing cautious route',async()=>{
 for(const source of ['Fig 17: Do not remove the cover.','(See Fig 2','See Fig 7 or 8','Fig 2–','Do not open (See Fig 7)','Fig 2 mm']){
  let calls=0;
  const result=await renderText(source,terms,async()=>{calls++;return 'untranslated';});
  assert.ok(calls>0,source);
  assert.equal(result.untranslated,true,source);
 }
});

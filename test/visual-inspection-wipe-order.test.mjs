import {test} from 'node:test';
import assert from 'node:assert/strict';
import {renderText,verifySavedProcedure} from '../src/core.mjs';

const src='12. Visual Inspection: Use the Black PolyCHECK® Wiper for a "GO/NO-GO" test around the ESC. Follow up with a MiraSAT® after PolyCHECK® to ensure complete cleaning.';
const nativeDocumentLines=['Vacuum Chamber Component: Electrostatic Chuck (ESC)','Materials: Black PolyCHECK® Wipers and MiraSAT®'];
test('read visual inspection decision then wipe, preserving step, printed label and exact identities',async()=>{
 const r=await renderText(src,new Map(),()=>assert.fail('verified bounded operation uses no model'),{nativeDocumentLines});
 assert.equal(r.text,'12. 目視檢查：以黑色 PolyCHECK® 擦拭布在靜電吸盤（ESC）周圍做 GO/NO-GO（合格／不合格）判定。完成 PolyCHECK® 檢查後，再用 MiraSAT® 擦拭，確認清潔完整。');
 assert.equal(r.verifiedProcedure,true);
 assert.equal(await verifySavedProcedure(src,r.text,new Map(),{nativeDocumentLines}),true);
 assert.equal(await verifySavedProcedure(src,r.text.replace('檢查後','檢查前'),new Map(),{nativeDocumentLines}),false);
});
test('reversed order, quantities, new conditions, unresolved object and different consumable do not enter proof',async()=>{
 for(const [source,rows] of [[src.replace('after','before'),nativeDocumentLines],
  [src.replace('a MiraSAT','two MiraSAT'),nativeDocumentLines],
  [src.replace('around the ESC','around the ESC only after power off'),nativeDocumentLines],
  [src.replace('ESC.','load lock.'),nativeDocumentLines],
  [src.replace('with a MiraSAT','with MiraWIPE'),nativeDocumentLines],
  [src,['ESC controller','MiraSAT®','Black PolyCHECK® Wipers']]]){
   let calls=0;
   const tr=await renderText(source,new Map(),async()=>{calls++;return '不明';},{nativeDocumentLines:rows});
   assert.ok(calls>0,source);
   assert.notEqual(tr.verifiedProcedure,true,source);
 }
});

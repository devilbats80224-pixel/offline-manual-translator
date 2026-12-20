import test from 'node:test';
import assert from 'node:assert/strict';
import {renderText} from '../src/core.mjs';
import {acceptsApprovedBrandText,verifiedConsumableMaterialList} from '../src/approved-consumable-brands.mjs';
test('a complete materials list preserves the actual printed trademark spelling, symbol and order',async()=>{
 for(const brand of ['ScotchBrite®','Scotch-Brite™','SCOTCH BRITE']){
  const source=brand+', DI water, wipers and IPA';
  const r=await renderText(source,new Map(),()=>assert.fail('no model required for the verified list'));
  assert.equal(r.text,brand+' 清潔用品、去離子水、擦拭布、異丙醇（IPA）');
  assert.equal(verifiedConsumableMaterialList(source).compact,brand+'、去離子水、擦拭布、IPA');
  assert.equal(acceptsApprovedBrandText(source,r.text),true);
  assert.equal(acceptsApprovedBrandText(source,r.text.replace(brand,brand+'-unknown')),false);
 }
});
test('wrong liquids, reordered classes, meaningful extra copy or IDs do not borrow the compact lane',()=>{
 for(const edited of ['ScotchBrite®, water, wipers and IPA','ScotchBrite®, DI water, IPA and wipers',
  'Do not use ScotchBrite®, DI water, wipers and IPA','ScotchBrite®, DI water, wipers and IPA 5%'])
  assert.equal(verifiedConsumableMaterialList?.(edited),null);
});
test('the distinct Foamtec materials list keeps the manufacturer, four roles, exact trademark and order in both forms',async()=>{
 const source='Foamtec products, DI water, MiraWIPES® and IPA';
 const row=verifiedConsumableMaterialList(source);
 assert.deepEqual(row,{
  full:'Foamtec 產品、去離子水、MiraWIPES® 高纖無塵布、異丙醇（IPA）',
  compact:'Foamtec 產品、去離子水、MiraWIPES® 高纖無塵布、IPA',
 });
 const draft=await renderText(source,new Map(),()=>assert.fail('the printed materials list does not need a model'));
 assert.equal(draft.text,row.full);
 for(const edit of [source.replace('DI water','water'),source.replace('MiraWIPES®','MiraSWABS®'),
  source.replace('MiraWIPES® and IPA','IPA and MiraWIPES®'),source+' 5%','Do not use '+source])
  assert.equal(verifiedConsumableMaterialList(edit),null);
});

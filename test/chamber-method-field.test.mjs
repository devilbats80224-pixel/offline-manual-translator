import test from 'node:test';
import assert from 'node:assert/strict';
import {renderText,verifySavedProcedure} from '../src/core.mjs';

const left='Wipers, Scotch-Brite™, and IPA';
const right='MiraWIPE®, UPW, and Foamtec products';
const title='Vacuum Chamber preventive maintenance';
const scope=[title,'Old Procedure:',left,'New Procedure:',right,'Inspection:'];
const expectedLeft='擦拭布、Scotch-Brite™ 清潔用品、異丙醇（IPA）';
const expectedRight='MiraWIPE® 高纖無塵布、超純水（UPW）、Foamtec 產品';
const translate=(source,lines)=>renderText(source,new Map(),async()=>source,{nativePageLines:lines,maintenanceContext:true});
test('paired native maintenance method fields translate all named materials in printed order',async()=>{
 for(const [source,target] of [[left,expectedLeft],[right,expectedRight]]){
  const resolved=await translate(source,scope);
  assert.equal(resolved.text,target,source);
  assert.equal(resolved.review,false);
  assert.equal(resolved.untranslated,undefined);
  assert.equal(await verifySavedProcedure(source,target,new Map(),{nativePageLines:scope}),false);
 }
});

test('material methods do not drop unrecognized grit, qualifiers or negatives and do not become instructions',async()=>{
 for(const row of [
  left.replace('Wipers','Wipers HT1111'),
  left.replace('Wipers','Freshly soaked wipers'),
  left.replace('and IPA','without IPA'),
  left.replace('and IPA','and IPA (Fig. 2)'),
  right.replace('and Foamtec products','or Foamtec products'),
  'Wipers, wipers, and IPA',
 ]){
  const r=await translate(row,[title,'Old Procedure:',row,'New Procedure:',left]);
  assert.notEqual(r.text,expectedLeft,row);
  assert.notEqual(r.text,expectedRight,row);
 }
});

test('only the uniquely paired native field can use the method draft; it is never global evidence',async()=>{
 const {resolveChamberMethodDraft}=await import('../src/chamber-context.mjs');
 const {rememberCorrection,findScopedCorrection,fileCorrectionScope}=await import('../src/translation-memory.mjs');
 const id=fileCorrectionScope('fab','b'.repeat(64));
 const correction=expectedLeft.replace('、','，');
 const lookup=(t,query=id)=>findScopedCorrection(rememberCorrection([],{scope:id,source:left,translation:t}),query,left);
 const draft=(lines,t)=>resolveChamberMethodDraft(left,lines,t);
 assert.equal(draft(scope,lookup(correction)).draft.text,correction);
 assert.equal(draft(scope,lookup(correction,fileCorrectionScope('fab','a'.repeat(64)))).draft.text,expectedLeft);
 assert.equal(draft(scope,lookup('Scotch-Brite™ 清潔用品、異丙醇（IPA）')).draft.text,expectedLeft);
 assert.equal(draft(scope,lookup('擦拭布、Scotch-Brite™ 清潔用品、去離子水')).draft.text,expectedLeft);
 for(const p of [
  [title,'Supplies:',left,'New Procedure:',right],
  ['Furniture maintenance','Old Procedure:',left,'New Procedure:',right],
  [title,'Old Procedure:',left,'New Procedure:',left],
  [title,'Old Procedure:',left,'New Procedure:',right,'Other:',left],
  [title,'Old Procedure:',left,'Continuation:', 'New Procedure:',right],
  [title,'Old Procedure:',left,'New Procedure:',right+' after rinsing'],
 ])assert.equal(draft(p,correction),null,p.join(' / '));
 for(const p of [scope,[title,'Supplies:',left]])
  assert.equal(await verifySavedProcedure(left,expectedLeft,new Map(),{nativePageLines:p}),false);
});

test('narrow comparison rows omit only repeated wording, not materials, trademarks or liquid identities',async()=>{
 const module=await import('../src/chamber-context.mjs');
 const narrow=module.compactChamberMethodField??(()=>null);
 const title='Vacuum Chamber PM';
 const a='Wipers, Scotch-Brite™, and DI Water', b='MiraWIPE®, Foamtec products, and IPA';
 const lines=[title,'Old Procedure:',a,'New Procedure:',b];
 const dualA='擦拭布、Scotch-Brite™ 清潔用品、去離子水（DI Water）';
 const dualB='MiraWIPE® 高纖無塵布、Foamtec 產品、異丙醇（IPA）';
 assert.equal(narrow(a,dualA,lines),'擦拭布、Scotch-Brite™、去離子水（DI）');
 assert.equal(narrow(b,dualB,lines),null,'do not shorten a field without duplicate wording');
 assert.equal(narrow(a,dualA.replace('去離子水','普通水'),lines),null);
 assert.equal(narrow(a,dualA,['Other:',a]),null);
 assert.equal(narrow(a,dualA.replace('、','，'),lines),null,'an explicit manual punctuation choice is not automatically replaced');
});

test('paired native method fields and source-only material vocabulary share the exact printed forms',async()=>{
 const {resolveChamberMethodDraft}=await import('../src/chamber-context.mjs');
 const {verifiedConsumableMaterialList}=await import('../src/approved-consumable-brands.mjs');
 const {materialListSource,materialListReading,siblingMaterialSource,siblingMaterialReading}=
  await import('./controlled-material-list-fixture.mjs');
 const exact=[title,'Old Procedure:',materialListSource,'New Procedure:',siblingMaterialSource];
 for(const [row,expected] of [[materialListSource,materialListReading],[siblingMaterialSource,siblingMaterialReading]]){
  assert.equal(resolveChamberMethodDraft(row,exact)?.draft.text,expected);
  assert.equal(await translate(row,exact).then(v=>v.text),expected);
  assert.ok(verifiedConsumableMaterialList(row)?.compact.endsWith('、IPA'));
  assert.equal(resolveChamberMethodDraft(row,exact.slice(1)),null);
  assert.equal(resolveChamberMethodDraft(row,[...exact,row]),null);
  assert.equal(resolveChamberMethodDraft(row,[...exact.slice(0,3),'Continuation:',...exact.slice(3)]),null);
 }
 assert.equal(resolveChamberMethodDraft(materialListSource,[
  ...exact.slice(0,4),siblingMaterialSource+' after rinsing',
 ]),null,'a recognized list does not authorize an invalid paired field');
 // A different legitimate printed order still uses the preexisting method
 // vocabulary and semantics, not the compact role for either exact list.
 const reordered='Wipers, ScotchBrite®, DI water and IPA';
 const resolved=resolveChamberMethodDraft(reordered,[title,'Old Method:',reordered,'New Method:',siblingMaterialSource]);
 assert.equal(resolved?.draft.text,'擦拭布、Scotch-Brite® 清潔用品、去離子水（DI Water）、異丙醇（IPA）');
});

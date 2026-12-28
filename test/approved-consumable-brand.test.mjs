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

test('explicit MiraWIPE attached material roles bind each printed occurrence without guessing bare marks or unknown models',async()=>{
 const {miraWipeMaterialRoleConflict,acceptsApprovedBrandText}=await import('../src/approved-consumable-brands.mjs');
 const {unrelatedDomainSenseIssues}=await import('../src/domain-source-sense.mjs');
 const {admitsDomainSentence}=await import('../src/domain-candidate-admission.mjs');
 const source='Wipe the chamber wall with a MiraWIPE cloth.';
 const valid=['使用 MiraWIPE 高纖無塵布擦拭腔室壁。','使用高纖無塵布（MiraWIPE）擦拭腔室壁。','以 MiraWIPE 超細纖維無塵擦拭布擦拭腔室壁。'];
 const invalid=['用 MiraWIPE 海綿擦拭腔室壁。','使用 MiraWIPE 擦拭腔室壁。','使用 MiraWIPE 高纖無塵布海綿擦拭腔室壁。','使用高纖無塵布擦拭腔室壁，MiraWIPE。','使用 MiraWIPE 高纖無塵布和 MiraWIPE 擦拭腔室壁。'];
 for(const t of valid){assert.equal(miraWipeMaterialRoleConflict(source,t),false);assert.equal(acceptsApprovedBrandText(source,t),true);assert.equal(admitsDomainSentence(source,t),true);}
 for(const t of invalid){assert.equal(miraWipeMaterialRoleConflict(source,t),true);assert.equal(acceptsApprovedBrandText(source,t),false);assert.ok(unrelatedDomainSenseIssues(source,t).includes('mirawipe-material-role'));assert.equal(admitsDomainSentence(source,t),false);}
 const both='Use MiraWIPE® wipers and Linear MiraWIPE® sponge.';
 const correct='使用 MiraWIPE® 高纖無塵布及 Linear MiraWIPE® 條形清潔海綿。';
 assert.equal(miraWipeMaterialRoleConflict(both,correct),false);
 for(const t of [correct.replace('高纖無塵布','條形清潔海綿').replace('條形清潔海綿。','高纖無塵布。'),correct.replace('Linear ',''),correct.replace('MiraWIPE® 高纖無塵布','MiraWIPE®'),correct.replace('MiraWIPE® 高纖無塵布','MiraWIPE 高纖無塵布')])assert.equal(miraWipeMaterialRoleConflict(both,t),true);
 assert.equal(miraWipeMaterialRoleConflict('Do not use a MiraWIPE cloth.','請勿使用 MiraWIPE 高纖無塵布。'),false);
 assert.equal(miraWipeMaterialRoleConflict('Do not use a MiraWIPE cloth.','使用 MiraWIPE 高纖無塵布。'),true);
 assert.equal(miraWipeMaterialRoleConflict('Use a MiraWIPE cloth.','請勿使用 MiraWIPE 高纖無塵布。'),true);
 assert.equal(miraWipeMaterialRoleConflict('Use MiraWIPE-X cloth.','使用 MiraWIPE-X 高纖無塵布。'),true);
 assert.equal(miraWipeMaterialRoleConflict('Use MiraWIPE sponge.','使用 MiraWIPE 高纖無塵布。'),true);
 assert.equal(miraWipeMaterialRoleConflict('MiraWIPE® is a trademark.','MiraWIPE® 是商標。'),false);
 assert.equal(miraWipeMaterialRoleConflict('The cloth is separate from MiraWIPE®.', '擦拭布與 MiraWIPE® 分開。'),false);
});

test('complete material action grammar rejects incompatible polarity, role negation and invented extra actions',async()=>{
 const {miraWipeMaterialRoleConflict,acceptsApprovedBrandText}=await import('../src/approved-consumable-brands.mjs');
 const {unrelatedDomainSenseIssues}=await import('../src/domain-source-sense.mjs');
 const {admitsDomainSentence}=await import('../src/domain-candidate-admission.mjs');
 const invalid=[
  ['Use MiraWIPE® cloth','使用非高纖無塵布（MiraWIPE®）。'],
  ['Use MiraWIPE® cloth','MiraWIPE® 高纖無塵布不適用。'],
  ['Use MiraWIPE® cloth','停止使用 MiraWIPE® 高纖無塵布。'],
  ['Use MiraWIPE® cloth','使用 MiraWIPE® 高纖無塵布，再用海綿擦拭。'],
  ['Use MiraWIPE_300 cloth','使用 MiraWIPE_300 高纖無塵布。'],
  ['Use MiraWIPE/300 cloth','使用 MiraWIPE/300 高纖無塵布。'],
  ['Do not remove MiraWIPE® cloth','移除 MiraWIPE® 高纖無塵布；不必清潔。'],
  ['Do not discard MiraWIPE® cloth','丟棄 MiraWIPE® 高纖無塵布。'],
  ['Wipe the chamber wall with a MiraWIPE® cloth.','以非高纖無塵布（MiraWIPE®）擦拭腔室壁。']
 ];
 for(const [s,t] of invalid){assert.equal(miraWipeMaterialRoleConflict(s,t),true);assert.equal(acceptsApprovedBrandText(s,t),false);assert.ok(unrelatedDomainSenseIssues(s,t).includes('mirawipe-material-role'));assert.equal(admitsDomainSentence(s,t),false);}
 for(const [s,t] of [
  ['Use MiraWIPE® cloth','使用高纖無塵布（MiraWIPE®）。'],
  ['Remove MiraWIPE® cloth','取下 MiraWIPE® 高纖無塵布。'],
  ['Do not remove MiraWIPE® cloth','請勿移除 MiraWIPE® 高纖無塵布。'],
  ['Use Linear MiraWIPE® sponge','使用條形清潔海綿（Linear MiraWIPE®）。'],
  ['The cloth is separate from MiraWIPE®.', '擦拭布與 MiraWIPE® 分開。']
 ]){assert.equal(miraWipeMaterialRoleConflict(s,t),false);assert.equal(acceptsApprovedBrandText(s,t),true);}
});

test('generic attached material role holds immediate negative applicability without banning a separate negative clause',async()=>{
 const {miraWipeMaterialRoleConflict,acceptsApprovedBrandText}=await import('../src/approved-consumable-brands.mjs');
 const {unrelatedDomainSenseIssues}=await import('../src/domain-source-sense.mjs');
 const {admitsDomainSentence}=await import('../src/domain-candidate-admission.mjs');
 const source='Wipe the chamber wall with a MiraWIPE cloth.';
 for(const t of ['MiraWIPE 高纖無塵布不適用於擦拭腔室壁。','高纖無塵布（MiraWIPE）不應使用於腔室壁。','MiraWIPE 高纖無塵布不得使用於腔室壁。']){
  assert.equal(miraWipeMaterialRoleConflict(source,t),true);assert.equal(acceptsApprovedBrandText(source,t),false);
  assert.ok(unrelatedDomainSenseIssues(source,t).includes('mirawipe-material-role'));assert.equal(admitsDomainSentence(source,t),false);
 }
 const separate='Wipe the chamber wall with a MiraWIPE cloth. Do not wipe the viewport.';
 const reading='以 MiraWIPE 高纖無塵布擦拭腔室壁；請勿擦拭觀察窗。';
 assert.equal(miraWipeMaterialRoleConflict(separate,reading),false);assert.equal(acceptsApprovedBrandText(separate,reading),true);
});

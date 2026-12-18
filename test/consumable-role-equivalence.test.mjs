import {test} from 'node:test';
import assert from 'node:assert/strict';
import {deriveConsumableTerms,catalogConflict} from '../src/document-consumables.mjs';
import {applyCatalogFacts} from '../src/public-catalog.mjs';
import {resolveScopedLexicalTerms,scopedLexicalConflict} from '../src/scoped-lexical-resolution.mjs';
const cases=[
 ['XS101','CushionPAD®','CushionPAD® 緩衝墊'],
 ['XS102','360 Grit Diamond ScrubPAD®','360 號鑽石研磨墊'],
 ['XS103','360 Grit Diamond ScrubBELT®','360 號鑽石研磨帶'],
 ['XS104','ScrubWRIGHT™ Pen','ScrubWRIGHT® 研磨筆身'],
 ['XS105','UltraSOLV® Sponge','UltraSOLV® 海綿墊'],
 ['XS106','UltraSOLV® Swabs','UltraSOLV® 清潔拭子'],
 ['XS107','MiraSWABS®','MiraSWABS® 清潔拭子'],
 ['XS108','MiraWIPES®','MiraWIPES® 無塵擦拭布'],
 ['XS109','UltraSOLV® Wipers','UltraSOLV® 擦拭布'],
];
const row=([sku,p])=>'• (2) '+sku+' '+p;
const catalogueFor=(lines)=>{const s=[{units:['Foamtec International',...lines].map(text=>({text}))}];return applyCatalogFacts(deriveConsumableTerms(s),s,[]);};
const resolve=(catalogue,reviewed)=>resolveScopedLexicalTerms({defaults:new Map(),current:new Map(),catalogue,reviewed:new Map(reviewed)});
test('same source-derived identity is not a Chinese formatting conflict',()=>{
 const catalogue=catalogueFor(cases.map(row)),r=resolve(catalogue,cases.map(([key,,zh])=>[key.toLowerCase(),zh]));
 for(const x of cases){
  assert.ok(catalogue.has(x[0].toLowerCase()),x[0]);
  assert.equal(scopedLexicalConflict(row(x),r),null);
  assert.equal(r.terms.get(x[0].toLowerCase()),catalogue.get(x[0].toLowerCase()));
 }
});
test('real product, grit, literal spec conflicts, untrusted plain map and invalid stale evidence stay held',()=>{
 const catalogue=catalogueFor(cases.map(row));
 for(const [key,wrong] of [['xs105','UltraSOLV® 清潔拭子'],['xs102','400 號鑽石研磨墊'],['xs102','360 號鑽石研磨帶'],['xs108','MiraWIPES® 無塵擦拭布（10 片）']])
  assert.ok(resolve(catalogue,[[key,wrong]]).conflicts.has(key));
 assert.ok(resolve(new Map(catalogue),[['xs105','UltraSOLV® 海綿墊']]).conflicts.has('xs105'));
 catalogue.set('xs105','外來字樣');
 assert.ok(resolve(catalogue,[['xs105','UltraSOLV® 海綿墊']]).conflicts.has('xs105'));
 const trueConflict=catalogueFor(['XS101 MiraWIPE®','XS101 UltraSOLV® Sponge']);
 assert.equal(catalogConflict('XS101 MiraWIPE®',trueConflict),'XS101');
});
import {readSupplyLabel,compactPdfHeading} from '../src/supply-labels.mjs';
test('one verified canonical writing in reading and visual path, source mark and dimension operator literal',()=>{
 const lines=['• (1) XS105 UltraSOLV® Sponge','• (2) XS101 CushionPAD 24” X 24”'];
 const catalogue=catalogueFor(lines);
 const r=resolve(catalogue,[['xs105','UltraSOLV® 海綿墊'],['xs101','CushionPAD® 緩衝墊']]);
 for(const [i,text] of ['• (1) XS105 UltraSOLV® 無塵清潔海綿','• (2) XS101 CushionPAD 泡棉防護墊 24” X 24”'].entries()){
  assert.equal(readSupplyLabel(lines[i],r.terms),text);
  assert.equal(compactPdfHeading(lines[i],text),null);
 }
});

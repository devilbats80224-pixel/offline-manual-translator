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


test('printed suffix grade and colon material lists corroborate exact PAD/BELT roles without assigning a conflicting product',()=>{
 const skuPad='HT4580D-10-1',skuBelt='HT4580DW-1';
 const catalog=catalogueFor([
  skuPad+' Diamond ScrubPAD® 800 Grit',
  skuBelt+': Diamond ScrubBELT® 800 Grit',
  '1. Wrap '+skuBelt+' Diamond ScrubBELT® around FTPEN.',
 ]);
 const r=resolve(catalog,[[skuPad.toLowerCase(),'800 號鑽石研磨墊'],[skuBelt.toLowerCase(),'800 號鑽石研磨帶']]);
 assert.equal(r.conflicts.size,0);assert.equal(catalog.identityBySku.get(skuPad.toLowerCase())?.grit,'800');
 assert.equal(catalog.identityBySku.get(skuBelt.toLowerCase())?.grit,'800');
 // The SOP without a publisher footer still explicitly prints its own
 // material list and exact role, not a borrowed manufacturer's procedure.
 const nonPublisher=deriveConsumableTerms([{units:[{text:skuBelt+': Diamond ScrubBELT® 800 Grit'},{text:'1. Wrap '+skuBelt+' Diamond ScrubBELT® around FTPEN.'}]}]);
 assert.equal(resolve(nonPublisher,[[skuBelt.toLowerCase(),'800 號鑽石研磨帶']]).conflicts.size,0);
 for(const rows of [[skuPad+' 360 Grit Diamond ScrubPAD®'],[skuPad+' 800 Grit Diamond ScrubBELT®'],[skuPad+' 800 Grit Diamond ScrubPAD® 360 Grit']]){
  const wrong=catalogueFor(rows);assert.equal(catalogConflict(skuPad,wrong),skuPad);
 }
 assert.ok(resolve(catalog,[[skuBelt.toLowerCase(),'360 號鑽石研磨帶']]).conflicts.has(skuBelt.toLowerCase()));
});

test('ambiguous trailing grade cannot belong to two products or conflict with another grade',()=>{
 for(const src of ['HT9999 Diamond ScrubPAD 800 Grit Diamond ScrubBELT','HT9999 Diamond ScrubPAD 360 Grit 800 Grit']){
  const c=catalogueFor([src]);assert.equal(catalogConflict(src,c),'HT9999');assert.ok(!c.has('ht9999'));
 }
 const c=catalogueFor(['HT9999 Diamond ScrubPAD® 800 Grit HT8888 Diamond ScrubBELT® 360 Grit']);
 assert.equal(c.identityBySku.get('ht9999').grit,'800');assert.equal(c.identityBySku.get('ht8888').grit,'360');
});

test('current Grit display and exact historic grade remain equivalent verified roles, wrong family or grade refuses',()=>{
 const catalogue=catalogueFor(cases.map(row));
 const canonical=resolve(catalogue,[['xs102','360 Grit 鑽石研磨墊'],['xs103','360 Grit 鑽石研磨帶']]);
 assert.equal(canonical.conflicts.has('xs102'),false);assert.equal(canonical.conflicts.has('xs103'),false);
 assert.equal(resolve(catalogue,[['xs102','360 Grit 鑽石研磨帶']]).conflicts.has('xs102'),true);
 assert.equal(resolve(catalogue,[['xs103','400 Grit 鑽石研磨帶']]).conflicts.has('xs103'),true);
});

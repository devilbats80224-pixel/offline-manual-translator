import {test} from 'node:test';
import assert from 'node:assert/strict';
import {parseGlossary,renderText} from '../src/core.mjs';
import {defaultTerms} from '../src/glossary.mjs';
import {exactVerifiedEquipmentLabel,verifiedLexicalLabels} from '../src/verified-equipment-lexical-labels.mjs';
test('exact approved terms from different families resolve locally in both profiles',async()=>{
 for(const profile of ['fab','litho']){
  const terms=parseGlossary(defaultTerms(profile));
  for(const [term,zh] of [['MiraWIPE®','高纖無塵布'],['photo resist','光阻'],['cleaning cotton swab','棉花棒'],
   ['electrostatic chuck','靜電吸盤'],['wafer stage','晶圓載台'],['slit valve','狹縫閥']]){
   const result=await renderText(term,terms,()=>assert.fail(term+' used a model'));
   assert.equal(result.text,zh+'（'+term+'）');
  }
  const cassette=await renderText('wafer cassette',terms,()=>assert.fail('cassette looked up'));
  assert.match(cassette.text,/^晶圓(?:匣|盒)（wafer cassette）$/u);
 }
 assert.ok(new Set(verifiedLexicalLabels.map(x=>x[2])).size>=6);
});
test('bare ambiguous terms need applicable local evidence; actions/settings cannot use label shortcut',()=>{
 const noTerms=new Map();
 assert.equal(exactVerifiedEquipmentLabel('Chambers',noTerms,['vacuum chamber inlet']), '腔室（Chambers）');
 assert.equal(exactVerifiedEquipmentLabel('Cassette',noTerms,['The wafer cassette is next to the transfer arm.','Cassette']), '晶圓匣（Cassette）');
 for(const s of ['Chamber','Cassette','Target','photoresist 5 nm','Wipe with a cleaning cotton swab','Clean the chamber','medical cotton swab']){
  assert.equal(exactVerifiedEquipmentLabel(s,noTerms,['The tape cassette plays audio.']),null);
 }
});
import {compactVerifiedEquipmentLabel} from '../src/verified-equipment-lexical-labels.mjs';
test('compact PDF only removes redundant English where the exact closed technical label already proved',()=>{
 assert.equal(compactVerifiedEquipmentLabel('Photoresist','光阻（Photoresist）'),'光阻');
 assert.equal(compactVerifiedEquipmentLabel('Photoresist 30 nm','光阻（Photoresist）'),null);
 assert.equal(compactVerifiedEquipmentLabel('MiraWIPE®','高纖無塵布（MiraWIPE®）'),null);
 assert.equal(compactVerifiedEquipmentLabel('Photoresist','化學品（Photoresist）'),null);
});

test('profiler control has a positive native-panel scope, not a general Level translation',async()=>{
 const {renderText}=await import('../src/core.mjs');
 const noModel=async()=>{throw Error('unnecessary model call');};
 const panel=['Figure 2, Recipe Editor','Scan Data','Level Button','Line Cursors','XY Button','Figure 8, Analysis Window'];
 assert.equal(exactVerifiedEquipmentLabel('Level Button',new Map(),panel),'調平按鈕（Level Button）');
 assert.equal((await renderText('Level Button',new Map(),noModel,{nativePageLines:panel})).text,'調平按鈕（Level Button）');
 for(const [label,scope] of [
  ['TOP LEVEL MENU',panel],['Liquid Level Button',panel],['Click the Level button again',panel],
  ['Level Button',['Liquid Level','Level Button','Figure 7, Analysis Window']],
  ['Level Button',panel.filter(s=>s!=='Line Cursors')],['Level Button',panel.filter(s=>s!=='Scan Data')],
  ['Level Button',['Level Button',...panel]],['Level Button',[...panel.slice(0,-1),'Figure 7, Liquid Level','Figure 8, Analysis Window']],
 ])assert.equal(exactVerifiedEquipmentLabel(label,new Map(),scope),null);
});

test('only the verified non-operational control can use original-box compact display',async()=>{
 const {compactVerifiedEquipmentLabel:c}=await import('../src/verified-equipment-lexical-labels.mjs');
 const panel=['Line Cursors','Level Button','Scan Data','XY Button','Figure 8, Analysis Window'];
 assert.equal(c('Level Button','調平按鈕（Level Button）',panel),'調平按鈕');
 assert.equal(c('Level Button','調平按鈕（Level Button）',[]),null);
 assert.equal(c('Click the Level Button','點選 Level Button（調平按鈕）。',panel),null);
 assert.equal(c('Level Button 2','調平按鈕（Level Button 2）',panel),null);
 assert.equal(c('XY Button','XY 按鈕（XY Button）',panel),null);
 assert.equal(c('Level Button','調平按鈕（Level Button）後開始',panel),null);
});

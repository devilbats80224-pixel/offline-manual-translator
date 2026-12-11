import assert from 'node:assert/strict';
import test from 'node:test';
import {parseGlossary,tokens} from '../src/core.mjs';
import {defaultTerms} from '../src/glossary.mjs';

test('both factory profiles cover cross-process terms without giving bare ambiguous commands a fixed answer',()=>{
 const contexts=[
  ['crystal growth','晶體成長'],['wafer backgrinding','晶背研磨'],['rapid thermal annealing','快速熱退火'],
  ['ion implantation','離子植入'],['molecular beam epitaxy','分子束磊晶'],['anisotropic plasma etching','非等向電漿蝕刻'],
  ['post-CMP cleaning','CMP 後清洗'],['chemical mechanical planarization','化學機械平坦化'],
  ['hybrid bonding','混合鍵合'],['through-silicon via','矽穿孔'],['redistribution layer','線路重佈層'],
  ['wafer probing','晶圓針測'],['burn-in test','老化測試'],['failure analysis','失效分析']
 ];
 for(const profile of ['fab','litho']){
  const m=parseGlossary(defaultTerms(profile));
  for(const [english,chinese] of contexts){
   assert.equal(m.get(english.toLowerCase()),chinese);
   assert.ok(tokens('Term: '+english+'.',m).some(x=>x.old===english&&x.value===chinese+'（'+english+'）'));
  }
  assert.equal(m.has('sort'),false);
  assert.equal(m.has('beam'),false);
 }
});
test('public material and equipment catalogs describe specific products without overriding generic terms', async()=>{
 const {defaultTerms}=await import('../src/glossary.mjs');
 const {parseGlossary,renderText}=await import('../src/core.mjs');
 const samples=[
  ['Planarcore PVA brush','CMP 後清洗用聚乙烯醇刷'],
  ['Spectra FOUP','前開式晶圓傳送盒'],
  ['IPA SE','電子級高純度異丙醇'],
  ['IC1000 CMP pad','化學機械平坦化用研磨墊'],
  ['iXH dry pump','乾式真空幫浦'],
  ['Baratron Capacitance Manometer','電容式壓力計'],
  ['SU-3400','單片式晶圓清洗設備'],
  ['F-REX CMP system','晶圓化學機械平坦化設備'],
  ['NSR-S636E','氟化氬浸潤式掃描曝光機'],
  ['FPA-1200NZ2C','奈米壓印微影設備'],
  ['CG7300','關鍵尺寸掃描電子顯微鏡'],
  ['DGP8761','晶圓研磨與拋光設備'],
  ['Nova Metrion','線上二次離子質譜量測設備'],
 ];
 for (const kind of ['fab','litho']) {
  const g=parseGlossary(defaultTerms(kind));
  for (const [name,zh] of samples){
   assert.equal(g.get(name.toLowerCase()),zh,name);
   assert.equal((await renderText(name,g,()=>{throw Error('owner-verified catalog label must not be guessed');})).text,zh+'（'+name+'）');
  }
  for(const w of ['spectra','ascent','pulsar','compass','edge','vision','navigator','sumco'])assert.equal(g.has(w),false,w);
 }
});

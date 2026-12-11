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

import test from 'node:test';
import assert from 'node:assert/strict';
import {parseGlossary,renderText} from '../src/core.mjs';
import {defaultTerms} from '../src/glossary.mjs';
import {readProcedureZh} from '../src/procedure-zh.mjs';

const fab=parseGlossary(defaultTerms('fab'));
test('known material roles are fast paths without confusing which part carries residue',async()=>{
 const r=await renderText('Pull the ScrubPAD across the UltraSOLV Sponge in one direction to remove residue from the pad.',fab,()=>assert.fail('known clause went to the model'));
 assert.equal(r.text,'把研磨墊（ScrubPAD）沿同一方向拉過 UltraSOLV 海綿墊，去掉研磨墊上沾到的殘留物。');
 assert.equal(r.verifiedProcedure,true);
 assert.equal(readProcedureZh('Pull the ScrubPAD across the UltraSOLV Sponge in one direction to remove residue from the sponge.'),null);
 assert.equal(readProcedureZh('Pull the ScrubPAD across the cotton cloth in one direction to remove residue from the pad.'),null);
});
test('a vacuumed chamber is vacuum-cleaned when followup explicitly removes loose particles',()=>{
 assert.equal(readProcedureZh('After vacuuming the chamber, wipe it with a lightly dampened UltraSOLV Sponge to remove loose particles.'),
  '先把腔室吸塵，再用微濕的 UltraSOLV 海綿墊擦拭，清掉鬆脫的微粒。');
 assert.equal(readProcedureZh('After evacuating the chamber, wipe it with a lightly dampened UltraSOLV Sponge to remove loose particles.'),null);
 assert.equal(readProcedureZh('After vacuuming the chamber, wipe the window with a lightly dampened UltraSOLV Sponge to remove loose particles.'),null);
});
test('profilometer leveling and step-height measurement use different landmarks',()=>{
 assert.equal(readProcedureZh('Use Level to level the scan plot using two areas of equal height.'),
  '用 Level（整平），以兩塊等高區域為基準把掃描曲線調平。');
 assert.equal(readProcedureZh('Place the two Meas markers at the top and bottom of the step to measure step height.'),
  '把兩個 Meas（量測）標記分別對準台階頂部和底部，量出階差高度。');
 assert.equal(readProcedureZh('Use Level to level the scan plot using two areas of different height.'),null);
 assert.equal(readProcedureZh('Place the two Level markers at the top and bottom of the step to measure step height.'),null);
});

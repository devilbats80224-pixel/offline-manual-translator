import {test} from 'node:test';
import assert from 'node:assert/strict';
import {renderText,glossarySeed,parseGlossary} from '../src/core.mjs';
import {renderCleaningProcedure} from '../src/cleaning-context.mjs';
import {chamberProcessWording} from '../src/chamber-context.mjs';
const scope='fab:amat-endura-degas';
const belt='Put HT4536D-1 360 Grit Diamond ScrubBELT® onto the FTPEN-1 ScrubWRIGHT™ pen, and proceed to scrub the edges and tight corners throughout the Degas Chamber';
const cloth='Place an IPA-saturated MiraWIPE® underneath the heater, then remove the HT4536DW-1 ScrubBELT® from the FTPEN-1 and using the FTPEN-1 as a tool on top of the MiraWIPE®, wipe underneath the Degas Heater the best you can';
const ring='Replace the Degas Chamber cool ring by following AMAT’s recommended cool ring replacement procedure';
test('closed belt assembly and scrubbing preserves the printed suffix, grade, tool and target',async()=>{
 const terms=parseGlossary(glossarySeed);
 const r=await renderText(belt+' (See Fig 82 & 83)',terms,()=>assert.fail('verified grammar called model'),{maintenanceContext:true});
 assert.match(r.text,/HT4536D-1 360 Grit.*FTPEN-1.*除氣.*各處的邊緣和狹窄角落.*見圖 82、83/u);
 assert.doesNotMatch(r.text,/HT4536DW-1|照前面/u);
 for(const s of [belt.replace('360','800'),belt.replace('FTPEN-1','FTPEN-2'),belt.replace('Degas Chamber','Preclean Chamber'),belt.replace('proceed','do not proceed')])
  assert.equal(renderCleaningProcedure(s),null);
});
test('same printed holder is used after belt removal; fluid and source suffix cannot cross-share',()=>{
 const r=chamberProcessWording(cloth,scope);
 assert.match(r,/將浸透異丙醇（IPA）的 MiraWIPE® 高纖無塵布放在加熱器下方.*從 FTPEN-1 拆下 HT4536DW-1.*再用 FTPEN-1 壓在布上.*盡量擦拭除氣加熱器下方/u);
 assert.doesNotMatch(r,/去離子水|ScrubWRIGHT/u);
 for(const s of [cloth.replace('IPA','DI water'),cloth.replace('HT4536DW-1','HT4536D-1'),cloth.replace('using the FTPEN-1','using the FTPEN-2'),cloth.replace('remove the','do not remove the')])
  assert.equal(chamberProcessWording(s,scope),null);
 assert.equal(chamberProcessWording(cloth,'fab:amat-endura-preclean'),null);
});
test('ring service keeps the exact target and AMAT recommendation, without inventing steps',()=>{
 assert.equal(chamberProcessWording(ring,scope),'依照 AMAT 建議的冷卻環更換程序，更換除氣腔室的冷卻環。');
 for(const s of [ring.replace('recommended cool ring','recommended lift ring'),ring.replace('AMAT','another brand'),ring.replace('Replace','Do not replace')])
  assert.equal(chamberProcessWording(s,scope),null);
 assert.equal(chamberProcessWording(ring,'fab:amat-endura-preclean'),null);
});

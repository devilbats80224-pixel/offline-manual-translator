import test from 'node:test';
import assert from 'node:assert/strict';
import {readApprovedDomainRelation} from '../src/approved-domain-relations.mjs';
import {renderText,verifySavedProcedure} from '../src/core.mjs';
const cases=[
 ['• (1) FT901 ErgoSCRUB® w/hook','• (1) FT901 ErgoSCRUB® 研磨握柄，附掛鉤'],
 ['• HT4536D-10-1: Diamond ScrubPAD® 360 Grit','• HT4536D-10-1：鑽石研磨墊（Diamond ScrubPAD®） 360 Grit'],
 ['• 2x HT4580D-10-1 800 Grit Diamond ScrubPAD®','• 2x HT4580D-10-1 800 Grit 鑽石研磨墊（Diamond ScrubPAD®）'],
 ['• (1) HT5790S-25 MiraWIPE® Wipers','• (1) HT5790S-25 MiraWIPE® 高纖無塵布'],
 ['Fig 3: Rinsing UltraSOLV® Sponge in container of DI','圖 3：在去離子水容器中沖洗 UltraSOLV® 無塵清潔海綿。'],
 ['Fig 13: Clean ceramic ring','圖 13：清潔的陶瓷環。',['Figure below shows how much more deposition the Foamtec International MiraWIPE® can remove from a critical surface compared to the standard fab wiper, making the MiraWIPE® FINAL WIPE PROCEDURE the most CRITICAL STEP of the PM procedure (See Fig 14a & 14b)','Fig 13: Clean ceramic ring','Fig 14b: The last standard fab wiper used to wipe out a chamber','Fig 14a: What the MiraWIPE® was able to remove, AFTER the standard fab wiper']],
 ['Fig 12: Rolled up Diamond ScrubPAD removing deposition from holes throughout DPS® Chamber','圖 12：使用捲起的鑽石研磨墊（Diamond ScrubPAD）去除 DPS® Chamber 各處孔洞內的沉積物。'],
 ['Fig 18 & 19: DI water saturated MiraWIPE® wiping down entire DPS® Chamber','圖 18、19：使用浸透去離子水的 MiraWIPE® 高纖無塵布擦拭整個 DPS® Chamber。'],
 ['• (1) FT1301 Plastic Sealed Container','• (1) FT1301 密封塑膠容器'],
 ['• 2x HT5790S100 MiraSAT® Presaturated w/ 100% IPA','• 2x HT5790S100 MiraSAT® 預先浸透 100% IPA'],
];
test('closed material and caption roles, no inference and exact saved readback',async()=>{
 for(const [s,v,lines] of cases){const opts={nativePageLines:lines??[s],maintenanceContext:true};assert.equal(readApprovedDomainRelation(s,opts.nativePageLines),v,s);const result=await renderText(s,new Map(),()=>{throw Error('unexpected model')},opts);assert.equal(result.text,v,s);assert.equal(await verifySavedProcedure(s,v,new Map(),opts),true,s);}
});
test('do not infer clean status, wrong solvent, SKU or substrate from a similar phrase',()=>{
 assert.equal(readApprovedDomainRelation('Fig 13: Clean ceramic ring',['Fig 13: Clean ceramic ring','Apply acid then clean ring']),null);
 assert.equal(readApprovedDomainRelation('Fig 18: DI water saturated MiraWIPE® wiping down entire unknown object'),null);
 assert.equal(readApprovedDomainRelation('• HT123: Diamond ScrubPAD® 360 Grit for glass only'),null);
 assert.equal(readApprovedDomainRelation('• 2x HT5790S100 MiraSAT® Presaturated w/ 100% ethanol'),null);
});

test('ceramic ring caption must be the exact referenced ring figure in the actual adjacent sequence',()=>{
 const row='Fig 12: Clean ceramic ring';
 const note='May remove deposition buildup on e-chuck ceramic ring, or additional parts if normally scrubbed using your current procedure (See Fig 12 & 13)';
 const before='Fig 11: UltraSOLV® Sponge free of deposition after rinse in DI water',loaded='Fig 10: UltraSOLV® Sponge loaded with deposition',next='Fig 13: GDP assembly';
 assert.equal(readApprovedDomainRelation(row,[note,before,loaded,row,next]),'圖 12：清潔的陶瓷環。');
 assert.equal(readApprovedDomainRelation(row,[note.replace('12 & 13','20 & 21'),'Other clause','Clean immediately',row,next]),null);
 assert.equal(readApprovedDomainRelation(row,[note,before,loaded,row,'Fig 14: GDP assembly']),null);
 assert.equal(readApprovedDomainRelation(row,[note,before,'Other clause',row,next]),null);
});

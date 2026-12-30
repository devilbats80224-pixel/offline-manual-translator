import test from 'node:test';import assert from 'node:assert/strict';
import {projectCurrentExactRetainedOperationalCorrection as correct} from '../src/current-exact-retained-operational-correction.mjs';
import {readApprovedDomainRelation} from '../src/approved-domain-relations.mjs';
import {projectRequiredTerminology} from '../src/required-chamber-terminology.mjs';
const rows=[
  [
    "Take a second MiraWIPE® and saturate with IPA and repeat step 21 using the IPA saturated MiraWIPE®",
    "取用第二張 MiraWIPE® 高纖無塵布並以 IPA 浸透，使用浸透 IPA 的 MiraWIPE® 高纖無塵布重複步驟 21。",
    "取用第二張 MiraWIPE® 高纖無塵布並以異丙醇（IPA）浸透，使用浸透 IPA 的 MiraWIPE® 高纖無塵布重複步驟 21。",
    "ipa"
  ],
  [
    "Saturate the HT5790S MiraWIPE® with IPA and proceed to wipe out all areas of the DPS® Chamber",
    "以 IPA 浸透 HT5790S MiraWIPE® 高纖無塵布，接著擦拭 DPS® 腔室的所有區域。",
    "以異丙醇（IPA）浸透 HT5790S MiraWIPE® 高纖無塵布，接著擦拭 DPS® 腔室的所有區域。",
    "ipa"
  ],
  [
    "May need to use 280 Grit Diamond ScrubPAD to remove any excess clean room tape from edge of process chamber",
    "可能需要使用 280 號 Diamond ScrubPAD 鑽石研磨墊，去除製程腔室邊緣多餘的無塵室膠帶。",
    "可能需要使用 280 Grit 鑽石研磨墊（Diamond ScrubPAD），去除製程腔室邊緣多餘的無塵室膠帶。",
    "grit|ScrubPAD"
  ],
  [
    "Once scrubbing all the process buildup throughout HDP dome is complete and the chamber cover has been removed, saturate the HT5790S MiraWIPE® with IPA and perform a complete chamber wipe down",
    "完成 HDP 圓頂各處所有製程堆積物的刷洗並拆下腔室蓋後，以 IPA 浸透 HT5790S MiraWIPE® 高纖無塵布，徹底擦拭整個腔室。",
    "完成 HDP 圓頂各處所有製程堆積物的刷洗並拆下腔室蓋後，以異丙醇（IPA）浸透 HT5790S MiraWIPE® 高纖無塵布，徹底擦拭整個腔室。",
    "ipa"
  ],
  [
    "2. Place the UltraSOLV® Sponge, 360 and 800 Grit Diamond ScrubPADs into the pail to saturate.",
    "2. 將 UltraSOLV® 海綿及 360 號和 800 號 Diamond ScrubPADs 放入桶內充分浸濕。",
    "2. 將 UltraSOLV® 無塵清潔海綿及 360 與 800 Grit 鑽石研磨墊（Diamond ScrubPADs）放入桶內充分浸濕。",
    "grit|ScrubPAD|UltraSOLV"
  ],
  [
    "6.4 Gas Box Cleaning",
    "6.4 氣體箱清潔",
    "6.4 氣體盒清潔",
    "gas box"
  ],
  [
    "2. Clean bottom of the Gas Box using circular motion with DI-saturated sponge.",
    "2. 使用浸透去離子水的海綿，以畫圓方式清潔氣體箱底部。",
    "2. 使用浸透去離子水的海綿，以畫圓方式清潔氣體盒底部。",
    "gas box"
  ],
  [
    "4. Blow air through Gas Box holes while partially covering with MiraSAT™ wipes to trap",
    "4. 吹氣通過氣體箱的孔洞，同時以 MiraSAT™ 擦拭布部分覆蓋，以捕捉",
    "4. 吹氣通過氣體盒的孔洞，同時以 MiraSAT™ 擦拭布部分覆蓋，以捕捉",
    "gas box"
  ],
  [
    "Fig 12 shows how much more deposition the Foamtec International HT5790S MiraWIPE® can remove from the Quantum–X™ process chamber as compared to the standard fab wiper, making the MiraWIPE® FINAL WIPE PROCEDURE the most CRITICAL STEP of the PM procedure (See Fig 14a & 14b)",
    "圖 12 顯示，相較於廠內標準擦拭布，豐美國際 HT5790S MiraWIPE® 高纖無塵布能從 Quantum–X™ 製程 Chamber 去除更多沉積物。因此，使用 MiraWIPE® 高纖無塵布 進行最終擦拭，是保養中最關鍵的步驟（見圖 14a、14b）。",
    "圖 12 顯示，相較於廠內標準擦拭布，豐美國際 HT5790S MiraWIPE® 高纖無塵布能從 Quantum–X™ 製程腔室去除更多沉積物。因此，使用 MiraWIPE® 高纖無塵布 進行最終擦拭，是保養中最關鍵的步驟（見圖 14a、14b）。",
    "chamber|foamtec international"
  ],
  [
    "Dampen the HT5790S MiraWIPES® with IPA and perform a THOROUGH AND EFFECTIVE FINAL WIPE-DOWN of the entire Quantum–X Process Chamber, including o-ring grooves and all vacuum sealing surfaces",
    "使用 IPA 沾濕 HT5790S MiraWIPES® 高纖無塵布，徹底且有效地最終擦拭整個 Quantum–X 製程腔室，包括 O-ring 溝槽及所有真空密封面。",
    "使用異丙醇（IPA）沾濕 HT5790S MiraWIPES® 高纖無塵布，徹底且有效地最終擦拭整個 Quantum–X 製程腔室，包括 O-ring 溝槽及所有真空密封面。",
    "ipa"
  ]
];
test('actual retained captures: exact source and old target corrected, alternate/override source unchanged',()=>{
 for(const [s,old,target,key] of rows){assert.equal(correct(s,old),target,s);assert.equal(projectRequiredTerminology(s,old),target,s);assert.equal(correct(s+' X',old),old);assert.equal(correct(s,old+' X'),old+' X');assert.equal(correct(s,old,{userKeys:new Set([key.split('|')[0]])}),old);}
});
test('complete contextual final-wipe and photo comparison keep all source roles and reject false neighbors',()=>{
 const a='THE USE OF HT5790S MiraWIPES® DURING THE FINAL WIPE PROCEDURE IS A CRITICAL STEP TO EFFECTIVELY REMOVE PARTICLE DEFECTS FROM THE',b='DPS® CHAMBER',lines=['IMPORTANT NOTE',a,b,'NOTE:'];
 assert.equal(readApprovedDomainRelation(a,lines)+readApprovedDomainRelation(b,lines),'在最終擦拭程序中使用 HT5790S MiraWIPES® 高纖無塵布，是有效去除 DPS® 腔室粒子缺陷的關鍵步驟。');
 assert.equal(readApprovedDomainRelation(a,['IMPORTANT NOTE',a,'HDP CHAMBER','NOTE:']),null);
 const c='AS THE QUANTUM–X™ PROCESS CHAMBER IS A VERY PARTICLE SENSITIVE AREA, IT IS CRITICAL TO FOLLOW THE FOAMTEC INTERNATIONAL FINAL WIPE PROCEDURE IN ITS',d='ENTIRETY TO MAXIMIZE TOOL RECOVERY BENEFITS',q=['IMPORTANT NOTE',c,d,'NOTE:'];
 assert.equal(readApprovedDomainRelation(c,q)+readApprovedDomainRelation(d,q),'由於 QUANTUM–X™ 製程腔室對微粒非常敏感，務必完整遵循豐美國際的最終擦拭程序，以最大化機台復機效益。');
 assert.equal(readApprovedDomainRelation(d,['IMPORTANT NOTE',c.replace('FOAMTEC INTERNATIONAL','OTHER COMPANY'),d,'NOTE:']),null);
 const photo=['www.foamtecintlwcc.com','OXIDE SLURRY CLEAN:','Diamond Grit ScrubPAD','CMP POLISHING HEAD CLEAN:','Diamond Grit ScrubPAD','AFTER','BEFORE'];
 assert.equal(readApprovedDomainRelation('BEFORE',photo),'清潔前');assert.equal(readApprovedDomainRelation('BEFORE',['AFTER','BEFORE']),null);
});

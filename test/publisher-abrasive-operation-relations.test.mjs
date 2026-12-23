import test from 'node:test';import assert from 'node:assert/strict';
import {renderText,verifySavedProcedure} from '../src/core.mjs';
import {readApprovedDomainRelation} from '../src/approved-domain-relations.mjs';
import {translationIssues} from '../src/translation-quality.mjs';
const no=()=>assert.fail('reviewed abrasive source called model');
async function verified(s,pattern){
 const ctx={nativePageLines:[s],maintenanceContext:true};
 const r=await renderText(s,new Map(),no,ctx);
 assert.match(r.text,pattern);assert.deepEqual(translationIssues(s,r.text,true),[]);
 assert.equal(await verifySavedProcedure(s,r.text,new Map(),ctx),true);return r.text;
}
test('actual abrasive roles retain wetness, grade, dimensions and target',async()=>{
 await verified('Moisten the HT4536D 360 Grit Diamond ScrubPAD with DI water and proceed to scrub a 6” X 6” area within the HDP chamber surface',/去離子水.*HT4536D.*360 Grit.*研磨墊.*HDP 腔室表面.*6” X 6”/u);
 await verified('360 Grit Diamond ScrubPAD will be more effective if kept slightly moist with DI water',/360 Grit.*去離子水保持微濕/u);
 await verified('280 GRIT DIAMOND ScrubPAD WILL BE MORE EFFECTIVE IF KEPT MOIST THROUGHOUT SCRUB PROCEDURE',/280 GRIT.*保持濕潤/u);
 await verified('Dampen the HT4754 UltraSOLV® Sponge in DI water and ring-out excess water from sponge (see Fig 13)',/去離子水.*HT4754.*擰掉.*多餘.*見圖 13/u);
 await verified('Before oxide deposition has a chance to dry back onto the chamber liner, use lightly dampened UltraSOLV® Sponge and wipe deposition from chamber liner (See Fig 7 & 8)',/乾固.*內襯前.*稍微沾濕.*見圖 7 & 8/u);
 assert.equal(readApprovedDomainRelation('360 Grit Diamond ScrubPAD will be more effective if kept dry with DI water',['360 Grit Diamond ScrubPAD will be more effective if kept dry with DI water']),null);
 assert.ok(translationIssues('360 Grit Diamond ScrubPAD will be more effective if kept slightly moist with DI water','280 Grit 鑽石研磨墊，以去離子水保持微濕。',true).includes('number-mismatch'));
});
test('actual IPA, DI and acetone wipe roles keep exact sequence and brand',async()=>{
 await verified('Take a second MiraWIPE® and saturate with IPA and repeat step 21 using the IPA saturated MiraWIPE®',/第二張.*MiraWIPE®.*IPA 浸透.*浸透 IPA.*MiraWIPE®.*步驟 21/u);
 await verified('Continue using MiraWIPE lightly dampened with DI water to wipe out remainder of Developer module in a Top-Down & Back-Front manner',/去離子水稍微沾濕.*MiraWIPE.*由上往下、由後往前.*顯影機/u);
 await verified('Continue wiping all surfaces throughout Cleantrack Coater using MiraWIPE lightly dampened with acetone, including backside of door panel',/丙酮稍微沾濕.*MiraWIPE.*塗佈機.*門板背面/u);
 await verified('Dampen HT5790S MiraWIPE® and effectively wipe down all sealing surfaces within the VAT valve',/HT5790S.*MiraWIPE®.*VAT 閥.*密封表面/u);
 assert.equal(readApprovedDomainRelation('Dampen HT5790S MiraWIPE® and effectively wipe down all exterior surfaces within the VAT valve',['Dampen HT5790S MiraWIPE® and effectively wipe down all exterior surfaces within the VAT valve']),null);
});

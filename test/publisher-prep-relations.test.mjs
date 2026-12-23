import test from 'node:test';import assert from 'node:assert/strict';import {readApprovedDomainRelation} from '../src/approved-domain-relations.mjs';import {readPublisherPrepRelation} from '../src/publisher-prep-relations.mjs';import {renderText,verifySavedProcedure} from '../src/core.mjs';import {translationIssues} from '../src/translation-quality.mjs';
const no=()=>assert.fail('approved maintenance relation tried model');
test('complete public safety prep/removal/vent rows preserve model, figure and operation meaning',async()=>{
 const cases=[
 ['Using proper procedures and safety guidelines remove AMAT DPS® Chamber from ETCH tool and stage for proper wet clean',/安全規範.*蝕刻機台.*AMAT DPS® Chamber.*濕式清潔/u],
 ['Using proper procedures and safety guidelines, shutdown and prepare LAM2300 Metal ETCH Chamber for wet clean',/停機.*LAM2300 金屬蝕刻 Chamber.*濕式清潔/u],
 ['Using proper procedures and safety guidelines shutdown, vent and prep WxP chamber for PM',/停機、破真空.*WxP Chamber.*保養（PM）/u],
 ['Using proper procedures and SAFETY guidelines remove Process Kit from the Chambers. (See Fig. 1)',/各 Chamber.*製程套件.*圖 1/u],
 ['Using proper procedures and safety guidelines remove Degas Heater Cool ring from heater assembly and place on top of HT9423 CushionPAD (See Fig 1, 2, 3 & 4)',/Degas Heater 冷卻環.*HT9423 CushionPAD.*圖 1、2、3、4/u],
 ['Using proper procedures and safety guidelines prepare AMAT XGEN 300 Poly Chamber for wet scrub (See Fig 1) o Remove pumping plate o Lift pin o Heater assembly o Manometer assembly',/AMAT XGEN 300 多晶矽 Chamber.*圖 1.*抽氣板、升降銷、加熱器組件及壓力計組件/u],
 ];for(const [s,p] of cases){const context={nativePageLines:['Step 1:',s,'Step 2:'],maintenanceContext:true};const r=await renderText(s,new Map(),no,context);assert.match(r.text,p);assert.ok(!r.untranslated&&r.verifiedProcedure);assert.deepEqual(translationIssues(s,r.text,true),[]);assert.equal(await verifySavedProcedure(s,r.text,new Map(),context),true);}
 for(const s of [cases[1][0].replace('shutdown','start'),cases[2][0].replace('vent','pressurize'),cases[0][0]+' without safety approval'])assert.equal(readPublisherPrepRelation(s,{}),null);
 assert.equal(readApprovedDomainRelation(cases[0][0],['unrelated row',cases[0][0],cases[0][0]]),null);
});
test('wiping instructions preserve liquid, extra wipe quantity, negative drying and original target',async()=>{
 const cases=[
 ['Ensure to wipe down all shields and spare parts placed back on the buffer lid using additional IPA dampened HT5790S MiraWIPES®',/額外的 IPA 沾濕的 HT5790S MiraWIPES® 高纖無塵布.*Buffer 上蓋.*遮罩及備用零件/u],
 ['Ensure to wipe down all parts, o-rings and o-ring grooves that are placed back into the VAT valve using additional IPA dampened HT5790S MiraWIPES®',/IPA.*HT5790S MiraWIPES®.*VAT 閥.*零件及 O-ring.*O-ring 溝槽/u],
 ['Ensure to WIPE the scrubbed area with the UltraSOLV® Sponge to keep area moist and to remove deposition buildup from chamber body. Do not allow deposition to dry out before wiping with UltraSOLV® Sponge (See Fig 5)',/保持區域濕潤.*不得讓沉積物乾燥.*圖 5/u],
 ];for(const [s,p] of cases){const context={nativePageLines:['Step 4:',s,'Step 5:'],maintenanceContext:true},r=await renderText(s,new Map(),no,context);assert.match(r.text,p);assert.deepEqual(translationIssues(s,r.text,true),[]);assert.equal(await verifySavedProcedure(s,r.text,new Map(),context),true);}
 assert.equal(readPublisherPrepRelation(cases[0][0].replace('IPA dampened','DI water dampened'),{}),null);assert.equal(readPublisherPrepRelation(cases[2][0].replace('Do not allow','Allow'),{}),null);
});

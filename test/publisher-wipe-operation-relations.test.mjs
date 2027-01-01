import test from 'node:test';import assert from 'node:assert/strict';import {readPublisherWipeOperationRelation} from '../src/publisher-wipe-operation-relations.mjs';import {readApprovedDomainRelation} from '../src/approved-domain-relations.mjs';import {renderText,verifySavedProcedure} from '../src/core.mjs';import {translationIssues} from '../src/translation-quality.mjs';
const no=()=>assert.fail('complete source relation tried model');
test('actual IPA final wipe and DI preparation preserve printed strength and liquid, high-vac placement and wetness',async()=>{const cases=[
 ['Using 100% IPA, dampen the HT5790S MiraWIPES® along with the HT1790 UltraSOLV® Swabs and perform a THOROUGH AND EFFECTIVE FINAL WIPE-DOWN of the TxZ® Chamber, chamber lid, o’ring grooves and all sealing surfaces.',/100% IPA.*HT5790S MiraWIPES®.*HT1790 UltraSOLV® Swabs.*TxZ® Chamber.*所有密封面/u],
 ['Using 100% IPA, dampen the HT5790S MiraWIPES® and perform a THOROUGH AND EFFECTIVE FINAL WIPE PROCEDURE of the entire LAM 2300 Metal ETCH Chamber, e-chuck, slit valve, pump ports, view ports, and all associated parts being replaced under the hi-vac within the chamber',/100% IPA.*LAM 2300 金屬蝕刻 Chamber.*靜電吸盤.*高真空區域所有要裝回/u],
 ['Ensure to keep the ScrubPAD moist during scrub portion of PM by returning to the container of DI water as necessary',/務必保持.*ScrubPAD.*濕潤.*去離子水容器/u],
 ['After all areas within entire chamber have been effectively cleaned, take freshly rinsed out UltraSOLV® Sponge and thoroughly wipe out and prep the chamber for FINAL IPA WIPE PROCEDURE (See Fig 7)',/UltraSOLV® Sponge.*最終 IPA 擦拭.*圖 7/u],
 ];for(const [s,p] of cases){const ctx={nativePageLines:['Step 1:',s,'Step 2:'],maintenanceContext:true};const r=await renderText(s,new Map(),no,ctx);assert.match(r.text,p);assert.deepEqual(translationIssues(s,r.text,true),[]);assert.equal(await verifySavedProcedure(s,r.text,new Map(),ctx),true);}
 for(const bad of [cases[0][0].replace('100% IPA','70% IPA'),cases[2][0].replace('DI water','IPA'),cases[2][0].replace('moist','dry')])assert.equal(readPublisherWipeOperationRelation(bad,{}),null);
});
test('split stopping condition and temperature keep exact source fragments and surrounding rows',async()=>{const s='This important step must be effectively followed in order to achieve the maximum efficiency of tool recovery and performance. Continue to wipe-down all of the affected PM areas on Buffer lid until all MiraWIPES® no longer remove any more',lines=['IMPORTANT:',s,'deposition','Step 14:'];assert.match(readApprovedDomainRelation(s,lines),/務必.*Buffer.*直到.*MiraWIPES®.*不再去除任何$/u);assert.equal(readApprovedDomainRelation('deposition',lines),'沉積物。');assert.equal(readPublisherWipeOperationRelation(s,{next:'deposition',next2:'unrelated'}),null);
 const temp='Reduce ETCH chamber heater settings to 35',split=['Step 2:',temp,'o','C to 40','o','C','Step 3:'];assert.match(readApprovedDomainRelation(temp,split),/設定降至 35$/u);assert.equal(readApprovedDomainRelation('C to 40',split),'C 至 40');assert.equal(readApprovedDomainRelation('C to 40',split.map(x=>x==='Step 3:'?'unrelated':x)),null);
 const truncated='This important step must be effectively followed in order to achieve the maximum efficiency of tool recovery and performance. Continue to wipe-down all of the',fig=['IMPORTANT:',truncated,'Fig 11a: Current fab wiper after completely wiping chamber','Fig 11b: Particles picked up using HT5790S MiraWIPES® after completely wiping with current fab wiper'];assert.equal(readApprovedDomainRelation(truncated,fig),null);assert.equal(readApprovedDomainRelation(truncated,fig.slice(0,3)),null);
});
test('wet preparation and repeated source-bound clean operations retain tools, liquid and stopping condition',async()=>{const cases=[
 ['Place HT4754 UltraSOLV® Sponge and UltraSOLV® 280 Grit Diamond ScrubPAD in container with approximately 1 liter of DI water',/HT4754 UltraSOLV® Sponge.*280 Grit Diamond ScrubPAD.*1 liter.*去離子水/u],
 ['Using 100% IPA (DI water optional), dampen the HT5790S MiraWIPES® and perform a THOROUGH AND EFFECTIVELY WIPEDOWN of the HDP Chamber',/100% IPA（也可選用去離子水）.*HT5790S MiraWIPES®.*HDP 腔室/u],
 ['Replace MiraWIPE® with a fresh MiraWIPE® as necessary, and continue wiping hot plate until MiraWIPE® is no longer able to remove visible film',/視需要.*加熱板.*無法再去除可見薄膜/u],
 ['Dampen the HT5790S MiraWIPES® with IPA and perform a THOROUGH AND EFFECTIVE FINAL WIPE-DOWN of the entire Quantum–X Process Chamber, including o-ring grooves and all vacuum sealing surfaces',/IPA.*Quantum–X.*O-ring.*所有真空密封面/u],
 ['Take damp UltraSOLV® Sponge and wipe a small area within the LAM POLY ETCH Chamber that is to be scrubbed. Ensure to keep area moist with DI water during scrub',/LAM 多晶矽蝕刻腔室.*一小塊.*務必.*去離子水.*保持.*濕潤/u],
 ['Use dampened 280 Grit Diamond ScrubPAD to scrub around the slit valve door.',/280 Grit Diamond ScrubPAD.*狹縫閥門周圍/u]
 ];for(const [s,expect] of cases){const ctx={nativePageLines:['Step 1:',s,'Step 2:'],maintenanceContext:true};const r=await renderText(s,new Map(),no,ctx);assert.match(r.text,expect);assert.deepEqual(translationIssues(s,r.text,true),[]);assert.equal(await verifySavedProcedure(s,r.text,new Map(),ctx),true);}
 for(const bad of [cases[0][0].replace('DI water','IPA'),cases[1][0].replace('100% IPA','70% IPA'),cases[2][0].replace('no longer','still'),cases[5][0].replace('dampened','dry')])assert.equal(readPublisherWipeOperationRelation(bad,{}),null);
});
test('complete source safety warnings and action scope preserve negation, time and precise liquids',async()=>{const cases=[
 ['Continue wiping the DPS® Chamber for 30 to 45 minutes or until all of the heavier deposition throughout the chamber has been removed',/30 至 45 分鐘，或直到.*所有較厚.*已去除/u],
 ['Unload the HT4754 UltraSOLV® Sponge by lightly moistening with IPA and ringing out into a properly labeled HazMat container (See Fig 8 & 9)',/IPA.*稍微.*擰乾.*危害物質容器.*8 & 9/u],
 ['DO NOT SCRUB THE TURBO PUMP SEAL UNLESS PLANNING TO REMOVE AND REPLACE TURBO PUMP. JUST WIPE WITH IPA & MIRAWIPES® DURING FINAL WIPE PORTION OF PROCEDURE (SEE FIG 21)',/除非.*拆下並更換.*否則切勿刷洗.*只使用 IPA.*MIRAWIPES®.*圖 21/u],
 ['Fold the HT5790S MiraWIPES® into quarters and apply IPA to the MiraWIPES®, then wipe entire XGEN 300 Poly Chamber – Continue wiping using 5 to 7 MiraWIPES®. The final MiraWIPE® should show no more deposition left throughout chamber',/四等分.*IPA.*XGEN 300.*5 至 7.*最後一片.*無殘留沉積物/u],
 ['Using same technique as described above in step 22, moisten HT4580D 800 Grit Diamond ScrubPAD and polish VAT valve sealing surface',/步驟 22.*HT4580D 800 Grit.*拋光.*VAT.*密封面/u]
 ];for(const [s,expect] of cases){const ctx={nativePageLines:['Step 1:',s,'Step 2:'],maintenanceContext:true};const r=await renderText(s,new Map(),no,ctx);assert.match(r.text,expect);assert.deepEqual(translationIssues(s,r.text,true),[]);assert.equal(await verifySavedProcedure(s,r.text,new Map(),ctx),true);}
 for(const bad of [cases[0][0].replace('or until','regardless of whether'),cases[1][0].replace('properly labeled','unlabeled'),cases[2][0].replace('UNLESS','IF'),cases[4][0].replace('polish','replace')])assert.equal(readPublisherWipeOperationRelation(bad,{}),null);
});
test('wet setup/source role cases reject the actual model failure family and retain liquids, counts and order',async()=>{const cases=[
 ['If needed, use an approved fab vacuum and vacuum out the DPS® Chamber to remove excessive flakes prior to performing wet clean',/核准的無塵室吸塵設備.*DPS® 腔室.*碎屑.*再進行濕式清潔/u],
 ['Fill a small container with 1/3 full of DI water and stage next to DPS® Chamber (See Fig 1)',/去離子水.*1\/3.*DPS® 腔室.*圖 1/u],
 ['It is important to keep rinsing off the UltraSOLV® Sponge with DI water in order to help clear the sponge free from deposition (See Fig 4 & 5)',/去離子水.*UltraSOLV® Sponge.*沉積物.*4 & 5/u],
 ['Poor the contaminated DI water in properly approved drain and refill the container with fresh DI water',/受污染的去離子水.*核准的排水處.*新鮮去離子水/u],
 ['Place the 2nd UltraSOLV® Sponge and one of the 800 Grit Diamond ScrubPADS into the container of DI water (See Fig 6)',/第二個（2nd）.*UltraSOLV® Sponge.*800 Grit Diamond ScrubPADS.*去離子水.*圖 6/u],
 ['In order to fully remove the remaining deposition accumulated on the DPS® Chamber, take the dampened 800 Grit Diamond ScrubPAD and begin scrubbing the chamber walls (See Fig 7)',/DPS® 腔室.*沉積物.*沾濕.*800 Grit Diamond ScrubPAD.*刷洗腔室內壁.*圖 7/u],
 ['As the deposition begins to loosen on the chamber walls, take the dampened UltraSOLV® sponge and wipe of the loose deposition',/沉積物開始鬆動.*沾濕.*UltraSOLV® sponge.*擦除鬆動/u]
 ];for(const [s,expect] of cases){const ctx={nativePageLines:['Step 9:',s,'Step 10:'],maintenanceContext:true};const r=await renderText(s,new Map(),no,ctx);assert.match(r.text,expect);assert.deepEqual(translationIssues(s,r.text,true),[]);assert.equal(await verifySavedProcedure(s,r.text,new Map(),ctx),true);}
 for(const bad of [cases[0][0].replace('approved','unauthorized'),cases[1][0].replace('1/3','2/3'),cases[2][0].replace('DI water','IPA'),cases[3][0],cases[5][0].replace('800 Grit','360 Grit')])assert.equal(readPublisherWipeOperationRelation(bad,{}),null);
 const split=['entire HDP dome','c.) Continue to rinse out UltraSOLV® Sponge until entire dome has been','effectively wiped out'];assert.match(readApprovedDomainRelation(split[1],split),/直到整個圓頂$/u);assert.equal(readApprovedDomainRelation(split[2],split),'確實擦拭乾淨。');assert.equal(readApprovedDomainRelation(split[1],split.slice(1)),null);
});

test('complete final wipe warning keeps LAM 9600 before HT5790S and every physical chamber in Chinese',async()=>{
 const {printedNumericInvariant}=await import('../src/printed-literal-policy.mjs');
 const {conditionScreen,exactBrandOrder}=await import('../src/whole-source-operational-screen.mjs');
 const source='This important step must be effectively followed in order to achieve the maximum efficiency of tool recovery and performance. Continue to wipe-down all of the effected PM areas within the ETCH Chamber repeatedly until all MiraWIPES® no longer remove any more deposition. Ensure to wipe down all spare parts, including quartz pieces, ceramic rings and chamber shields that are placed back into the LAM 9600 Metal ETCH Chamber using additional IPA dampened HT5790S MiraWIPES®';
 const ctx={maintenanceContext:true,nativePageLines:['IMPORTANT:',source,'Fig 9a: Current fab wiper after completely wiping LAM 9600']},target=readPublisherWipeOperationRelation(source,ctx);
 const expected='務必確實執行這項重要步驟，以達到最佳機台復機效率與效能。反覆擦拭蝕刻腔室內所有受 PM 影響區域，直到所有 MiraWIPES® 高纖無塵布都不再去除沉積物。凡須放回 LAM 9600 金屬蝕刻腔室內的備用零件，包括石英部件、陶瓷環和腔室遮罩，均務必使用另外以 IPA 沾濕的 HT5790S MiraWIPES® 高纖無塵布擦拭。';
 assert.equal(target,expected);
 assert.ok(printedNumericInvariant(source,target).exact);
 assert.ok(conditionScreen(source,target));assert.ok(exactBrandOrder(source,target));assert.deepEqual(translationIssues(source,target,true),[]);
 const actual=await renderText(source,new Map(),no,ctx);assert.equal(actual.text,expected);assert.equal(await verifySavedProcedure(source,actual.text,new Map(),ctx),true);
 for(const changed of [source.replace('no longer remove','still remove'),source.replace('IPA dampened','DI water dampened'),source.replace('HT5790S','HT5791S')])assert.equal(readPublisherWipeOperationRelation(changed,ctx),null);
});

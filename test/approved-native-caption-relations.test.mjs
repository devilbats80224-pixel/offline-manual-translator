import test from 'node:test';
import assert from 'node:assert/strict';
import {renderText,verifySavedProcedure} from '../src/core.mjs';
import {readApprovedDomainRelation} from '../src/approved-domain-relations.mjs';
const samples=[
 ['Fig 2: TEL Lithius Track Developer','圖 2：TEL Lithius Track 顯影模組。'],
 ['Fig 5: TEL Lithius Track Coaters, may also be BARC (Bottom Anti Reflective Coater)','圖 5：TEL Lithius Track 塗佈模組，也可能是 BARC（底部抗反射塗佈機）。'],
 ['Fig 3: TEL Lithius Track BakeOven Stack – Hot Plate, Cool Arm, Lid','圖 3：TEL Lithius Track 烘烤爐堆疊模組：加熱盤、冷卻臂、上蓋。'],
 ['Fig 41: TEL Lithius Cleantrack BakeOven Stack - PRA Robot Handler','圖 41：TEL Lithius Cleantrack 烘烤爐堆疊模組－PRA 機器人搬送模組。'],
 ['Fig 9a: Current fab wiper after completely wiping LAM 4520','圖 9a：擦遍 LAM 4520 後，原本使用的廠內擦拭布。'],
 ['Fig 38: Degas Heater cool ring placed onto protective workstation','圖 38：Degas Heater 的冷卻環放在防護工作台上。'],
 ['Fig 54: Degas Heater lift ring placed onto protective workstation','圖 54：Degas Heater 的升降環放在防護工作台上。'],
 ['Fig 5: Standard fab wipers placed underneath Degas Heater','圖 5：放在 Degas Heater 下方的廠內一般擦拭布。'],
 ['Fig 3: UltraSOLV® Sponge wiping Metal ETCH Chamber, 90% of deposition removed','圖 3：用 UltraSOLV® 無塵清潔海綿擦拭金屬蝕刻 Chamber，已去除 90% 的沉積物。'],
 ['Fig 7: ScrubDISK® loaded with deposition','圖 7：沾附沉積物的 ScrubDISK® 研磨圓片。'],
 ['Fig 9: Unloaded ScrubDISK®','圖 9：已清除所沾附沉積物的 ScrubDISK® 研磨圓片。',['Fig 7: ScrubDISK® loaded with deposition','Fig 8: Pull & twist ScrubDISK® across UltraSOLV® Sponge','Fig 9: Unloaded ScrubDISK®']],
 ['Fig 18: Loaded-up','圖 18：已沾附沉積物的',['Fig 17: Unloaded ScrubPAD','Fig 18: Loaded-up','UltraSOLV® Sponge','Fig 19: UltraSOLV® Sponge AFTER rinse']],
 ['Fig 12: Loaded UltraSOLV® Sponge','圖 12：已沾附沉積物的 UltraSOLV® 無塵清潔海綿。',['Fig 11: Unloaded ScrubPAD','Fig 12: Loaded UltraSOLV® Sponge','Fig 13: UltraSOLV® Sponge after rinse']],
 ['Fig 17: 800 Grit Diamond ScrubTIP® used to scrub out deposition from within holes throughout DPS®','圖 17：使用 800 Grit 鑽石研磨頭（Diamond ScrubTIP®）刷除 DPS® 各處孔洞內的沉積物。'],
 ['Fig 10: 800 Grit Diamond ScrubTIP® used to effectively clean view port','圖 10：使用 800 Grit 鑽石研磨頭（Diamond ScrubTIP®）有效清潔觀察窗。'],
 ['1.1 This document provides the operating procedures for the Tencor profilometer.','1.1 本文件提供 Tencor 輪廓儀的操作程序。'],
 ['6.2.1 Go to the Recipe Editor window. See Figure 5, Recipe Editor.','6.2.1 進入 Recipe Editor（配方編輯器）視窗。見圖 5：配方編輯器。']
];
test('whole repeated caption and control grammar keeps figures, roles, model names and literal values',async()=>{
 for(const [source,expected,lines] of samples){
  const options={nativePageLines:lines??[source],maintenanceContext:true};
  const got=await renderText(source,new Map(),()=>{throw Error('no model for approved caption')},options);
  assert.equal(got.text,expected,source);
  assert.equal(await verifySavedProcedure(source,expected,new Map(),options),true,source);
 }
});
test('no inferred load status, missed neighboring figure, changed source condition or unproved robot typo',()=>{
 assert.equal(readApprovedDomainRelation('Fig 18: Loaded-up',['Fig 18: Loaded-up','Other object','Fig 19: UltraSOLV® Sponge AFTER rinse']),null);
 assert.equal(readApprovedDomainRelation('Fig 12: Loaded UltraSOLV® Sponge',['Fig 12: Loaded UltraSOLV® Sponge','Fig 13: Holding Sponge']),null);
 assert.equal(readApprovedDomainRelation('Fig 9: Unloaded ScrubDISK®',['Fig 7: ScrubDISK® loaded with deposition','Fig 8: Pull & twist ScrubPAD across UltraSOLV® Sponge','Fig 9: Unloaded ScrubDISK®']),null);
 assert.equal(readApprovedDomainRelation('Fig 3: UltraSOLV® Sponge wiping Metal ETCH Chamber, 90% of deposition remains'),null);
 assert.equal(readApprovedDomainRelation('Fig 4: TEL Lithius Track PRA Robert Handler'),null);
 const loaded='Fig 4: Loaded Diamond ScrubPAD';
 assert.equal(readApprovedDomainRelation(loaded,['Fig 6: Clean, unloaded Diamond ScrubPAD','Fig 5: Unloading technique','onto UltraSOLV® Sponge',loaded,'Fig 3: Diamond ScrubPAD removing deposition from ETCH Chamber']),'圖 4：已沾附沉積物的鑽石研磨墊（Diamond ScrubPAD）。');
 assert.equal(readApprovedDomainRelation(loaded,['Fig 6: Clean, unloaded Diamond ScrubPAD','Fig 5: Unloading technique','onto another object',loaded]),null);
});

test('installed Fo16 duration reading is not superseded by a partially English approved semantic relation',async()=>{
 const {readFile}=await import('node:fs/promises'),{projectRequiredTerminology}=await import('../src/required-chamber-terminology.mjs'),{printedNumericInvariant}=await import('../src/printed-literal-policy.mjs');
 const pack=JSON.parse(await readFile(new URL('../src/public-draft-result-pack.json',import.meta.url))),d=pack.find(x=>x.id==='foamtec-16'),b=d.body[0],source=b.lines[16],target=b.result[16],context={nativePageLines:b.lines,maintenanceContext:true,documentMaintenanceContext:true,sourcePage:1,sourceOrdinal:16,documentDigest:d.rawSHA};
 assert.equal(source,'2.5 HOURS, Foamtec PM Kit with DI water');assert.equal(target,'2.5 小時，使用豐美國際保養套件搭配去離子水。');
 const actual=projectRequiredTerminology(source,readApprovedDomainRelation(source,b.lines,context),new Map(),{retainHeldReading:true});assert.equal(actual,target);assert.equal(printedNumericInvariant(source,actual).exact,true);
 for(const quantity of ['1','6.25','12']){const s=quantity+' Hours, Foamtec PM Kit with DI water',q=readApprovedDomainRelation(s,[s]);assert.equal(q,quantity+' 小時，使用豐美國際保養套件搭配去離子水。');assert.equal(printedNumericInvariant(s,q).exact,true);}
 assert.equal(readApprovedDomainRelation('2.5 MINUTES, Foamtec PM Kit with DI water'),null);assert.equal(readApprovedDomainRelation('2.5 HOURS, Foamtec PM Kit with IPA'),null);
});

test('four exact retained actual maintenance units resolve without a fresh model and preserve action, order and quantity',async()=>{
 const {default:packs}=await import('../src/public-draft-result-pack.json',{with:{type:'json'}}),{parseGlossary}=await import('../src/core.mjs'),{defaultTerms}=await import('../src/glossary.mjs'),{conditionScreen}=await import('../src/whole-source-operational-screen.mjs'),{printedNumericInvariant}=await import('../src/printed-literal-policy.mjs');
 for(const [id,p,i] of [['foamtec-15',2,16],['foamtec-28',2,14],['foamtec-28',4,8],['mit-lam-rainbow',2,4]]){
  const q=packs.find(x=>x.id===id),row=q.body[p-1],source=row.lines[i],terms=parseGlossary(defaultTerms('fab')),ctx={nativePageLines:row.lines,maintenanceContext:true,documentMaintenanceContext:true,sourcePage:p,documentDigest:q.rawSHA};
  const target=id==='mit-lam-rainbow'?'注意：蝕刻製程完成後，必須在去除光阻前先進行排放式沖洗。若未進行排放式沖洗，就難以去除晶圓上的光阻。6 英吋晶圓的濕式鈍化可編入製程程式。':row.result[i];
  const r=await renderText(source,terms,()=>assert.fail('known complete source needs no provider'),ctx);
  assert.equal(r.text,target);assert.equal(r.verifiedProcedure,false);assert.equal(r.sourceOnlyCandidate,true);assert.equal(r.positiveApprovedSense,'exact-source-origin');assert.equal(conditionScreen(source,target),true);assert.equal(printedNumericInvariant(source,target).exact,true);assert.equal(await verifySavedProcedure(source,target,terms,ctx),false);
  assert.equal(await verifySavedProcedure(source,target+' 切勿執行。',terms,ctx),false);
 }
});

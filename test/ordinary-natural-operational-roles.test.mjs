import test from 'node:test';
import assert from 'node:assert/strict';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import {conditionScreen,exactBrandOrder} from '../src/whole-source-operational-screen.mjs';
import {projectRequiredTerminology} from '../src/required-chamber-terminology.mjs';
import {parseGlossary,glossarySeed} from '../src/core.mjs';
import {printedNumericInvariant} from '../src/printed-literal-policy.mjs';
const rows=[
 ['foamtec-33',12,10,'可能無法有效觸及','可以有效觸及'],
 ['foamtec-34',7,6,'可能無法觸及','無法觸及'],
 ['foamtec-30',6,10,'完成後','完成前'],
 ['yale-kla-p7',7,39,'完成初始化後，再','完成初始化前，先'],
 ['rit-asml',7,22,'切勿傾斜','可傾斜'],
 ['rit-asml',7,23,'完成後','完成前'],
 ['asml-cornell-job-programming',13,1,'才可選取','一律選取'],
 ['amat-p5000-rit-teos',8,20,'每沉積 1um','僅沉積 1um']
];
test('actual complete ordinary paraphrases preserve explicitly paired temporal, modality, direction and conditional meanings',()=>{
 const terms=parseGlossary(glossarySeed);
 for(const [id,p,i,yes,no] of rows){const d=packs.find(q=>q.id===id),b=d.body[p-1],s=b.lines[i],t=projectRequiredTerminology(s,b.result[i],terms,{retainHeldReading:true});assert.ok(t.includes(yes),id+' expected current phrasing');assert.ok(printedNumericInvariant(s,t).exact,id+' numbers');assert.ok(exactBrandOrder(s,t),id+' brands');assert.ok(conditionScreen(s,t),id+' genuine semantic condition');assert.equal(conditionScreen(s,t.replace(yes,no)),false,id+' reversed or missing role');}
});

test('same role admits another actual step and alternate controller while retaining modal/ordering protections',()=>{
 const d=packs.find(q=>q.id==='rit-asml'),r=d.body[4],source=r.lines[13],target=r.result[13];
 assert.ok(conditionScreen(source,target));assert.equal(conditionScreen(source,target.replace('不要傾斜','可以傾斜')),false);
 assert.ok(conditionScreen('Wait for the controller to initialize before selecting a menu option.','等待控制器初始化完成後，再選取功能表選項。'));
 assert.equal(conditionScreen('Wait for the controller to initialize before selecting a menu option.','先選取功能表選項，再等待控制器初始化完成。'),false);
 const terms=parseGlossary(glossarySeed);Object.defineProperty(terms,'userKeys',{value:new Set(['may not reach'])});
 const a='In all areas the UltraSOLV® Sponge may not reach, use the UltraSOLV® Swabs.',b='在 UltraSOLV® 海綿無法觸及的所有區域，使用 UltraSOLV® 棉棒。';
 assert.equal(projectRequiredTerminology(a,b,terms).includes('可能無法'),false);
 assert.equal(conditionScreen(a,b),false);
});

test('source safety and required cleaning purpose cannot turn into generic wording or a question',()=>{
 assert.equal(conditionScreen('Using proper procedures and safety guidelines, properly shutdown and vent entire Metal ETCH chamber','依照正確程序及一般，將整個金屬蝕刻腔室停機並解除真空。'),false);
 assert.equal(conditionScreen('Using proper procedures and safety guidelines, properly shutdown and vent entire Metal ETCH chamber','依正確作業流程與安全守則停機，並解除整個金屬蝕刻腔室的真空。'),true);
 assert.equal(conditionScreen('Perform a THOROUGH AND EFFECTIVE FINAL WIPE-DOWN of the entire chamber','對整個腔室進行一般最終擦拭。'),false);
 assert.equal(conditionScreen('Perform a THOROUGH AND EFFECTIVE FINAL WIPE-DOWN of the entire chamber','完整且有效地最終擦拭整個腔室。'),true);
 assert.equal(conditionScreen('6.8.2 Go to Service, Vacuum Service','6.8.2 進入維修服務（Service）→ 真空服務（Vacuum Service）嗎？'),false);
 assert.equal(conditionScreen('6.8.2 Go to Service, Vacuum Service','6.8.2 開啟維修服務（Service）中的真空服務（Vacuum Service）'),true);
});


test('current instructional links retain their literal destination and actual viewing purpose',()=>{
 const source='View “How to” instructional videos on http://www.foamtecintlwcc.com/flash/';
 assert.equal(conditionScreen(source,'觀看操作教學影片：http://www.foamtecintlwcc.com/flash/'),true);
 assert.equal(conditionScreen(source,'瀏覽操作教學影片：http://www.foamtecintlwcc.com/flash/'),true);
 assert.equal(conditionScreen(source,'觀看操作教學影片：http://www.foamtecintlwcc.com/other/'),false);
 assert.equal(conditionScreen(source,'其他影片：http://www.foamtecintlwcc.com/flash/'),false);
});

test('historically valid operational meaning may use natural Taiwanese wording without duplicate polarity or literal English layout',()=>{
 const pairs=[
 ['There is no need to clean the ScrubBELT during use.','使用過程中不需要清潔 ScrubBELT 研磨帶。','使用過程中必須清潔 ScrubBELT 研磨帶。'],
 ['ENSURE NOT TO PUT EXCESSIVE DI WATER ON CHAMBER BODY, JUST ENOUGH TO KEEP SCRUBBED AREA MOIST','切勿在腔室本體上使用過多去離子水，只需讓刷洗區域保持濕潤。','在腔室本體上使用大量去離子水，使刷洗區域浸濕。'],
 ['Use dampened 360 Grit Diamond ScrubPAD to scrub the film around the chamber lid, but be careful of the o-ring seal (Fig 26 & 27)','使用微濕的 360 Grit Diamond ScrubPAD 刷洗腔室蓋周圍膜層，注意不要損及 O-ring 密封圈（圖 26、27）。','使用微濕的 360 Grit Diamond ScrubPAD 刷洗腔室蓋周圍膜層，損壞 O-ring 密封圈（圖 26、27）。'],
 ['Load Lock Area Cleaning: Wipedown load lock area with a MiraSAT® (HT5790S100) using proper HPM wiping techniques, top-to-bo�om, back-to-front.','裝卸載鎖腔清潔：使用 MiraSAT® 擦拭布（HT5790S100），依 HPM 擦拭手法由上往下、由後往前擦拭。','裝卸載鎖腔清潔：使用 MiraSAT® 擦拭布（HT5790S100），依 HPM 擦拭手法由下往上、由後往前擦拭。'],
 ['View “How to” instructional videos on http://www.foamtecintlwcc.com/flash/','操作教學影片：http://www.foamtecintlwcc.com/flash/','其他影片：http://www.foamtecintlwcc.com/flash/'],
 ];
 for(const [source,good,bad] of pairs){assert.equal(conditionScreen(source,good),true,source);assert.equal(conditionScreen(source,bad),false,source);}
 assert.equal(conditionScreen(pairs[0][0],'使用期間毋須進行清洗 ScrubBELT。'),true);
 assert.equal(conditionScreen(pairs[1][0],'腔室本體的去離子水用量不要過多，保持刷洗區濕潤。'),true);
 assert.equal(conditionScreen(pairs[2][0],'使用微濕的 360 Grit Diamond ScrubPAD 刷洗腔室蓋周圍膜層，O-ring 密封圈請留意，避免損及（圖 26、27）。'),true);
 assert.equal(conditionScreen(pairs[3][0],'裝卸載鎖腔清潔：使用 MiraSAT® 擦拭布（HT5790S100），依 HPM 擦拭手法從上至下、自後向前擦拭。'),true);
});
test('natural Taiwan existence conditions and ensuring wet deposits do not dry preserve actual operational meaning',()=>{
 const residue='ONCE SCRUBBING IS COMPLETE AND HEATER HAS DRIED INSPECT SURFACE FOR ANY RESIDUAL WHITE RESIDUE, IF FOUND CONTINUE TO CLEAN AREA. KEEP CLEANING HEATER UNTIL ALL RESIDUE HAS BEEN REMOVED.';
 const correct='刷洗完成且加熱器乾燥後，檢查表面是否仍有白色殘留物。如有，繼續清潔該區域，直至加熱器上的所有殘留物都已移除。';
 assert.equal(conditionScreen(residue,correct),true);assert.equal(conditionScreen(residue,correct.replace('如有，','')),false);
 for(const [part,zh,figure] of [['chamber','腔室',5],['e-chuck','靜電吸盤',6]]){
  const source='Be prepared to wipe the scrubbed portion of the '+part+' with the dampened UltraSOLV® Sponge immediately after scrubbing with the 360 Grit Diamond ScrubPAD, ensuring not to let the wet deposition dry onto the chamber wall (See Fig '+figure+')';
  const base='準備在用 360 Grit 鑽石研磨墊（Diamond ScrubPAD）刷洗完後，立刻用沾濕的 UltraSOLV® 無塵清潔海綿擦拭'+zh+'已刷洗的區域。';
  for(const phrase of ['不要讓還濕的沉積物乾在腔室內壁','務必避免濕潤的沉積物乾在腔室內壁','確保濕潤的沉積物不會在腔室內壁乾掉'])assert.equal(conditionScreen(source,base+phrase+'（見圖 '+figure+'）。'),true);
  for(const phrase of ['可以讓濕潤的沉積物乾在腔室內壁','將沉積物留在腔室內壁',''])assert.equal(conditionScreen(source,base+phrase+'（見圖 '+figure+'）。'),false);
 }
});

test('actual Unity all-capital publisher brand source keeps same trademark identities in canonical mixed-case traditional reading',async()=>{
 const {default:p}=await import('../src/public-draft-result-pack.json',{with:{type:'json'}}),{readAcceptedPageAssociation}=await import('../src/reviewed-accepted-page-associations.mjs');const b=p.find(x=>x.id==='tel-unity-drm'),source=b.body[2].lines[7],target=readAcceptedPageAssociation({edition:b.rawSHA,page:3,kind:'body',source})?.translation??b.body[2].result[7];
 assert.ok(exactBrandOrder(source,target));
 assert.equal(exactBrandOrder(source,target.replace('UltraSOLV®','ScrubTIP®')),false);
 assert.equal(exactBrandOrder(source,target.replace('ScrubTIP®','ScrubTIP™')),false);
 assert.equal(exactBrandOrder(source,target.replace('ScrubTIP®','')),false);
 assert.equal(exactBrandOrder(source,target+' ScrubTIP®'),false);
 assert.equal(exactBrandOrder('Use UNKNOWN®','使用 Unknown®'),false,'no new arbitrary identity alias');
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {renderText,verifySavedProcedure} from '../src/core.mjs';
import {readApprovedDomainRelation} from '../src/approved-domain-relations.mjs';
const cases=[
 ['Revision: D','版次：D'],
 ['Revision: 07','版次：07'],
 ['Revision #','版次 #'],
 ['Rev 01 JGB 9/3/2025','版次 01　JGB　9/3/2025'],
 ['Yale University Cleanroom','耶魯大學無塵室（Yale University Cleanroom）'],
 ['KLA P-7 Contact Profiler SOP','KLA P-7 接觸式輪廓儀標準作業程序（SOP）'],
 ['Title: P5000 Chamber A - TEOS','名稱：P5000 Chamber A - TEOS'],
 ['*Producer® is a registered trademark of Applied Materials, Inc.','* Producer® 是 Applied Materials, Inc.（應用材料）的註冊商標。'],
 ['*TEL OXS® is a registered trademark of Tokyo Electron Limited.','* TEL OXS® 是 Tokyo Electron Limited（東京威力科創）的註冊商標。'],
 ['TOOL RECOVERY:','機台復機：',['Complete chamber PM','TOOL RECOVERY:','Follow proper tool recovery guidelines as outlined by LAM Research Corporation']],
 ['FINAL WIPE PROCEDURE:','最終擦拭程序：',['200 MM AMAT HDP CHAMBER PM PROCEDURE (CONT’D):','FINAL WIPE PROCEDURE:','Use the MiraWIPES for final wipe']],
 ['DI water, IPA','去離子水、異丙醇（IPA）'],
 ['DI water, IPA (only)','僅限去離子水、異丙醇（IPA）'],
 ['DANGER:','危險：'],
 ['Click Exit when finished.','完成後，點選 Exit（離開）。'],
 ['With UltraSOLV® Sponge, dampen and moisten a 6” to 8” scrubbing area within the chamber','用 UltraSOLV® 無塵清潔海綿沾濕 Chamber 內 6” 至 8” 的刷洗區域。'],
 ['As water becomes filled with deposition, recommend disposing dirty DI water in appropriate hazardous waste collection tank and replacing with fresh DI water','水中累積沉積物時，建議將受污染的去離子水倒入適當的有害廢液收集槽，再換上新的去離子水。'],
 ['TEL Lithius Clean Track – DEVELOPER PM (cont):','TEL Lithius Clean Track 顯影模組保養（續）：'],
 ['TEL Lithius Clean Track – BAKE OVEN STACK PM (cont):','TEL Lithius Clean Track 烘烤爐堆疊模組保養（續）：'],
 ['TEL Lithius Clean Track – COATER PM (cont):','TEL Lithius Clean Track 塗佈模組保養（續）：']
];
test('actual recurring title, material, UI and maintenance roles are complete local Chinese',async()=>{
 for(const [s,expected,local] of cases){
  const opts={nativePageLines:local??[s],maintenanceContext:true};
  const got=await renderText(s,new Map(),()=>{throw Error('approved complete source should not need a model')},opts);
  assert.equal(got.text,expected,s);
  assert.equal(await verifySavedProcedure(s,expected,new Map(),opts),true,s);
 }
});
test('new source variants preserve actual equipment identifiers, literals and role constraints',()=>{
 assert.equal(readApprovedDomainRelation('TOOL RECOVERY:',['Software recovery','TOOL RECOVERY:','Restore file from disk']),null);
 assert.equal(readApprovedDomainRelation('FINAL WIPE PROCEDURE:',['Disk wipe','FINAL WIPE PROCEDURE:','Erase all data']),null);
 assert.equal(readApprovedDomainRelation('FINAL WIPE PROCEDURE:',['AMAT controller disk wipe','FINAL WIPE PROCEDURE:','Erase all files from disk.']),null);
 assert.equal(readApprovedDomainRelation('TOOL RECOVERY:',['AMAT control software recovery','TOOL RECOVERY:','Restore backup files from disk']),null);
 assert.equal(readApprovedDomainRelation('TOOL RECOVERY:',['Chamber cleaning','TOOL RECOVERY:','Restore backup files from disk']),null);
 assert.equal(readApprovedDomainRelation('TOOL RECOVERY:',['Chamber vent','TOOL RECOVERY:','Reload controller firmware from USB drive']),null);
 assert.equal(readApprovedDomainRelation('FINAL WIPE PROCEDURE:',['process hardware','FINAL WIPE PROCEDURE:','securely wipe the hard drive']),null);
 assert.equal(readApprovedDomainRelation('FINAL WIPE PROCEDURE:',['Chamber cleaning','Inventory section','FINAL WIPE PROCEDURE:','List supplies']),null);
 assert.equal(readApprovedDomainRelation('With UltraSOLV® Sponge, dampen and moisten a 6” to 8” scrubbing area within the chamber with IPA'),null);
 assert.equal(readApprovedDomainRelation('Click Exit before finished.'),null);
 assert.equal(readApprovedDomainRelation('As water becomes filled with deposition, recommend disposing dirty IPA in appropriate hazardous waste collection tank and replacing with fresh DI water'),null);
});
test('repeated comparison can join only the adjacent unique complete continuation',()=>{
 const first='Figure below shows how much more deposition the Foamtec International MiraWIPE® can remove from a critical surface compared to the standard fab wiper, making the MiraWIPE® FINAL WIPE PROCEDURE the most CRITICAL';
 const end='STEP of the PM procedure (See Fig 18a & 18b)';
 const rows=[first,end];
 assert.match(readApprovedDomainRelation(first,rows),/豐美泰克國際.*高纖無塵布.*最重要的$/u);
 assert.equal(readApprovedDomainRelation(end,rows),'保養步驟（見圖 18a、18b）。');
 for(const scope of [[first,'Other row',end],[first],[first,end,first,end]]) {
  assert.equal(readApprovedDomainRelation(first,scope),null);
  assert.equal(readApprovedDomainRelation(end,scope),null);
 }
 const loaded='Fig 4: Loaded Diamond ScrubPAD';
 assert.equal(readApprovedDomainRelation(loaded,['Fig 5: Unloading Diamond ScrubPAD onto UltraSOLV® Sponge','Fig 6: Clean & unloaded Diamond ScrubPAD',loaded]),'圖 4：已沾上殘留物的鑽石研磨墊（Diamond ScrubPAD）。');
 assert.equal(readApprovedDomainRelation(loaded,['Fig 5: Unloading Diamond ScrubPAD onto UltraSOLV® Sponge','Another fig',loaded]),null);
});
test('complete hazard warning keeps actual chemical, recommendation, risks and conditional language',()=>{
 const s='USE OF HYDROGEN PEROXIDE (H2O2) CAUSES A VARIETY OF ENVIRONMENTAL, HEALTH, AND SAFETY CONCERNS. CAN CAUSE PROLONGED PUMP DOWN TIMES AND HIGH VOLTAGE ARCING. BREATHING APPARATUS AND FULL ACID PPE IS RECOMMENDED WHILE SCRUBBING WITH H2O2. SCRUBBING WHILE USING H2O2 INCREASES THE RISK OF FIRES AND/OR THE RELEASE OF HAZARDOUS CHEMICAL FUMES, POTENTIALLY RESULTING IN PERSONAL INJURY AND PROPERTY DAMAGE';
 const zh=readApprovedDomainRelation(s);
 assert.equal([...zh.matchAll(/H2O2/g)].length,3);
 assert.match(zh,/雙氧水.*可能使抽真空時間延長.*高壓電弧.*建議配戴.*耐酸個人防護用品.*火災及／或.*人員受傷及財物損害/u);
 assert.equal(readApprovedDomainRelation(s.replace('IS RECOMMENDED','IS NOT RECOMMENDED')),null);
 assert.equal(readApprovedDomainRelation(s.replaceAll('H2O2','IPA')),null);
});

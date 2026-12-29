import test from 'node:test';
import assert from 'node:assert/strict';
import {renderText,parseGlossary,glossarySeed} from '../src/core.mjs';
const terms=parseGlossary(glossarySeed);
const dots='.'.repeat(107);
const placement='Placement of DFAS marks is very flexible. Any location within or around the die is acceptable as long as there is an exclusion area of at least a few hundred microns around the mark. One recommended strategy is to place one of each of the four mark variations in every die, each at the same XY vectors but with varying signs; i.e. (+5.7,+5.7), (+5.7,-5.7), (-5.7,+5.7), (-5.7,-5.7).';
const fixtures=[
 ['As 800 Grit Diamond ScrubPAD becomes softer throughout PM fold in half and gently clean slotted areas on buffer lid (See Fig 7a & 7b)','保養過程中，800 Grit 鑽石研磨墊（Diamond ScrubPAD）變軟時，把研磨墊對折，再輕輕清潔 Buffer 上蓋有槽的區域（見圖 7a、7b）。'],
 ['Using a wiper and plastic bag, cap the pump tube and openings to avoid particle and moisture drop contamination issues (Fig 5-7)','用擦拭布和塑膠袋封住泵浦管及開口，避免微粒和水滴落入造成污染（圖 5-7）。'],
 ['BELOW IS AN EXAMPLE OF THE PARTICLES LEFT BEHIND IN A CHAMBER AFTER THE FINAL WIPE PORTION OF THE PM WAS PERFORMED USING THE CURRENT FAB WIPER (SEE FIG 14a & 14b)','以下示例是用廠內原有的擦拭布完成保養最後一道擦拭後，Chamber 內仍殘留的微粒（見圖 14a、14b）。'],
 ['THE FOLLOWING SHOWS HOW MUCH MORE DEPOSITION THE MIRAWIPE® WAS ABLE TO REMOVE FROM A SMALL SECTION OF THE SILICONE RING AFTER A COMPLETE WIPED DOWN WITH THE STANDARD FAB WIPER (See Fig 24 & 25)','以下比較顯示：先用廠內標準擦拭布完整擦過後，MIRAWIPE® 高纖無塵布仍能從矽膠環的一小段多擦掉多少沉積物（見圖 24、25）。'],
 ['Wafer chuck is covered with standard clean room wipers (See Fig 1)','晶圓吸盤已用標準無塵室擦拭布覆蓋（見圖 1）。'],
 ['7. Scan and Data Analysis Procedures'+dots+'4','7. 掃描與資料分析步驟'+dots+'4'],
 ['The same sponge can also be used to “unload” the ScrubPAD for maximum effectiveness (See Fig 1, 2 & 3)','也可以用同一塊海綿清除 ScrubPAD 研磨墊上的沉積物，讓研磨墊維持最佳清潔效果（見圖 1、2、3）。'],
 [placement,'DFAS 標記的位置很有彈性。只要標記周圍至少留出幾百微米的排除區，晶粒內或周圍的位置都可以。建議在每顆晶粒放齊四種標記，每種各一個；XY 位移量相同，正負號不同，例如 (+5.7,+5.7), (+5.7,-5.7), (-5.7,+5.7), (-5.7,-5.7)。'],
];
test('native maintenance context keeps material, sequence, listed identifiers and the four DFAS marks in each die',async()=>{
 for(const [s,expected] of fixtures){
  const r=await renderText(s,terms,()=>assert.fail('exact maintenance role tried inference'),{maintenanceContext:true});
  assert.equal(r.text,expected,s);assert.notEqual(r.untranslated,true,s);
 }
});
test('changed geometry, scope, polarity, units and analytical meaning do not reuse the wrong exact role',async()=>{
 const bad=[
  fixtures[0][0].replace('in half','over'),fixtures[0][0].replace('buffer','degas'),
  fixtures[1][0].replace('cap the pump tube','open the pump tube'),
  fixtures[2][0].replace('LEFT BEHIND','ALL REMOVED'),
  fixtures[3][0].replace('SILICONE RING','SILICON RING'),
  fixtures[4][0].replace('covered with','uncovered after'),
  fixtures[6][0].replace('“unload”','“load”'),
  placement.replace('one of each of the four','one of the four'),
  placement.replace('at least a few hundred microns','no more than a few hundred microns'),
  placement.replace('(+5.7,-5.7)','(+5.7,+5.7)'),
  placement.replace('(-5.7,-5.7)','(-5.8,-5.7)'),
 ];
 for(const s of bad){let calls=0;const r=await renderText(s,terms,async x=>{calls++;return x;},{maintenanceContext:true});assert.ok(calls>0,s);assert.notEqual(r.verifiedProcedure,true,s);}
});

test('caption summary preserves simultaneous motion, residue, optionality, process stage and printed grit',async()=>{
 const {readComparisonFigureCaption:read}=await import('../src/supply-labels.mjs');
 for(const [source,meaning] of [
  ['Pull & twist ScrubDISK® across UltraSOLV® Sponge',/拉動並轉動.*ScrubDISK®/u],
  ['ScrubDISK® attached to ErgoSCRUB®, scrubbing process chamber',/裝在 ErgoSCRUB® 握柄.*刷洗製程 Chamber/u],
  ['Unloading 360 Grit Diamond ScrubPAD as necessary',/視需要.*360 Grit.*沉積物/u],
  ['The last standard fab wiper used to wipe out a chamber',/最後使用的廠內標準擦拭布/u],
  ['Heavy deposition build-up within pump port',/抽氣口內.*大量沉積物/u],
  ['UltraSOLV® Sponge wiping Metal ETCH Chamber during scrub portion of PM',/保養的刷洗階段.*金屬蝕刻 Chamber/u],
  ['DI water from UltraSOLV® Sponge reacting with deposition',/去離子水.*正在與沉積物反應/u],
  ['Clean, unloaded Diamond ScrubPAD',/已清除沉積物.*鑽石研磨墊/u],
  ['ETCH Chamber following initial wipe with UltraSOLV® Sponge',/初次擦拭後.*蝕刻 Chamber/u],
 ]) assert.match(read(source)??'',meaning);
 for(const invalid of [
  'Pull but do not twist ScrubDISK® across UltraSOLV® Sponge',
  'ScrubDISK® detached from ErgoSCRUB®, scrubbing process chamber',
  'Unloading 360 Grit Diamond ScrubPAD before every step',
  'The first standard fab wiper used to wipe out a chamber',
  'IPA from UltraSOLV® Sponge reacting with deposition',
  'Dirty, unloaded Diamond ScrubPAD',
  'ETCH Chamber before initial wipe with UltraSOLV® Sponge',
 ]) assert.equal(read(invalid),null);
});

test('wipe an area free of deposition means remove it, not wipe an already clear area',async()=>{
 const source='Fig 4: UltraSOLV® Sponge wiping area free of deposition';
 const anchor='As loose deposition begins to build up within the process chamber, take UltraSOLV® Sponge and wipe the area free of deposition (See Fig 4)';
 const yes=await renderText(source,terms,()=>assert.fail('exact caption tried inference'),{maintenanceContext:true,nativePageLines:[anchor,source]});
 assert.equal(yes.text,'圖 4：用 UltraSOLV® 無塵清潔海綿擦除該區域的沉積物。');
 for(const lines of [[source],[anchor.replace('Fig 4','Fig 5'),source],[anchor.replace('take','do not take'),source],[anchor,anchor,source]]){
  let n=0;await renderText(source,terms,async x=>{n++;return x;},{maintenanceContext:true,nativePageLines:lines});
  assert.ok(n>0);
 }
});

test('DI water tail is grouped only onto the immediately aligned rinsing caption',async()=>{
 const {isPdfCaptionContinuation:join}=await import('../src/pdf-grouping.mjs');
 const {readCleaningCaption:read}=await import('../src/supply-labels.mjs');
 const prior={text:'Fig 3: Rinsing UltraSOLV® Sponge in container of DI',x:138,y:467.52,h:10.02,w:129.24};
 const tail={text:'water',x:138,y:455.34,h:10.02,w:28.39};
 assert.equal(join(prior,tail),true);
 for(const wrong of [{...tail,x:145},{...tail,y:452},{...tail,text:'IPA'},{...tail,w:68}])assert.equal(join(prior,wrong),false);
 assert.equal(join({...prior,text:prior.text.replace('Rinsing','Soaking')},tail),false);
 assert.equal(join({...prior,text:prior.text.replace('in container of DI','in a container of alcohol')},tail),false);
 assert.match(read('Rinsing UltraSOLV® Sponge in container of DI water')??'',/去離子水.*沖洗.*UltraSOLV®/u);
 assert.match(read('Container of DI water with ScrubPAD and UltraSOLV® Sponge')??'',/去離子水.*放著.*ScrubPAD.*UltraSOLV®/u);
 assert.equal(read('Soaking UltraSOLV® Sponge in container of IPA'),null);
});

test('same-role permission or prohibition on either side of a deposition caption remains a Chinese draft',async()=>{
 const source='Fig 4: UltraSOLV® Sponge wiping area free of deposition';
 const anchor='As loose deposition begins to build up within the process chamber, take UltraSOLV® Sponge and wipe the area free of deposition (See Fig 4)';
 for(const restriction of [
  'Use of the sponge to remove deposition requires supervisor approval.',
  'The sponge may only be used to wipe deposition after approval.',
  'Deposition removal with the sponge is not permitted.',
  'Do not use the sponge for this step.',
 ])for(const lines of [[anchor,restriction,source],[anchor,source,restriction]]){
  const r=await renderText(source,terms,async x=>x,{maintenanceContext:true,nativePageLines:lines});
  assert.equal(r.review,true,restriction);assert.equal(r.untranslated,false);assert.equal(r.issue,'source-context-conflict');
  assert.match(r.text,/擦除該區域的沉積物/u);
 }
 for(const note of ['Approval is required for storage of the spare sponge.','Inspection of another Chamber requires approval.']){
  const r=await renderText(source,terms,async x=>x,{maintenanceContext:true,nativePageLines:[anchor,source,note]});
  assert.equal(r.review,false,note);
 }
});

test('an inference callback cannot add fictitious permission to a source-bound conflict draft',async()=>{
 const source='Fig 4: UltraSOLV® Sponge wiping area free of deposition';
 const anchor='As loose deposition begins to build up within the process chamber, take UltraSOLV® Sponge and wipe the area free of deposition (See Fig 4)';
 const restriction='Use of the sponge to remove deposition requires supervisor approval.';
 for(const lines of [[anchor,restriction,source],[anchor,source,restriction]]){
  let called=0;
  const r=await renderText(source,terms,async()=>{called++;return '用海綿擦除沉積物。此步驟已獲主管核准。';},{maintenanceContext:true,nativePageLines:lines});
  assert.equal(called,0);
  assert.equal(r.text,'圖 4：用 UltraSOLV® 無塵清潔海綿擦除該區域的沉積物。');
  assert.equal(r.review,true);assert.equal(r.untranslated,false);assert.equal(r.issue,'source-context-conflict');
 }
});

test('rated abrasive captions preserve tool grade, target, dampness and motion without turning observations into commands',async()=>{
 const {readComparisonFigureCaption:read}=await import('../src/supply-labels.mjs');
 for(const [source,words] of [
  ['Dampened 360 Grit Diamond ScrubPAD scrubbing chamber wall',/沾濕.*360 Grit.*刷洗.*Chamber 內壁/u],
  ['360 Grit Diamond ScrubPAD scrubbing decel column',/360 Grit.*減速柱/u],
  ['Heavy deposition easily removed with 360 Grit Diamond ScrubPAD',/360 Grit.*輕鬆去除厚重沉積物/u],
  ['Dampened 800 Grit Diamond ScrubPAD',/已沾濕.*800 Grit/u],
  ['800 Grit Diamond ScrubPAD removing build-up on heater coils',/800 Grit.*加熱線圈/u],
  ['800 Grit Diamond ScrubPAD gently scrubbing edge of e-chuck',/800 Grit.*輕輕刷洗.*靜電吸盤邊緣/u],
  ['360 Grit Diamond ScrubPAD scrubbing bottom of e-chuck',/360 Grit.*靜電吸盤底部/u],
  ['280 Grit Diamond ScrubPAD scrubbing area next to stepper motor',/280 Grit.*步進馬達旁/u],
  ['360D Grit Diamond ScrubPAD removing deposition on outer sealing surface',/360D Grit.*外側密封面/u],
  ['Reaching the back of VAT valve by reaching through transition manifold and scrubbing with 280D Grit ScrubPAD',/轉接歧管.*VAT 閥後方.*280D Grit/u],
  ['Wiping a small area within XGEN Chamber',/擦拭 XGEN Chamber 內一小塊區域/u],
  ['Scrubbing a small area within LAM ETCH Chamber',/刷洗 LAM ETCH Chamber 內一小塊區域/u],
 ])assert.match(read(source)??'',words);
 for(const rejected of [
  'Dampened 360 Grit Diamond ScrubPAD scrubbing chamber wall with IPA',
  'Heavy deposition must be removed with 360 Grit Diamond ScrubPAD',
  '800 Grit Diamond ScrubPAD scrubbing all of e-chuck',
  '360D Grit Diamond ScrubPAD removing deposition on inner sealing surface',
  'Reaching the back of VAT valve by reaching through transition manifold and scrubbing without 280D Grit ScrubPAD',
  'Wiping the entire area within XGEN Chamber',
 ])assert.equal(read(rejected),null);
});

test('wafer transfer illustrations distinguish equipment, guard, observation, inspection and cleaning',async()=>{
 const {readComparisonFigureCaption:read}=await import('../src/supply-labels.mjs');
 for(const [source,words] of [
  ['Dry photo resist flakes that need to be cleaned using MiraWIPE',/需用 MiraWIPE 高纖無塵布.*乾燥光阻碎片/u],
  ['MiraWIPE gently cleaning top of wafer chuck',/MiraWIPE.*輕輕清潔晶圓吸盤上表面/u],
  ['PRA Robot, wafer transfer system in BakeOven Stack',/BakeOven Stack 內的晶圓傳送系統.*PRA Robot/u],
  ['Protective barrier over PRA Robot, wafer transfer system in BakeOven Stack',/BakeOven Stack.*PRA Robot）上方的防護隔板/u],
  ['MiniMOP w/out MiraWIPE cleaning areas visible particles can be seen',/用 MiniMOP、未搭配 MiraWIPE.*仍可見微粒/u],
  ['LED Magnifier inspecting critical wafer contact points on PRA Robot',/LED 放大鏡檢查 PRA Robot 上的關鍵晶圓接觸點/u],
  ['HT1716 UltraSOLV 12” Swab cleaning wafer contact points on PRA Robot',/HT1716 UltraSOLV 12”.*清潔 PRA Robot 上的晶圓接觸點/u],
 ])assert.match(read(source)??'',words,source);
 for(const wrong of [
  'Wet photo resist flakes that need to be cleaned using MiraWIPE',
  'MiraWIPE cleaning bottom of wafer chuck',
  'Protective barrier under PRA Robot, wafer transfer system in BakeOven Stack',
  'MiniMOP w/MiraWIPE cleaning areas visible particles can be seen',
  'MiniMOP w/out MiraWIPE cleaning areas no visible particles can be seen',
  'LED Magnifier cleaning critical wafer contact points on PRA Robot',
  'HT1716 UltraSOLV 12” Swab inspecting wafer contact points on PRA Robot',
 ])assert.equal(read(wrong),null);
});

test('maintenance photo captions preserve cover, sequence, placement side, and target distinctions',async()=>{
 const {readComparisonFigureCaption:read}=await import('../src/supply-labels.mjs');
 const cases=[
  ['Clean room plastic covering HDP Process Chamber',/無塵室用塑膠膜覆蓋.*HDP 製程 Chamber/u],
  ['Replacing cool ring in Degas Chamber',/更換 Degas Chamber 內的冷卻環/u],
  ['Foamtec International products used for FINAL WIPE PROCEDURE',/最後一道擦拭.*Foamtec International/u],
  ['Show the overview of the chamber before remove the RPS unit.',/拆下 RPS 單元前.*Chamber 全貌/u],
  ['Noted areas of deposition build-up',/標示出沉積物堆積的區域/u],
  ['Continuing SCRUB – WIPE – RINSE procedure on remaining Oxide ETCH Chamber parts',/其餘零件依序刷洗、擦拭、沖洗/u],
  ['Performing final wipe of LAM Oxide Chamber',/LAM 氧化物 Chamber.*最後一道擦拭/u],
  ['Hot plate placed on top of Foam CushionPAD',/熱板已放在 Foam CushionPAD.*上/u],
  ['Tip of FTPEN-1 scrubbing off buildup from hard to reach areas',/FTPEN-1.*刷除不易碰到處.*堆積物/u],
  ['LAM POLY ETCH Chamber with PM parts',/LAM POLY ETCH Chamber.*定期保養.*零件/u],
  ['Removing hardware to open top portion of process chamber',/拆下相關零件.*打開製程 Chamber 的上部/u],
  ['ScrubPAD attached to second rounded head',/ScrubPAD.*裝在第二個圓頭/u],
  ['ScrubPAD scrubbing inside of VAT valve',/ScrubPAD.*刷洗 VAT 閥內部/u],
  ['Scrub off deposition using Diamond ScrubPAD',/Diamond ScrubPAD.*刷除沉積物/u],
 ];
 for(const [s,v]of cases)assert.match(read(s)??'',v,s);
 for(const s of [
  'Clean room plastic removed from HDP Process Chamber',
  'Show the overview of the chamber after remove the RPS unit.',
  'Continuing WIPE – SCRUB – RINSE procedure on remaining Oxide ETCH Chamber parts',
  'Performing initial wipe of LAM Oxide Chamber',
  'Hot plate placed underneath Foam CushionPAD',
  'Removing hardware to open bottom portion of process chamber',
  'ScrubPAD attached to second flat head',
  'ScrubPAD scrubbing outside of VAT valve',
 ])assert.equal(read(s),null,s);
});

test('archived comparison captions preserve completed wipe versus explicit no scrub and cost heading claims',async()=>{
 const {readComparisonFigureCaption:read}=await import('../src/supply-labels.mjs');
 for(const [source,words] of [
  ['Current fab wiper after completely wiping the AMAT HDP Chamber',/擦遍 AMAT HDP Chamber 後.*廠內原有的擦拭布/u],
  ['Current fab wiper after completely wiping AMAT Endura',/擦遍 AMAT Endura 後.*廠內原有的擦拭布/u],
  ['Current fab wiper after completely wiping XGEN Chamber',/擦遍 XGEN Chamber 後.*廠內原有的擦拭布/u],
  ['Slot cleaned with 800 Grit ScrubPAD',/^用 800 Grit.*清潔過的槽/u],
  ['Slot NOT cleaned with 800 Grit ScrubPAD',/^未用 800 Grit.*清潔的槽/u],
 ])assert.match(read(source)??'',words,source);
 for(const wrong of [
  'Current fab wiper before completely wiping AMAT Endura',
  'Current fab wiper after partially wiping XGEN Chamber',
  'Slot ONLY cleaned with 800 Grit ScrubPAD',
  'Slot cleaned without 800 Grit ScrubPAD',
 ])assert.equal(read(wrong),null);
 for(const [source,expected] of [
  ['MiraSAT™ Combined w/ Foamtec’s HPM Technique Reduces the Cost of Wet Cleans','MiraSAT™ 搭配 Foamtec 的 HPM 技術，可降低濕式清潔成本。'],
  ['MiraSAT™ enables reduced cost of ownership:','MiraSAT™ 有助於降低持有成本：'],
 ]){
  const r=await renderText(source,terms,()=>assert.fail('exact title tried inference'),{maintenanceContext:true});assert.equal(r.text,expected);
 }
});

test('printed bold NOT is carried to the single verified Chinese negation, never to a positive variant',async()=>{
 const {pdfEmphasisPlan:plan}=await import('../src/pdf-style.mjs');
 const source='Fig 7b: Slot NOT cleaned with 800 Grit ScrubPAD';
 const target='圖 7b：未用 800 Grit 研磨墊（ScrubPAD）清潔的槽。';
 const runs=[{text:'Fig 7b',bold:true},{text:'Slot'},{text:'NOT',bold:true},{text:'cleaned with 800 Grit'},{text:'ScrubPAD'}];
 assert.ok(plan(runs,target,{source})?.spans.some(x=>x.target==='未'&&x.bold));
 for(const wrong of [target.replace('未用','用'),target.replace('800 Grit','600 Grit'),target.replace('圖 7b','圖 8b')])
  assert.ok(!plan(runs,wrong,{source})?.spans.some(x=>x.target==='未'));
 assert.ok(!plan(runs,target,{source:source.replace('with','without')})?.spans.some(x=>x.target==='未'));
});

test('paired rinse, wet-zone scrub and immediate wipe retain DI, tool grade, order and no-drying clause',async()=>{
 const cases=[
  ['With dampen UltraSOLV® 360 Grit Diamond ScrubPAD, proceed to scrub off deposition from moistened area (See Fig 3)',/沾濕的 UltraSOLV® 360 Grit.*刷除已沾濕區域的沉積物.*圖 3/u],
  ['With dampened UltraSOLV® 280 Grit Diamond ScrubPAD, scrub off deposition from moistened area (See Fig 3)',/沾濕的 UltraSOLV® 280 Grit.*刷除已沾濕區域的沉積物/u],
  ['Be prepared to wipe the scrubbed portion of the chamber with the dampened UltraSOLV® Sponge immediately after scrubbing with the 360 Grit Diamond ScrubPAD, ensuring not to let the wet deposition dry onto the chamber wall (See Fig 5)',/360 Grit.*刷洗完後.*立刻用沾濕的 UltraSOLV®.*Chamber 已刷洗的區域.*不要讓.*乾在 Chamber 內壁.*圖 5/u],
  ['Be prepared to wipe the scrubbed portion of the e-chuck with the dampened UltraSOLV® Sponge immediately after scrubbing with the 360 Grit Diamond ScrubPAD, ensuring not to let the wet deposition dry onto the chamber wall (See Fig 6)',/360 Grit.*刷洗完後.*立刻用沾濕的 UltraSOLV®.*靜電吸盤已刷洗的區域.*不要讓.*乾在 Chamber 內壁.*圖 6/u],
  ['Continue to return UltraSOLV® Sponge and 360 Grit Diamond ScrubPAD to the container of DI water to rinse free of deposition (See Fig 9 & 10)',/UltraSOLV®.*360 Grit.*放回去離子水容器.*沖掉沉積物.*圖 9、10/u],
  ['Continue to return UltraSOLV® Sponge and 360 Grit Diamond ScrubPAD into the container of DI water to rinse free of deposition (See Fig 10 & 11)',/UltraSOLV®.*360 Grit.*放回去離子水容器.*沖掉沉積物.*圖 10、11/u],
 ];
 for(const [source,expected] of cases){
  const r=await renderText(source,terms,()=>assert.fail('complete exact role called inference'),{maintenanceContext:true});
  assert.match(r.text,expected,source);assert.notEqual(r.untranslated,true);
 }
 for(const source of [
  cases[0][0].replace('moistened','dry'),
  cases[2][0].replace('immediately after','before'),
  cases[3][0].replace('ensuring not to let','allowing'),
  cases[4][0].replace('DI water','IPA'),
  cases[5][0].replace('Diamond ScrubPAD','Diamond ScrubDISK'),
 ]){
  let n=0;await renderText(source,terms,async x=>{n++;return x;},{maintenanceContext:true});
  assert.ok(n>0,source);
 }
});

test('supplemental IPA swab, light-DI preparation and optional one-direction unloading preserve separate roles',async()=>{
 const cases=[
  ['In addition to using the MiraWIPES® apply IPA to the HT1713-5 UltraSOLV® Foam Swab and wipe all of the hard to reach areas, o-ring grooves and pressure gauge channel (See Fig 17)',/除了使用 MiraWIPES®.*將 IPA 加到 HT1713-5 UltraSOLV®.*所有不易碰到的區域、O-ring 溝槽及壓力計通道.*圖 17/u],
  ['In addition to using the MiraWIPES®, apply IPA to the HT1511FC-5 MiraSWABS® and wipe all of the hard to reach areas and o-ring grooves (See Fig 16)',/除了使用 MiraWIPES®.*將 IPA 加到 HT1511FC-5 MiraSWABS®.*所有不易碰到的區域及 O-ring 溝槽.*圖 16/u],
  ['Use HT4580D ScrubPAD lightly dampened with DI water to SCRUB the moistened area within XGEN Chamber to remove deposition buildup (See Fig 8)',/用稍微沾過去離子水的 HT4580D.*刷洗 XGEN Chamber 內已沾濕的區域.*去除堆積的沉積物/u],
  ['With HT4580D ScrubPAD lightly dampened with DI water begin to SCRUB the moistened area within LAM ETCH Chamber to remove deposition buildup (See Fig 4)',/稍微沾過去離子水的 HT4580D.*開始刷洗 LAM ETCH Chamber.*圖 4/u],
  ['To help unload ScrubPAD and UltraSOLV® Sponge of deposition continually return them back into container of DI water as necessary. It will also be effective to unload the ScrubPAD of deposition by pulling across the UltraSOLV® Sponge in one direction (See Fig 4, 5 & 6)',/視需要.*放回盛有去離子水.*也可以.*沿同一方向拉過.*UltraSOLV®.*圖 4、5、6/u],
  ['To help unload ScrubPAD and UltraSOLV® Sponge of deposition, continually return them back into container of DI water as necessary. It will also be effective to un-load the ScrubPAD of deposition by pulling across the UltraSOLV® Sponge in one direction (See Fig 4, 5 & 6)',/視需要.*放回盛有去離子水.*也可以.*沿同一方向拉過.*UltraSOLV®.*圖 4、5、6/u],
 ];
 for(const [source,re]of cases){const r=await renderText(source,terms,()=>assert.fail('exact source tried inference'),{maintenanceContext:true});assert.match(r.text,re,source);}
 for(const source of [
  cases[0][0].replace('apply IPA','apply DI water'),
  cases[1][0].replace('o-ring grooves','heated sealing face'),
  cases[2][0].replace('lightly dampened','saturated'),
  cases[3][0].replace('moistened area','dry area'),
  cases[4][0].replace('in one direction','back and forth'),
  cases[5][0].replace('as necessary','every minute'),
 ]){
  let n=0;await renderText(source,terms,async x=>{n++;return x;},{maintenanceContext:true});assert.ok(n>0,source);
 }
});

test('attached disk, WxP wall and pad unloading preserve physical tool, direction and scope',async()=>{
 const cases=[
  ['Take dampened 280 Grit Diamond ScrubDISK® attached to ErgoSCRUB® and scrub decel column within high current implanter. (See Fig 3)',/沾濕的 280 Grit.*裝在 ErgoSCRUB®.*刷洗高電流離子佈植機內的減速柱/u],
  ['Take dampened 280 Grit Diamond ScrubDISK® attached to ErgoSCRUB® and proceed to scrub areas throughout the Quantum® X Process Chamber (See Fig 3)',/刷洗 Quantum® X 製程 Chamber 各處/u],
  ['Take dampened 280 Grit Diamond ScrubDISK® attached to ErgoSCRUB® and proceed to scrub areas throughout the Quantum–X™ Process Chamber (See Fig 3)',/刷洗 Quantum–X™ 製程 Chamber 各處/u],
  ['Using the dampened 360 Grit Diamond ScrubPAD, scrub deposition from moistened area on WxP chamber wall (See Fig 3)',/沾濕的 360 Grit.*刷除 WxP Chamber 內壁已沾濕區域的沉積物/u],
  ['Remove deposition buildup from ScrubPAD by pulling ScrubPAD across dampened UltraSOLV® Sponge, as necessary (See Fig 14 & 15)',/視需要.*ScrubPAD.*拉過沾濕的 UltraSOLV®.*清除.*沉積物/u],
  ['As Diamond ScrubPAD appears to load up with deposition, pull ScrubPAD across damp UltraSOLV® Sponge. This will help keep ScrubPAD effectively removing oxide deposition from chamber liner (See Fig 9, 10 & 11)',/看起來.*沉積物.*拉過沾濕的 UltraSOLV®.*維持清除 Chamber 內襯.*氧化物沉積/u],
  ['As ScrubDISK® loads up with deposition, pull & twist ScrubDISK® across dampened UltraSOLV® Sponge to unload ScrubDISK®. (See Fig 6, 7 & 8)',/ScrubDISK®.*沉積物.*UltraSOLV®.*拉動並轉動.*清除.*沉積物/u],
  ['As 360 Grit Diamond ScrubPAD becomes loaded with deposition, pull in one motion across UltraSOLV® Sponge to unload (See Fig 5, 6 & 7)',/360 Grit.*沉積物.*一次拉過 UltraSOLV®.*清除.*沉積物/u],
 ];
 for(const [source,pattern]of cases){const r=await renderText(source,terms,()=>assert.fail('exact source tried inference'),{maintenanceContext:true});assert.match(r.text,pattern,source);}
 for(const source of [
  cases[0][0].replace('attached','unattached'),cases[1][0].replace('Process','Load'),cases[3][0].replace('moistened','dry'),
  cases[4][0].replace('as necessary','every minute'),cases[5][0].replace('damp','dry'),cases[6][0].replace('pull & twist','pull without twisting'),cases[7][0].replace('in one motion','back and forth'),
 ]){
  let n=0;await renderText(source,terms,async x=>{n++;return x;},{maintenanceContext:true});assert.ok(n>0,source);
 }
});

test('one-pass without an explicit goal and coded sponge on a chamber keep their source roles',async()=>{
 const one='As 640 Grit Diamond ScrubPAD becomes loaded with deposition, pull in one motion across UltraSOLV® Sponge (See Fig 12, 13 & 14)';
 const coded='As Diamond ScrubPAD appears to load up with deposition, pull ScrubPAD across damp HT9176 UltraSOLV® Sponge. This will help keep ScrubPAD effectively removing oxide deposition from chamber (See Fig 12, 13, & 14)';
 const a=await renderText(one,terms,()=>assert.fail('one-pass source tried inference'),{maintenanceContext:true});
 assert.match(a.text,/640 Grit.*研磨墊.*沉積物.*一次拉過.*UltraSOLV®.*見圖 12、13、14/u);
 assert.doesNotMatch(a.text,/清除墊上|來回|轉動|沾濕/u);
 const b=await renderText(coded,terms,()=>assert.fail('coded sponge source tried inference'),{maintenanceContext:true});
 assert.match(b.text,/沾濕的 HT9176 UltraSOLV® 無塵清潔海綿.*維持清除 Chamber.*氧化物沉積.*見圖 12、13、14/u);
 assert.doesNotMatch(b.text,/內襯/u);
 for(const mutation of [one.replace('in one motion','back and forth'),coded.replace('damp','dry'),coded.replace('from chamber','from chamber liner'),coded.replace('HT9176','HW9176')]){
   let n=0;await renderText(mutation,terms,async x=>{n++;return x;},{maintenanceContext:true});assert.ok(n>0,mutation);
 }
});


test('same owned caption DI water tail continues only a recognized contiguous phrase with matching font and geometry',async()=>{
 const {isPdfBoundedDiCaptionTail:join}=await import('../src/pdf-grouping.mjs');
 const P={text:'Fig 2: Foamtec International products in small container of DI',x:371.75514,y:117.89148,h:10.02,w:118.044618,styleRuns:[{fontName:'g_f9'}]};
 const T={text:'water',x:371.75514,y:105.76728,h:10.02,w:28.384656,styleRuns:[{fontName:'g_f9'}]};
 assert.equal(join(P,T,{sourceAdjacent:true}),true);
 assert.equal(join({...P,text:'Fig 7: Dampen HT9874 UltraSOLV™ Sponge in DI'},T,{sourceAdjacent:true}),true);
 assert.equal(join(P,T,{sourceAdjacent:false}),false);
 for(const t of [{...T,x:T.x+8},{...T,y:T.y-10},{...T,h:T.h+2},{...T,w:68},{...T,text:'water level'},{...T,text:'IPA'},{...T,styleRuns:[{fontName:'g_other'}]}])assert.equal(join(P,t,{sourceAdjacent:true}),false);
 for(const q of [{...P,text:'Water label'},{...P,text:P.text.replace('DI','alcohol')},{...P,text:'Fig 9: Unrelated identifier DI'},{...P,text:P.text+' water'}])assert.equal(join(q,T,{sourceAdjacent:true}),false);
});

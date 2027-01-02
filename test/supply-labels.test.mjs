import {translationIssues} from '../src/translation-quality.mjs';
import {acceptsApprovedBrandText} from '../src/approved-consumable-brands.mjs';
import {bundledConsumableGuide} from '../src/document-consumables.mjs';

import test from 'node:test';
import assert from 'node:assert/strict';
import {renderText,parseGlossary,glossarySeed} from '../src/core.mjs';
import {compactPdfHeading,detectVendorWordmark,readSupplyLabel} from '../src/supply-labels.mjs';
const terms=parseGlossary(glossarySeed), noModel=()=>{throw Error('Do not guess a catalog name');};
test('translates multiple material descriptions and preserves part numbers, grit and count',async()=>{
 const a=await renderText('• (1) AB-420 360 Grit Diamond ScrubPAD • (2) XY-12 360 Grit Diamond ScrubBELT®',terms,noModel);
 assert.equal(a.text,'• (1) AB-420 360 Grit 鑽石研磨墊（Diamond ScrubPAD） • (2) XY-12 360 Grit 鑽石研磨帶（Diamond ScrubBELT®）');
 const b=await renderText('• (3) ZZ-5 UltraSOLV® Swabs',terms,noModel);
 assert.equal(b.text,'• (3) ZZ-5 無塵泡棉清潔棉棒（UltraSOLV® Swabs）');
});
test('repairs a product line when PDF separates brand and material type',async()=>{
 const a=await renderText('• (1) HT4754 UltraSOLV',terms,noModel);
 assert.match(a.text,/HT4754 無塵清潔海綿（UltraSOLV）/u);
 const b=await renderText('• (1) HT4754 UltraSOLV – check expiry',terms,async t=>t);
 assert.match(b.text,/check expiry/u);
});
test('compact PDF fallback is only for exact headings, never strips units or arbitrary parentheticals',()=>{
 assert.equal(compactPdfHeading('Vaccum Chamber:','真空腔室（Vacuum Chamber）：'),'真空腔室：');
 assert.equal(compactPdfHeading('Vacuum Chamber:','真空腔室（Vacuum Chamber）：'),'真空腔室：');
 assert.equal(compactPdfHeading('Pressure','壓力（20 kPa）'),null);
});
test('restores the branded image caption only when both distinctive lines agree',()=>{
 const hit=detectVendorWordmark(['Wilshire Contamination Control Division / ia','cleaning critical surfaces o 7)']);
 assert.match(hit?.translation??'',/Wilshire 污染管制部.*專做關鍵表面清潔/u);
 assert.equal(detectVendorWordmark(['cleaning critical surfaces']),null);
});
test('maintenance figure captions use 拆下 for parts, 清除 for buildup, with original figure references',async()=>{
 const a=await renderText('Fig 7 & 8: Removing the Degas Heater lift ring',terms,noModel);
 assert.equal(a.text,'圖 7、8：拆下除氣加熱器（Degas Heater）的升降環（Lift Ring）');
 const d=await renderText('Figure 4: Removing process residue',terms,noModel);
 assert.equal(d.text,'圖 4：清除製程殘留物（Process Residue）');
 const b=await renderText('Fig 7: Removing unknown material',terms,async t=>t);
 assert.match(b.text,/unknown material/u);
});
test('reads a maintenance summary as labor, recovery and cadence rather than translating PM as time of day',async()=>{
 const x=await renderText('2+ hours using DI water & IPA with 150+ wipes Recovery time: 24 to 48 hours Interval: PM Degas Chamber every 2 to 4 weeks',terms,noModel);
 assert.equal(x.text,'作業時間 2 小時以上，使用去離子水（DI Water）、異丙醇（IPA）及 150 片以上的擦拭布。機台恢復需 24 至 48 小時。除氣腔室每 2 至 4 週保養一次。');
});
test('puts the logo caption in adjacent whitespace without covering source photos or text',()=>{
 const regions=[[27,593,206,752],[409,593,584,752],[220,636,390,719]];
 assert.deepEqual(findCaptionSpace([220,636,390,719],regions,[0,0,612,792]),[220,612,390,632]);
 assert.equal(findCaptionSpace([220,636,390,719],[...regions,[213,580,395,636]],[0,0,612,792]),null);
 assert.deepEqual(findCaptionSpace([220,636,390,719],regions,[0,0,612,792],30),[220,602,390,632]);
 assert.equal(findCaptionSpace([220,636,390,719],[...regions,[216,599,396,612]],[0,0,612,792],30),null);
});
import {findCaptionSpace} from '../src/supply-labels.mjs';
test('translates a time-and-tools line without dropping hours or inventing a brand',async()=>{
 const r=await renderText('1 hour using Diamond ScrubPAD, ScrubWRIGHT™ Pen, MiraWIPE',terms,noModel);
 assert.equal(r.text,'作業時間 1 小時，使用鑽石研磨墊（Diamond ScrubPAD）、腔室細部清潔研磨筆（ScrubWRIGHT™ Pen）、高纖無塵布（MiraWIPE）。');
});
test('general ScrubPAD does not imply diamond or override explicit abrasive material',async()=>{
 const general=await renderText('ScrubPAD',terms,noModel);
 assert.equal(general.text,'清潔研磨墊（ScrubPAD）');
 const a=await renderText('Clean with a silicon carbide ScrubPAD.',terms,async x=>x);
 assert.match(a.text,/silicon carbide 清潔研磨墊（ScrubPAD）/u);
 assert.doesNotMatch(a.text,/鑽石/u);
});
test('official model-name terms are bundled in both profiles, while ambiguous bare words stay open',async()=>{
 const expectations=[
  ['Endura PVD','物理氣相沉積平台'],['SABRE NExT','銅電鍍設備'],
  ['SABRE 3D','先進封裝電鍍設備'],['YieldStar 500','晶圓光學疊對量測設備'],
  ['TWINSCAN NXT:2050i','浸潤式深紫外光微影設備'],['Tencor P-7','接觸式輪廓儀'],
 ];
 for(const [en,zh] of expectations)for(const profile of ['fab','litho']){
  const t=parseGlossary(defaultTerms(profile));
  assert.equal(t.get(en.toLowerCase()),zh);
  assert.ok(tokens('Model: '+en,t).some(x=>x.old===en&&x.value===zh+'（'+en+'）'));
  assert.equal(t.get('vector'),undefined);
 }
});
import {defaultTerms} from '../src/glossary.mjs';
import {tokens} from '../src/core.mjs';
test('TEL terms distinguish the deposition Episode variants from the plasma etch tool',()=>{
 const t=parseGlossary(defaultTerms('fab'));
 const marks=tokens('Tokyo Electron: LITHIUS Pro™ Z, CELLESTA-i MD, Episode UL, Episode 1, NT333.',t);
 for(const [key,zh] of [['Tokyo Electron','東京威力科創'],['LITHIUS Pro™ Z','塗布顯影設備'],['CELLESTA-i MD','單片式晶圓清洗設備'],['Episode UL','電漿蝕刻設備'],['Episode 1','單片式薄膜沉積設備'],['NT333','半批次原子層沉積設備']]){
  assert.ok(marks.some(x=>x.old===key&&x.value===zh+'（'+key+'）'),JSON.stringify(marks));
 }
 assert.equal(t.has('episode'),false);
 assert.equal(t.has('tel'),false);
});
test('renders the highlighted service interval as readable Traditional Chinese and preserves its multiplier',async()=>{
 const r=await renderText('Interval: ABLE TO EXTEND CHAMBER PM OUT 1.5X to 2X CURRENT INTERVAL',terms,noModel);
 assert.equal(r.text,'保養週期：可延長至目前的 1.5～2 倍。');
});
test('keeps the proper nouns and resolves ownership in a registered trademark notice',async()=>{
 const r=await renderText('*Applied Materials® and Endura® are registered trademarks of Applied Materials, Inc.',terms,noModel);
 assert.equal(r.text,'＊Applied Materials® 與 Endura® 均為應用材料公司的註冊商標。');
});
test('wetting an identified consumable preserves the action, qualifier and figure identifiers',async()=>{
 const a=await renderText('Lightly dampen the ScrubBELT® with DI water (See Fig 40 & 41)',terms,noModel);
 assert.equal(a.text,'用去離子水（DI Water）稍微沾濕清潔研磨帶（ScrubBELT®）。見圖 40、41。');
});
test('narrow exact equipment source labels have a safe Chinese-only layout fallback',()=>{
 assert.equal(compactPdfHeading('Degas Heater lift ring','除氣加熱器（Degas Heater） 升降環（lift ring）'),'除氣加熱器升降環');
 assert.equal(compactPdfHeading('Degas Heater lift ring and valve','除氣加熱器升降環與閥'),null);
});
test('adjacent catalog and assembly names stay readable in a tight photo label',async()=>{
 const source='CushionPAD and Degas Heater lift ring';
 const a=await renderText(source,terms,noModel);
 assert.equal(a.text,'泡棉防護墊（CushionPAD）與除氣加熱器（Degas Heater）的升降環（Lift Ring）');
 assert.equal(compactPdfHeading(source,a.text),'泡棉防護墊與除氣加熱器升降環');
 assert.equal(compactPdfHeading(source,'不同部品（CushionPAD）'),null);
});
test('consumable table keeps pack count distinct from unit quantity and preserves part numbers', async()=>{
 const a=await renderText('• (2) AB-224 MiraSWABS® (10 MiraSWABS®) • (1) XY-7 UltraSOLV® Wipers (5 wipers)',terms,noModel);
 assert.equal(a.text,'• (2) AB-224 超細纖維無塵清潔棉棒（MiraSWABS®）（10 支 MiraSWABS®） • (1) XY-7 無塵泡棉擦拭片（UltraSOLV® Wipers）（5 片）');
});
test('maintenance duration line retains a heading that wraps onto the next extracted block',async()=>{
 const a=await renderText('1 hour using Diamond ScrubPAD, ScrubWRIGHT™ Pen, MiraWIPE® and MiraSWABS® Recovery time:',terms,noModel);
 assert.match(a.text,/^作業時間 1 小時，使用.+。機台恢復時間：$/u);
 assert.match(a.text,/MiraSWABS®/u);
});
test('TEL catalog models distinguish wafer probers from dicing-frame probers',async()=>{
 assert.equal((await renderText('Precio™ XL',terms,noModel)).text,'全自動晶圓探針測試設備（Precio™ XL）');
 assert.equal((await renderText('WDF™ 12DP+',terms,noModel)).text,'晶圓／切割框架探針測試設備（WDF™ 12DP+）');
});
test('supplier catalog distinctions are available offline in both presets',async()=>{
 const pairs=[
  ['metal oxide resist','金屬氧化物光阻'],
  ['chemically amplified resist','化學增幅型光阻'],
  ['spin-on hard mask','旋塗式硬遮罩'],
  ['photo-imageable dielectric materials','感光型介電材料'],
  ['TPEG™ Vertical MEMS','垂直式微機電探針技術'],
  ['final test board','成品測試板'],
 ];
 for(const preset of ['fab','litho']){
  const glossary=parseGlossary(defaultTerms(preset));
  for(const [source,zh] of pairs)
   assert.equal((await renderText(source,glossary,noModel)).text,source==='TPEG™ Vertical MEMS'?zh+'（'+source+'）':zh,preset+': '+source);
  assert.equal(glossary.get('athena'),undefined);
 }
});
test('prefaced removal keeps both safety requirement and assembly source, plus figure address',async()=>{
 const r=await renderText('Using proper procedures and safety guidelines remove Degas Heater lift ring from heater assembly (See Fig 1 & 2)',terms,noModel);
 assert.equal(r.text,'依正確程序及安全規範，從加熱器總成（Heater Assembly）拆下除氣加熱器（Degas Heater）的升降環（Lift Ring）（見圖 1、2）。');
 assert.equal(r.caution,true);
});
test('an unresolved safety-prefaced action is not emitted as a translated instruction',async()=>{
 const source='Using proper procedures and safety guidelines cross-index the floating fixture.';
 const r=await renderText(source,terms,async()=>null);
 assert.equal(r.untranslated,true);
 assert.equal(r.text,source);
});
test('a PDF run combining duration, consumable list and recovery value keeps both times',async()=>{
 const r=await renderText('1 hour using Diamond ScrubPAD, ScrubWRIGHT™ Pen, MiraWIPE® and MiraSWABS® Recovery time: 24 hours',terms,noModel);
 assert.match(r.text,/^作業時間 1 小時，使用.+。機台恢復時間：24 小時。$/u);
 for(const x of ['Diamond ScrubPAD','ScrubWRIGHT™ Pen','MiraWIPE®','MiraSWABS®'])assert.ok(r.text.toLowerCase().includes(x.toLowerCase()),r.text);
 assert.equal(r.untranslated,undefined);
 const source='1 hour using Diamond ScrubPAD, ScrubWRIGHT™ Pen, MiraWIPE® and MiraSWABS® Recovery time: 24 hours';
 assert.equal(compactPdfHeading(source,r.text),'作業 1 小時，用鑽石研磨墊、研磨筆、高纖無塵布、清潔棉棒。機台恢復：24 小時。');
 assert.equal(compactPdfHeading(source,'機台恢復時間：12 小時'),null);
});

test('residue loading and unloading is not a wafer transport operation',async()=>{
 const r=await renderText('As ScrubPAD begins to load up with deposition, pull across dampened UltraSOLV® Sponge to unload ScrubPAD (See Fig 14, 15 & 16)',terms,noModel);
 assert.equal(r.text,'清潔研磨墊（ScrubPAD）開始沾到沉積物時，把研磨墊在沾濕的無塵清潔海綿（UltraSOLV® Sponge）表面拉過，把墊上的沉積物留在海綿上（見圖 14、15、16）。');
 const c=await renderText('Fig 14: ScrubPAD loaded with deposition',terms,noModel);
 assert.equal(c.text,'圖 14：沾有沉積物的清潔研磨墊（ScrubPAD）');
 const unknown=await renderText('As ScrubPAD begins to load up with deposition, pull across dampened UltraSOLV® Sponge to unload the carrier',terms,async()=>null);
 assert.equal(unknown.untranslated,true);
});

test('reuses a sponge rinse instruction without carrying over fluid, SKU, or figure numbers',async()=>{
 const a=await renderText('Continue rinsing UltraSOLV® Sponge with DI water as the sponge begins to load up with deposition (See Fig 3 & 4)',terms,noModel);
 assert.equal(a.text,'無塵清潔海綿（UltraSOLV® Sponge）開始沾附沉積物時，繼續用去離子水（DI Water）沖洗。見圖 3、4。');
 assert.equal(a.verifiedProcedure,true);
 const b=await renderText('Continue to rinse HT4754 UltraSOLV® Sponge with UPW as sponge begins to load up with residue (See Figure 8b)',terms,noModel);
 assert.equal(b.text,'HT4754 無塵清潔海綿（UltraSOLV® Sponge）開始沾附殘留物時，繼續用超純水（UPW）沖洗。見圖 8b。');
 const unknown=await renderText('Continue to rinse UltraSOLV® Sponge with the previous solvent as sponge begins to load up with deposition (See Fig 3)',terms,async()=>null);
 assert.equal(unknown.untranslated,true);
});
test('picking up and lightly dampening a named consumable preserves qualifier and liquid',async()=>{
 const r=await renderText('Take the HT4754 UltraSOLV® Sponge and lightly dampen with DI water (See Fig 8)',terms,noModel);
 assert.equal(r.text,'取 HT4754 無塵清潔海綿（UltraSOLV® Sponge），用去離子水（DI Water）稍微沾濕。見圖 8。');
 assert.equal(r.verifiedProcedure,true);
 const negative=await renderText('Take the HT4754 UltraSOLV® Sponge and do not dampen with DI water',terms,async()=>null);
 assert.equal(negative.untranslated,true);
});

test('a prepared tool, wipe target and figure reference can produce a verified PDF operation',async()=>{
 const r=await renderText('Using lightly dampened UltraSOLV® Sponge wipe Degas Heater (See Fig 7)',terms,noModel);
 assert.equal(r.text,'用稍微沾濕的無塵清潔海綿（UltraSOLV® Sponge）擦拭除氣加熱器（Degas Heater）（見圖 7）。');
 assert.equal(r.verifiedProcedure,true);
 const modified=await renderText('Using lightly dampened UltraSOLV® Sponge do not wipe Degas Heater (See Fig 7)',terms,async()=>null);
 assert.equal(modified.verifiedProcedure,undefined);
});

test('maintenance headings retain Lam variant, process and continuation without passing to machine translation',async()=>{
 const header=await renderText("LAM 2300 EXELAN FLEX HOT PLATE PM PROCEDURE (CONT’D):",terms,noModel);
 assert.equal(header.text,'Lam 2300 Exelan Flex 加熱盤（Hot Plate）預防保養流程（續）：');
 assert.equal((await renderText('LAM 2300 EXELAN FLEX OXIDE ETCH HOT PLATE',terms,noModel)).text,'Lam 2300 Exelan Flex 氧化物蝕刻加熱盤（Hot Plate）');
 const footer=await renderText('LAM 2300 Exelan Flex OXIDE ETCH HOT PLATE PM 100608.docx',terms,noModel);
 assert.equal(footer.text,'LAM 2300 Exelan Flex OXIDE ETCH HOT PLATE PM 100608.docx','Actual filename remains exact');
 const changed=await renderText('LAM 2300 EXELAN FLEX METAL ETCH HOT PLATE',terms,async()=>null);
 assert.equal(changed.untranslated,true,'Do not apply oxide labels to another recipe');
});

test('short maintenance labels and exact kit codes are translated or retained deterministically',async()=>{
 for(const [source,zh] of [
  ['HOT PLATE','加熱盤（Hot Plate）'],
  ['LAM 2300 EXELAN FLEX OXIDE ETCH','Lam 2300 Exelan Flex 氧化物蝕刻'],
  ['LAM 2300 OXIDE ETCH HOT PLATE PM KIT PM Kit P/N:','Lam 2300 氧化物蝕刻加熱盤（Hot Plate）保養套件，料號：'],
  ['IMPROVED TOOL RECOVERY','改善機台恢復'],
  ['using IPA','使用異丙醇（IPA）'],
  ['MiraWIPES® and MiraSWABS®','高纖無塵布（MiraWIPES®）與超細纖維無塵清潔棉棒（MiraSWABS®）'],
 ]){
   assert.equal((await renderText(source,terms,noModel)).text,zh,source);
 }
 assert.equal((await renderText('HT4500-LAMHP1',terms,noModel,{maintenanceContext:true})).text,'HT4500-LAMHP1');
});

test('compact paired consumable heading retains both original brands',async()=>{
 const source='MiraWIPES® and MiraSWABS®', full=(await renderText(source,terms,noModel)).text;
 assert.equal(compactPdfHeading(source,full),'MiraWIPES® 高纖無塵布與 MiraSWABS® 棉棒');
 assert.equal(compactPdfHeading(source,full+'，請另備一袋'),null);
});

test('shared built-in cleaning sequences keep the actual item, liquid and stage from the input',async()=>{
 const a=await renderText('After scrubbing the Preclean Chamber, soak one MiraWIPE® in IPA and do an initial wipe.',terms,noModel);
 assert.equal(a.text,'預清洗腔室（Preclean Chamber）擦洗完畢後，用異丙醇（IPA）浸透一片高纖無塵布（MiraWIPE®），再初步擦拭預清洗腔室（Preclean Chamber）。');
 const b=await renderText('After scrubbing the Hot Plate, soak one MiraWIPE® in DI water and do a final wipe.',terms,noModel);
 assert.equal(b.text,'加熱盤（Hot Plate）擦洗完畢後，用去離子水（DI Water）浸透一片高纖無塵布（MiraWIPE®），再對加熱盤（Hot Plate）做最後一道擦拭。');
 const neg=await renderText('After scrubbing the Hot Plate, do not soak one MiraWIPE® in DI water and do a final wipe.',terms,async()=>null);
 assert.equal(neg.verifiedProcedure,undefined);
});

test('a completed scrub permits the indicated tool, fluid and wiping target, never a neighboring manual’s choices',async()=>{
 const {renderCleaningProcedure}=await import('../src/cleaning-context.mjs');
 const base='When scrub of lift ring is complete, saturate HT5790S MiraWIPE® with IPA and perform a complete lift ring wipe down';
 assert.equal(renderCleaningProcedure(base),'升降環（Lift Ring）刷洗完畢後，用異丙醇（IPA）浸透 HT5790S 高纖無塵布（MiraWIPE®），將升降環（Lift Ring）完整擦拭一遍。');
 assert.match(renderCleaningProcedure(base.replace('with IPA','with DI water')),/去離子水.*HT5790S/u);
 assert.equal(renderCleaningProcedure(base.replace('complete lift ring wipe','complete chamber wipe')),null);
});

test('a narrow summary keeps Chinese product categories rather than leaving all products in English',()=>{
 const source='1 hour using Diamond ScrubPAD, ScrubWRIGHT™ Pen, MiraWIPE® and MiraSWABS® Recovery time: 24 hours';
 const full='作業時間 1 小時，使用鑽石研磨墊（Diamond ScrubPAD）、腔室細部清潔研磨筆（ScrubWRIGHT™ Pen）、高纖無塵布（MiraWIPE®）、超細纖維無塵清潔棉棒（MiraSWABS®）。機台恢復時間：24 小時。';
 assert.match(compactPdfHeading(source,full),/研磨墊、研磨筆、高纖無塵布、清潔棉棒/u);
});

test('the cover wordmark labels get a legible three-line translation, and a rinse is written like a work instruction',async()=>{
 const hit=detectVendorWordmark(['Wilshire Contamination Control Division','cleaning critical surfaces']);
 assert.deepEqual(hit.lines,['豐美國際','Wilshire 污染管制部','專做關鍵表面清潔']);
 assert.equal(hit.minPointSize,10.5);
 hit.anchor=[1,2,3,4];
 assert.equal(detectVendorWordmark(['Wilshire Contamination Control Division','cleaning critical surfaces']).anchor,undefined);
 const {renderCleaningProcedure}=await import('../src/cleaning-context.mjs');
 const source='Rinse out the HT4754 UltraSOLV® Sponge with DI water and wipe the entire chamber in preparation for inspection step';
 assert.equal(renderCleaningProcedure(source),'先用去離子水（DI Water）把 HT4754 無塵清潔海綿（UltraSOLV® Sponge）沖乾淨，再把整個腔室擦一遍，準備檢查。');
 assert.equal(renderCleaningProcedure(source.replace('DI water','tap water')),null);
});

test('narrow measurement table cells use the verified Chinese label while retaining the full reading version',()=>{
 assert.equal(compactPdfHeading('Position','位置（Position）'),'位置');
 assert.equal(compactPdfHeading('Stylus Force','探針力（Stylus Force）'),'探針力');
 assert.equal(compactPdfHeading('Contact Speed','接觸速度（Contact Speed）'),'接觸速度');
 assert.equal(compactPdfHeading('Position','位置（Position）必須重新校正'),null);
});

test('recognized wordmark carries a sourced Chinese company name in bilingual output',()=>{
 const hit=detectVendorWordmark(['Foamtec International','Wilshire Contamination Control Division','cleaning critical surfaces']);
 assert.match(hit.translation,/豐美國際（Foamtec International）/u);
 assert.match(hit.translation,/Wilshire 污染管制部/u);
 assert.equal(detectVendorWordmark(['Foamtec','cleaning critical surfaces']),null);
});

test('heater scrub captions name the surface being scrubbed',async()=>{
 assert.equal((await renderText('Fig 19: Scrubbing the remaining areas of Degas Heater',terms,async()=> '擦擦剩餘地區')).text,
   '圖 19：刷洗除氣加熱器（Degas Heater）剩下的部位');
});

test('residue cleaning reuses the action but retains the current procedure’s abrasive and part number',async()=>{
 const long='As the HT4528D 280 Grit Diamond ScrubPAD begins to load up with deposition, pull ScrubPAD across dampened UltraSOLV® Sponge to properly unload ScrubPAD (See Fig 6, 7 & 8)';
 const first='As ScrubPAD loads up with deposition, pull across the dampened UltraSOLV® Sponge to unload ScrubPAD';
 const r=await renderText(long,terms,noModel);
 assert.equal(r.text,'HT4528D 280 Grit 鑽石研磨墊（Diamond ScrubPAD）開始沾到沉積物時，把研磨墊在沾濕的無塵清潔海綿（UltraSOLV® Sponge）表面拉過，把墊上的沉積物留在海綿上（見圖 6、7、8）。');
 assert.doesNotMatch(r.text,/360|卸載|HT4528D-10-1/u);
 assert.match((await renderText(first,terms,noModel)).text,/^清潔研磨墊（ScrubPAD）沾到沉積物時/u);
 for(const input of [long.replace('pull ScrubPAD','pull the belt'),long.replace('unload ScrubPAD','unload the wafer'),long.replace('pull ScrubPAD','pull 360 Grit Diamond ScrubPAD')]){
   assert.equal((await renderText(input,terms,async()=>null)).untranslated,true,input);
 }
 for(const [sku,n,qty] of [['HT5790S-5',2,10],['HT5790S-25',1,25]]){
  const r=await renderText('• ('+n+') '+sku+' MiraWIPES® ('+qty+' MiraWIPES®)',terms,noModel);
  assert.equal(r.text,'• ('+n+') '+sku+' 高纖無塵布（MiraWIPES®）（'+qty+' 片 MiraWIPES®）');
 }
});

test('page-by-page Endura review keeps the action, restrictions, tools and targets distinct',async()=>{
 const rows=[
 ['Carefully place (4) to (6) standard fab wipers underneath the Degas Heater Assembly to capture any excess moisture (See Fig 9)',/4～6 片晶圓廠常用的無塵擦拭布墊在除氣加熱器總成.*下方，吸收多餘水分.*圖 9/u],
 ['Concentrate on scrubbing only the top portion of chamber walls (the areas above heater)',/^只刷洗腔室內壁位於加熱器上方的部分。$/u],
 ['When cleaning of Degas Heater is complete, move on to scrubbing the upper region of the Degas Chamber walls using the same technique described above; WIPE – SCRUB – WIPE (See Fig 21, 22 & 23)',/「先擦拭、再刷洗、最後再擦拭」.*腔室.*上方.*圖 21、22、23/u],
 ['The completion of this step may take some extra time, as these grooves probably have not been effectively cleaned during previous PM’s.',/可能會多花一點時間.*溝槽可能沒清乾淨/u],
 ['To complete an effective final wipe procedure of PM on the 3rd Generation Degas Heater Assembly, fold the HT4790 UltraSOLV® Foam Wiper into quarters, lightly dampen with IPA and pull across entire surface of Degas Heater Assembly (See Fig 73 & 74)',/HT4790.*對摺兩次.*稍微沾濕.*異丙醇.*整個表面.*圖 73、74/u],
 ];
 for(const [source,zh] of rows){
  const r=await renderText(source,terms,noModel);
  assert.match(r.text,zh,source);
 }
 for(const source of ['Concentrate on scrubbing only the bottom portion of chamber walls (the areas above heater)','Carefully place (8) to (6) standard fab wipers underneath the Degas Heater Assembly to capture any excess moisture']){
   assert.equal((await renderText(source,terms,async()=>null)).untranslated,true);
 }
 assert.equal((await renderText('Fig 19: Wiping Degas chamber wall clean',terms,noModel)).text,'圖 19：把除氣腔室（Degas Chamber）內壁擦乾淨。');
});

test('pen and belt are separate roles, and local cleaning is not a reuse authorization',async()=>{
 const line='Put HT4536DW-1 360 Grit Diamond ScrubBELT® onto the FTPEN-1 ScrubWRIGHT™ Pen and, using the same technique as diamond ScrubPAD, scrub the edges and tight corners throughout the Degas Chamber (See Fig 37, 38 & 39)';
 const v=await renderText(line,terms,noModel);
 assert.match(v.text,/HT4536DW-1.*套在 FTPEN-1.*筆身.*用研磨帶那一端.*刷洗.*邊緣和狹窄角落.*圖 37、38、39/u);
 for(const unsupported of [line.replace('360','280'),line.replace('FTPEN-1','OTHERPEN-2')]){
  assert.equal((await renderText(unsupported,terms,async()=>null)).untranslated,true);
 }
 const guide=new Map(bundledConsumableGuide);
 assert.match(guide.get('FTPEN-1'),/筆身.*裝/u);
 assert.match(guide.get('HT4536DW-1'),/可更換.*接觸/u);
 assert.match(guide.get('HT4754'),/同一次保養.*不代表.*下一次/u);
});

test('verified chamber purpose yields a plain operation only in its matching Endura module',async()=>{
 const d='fab:amat-endura-degas',p='fab:amat-endura-preclean';
 const moisture='Heat the wafer to remove adsorbed moisture before deposition';
 const oxide='Remove native oxide from the wafer surface before deposition';
 assert.equal((await renderText(moisture,terms,noModel,{chamberScope:d})).text,'鍍膜前，先加熱晶圓，把吸附在上面的水分去除。');
 assert.equal((await renderText(oxide,terms,noModel,{chamberScope:p})).text,'鍍膜前，先把晶圓表面自然形成的氧化層去除。');
 for(const [eng,scope] of [[moisture,p],[oxide,d],[oxide,'fab'],[oxide,'litho'],[oxide.replace('native oxide','buildup'),p]]){
  const r=await renderText(eng,terms,async()=>null,{chamberScope:scope});
  assert.notEqual(r.verifiedProcedure,true,eng+' '+scope);
 }
});

test('maintenance timing rows translate independently while preserving the label and the measured values',async()=>{
 const {readSupplyLabel}=await import('../src/supply-labels.mjs');
 assert.equal(readSupplyLabel('2+ hours using DI water & IPA with 150+ wipes'),'作業時間 2 小時以上，使用去離子水（DI Water）、異丙醇（IPA）及 150 片以上的擦拭布。');
 assert.equal(readSupplyLabel('Interval: PM Degas Chamber every 2 to 4 weeks'),'保養週期：除氣腔室每 2～4 週保養一次。');
 const {isPdfMaintenanceTimeRow}=await import('../src/pdf-grouping.mjs');
 assert.equal(isPdfMaintenanceTimeRow('Recovery time: 24 hours'),true);
 assert.equal(isPdfMaintenanceTimeRow('Recovery time:'),true);
 assert.equal(isPdfMaintenanceTimeRow('Interval: ABLE TO EXTEND CHAMBER PM OUT 1.5X to'),true);
 assert.equal(isPdfMaintenanceTimeRow('2X CURRENT INTERVAL'),false);
 assert.equal(isPdfMaintenanceTimeRow('Recovery time depends on the recipe.'),false);
});

test('unbulleted BOM count and exact SKU keep only the printed trailing grit and product type',async()=>{
 const examples=[
  ['(1) QP840-B Diamond ScrubPAD, 420 Grit','(1) QP840-B 420 Grit 鑽石研磨墊（Diamond ScrubPAD）'],
  ['(2) ZK620-A Diamond ScrubBELT™, 560 Grit','(2) ZK620-A 560 Grit 鑽石研磨帶（Diamond ScrubBELT™）'],
  ['(1) PEN-27 ScrubWRIGHT™ pen','(1) PEN-27 腔室細部清潔研磨筆（ScrubWRIGHT™ pen）'],
  ['(3) WP171-A MiraWIPES® (12 MiraWIPES®)','(3) WP171-A 高纖無塵布（MiraWIPES®）（12 片 MiraWIPES®）'],
  ['(1) AN-ZX22 Documentation Application Note','(1) AN-ZX22 應用說明文件'],
 ];
 const conflicting=new Map([['qp840-b','181 號鑽石研磨帶（QP840-B）']]);
 for(const [en,zh] of examples){
  assert.equal(readSupplyLabel(en,conflicting),zh);
  const resolved=await renderText(en,terms,noModel,{maintenanceContext:true});
  assert.equal(resolved.text,zh);
  assert.ok(!resolved.untranslated&&!resolved.review);
 }
 for(const en of [
   '(1) QP840-B Diamond ScrubDISK, 420 Grit',
   '(1) QP840-B 560 Grit Diamond ScrubPAD, 420 Grit',
   '(1) QP840-B Diamond ScrubPAD, 420 Grit; do not use',
   '(1) QP840-B Diamond ScrubPAD, 420 Grit (2) PEN-27 ScrubWRIGHT pen',
   '(1) Clean before installing QP840-B Diamond ScrubPAD, 420 Grit',
   '(3) WP171-A MiraWIPES (12 MiraSWABS)',
 ])assert.equal(readSupplyLabel(en),null,en);
 assert.equal(readSupplyLabel('(1) QP840-B Diamond ScrubPAD',conflicting),'(1) QP840-B 鑽石研磨墊（Diamond ScrubPAD）');
});

test('printed repeated named pack preserves both exact printed marks and inner total without inventing quantity',async()=>{
 const en='(3) QW-123 MiraSWABS® (12 MiraSWABS®)';
 const old='(3) QW-123 超細纖維無塵清潔棉棒（MiraSWABS®）（12 支）';
 const target='(3) QW-123 超細纖維無塵清潔棉棒（MiraSWABS®）（12 支 MiraSWABS®）';
 assert.equal(readSupplyLabel(en,terms),target);
 assert.equal((await renderText(en,terms,noModel)).text,target);
 assert.deepEqual(translationIssues(en,target,true),[]);
 assert.ok(translationIssues(en,old,true).includes('changed-trademark'));
 assert.equal(acceptsApprovedBrandText(en,old),false);
 for(const wrong of [target.replace('12 支','36 支'),target.replace('MiraSWABS®）','MiraSWABS™）'),target.replace('清潔棉棒','擦拭布'),target+' MiraSWABS®'])assert.equal(acceptsApprovedBrandText(en,wrong),false);
 assert.equal(acceptsApprovedBrandText(en,target),true);
 assert.equal((await renderText('(3) QW-123 UltraSOLV® Wipers (12 wipers)',terms,noModel)).text,'(3) QW-123 無塵泡棉擦拭片（UltraSOLV® Wipers）（12 片）');
 assert.equal(readSupplyLabel(en.replace('12 MiraSWABS®','12 MiraWIPES®'),terms),null);
 assert.equal(readSupplyLabel(en.replace('12 MiraSWABS®','12 MiraSWABS™'),terms),null);
});

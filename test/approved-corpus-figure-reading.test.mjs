import test from 'node:test';
import assert from 'node:assert/strict';
import {glossarySeed,parseGlossary,renderText} from '../src/core.mjs';
import {hasUntranslatedMaintenanceHeading} from '../src/maintenance-headings.mjs';

const terms=parseGlossary(glossarySeed);
const resolve=source=>renderText(source,terms,async input=>input,{maintenanceContext:true});

test('explicit figure roles preserve directional object, observed order, and printed figure IDs without a model',async()=>{
 const pull='Figure 42b: Pull the ScrubPAD™ across the UltraSOLV® Sponge';
 const observed='Fig. 17c: What the MiraWIPE™ was able to remove after the standard fab wiper';
 for(const [source,want] of [[pull,'圖 42b：把清潔研磨墊（ScrubPAD™）沿著 UltraSOLV® 無塵清潔海綿的表面拉過。'],
  [observed,'圖 17c：先用現場標準擦拭布擦過後，再用高纖無塵布（MiraWIPE™）去除的殘留物。']]){
  const actual=await renderText(source,terms,()=>{throw new Error('source-verified caption must not go to inference');},{maintenanceContext:true});
  assert.equal(actual.text,want);
  assert.equal(actual.untranslated??false,false);
  assert.equal(actual.review,false);
 }
});

test('closed caption roles do not spill into reversed, negated, modified or unnumbered prose',async()=>{
 for(const source of [
  'Figure 42b: Pull the UltraSOLV® Sponge across the ScrubPAD™',
  'Figure 42b: Do not pull the ScrubPAD™ across the UltraSOLV® Sponge',
  'Figure 42b: Pull the ScrubPAD™ across the UltraSOLV® Sponge twice',
  'Fig. 17c: What the MiraWIPE™ was unable to remove after the standard fab wiper',
  'Fig. 17c: What the MiraWIPE™ was able to remove before the standard fab wiper',
  'Pull the ScrubPAD™ across the UltraSOLV® Sponge',
 ]){
  const result=await resolve(source);
  assert.doesNotMatch(result.text,/沿著 UltraSOLV® 無塵清潔海綿的表面拉過|去除的殘留物。/u);
 }
});

test('closed AMAT etch PM continuation preserves vendor and heading punctuation, not a fabricated model or process',async()=>{
 const continuation="AMAT ETCH PM PROCEDURE (CONT'D):";
 for(const [source,want] of [[continuation,'AMAT 蝕刻機定期保養流程（續）：'],['AMAT ETCH PM PROCEDURE','AMAT 蝕刻機定期保養流程']]){
  const actual=await renderText(source,terms,()=>{throw new Error('verified heading must not go to inference');});
  assert.equal(actual.text,want);
  assert.equal(hasUntranslatedMaintenanceHeading(source,source),true);
  assert.equal(hasUntranslatedMaintenanceHeading(source,want),false);
 }
 assert.equal(hasUntranslatedMaintenanceHeading(continuation,'AMAT 蝕刻機定期保養流程：'),true);
 for(const source of ['AMAT OXIDE ETCH PM PROCEDURE (CONT’D):','AMAT ETCH PM PROCEDURE (CONT’D): Do not restart.']){
  const actual=await resolve(source);
  assert.notEqual(actual.text,'AMAT 蝕刻機定期保養流程（續）：');
 }
});


test('photo captions keep the explicit dampness, transfer direction and completed state',async()=>{
 for(const [source,want] of [
  ['Figure 8c: Pull the ScrubPAD™ across a damp UltraSOLV® Sponge','圖 8c：把清潔研磨墊（ScrubPAD™）沿著沾濕的 UltraSOLV® 無塵清潔海綿表面拉過。'],
  ['Fig 25: Dampened UltraSOLV™ Sponge wiping off deposition','圖 25：用沾濕的無塵清潔海綿（UltraSOLV™）擦除沉積物。'],
  ['Fig. 32: Unloading Diamond ScrubPAD™ onto UltraSOLV® Sponge','圖 32：把鑽石研磨墊（Diamond ScrubPAD™）上的沉積物轉到無塵清潔海綿（UltraSOLV®）上。'],
  ['Fig. 31A: Clean and unloaded Diamond ScrubPAD®','圖 31A：乾淨且已去除沉積物的鑽石研磨墊（Diamond ScrubPAD®）。'],
 ]){
  const out=await renderText(source,terms,()=>{throw new Error('verified photo caption went to inference');},{maintenanceContext:true});
  assert.equal(out.text,want);
  assert.equal(out.review,false);
 }
});


test('loaded, dry, reversed and assumed-liquid captions are not promoted to the new exact roles',async()=>{
 for(const source of [
  'Fig 25: DI water dampened UltraSOLV™ Sponge wiping off deposition',
  'Fig 25: Dry UltraSOLV™ Sponge wiping off deposition',
  'Fig 25: Dampened UltraSOLV™ Sponge wiping off deposition from a new tool',
  'Fig. 32: Unloading UltraSOLV® Sponge onto Diamond ScrubPAD™',
  'Fig. 32: Unloading Diamond ScrubPAD™ from UltraSOLV® Sponge',
  'Unloading Diamond ScrubPAD™ onto UltraSOLV® Sponge',
  'Fig. 31A: Clean and loaded Diamond ScrubPAD®',
 ]){
  const out=await resolve(source);
  assert.doesNotMatch(out.text,/擦除沉積物。|上的沉積物轉到|乾淨且已去除沉積物/u);
 }
});

test('identified waste collection, before-drying wipe and one-direction pad unloading stay separate',async()=>{
 const rows=[
  ['Unload the UltraSOLV™ HT7362 Sponge by rinsing out with DI water and wringing out into the HazMat container (See Fig 61 & 68)',
   /用去離子水（DI Water）沖洗無塵清潔海綿（UltraSOLV™ HT7362）。再把海綿擰出的液體收進有害廢棄物容器，清掉海綿上沾附的沉積物（見圖 61、68）。/u],
  ['Unload the UltraSOLV® HT7982 Sponge by moistening with DI water and ringing out into a HazMat container (See Fig 72)',
   /用去離子水（DI Water）沾濕無塵清潔海綿（UltraSOLV® HT7982）。再把海綿擰出的液體收進有害廢棄物容器，清掉海綿上沾附的沉積物（見圖 72）。/u],
  ['Before the area being scrubbed dries out, take the dampened UltraSOLV™ Sponge and wipe off deposition from the buffer lid (See Fig 51a)',
   /在刷洗區域變乾前，用沾濕的 UltraSOLV™ 無塵清潔海綿擦掉緩衝區上蓋的沉積物（見圖 51a）。/u],
  ['Unload the ScrubPAD™ of deposition by wiping the UltraSOLV® HT9287 Sponge with the ScrubPAD™ in one direction (See Fig 31, 32 & 33)',
   /用清潔研磨墊（ScrubPAD™）沿單一方向擦過無塵清潔海綿（UltraSOLV® HT9287），清掉墊上沾附的沉積物（見圖 31、32、33）。/u],
 ];
 for(const [source,expected] of rows){
  const out=await renderText(source,terms,()=>{throw new Error('closed operation went to inference');},{maintenanceContext:true});
  assert.match(out.text,expected);
  assert.equal(out.verifiedProcedure,true);
 }
});

test('exact procedure variants do not infer waste handling, change the liquid or reverse tools',async()=>{
 for(const source of [
  'Unload the UltraSOLV™ HT7362 Sponge by rinsing out with IPA and wringing out into the HazMat container',
  'Unload the UltraSOLV™ HT7362 Sponge by rinsing out with DI water and wringing out into the sink',
  'After the area being scrubbed dries out, take the dampened UltraSOLV™ Sponge and wipe off deposition from the buffer lid',
  'Before the area being scrubbed dries out, do not take the dampened UltraSOLV™ Sponge and wipe off deposition from the buffer lid',
  'Unload the ScrubPAD™ of deposition by wiping the ScrubPAD™ with the UltraSOLV® HT9287 Sponge in one direction',
  'Unload the ScrubPAD™ of deposition by wiping the UltraSOLV® HT9287 Sponge with the ScrubPAD™ in both directions',
 ]){
  const out=await resolve(source);
  assert.doesNotMatch(out.text,/收進有害廢棄物容器|在刷洗區域變乾前|沿單一方向擦過無塵清潔海綿/u);
 }
});

test('supply photo captions keep tool, surface, completed state, liquid and SKU without inference',async()=>{
 const rows=[
  ['UltraSOLV™ Sponge wiped away loosened deposition','已用 UltraSOLV™ 無塵清潔海綿擦掉鬆脫的沉積物'],
  ['UltraSOLV™ Sponge removing scrubbed deposition from e-chuck','用 UltraSOLV™ 無塵清潔海綿擦除靜電吸盤（e-chuck）上已刷鬆的沉積物'],
  ['UltraSOLV™ Sponge pre-wiping the hot plate','用 UltraSOLV™ 無塵清潔海綿先擦拭熱板'],
  ['UltraSOLV™ Sponge wiping deposition from chamber','用 UltraSOLV™ 無塵清潔海綿擦除 Chamber 內的沉積物'],
  ['UltraSOLV™ Swab cleaning stepper motor seals','用 UltraSOLV™ 無塵清潔棉棒清潔步進馬達的密封件'],
  ['UltraSOLV™ Swabs wiping guide pins','用 UltraSOLV™ 無塵清潔棉棒擦拭導銷'],
  ['UltraSOLV™ Sponge and ScrubPAD™ in DI water','放在去離子水中的 UltraSOLV™ 無塵清潔海綿和 ScrubPAD™ 研磨墊'],
  ['UltraSOLV™ Sponge and ScrubPAD™ into container of DI','將 UltraSOLV™ 無塵清潔海綿和 ScrubPAD™ 研磨墊放入盛有去離子水的容器'],
  ['HT9871 UltraSOLV™ Sponge and Diamond ScrubPAD™ in container of DI water','放在盛有去離子水的容器中的 HT9871 UltraSOLV™ 無塵清潔海綿和 Diamond ScrubPAD™ 鑽石研磨墊'],
  ['HT9872FC MiraSWAB™ clearing out openings on heater plate','用 HT9872FC MiraSWAB™ 清潔棉棒清除加熱板開口內的殘留物'],
  ['HT9873S MiraWIPE™ performing final wipe on all chamber parts','用 HT9873S MiraWIPE™ 高纖無塵布最後擦拭一遍 Chamber 的所有零件'],
  ['HT9874S Foamtec International MiraWIPE™ with IPA','搭配 IPA 使用的 HT9874S Foamtec International MiraWIPE™ 高纖無塵布'],
 ];
 for(const [caption,want] of rows){
  const result=await renderText('Fig 77b: '+caption,terms,()=>{throw Error('source role must not invoke model');},{maintenanceContext:true});
  assert.equal(result.text,'圖 77b：'+want+'。',caption);
  assert.equal(result.review,false);
 }
});

test('source role only: no inferred wetness, liquid, speed, new surface or negated action',async()=>{
 const {readComparisonFigureCaption}=await import('../src/supply-labels.mjs');
 for(const s of [
  'UltraSOLV Sponge did not wipe away loosened deposition',
  'UltraSOLV Sponge removing scrubbed deposition from witness coupon',
  'UltraSOLV Swab cleaning guide pins at 400 rpm',
  'UltraSOLV Sponge and ScrubPAD in tap water',
  'UltraSOLV Sponge and ScrubPAD removed from container of DI',
  'HT9874S MiraWIPE with acetone',
  'HT9873S MiraWIPE performing final wipe on some chamber parts',
 ])assert.equal(readComparisonFigureCaption(s),null,s);
});

test('wet-bench caption tail requires a complete known fragment in the same physical column',async()=>{
 const {isPdfCaptionContinuation}=await import('../src/pdf-grouping.mjs');
 const prior={text:'Fig 4 & 5: LAM POLY ETCH window assembly being cleaned on wet',x:258,y:410,w:75,h:10};
 const tail={text:'bench',x:258.2,y:398,w:30,h:10};
 assert.equal(isPdfCaptionContinuation(prior,tail),true);
 for(const b of [{...tail,x:270},{...tail,y:390},{...tail,text:'bench.'},{...tail,text:'bench inspection'}])
  assert.equal(isPdfCaptionContinuation(prior,b),false);
 assert.equal(isPdfCaptionContinuation({...prior,text:prior.text.replace('wet','dry')},tail),false);
});

test('pinned maintenance roles keep filename, remaining swabs, optional O-rings, all return parts and figure references',async()=>{
 const rows=[
  ['LAM 9287 POLY ETCH Wet Scrub PM 040626.docx','LAM 9287 POLY ETCH Wet Scrub PM 040626.docx'],
  ['Dampen the remaining HT9872FC MiraSWABS™ with IPA and proceed to wipe out all remaining o-ring grooves',
   '用 IPA 沾濕剩下的 HT9872FC MiraSWABS™ 超細纖維無塵清潔棉棒，再擦拭所有剩餘的 O 形環溝槽。'],
  ['Recommend removing and replacing all O-rings throughout LAM POLY ETCH Chamber',
   '建議拆下並更換 LAM POLY ETCH Chamber 內的所有 O 形環。'],
  ['When finished with complete chamber wipe down, use the remaining HT9873S MiraWIPES™ and wipe down ALL parts being placed back into chamber',
   '擦拭完整個 Chamber 後，用剩下的 HT9873S MiraWIPES™ 高纖無塵布擦拭所有要裝回 Chamber 的零件。'],
  ['Fig 4 & 5: LAM POLY ETCH window assembly being cleaned on wet bench',
   '圖 4、5：在濕式清洗工作台上清洗 LAM POLY ETCH 的視窗組件。'],
  ['Fig 6: LAM POLY ETCH clean window assembly','圖 6：已清潔的 LAM POLY ETCH 視窗組件。'],
 ];
 for(const [source,target] of rows){
  const r=await renderText(source,terms,()=>{throw Error('closed source role called model');},{maintenanceContext:true});
  assert.equal(r.text,target);assert.equal(r.review,false);
 }
});

test('do not learn unsupported variants of fixed Lam cleanup semantics',async()=>{
 const {renderCleaningGrammar}=await import('../src/supply-labels.mjs');
 for(const s of [
  'Dampen the remaining HT9872FC MiraSWABS™ with DI water and proceed to wipe out all remaining o-ring grooves',
  'Do not remove and replace all O-rings throughout LAM POLY ETCH Chamber',
  'Recommend removing and replacing some O-rings throughout LAM POLY ETCH Chamber',
  'Before complete chamber wipe down, use the remaining HT9873S MiraWIPES™ and wipe down ALL parts being placed back into chamber',
 ])assert.equal(renderCleaningGrammar(s),null);
});

test('complete wet scrub and OEM safety return keep all obligations in order without inference',async()=>{
 const wet='Take all the LAM OXIDE ETCH parts that are to be cleaned into Parts Clean Shop and, using the same technique as described above, proceed to take second HT9876D 600 Grit Diamond ScrubPAD™ and perform a wet scrub on all parts to be placed back into chamber (See Fig 4, 5 & 6)';
 const restart='Ensure to use additional MiraWIPES™ with IPA and WIPE DOWN ALL PARTS being placed back into LAM OXIDE ETCH Chamber. Using LAM’s safety guidelines and procedures bring LAM Oxide Etch Chamber back up to production';
 for(const [source,target] of [
  [wet,'將所有需要清洗的 LAM OXIDE ETCH 零件送到零件清洗區（Parts Clean Shop）。沿用上述方法，取第二片 HT9876D 600 Grit 鑽石研磨墊（Diamond ScrubPAD™），濕刷所有要裝回 Chamber 的零件（見圖 4、5、6）。'],
  [restart,'要裝回 LAM OXIDE ETCH Chamber 的零件，務必加用 MiraWIPES™ 高纖無塵布搭配 IPA，全部擦拭一遍。再依照 LAM 的安全規範和程序復機，使 LAM Oxide Etch Chamber 恢復生產。'],
 ]){
  const r=await renderText(source,terms,()=>{throw Error('verified compound role used inference');},{maintenanceContext:true});
  assert.equal(r.text,target);assert.equal(r.review,false);
 }
 const {renderCleaningGrammar}=await import('../src/supply-labels.mjs');
 for(const s of [
  wet.replace('all parts to be placed','some parts to be placed'),
  wet.replace('600 Grit','600 rpm'),
  wet.replace('second','optional'),
  wet.replace('4, 5 & 6','4, 5 &'),
  restart.replace('with IPA','without IPA'),
  restart.replace('Using LAM’s safety guidelines','Using no safety guidelines'),
  restart.replace('LAM Oxide Etch Chamber back','LAM Poly Etch Chamber back'),
 ])assert.equal(renderCleaningGrammar(s),null);
});

test('bounded figure wipe roles keep the tool, wetness, liquid, object and stage distinct',async()=>{
 const rules=[
  ['Wipe deposition with UltraSOLV™ Sponge','用 UltraSOLV™ 無塵清潔海綿擦除沉積物'],
  ['Protect the wafer chuck with clean room wipes','用無塵室擦拭布保護晶圓吸盤'],
  ['Wiping the scrubbed area with a damp UltraSOLV™ sponge to remove loosened residue','用沾濕的 UltraSOLV™ 無塵清潔海綿擦拭刷洗過的區域，清除已鬆脫的殘留物'],
  ['Wipe chamber with UltraSOLV™ Sponge','用 UltraSOLV™ 無塵清潔海綿擦拭 Chamber'],
  ['Use the MiraWIPE™ Wiper to wipe out the process chamber','用 MiraWIPE™ 高纖無塵布把製程 Chamber 擦拭乾淨'],
  ['Lightly dampened UltraSOLV™ Sponge preparing to wipe chamber','準備用稍微沾濕的 UltraSOLV™ 無塵清潔海綿擦拭 Chamber'],
  ['Pre-wipe chamber with UltraSOLV™ Sponge','先用 UltraSOLV™ 無塵清潔海綿擦拭 Chamber'],
  ['Wiping the scrub areas using the UltraSOLV™ Sponge','用 UltraSOLV™ 無塵清潔海綿擦拭刷洗過的區域'],
  ['Wipe-down VAT valve using UltraSOLV™ Sponge','用 UltraSOLV™ 無塵清潔海綿擦拭 VAT 閥'],
  ['MiraWIPES™ wiping VAT valve','用 MiraWIPES™ 高纖無塵布擦拭 VAT 閥'],
  ['Saturate MiraWIPES™ with IPA for initial wipe down','讓 MiraWIPES™ 高纖無塵布吸飽 IPA，供第一輪擦拭使用'],
  ['Taking remaining MiraWIPES™ and performing a FINAL WIPE PROCEDURE','取用剩下的 MiraWIPES™ 高纖無塵布，進行最後一道擦拭'],
  ['Applying fresh DI water to UltraSOLV™ Foam Wipe','將新的去離子水加到 UltraSOLV™ 泡棉擦拭片上'],
  ['Wiping heater plate with HT9873S MiraWIPE™ and alcohol','用 HT9873S MiraWIPE™ 高纖無塵布搭配酒精擦拭加熱板'],
  ['Use UltraSOLV™ Foam Swabs to wipe out deposition from manometer ports','用 UltraSOLV™ 泡棉清潔棉棒擦除壓力計接孔內的沉積物'],
  ['Dampen UltraSOLV™ Foam Wipe in DI water','用去離子水沾濕 UltraSOLV™ 泡棉擦拭片'],
  ['MiraWIPE™ with IPA wiping out seals','用 MiraWIPE™ 高纖無塵布搭配 IPA 擦拭密封件'],
  ['Use MiraWIPE™ with IPA for final tool wipe down','用 MiraWIPE™ 高纖無塵布搭配 IPA，對機台做最後一道擦拭'],
  ['Wipe entire chamber with IPA & MiraWIPES™ just prior to closing chamber lid','即將關上 Chamber 上蓋前，用 IPA 搭配 MiraWIPES™ 高纖無塵布擦拭整個 Chamber'],
 ];
 for(const [s,want] of rules){
  const actual=await renderText('Fig 72b: '+s,terms,()=>{throw Error('verified wipe caption called model');},{maintenanceContext:true});
  assert.equal(actual.text,'圖 72b：'+want+'。',s);
  assert.equal(actual.review,false,s);
 }
});
test('wipe-family grammar rejects unproved polarity, liquids, timing, targets and motion',async()=>{
 const {readComparisonFigureCaption}=await import('../src/supply-labels.mjs');
 for(const s of [
  'Do not wipe chamber with UltraSOLV Sponge',
  'Pre-wipe chamber with MiraWIPE Wiper',
  'Saturate MiraWIPES with DI water for initial wipe down',
  'Applying used DI water to UltraSOLV Foam Wipe',
  'Wiping heater plate with HT9873S MiraWIPE and IPA',
  'Use UltraSOLV Foam Swabs to wipe out deposition from process ports',
  'Wipe entire chamber with IPA & MiraWIPES just after closing chamber lid',
  'Inlet wiping areas throughout Top-to-Down & Back-to-Front manner, with focus on cleaning the plasma ignition head. Employ a rotating motion of the swab',
 ])assert.equal(readComparisonFigureCaption(s),null,s);
});

test('DI photo captions distinguish placement from inventories and retain printed grit, volume, time headings',async()=>{
 const rows=[
  ['Placing UltraSOLV™ Sponge and 400 Grit Diamond ScrubPAD™ into DI water','把 UltraSOLV™ 無塵清潔海綿與 400 Grit 鑽石研磨墊（Diamond ScrubPAD™）放入去離子水。'],
  ['ScrubPAD™ and UltraSOLV™ Sponge in container of DI','放在盛有去離子水的容器中的 ScrubPAD™ 研磨墊與 UltraSOLV™ 無塵清潔海綿。'],
  ['Foamtec products Diamond ScrubPADS™, sponge & DI water','Foamtec 產品：鑽石研磨墊（Diamond ScrubPADS™）、海綿及去離子水。'],
  ['400 Grit Diamond ScrubPAD™, sponge & 2.5 liters DI water Note Time:','400 Grit 鑽石研磨墊（Diamond ScrubPAD™）、海綿和去離子水（2.5 liters）。記下時間：'],
  ['Ensure chamber port areas are cleaned','確認 Chamber 各開口周圍已清潔。'],
 ];
 for(const [s,want] of rows){
  const a=await renderText('Fig 76b: '+s,terms,()=>{throw Error('caption called inference');},{maintenanceContext:true});
  assert.equal(a.text,'圖 76b：'+want,s);
 }
 const {readComparisonFigureCaption}=await import('../src/supply-labels.mjs');
 for(const s of [
  'Removing UltraSOLV Sponge and 400 Grit Diamond ScrubPAD from DI water',
  'ScrubPAD and UltraSOLV Sponge in container of IPA',
  'Foamtec products Diamond ScrubPADS, sponge & tap water',
  '400 Grit Diamond ScrubPAD, sponge & 2.5 gallons DI water Note Time:',
  'Ensure chamber port areas are not cleaned',
 ])assert.equal(readComparisonFigureCaption(s),null,s);
});

test('paired consumable preparation, unloading and placement follow the literal object and direction',async()=>{
 const rows=[
  ['Unload Diamond ScrubPAD™ onto UltraSOLV™ Sponge','把鑽石研磨墊（Diamond ScrubPAD™）上的沉積物轉到無塵清潔海綿（UltraSOLV™）上。'],
  ['Unloading the UltraSOLV™ Sponge with DI','用去離子水清除 UltraSOLV™ 無塵清潔海綿上的沉積物。'],
  ['Unloading the ScrubWRIGHT™ Pen','清除 ScrubWRIGHT™ 研磨筆上的沉積物。'],
  ['Lightly dampen 600 Grit ScrubPAD™ w/IPA','用 IPA 稍微沾濕 600 Grit ScrubPAD™ 研磨墊。'],
  ['Dampen HT9874 UltraSOLV™ Sponge in DI','用去離子水沾濕 HT9874 UltraSOLV™ 無塵清潔海綿。'],
  ['Applying alcohol to HT9873S MiraWIPE™','將酒精加到 HT9873S MiraWIPE™ 高纖無塵布上。'],
  ['MiraWIPES™ attached to FT984 handle, soaked w/IPA','裝在 FT984 握柄上、已浸透 IPA 的 MiraWIPES™ 高纖無塵布。'],
  ['Foamtec International products in small container of DI','放在盛有去離子水的小容器中的 Foamtec International 產品。'],
  ['PT9874 FirmWIPE™ being put into place','把 PT9874 FirmWIPE™ 放到位置上。'],
  ['PT9874 FirmWIPE™ being pulled out of place','把 PT9874 FirmWIPE™ 從放置處抽出。'],
 ];
 for(const [s,t] of rows){
  const result=await renderText('Fig 77b: '+s,terms,()=>{throw Error('caption called inference');},{maintenanceContext:true});
  assert.equal(result.text,'圖 77b：'+t,s);
  assert.equal(result.review,false,s);
 }
 const {readComparisonFigureCaption}=await import('../src/supply-labels.mjs');
 for(const s of [
  'Unload UltraSOLV Sponge onto Diamond ScrubPAD',
  'Unloading the UltraSOLV Sponge with IPA',
  'Lightly dampen 600 Grit ScrubPAD w/DI water',
  'Dampen HT9874 UltraSOLV Sponge in tap water',
  'Applying IPA to HT9873S MiraWIPE',
  'MiraWIPES detached from FT984 handle, soaked w/IPA',
  'Foamtec International products in small container of alcohol',
  'PT9874 FirmWIPE being pried out of place',
 ])assert.equal(readComparisonFigureCaption(s),null,s);
});

test('RPS inlet and outlet captions keep both directions but only the printed inlet has swab rotation and ignition-head focus',async()=>{
 const directions='wiping areas throughout Top-to-Down & Back-to-Front manner';
 const inlet='Fig 84: Inlet '+directions+', with focus on cleaning the plasma ignition head. Employ a rotating motion of the swab';
 const outlet='Fig 85: Outlet '+directions+'.';
 const top='From the top of the RPS unit. Use the swab to wipe throughout RPS unit top inlet and clean the plasma ignition head. Employ a rotating motion of the swab head while doing so.';
 const bottom='From the bottom of the RPS unit. Use the swab to wipe throughout RPS unit Outlet, employ a rotating motion of the swab head.';
 for(const [source,anchor,want] of [
  [inlet,top,'圖 84：由上往下、由後往前擦拭進氣口各處，重點是清潔電漿點火頭；擦拭時轉動棉棒頭。'],
  [outlet,bottom,'圖 85：由上往下、由後往前擦拭出氣口各處。'],
 ]){
  const r=await renderText(source,terms,()=>{throw new Error('verified RPS caption used inference');},
    {maintenanceContext:true,nativePageLines:[anchor,source]});
  assert.equal(r.text,want);
  assert.equal(r.review,false);
 }
 const noMatch=async(s,anchor)=>{
  const t=await renderText(s,terms,async x=>x,{nativePageLines:[anchor,s]});
  assert.doesNotMatch(t.text,/由上往下、由後往前擦拭[進出]氣口/u);
 };
 await noMatch(inlet,bottom); await noMatch(outlet,top);
 await noMatch(inlet.replace('Back-to-Front','Front-to-Back'),top);
 await noMatch(inlet.replace('rotating motion','do not rotate'),top);
});

test('cleaning figures distinguish the tool, equipment target, downwards motion, grit and residual moisture',async()=>{
 const rules=[
  ['Use the MiraSWABS™ to clean residue from holes in pump plate','用 MiraSWABS™ 超細纖維無塵清潔棉棒清除泵浦板孔內的殘留物。'],
  ['Saturated MiraSWABS™ removing film from hard to reach areas throughout hot plate','用浸透的 MiraSWABS™ 超細纖維無塵清潔棉棒清除熱板各處不易碰到的薄膜。'],
  ['ScrubPAD™ and UltraSOLV™ Sponge cleaning HDP dome','用 ScrubPAD™ 研磨墊和 UltraSOLV™ 無塵清潔海綿清潔 HDP 圓頂。'],
  ['Clean tight corners and edges using the Diamond ScrubTIP™','用鑽石研磨頭（Diamond ScrubTIP™）清潔狹窄的角落和邊緣。'],
  ['Use ScrubPAD™ to clean removable parts','用 ScrubPAD™ 研磨墊清潔可拆卸的零件。'],
  ['Fold Diamond ScrubPAD™ over and scrub a small area','把鑽石研磨墊（Diamond ScrubPAD™）折起，再刷洗一小塊區域。'],
  ['Lightly dampened 600 Grit Diamond ScrubPAD™ scrubbing chamber liner; keep slightly moist with DI water','用稍微沾濕的 600 Grit 鑽石研磨墊（Diamond ScrubPAD™）刷洗 Chamber 內襯；用去離子水保持微濕。'],
  ['FTPEN-6 scrubbing hard to reach areas and tight corners','用 FTPEN-6 刷洗不易碰到的區域和狹窄角落。'],
  ['Scrub down into the VAT valve using the Diamond ScrubPAD™','用鑽石研磨墊（Diamond ScrubPAD™）往下刷洗 VAT 閥內部。'],
  ['Use 1200 Grit Diamond ScrubTIPS™ to polish O-ring grooves','用 1200 Grit 鑽石研磨頭（Diamond ScrubTIPS™）拋磨 O 形環溝槽。'],
  ['Use UltraSOLV™ Swabs for O-ring grooves','用 UltraSOLV™ 無塵清潔棉棒清潔 O 形環溝槽。'],
 ];
 for(const [s,want] of rules){
  const r=await renderText('Fig 77b: '+s,terms,()=>{throw Error('caption called inference');},{maintenanceContext:true});
  assert.equal(r.text,'圖 77b：'+want,s);assert.equal(r.review,false);
 }
 const {readComparisonFigureCaption}=await import('../src/supply-labels.mjs');
 for(const s of [
  'Use the MiraSWABS to clean residue from holes in showerhead',
  'Saturated MiraSWABS removing oxide from hard to reach areas throughout hot plate',
  'Use ScrubPAD to clean nonremovable parts',
  'Do not fold Diamond ScrubPAD over and scrub a small area',
  'Lightly dampened 600 Grit Diamond ScrubPAD scrubbing chamber liner; keep slightly moist with IPA',
  'Scrub out of the VAT valve using the Diamond ScrubPAD',
  'Scrub into the VAT valve using the Diamond ScrubPAD',
  'Fold Diamond ScrubPAD over in half and scrub a small area',
  'Use 1200 rpm Diamond ScrubTIPS to polish O-ring grooves',
  'Use UltraSOLV Sponge for O-ring grooves',
 ])assert.equal(readComparisonFigureCaption(s),null,s);
});

test('recovered lithography figures preserve solvent, equipment, fastener order and printed roughness values',async()=>{
 const rows=[
  ['Wiping areas throughout Cleantrack Coater using MiraWIPE™ w/Acetone','用 MiraWIPE™ 高纖無塵布搭配丙酮擦拭 Cleantrack 塗佈機各處。'],
  ['Clean off developer residue using MiraWIPE™ w/DI water','用 MiraWIPE™ 高纖無塵布搭配去離子水，清除顯影劑殘留物。'],
  ['Developer residue on bowl assembly easily removed using MiraWIPE™ w/DI water','用 MiraWIPE™ 高纖無塵布搭配去離子水，即可輕鬆清除杯槽組件上的顯影劑殘留物。'],
  ['Use MiraWIPE™ to wipe out remaining areas of developer module','用 MiraWIPE™ 高纖無塵布把顯影模組其餘區域擦乾淨。'],
  ['Use MiraWIPE™ to wipe top & back of Developer Module panel','用 MiraWIPE™ 高纖無塵布擦拭顯影模組面板的上方與背面。'],
  ['MiraWIPE™ abrasion analysis after wiping surface with 8 & 14 Roughness Avg','用 MiraWIPE™ 高纖無塵布擦拭平均粗糙度為 8 與 14 的表面後，分析擦拭布的磨耗情形。'],
  ['Fab wiper abrasion analysis after wiping surface with 8 & 14 Roughness Avg','用廠內擦拭布擦拭平均粗糙度為 8 與 14 的表面後，分析擦拭布的磨耗情形。'],
  ['Fold MiraWIPE™ Under MiniMOP Head and Rotate Head to Hold MiraWIPE™ in Place','把 MiraWIPE™ 高纖無塵布折到 MiniMOP 工具頭下方，再轉動工具頭固定布料。'],
  ['MiraWIPE™ lightly dampened with IPA Firmly in place on MiniMOP head','用 IPA 稍微沾濕的 MiraWIPE™ 高纖無塵布已牢牢固定在 MiniMOP 工具頭上。'],
  ['MiniMOP w/MiraWIPE™ cleaning TEL Cleantrack BakeOven','用裝有 MiraWIPE™ 高纖無塵布的 MiniMOP 清潔 TEL Cleantrack 烘烤爐（BakeOven）。'],
  ['Lightly dampen HT9874 UltraSOLV™ Swab with DI Water','用去離子水稍微沾濕 HT9874 UltraSOLV™ 無塵清潔棉棒。'],
  ['Squeeze UltraSOLV™ Swab head with MiraWIPE™ to remove excess solvent','用 MiraWIPE™ 高纖無塵布擠壓 UltraSOLV™ 無塵清潔棉棒頭，去除多餘溶劑。'],
  ['Wipe BakeOven Stack area in a Top-Down, Back-Front manner using MiraWIPE™','用 MiraWIPE™ 高纖無塵布，由上往下、由後往前擦拭 BakeOven 烘烤爐的堆疊區域。'],
  ['Dampen UltraSOLV™ Sponge and Diamond ScrubPAD™ with DI','用去離子水沾濕 UltraSOLV™ 無塵清潔海綿與鑽石研磨墊（Diamond ScrubPAD™）。'],
  ['UltraSOLV™ Sponge wiping chamber plate & wall','用 UltraSOLV™ 無塵清潔海綿擦拭 Chamber 的板件和內壁。'],
  ['Dampened UltraSOLV™ Sponge wiping e-chuck','用沾濕的 UltraSOLV™ 無塵清潔海綿擦拭靜電吸盤（e-chuck）。'],
 ];
 for(const [s,want] of rows){
  const r=await renderText('Fig 75b: '+s,terms,()=>{throw Error('caption called inference');},{maintenanceContext:true});
  assert.equal(r.text,'圖 75b：'+want,s);assert.equal(r.review,false);
 }
 const {readComparisonFigureCaption}=await import('../src/supply-labels.mjs');
 for(const s of [
  'Wiping areas throughout Cleantrack Coater using MiraWIPE w/IPA',
  'Clean off developer residue using MiraWIPE w/acetone',
  'Use MiraWIPE to wipe the back & bottom of Developer Module panel',
  'MiraWIPE abrasion analysis before wiping surface with 8 & 14 Roughness Avg',
  'MiraWIPE abrasion analysis after wiping surface with 8 & 14 micrometers Roughness Avg',
  'MiraWIPE soaked with IPA Firmly in place on MiniMOP head',
  'Use UltraSOLV Swab head to squeeze MiraWIPE to remove excess solvent',
  'Wipe BakeOven Stack area in a Top-Down, Front-Back manner using MiraWIPE',
 ])assert.equal(readComparisonFigureCaption(s),null,s);
});

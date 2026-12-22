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

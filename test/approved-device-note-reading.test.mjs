import test from 'node:test';
import assert from 'node:assert/strict';
import {glossarySeed,parseGlossary,renderText} from '../src/core.mjs';

const terms=parseGlossary(glossarySeed);
test('known UI document roles retain step numbers, printed control IDs, exclusions and action order',async()=>{
 for(const [s,want] of [
  ['7.1.2 From the Main Menu select 6-Test Manager.','7.1.2 從主選單選擇「6-Test Manager」。'],
  ['7.2.3 From this screen select 8-Contamination and Temperature Control.','7.2.3 在這個畫面選擇「8-Contamination and Temperature Control」。'],
  ['7.3.5 Select 4-Monitor All Sensor Values.','7.3.5 選擇「4-Monitor All Sensor Values」。'],
  ['7.4.1 From the Main Menu, select 2- Batch Control and 1 – Define Batch.','7.4.1 從主選單先選「2- Batch Control」，再選「1 – Define Batch」。'],
  ['7.3.8 Select Exit 3 times to return to the Test Manager menu.','7.3.8 選擇「Exit」3 次，回到「Test Manager」選單。'],
  ['Machine Configuration – Machine Type should be: /300 – 78-Lens.','機台設定：機型欄位（Machine Type）應為「/300 – 78-Lens」。'],
  ['Shifted Measurement Scans – for all Layers other than Zero, click the Shifted Measurement Scans box, then click Apply.','偏移量測掃描（Shifted Measurement Scans）：除了 Zero 以外，所有 Layer 都勾選「Shifted Measurement Scans」，再按「Apply」。'],
  ['Section 6.9 of the ASML PASS 5500 Job Creation Manual.','請參閱《ASML PASS 5500 Job Creation Manual》第 6.9 節。'],
 ]){
  const r=await renderText(s,terms,()=>{throw Error('known UI notes must not call inference');});
  assert.equal(r.text,want,s);assert.equal(r.review,false);
 }
});
test('equipment counts and stated metrology limits remain exact, without a new setting',async()=>{
 for(const [s,want] of [
  ['This SOP is intended for general purpose use of the KLA P-7 Contact Profiler.','本 SOP 適用於 KLA P-7 接觸式輪廓儀的一般操作。'],
  ['c. X Scan Size: Total length of the scan, up to 110.5 mm.','c. X Scan Size（X 軸掃描長度）：整段掃描的長度，最長 110.5 mm。'],
  ['o 12.5 μm above/below contact point 0.144 Å resolution o 3.25 μm above/below contact point 0.039 Å resolution','o 接觸點上方／下方 12.5 μm，解析度 0.144 Å；o 接觸點上方／下方 3.25 μm，解析度 0.039 Å。'],
  ['General Description - The P5000 is a load locked system with 4 process chambers.','設備概述：P5000 採用 Load Lock，配有 4 個製程 Chamber。'],
 ]){
  const r=await renderText(s,terms,()=>{throw Error('known metrology note called inference');});
  assert.equal(r.text,want,s);assert.equal(r.review,false);
 }
});
test('literal BOM count, SKU, product class and equipment title remain independent',async()=>{
 for(const [s,want] of [
  ['• (2) HT9874B-1 FirmWIPE™ Disk Foam Plate','• (2) HT9874B-1 FirmWIPE™ 圓形泡棉板'],
  ['• (1) AN-DOME8P Document Application Note','• (1) AN-DOME8P 應用說明文件'],
  ['LAM POLY ETCH PM Kit','LAM POLY ETCH PM 套件'],
  ['AMAT Producer® Heater PM Kit','AMAT Producer® 加熱器 PM 套件'],
  ['AMAT ENDURA® CVD/ PVD TiN DEPOSITION','AMAT ENDURA® CVD/ PVD TiN 沉積'],
 ]){
  const r=await renderText(s,terms,()=>{throw Error('known parts label called inference');});
  assert.equal(r.text,want,s);assert.equal(r.review,false);
 }
});
test('ambiguous command, changed number-role binding and different procedure do not auto-promote',async()=>{
 let calls=0;
 for(const s of [
  '7.1.2 From the Main Menu select 8-Test Manager.',
  '7.2.3 From this screen select 8-Contamination and Temperature Control, then apply changes.',
  '7.3.8 Select Exit until the Test Manager menu closes.',
  'Shifted Measurement Scans – including Zero, click the Shifted Measurement Scans box, then click Apply.',
  '3-Shut-Down (Full) and select Start 2-Start-Up (Full) and select Start',
  'c. X Scan Size: Total length of the scan, up to 110.5 V.',
 ]){
  const r=await renderText(s,terms,async t=>{calls++;return t;});
  assert.ok(r.review||r.untranslated,s);
 }
 assert.ok(calls>=6);
});

test('full reset labels require the complete adjacent first-user instruction before rendering either Start action',async()=>{
 const lines=[
  '6.1.4 The first person to use the tool should do a Full Shutdown and then a Full Startup',
  'to clear out any errors in the system.',
  '1-Start-Up/ Shut-Down',
  '3-Shut-Down (Full) and select Start 2-Start-Up (Full) and select Start',
 ];
 const results=[
  '6.1.4 第一位使用機台的人應先完整關機，再完整啟動，',
  '以清除系統中的錯誤。',
  '1-Start-Up/ Shut-Down（啟停）',
  '選擇「3-Shut-Down (Full)」並按「Start」，再選擇「2-Start-Up (Full)」並按「Start」。',
 ];
 for(const [i,s] of lines.entries()){
  const r=await renderText(s,terms,()=>{throw Error('exact reset note called inference');},{nativePageLines:lines});
  assert.equal(r.text,results[i]);assert.equal(r.review,false);
 }
 for(const context of [
  lines.slice(1),
  [lines[0].replace('first person','last person'),...lines.slice(1)],
  [lines[0].replace('should do','should not do'),...lines.slice(1)],
  [lines[0].replace('Full Shutdown and then a Full Startup','Full Startup and then a Full Shutdown'),...lines.slice(1)],
  [...lines.slice(0,3),lines[3].replace('3-Shut-Down','1-Shut-Down')],
  [...lines.slice(0,3),'2-Start-Up (Full) and select Start 3-Shut-Down (Full) and select Start'],
  [lines[0],lines[1],lines[2],'Do not select Start.',lines[3]],
  ['Do not select Start.',...lines],
  [...lines,...lines],
 ]){
  const raw=context.at(-1);let calls=0;
  const r=await renderText(raw,terms,async s=>{calls++;return s;},{nativePageLines:context});
  assert.ok(calls>0,raw);assert.ok(r.review||r.untranslated,raw);
 }
});

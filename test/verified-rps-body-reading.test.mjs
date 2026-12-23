import test from 'node:test';
import assert from 'node:assert/strict';
import {renderText,parseGlossary,glossarySeed} from '../src/core.mjs';

const terms=parseGlossary(glossarySeed);
const inlet='From the top of the RPS unit. Utilize lightly dampened HT9874 RPS29 Flexible Tips Swab w/DI Water and begin to wipe throughout RPS unit top inlet in a Top- to-Down and focusing on cleaning the plasma ignition head at the bottom of the tube. Employ a rotating motion of the swab head while doing so.';
const outlet='From the bottom of the RPS unit. Utilize lightly dampened HT9874 RPS29 Flexible Tips Swab w/DI Water and begin to wipe throughout RPS unit Outlet in a Top-to-bottom, employ a rotating motion of the swab head while doing so.';
const thread='Gently place a string of the lightly dampened HT9874 RPS29 Linear MiraWIPE® sponge w/DI Water on the inlet of the RPS unit. Employ an air gun to direct the string from one end to the other, preparing it for the cleaning process.';
const final='Execute the final cleaning step using the HT9874 RPS29 MiraWIPE® w/string.';
test('RPS body roles preserve access side versus wipe axis, rotation, ignition head and distinct string roles',async()=>{
 const fixtures=[
   [inlet,'從 RPS 模組上方操作。用去離子水稍微沾濕 HT9874 RPS29 可彎式清潔棉棒，從上往下擦拭頂部入口內部，重點清潔管底的電漿點火頭。擦拭時旋轉棉棒頭。',
    'Fig 6: Inlet wiping areas throughout Top-to-Down & Back-to-Front manner, with focus on cleaning the plasma ignition head. Employ a rotating motion of the swab'],
   [outlet,'從 RPS 模組下方操作。用去離子水稍微沾濕 HT9874 RPS29 可彎式清潔棉棒，從上往下擦拭出口內部。擦拭時旋轉棉棒頭。',
    'Step 9:'],
   [thread,'用去離子水稍微沾濕 HT9874 RPS29 Linear MiraWIPE® 條形清潔海綿，再把引繩輕放到 RPS 模組入口。用吹氣槍把引繩從一端送到另一端，為後續清潔做準備。',
    'Step 10:'],
   [final,'使用 HT9874 RPS29 MiraWIPE® 帶繩高纖無塵布進行最後一道清潔。',
    'Position the MiraWIPE® w/string at the RPS unit’s inlet.'],
 ];
 for(const [source,expected,next] of fixtures){
   const r=await renderText(source,terms,()=>assert.fail('exact RPS body tried inference'),{maintenanceContext:true,nativePageLines:['Step 6:',source,next,'Off-site travel requires supervisor approval.']});
   assert.equal(r.text,expected);
   assert.equal(r.review,false);
 }
});
test('no automatic RPS role for wrong axis, negation, swapped equipment side, liquid, context or threading motion',async()=>{
 for(const [source,lines] of [
   [inlet.replace('Top- to-Down','Back-to-Front'),null],[inlet.replace('top inlet','outlet'),null],
   [outlet.replace('From the bottom','From the top'),null],[outlet.replace('Top-to-bottom','Bottom-to-top'),null],
   [outlet.replace('employ a rotating motion','avoid a rotating motion'),null],
   [thread.replace('w/DI Water','w/IPA'),null],[thread.replace('direct the string from one end to the other','direct the string from inlet to a blocked endpoint'),null],
   [final.replace('w/string','without a string'),null],
   [inlet,['Note:',inlet]],[inlet,['Step 8:',inlet,'Step 9:',inlet]],
 ]){
   let calls=0;
   const r=await renderText(source,terms,async text=>{calls++;return text;},{maintenanceContext:true,nativePageLines:lines??['Step 6:',source]});
   assert.ok(calls>0,source);
   assert.notEqual(r.verifiedProcedure,true,source);
 }
});


test('precisely understood RPS wording remains correct Chinese but explicitly unresolved under a same-role restriction',async()=>{
 const related=[
   [final,'Do not use a string for the final clean.'],
   [outlet,'Do not rotate the swab head while wiping the RPS outlet.'],
   [inlet,'Do not wipe throughout the RPS inlet.'],
   [thread,'Use of the air gun requires supervisor approval.'],
   [thread,'The air gun is not permitted for threading.'],
   [thread,'The air gun may only be used after approval.'],
   [thread,'The air gun is to be used only with permission.'],
   [thread,'An air gun is not to be used for this thread.'],
   [thread,'Use of an air gun is conditional on supervisor clearance.'],
   [thread,'Threading with the air gun is restricted until the guard is inspected.'],
   [thread,'RPS threading may only proceed after that supervisor signs off.'],
   [outlet,'Rotation of the swab head is not allowed for this procedure.'],
 ];
 for(const [source,restriction] of related){
  const good=await renderText(source,terms,()=>assert.fail('known reading went to inference'),{nativePageLines:['Step 5:',source]});
  for(const nativePageLines of [[restriction,'Step 5:',source],['Step 5:',source,restriction]]){
   const draft=await renderText(source,terms,()=>assert.fail('sharp literal review should not use a guessed tool name'),{nativePageLines});
   assert.equal(draft.text,good.text,restriction);
   assert.equal(draft.review,true,restriction);
   assert.equal(draft.untranslated,false,restriction);
   assert.equal(draft.issue,'source-context-conflict',restriction);
   assert.notEqual(draft.verifiedProcedure,true,restriction);
  }
 }
});

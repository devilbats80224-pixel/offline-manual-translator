import test from 'node:test';import assert from 'node:assert/strict';
import {readPublisherExtendedCleaning as read} from '../src/publisher-extended-cleaning-relations.mjs';
import {renderText,verifySavedProcedure} from '../src/core.mjs';import {translationIssues} from '../src/translation-quality.mjs';
const pad='Use the HT4512PS-10 ScrubPAD to clean the chamber lid and the opposing sealing surface in the same manner. Do not scrub the showerhead if left in place during the clean. Use the HT4513PDS-10 ScrubPAD for stubborn deposits and to reduce cleaning time on the lid and opposing sealing surface';
const rolled='In order to effectively reach into the holes around the DPS® Chamber, roll up the 800 Grit Diamond ScrubPAD. Insert the rolled up ScrubPAD and continue to twist while pulling the ScrubPAD in and out of the hole. This will help remove the accumulated deposition from within the holes (See Fig 16)';
const belt='ENSURE TO ROTATE THE 360 GRIT ScrubBELT™ AROUND THE ScrubWRIGHT™ PEN AS YOU SCRUB TO PREVENT STRAINING A SINGLE AREA ON THE ScrubBELT™ CAUSING IT TO WEAR AND BREAK.';
test('preserve printed pad negative, twist and pull movement, rotate belt across surface',async()=>{
 for(const [s,p]of [[pad,/HT4512PS-10.*未拆下.*不得刷洗.*HT4513PDS-10/u],[rolled,/DPS®.*800 Grit.*插入孔內.*持續轉動.*來回抽動.*16/u],[belt,/360 GRIT.*單一區域.*磨損及斷裂/u]]){
  const ctx={maintenanceContext:true,nativePageLines:[s]},r=await renderText(s,new Map(),()=>assert.fail('unexpected model'),ctx);assert.match(r.text,p);assert.deepEqual(translationIssues(s,r.text,true),[]);assert.equal(await verifySavedProcedure(s,r.text,new Map(),ctx),true);
 }
 assert.equal(read(pad.replace('Do not scrub','Scrub'),{}),null);assert.equal(read(rolled.replace('twist while pulling','hold still'),{}),null);
});

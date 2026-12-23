import test from 'node:test';import assert from 'node:assert/strict';import {readPublisherCoaterCleaning as read} from '../src/publisher-coater-cleaning-relations.mjs';import {renderText,verifySavedProcedure} from '../src/core.mjs';import {translationIssues} from '../src/translation-quality.mjs';
const direction='Starting with Top-to-Down, Back-to-Front manner, carefully wipe all areas of BakeOven Stack using MiraWIPE lightly dampened with DI Water. Refold and Replace MiraWIPE as necessary';
const solvent='Carefully remove Coater Nozzles and place over folded HT5790S MiraWIPE and carefully rinse Nozzle Head with acetone. Repeat for each nozzle in Coater assembly';
const critical='Following same procedure as above; Lightly Dampen HT1716 UltraSOLV 12” Swab with DI Water and proceed to carefully clean critical wafer contact points on PRA end-effectors';
test('exact coater chemistry, oven direction and critical wafer contacts',async()=>{
 for(const [s,p] of [[direction,/由上到下、由後往前.*少量去離子水.*更換/u],[solvent,/拆下.*HT5790S.*丙酮.*每個噴嘴/u],[critical,/少量去離子水.*HT1716.*12”.*PRA.*晶圓接觸點/u]]){
  const ctx={maintenanceContext:true,nativePageLines:[s]},r=await renderText(s,new Map(),()=>assert.fail('unexpected model'),ctx);assert.match(r.text,p);assert.deepEqual(translationIssues(s,r.text,true),[]);assert.equal(await verifySavedProcedure(s,r.text,new Map(),ctx),true);
 }
 assert.equal(read(direction.replace('Back-to-Front','Front-to-Back'),{}),null);assert.equal(read(solvent.replace('acetone','IPA'),{}),null);
});

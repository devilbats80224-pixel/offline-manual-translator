import {test} from 'node:test';
import assert from 'node:assert/strict';
import {renderText,parseGlossary,glossarySeed} from '../src/core.mjs';
import {readMaintenanceHeading} from '../src/maintenance-headings.mjs';
import {readCleaningCaption} from '../src/supply-labels.mjs';
const terms=parseGlossary(glossarySeed);
const forbidden=()=>assert.fail('recognized sentence should not use the model');

test('CVD/PVD lid and cover maintenance headings retain named process and continuation',async()=>{
 for(const [source,target] of [
  ["PVD Cover Cleaning PM Procedure (Cont'd):",'PVD 外蓋清潔保養流程（續）：'],
  ['CVD / PVD Lid Clean PM Procedure','CVD / PVD 上蓋清潔保養流程']
 ]){
  assert.equal(readMaintenanceHeading(source),target);
  assert.equal((await renderText(source,terms,forbidden)).text,target);
 }
 for(const other of ['Lid Clean PM Procedure','CVD Lid Inspection PM Procedure','PVD Lid Clean PM Procedure only after venting'])assert.equal(readMaintenanceHeading(other),null);
});

test('abrasive caption keeps the relative grit number and goal without supplying an unprinted grade or process',async()=>{
 const r=await renderText('Fig. 12: For a smoother finish, use a higher grit number.',terms,forbidden,{maintenanceContext:true});
 assert.equal(r.text,'圖 12：若要讓表面更平滑，請使用號數較高的研磨材。');
 for(const other of ['For a smoother finish, use a lower grit number','For a stronger bond, use a higher grit number','For a smoother finish, use a higher grit number unless the lid is coated'])assert.equal(readCleaningCaption(other),null);
});

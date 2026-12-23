import test from 'node:test';import assert from 'node:assert/strict';
import {readPublisherVatMaintenance as read} from '../src/publisher-vat-maintenance-relations.mjs';
import {renderText,verifySavedProcedure} from '../src/core.mjs';
import {translationIssues} from '../src/translation-quality.mjs';
const direction='Take a DI water dampened HT4754 UltraSOLV® Sponge and proceed to reach into VAT valve from top and bottom to thoroughly wipe out the VAT valve (See Fig 4)';
const protect='In order to protect turbo pump during the VAT valve PM, take the PT1234 FirmWIPE® Disk and properly place over pump (See Fig 5 & 6)';
const remove='REACH INTO VAT VALVE AND REMOVE PT1234 FIRMWIPE® DISK THAT WAS PUT INTO PLACE TO PROTECT THE TURBO PUMP (SEE FIG 7)';
const grit='Dampen the 280 Grit Diamond and 800 Grit Diamond ScrubTIPS® with DI water and proceed to scrub all hard to reach tight corners and edges (See Fig 8 & 9)';
const parts=['THIS PORTION OF THE CLEAN IS CRITICAL FOR AN EFFECTIVE TOOL RECOVERY. AS','FINAL IPA WIPE NEARS COMPLETION, USE MORE AND MORE FRESH MIRAWIPES® TO REDUCE CHANCES OF INTRODUCING PARTICLES BACK','INTO THE CHAMBER'];
test('printed VAT direction, pump cover sequence and exact abrasives',async()=>{
 for(const [s,p] of [[direction,/去離子水.*HT4754.*上方與下方.*VAT/],[protect,/PT1234.*幫浦上方.*5 & 6/],[remove,/取出.*保護.*PT1234.*7/],[grit,/去離子水.*280 Grit.*800 Grit.*8 & 9/],[grit.replace('800 Grit','1350 Grit'),/1350 Grit/]]){
  const ctx={maintenanceContext:true,nativePageLines:[s]},r=await renderText(s,new Map(),()=>assert.fail('unexpected model'),ctx);
  assert.match(r.text,p);assert.deepEqual(translationIssues(s,r.text,true),[]);assert.equal(await verifySavedProcedure(s,r.text,new Map(),ctx),true);
 }
 assert.equal(read(direction.replace('top and bottom','bottom only'),{}),null);
 assert.equal(read(protect.replace('turbo pump','another component'),{}),null);
});
test('split final IPA warning requires exact adjacent lines and preserves direction',()=>{
 assert.match(read(parts[0],{next:parts[1],next2:parts[2]}),/復機/);
 assert.match(read(parts[1],{prev:parts[0],next:parts[2]}),/IPA.*再次帶入$/);
 assert.match(read(parts[2],{prev:parts[1],prev2:parts[0]}),/腔室/);
 assert.equal(read(parts[1],{prev:'different warning',next:parts[2]}),null);
});

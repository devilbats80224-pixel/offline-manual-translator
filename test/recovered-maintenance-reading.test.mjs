import {test} from 'node:test';
import assert from 'node:assert/strict';
import {recoveredMaintenanceReading} from '../src/recovered-maintenance-reading.mjs';
import {screenReading} from '../src/upload-coverage.mjs';
import {screenClosedSourceOnlyDraft} from '../src/source-semantic-group.mjs';
test('general recovered heading forms preserve the full printed section ID and continuation',()=>{
 assert.deepEqual(recoveredMaintenanceReading('2.1 Preparation (Continued):'),{role:'heading',text:'2.1 準備工作（續）：'});
 for(const s of ['4.0 Cleaning Process (Continued) with IPA','2.1 Prepara\ufffdon','2.1 Test','Vacuum Chamber Preventive Maintenance Procedure to Wet Clean Unknown Modules'])assert.equal(recoveredMaintenanceReading(s),null);
});
test('new full operation variants preserve numbers, components, material and both printed directions',()=>{
 const a='Deposition Removal: After 20 mins to 2 hours, remove the ESC cover and use the 3 MiraSATS® to clean any loosened deposition from the ESC.';
 const r=recoveredMaintenanceReading(a);
 assert.match(r.text,/20 mins 至 2 hours.*3 張 MiraSATS®/u);
 assert.equal(screenReading(a,r.text,{maintenance:true}).state,'reading-screen-clear');
 assert.equal(screenClosedSourceOnlyDraft(a,r.text,{maintenance:true}),true);
 const b='Load Lock Area Cleaning: Wipedown load lock area with a MiraSAT® (HT5790S100) using proper HPM wiping techniques, bottom-to-top, front-to-back.';
 const q=recoveredMaintenanceReading(b);assert.match(q.text,/由下到上、由前到後/u);assert.equal(screenClosedSourceOnlyDraft(b,q.text,{maintenance:true}),true);
 assert.equal(recoveredMaintenanceReading(b.replace('front-to-back','unknown direction')),null);
 assert.equal(recoveredMaintenanceReading(a.replace('the ESC.','the chamber.')),null);
});

import {screenRecoveredStructuredSourceOnlyDraft} from '../src/source-semantic-group.mjs';
test('structured complete operations do not require false paragraph heuristics or waive exact material, number and condition screens',()=>{
 const a='4.7 Lid Cleaning (Continued): After the lid has been fully cleaned, perform a final wipe down using the HT5790S-EHS MiraSAT™ MiraWIPE®. Continue wiping the lid surfaces with fresh MiraSAT™ wipes until no visible residue remains on the wipe. This ensures the lid is free of contaminants and ready for reassembly.';
 const r=recoveredMaintenanceReading(a);assert.ok(r?.text);assert.match(r.text,/4\.7.*上蓋.*直到.*殘留物.*重新組裝/u);
 assert.equal(screenRecoveredStructuredSourceOnlyDraft(a,r.text,{maintenance:true}),true);
 for(const t of [r.text.replace('4.7','4.8'),r.text.replace('直到','不必'),r.text.replace('HT5790S-EHS','HT5790S'),r.text.replace('重新組裝','再次刷洗')])assert.equal(screenRecoveredStructuredSourceOnlyDraft(a,t,{maintenance:true}),false);
 assert.equal(recoveredMaintenanceReading(a.replace('lid surfaces','chamber surfaces')),null);
 const field='Model: AMAT PVD TxZ Chamber Process Residue: Process-induced residue from PVD process Vacuum Chamber Component: Chamber, Lid, Gas Box, Electrostatic Chuck (ESC)';
 const d=recoveredMaintenanceReading(field);assert.match(d.text,/AMAT PVD TxZ Chamber.*PVD製程.*靜電吸盤/u);
 assert.equal(screenRecoveredStructuredSourceOnlyDraft(field,d.text,{maintenance:true}),true);
 assert.equal(recoveredMaintenanceReading(field.replace('from PVD process','from etch process')),null);
});

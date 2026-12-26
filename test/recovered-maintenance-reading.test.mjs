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

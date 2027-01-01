import test from 'node:test';import assert from 'node:assert/strict';
import {readApprovedDomainRelation,canonicalMiraWipeReading} from '../src/approved-domain-relations.mjs';
import {readAcceptedPageAssociation} from '../src/reviewed-accepted-page-associations.mjs';
import {projectRequiredTerminology} from '../src/required-chamber-terminology.mjs';
import {printedNumericInvariant} from '../src/printed-literal-policy.mjs';
import {exactBrandOrder} from '../src/whole-source-operational-screen.mjs';
const edition='47ebfb3224f0748255fbe6187fd5daa26be55b5535c892d8fcaee0adb8b9abef';
const objective='TO EFFECTIVELY PM THE APPLIED MATERIALS®* ENDURA® PVD DEGAS CHAMBER 1ST GENERATION HEATER IN A TIMELY AND EFFECTIVE MANNER WHILE IMPROVING TOOL RECOVERY AND EXTENDING THE MEAN TIME BETWEEN CLEANS (MTBC)';
const interval='Interval: PM Degas Chamber every 6 days (~1200 wafers)',title='AMAT ENDURA® Degas Chamber PM';
test('actual Fo07 source roles canonicalize generation ordinal, Degas and days without changing equipment or quantities',()=>{
 const lines=['AMAT ENDURA®* PVD DEGAS CHAMBER 1ST GENERATION HEATER','OBJECTIVE:',objective,'Vacuum Chamber:','Applied Materials® Endura® PVD','2+ hours using DI water & IPA with 150+ wipes','Recovery time: 24 to 48 Hours',interval,'New Procedure:','1 hour using DI water & IPA with Diamond ScrubPAD, MiraWIPE® and MiraSWABS® Recovery time: 24 Hours New Procedure Interval Example: ABLE TO EXTEND CHAMBER PM OUT 14+DAYS (3000+WAFERS)','Vacuum Chamber Products:',title,'(1) HT9423 CushionPAD 24” X 24” (Not Shown) (2) HT4536D-10 360 Grit Diamond ScrubPAD (1) HT4536DW-1 360 Grit Diamond ScrubBELT®','(1) FTPEN-1 ScrubWRIGHT™ PEN'];
 const ctx={maintenanceContext:true,documentMaintenanceContext:true};
 for(const [source,hash] of [[objective,'41fe42434e1bd8ce6c44d04aacba60fe6ce07ab798fb568987dc586d2b0e2883'],[interval,'5e32454756473e41fc8f44902d359f00d8bf986f7d6b045d6aa8058324aa554a'],[title,'9be11d43569959e46b5bec3e2c1401c236792c6c6711ca06dcf746788a4f018a']]){
  const approved=readAcceptedPageAssociation({edition,page:1,kind:'body',source});assert.equal(approved.targetSHA,hash);
  const raw=readApprovedDomainRelation(source,lines,ctx),target=projectRequiredTerminology(source,raw,new Map());
  assert.equal(target?.toLowerCase(),approved.translation.toLowerCase());assert.ok(printedNumericInvariant(source,target).exact);assert.ok(exactBrandOrder(source,target));
 }
 assert.equal(readApprovedDomainRelation(objective,[objective],ctx),null);
 const changed=interval.replace('6 days','8 days').replace('1200','1500');assert.equal(readApprovedDomainRelation(changed,[changed],ctx),'週期：除氣腔室每 8 天保養一次（約 1500 片晶圓）。');
});

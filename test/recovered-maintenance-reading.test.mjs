import {test} from 'node:test';
import assert from 'node:assert/strict';
import {recoveredMaintenanceReading,recoveredMaintenanceStructuredFieldLabels} from '../src/recovered-maintenance-reading.mjs';
import {screenReading} from '../src/upload-coverage.mjs';
import {screenClosedSourceOnlyDraft} from '../src/source-semantic-group.mjs';
test('general recovered heading forms preserve the full printed section ID and continuation',()=>{
 assert.deepEqual(recoveredMaintenanceReading('2.1 Preparation (Continued):'),{role:'heading',text:'2.1 準備工作（續）：'});
 for(const s of ['4.0 Cleaning Process (Continued) with IPA','2.1 Prepara\ufffdon','2.1 Test','Vacuum Chamber Preventive Maintenance Procedure to Wet Clean Unknown Modules'])assert.equal(recoveredMaintenanceReading(s),null);
});
test('new full operation variants preserve numbers, components, material and both printed directions',()=>{
 const a='Deposition Removal: After 20 mins to 2 hours, remove the ESC cover and use the 3 MiraSATS® to clean any loosened deposition from the ESC.';
 const r=recoveredMaintenanceReading(a);
 assert.match(r.text,/20 分鐘 至 2 小時.*3 張 MiraSATS®/u);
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
test('full grouped procedure grammar preserves a printed header, material and exclusive surface condition',()=>{
 const s='5.2 Lid Cleaning: Use the same 360 Diamond ScrubPAD® for cleaning the lid that was used for the chamber portion. The 360 Diamond ScrubPAD® must ONLY be used on NON-VACUUM sealing surfaces, specifically the vertical surfaces of the lid.';
 const r=recoveredMaintenanceReading(s);assert.match(r.text,/5\.2.*360.*僅可用於非真空密封表面.*垂直表面/u);
 assert.equal(screenRecoveredStructuredSourceOnlyDraft(s,r.text,{maintenance:true}),true);
 assert.equal(screenRecoveredStructuredSourceOnlyDraft(s,r.text.replace('非真空','真空'),{maintenance:true}),false);
 assert.equal(recoveredMaintenanceReading(s.replace('NON-VACUUM','VACUUM')),null);
 const first=s.slice(0,s.indexOf(' for the chamber portion'));
 assert.equal(recoveredMaintenanceReading(first),null);
});
test('the complete polymer sentence requires the explicit DI Water and visible adhesion condition',()=>{
 const s='6.1 Chamber Cleaning(Continued): When using a damp Diamond ScrubPAD® on chamber surfaces, note that loosened polymer deposition will remain adhered to the wall—even on vertical surfaces—without dripping into the chamber. This swirl-patterned polymer residue is a clear indication that the Diamond ScrubPAD® is correctly saturated with DI Water.';
 const a=recoveredMaintenanceReading(s);assert.match(a.text,/6\.1.*垂直表面.*不會滴入腔室.*去離子水/u);
 assert.equal(screenRecoveredStructuredSourceOnlyDraft(s,a.text,{maintenance:true}),true);
 assert.equal(recoveredMaintenanceReading(s.replace('DI Water.','DI')),null);
 assert.equal(recoveredMaintenanceReading(s.replace('without dripping','while dripping')),null);
 assert.equal(screenRecoveredStructuredSourceOnlyDraft(s,a.text.replace('不會滴入','會滴入'),{maintenance:true}),false);
});

test('actual complete TEL and AMAT structured headings use current vacuum chamber/component roles and exact original pins',async()=>{
 const {boundedSourceSHA256:H}=await import('../src/bounded-source-sha.mjs'),{reviewedReconstructedSingle}=await import('../src/reviewed-reconstructed-reading.mjs'),{currentCatalogueReadingTargets,currentCatalogueReadingPins}=await import('../src/reviewed-reconstructed-reading-pins.mjs'),{translationIssues}=await import('../src/translation-quality.mjs'),{screenReading}=await import('../src/upload-coverage.mjs'),{printedNumericInvariant}=await import('../src/printed-literal-policy.mjs'),{admitsDomainSentence}=await import('../src/domain-candidate-admission.mjs');
 const rows=[
 ['Model: TEL OXS ETCH Process Residue: Process-induced residue from etch process Vacuum Chamber Component: Electrostatic Chuck (ESC)','機型：TEL OXS ETCH；製程殘留物：蝕刻製程產生的殘留物；真空腔室零組件：靜電吸盤（ESC）。','74e5101041acbe79c79ffbb571f20b04756fec4f42e5b6223520d47c49321e03',1,11,'a10450e47a5eb4b5576be93e5da0c4c33a88078b18d222e3e18d9b45e309d949','9b9623820f01c15c4e95ce6c89e38b185ecfee7bbb5f6a787ec4398f13145d72','a22ca6a620aeecc5711a6915b3c51fd3abf33195d6d21dddb79072bdc9109d79'],
 ['Model: AMAT PVD TxZ Chamber Process Residue: Process-induced residue from PVD process Vacuum Chamber Component: Chamber, Lid, Gas Box, Electrostatic Chuck (ESC)','機型：AMAT PVD TxZ Chamber；製程殘留物：PVD製程產生的殘留物；真空腔室零組件：腔室、上蓋、氣體箱、靜電吸盤（ESC）。','6b257c08507a149d252142216543f372a3c835b7af2f9fb9fba6625834a596e7',2,5,'4c09aa3791153d06104b9c6f75e358153e5abf39825dc73c8c366d27d4e495c1','60d7037b42b49bfae2c54ef5e40f5e8444483af18635c66f50b59ede3fa4edfa','3931c53370c0ff8d93a4cde5e91efc0377c5d9ce92fe8ad0cc83df042ae99e60']];
 for(const [source,target,edition,page,ordinal,originalSourceSHA,sourceSHA,targetSHA] of rows){
  assert.equal(H(source),sourceSHA);assert.equal(H(target),targetSHA);
  assert.deepEqual(recoveredMaintenanceReading(source),{role:'heading',text:target});const r=reviewedReconstructedSingle({edition,page,ordinal,originalSourceSHA,source});assert.ok(r);assert.equal(r.targetSHA,targetSHA);assert.equal(r.paintAuthority,false);assert.equal(r.automaticStore,false);
  assert.deepEqual(translationIssues(source,target,true),[]);assert.equal(screenReading(source,target,{maintenance:true}).state,'reading-screen-clear');assert.ok(printedNumericInvariant(source,target).exact&&admitsDomainSentence(source,target));
  assert.deepEqual(recoveredMaintenanceStructuredFieldLabels(source,target),[{sourceLabel:'Model:',targetLabel:'機型：'},{sourceLabel:'Process Residue:',targetLabel:'製程殘留物：'},{sourceLabel:'Vacuum Chamber Component:',targetLabel:'真空腔室零組件：'}]);
  for(const wrong of [target.replace('真空腔室零組件：','真空 Chamber 部件：'),target.replace('靜電吸盤','其他零件'),target+'額外字'])assert.equal(recoveredMaintenanceStructuredFieldLabels(source,wrong),null);
  assert.equal(recoveredMaintenanceStructuredFieldLabels(source.replace('Model:','Equipment:'),target),null);assert.equal(recoveredMaintenanceStructuredFieldLabels(source.replace('Process Residue:',''),target),null);
  assert.equal(reviewedReconstructedSingle({edition,page,ordinal:ordinal+1,originalSourceSHA,source}),null);
 }
 const am=rows[1],catalogueTarget=am[1].replace('氣體箱','氣體分配盒'),pin=currentCatalogueReadingPins.find(p=>p.edition===am[2]&&p.page===am[3]&&p.ordinal===am[4]);
 assert.equal(pin.priorTargetSHA,am[7]);assert.equal(pin.targetSHA,H(catalogueTarget));assert.equal(currentCatalogueReadingTargets[pin.targetSHA],catalogueTarget);assert.deepEqual(translationIssues(am[0],catalogueTarget,true),[]);
 assert.equal(recoveredMaintenanceStructuredFieldLabels(am[0],catalogueTarget),null,'noncanonical catalogue variant needs its own current style proof');
});

test('generic chamber names in complete recovered maintenance roles remain Chinese while printed model fields stay literal',()=>{
 const purpose=['The purpose of this document is to outline a detailed preventive maintenance (PM) procedure for AMAT PVD TxZ chamber tools','focusing on vacuum chamber cleaning to enhance tool uptime, 1st pass recovery rates, and post PM particle performance.','This procedure utilizes Foamtec’s vacuum chamber cleaning products to achieve these goals efficiently and effectively.'].join(', ').replace('performance., This','performance. This');
 const p=recoveredMaintenanceReading(purpose);assert.ok(p?.text);assert.match(p.text,/AMAT PVD TxZ 腔室.*真空腔室清潔.*有效且高效率/u);assert.doesNotMatch(p.text,/Chamber/u);
 const wipe=['8.6 Chamber Cleaning (Continued): Once the chamber has been thoroughly cleaned, perform a final wipe down using the HT5790S-EHS MiraSAT® MiraWIPE®.','Continue wiping the chamber surfaces with fresh MiraSAT® wipes until no visible residue remains on the wipe.','This confirms the completion of the cleaning process.'].join(' ');
 const w=recoveredMaintenanceReading(wipe);assert.ok(w?.text);assert.match(w.text,/8\.6 腔室清潔（續）：腔室徹底清潔後.*HT5790S-EHS MiraSAT® MiraWIPE®.*直到.*殘留物/u);assert.doesNotMatch(w.text,/Chamber/u);
 assert.equal(screenRecoveredStructuredSourceOnlyDraft(wipe,w.text,{maintenance:true}),true);
 assert.equal(recoveredMaintenanceReading(wipe.replace('fresh MiraSAT® wipes','unrelated material')),null);
 const lid='5.2 Lid Cleaning: Use the same 360 Diamond ScrubPAD® for cleaning the lid that was used for the chamber portion. The 360 Diamond ScrubPAD® must ONLY be used on NON-VACUUM sealing surfaces, specifically the vertical surfaces of the lid.';
 const l=recoveredMaintenanceReading(lid);assert.match(l.text,/清潔腔室時相同.*360.*僅可用於非真空密封表面/u);assert.doesNotMatch(l.text,/Chamber/u);
});

test('exact recovered duration localizes words without changing amounts, protected printed min or operation',()=>{
 const make=(a,b)=>['Deposition Removal: After',a,'to',b+',','remove the ESC cover and use the 3 MiraSATS® to clean any loosened deposition from the ESC.'].join(' ');
 const a=make('45 mins','1 hour'),x=recoveredMaintenanceReading(a);
 assert.match(x.text,/45 分鐘 至 1 小時.*3 張 MiraSATS®/u);
 assert.equal(screenRecoveredStructuredSourceOnlyDraft(a,x.text,{maintenance:true}),true);
 assert.equal(screenRecoveredStructuredSourceOnlyDraft(a,x.text.replace('45','46'),{maintenance:true}),false);
 assert.equal(screenRecoveredStructuredSourceOnlyDraft(a,x.text.replace('1 小時','1 分鐘'),{maintenance:true}),false);
 const b=make('20 min','2 hours'),y=recoveredMaintenanceReading(b);
 assert.match(y.text,/20 min（分鐘） 至 2 小時/u);
 assert.equal(screenRecoveredStructuredSourceOnlyDraft(b,y.text,{maintenance:true}),true);
 assert.equal(screenRecoveredStructuredSourceOnlyDraft(b,y.text.replace('20 min（分鐘）','20 分鐘'),{maintenance:true}),false);
 const h=recoveredMaintenanceReading('Application Note for Vacuum Chamber Preventative Maintenance (PM) Procedure');
 assert.equal(h.text,'真空腔室預防保養（PM）流程應用說明');
});

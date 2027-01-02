import {test} from 'node:test';
import assert from 'node:assert/strict';
import {renderText,glossarySeed,parseGlossary} from '../src/core.mjs';
import {renderCleaningProcedure} from '../src/cleaning-context.mjs';
const terms=parseGlossary(glossarySeed), context={maintenanceContext:true};
const failModel=()=>assert.fail('recognized closed maintenance grammar should not use the model');
const inspection='After wiping the entire chamber with a MiraWIPE® and UPW, do a thorough inspection of the entire Preclean Chamber, looking for areas containing process buildup that may have been missed during the initial scrub';
const missed='Moisten the second HT7610D-3 600 Grit Diamond ScrubPAD® with UPW and proceed to scrub off the process residue that was missed during the initial scrub of Preclean Chamber';
test('inspection retains wipe before whole-chamber check and weak possibility, including after line punctuation and a figure reference',async()=>{
 const r=await renderText(inspection+' (See Fig 41a)',terms,failModel,context);
 assert.equal(r.verifiedProcedure,true);
 assert.match(r.text,/用.*MiraWIPE®.*超純水.*擦拭完後，仔細檢查整個腔室，找出第一次刷洗可能漏掉.*見圖 41a/u);
});
test('the second pad is the object of moistening, and only missed residue is scrubbed, with printed grade and exact suffix preserved',async()=>{
 const r=await renderText(missed+' (See Fig 41b & 42)',terms,failModel,context);
 assert.equal(r.verifiedProcedure,true);
 assert.match(r.text,/用超純水.*沾濕第二片 HT7610D-3 600 Grit 鑽石研磨墊.*刷掉第一次刷洗預清洗腔室.*漏掉的製程殘留物.*見圖 41b、42/u);
 for(const source of [
  missed.replace('UPW','solvent'),
  missed.replace('ScrubPAD®','ScrubBELT®'),
  missed.replace('process residue','target alloy'),
  missed.replace('and proceed','and do not proceed'),
  missed+' unless the warning is ignored',
  inspection.replace('entire chamber','entire Degas Chamber'),
 ])assert.equal(renderCleaningProcedure(source),null);
});

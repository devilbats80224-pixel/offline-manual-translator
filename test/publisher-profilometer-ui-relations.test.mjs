import test from 'node:test';import assert from 'node:assert/strict';
import {renderText,verifySavedProcedure} from '../src/core.mjs';
import {readApprovedDomainRelation} from '../src/approved-domain-relations.mjs';
import {translationIssues} from '../src/translation-quality.mjs';
const no=()=>assert.fail('reviewed profilometer source tried model');
async function verified(s,lines,pattern){
 const ctx={nativePageLines:lines,maintenanceContext:true};
 const r=await renderText(s,new Map(),no,ctx);
 assert.match(r.text,pattern);assert.deepEqual(translationIssues(s,r.text,true),[]);
 assert.equal(await verifySavedProcedure(s,r.text,new Map(),ctx),true);return r.text;
}
test('printed stage, scan and export controls preserve operation direction',async()=>{
 for(const[s,p]of [
 ['11. Click on “Man Load” to move the stage to the load/unload position',/Man Load.*載台.*裝載／卸載/u],
 ['15. Click on “Man Load” again to move the sample to the scan position.\\',/再次.*Man Load.*掃描位置/u],
 ['12. Wait for the stage to stop moving!',/載台停止移動/u],
 ['18. Click on “Focus” again to focus the microscope on the surface of the sample.',/Focus.*顯微鏡對焦於樣品表面/u],
 ['7.3.4 Select the SCAN RECIPE or SCAN DATA button on the left side of the screen.',/左側.*SCAN RECIPE.*SCAN DATA/u],
 ['7.4.1 Click Man Load to unload the sample. See Figure 3, XY Toolbar.',/Man Load.*卸載.*圖 3/u],
 ])await verified(s,[s],p);
 assert.equal(readApprovedDomainRelation('3. Press',['3. Press','to view any parameters checked in the recipe dialogue.']),null);
});
test('stylus safety and exact force and range constraints are not guessed from adjacent values',async()=>{
 const a='g. Applied Force: 2.00 mg maximum, but use 0.50 mg for softer substrates such as',b='resists';
 await verified(a,[a,b],/最大 2\.00 mg.*較軟.*0\.50 mg/u);await verified(b,[a,b],/^光阻/u);
 assert.equal(readApprovedDomainRelation(a,[a,'unknown']),null);
 const rate='e. Sampling rate: Higher sampling rates increase data resolution, but can introduce',noise='noise above 200 Hz.';
 await verified(rate,[rate,noise],/取樣率.*解析度.*可能/u);
 await verified(noise,[rate,noise],/取樣率高於 200 Hz 時引入雜訊/u);

 const s='This P-7 profiler stylus has a bevel height of 440 μm. Dragging the stylus over a higher step height can snap the $1000 tip, and damage the $10000 sensor, requiring very expensive repairs.';
 await verified(s,[s],/440 μm.*\$1000.*\$10000/u);
 const safe='If you drop a sample in the system do not retrieve it yourself. Do not shut down the system. Contact the tool manager before doing anything else. Mark the tool as offline if no manager is present.';
 await verified(safe,[safe],/勿自行.*不得關閉.*先聯絡.*離線/u);
});

test('printed icon-adjacent text can translate without naming or drawing the original icon',async()=>{
 const group=['3. Press','to view any parameters checked in the recipe dialogue.','a. Press','to update STATS after the cursors have been moved.'];
 await verified(group[0],group,/^3\. 按下$/u);
 await verified(group[1],group,/配方對話框.*勾選/u);
 await verified(group[2],group,/^a\. 按下$/u);
 await verified(group[3],group,/游標移動後.*STATS/u);
 assert.equal(readApprovedDomainRelation(group[0],group.slice(0,2)),null);
 const a='4. Press “MAN LOAD (',b=')” to return the stage to the scan position.';
 await verified(a,[a,b],/MAN LOAD.*（$/u);await verified(b,[a,b],/^）.*掃描位置/u);
});

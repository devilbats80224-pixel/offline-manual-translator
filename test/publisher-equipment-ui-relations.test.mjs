import test from 'node:test';
import assert from 'node:assert/strict';
import {renderText,verifySavedProcedure} from '../src/core.mjs';
import {readApprovedDomainRelation,refreshApprovedDomainReading} from '../src/approved-domain-relations.mjs';
import {translationIssues} from '../src/translation-quality.mjs';
const no=()=>assert.fail('source-bound control tried a model');
async function verified(s,lines,pattern){
 const ctx={nativePageLines:lines,maintenanceContext:true};
 const r=await renderText(s,new Map(),no,ctx);
 assert.match(r.text,pattern);assert.deepEqual(translationIssues(s,r.text,true),[]);
 assert.equal(await verifySavedProcedure(s,r.text,new Map(),ctx),true);
 return r.text;
}
test('known UI labels preserve exact controls and action order, unknown control not guessed',async()=>{
 for(const[s,pattern] of [
 ['Select Job Definition, then select Modify Job.',/工作定義（Job Definition）.*修改工作（Modify Job）/u],
 ['6.6.1 Go to Wafer and Control Handler',/晶圓（Wafer）.*搬送控制（Control Handler）/u],
 ['8.1.3 Select 1-Run Test.',/執行測試（1-Run Test）/u],
 ['Click Apply, then Exit, then Exit.',/Apply.*Exit.*Exit/u],
 ['Click Apply, then click Exit when finished.',/^點選 .*Apply.*完成後再點選 .*Exit/u],
 ['Click Apply, then click Exit.',/^點選 .*Apply.*，再點選 .*Exit/u],
 ['6.11.11On the bottom left of the screen select Open Door.',/6\.11\.11.*左下方.*Open Door/u],
 ])await verified(s,[s],pattern);
 assert.equal(readApprovedDomainRelation('Select Disaster Mode.',['Select Disaster Mode.']),null);
 assert.equal(readApprovedDomainRelation('Do not select 1-Run Test.',['Do not select 1-Run Test.']),null);
 const s='6.11.11On the bottom left of the screen select Open Door.';
 assert.ok(translationIssues(s,'6.11.12 在畫面左下方選取開門（Open Door）。',true).includes('number-mismatch'));
});
test('paired movement preserves exact page and source target, isolated row does not infer missing menu',async()=>{
 const a='6.11.7 Select Wafer, Monitor Wafers. Select the wafer at the top of the elevator and',b='choose Source for Move. Select the blue line under Chamber A and choose Destination for Move to load the wafer into the process chamber. Wait for the wafer to load.';
 await verified(a,[a,b],/晶圓監視.*升降機最上方/u);
 await verified(b,[a,b],/Source for Move.*藍線.*Destination for Move.*裝載至製程腔室.*等待/u);
 assert.equal(readApprovedDomainRelation(a,[a,'Other command']),null);
 const c='6.11.12Remove wafer and repeat for other wafers. Remember to run the chamber clean',d='between wafers or after every 1 micron of deposition. Finish with a clean before shutting down.';
 await verified(c,[c,d],/6\.11\.12.*其他晶圓.*清潔/u);
 await verified(d,[c,d],/1 micron.*關機前/u);
});
test('38 °C source geometry relation is an exact contextual literal, not generic letter translation',async()=>{
 const a=['6.5.4 Make sure that the TEOS temperature is 38','o','C. Go to System, Monitor Remote','Panel and Chamber A. The TEOS level should be close to 100%.'];
 await verified(a[0],a,/38$/u);await verified(a[1],a,/^°$/u);
 await verified(a[2],a,/^C.*System.*遠端監視/u);await verified(a[3],a,/Monitor Remote Panel.*100%/u);
 assert.equal(readApprovedDomainRelation('o',[...a,'o','unrelated']),null);
 assert.equal(readApprovedDomainRelation(a[3],a.slice(2)),null);
});

test('focus meander is focus-position variation, not lens focal length',async()=>{
 const a='6.4.7 Under Batch Type select P for production. F will allow you to do a focus',b='meander, E will allow you to do an energy meander and M will allow you to do a matrix.';
 await verified(a,[a,b],/F 可進行焦點$/u);await verified(b,[a,b],/^掃描.*能量掃描.*矩陣測試/u);
});


test('existing exact approved command wins in expanded page-context and scoped routes',async()=>{
 for(const n of ['4.3.7','6.6.5']){
  const source=n+' Select Home all Robot Axes and confirm. Keep clear of wafer handler as it moves.';
  const target=n+' 選擇「Home all Robot Axes」（所有機器人軸歸原點）並確認。晶圓搬送機構移動時，請保持距離。';
  for(const ctx of [{documentScope:'fab:amat-p5000-chamber-a-teos'},{documentScope:'fab:amat-p5000-chamber-a-teos',nativePageLines:[source]}]){
   const result=await renderText(source,new Map(),no,ctx);
   assert.equal(result.text,target);assert.equal(result.caution,true);assert.equal(result.verifiedProcedure,true);
   assert.equal(await verifySavedProcedure(source,target,new Map(),ctx),true);
   assert.equal(await verifySavedProcedure(source,target.replace('請保持距離','請靠近'),new Map(),ctx),false);
  }
  assert.equal(readApprovedDomainRelation(source,[source],{documentScope:'fab:amat-p5000-chamber-a-teos'}),target);
  for(const scope of ['fab:amat-p5000-pecvd',null])for(const lines of [[source],[source,source],null]){
   const ctx={documentScope:scope,nativePageLines:lines};
   assert.equal(readApprovedDomainRelation(source,lines,ctx),null);
   const draft=await renderText(source,new Map(),no,ctx);
   assert.notEqual(draft.text,target);assert.match(draft.text,/Home all Robot Axes.*並確認.*請遠離/u);
   assert.equal(draft.caution,true);assert.equal(draft.review,true);assert.notEqual(draft.verifiedProcedure,true);
   assert.equal(await verifySavedProcedure(source,target,new Map(),ctx),false);
   assert.equal(await verifySavedProcedure(source,draft.text,new Map(),ctx),false);
   assert.equal(refreshApprovedDomainReading(source,target,lines,ctx),draft.text,'stale saved canonical cannot survive scope mismatch');
  }
  const changed=source.replace('Keep clear','Stay close');
  assert.equal(readApprovedDomainRelation(changed,[changed]),null);
 }
});

import test from 'node:test';import assert from 'node:assert/strict';
import {renderText,verifySavedProcedure} from '../src/core.mjs';
import {readApprovedDomainRelation,refreshApprovedDomainReading} from '../src/approved-domain-relations.mjs';
import {translationIssues} from '../src/translation-quality.mjs';
const digest='c3282c495a90aff9f9ef0e6d472a6d5ef61a4e5c272e3e3e30b8fd5284609fb3';
const header=['www.foamtecintlwcc.com','The Document For Reference Only','AMAT WxZ/WXP CHAMBER PM PROCEDURE (CONT’D):','AMAT WxP Chamber PM 022511.docx'];
const first='This important step must be effectively followed in order to achieve the maximum efficiency of tool recovery and performance. Continue to wipe-down all of the';
const second='affected PM areas on buffer lid until all MiraWIPES® no longer remove any more deposition';
const page6=[...header,'FINAL IPA WIPE PROCEDURE:','Step 12:','Dampen the HT5790S MiraWIPES® with IPA and perform a THOROUGH AND EFFECTIVE FINAL WIPE-DOWN of the entire chamber assembly, including cathode, slit valves and all vacuum sealing surfaces','IMPORTANT:',first,'Fig 11a: Current fab wiper after completely wiping chamber','Fig 11b: Particles picked up using HT5790S MiraWIPES® after completely wiping with current fab wiper','MiraWIPES® are the KEY STEP for DEFECT REDUCTION and IMPROVED TOOL RECOVERY'];
const page7=[...header,second,'Step 13:','Wipe down all shields and spare parts placed back into the WxP chamber using additional IPA dampened HT5790S MiraWIPES®'];
const no=()=>assert.fail('complete cross-page source called model');
const context=(n)=>({documentDigest:digest,sourcePage:n,nativePageLines:n===6?page6:page7,nativeAdjacentPageLines:n===6?{next:{page:7,lines:page7}}:{prev:{page:6,lines:page6}},maintenanceContext:true});
test('exact source document adjacent pages translate independently without moving the buffer lid onto wrong page',async()=>{
 for(const [n,s,p]of [[6,first,/務必.*復機.*繼續擦拭所有$/u],[7,second,/^Buffer 上蓋.*PM.*MiraWIPES®.*直到|^Buffer 上蓋.*PM.*直到.*MiraWIPES®.*不再去除任何沉積物。$/u]]){
  const ctx=context(n),r=await renderText(s,new Map(),no,ctx);
  assert.match(r.text,p);assert.deepEqual(translationIssues(s,r.text,true),[]);
  assert.equal(await verifySavedProcedure(s,r.text,new Map(),ctx),true);
  assert.equal(refreshApprovedDomainReading(s,'old English',ctx.nativePageLines,ctx),r.text);
 }
});
test('wrong document or adjacent page, missing actual source row, captions and header may not guess the continuation',()=>{
 const c=context(6),n=context(7);
 for(const wrong of [{...c,documentDigest:'0'.repeat(64)},{...c,nativeAdjacentPageLines:null},{...c,nativeAdjacentPageLines:{next:{page:8,lines:page7}}},{...c,nativeAdjacentPageLines:{next:{page:7,lines:page7.map(v=>v===second?'another component':v)}}}])assert.equal(readApprovedDomainRelation(first,page6,wrong),null);
 assert.equal(readApprovedDomainRelation(second,page7,{...n,nativeAdjacentPageLines:{prev:{page:6,lines:page6.filter(v=>!v.startsWith('Fig 11a'))}}}),null);
 assert.equal(readApprovedDomainRelation(second,page7,context(6)),null);
});

test('changed-document repeat revalidation cannot borrow a cross-page continuation from an old edition or adjacent source',async()=>{
 const {revalidateChangedRepeatBody}=await import('../src/repeat-cache.mjs');
 const c=context(6),target=readApprovedDomainRelation(first,page6,c);
 assert.ok(target);
 const section={p:6,label:'PDF 第 6 頁',units:[{text:first,orig:first,boxes:[]}]};
 const args={section,cached:{label:section.label,lines:[first],result:[target]},terms:new Map(),context:c,current:()=>true,hasConflict:()=>false};
 assert.ok(await revalidateChangedRepeatBody(args));
 for(const wrong of [{...c,documentDigest:'0'.repeat(64)},{...c,nativeAdjacentPageLines:null},{...c,nativeAdjacentPageLines:{next:{page:7,lines:page7.map(v=>v===second?'another component':v)}}}]){
  assert.equal(await revalidateChangedRepeatBody({...args,context:wrong}),null);
 }
});

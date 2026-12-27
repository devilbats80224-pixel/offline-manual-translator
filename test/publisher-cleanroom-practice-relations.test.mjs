import test from 'node:test';
import assert from 'node:assert/strict';
import {renderText,verifySavedProcedure} from '../src/core.mjs';
import {readApprovedDomainRelation} from '../src/approved-domain-relations.mjs';
import {translationIssues} from '../src/translation-quality.mjs';
import {boundedSourceSHA256} from '../src/bounded-source-sha.mjs';
import {readPublisherCleanroomPractice} from '../src/publisher-cleanroom-practice-relations.mjs';
const no=()=>assert.fail('source-bound cleaning tried model');
async function verified(s,lines,pattern){
 const ctx={nativePageLines:lines,maintenanceContext:true};
 const r=await renderText(s,new Map(),no,ctx);
 assert.match(r.text,pattern);assert.deepEqual(translationIssues(s,r.text,true),[]);
 assert.equal(await verifySavedProcedure(s,r.text,new Map(),ctx),true);
 return r.text;
}
test('actual safety, liquid and tool labels preserve exact role and source numbers',async()=>{
 for(const [s,p] of [
 ['• Adhere to Lock-Out/Tag-Out (LOTO) procedures.',/上鎖／掛牌（LOTO）/u],
 ['• Wear appropriate PPE (gloves, goggles, cleanroom garments).',/PPE.*手套.*護目鏡.*無塵衣/u],
 ['a. Fill Foamtec Pail with 3-4 inches of DI Water.',/3-4 inches.*去離子水/u],
 ['1. Fill the Foamtec Pail with 3–4 inches of DI water.',/3–4 inches.*去離子水/u],
 ['4. Wring sponge periodically; allow DI water to become dirty as part of gross cleaning.',/擰擠.*粗清潔.*去離子水.*變髒/u],
 ['• (1) HT4536DS-10 OR HT4536D-10 360 Grit Diamond ScrubPAD, (slit - optional)',/HT4536DS-10.*或 HT4536D-10.*360 Grit.*開槽為選配/u],
 ['Use IPA dampened (but not saturated) HT1700 swabs to clean o-ring grooves.',/IPA.*未浸透.*HT1700.*O-ring/u],
 ['Step13:',/^步驟 13：$/u],
 ['HT4754 UltraSOLV® Sponge FTPEN-1 ScrubWRIGHT® Pen HT4580DW-1 Diamond ScrubBELT® 800 Grit',/HT4754.*海綿.*FTPEN-1.*筆身.*HT4580DW-1.*研磨帶.*800 Grit/u],
 ['For cleaning vacuum sealing surfaces, use the HT4580D-10-1 Diamond ScrubPAD®, which is designed for delicate sealing areas.',/真空密封表面.*HT4580D-10-1.*研磨墊.*精密密封區域/u],

 ['3 *Producer® is a registered trademark of Applied Materials, Inc.',/^3.*Producer.*Applied Materials, Inc\./u],
 ])await verified(s,[s],p);
 assert.ok(translationIssues('Step13:','步驟 14：',true).includes('number-mismatch'));
 assert.equal(readApprovedDomainRelation('1 of 9',['Date','1 of 9','Other']),null);
 await verified('1 of 9',['Page #','1 of 9','Last Reviewed/Update Date'],/第 1 頁，共 9 頁/u);
 assert.equal(readApprovedDomainRelation('Use IPA saturated HT1700 swabs to clean o-ring grooves.',['Use IPA saturated HT1700 swabs to clean o-ring grooves.']),null);
});
test('actual split ESC and gas-box cleaning retain original sequence and chemistry',async()=>{
 const pairs=[
 ['2. Final Wipedown: Use the Black PolyCHECK® Wiper as a “GO/NO-GO” test around','the load lock chamber, then use a MiraSAT® as a final wipe.',/Black PolyCHECK®.*在$/u,/合格／不合格（GO\/NO-GO）檢查.*MiraSAT®.*最終擦拭/u],
 ['2. Moistening & Folding Wipes: Lightly dampen 4 MiraSAT® Wipes with IPA for','enhanced cleaning efficiency. Fold the MiraSAT® in half to form a triangle, then fold in half again.',/IPA 稍微沾濕 4 張/u,/三角形.*再對摺一次/u],
 ['4. ESC Cover Placement: Once MiraSATS® are saturated with IPA, place the ESC','cover over the ESC ensuring full contact. It should fit semi-tightly.',/完全浸透 IPA 後/u,/完全接觸.*略緊/u],
 ['1. Load Lock Area Cleaning: Wipe down the load lock area with a MiraSAT® using HPM','wiping techniques, top-to-bottom, back-to-front.',/MiraSAT®.*HPM/u,/由上往下、由後往前/u],
 ['4. Blow air through Gas Box holes while partially covering with MiraSAT™ wipes to trap','ejected contaminants.',/吹氣.*孔洞.*部分覆蓋/u,/吹出的污染物/u],
 ];
 for(const [a,b,x,y] of pairs){await verified(a,[a,b],x);await verified(b,[a,b],y);assert.equal(readApprovedDomainRelation(a,[a,'unrelated']),null);}
});


test('exact printed Centura registered attribution keeps manufacturer punctuation and role',async()=>{
 // The public candidate stores the reviewed hash and closed legal grammar,
 // not an additional source-manual transcript.
 const role='is a registered trademark of',mark='*Centura®',company='Applied Materials, Inc.',source=[mark,role,company].join(' '),target='*Centura® 為 Applied Materials, Inc. 的註冊商標。';
 assert.equal(boundedSourceSHA256(source),'994a1fdd1b4bf4e160975cb8e4fdb24b97c8a8cdcbb080e464b7ea0f507e242c');
 assert.equal(boundedSourceSHA256(target),'036d093f73943f69c8bd60ac2bbcf6c1005bc9623c8412dfe7a3bd995696077b');
 assert.equal(await verified(source,[source],/^\*Centura® 為 Applied Materials, Inc\. 的註冊商標。$/u),target);
 const ctx={prev:null,next:null};
 assert.equal(readPublisherCleanroomPractice(source,ctx),target);
 for(const bad of [
  source.replace(mark,'Centura®'),source.replace('®','™'),source.replace('®',''),source.replace('Centura','Other'),
  source.replace('registered trademark','trademark'),source.replace('is a','is not a'),source.replace('is a','are'),
  source.replace(company,'Applied Materials Inc.'),source.replace(company,'Other, Inc.'),source.slice(0,-1),
  '3 '+source,source+' Additional clause.',source.replace('Centura','CENTURA'),source.replace(' is ','  is ')
 ])assert.equal(readPublisherCleanroomPractice(bad,ctx),null);
 const producer=['3 *Producer®',role,company].join(' ');assert.equal(readPublisherCleanroomPractice(producer,ctx),'3 *Producer® 為 Applied Materials, Inc. 的註冊商標。');
});

import test from 'node:test';import assert from 'node:assert/strict';import {readApprovedDomainRelation} from '../src/approved-domain-relations.mjs';import {readPublisherFinalWipeRelation} from '../src/publisher-final-wipe-relations.mjs';import {renderText,verifySavedProcedure} from '../src/core.mjs';import {translationIssues} from '../src/translation-quality.mjs';
const no=()=>assert.fail('source relation attempted model');
const groups=[
 ['IMPORTANT NOTE','THE USE OF HT5790S MiraWIPES® DURING THE FINAL WIPE PROCEDURE IS A CRITICAL STEP TO EFFECTIVELY REMOVE PARTICLE DEFECTS FROM THE','DPS® CHAMBER','NOTE:'],
 ['IMPORTANT NOTE','THE USE OF HT5790S MiraWIPES® AND HT1511FC MiraSWABS® DURING THE FINAL WIPE PORTION OF THE PROCEDURE IS A CRITICAL STEP TO EFFECTIVELY REMOVE','PARTICLE DEFECTS FROM ETCH HOT PLATE','NOTE:'],
 ['IMPORTANT NOTE','THE USE OF HT5790S MiraWIPES','DURING FINAL WIPE PORTION OF PROCEDURE','IS A CRITICAL STEP TO EFFECTIVELY REMOVE PARTICLE DEFECTS FROM THE LAM','2300 METAL ETCH CHAMBER','NOTE:'],
 ['VERY IMPORTANT NOTE','THE USE OF HT5790S MiraWIPES® DURING THE FINAL WIPE PROCEDURE IS A CRITICAL STEP TO EFFECTIVELY REMOVE PARTICLE DEFECTS FROM LAM 9600','NOTE:'],
];
test('exact final-wipe note row groups retain each original material, model and all continuation meaning',async()=>{
 for(const lines of groups){const targets=[];for(const source of lines.slice(1,-1)){const ctx={nativePageLines:lines,maintenanceContext:true};const r=await renderText(source,new Map(),no,ctx);assert.ok(r.verifiedProcedure&&!r.untranslated);assert.deepEqual(translationIssues(source,r.text,true),[]);assert.equal(await verifySavedProcedure(source,r.text,new Map(),ctx),true);targets.push(r.text);}
 const joined=targets.join('');assert.match(joined,/HT5790S MiraWIPES.*高纖無塵布/u);assert.match(joined,/粒子缺陷.*關鍵步驟/u);if(lines.join(' ').includes('DPS® CHAMBER'))assert.match(joined,/DPS® Chamber（腔室）/u);if(lines.join(' ').includes('HT1511FC'))assert.match(joined,/HT1511FC MiraSWABS® 超細纖維無塵清潔棉棒/u);if(lines.join(' ').includes('2300'))assert.match(joined,/LAM2300 金屬蝕刻 Chamber/u);}
});
test('missing neighbor, wrong material, unrelated continuation or duplicated row cannot mint a final-wipe relation',()=>{
 const lines=groups[0],s=lines[1];for(const bad of [[...lines.slice(0,-1),'UNRELATED'],[lines[0],s,'DIGITAL STORAGE','NOTE:'],['UNRELATED',s,lines[2],lines[3]], [...lines,s]])assert.equal(readApprovedDomainRelation(s,bad),null);
 const wrong=s.replace('HT5790S','HT5790X');assert.equal(readPublisherFinalWipeRelation(wrong,{near:[lines[0],wrong,lines[2],lines[3]]}),null);
});

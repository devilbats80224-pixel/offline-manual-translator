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

test('invented OEM continuation note accepts grammatical variation only as complete paired roles',async()=>{
 for(const [maker,model,verb] of [['AMAT','ZX4100','REMOVING'],['LAM','Q880','REMOVE']]){
  const a='THE USE OF HT5790S MiraWIPES® DURING THE FINAL WIPE PORTION OF THE PROCEDURE IS A CRITICAL STEP TO EFFECTIVELY '+verb+' PARTICLE',b='DEFECTS FROM '+maker+' '+model+' CHAMBER.',lines=['VERY IMPORTANT NOTE',a,b,'NOTE:'],ctx={nativePageLines:lines,maintenanceContext:true};
  const results=[];for(const s of [a,b]){const r=await renderText(s,new Map(),no,ctx);assert.ok(r.verifiedProcedure&&!r.untranslated);assert.deepEqual(translationIssues(s,r.text,true),[]);assert.equal(await verifySavedProcedure(s,r.text,new Map(),ctx),true);results.push(r.text);}
  assert.equal(results.join(''),'在程序最後一道擦拭階段使用 HT5790S MiraWIPES® 高纖無塵布，是有效去除'+maker+' '+model+' 腔室內粒子缺陷的關鍵步驟。');
  assert.equal(readApprovedDomainRelation(b,[a,b,'NOTE:']),null);
  assert.equal(readApprovedDomainRelation(a,[lines[0],a,'DEFECTS FROM AN UNKNOWN SOURCE','NOTE:']),null);
  assert.equal(readApprovedDomainRelation(a,[lines[0],a,b,'OTHER']),null);
 }
});

test('actual shared precedence recognizes the entire dependent final-wipe meaning once, not two independent critical-step sentences',async()=>{
 const {renderText}=await import('../src/core.mjs');
 const rows=['IMPORTANT NOTE','THE USE OF HT5790S MiraWIPES® DURING FINAL WIPE PORTION OF PROCEDURE IS A CRITICAL STEP TO EFFECTIVELY REMOVING PARTICLE','DEFECTS FROM AMAT EXAMPLE CHAMBER','NOTE:'];
 const results=[];
 for(const source of rows.slice(1,3))results.push((await renderText(source,new Map(),()=>assert.fail('approved dependency cannot infer'),{nativePageLines:rows,maintenanceContext:true})).text);
 assert.equal(results.join(''), '在程序最後一道擦拭階段使用 HT5790S MiraWIPES® 高纖無塵布，是有效去除AMAT EXAMPLE 腔室內粒子缺陷的關鍵步驟。');
 assert.equal(results.join('').match(/關鍵步驟/gu).length,1);
});

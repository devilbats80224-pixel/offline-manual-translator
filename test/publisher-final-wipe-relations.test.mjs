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

test('actual public Degas split critical note and complete comparison keep unique semantic role and figure references',async()=>{
 const a='THE USE OF HT5790S MiraWIPES® AND HT1511FC MiraSWABS® DURING THE FINAL WIPE PROCEDURE IS A CRITICAL STEP TO EFFECTIVELY REMOVE PARTICLE',b='DEFECTS FROM DEGAS CHAMBER',c='Figure below shows how much more deposition the Foamtec International MiraWIPE® can remove from a critical surface compared to the standard fab wiper, making the MiraWIPE® FINAL WIPE PROCEDURE the most CRITICAL STEP of the PM procedure (See Fig 48a & 48b)',lines=['IMPORTANT NOTE',a,b,'NOTE:',c,'Fig 48a: Current fab wiper after completely wiping Degas Chamber','Fig 48b: Particles picked up using HT5790S MiraWIPES® after completely wiping with current fab wiper'];
 const readings=[a,b,c].map(s=>readApprovedDomainRelation(s,lines));assert.ok(readings.every(Boolean));assert.equal(readings.slice(0,2).join('').match(/關鍵步驟/gu).length,1);assert.match(readings[1],/Degas 腔室內粒子缺陷/u);assert.match(readings[2],/豐美國際.*48a、48b/u);const result=await renderText(c,new Map(),no,{nativePageLines:lines,maintenanceContext:true});assert.equal(result.text,readings[2]);assert.ok(!result.untranslated);assert.deepEqual(translationIssues(c,result.text,true),[]);assert.ok(await verifySavedProcedure(c,result.text,new Map(),{nativePageLines:lines,maintenanceContext:true}));const {admitsDomainSentence}=await import('../src/domain-candidate-admission.mjs');for(const wrong of [result.text.replace('豐美國際','其他公司'),result.text.replace('48b','49b'),result.text.replace('高纖無塵布','清潔海綿'),result.text.replace('更多','更少')])assert.equal(admitsDomainSentence(c,wrong),false);assert.equal(readApprovedDomainRelation(c,['NOTE:',c,'Fig 48a: Current fab wiper','Fig 49b: MiraWIPE']),null);assert.equal(readPublisherFinalWipeRelation(b,{near:[a,b,'NOTE:']}),null);
 const d='THE USE OF THE HT4790 UltraSOLV® FOAM WIPER WILL GREATLY REDUCE BACKSIDE PARTICLE PROBLEMS (SEE FIG 75)',e='COMPLETED DEGAS CHAMBER SCRUB',last=['NOTE:',d,'Fig 73 & 74: HT4790 UltraSOLV® Foam Wiper cleaning surface of heater assembly','Fig 75: Particles removed by using HT4790 UltraSOLV® Foam Wiper on surface of heater assembly','Close Degas Chamber and bring it back to production using AMAT’s recommended recovery procedure',e,'*Endura® is a registered trademark of Applied Materials, Inc.'];assert.match(readApprovedDomainRelation(d,last),/HT4790 UltraSOLV® 泡棉擦拭布.*背面微粒.*75/u);assert.equal(readApprovedDomainRelation(e,last),'Degas 腔室刷洗完成');assert.equal(readApprovedDomainRelation(d,['NOTE:',d,'Fig 73: other material','Fig 75: other material']),null);assert.equal(readApprovedDomainRelation(e,[e]),null);
});

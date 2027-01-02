import test from 'node:test';import assert from 'node:assert/strict';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import {readApprovedDomainRelation} from '../src/approved-domain-relations.mjs';
import {renderText,verifySavedProcedure,parseGlossary,glossarySeed} from '../src/core.mjs';
const p=packs.find(x=>x.id==='yale-kla-p7'),b=p.body[6],expected=new Map([[11,'1. 進行分析前，先對資料進行水平校正。'],[12,'a. 按下'],[13,'按鈕。'],[14,'b. 將水平校正游標拖曳到兩個已知為同一水平高度的點。'],[15,'c. 再次按下'],[16,'以儲存傾斜位置。']]);
test('actual Yale native text around two independent inline LEVEL controls preserves button gap, Latin steps and actual tilt action',async()=>{
 const terms=parseGlossary(glossarySeed),ctx={nativePageLines:b.lines,maintenanceContext:true};
 for(const [i,t] of expected){const s=b.lines[i];assert.equal(readApprovedDomainRelation(s,b.lines),t,i+' direct source');const r=await renderText(s,terms,()=>assert.fail('no provider'),ctx);assert.equal(r.text,t,i+' renderer');assert.equal(await verifySavedProcedure(s,t,terms,ctx),true);assert.equal(readApprovedDomainRelation(s,[s]),null);}
});
test('foreign native control context or duplicated short fragment may not infer a button or transfer repeated action',()=>{
 const wrong=b.lines.slice();wrong[14]='b. Drag the analysis cursors to different heights.';
 for(const i of [11,12,13,15,16])assert.equal(readApprovedDomainRelation(b.lines[i],wrong),null);
 assert.equal(readApprovedDomainRelation(b.lines[12],[...b.lines,b.lines[12]]),null);
 const image=p.images[6];assert.ok(Array.isArray(image.lines));
 for(const i of [12,13,15,16])assert.doesNotMatch(expected.get(i),/LEVEL|水平校正/u);
 assert.equal(expected.get(15)+expected.get(16),'c. 再次按下以儲存傾斜位置。');
});
test('actual Stage Control and right-click profile keep printed label and separate original icon/continuation',async()=>{
 const terms=parseGlossary(glossarySeed),ctx={nativePageLines:b.lines,maintenanceContext:true},cases=[[26,'a. 在分析工作流程（右側視窗）中，以滑鼠右鍵按一下你的設定檔以儲存'],[27,'純文字資料。'],[31,'2. 按下平台控制（Stage Control）鍵，進入控制平台畫面。']];
 for(const [i,target] of cases){const s=b.lines[i];assert.equal(readApprovedDomainRelation(s,b.lines),target);assert.equal((await renderText(s,terms,()=>assert.fail('no model'),ctx)).text,target);assert.equal(await verifySavedProcedure(s,target,terms,ctx),true);assert.equal(readApprovedDomainRelation(s,[s]),null);}
 const foreign=b.lines.slice();foreign[25]='Store profile in account';foreign[32]='Press unknown button';assert.equal(readApprovedDomainRelation(b.lines[26],foreign),null);assert.equal(readApprovedDomainRelation(b.lines[31],foreign),null);
});

import test from 'node:test';import assert from 'node:assert/strict';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import {conditionScreen} from '../src/whole-source-operational-screen.mjs';
const actual=(id,p,i)=>{const b=packs.find(x=>x.id===id).body[p-1];return [b.lines[i],b.result[i]];};
test('natural actual maintenance conditions preserve condition, action, completion and polarity without forced literal connector',()=>{
 for(const [id,p,i,old,bad] of [
 ['foamtec-03',5,6,'保持濕潤','保持乾燥'],
 ['foamtec-03',5,8,'無法有效去除','可以有效去除'],
 ['foamtec-03',6,13,'妥善清潔圓頂邊緣後','尚未清潔圓頂邊緣前'],
 ['foamtec-17',2,11,'在水中擰擠','離水後擰擠'],
 ['foamtec-19',7,7,'關閉 Buffer 上蓋前','關閉 Buffer 上蓋後'],
 ['foamtec-26',5,7,'不得讓濕潤的沉積物乾','允許濕潤的沉積物乾']
 ]){const [s,t]=actual(id,p,i);assert.equal(conditionScreen(s,t),true,id+':'+i);assert.notEqual(t.replace(old,bad),t);assert.equal(conditionScreen(s,t.replace(old,bad)),false,id+':'+i+' wrong operation');}
});

test('navigation confirmation of a printed screen status is an inquiry, not a conditional instruction',()=>{
 const source='6.7.2 Go to Service, Vacuum Service, Loadlock Chamber and check if Pump On.';
 const target='6.7.2 進入 維修服務（Service） → 真空服務（Vacuum Service） → 裝載鎖腔室（Loadlock Chamber），確認是否顯示幫浦開啟（Pump On）。';
 assert.equal(conditionScreen(source,target),true);
 for(const bad of [target.replace('Pump On','Pump Off'),target.replace('幫浦開啟','幫浦關閉'),target.replace('確認是否','如果'),target.replace('進入','離開')])assert.equal(conditionScreen(source,bad),false);
});

test('actual completed chamber scrub action accepts after-completion Chinese without requiring an extra when word',()=>{
 const s='When completed with HDP Dome Scrub, take HT4536DW 360 Grit Diamond ScrubBELT® and place onto FTPEN-1. Lightly dampen with DI water (See Fig 10';
 const t='完成 HDP Dome 刷洗後，取 HT4536DW 360 Grit 鑽石研磨帶（Diamond ScrubBELT®），並裝到 FTPEN-1 上。以去離子水（DI water）稍微潤濕（見圖 10）。';
 assert.equal(conditionScreen(s,t),true);
 for(const bad of [t.replace('完成','尚未完成'),t.replace('刷洗後','刷洗前'),t.replace('HDP','PVD')])assert.equal(conditionScreen(s,bad),false);
});

test('a navigation verification question before an open authored if retains both distinct roles',()=>{
 const source='6.6.6 You can check if this step is working by going to Wafer and Monitor Handler. If';
 const target='6.6.6 可以進入 晶圓（Wafer） → 搬送監視（Monitor Handler） 確認此步驟是否正常。如果';
 const adjacent={source:'this step is working, numbers on each axis should be changing. When done, Completed Manual Home all Loader Axes will be displayed. Click on top banner to confirm.',target:'此步驟正常，各軸的數字應持續變動。完成時顯示 Completed Manual Home all Loader Axes（所有裝載器軸手動回原點已完成）。點選上方橫幅確認。'};
 assert.equal(conditionScreen(source,target),false);
 assert.equal(conditionScreen(source,target,adjacent),true);
 assert.equal(conditionScreen(source,target,{...adjacent,source:'this step is not working.'}),false);
 assert.equal(conditionScreen(source,target.replace('可以進入','可前往').replace('確認此步驟是否正常','檢查這個步驟是否正常運作').replace('如果','若'),adjacent),true);
 for(const bad of [target.replace('是否正常','不正常'),target.replace('如果',''),target.replace('Monitor Handler','Control Handler'),target.replace('進入','離開'),target.replace('是否正常','如果正常')])assert.equal(conditionScreen(source,bad,adjacent),false);
});

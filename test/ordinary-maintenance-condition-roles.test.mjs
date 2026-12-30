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

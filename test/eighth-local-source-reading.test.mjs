import test from 'node:test';import assert from 'node:assert/strict';
import {projectCurrentExactRetainedOperationalCorrection as correct} from '../src/current-exact-retained-operational-correction.mjs';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
test('actual eighth source exact basket location and grit unit retain physical meaning; unrelated and custom edit fail closed',()=>{
 const p=packs.find(x=>x.id==='foamtec-07');
 for(const [page,i,target,key] of [[3,11,'籃子內的塑膠袋','basket'],[6,6,'重複步驟 5～10，刷洗除氣加熱器（Degas Heater）剩下的部位。視需要沖洗無塵清潔海綿（UltraSOLV® Sponge），並清掉沾在 360 Grit 鑽石研磨墊（Diamond ScrubPAD）上的沉積物。','grit']]){
  const b=p.body[page-1],s=b.lines[i],old=b.result[i];assert.equal(correct(s,old),target);assert.equal(correct(s+' changed',old),old);assert.equal(correct(s,old+' changed'),old+' changed');assert.equal(correct(s,old,{userKeys:new Set([key])}),old);
 }
});

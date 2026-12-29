import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import pack from '../src/public-technical-phrase-pack.json' with {type:'json'};
test('two existing source-bound technical phrases translate generic Chamber without changing protected source identities',()=>{
 const expected=[["7aa52f4996f7c78b6d61d3768cba3408fa5bb1f2b7af23d18c473ad967b6c451",8,"foamtec-03-complete-procedure-8-17",16,"82676d82c1e21c45c74ca49be3b38dc18d0f00b2e7586a15376b8667b3b060a8","57a16e8a7cf10719916656c2187cec17c0208494462939faa6b08934bc304a8b","視需要將原使用的 MiraWIPE® 高纖無塵布更換為新的 MiraWIPE® 高纖無塵布，並持續擦拭 HDP 製程腔室，直到 MiraWIPE® 高纖無塵布無法再從腔室去除製程薄膜。"],["009de74c2d94476e98ae357461c258600b53cdc404b2430caf2502e713240f73",6,"foamtec-21-complete-procedure-6-9",8,"af28c91011c184efa530e21814e252716bab42dabfa15e00694ff8c9401ed32b","2dd3debf2657ca91705db5dd3b113b4fc13d28d61fbc49f7d1623ff140ff24e9","取用無塵清潔海綿（UltraSOLV® Sponge），將整個 XGEN 腔室 擦拭一遍，為後續使用 HT4518D-1 180 Grit 鑽石研磨墊（Diamond ScrubPAD）進行最終刷洗作準備。"]];
 for(const [edition,page,group,index,sourceSHA,targetSHA,target] of expected){
  const candidates=pack.filter(g=>g.edition===edition&&g.page===page&&g.group===group);
  assert.equal(candidates.length,1);assert.equal(candidates[0].completeProcedure,true);
  const r=candidates[0].rows.find(v=>v.index===index);assert.equal(r.sourceSHA,sourceSHA);assert.equal(r.targetSHA,targetSHA);assert.equal(r.target,target);assert.equal(createHash('sha256').update(r.target).digest('hex'),targetSHA);assert.doesNotMatch(r.target,/\bChamber\b/iu);
 }
});

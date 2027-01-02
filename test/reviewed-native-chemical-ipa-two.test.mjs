import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import catalog from '../src/public-reconstructed-body-catalog.json' with {type:'json'};
test('two reviewed full native prose targets translate IPA chemical role and preserve exact printed IPA',()=>{
 const expected=[["f0d40bf22a3232151c25116b5c7320b775e0e84d4df0f60b9272a90547036c04",7,7,"40a2d3f60cbb3fccf284e5cdeaec1735af2348b64decee77dc0e2fa0d3f916b6","80872b0884d2f3f48b9011f313e8111fdf1ed4d2c0162e6c8188273a610b3db6","使用以 異丙醇（IPA） 潤濕的 MiraWIPE® 高纖無塵布，對製程腔室及所有裝回腔室的零件進行最終擦拭。"],["91eb5db343ef5edb6a86c3f819850d2d954cc346af6355730a68e53f92c68cb4",8,7,"e9d3bdda980e23d9c1c614d94cae7ae55d5f6830cfeb50c97d7b86dff19bde71","8373d26c44c623c4fd01d29309c25435fccd9224c43bd39aaf4a80b275c3c62b","完成渦輪泵腔室的作業後，採相同方法使用 HT5790S MiraWIPE® 高纖無塵布和 異丙醇（IPA） 擦拭。回到製程腔室的另一端，進行最終擦拭程序。"]];
 for(const [edition,page,index,sourceSHA,targetSHA,target] of expected){
  const g=catalog.find(v=>v.edition===edition&&v.page===page);assert.ok(g);const x=g.members.find(r=>r.index===index);assert.equal(x.sourceSHA,sourceSHA);assert.equal(x.targetSHA,targetSHA);assert.equal(x.target,target);assert.equal(createHash('sha256').update(x.target).digest('hex'),targetSHA);assert.equal(x.target.split('異丙醇（IPA）').length,2);
 }
});

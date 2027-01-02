import test from 'node:test';
import assert from 'node:assert/strict';
import {conditionScreen} from '../src/whole-source-operational-screen.mjs';
test('the exact cessation of ability retains its natural until condition and negative role',()=>{
 const s='Continue inspection of the sample until the pad no longer is able to remove residue.';
 const t='持續檢查樣本，直到研磨墊無法再去除殘留物。';
 assert.equal(conditionScreen(s,t),true);
 assert.equal(conditionScreen(s,'持續檢查樣本，直到研磨墊無法去除殘留物。'),true);
 for(const bad of ['持續檢查樣本，直到研磨墊可以去除殘留物。','持續檢查樣本，研磨墊無法再去除殘留物。','研磨墊無法再去除殘留物，直到檢查樣本。','持續檢查樣本，直到研磨墊無法再檢查殘留物。','持續檢查樣本，直到研磨墊無法再去除殘留物，無法檢查。'])assert.equal(conditionScreen(s,bad),false);
 const standalone='The sample is no longer able to remove residue.';
 assert.equal(conditionScreen(standalone,'樣本已無法去除殘留物。'),true);
 assert.equal(conditionScreen(standalone,'樣本無法去除殘留物。'),false);
 assert.equal(conditionScreen(standalone,'樣本可以去除殘留物。'),false);
 assert.equal(conditionScreen('The sample is able to remove residue.','樣本無法再去除殘留物。'),false);
 assert.equal(conditionScreen(s,'持續檢查樣本，直到研磨墊無法再停止去除殘留物。'),false);
 const location='Continue inspection until the pad no longer is able to remove residue from the chamber.';
 assert.equal(conditionScreen(location,'持續檢查，直到研磨墊無法再從腔室去除殘留物。'),true);
 assert.equal(conditionScreen(location,'持續檢查，直到研磨墊無法再從基座去除殘留物。'),false);
 assert.equal(conditionScreen('Continue inspection until the motor no longer is able to rotate.','持續檢查，直到馬達無法停止。'),false);

});

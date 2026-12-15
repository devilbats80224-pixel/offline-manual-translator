import assert from 'node:assert/strict';
import {test} from 'node:test';
import {renderText} from '../src/core.mjs';
const dry=async()=>null;
const context={maintenanceContext:true};
test('container sentence identifies exactly which consumables are to be moistened',async()=>{
 const one='Place the UltraSOLV™ Sponge into a container of UPW to moisten the sponge';
 const two='Put UltraSOLV Sponge and ZX3142 140 Grit Diamond ScrubPAD in the container of deionized water to moisten both products (See Fig 4 & 5)';
 const single=await renderText(one,new Map(),dry,context);
 assert.equal(single.verifiedProcedure,true);
 assert.equal(single.text,'把無塵清潔海綿（UltraSOLV™ Sponge）放入裝有超純水的容器裡，將海綿沾濕。');
 const pair=await renderText(two,new Map(),dry,context);
 assert.equal(pair.verifiedProcedure,true);
 assert.equal(pair.text,'把無塵清潔海綿（UltraSOLV Sponge）和 ZX3142 140 號鑽石研磨墊（Diamond ScrubPAD）放入裝有去離子水的容器裡，將兩樣耗材沾濕（見圖 4、5）。');
 for(const mismatch of [one.replace('UPW','IPA'),one.replace('sponge','wafer'),one.replace('moisten','soak'),one.replace('Sponge','Swab'),one+' for 30 seconds','Do not '+one,two.replace('both products','the sponge'),two.replace('Diamond ScrubPAD','silicon wafer')]){
  const declined=await renderText(mismatch,new Map(),dry,context);
  assert.notEqual(declined.verifiedProcedure,true,mismatch);
 }
});

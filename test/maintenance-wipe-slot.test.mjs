import test from 'node:test';
import assert from 'node:assert/strict';
import {renderText} from '../src/core.mjs';
const s='To clear ScrubPAD® of sludge, wipe lightly, in one direction, with an HT4754 UltraSOLV® Sponge.';
test('source action, target, instrument and direction translate before model',async()=>{
 const noModel=async()=>{throw Error('unexpected inference');};
 const real=await renderText(s+' (See Figure 21 & 22)',new Map(),noModel,{maintenanceContext:true});
 assert.equal(real.text,'用 HT4754 UltraSOLV® 清潔海綿沿單一方向輕擦，清除 ScrubPAD® 研磨墊上的泥狀殘留物（見圖 21、22）。');
 const heldOut=await renderText(s.replace('an HT4754 UltraSOLV® Sponge','an HT4790-5 UltraSOLV® Wiper'),new Map(),noModel,{maintenanceContext:true});
 assert.match(heldOut.text,/HT4790-5 UltraSOLV® 擦拭片/u);
});
test('changed action, unit, direction, polarity or SKU fail closed; figure wrapper retains the body issue',async()=>{
 for(const x of [s.replace('one direction','both directions'),s.replace('wipe lightly','do not wipe'),s.replace('HT4754','HT9999'),s.replace('one direction','one direction for 15 s')]){
  const r=await renderText(x+' (See Fig 01)',new Map(),async()=>'',{maintenanceContext:true,allowSentenceRetry:false,allowInstructionRetry:false});
  assert.ok(r.untranslated); assert.equal(r.issue,'draft-empty');
 }
 const noScope=await renderText(s,new Map(),async()=>'',{});
 assert.ok(noScope.untranslated);
});

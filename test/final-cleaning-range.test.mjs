import test from 'node:test';
import assert from 'node:assert/strict';
import {renderText,verifySavedProcedure} from '../src/core.mjs';
const context={maintenanceContext:true};
const noModel=async()=>null;
test('verified final wiping retains the amount, consumable ID, liquid, object and sequence',async()=>{
 const s='Finally, wipe down the process chamber with 3–7 ZX82 UltraSOLV® Foam Wipers and DI Water.';
 const r=await renderText(s,new Map(),noModel,context);
 assert.equal(r.verifiedProcedure,true);
 assert.equal(r.text,'最後，用 3～7 片 ZX82 無塵泡棉擦拭片（UltraSOLV® Foam Wipers）搭配去離子水（DI Water），擦拭製程腔室（process chamber）。');
 assert.equal(await verifySavedProcedure(s,r.text,new Map(),context),true);
 const wrapped=s.replace('and DI Water','and DI\nWater');
 assert.equal((await renderText(wrapped,new Map(),noModel,context)).text,r.text);
});
test('unknown or reversed quantities, wrong tools and additional restrictions do not trigger the shortcut',async()=>{
 const examples=[
  'Finally, wipe down the chamber with 8-2 LM60 UltraSOLV® Wipers and IPA.',
  'Finally, wipe down the chamber with 2-8 LM60 UltraSOLV® Swabs and IPA.',
  'Finally, wipe down the chamber with 2-8 LM60 UltraSOLV® Wipers and bleach.',
  'Finally, wipe down the door with 2-8 LM60 UltraSOLV® Wipers and IPA.',
  'Finally, wipe down the chamber with 2-8 LM60 UltraSOLV® Wipers and IPA, except for the door.',
 ];
 for(const s of examples)assert.notEqual((await renderText(s,new Map(),noModel,context)).verifiedProcedure,true,s);
});

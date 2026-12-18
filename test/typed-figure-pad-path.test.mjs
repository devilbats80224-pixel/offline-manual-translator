import test from 'node:test';import assert from 'node:assert/strict';import {renderText} from '../src/core.mjs';
const a='Fig 8: ScrubPAD loaded with deposition', b='Fig 9: Pull ScrubPAD across UltraSOLV® Sponge', c='Fig 10: Unloaded ScrubPAD';
async function read(x,lines){let calls=0;const out=await renderText(x,new Map(),async s=>{calls++;return s;},{nativePageLines:lines});return {out,calls};}
test('source figure sequence establishes the moving pad and sponge surface, without adding fluid or direction',async()=>{
 const {out,calls}=await read(b,[c,b,a]);assert.equal(out.text,'圖 9：把清潔研磨墊（ScrubPAD）沿著 UltraSOLV® 無塵清潔海綿的表面拉過。');assert.equal(calls,0);assert.equal(out.review,false);
});
test('missing or ambiguous context, altered roles and extra operational details do not take the verified branch',async()=>{
 for(const [source,lines] of [[b,[a,b]],[b,[a,b,c,c]],[b,[a,b,c.replace('10','11')]],
  [b.replace('across','under'),[a,b,c]],[b.replace('ScrubPAD across UltraSOLV® Sponge','UltraSOLV® Sponge across ScrubPAD'),[a,b,c]],
  [b+' using DI water',[a,b,c]],[b,[a.replace('deposition','water'),b,c]]]){
  const {out,calls}=await read(source,lines);assert.notEqual(out.text,'圖 9：把清潔研磨墊（ScrubPAD）沿著 UltraSOLV® 無塵清潔海綿的表面拉過。');assert.ok(calls>0);
 }
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {renderText,verifySavedProcedure} from '../src/core.mjs';
import * as labels from '../src/supply-labels.mjs';

test('count notation and scope-native UltraSOLV names keep digits, SKU disjunction, separators and marks',async()=>{
 const examples=[
  ['• QZ4060: UltraSOLV™ Sponge','• QZ4060: 無塵清潔海綿（UltraSOLV™ Sponge）','• QZ4060: 無塵清潔海綿（UltraSOLV™）'],
  ['• (3–6) QZ4061 or QZ4062 UltraSOLV® Wipers','• (3–6) QZ4061 或 QZ4062 無塵泡棉擦拭片（UltraSOLV® Wipers）','• (3–6) QZ4061 或 QZ4062 無塵泡棉擦拭片（UltraSOLV®）'],
  ['● (9-12) QZ4063 UltraSOLV® Swabs','● (9-12) QZ4063 無塵泡棉清潔棉棒（UltraSOLV® Swabs）','● (9-12) QZ4063 泡棉清潔棒（UltraSOLV®）'],
  ['• 2x QZ4064 UltraSOLV™ Sponge','• 2x QZ4064 無塵清潔海綿（UltraSOLV™ Sponge）','• 2x QZ4064 無塵清潔海綿（UltraSOLV™）'],
  ['• (4) QZ4065-7 UltraSOLV® Foam Wiper','• (4) QZ4065-7 無塵泡棉擦拭片（UltraSOLV® Foam Wiper）','• (4) QZ4065-7 無塵泡棉擦拭片（UltraSOLV®）'],
 ];
 for(const [source,full,compact] of examples){
  assert.equal(labels.readSupplyLabel(source),full);
  const r=await renderText(source,new Map(),async()=>{throw Error('fully printed approved supply needs no model');});
  assert.equal(r.text,full);
  assert.equal(labels.compactPdfHeading(source,full),compact);
  assert.equal(await verifySavedProcedure(source,full,new Map()),false);
 }
});

test('UltraSOLV row does not infer unknown material or accept unsafe corrections',()=>{
 const source='• (5-7) ZX4401 or ZX4402 UltraSOLV® Wipers';
 const canonical='• (5-7) ZX4401 或 ZX4402 無塵泡棉擦拭片（UltraSOLV® Wipers）';
 const short=canonical.replace(' Wipers','');
 assert.equal(labels.resolveNativeUltraSolvBom(source,short).manual,true);
 for(const invalid of [
    short.replace('5-7','7-8'),short.replace(' 或 ',' 與 '),short.replace('ZX4402','ZX4401'),short.replace('®',''),
    short.replace('泡棉擦拭片','研磨墊'),
 ])assert.deepEqual(labels.resolveNativeUltraSolvBom(source,invalid),{draft:{text:canonical,review:false,caution:false},manual:false});
 for(const unknown of [
  source.replace('or','and'),source.replace('ZX4402','ZX4401'),source.replace('Wipers','Pumps'),
  source.replace('5-7','7-5'),source+' on the platform',source.replace('UltraSOLV®','Different'),
  '• ZX4401 UltraSOLV® Wipers','• (1) ZX4401 UltraSOLV® Sponge','• (1) ZX4401 MiraWIPE®',
 ])assert.equal(labels.resolveNativeUltraSolvBom(unknown),null);
});

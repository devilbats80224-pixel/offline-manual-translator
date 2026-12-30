import test from 'node:test';
import assert from 'node:assert/strict';
import {exactOrdinaryReadingLineTokens as split} from '../src/ordinary-exact-recovered-visual.mjs';
test('ordinary natural fit does not fracture printed product/model identifiers',()=>{
 const source='b. 打開產品包裝，將 HT4754 UltraSOLV 無塵清潔海綿、HT4536D-10-1 及 HT4580D-10-1 放進裝有去離子水的桶中。',tokens=split(source);
 assert.equal(tokens.join(''),source);
 for(const identifier of ['HT4754','UltraSOLV','HT4536D-10-1','HT4580D-10-1'])assert.ok(tokens.includes(identifier));
 const other='晶圓 AMAT PVD TxZ 3-4 inches 65°C MiraWIPE®';
 assert.equal(split(other).join(''),other);
 for(const identifier of ['AMAT','PVD','TxZ','3-4','MiraWIPE®'])assert.ok(split(other).includes(identifier));
});

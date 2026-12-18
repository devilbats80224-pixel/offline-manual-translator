import test from 'node:test';
import assert from 'node:assert/strict';
import {renderText} from '../src/core.mjs';
import {deriveConsumableTerms,catalogConflict} from '../src/document-consumables.mjs';
import {resolveScopedLexicalTerms,scopedLexicalConflict} from '../src/scoped-lexical-resolution.mjs';
const row='• (4) HT4790-5 UltraSOLV® Wipers';
const resolve=(reviewed, source=row)=>{
 const catalogue=deriveConsumableTerms([{units:['Foamtec International',source].map(text=>({text}))}]);
 return {catalogue,...resolveScopedLexicalTerms({defaults:new Map(),current:new Map(),catalogue,reviewed:new Map([['ht4790-5',reviewed]])})};
};
test('same printed part and physically identified UltraSOLV wiper gets one Chinese label, no model',async()=>{
 for(const v of ['UltraSOLV® 無塵布','UltraSOLV® 無塵擦拭布','UltraSOLV® 擦拭布','UltraSOLV® 無塵泡棉擦拭片']){
  const r=resolve(v);
  assert.equal(scopedLexicalConflict(row,r),null);
  assert.equal(catalogConflict(row,r.catalogue),null);
  assert.equal((await renderText(row,r.terms,()=>assert.fail('approved label must bypass model'))).text,'• (4) HT4790-5 UltraSOLV® 無塵泡棉擦拭片');
 }
});
test('different products, loose descriptions and discrepant pack counts remain conflicts',()=>{
 for(const v of ['UltraSOLV® 無塵清潔海綿','UltraSOLV® 清潔拭子','MiraWIPES® 無塵布','無塵布','UltraSOLV® 無塵布（10 片）'])assert.equal(scopedLexicalConflict(row,resolve(v)),'ht4790-5');
 assert.equal(scopedLexicalConflict(row,resolve('UltraSOLV® 無塵布','• (4) HT4790-5 UltraSOLV® Sponge')),'ht4790-5');
});

import test from 'node:test';import assert from 'node:assert/strict';import {printedNumericInvariant as f} from '../src/printed-literal-policy.mjs';
test('explicit packaging quantity is a count per bag, not an unresolved compound engineering unit',()=>{
 const s='Part No.: HT5790S-5 Desc. Wide Seal Edges Qty: 5/Bag Lot Number: 06281/164397';
 const t='料號：HT5790S-5；說明：寬封邊；數量：每袋 5 件；批號：06281/164397';
 assert(f(s,t).exact);assert(f('Qty: 5/Bag','數量：每袋 5 件').exact);assert(f('Qty: 5/Bag','數量：5/Bag').exact);
 for(const x of [t.replace('5 件','6 件'),t.replace('每袋','每箱'),t.replace('每袋 5 件','5 件'),t.replace('HT5790S-5','HT5790S-8'),t.replace('06281/164397','06281/164398')])assert.equal(f(s,x).exact,false);
 assert.equal(f('5/Bag','每袋 5 件').exact,false);assert.equal(f('Qty: 5/Bag','數量：5/Box').exact,false);
});

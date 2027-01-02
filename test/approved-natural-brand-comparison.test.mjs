import test from 'node:test';import assert from 'node:assert/strict';
import {exactBrandOrder} from '../src/whole-source-operational-screen.mjs';
test('fronted natural Chinese brand comparison preserves independently printed source roles',()=>{
 const source='The use of the UltraSOLV® product allows faster cleaning as compared with ScotchBrite®.';
 assert.ok(exactBrandOrder(source,'與 ScotchBrite® 相比，使用 UltraSOLV® 產品可更快速清潔。'));
 assert.ok(exactBrandOrder(source,'使用 UltraSOLV® 產品比 ScotchBrite® 更快速。'));
 for(const t of ['使用 ScotchBrite® 和 UltraSOLV® 產品進行清潔。','與 ScotchBrite® 相比，使用 UltraSOLV® ScotchBrite® 產品。','與 ScotchBrite® 相比，使用產品。','與 ScotchBrite® 相比，使用 UltraSOLV™ 產品。','ScotchBrite® 使用 UltraSOLV® 產品。'])assert.equal(exactBrandOrder(source,t),false);
 assert.equal(exactBrandOrder('Use UltraSOLV® and ScotchBrite® for cleaning.','與 ScotchBrite® 相比，使用 UltraSOLV®。'),false);
});

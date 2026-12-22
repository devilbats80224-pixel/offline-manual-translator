import test from 'node:test';import assert from 'node:assert/strict';import {renderText} from '../src/core.mjs';import {readSupplyLabel} from '../src/supply-labels.mjs';
test('recognized counted attachment BOM carries roles, part id, trademark, and grade',async()=>{
 const cases=[
 ['● (3) Rounded heads for handle w/hook','● (3) 握柄用圓頭（圓頭帶黏扣鉤面）'],
 ['● (5) UltraSOLV™ Foam sets with loop to attach to head','● (5) UltraSOLV™ 泡棉組（帶黏扣環面，可固定在工具頭）'],
 ['● (4) 420D Grit ScrubTIP™ with lollipop head to attach to handle','● (4) 420D Grit ScrubTIP™ 棒棒糖型研磨頭（裝於握柄）'],
 ['● (8) XZ127 ErgoSCRUB™ Soft Handle with Loop','● (8) XZ127 ErgoSCRUB™ 軟握柄（帶環面）'],
 ];
 for(const [text,expected] of cases){const r=await renderText(text,new Map(),async()=>assert.fail('closed recognized BOM cannot fall back'));assert.equal(r.text,expected);}
});
test('rejects unknown attachments, orientation swaps, missing count, or additional conditions',()=>{
 for(const text of ['● (5) UltraSOLV Foam sets with loop to attach to handle','● (4) 420D Grit ScrubTIP with lollipop head to attach to chamber','● (3) Rounded heads for handle w/hook after cleaning','XZ127 ErgoSCRUB Soft Handle with Loop','● (1) XZ127 ErgoSCRUB Soft Handle with Hook'])assert.equal(readSupplyLabel(text),null);
});

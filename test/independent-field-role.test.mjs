import test from 'node:test';
import assert from 'node:assert/strict';
import {renderText,untranslatedParagraphs} from '../src/core.mjs';

test('independent final audit finds untranslated display fields even with no prior review flags',()=>{
 const fields=['Recovery Time:','Interval:','Stylus Radius','Load','Date / Rev.','Interlock Delay:','Stylus Radius (µm): 2.00'];
 const literals=['PX-82','HDP','2.00 µm','UltraSOLV® Sponge','ASML','AMAT:','PX-82:','2026-12-01'];
 const lines=[...fields,...literals];
 assert.deepEqual(untranslatedParagraphs([{lines,result:[...lines]}]),fields.map((_,i)=>({section:1,unit:i+1})));
 const localized=['機台恢復時間：','保養週期：','觸針半徑','裝載（Load）','日期／版次','連鎖延遲：','觸針半徑（µm）：2.00'];
 assert.deepEqual(untranslatedParagraphs([{lines,result:[...localized,...literals]}]),[]);
 assert.deepEqual(untranslatedParagraphs([{lines:['Interval:','Stylus Radius (µm): 2.00'],result:['Interval: 影像','Stylus Radius (µm): 2.00（觸針）']}]),[{section:1,unit:1},{section:1,unit:2}]);
});

test('an untouched revision field is fixed as a field, not a fabricated revision date',async()=>{
 const r=await renderText('Date / Rev.',new Map(),async()=>{throw Error('reviewed field reached model');});
 assert.equal(r.text,'日期／版次');
 const s=await renderText('Rev/Date',new Map(),async()=>{throw Error('reviewed field reached model');});
 assert.equal(s.text,'版次／日期');
});

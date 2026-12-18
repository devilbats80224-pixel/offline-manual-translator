import test from 'node:test';
import assert from 'node:assert/strict';
import {tokens,protect,restore,renderText} from '../src/core.mjs';
import {printedMeasurementConflict,printedEngineeringLiteralRanges} from '../src/operation-bindings.mjs';
test('protected model spans are complete physical literals and never use a glossary conversion',()=>{
 const source='Inspect 1um, 2 μm, 3 µm, 30nm, 5 s and 9”x 9”.';
 const expected=['1um','2 μm','3 µm','30nm','5 s','9”x 9”'];
 const glossary=new Map([['1um','1毫米'],['30nm','30毫米'],['5 s','5秒']]);
 assert.deepEqual(tokens(source,glossary).map(x=>x.value),expected);
 const masked=protect(source,glossary);
 assert.deepEqual(masked.seq.map(x=>x[1]),expected);
 assert.equal(restore(masked.text,masked.seq),source);
});
test('separate numeric UI references/part IDs, and preserve raw physical notation',()=>{
 const text='Select Step 5s or reference Fig. 3A. Use SKU X-8mm, path W/2um, set to 30nm for 5 s.';
 assert.deepEqual(printedEngineeringLiteralRanges(text).map(([a,b])=>text.slice(a,b)),['30nm','5 s']);
 for(const changed of ['1毫米','1 μm','1µm','1 um'])assert(printedMeasurementConflict('Limit 1um.','上限 '+changed+'。'));
 assert(printedMeasurementConflict('Hold for 5 s.','等候 5s。'));
 assert(printedMeasurementConflict('Fit 9”x 9”.','大小 9” × 9”。'));
 assert.equal(printedMeasurementConflict('Fit 9”x 9”.','大小 9”x 9”。'),false);
});
test('converted initial draft cannot become accepted, but exact source tokens work without retry',async()=>{
 let count=0;const fn=async()=>{count++;return '檢查厚度 1um、30nm，等候 5 s。';};
 const correct=await renderText('Inspect thickness 1um, 30nm and wait for 5 s.',new Map([['1um','1毫米']]),fn);
 assert.equal(count,1);assert.equal(correct.text,'檢查厚度 1um、30nm，等候 5 s。');
 const rejected=await renderText('The maximum growth is 1um.',new Map(),async()=> '厚度上限為 1毫米。');
 assert.equal(rejected.untranslated,true);
});

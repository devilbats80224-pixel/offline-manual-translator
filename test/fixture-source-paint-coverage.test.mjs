import assert from 'node:assert/strict';
import {test} from 'node:test';
import {auditSourcePaint} from './fixture-source-paint-coverage.mjs';

const source='7. Verify symbol J-420, then stop at 17.5°.';
const zh='7. 確認符號 J-420，接著在 17.5° 時停止。';
const box=[0.10,0.20,0.50,0.24];
const one={id:'s07',box,text:source,anchors:['7.','J-420','17.5°']};
const match=(o={})=>auditSourcePaint([one],[{id:'s07',draft:zh}], [{box,text:zh}],o)[0];
test('reading-side Chinese does not pass when the original rendered location is still English',()=>{
 const [out]=auditSourcePaint([one],[{id:'s07',draft:zh}],[{box,text:source}]);
 assert.equal(out.state,'source-still-visible');
 assert.deepEqual(out.box,box);assert.equal(out.source,source);assert.equal(out.draft,zh);
});
test('approved overlay at source placement preserves exact punctuation/number/SKU anchors',()=>{
 const out=match();
 assert.equal(out.state,'painted');
 assert.equal(out.observed,zh);
 assert.deepEqual(out.anchors,['7.','J-420','17.5°']);
 for(const wrong of ['7. 確認符號 J-4200，接著在 17.5° 時停止。','7. 確認符號 J-420，接著在 117.5° 時停止。','7 確認符號 J-420，接著在 17.5° 時停止。']){
  const [q]=auditSourcePaint([one],[{id:'s07',draft:zh}],[{box,text:wrong}]);
  assert.equal(q.state,'anchor-drift',wrong);
 }
});
test('wrong-location Chinese, a missing extracted unit, and protective fallback are distinct dispositions',()=>{
 const [outside]=auditSourcePaint([one],[{id:'s07',draft:zh}],[{box:[.10,.40,.51,.44],text:zh}]);
 assert.equal(outside.state,'wrong-location');
 assert.equal(auditSourcePaint([one],[],[{box,text:source}])[0].state,'not-extracted');
 assert.equal(auditSourcePaint([one],[{id:'s07',draft:source}],[{box,text:source}])[0].state,'not-translated');
 assert.equal(auditSourcePaint([one],[{id:'s07',draft:zh,protected:true}],[{box,text:source}])[0].state,'protected-original');
});
test('even strong overlap is not enough when output cannot be read or ambiguous matches are present',()=>{
 assert.equal(auditSourcePaint([one],[{id:'s07',draft:zh}],[{box,text:'讀到另一句'}])[0].state,'unconfirmed-output');
 assert.equal(auditSourcePaint([one],[{id:'s07',draft:zh}],[{box,text:zh},{box,text:source}])[0].state,'source-still-visible');
 assert.throws(()=>auditSourcePaint([one,one],[],[]),/duplicate source/i);
 assert.throws(()=>auditSourcePaint([{...one,box:[.5,.2,.1,.3]}],[],[]),/geometry/i);
});

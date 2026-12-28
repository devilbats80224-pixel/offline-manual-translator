import test from 'node:test';import assert from 'node:assert/strict';
import {figureNumericDraftCurrent,figureNumericRetryEligible} from '../src/figure-numeric-draft-policy.mjs';
test('wrong visible figure numeric order held before memo/placement, one current high-confidence reading-only retry eligible',()=>{
 const source='Measure at 12 mm and 25 mm.',bad={text:'在 25 mm 與 12 mm 時量測。',review:false,untranslated:false,verifiedProcedure:true};
 const held=figureNumericDraftCurrent(source,bad);assert.equal(held.untranslated,true);assert.equal(held.review,true);assert.equal(held.verifiedProcedure,false);assert.equal(held.issue,'figure-protected-numeric-held');assert.equal(held.text,source);
 const current={kind:'label',text:source,confidence:90,readingOnly:true};
 assert.equal(figureNumericRetryEligible(source,current,held,true),true);
 assert.equal(figureNumericRetryEligible(source,current,held,false),false);
 assert.equal(figureNumericRetryEligible(source,{...current,confidence:60},held,true),false);
 assert.equal(figureNumericRetryEligible(source,{...current,text:source+' foreign'},held,true),false);
 const correct={text:'在 12 mm 與 25 mm 時量測。',review:false};
 assert.equal(figureNumericDraftCurrent(source,correct),correct);
 const wrongUnit=figureNumericDraftCurrent(source,{text:'在 12 nm 與 25 mm 時量測。'});assert.equal(wrongUnit.untranslated,true);
});

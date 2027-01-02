import test from 'node:test';import assert from 'node:assert/strict';
import {translationIssues} from '../src/translation-quality.mjs';
import {contextualTerms} from '../src/contextual-terms.mjs';
test('CAD mask layer with alignment marks is optical only when positive local evidence exists',()=>{
 const source='Alignment marks are present in the CAD data for each mask layer.',target='各光罩層 CAD 資料中皆有對準標記。';
 assert.deepEqual(translationIssues(source,target,true),[]);
 assert.ok(translationIssues(source,'各口罩層 CAD 資料中皆有對準標記。',true).length);
 assert.equal(contextualTerms('Image mask data for the CAD layer.',new Map()).has('mask'),false);
 assert.equal(contextualTerms('CAD data for each mask layer.',new Map()).has('mask'),false);
 assert.equal(contextualTerms('Wear a protective mask in the exposure room.',new Map()).get('mask'),'口罩');
});
test('compact printed abrasive grade is retained before the exact named diamond tool',()=>{
 const source='Choose the 280Grit Diamond ScrubTIP.',target='選用 280Grit Diamond ScrubTIP。';
 assert.ok(translationIssues(source,'選用 280 號 Diamond ScrubTIP。',true).includes('printed-abrasive-grade-changed'));
 assert.deepEqual(translationIssues(source,target,true),[]);
 assert.ok(translationIssues(source,'選用 2800 號 Diamond ScrubTIP。',true).length);
 assert.ok(translationIssues(source,'選用 Diamond ScrubTIP。',true).length);
});

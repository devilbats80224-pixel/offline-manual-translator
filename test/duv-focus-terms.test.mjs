import test from 'node:test';
import assert from 'node:assert/strict';
import {parseGlossary,renderText} from '../src/core.mjs';
import {defaultTerms} from '../src/glossary.mjs';
const litho=parseGlossary(defaultTerms('litho')), fab=parseGlossary(defaultTerms('fab'));
test('distinguishes sourced DUV optical terms, process conditions and carriers',async()=>{
 for(const [key,zh] of Object.entries({
  'deep-uv stepper':'深紫外光步進式曝光機',
  'focus-exposure matrix':'焦點－曝光量矩陣',
  'focus-exposure array':'焦點－曝光量陣列',
  'process window':'製程窗口',
  'process tolerance':'製程容差',
  'reticle pod':'光罩盒',
  'wafer cassette':'晶圓盒',
  'material handler':'搬送系統',
 })){
  assert.equal(litho.get(key),zh,key);
  const result=await renderText(key,litho,()=>assert.fail('exact term used the model: '+key));
  assert.ok(result.text.startsWith(zh),key);
 }
 assert.equal(fab.get('wafer cassette'),'晶圓匣','baseline outside lithography stays untouched');
 assert.equal(litho.has('process window at 47 mj'),false,'a site-specific setting is not an alias');
});

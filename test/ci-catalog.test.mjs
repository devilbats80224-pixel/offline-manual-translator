import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';

test('packaged public catalog reuse is required on desktop and both mobile profiles',()=>{
 const workflow=readFileSync(new URL('../.github/workflows/verify.yml',import.meta.url),'utf8');
 const job=workflow.split('\n  browser:\n')[1].split('\n  offline-regression:\n')[0];
 const step=job.split('      - name: Verify catalog reuse on desktop\n')[1]?.split('\n      - name: ')[0]??'';
 assert.match(step,/TEST_CATALOG_REUSE_ONLY=1 node test\/public-catalog-smoke\.mjs desktop fixture/, 'Desktop lookup and reuse must be in the required browser matrix');
 assert.match(job,/TEST_CATALOG_REUSE_ONLY=1 node test\/public-catalog-smoke\.mjs ios-webkit fixture/, 'An iPhone-size WebKit browser must test the same candidate');
 assert.match(job,/TEST_CATALOG_REUSE_ONLY=1 node test\/public-catalog-smoke\.mjs android-chromium fixture/, 'An Android-size Chromium browser must test the same candidate');
 assert.doesNotMatch(step,/continue-on-error:\s*true/);
 assert.match(job,/npx playwright install webkit/);
});

test('mobile browser jobs get bounded independent steps and precise failure phases',()=>{
 const workflow=readFileSync(new URL('../.github/workflows/verify.yml',import.meta.url),'utf8');
 const harness=readFileSync(new URL('./public-catalog-smoke.mjs',import.meta.url),'utf8');
 for(const [title,id,device] of [['iPhone WebKit','catalog_ios','ios-webkit'],['Android Chromium','catalog_android','android-chromium']]){
  const body=workflow.split('      - name: Verify catalog reuse on '+title+'\n')[1]?.split('\n      - name: ')[0]??'';
  assert.match(body,new RegExp('id: '+id),title+' has its own failure boundary');
  assert.match(body,/timeout-minutes: [1-5]\b/,title+' has a step deadline');
  assert.match(body,new RegExp(device+' fixture'),title+' actually runs');
  assert.doesNotMatch(body,/continue-on-error:\s*true/);
 }
 for(const stage of ['first-translation-complete','reload-complete','second-translation-start','second-translation-complete']){
  assert.ok(harness.includes(stage),stage+' is observable without logging document data');
 }
});

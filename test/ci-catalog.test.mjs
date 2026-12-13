import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';

test('packaged public catalog reuse is required on desktop and both mobile profiles',()=>{
 const workflow=readFileSync(new URL('../.github/workflows/verify.yml',import.meta.url),'utf8');
 const job=workflow.split('\n  browser:\n')[1].split('\n  offline-regression:\n')[0];
 const step=job.split('      - name: Verify catalog reuse on desktop\n')[1]?.split('\n      - name: ')[0]??'';
 assert.match(step,/TEST_CATALOG_REUSE_ONLY=1 node test\/public-catalog-smoke\.mjs desktop fixture/, 'Desktop lookup and reuse must be in the required browser matrix');
 const mobile=workflow.split('\n  mobile:\n')[1].split('\n  offline-regression:\n')[0];
 assert.match(mobile,/TEST_CATALOG_REUSE_ONLY=1 node test\/public-catalog-smoke\.mjs "\$PROFILE" fixture/);
 assert.doesNotMatch(step,/continue-on-error:\s*true/);
 assert.doesNotMatch(mobile,/continue-on-error:\s*true/);
});

test('mobile browser jobs get bounded independent steps and precise failure phases',()=>{
 const workflow=readFileSync(new URL('../.github/workflows/verify.yml',import.meta.url),'utf8');
 const harness=readFileSync(new URL('./public-catalog-smoke.mjs',import.meta.url),'utf8');
 const mobile=workflow.split('\n  mobile:\n')[1].split('\n  offline-regression:\n')[0];
 const step=mobile.split('      - name: Verify catalog reuse with a fresh mobile profile\n')[1].split('\n      - name: ')[0];
 assert.match(step,/timeout-minutes: [1-5]\b/);
 assert.match(step,/id: mobile_catalog/);
 assert.match(mobile,/tail -35 catalog-mobile\.log/);
 for(const stage of ['first-translation-complete','reload-complete','second-translation-start','second-translation-complete']){
  assert.ok(harness.includes(stage),stage+' is observable without logging document data');
 }
});

test('mobile device profiles each start from their own hosted runner and block release',()=>{
 const wf=readFileSync(new URL('../.github/workflows/verify.yml',import.meta.url),'utf8');
 const mobile=wf.split('\n  mobile:\n')[1]?.split('\n  offline-regression:\n')[0]??'';
 assert.match(mobile,/strategy:\n\s+fail-fast: false\n\s+matrix:/);
 assert.match(mobile,/iPhone WebKit, runner: macos-latest, engine: webkit, profile: ios-webkit/);
 assert.match(mobile,/Android Chromium, runner: ubuntu-24\.04, engine: chromium, profile: android-chromium/);
 assert.match(mobile,/node scripts\/verify-dist\.mjs/);
 assert.match(wf,/needs: \[bundle, browser, mobile\]/);
 assert.match(wf,/test "\$MOBILE_RESULT" = success/);
});

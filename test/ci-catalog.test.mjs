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

test('mobile profiles use fresh isolated native phase and block release',()=>{
 const wf=readFileSync(new URL('../.github/workflows/verify.yml',import.meta.url),'utf8');
 const mobile=wf.split('\n  mobile:\n')[1]?.split('\n  offline-regression:\n')[0]??'';
 assert.match(mobile,/strategy:\n\s+fail-fast: false\n\s+matrix:/);
 assert.doesNotMatch(mobile,/iPhone WebKit, runner: (?:macos-26|macos-latest), engine: webkit, profile: ios-webkit/);
 assert.match(mobile,/runs-on: macos-26[\s\S]*path: iphone-cold[\s\S]*PROFILE: ios-webkit/);
 assert.match(mobile,/Android Chromium, runner: ubuntu-24\.04, engine: chromium, profile: android-chromium/);
 assert.match(mobile,/node scripts\/verify-dist\.mjs/);
 assert.match(wf,/needs: \[release-scope, sop-docs, bundle, browser, mobile, mobile-iphone, mobile-retrieval, folder-backup, public-publisher-native, public-publisher-save, public-synthetic-semantic-pair, public-technical-reading, ubuntu-font, ubuntu-units, current-guide-capture\]/);
 assert.match(wf,/test "\$MOBILE_RESULT" = success/);
});

test('a WebKit timeout identifies the last successful phase without logging document text',()=>{
 const script=readFileSync(new URL('./public-catalog-smoke.mjs',import.meta.url),'utf8');
 for(const stage of ['second-fixture-ready','second-file-accepted','second-file-change','second-import-ready','second-catalog-readback','second-wasm-ready','second-first-result','page-crash','browser-cleanup']){
  assert.ok(script.includes(stage),stage+' must be distinguishable');
 }
 assert.match(script,/setInputFiles\([\s\S]*?timeout:20000/);
 assert.match(script,/polling:250,timeout:65000/);
 assert.match(script,/bounded\('second-translation-ready',72000/);
 assert.match(script,/embedded-local-fallback-timeout/);
 assert.match(script,/Second file uses prior verified term/);
 assert.match(script,/Cached official manual link and exact verified spec reused after reload without requesting again/);
});

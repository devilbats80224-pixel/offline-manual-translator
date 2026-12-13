import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';

test('packaged public catalog reuse is required on desktop and both mobile profiles',()=>{
 const workflow=readFileSync(new URL('../.github/workflows/verify.yml',import.meta.url),'utf8');
 const job=workflow.split('\n  browser:\n')[1].split('\n  offline-regression:\n')[0];
 const step=job.split('      - name: Verify verified-catalog reuse on desktop and mobile\n')[1]?.split('\n      - name: ')[0]??'';
 assert.match(step,/TEST_CATALOG_REUSE_ONLY=1 node test\/public-catalog-smoke\.mjs desktop fixture/, 'Desktop lookup and reuse must be in the required browser matrix');
 assert.match(step,/TEST_CATALOG_REUSE_ONLY=1 node test\/public-catalog-smoke\.mjs ios-webkit fixture/, 'An iPhone-size WebKit browser must test the same candidate');
 assert.match(step,/TEST_CATALOG_REUSE_ONLY=1 node test\/public-catalog-smoke\.mjs android-chromium fixture/, 'An Android-size Chromium browser must test the same candidate');
 assert.doesNotMatch(step,/continue-on-error:\s*true/);
 assert.match(job,/npx playwright install webkit/);
});

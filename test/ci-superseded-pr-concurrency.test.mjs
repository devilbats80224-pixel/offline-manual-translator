import test from 'node:test';import assert from 'node:assert/strict';import{readFile}from'node:fs/promises';const y=await readFile(new URL('../.github/workflows/verify.yml',import.meta.url),'utf8');
test('only superseded checks within the same PR are cancelled while the current required gate stays intact',()=>{
 assert.match(y,/^concurrency:\n  group: \$\{\{ github\.workflow \}\}-\$\{\{ github\.event\.pull_request\.number \|\| github\.sha \}\}\n  cancel-in-progress: \$\{\{ github\.event_name == 'pull_request' \}\}$/mu);
 const job=y.split(/^  offline-regression:\s*$/mu)[1];assert.ok(job);assert.match(job,/needs: \[release-scope, sop-docs, bundle, browser, mobile, mobile-iphone, mobile-retrieval, folder-backup, public-publisher-native, public-publisher-save, public-synthetic-semantic-pair, public-technical-reading, ubuntu-font, ubuntu-units, current-guide-capture\]/u);assert.match(job,/test "\$BUNDLE_RESULT" = success/u);
});

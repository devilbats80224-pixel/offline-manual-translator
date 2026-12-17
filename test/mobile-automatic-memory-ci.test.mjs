import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
const load=path=>readFileSync(new URL(path,import.meta.url),'utf8');
test('both required mobile profiles exercise automatic reuse on the same pinned candidate, in a separate timed step',()=>{
 const workflow=load('../.github/workflows/verify.yml');
 const harness=load('./reused-maintenance-smoke.mjs');
 const mobile=workflow.split('\n  mobile:\n')[1].split('\n  offline-regression:\n')[0];
 assert.match(mobile,/profile: ios-webkit/);
 assert.match(mobile,/profile: android-chromium/);
 assert.ok(mobile.indexOf('scripts/verify-dist.mjs')<mobile.indexOf('id: mobile_automatic_memory'));
 assert.match(mobile,/id: mobile_automatic_memory\n        if: \$\{\{ !cancelled\(\) && steps\.mobile_browser\.outcome == 'success' && \(matrix\.engine == 'webkit' \|\| success\(\)\) \}\}\n        timeout-minutes: 3\n        env:\n          PROFILE: .*\n        run: set -o pipefail; node test\/automatic-translation-memory-browser\.mjs "\$PROFILE"/);
 assert.match(mobile,/AUTOMATIC: .*steps\.mobile_automatic_memory\.outcome/);
 assert.match(harness,/if\(selected==='desktop'\)\{\s+await import\('\.\/automatic-translation-memory-browser\.mjs'\)/);
 assert.equal(harness.match(/automatic-translation-memory-browser\.mjs/g)?.length,1);
});

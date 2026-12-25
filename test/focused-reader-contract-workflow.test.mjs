import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
const source=readFileSync(new URL('../.github/workflows/focused-reader-contract-b85fd.yml',import.meta.url),'utf8');
const check=s=>{
 const exact=[
 'branches: [test/focused-reader-contract-65382]',
 "github.event_name == 'push' && github.repository == 'devilbats80224-pixel/offline-manual-translator' && github.ref == 'refs/heads/test/focused-reader-contract-65382'",
 'test "$(git rev-parse HEAD^)" = 65382d74486bc2afc857d3f038b482d492450111',
 'test "$(git rev-parse HEAD^^{tree})" = 7096185e1419c709ad69e22c025596df55771c5c',
 'timeout-minutes: 30',
 'bash scripts/fetch-model.sh',
 'npm run build',
 'python3 -B scripts/ubuntu-cjk-font-artifact.py prepare',
 'node test/partial-owner-ocr-packaged-browser.mjs ordinary numeric',
 'node test/partial-owner-ocr-packaged-browser.mjs ordinary partial',
 'node test/partial-owner-ocr-packaged-browser.mjs sop numeric',
 'node test/partial-owner-ocr-packaged-browser.mjs sop partial',
 'node test/controlled-wipe-packaged-browser.mjs',
 'node test/native-sentence-fallback-browser.mjs',
 'for id in SOURCE NODE DEPS CACHE CONTRACTS BUNDLE RUNTIME ORDINARY_NUMERIC ORDINARY_PARTIAL SOP_NUMERIC SOP_PARTIAL QUEUE GROUP; do',
 'test "$failed" = 0',
 ];
 return exact.every(x=>s.includes(x))&&(s.match(/npm run build/gu)||[]).length===1&&(s.match(/node scripts\/verify-dist\.mjs --full-only/gu)||[]).length===7&&(s.match(/!cancelled\(\) && steps\.source\.outcome == 'success' && steps\.bundle\.outcome == 'success' && steps\.runtime\.outcome == 'success'/gu)||[]).length===6&&!/upload-artifact|download-artifact|workflow_dispatch|pull_request|branches: \[main\]|continue-on-error:|permissions:\s*write/u.test(s);
};
test('diagnostic branch only: exact same build, all six changed-path checks and independent terminal summary',()=>assert.equal(check(source),true));
test('changed source, missing ordinary/SOP, queue, group, package check or extra upload rejected',()=>{
 for(const edit of [
 s=>s.replace('65382d74486bc2afc857d3f038b482d492450111','75382d74486bc2afc857d3f038b482d492450111'),
 s=>s.replace('node test/partial-owner-ocr-packaged-browser.mjs ordinary numeric','true'),
 s=>s.replace('node test/partial-owner-ocr-packaged-browser.mjs ordinary partial','true'),
 s=>s.replace('node test/partial-owner-ocr-packaged-browser.mjs sop numeric','true'),
 s=>s.replace('node test/partial-owner-ocr-packaged-browser.mjs sop partial','true'),
 s=>s.replace('node test/controlled-wipe-packaged-browser.mjs','true'),
 s=>s.replace('node test/native-sentence-fallback-browser.mjs','true'),
 s=>s.replace('node scripts/verify-dist.mjs --full-only','true'),
 s=>s+'\n      - uses: actions/upload-artifact@v4',
 s=>s+'\n      - run: npm run build',
 ])assert.equal(check(edit(source)),false);
});

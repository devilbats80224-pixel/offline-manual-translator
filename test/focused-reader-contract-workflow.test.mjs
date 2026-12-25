import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
const source=readFileSync(new URL('../.github/workflows/focused-reader-contract-b85fd.yml',import.meta.url),'utf8');
const check=s=>{
 const exact=[
 'branches: [test/focused-reader-contract-424112e]',
 "github.event_name == 'push' && github.repository == 'devilbats80224-pixel/offline-manual-translator' && github.ref == 'refs/heads/test/focused-reader-contract-424112e'",
 'test "$(git rev-parse HEAD^)" = 424112e11d88f7406f9ef84f8ca82bc769feb68a',
 'test "$(git rev-parse HEAD^^{tree})" = 4f46ca381168e498b3a3cb10e5723491b9543f01',
 'timeout-minutes: 20',
 'bash scripts/fetch-model.sh',
 'npm run build',
 'python3 -B scripts/ubuntu-cjk-font-artifact.py prepare',
 'node test/partial-owner-ocr-packaged-browser.mjs ordinary partial',
 'node test/partial-owner-ocr-packaged-browser.mjs sop partial',
 'for id in SOURCE NODE DEPS CACHE CONTRACTS BUNDLE RUNTIME ORDINARY_PARTIAL SOP_PARTIAL; do',
 'test "$failed" = 0',
 ];
 return exact.every(x=>s.includes(x))&&(s.match(/npm run build/gu)||[]).length===1&&(s.match(/node scripts\/verify-dist\.mjs --full-only/gu)||[]).length===3&&(s.match(/!cancelled\(\) && steps\.source\.outcome == 'success' && steps\.bundle\.outcome == 'success' && steps\.runtime\.outcome == 'success'/gu)||[]).length===2&&!/upload-artifact|download-artifact|workflow_dispatch|pull_request|branches: \[main\]|continue-on-error:|permissions:\s*write/u.test(s);
};
test('diagnostic branch only: exact same build, both changed-path checks and independent terminal summary',()=>assert.equal(check(source),true));
test('changed source, missing ordinary/SOP partial variant, package check or extra upload rejected',()=>{
 for(const edit of [
 s=>s.replace('424112e11d88f7406f9ef84f8ca82bc769feb68a','024112e11d88f7406f9ef84f8ca82bc769feb68a'),
 s=>s.replace('node test/partial-owner-ocr-packaged-browser.mjs ordinary partial','true'),
 s=>s.replace('node test/partial-owner-ocr-packaged-browser.mjs sop partial','true'),
 s=>s.replace('node scripts/verify-dist.mjs --full-only','true'),
 s=>s+'\n      - uses: actions/upload-artifact@v4',
 s=>s+'\n      - run: npm run build',
 ])assert.equal(check(edit(source)),false);
});

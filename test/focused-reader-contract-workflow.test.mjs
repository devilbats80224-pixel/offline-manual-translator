import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
const source=readFileSync(new URL('../.github/workflows/focused-reader-contract-b85fd.yml',import.meta.url),'utf8');
const check=s=>{
 const exact=[
 'branches: [test/focused-reader-contract-66b76]',
 "github.event_name == 'push' && github.repository == 'devilbats80224-pixel/offline-manual-translator' && github.ref == 'refs/heads/test/focused-reader-contract-66b76'",
 'test "$(git rev-parse HEAD^)" = 66b76521ded173625cebe8838df1bfd3ececad27',
 'test "$(git rev-parse HEAD^^{tree})" = d446be1ffba0039d551d2374d682e4deb79663d8',
 'bash scripts/fetch-model.sh',
 'npm run build',
 'python3 -B scripts/ubuntu-cjk-font-artifact.py prepare',
 'node test/partial-owner-ocr-packaged-browser.mjs ordinary',
 'node test/partial-owner-ocr-packaged-browser.mjs sop',
 'node test/controlled-wipe-packaged-browser.mjs',
 'node test/native-sentence-fallback-browser.mjs',
 'for id in SOURCE NODE DEPS CACHE CONTRACTS BUNDLE RUNTIME ORDINARY SOP QUEUE GROUP; do',
 'test "$failed" = 0',
 ];
 return exact.every(x=>s.includes(x))&&(s.match(/npm run build/gu)||[]).length===1&&(s.match(/node scripts\/verify-dist\.mjs --full-only/gu)||[]).length===5&&(s.match(/!cancelled\(\) && steps\.source\.outcome == 'success' && steps\.bundle\.outcome == 'success' && steps\.runtime\.outcome == 'success'/gu)||[]).length===4&&!/upload-artifact|download-artifact|workflow_dispatch|pull_request|branches: \[main\]|continue-on-error:|permissions:\s*write/u.test(s);
};
test('diagnostic branch only: exact same build, all four changed-path checks and independent terminal summary',()=>assert.equal(check(source),true));
test('changed source, missing ordinary/SOP, queue, group, package check or extra upload rejected',()=>{
 for(const edit of [
 s=>s.replace('66b76521ded173625cebe8838df1bfd3ececad27','76b76521ded173625cebe8838df1bfd3ececad27'),
 s=>s.replace('node test/partial-owner-ocr-packaged-browser.mjs ordinary','true'),
 s=>s.replace('node test/partial-owner-ocr-packaged-browser.mjs sop','true'),
 s=>s.replace('node test/controlled-wipe-packaged-browser.mjs','true'),
 s=>s.replace('node test/native-sentence-fallback-browser.mjs','true'),
 s=>s.replace('node scripts/verify-dist.mjs --full-only','true'),
 s=>s+'\n      - uses: actions/upload-artifact@v4',
 s=>s+'\n      - run: npm run build',
 ])assert.equal(check(edit(source)),false);
});

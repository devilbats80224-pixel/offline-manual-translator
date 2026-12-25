import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const wf=await readFile(new URL('../.github/workflows/atomic-primary-host-diagnostic-a6b3855.yml',import.meta.url),'utf8');
function gate(s){
 assert.match(s,/^on:\n  push:\n    branches: \[review\/atomic-primary-host-diagnostic-a6b3855\]\npermissions:\n  contents: read\njobs:\n  diagnostic-bundle:\n/mu);
 assert.deepEqual([...s.matchAll(/^  ([a-z-]+):\n    name:/gmu)].map(m=>m[1]),['diagnostic-bundle','diagnostic-font','diagnostic-host']);
 assert.doesNotMatch(s,/pull_request|workflow_dispatch|workflow_run|id-token:|actions:|secrets\.|continue-on-error|pages-deploy|publisherSourcePdf|atomic-primary-native-worker-fixture|github\.token/u);
 const parts=s.split(/^  diagnostic-(?:bundle|font|host):$/mu).slice(1);assert.equal(parts.length,3);
 for(const p of parts){
  for(const pin of ['fetch-depth: 2','persist-credentials: false','test "$GITHUB_EVENT_NAME" = push','test "$GITHUB_REF" = refs/heads/review/atomic-primary-host-diagnostic-a6b3855','test "$GITHUB_REPOSITORY" = devilbats80224-pixel/offline-manual-translator','test "$(git rev-parse HEAD)" = "$GITHUB_SHA"','test "$(git rev-parse HEAD^)" = a6b38557a35985089e56e0ed9e346b9a84255a1f','test "$(git rev-parse "HEAD~1^{tree}")" = 64a31142a2b6532eca4b9440e86c30e9aa9d5a7c','test "$(git cat-file -p HEAD | grep -c \'^parent \')" = 1'])assert.ok(p.includes(pin),pin);
  assert.match(p,/test "\$\(git diff --name-only HEAD\^ HEAD \| LC_ALL=C sort\)" = "\$\(printf '%s\\n' \.github\/workflows\/atomic-primary-host-diagnostic-a6b3855\.yml test\/atomic-primary-font-direct\.py test\/atomic-primary-host-diagnostic-workflow\.test\.mjs test\/test_atomic_primary_font_direct\.py \| LC_ALL=C sort\)"/u);
 }
 const [bundle,font,host]=parts;
 assert.match(bundle,/bash scripts\/fetch-model\.sh\n          npm run build\n          npm run build -- --ci-test-fixture\n          \(cd dist && sha256sum \*\.html sop-contextual-session-v1\.mjs > SHA256SUMS\)\n          node scripts\/verify-dist\.mjs/u);
 assert.match(bundle,/bundle-id: \$\{\{ steps\.bundle-upload\.outputs\.artifact-id \}\}\n      bundle-digest: \$\{\{ steps\.bundle-upload\.outputs\.artifact-digest \}\}\n      manifest-sha: \$\{\{ steps\.bundle\.outputs\.manifest-sha \}\}/u);
 assert.match(bundle,/name: diagnostic-atomic-primary-html\n          path: dist\/\n          if-no-files-found: error\n          retention-days: 1/u);
 assert.match(font,/font-id: \$\{\{ steps\.font-upload\.outputs\.artifact-id \}\}\n      font-sha: \$\{\{ steps\.font\.outputs\.package-sha \}\}/u);
 assert.match(font,/run: python3 -B test\/atomic-primary-font-direct\.py "\$\{RUNNER_TEMP\}\/atomic-primary-font"/u);
 assert.match(font,/name: diagnostic-atomic-primary-font\n          path: \$\{\{ runner\.temp \}\}\/atomic-primary-font\/\n          if-no-files-found: error\n          retention-days: 1\n          compression-level: 0/u);
 assert.match(host,/needs: \[diagnostic-bundle, diagnostic-font\]\n    strategy:\n      fail-fast: false\n      matrix:\n        lane: \[native-atomic-primary-ordinary, native-atomic-primary-sop\]/u);
 assert.match(host,/repository: devilbats80224-pixel\/offline-manual-translator-public-fixtures\n          ref: 6716439664290cd205ae47d219b0c349fd14972f\n          path: fixed-public-fixtures\n          persist-credentials: false\n          sparse-checkout: \|\n            \/manifest.json\n            \/fixtures\/rit-asml.pdf\n          sparse-checkout-cone-mode: false/u);
 assert.ok(host.includes('18712042fed9d8f5d6cf903f365b2892f6be934f14910747b55de0e0e0e498a5')&&host.includes('311eb23235d25c57912cfc20ee2da7ae811d9ce074e8abdb2bb16e2fa25973d9'));
 assert.match(host,/artifact-ids: \$\{\{ needs\.diagnostic-bundle\.outputs\.bundle-id \}\}\n          digest-mismatch: error\n          path: dist/u);
 assert.match(host,/PACKAGE_MANIFEST_SHA: \$\{\{ needs\.diagnostic-bundle\.outputs\.manifest-sha \}\}[\s\S]*?test "\$\(sha256sum dist\/SHA256SUMS \| awk '\{print \$1\}'\)" = "\$PACKAGE_MANIFEST_SHA"\n          node scripts\/verify-dist\.mjs/u);
 assert.match(host,/artifact-ids: \$\{\{ needs\.diagnostic-font\.outputs\.font-id \}\}\n          digest-mismatch: error\n          path: \$\{\{ runner\.temp \}\}\/atomic-primary-font/u);
 assert.ok(font.includes('7d64b985f6fe128c99eae5610d5c047338e572bdcfb2bb09736be01b824a7f6c')&&host.includes('7d64b985f6fe128c99eae5610d5c047338e572bdcfb2bb09736be01b824a7f6c'));
 assert.match(host,/python3 -B scripts\/ubuntu-cjk-font-artifact\.py install "\$\{RUNNER_TEMP\}\/atomic-primary-font" "\$FONT_PACKAGE_SHA"\n      - name: Prepare pinned Chromium and independent Poppler\n        run: \|\n          npx playwright install --with-deps chromium\n          command -v pdftoppm >\/dev\/null \|\| sudo apt-get install -y poppler-utils\n      - name: Actual application original-position Preview and independent Save reopen\n        id: host\n        env:\n          LANE: \$\{\{ matrix\.lane \}\}\n        run: node test\/public-technical-phrase-browser\.mjs fixed-public-fixtures "\$LANE"/u);
 assert.equal((s.match(/uses: actions\/upload-artifact@v4/gu)??[]).length,2);assert.doesNotMatch(host,/upload-artifact/u);
 assert.equal((s.match(/rm -f -- "\$p\/font.deb" "\$p\/receipt.json"/gu)??[]).length,2);
 assert.ok(host.includes('failed/skipped is not accepted')&&host.includes('does not replace any release-required CI'));
}
test('exact isolated two genuine host lanes, one same-run bundle and signed font, no originals published',()=>gate(wf));
test('branch, source, artifact, exact original, font, independent lanes and mandatory host mutations fail closed',()=>{
 for(const [a,b] of [
  ['push:','pull_request:'],['branches: [review/atomic-primary-host-diagnostic-a6b3855]','branches: [main]'],['contents: read','contents: write'],
  ['a6b38557a35985089e56e0ed9e346b9a84255a1f','0'.repeat(40)],['64a31142a2b6532eca4b9440e86c30e9aa9d5a7c','0'.repeat(40)],
  ['persist-credentials: false','persist-credentials: true'],['retention-days: 1','retention-days: 7'],['npm run build -- --ci-test-fixture','true'],
  ['lane: [native-atomic-primary-ordinary, native-atomic-primary-sop]','lane: [native-atomic-primary-ordinary]'],['fail-fast: false','fail-fast: true'],
  ['digest-mismatch: error','digest-mismatch: warn'],['path: dist/','path: fixed-public-fixtures/'],
  ['/fixtures/rit-asml.pdf\n          sparse','/fixtures\n          sparse'],['311eb23235d25c57912cfc20ee2da7ae811d9ce074e8abdb2bb16e2fa25973d9','0'.repeat(64)],
  ['7d64b985f6fe128c99eae5610d5c047338e572bdcfb2bb09736be01b824a7f6c','0'.repeat(64)],
  ['python3 -B test/atomic-primary-font-direct.py','true'],['run: node test/public-technical-phrase-browser.mjs fixed-public-fixtures "$LANE"','run: true'],['failed/skipped is not accepted','pass'],
  ['node scripts/verify-dist.mjs','true'],['needs: [diagnostic-bundle, diagnostic-font]','needs: [diagnostic-bundle]']
 ]){const changed=wf.replace(a,b);assert.notEqual(changed,wf);assert.throws(()=>gate(changed));}
});

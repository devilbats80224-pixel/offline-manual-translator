import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const source=readFileSync(new URL('../.github/workflows/native-fit-readback-app-diagnostic-4e5dc4d.yml',import.meta.url),'utf8');
function strict(s){
 assert.match(s,/^on:\n  push:\n    branches: \[review\/native-fit-readback-app-4e5dc4d\]\npermissions:\n  contents: read/mu);
 assert.doesNotMatch(s,/pull_request|workflow_dispatch|workflow_run|id-token:|actions:|secrets\.|pages-deploy|continue-on-error|signed-noto-tc-face\.py|public-technical-phrase-browser\.mjs/u);
 assert.equal((s.match(/npm run build/gu)??[]).length,1);
 assert.equal((s.match(/fetch-depth: 2/gu)??[]).length,3);
 assert.equal((s.match(/test "\$\(git rev-parse HEAD~1\)" = 4e5dc4d2e7cc8b3c71c92e6073829971194f001d/gu)??[]).length,3);
 assert.equal((s.match(/test "\$\(git rev-parse 'HEAD~1\^\{tree\}'\)" = 39c762d0697174938eb79262f78c60bf15245d08/gu)??[]).length,3);
 assert.match(s,/needs: \[bundle, font\]\n    strategy:\n      fail-fast: false\n      matrix:\n        lane: \[ordinary, sop\]/u);
 assert.match(s,/sparse-checkout: \|\n            \/manifest\.json\n            \/fixtures\/foamtec-35\.pdf\n          sparse-checkout-cone-mode: false/u);
 for(const pin of ['6716439664290cd205ae47d219b0c349fd14972f','18712042fed9d8f5d6cf903f365b2892f6be934f14910747b55de0e0e0e498a5','fc1db5e63dbbd88707c247779d1a218aec441c8764069e7e9646553e3f3d0e1f','7d64b985f6fe128c99eae5610d5c047338e572bdcfb2bb09736be01b824a7f6c'])assert.ok(s.includes(pin));
 assert.equal((s.match(/native-fit-full-\$\{\{ github\.run_id \}\}-\$\{\{ github\.run_attempt \}\}/gu)??[]).length,2);
 assert.equal((s.match(/native-fit-font-\$\{\{ github\.run_id \}\}-\$\{\{ github\.run_attempt \}\}/gu)??[]).length,2);
 assert.equal((s.match(/uses: actions\/upload-artifact@v4/gu)??[]).length,2);
 assert.match(s,/uses: actions\/upload-artifact@v4\n        with:\n          name: native-fit-full-[^\n]+\n          path: dist\//u);
 assert.match(s,/uses: actions\/upload-artifact@v4\n        with:\n          name: native-fit-font-[^\n]+\n          path: \$\{\{ runner\.temp \}\}\/native-fit-app-font\//u);
 assert.match(s,/test "\$\(sha256sum dist\/SHA256SUMS \| awk '\{print \$1\}'\)" = "\$FULL_MANIFEST_SHA"/u);
 assert.match(s,/node test\/native-fit-disjoint-packaged-browser\.mjs fixed-public-fixtures "\$LANE"/u);
 assert.ok(s.includes('python3 -B scripts/ubuntu-cjk-font-artifact.py install')&&s.includes('command -v pdftoppm'));
 assert.ok(s.includes('test "$SOURCE" = success && test "$FIXTURE" = success && test "$RUNTIME" = success && test "$SOURCE_PROOF" = success && test "$PHYSICAL" = success'));
}
test('one shared immutable full package and signed default font, two independent actual lanes',()=>strict(source));
test('wrong branch/source, removed lane, artifact, or waived actual gate fails contract',()=>{
 for(const bad of [source.replace('fetch-depth: 2','fetch-depth: 1'),source.replace('4e5dc4d2e7cc8b3c71c92e6073829971194f001d','0'.repeat(40)),source.replace('branches: [review/native-fit-readback-app-4e5dc4d]','branches: [main]'),source.replace('lane: [ordinary, sop]','lane: [ordinary]'),source.replace('fc1db5e63dbbd88707c247779d1a218aec441c8764069e7e9646553e3f3d0e1f','0'.repeat(64)),source.replace('node test/native-fit-disjoint-packaged-browser.mjs fixed-public-fixtures "$LANE"','true'),source.replace('path: dist/','path: fixed-public-fixtures/'),source.replace('id: physical','continue-on-error: true\n        id: physical')])assert.throws(()=>strict(bad));
});

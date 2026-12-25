import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const required=await readFile(new URL('../.github/workflows/verify.yml',import.meta.url),'utf8');
const diag=await readFile(new URL('../.github/workflows/unified-root-diagnostics-d223.yml',import.meta.url),'utf8');
const lanes=['raster-arizona-ordinary','raster-arizona-sop','native-fo13-ordinary','native-fo13-sop','native-mit-precondition-ordinary','native-mit-precondition-sop'];
const header='name: Focused diagnostic evidence only\non:\n  push:\n    branches: [test/unified-root-diagnostics-d223]\npermissions:\n  contents: read\njobs:\n';
const guard="    if: github.event_name == 'push' && github.repository == 'devilbats80224-pixel/offline-manual-translator' && github.ref == 'refs/heads/test/unified-root-diagnostics-d223'\n";
const identity=`      - name: Verify exact diagnostic candidate checkout and base
        run: |
          set -euo pipefail
          test "$GITHUB_EVENT_NAME" = push
          test "$GITHUB_REF" = refs/heads/test/unified-root-diagnostics-d223
          test "$GITHUB_REPOSITORY" = devilbats80224-pixel/offline-manual-translator
          test "$(git rev-parse HEAD)" = "$GITHUB_SHA"
          test "$(git rev-parse HEAD^)" = d2234981c54a94029818aa281f78960ead36facd
          test "$(git rev-list --parents -n 1 HEAD | awk '{print NF}')" = 2
`;
const manifest=`      - name: Verify exact same-run diagnostic bundle manifest
        env:
          DIAGNOSTIC_MANIFEST_SHA: \${{ needs.bundle.outputs.publisher-manifest-sha }}
        run: |
          set -euo pipefail
          [[ "$DIAGNOSTIC_MANIFEST_SHA" =~ ^[a-f0-9]{64}$ ]]
          test "$(sha256sum dist/SHA256SUMS | awk '{print $1}')" = "$DIAGNOSTIC_MANIFEST_SHA"
`;
const names=['bundle','ubuntu-font','public-technical-reading','historical-anchor-replay'];
function jobMap(workflow){
 workflow=workflow.slice(workflow.indexOf('jobs:\n')+6);
 const starts=[...workflow.matchAll(/^  ([a-z][a-z-]+):\n/gm)];
 return Object.fromEntries(starts.map((m,i)=>[m[1],workflow.slice(m.index,starts[i+1]?.index??workflow.length).trimEnd()+'\n']));
}
function valid(source){
 try{
  if(!source.startsWith(header))return false;
  const blocks=jobMap(source),old=jobMap(required);
  if(JSON.stringify(Object.keys(blocks))!==JSON.stringify(names))return false;
  // Strip precisely the explicitly reviewed additions. All remaining steps,
  // artifact producers/consumers, dependency commands and physical tests
  // must be byte-identical to the actual existing required workflow.
  for(const name of names.slice(0,3)){
   let b=blocks[name];
   assert.equal(b.split(guard).length,2);b=b.replace(guard,'');
   assert.equal(b.split(identity).length,2);b=b.replace(identity,'');
   assert.ok(b.includes('    name: Diagnostic only - '));b=b.replace('    name: Diagnostic only - ','    name: ');
   const original='      - uses: actions/checkout@v5\n',custody=original+'        with:\n          fetch-depth: 2\n          persist-credentials: false\n';
   assert.ok(b.includes(custody));
   const firstCheckout=old[name].slice(old[name].indexOf(original)+original.length);
   b=b.replace(custody,original+(firstCheckout.startsWith('        with:\n          persist-credentials: false\n')?'        with:\n          persist-credentials: false\n':''));
   if(name==='public-technical-reading'){
    const matrix='        lane: ['+lanes.join(', ')+']';
    assert.ok(b.includes(matrix)&&b.includes(manifest));b=b.replace(manifest,'');
    b=b.replace(matrix,old[name].match(/^        lane: \[[^\n]+\]$/mu)[0]);
   }
   assert.equal(b,old[name],name);
  }
  // The anchor diagnostic uses the exact same candidate checkout, fixed
  // public fixture pin, package download/verification and same-run manifest.
  // It does not duplicate the producer, request a new network provider,
  // change any required workflow or publish a raw/model result.
  const technical=blocks['public-technical-reading'];
  const shared=technical.slice(technical.indexOf('    steps:\n'),technical.indexOf('      - uses: actions/download-artifact@70fc10c6'));
  const expectedAnchor=`  historical-anchor-replay:
    name: Diagnostic only - Exact historical anchor model replay
${guard}    needs: [bundle]
    runs-on: ubuntu-24.04
    timeout-minutes: 18
${shared}      - name: Bind exact historical public source revision
        run: |
          set -euo pipefail
          revision=619598f3e568a61990ba56e060bbe2d0dce7d0a1
          if ! git cat-file -e "$revision^{commit}"; then
            git fetch --no-tags --depth=1 origin "$revision"
          fi
          test "$(git cat-file -t "$revision")" = commit
          test "$(git rev-parse "$revision^{commit}")" = "$revision"
          test "$(git rev-parse HEAD)" = "$GITHUB_SHA"
          test "$(git rev-parse HEAD^)" = d2234981c54a94029818aa281f78960ead36facd
          test "$(sha256sum fixed-public-fixtures/fixtures/foamtec-08.pdf | cut -d' ' -f1)" = bff1e8332c9d8b8d0adb7d3edeb743a56c362498d70a094d9d7c8c846f9b6b67
      - name: Prepare pinned Chromium
        run: npx playwright install --with-deps chromium
      - name: Actual exact historical anchor replay and independent positive control
        id: anchor-replay
        run: node test/anchor-historical-replay-browser.mjs fixed-public-fixtures/fixtures/foamtec-08.pdf
      - name: Report exact historical replay failure
        if: failure()
        env:
          ANCHOR_RESULT: \${{ steps.anchor-replay.outcome }}
        run: |
          printf 'Expected: 25 exact historical anchor requests and one valid explicit positive control, zero outward requests. Actual: replay=%s; first failing typed stage above. No runtime approval or release acceptance.\\n' "$ANCHOR_RESULT" >> "$GITHUB_STEP_SUMMARY"
`;
  assert.equal(blocks['historical-anchor-replay'],expectedAnchor);
  return true;
 }catch{return false;}
}
test('exact d223 required workflow untouched; diagnostic branch scope, six fixed-corpus physical lanes and existing package/font proof commands byte-identical',()=>{
 assert.equal(createHash('sha256').update(required).digest('hex'),'10af8baed0a2b0ce479b164fd8d73592e75ae8c88deb22dc10804794ede50948');
 assert.equal(valid(diag),true);
 assert.equal((diag.match(/actions\/upload-artifact@v4/g)??[]).length,2);
 assert.ok(!/secrets\.|id-token:|pages: write|actions: write|workflow_dispatch:|pull_request:|workflow_run:/u.test(diag));
});
test('actual mutations of branch, exact base, permission, package linkage, physical lane or inherited gate refuse',()=>{
 for(const mutate of [
  s=>s.replace('branches: [test/unified-root-diagnostics-d223]','branches: [main]'),
  s=>s.replace('contents: read','contents: write'),
  s=>s.replace('Diagnostic only - Build pinned HTML once','Build pinned HTML once'),
  s=>s.replace('fetch-depth: 2','fetch-depth: 1'),
  s=>s.replace('d2234981c54a94029818aa281f78960ead36facd','0'.repeat(40)),
  s=>s.replace('raster-arizona-sop, ',''),
  s=>s.replace('digest-mismatch: error','digest-mismatch: warn'),
  s=>s.replace('node scripts/verify-dist.mjs','true'),
  s=>s.replace('node test/public-technical-phrase-browser.mjs fixed-public-fixtures "$LANE"','true'),
  s=>s.replace('test "$(sha256sum dist/SHA256SUMS | awk \'{print $1}\')" = "$DIAGNOSTIC_MANIFEST_SHA"','true'),
  s=>s.replace('git fetch --no-tags --depth=1 origin', 'git fetch origin'),
  s=>s.replace('619598f3e568a61990ba56e060bbe2d0dce7d0a1','0'.repeat(40)),
  s=>s.replace('node test/anchor-historical-replay-browser.mjs fixed-public-fixtures/fixtures/foamtec-08.pdf','true'),
  s=>s+'\n  pages-deploy:\n    name: unexpected deploy\n'
 ]){const m=mutate(diag);assert.notEqual(m,diag);assert.equal(valid(m),false);}
});

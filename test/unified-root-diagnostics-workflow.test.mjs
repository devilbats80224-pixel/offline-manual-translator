import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const required=await readFile(new URL('../.github/workflows/verify.yml',import.meta.url),'utf8');
const diag=await readFile(new URL('../.github/workflows/unified-root-diagnostics-d223.yml',import.meta.url),'utf8');
const lanes=['native-fo13-ordinary','native-fo13-sop'];
const header='name: Focused Fo13 Save failure proof only\non:\n  push:\n    branches: [test/fo13-save-owner-c62248f]\npermissions:\n  contents: read\njobs:\n';
const guard="    if: github.event_name == 'push' && github.repository == 'devilbats80224-pixel/offline-manual-translator' && github.ref == 'refs/heads/test/fo13-save-owner-c62248f'\n";
const identity=`      - name: Verify exact diagnostic candidate checkout and base
        run: |
          set -euo pipefail
          test "$GITHUB_EVENT_NAME" = push
          test "$GITHUB_REF" = refs/heads/test/fo13-save-owner-c62248f
          test "$GITHUB_REPOSITORY" = devilbats80224-pixel/offline-manual-translator
          test "$(git rev-parse HEAD)" = "$GITHUB_SHA"
          test "$(git rev-parse HEAD^)" = c62248f137fc26b3422f70655b3b360de12c9f02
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
const ownerUnit='      - name: Focused owner transaction and existing Fo13 regressions\n        run: node --test test/protected-owner-paint-transaction.test.mjs test/public-fo13-preview-diagnostic.test.mjs test/fo13-clean-preview-proof.test.mjs test/fo13-saved-failure-diagnostic.test.mjs test/unified-root-diagnostics-workflow.test.mjs\n';
const ownerFixture="      - name: Exact Fo13 original native resource and owner geometry proof\n        if: matrix.lane == 'native-fo13-ordinary'\n        run: |\n          node --input-type=module <<'FO13'\n          import {readFile} from 'node:fs/promises';\n          import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';\n          import {verifyFo13NativeOmission} from './test/fo13-two-line-native-omission-fixture.mjs';\n          const source=new Uint8Array(await readFile('fixed-public-fixtures/fixtures/foamtec-13.pdf'));\n          const open=(data,options)=>getDocument({data,isEvalSupported:false,disableFontFace:true,useSystemFonts:false,verbosity:VerbosityLevel.ERRORS,...options});\n          const proof=await verifyFo13NativeOmission({source,open,OPS});\n          console.log(JSON.stringify({fo13NativeProof:proof}));\n          FO13\n";
const names=['bundle','ubuntu-font','public-technical-reading'];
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
  for(const name of names){
   let b=blocks[name];
   assert.equal(b.split(guard).length,2);b=b.replace(guard,'');
   assert.equal(b.split(identity).length,2);b=b.replace(identity,'');
   assert.ok(b.includes('    name: Diagnostic only - '));b=b.replace('    name: Diagnostic only - ','    name: ');
   const original='      - uses: actions/checkout@v5\n',custody=original+'        with:\n          fetch-depth: 2\n          persist-credentials: false\n';
   assert.ok(b.includes(custody));
   const firstCheckout=old[name].slice(old[name].indexOf(original)+original.length);
   b=b.replace(custody,original+(firstCheckout.startsWith('        with:\n          persist-credentials: false\n')?'        with:\n          persist-credentials: false\n':''));
   if(name==='bundle'){assert.equal(b.split(ownerUnit).length,2);b=b.replace(ownerUnit,'');}
   if(name==='public-technical-reading'){
    assert.equal(b.split(ownerFixture).length,2);b=b.replace(ownerFixture,'');
    const matrix='        lane: ['+lanes.join(', ')+']';
    assert.ok(b.includes(matrix)&&b.includes(manifest));b=b.replace(manifest,'');
    b=b.replace(matrix,old[name].match(/^        lane: \[[^\n]+\]$/mu)[0]);
   }
   assert.equal(b,old[name],name);
  }
  return true;
 }catch{return false;}
}
test('exact d223 required workflow untouched; diagnostic branch scope, two fixed-corpus Fo13 physical lanes and existing package/font proof commands byte-identical',()=>{
 assert.equal(createHash('sha256').update(required).digest('hex'),'10af8baed0a2b0ce479b164fd8d73592e75ae8c88deb22dc10804794ede50948');
 assert.equal(valid(diag),true);
 assert.equal((diag.match(/actions\/upload-artifact@v4/g)??[]).length,2);
 assert.ok(!/secrets\.|id-token:|pages: write|actions: write|workflow_dispatch:|pull_request:|workflow_run:/u.test(diag));
});
test('actual mutations of branch, exact base, permission, package linkage, physical lane or inherited gate refuse',()=>{
 for(const mutate of [
  s=>s.replace('branches: [test/fo13-save-owner-c62248f]','branches: [main]'),
  s=>s.replace('contents: read','contents: write'),
  s=>s.replace('Diagnostic only - Build pinned HTML once','Build pinned HTML once'),
  s=>s.replace('fetch-depth: 2','fetch-depth: 1'),
  s=>s.replace('c62248f137fc26b3422f70655b3b360de12c9f02','0'.repeat(40)),
  s=>s.replace('native-fo13-ordinary, ',''),
  s=>s.replace(ownerUnit,''),
  s=>s.replace(ownerFixture,''),
  s=>s.replace('digest-mismatch: error','digest-mismatch: warn'),
  s=>s.replace('node scripts/verify-dist.mjs','true'),
  s=>s.replace('node test/public-technical-phrase-browser.mjs fixed-public-fixtures "$LANE"','true'),
  s=>s.replace('test "$(sha256sum dist/SHA256SUMS | awk \'{print $1}\')" = "$DIAGNOSTIC_MANIFEST_SHA"','true'),
  s=>s+'\n  pages-deploy:\n    name: unexpected deploy\n'
 ]){const m=mutate(diag);assert.notEqual(m,diag);assert.equal(valid(m),false);}
});

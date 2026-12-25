import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const workflow=readFileSync(new URL('../.github/workflows/letter-anchor-ab-d223.yml',import.meta.url),'utf8');
function valid(s){
 const exact=[
 'branches: [test/letter-anchor-ab-d223]',
 "github.event_name == 'push' && github.repository == 'devilbats80224-pixel/offline-manual-translator' && github.ref == 'refs/heads/test/letter-anchor-ab-d223'",
 'test "$(git rev-parse HEAD^)" = d2234981c54a94029818aa281f78960ead36facd',
 'ref: 3ff534631ccfef82e0e0dff36a51c94fcd037530',
 'LETTER_ANCHOR_PACKAGE_SOURCE_DIR: package-source',
 '/package-lock.json\n            /assets.sha256.json\n            /src/engine-wasm-core.mjs\n            /src/engine-worker.mjs\n            /src/engine.mjs\n            /src/packed-resource.mjs\n            /src/local-model-request-observation.mjs',
 'test "$(git -C package-source rev-parse HEAD)" = "$LETTER_ANCHOR_PACKAGE_SOURCE_SHA"',
 '3afbabe79001fe3b65c2f79117f682a490c2a12c80758c35eba11b75518b4280',
 'ref: 6716439664290cd205ae47d219b0c349fd14972f',
 'sparse-checkout-cone-mode: false',
 '/manifest.json\n            /fixtures/foamtec-10.pdf\n            /fixtures/foamtec-12.pdf\n            /fixtures/asml-cornell-job-programming.pdf\n            /fixtures/asml-cornell-stepper-training.pdf\n            /fixtures/foamtec-14.pdf',
 '18712042fed9d8f5d6cf903f365b2892f6be934f14910747b55de0e0e0e498a5',
 '.run_attempt == 1 and .status == "completed" and .conclusion == "failure"',
 '.id == 160145159475 and .run_id == 51801377091',
 '.conclusion == "success" and .name == "Diagnostic only - Build pinned HTML once"',
 '.id == 17853384902 and .name == "offline-html" and .size_in_bytes == 94070265',
 '.digest == "sha256:e4ff9f78c1e9c312c4c92d29b1e0247607b9c268a689f3d29e971120f9ee4eee"',
 "artifact-ids: '17853384902'",
 "run-id: '51801377091'",
 'digest-mismatch: error',
 'node scripts/verify-dist.mjs',
 'LETTER_ANCHOR_PACKAGE_SHA: 5b2a7263aabbdb53b7a1ae107f1ec5cebb6d005a1f626b94260249adeb5dc8ce',
 'test "$(sha256sum \'dist/維修手冊_離線翻譯.html\' | cut -d\' \' -f1)" = "$LETTER_ANCHOR_PACKAGE_SHA"',
 'run: node test/letter-anchor-ab-hosted.mjs fixed-public-fixtures',
 ];
 return exact.every(x=>s.includes(x))&&(s.match(/uses: actions\/download-artifact@/gu)||[]).length===1&&!/npm run build|fetch-model|upload-artifact|workflow_dispatch|pull_request|push:\s*\n\s*branches:\s*\[main|permissions:\s*write|continue-on-error:/u.test(s);
}
test('one exact prior artifact; pinned job, source, fixture and verification; no build, upload or release',()=>assert.equal(valid(workflow),true));
test('wrong run/artifact, loose digest, missing checksum, wrong source or extra build fail the workflow contract',()=>{
 for(const s of [
 workflow.replace("run-id: '51801377091'","run-id: '51801377092'"),
 workflow.replace("artifact-ids: '17853384902'","artifact-ids: '17853384903'"),
 workflow.replace('digest-mismatch: error','digest-mismatch: warn'),
 workflow.replace('node scripts/verify-dist.mjs','true'),
 workflow.replace('ref: 3ff534631ccfef82e0e0dff36a51c94fcd037530','ref: main'),
 workflow.replace('branches: [test/letter-anchor-ab-d223]','branches: [main]'),
 workflow+'\n      - run: npm run build',
 workflow+'\n      - uses: actions/upload-artifact@v4',
 ])assert.equal(valid(s),false);
});

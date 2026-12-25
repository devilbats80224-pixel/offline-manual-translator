import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const original=readFileSync(new URL('../.github/workflows/native-fit-disjoint-diagnostic-65382d.yml',import.meta.url),'utf8');
function verify(s){
 assert.match(s,/^on:\n  push:\n    branches: \[review\/native-fit-disjoint-65382d\]\npermissions:\n  contents: read\njobs:\n  actual-fo35-fit:/mu);
 assert.doesNotMatch(s,/pull_request|workflow_dispatch|workflow_run|id-token:|actions:|secrets\.|upload-artifact|pages-deploy|publisherSourcePdf|download-artifact|npm run build|continue-on-error/u);
 assert.ok(s.includes('test "$GITHUB_EVENT_NAME" = push')&&s.includes('test "$GITHUB_REF" = refs/heads/review/native-fit-disjoint-65382d')&&s.includes('test "$GITHUB_REPOSITORY" = devilbats80224-pixel/offline-manual-translator'));
 for(const pin of ['29a0ea2b6a0ce4dfafe9e0a47e98adffa2e5156f','65382d74486bc2afc857d3f038b482d492450111','c2395784c2085afd8f0d63c9d812ad0f167bfd93','6716439664290cd205ae47d219b0c349fd14972f','18712042fed9d8f5d6cf903f365b2892f6be934f14910747b55de0e0e0e498a5','fc1db5e63dbbd88707c247779d1a218aec441c8764069e7e9646553e3f3d0e1f','7d64b985f6fe128c99eae5610d5c047338e572bdcfb2bb09736be01b824a7f6c'])assert.ok(s.includes(pin));
 assert.match(s,/sparse-checkout: \|\n            \/manifest\.json\n            \/fixtures\/foamtec-35\.pdf\n          sparse-checkout-cone-mode: false/u);
 assert.equal((s.match(/persist-credentials: false/gu)??[]).length,2);
 const order=['verifyActualDisjointFitSource','id: font','FONT_PACKAGE_SHA','id: physical','node test/native-fit-disjoint-physical-fixture.mjs fixed-public-fixtures','Diagnostic evidence boundary'];let prev=-1;for(const x of order){const i=s.indexOf(x);assert.ok(i>prev);prev=i;}
 assert.match(s,/id: physical\n        run: node test\/native-fit-disjoint-physical-fixture\.mjs fixed-public-fixtures/u);
 assert.ok(s.includes('timeout-minutes: 12')&&s.includes('git diff --quiet HEAD^^ HEAD')&&s.includes('git diff --name-only HEAD^ HEAD'));
}
test('only exact branch, pinned Fo35 and signed font may execute real physical proof',()=>verify(original));
test('mutated branch, source, font, actual proof or waiver are rejected',()=>{
 for(const bad of [
  original.replace('branches: [review/native-fit-disjoint-65382d]','branches: [main]'),
  original.replace('fc1db5e63dbbd88707c247779d1a218aec441c8764069e7e9646553e3f3d0e1f','0'.repeat(64)),
  original.replace('7d64b985f6fe128c99eae5610d5c047338e572bdcfb2bb09736be01b824a7f6c','0'.repeat(64)),
  original.replace('run: node test/native-fit-disjoint-physical-fixture.mjs fixed-public-fixtures','run: true'),
  original.replace('id: physical','continue-on-error: true\n        id: physical'),
 ])assert.throws(()=>verify(bad));
});

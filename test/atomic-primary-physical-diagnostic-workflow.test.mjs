import test from 'node:test';import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';
const workflow=await readFile(new URL('../.github/workflows/atomic-primary-physical-diagnostic-c9c8873.yml',import.meta.url),'utf8');
function strict(s){
 assert.match(s,/^on:\n  push:\n    branches: \[review\/atomic-primary-physical-c9c8873\]\npermissions:\n  contents: read\njobs:\n  actual-rit-worker:\n/mu);
 assert.equal([...s.matchAll(/^  [A-Za-z0-9_-]+:\n    name:/gmu)].length,1);assert.doesNotMatch(s,/pull_request|workflow_dispatch|workflow_run|id-token:|actions:|secrets\.|upload-artifact|pages-deploy|publisherSourcePdf|download-artifact|npm run build/u);
 assert.ok(s.includes('test "$GITHUB_EVENT_NAME" = push')&&s.includes('test "$GITHUB_REF" = refs/heads/review/atomic-primary-physical-c9c8873'));
 assert.ok(s.includes('c9c88731d2094dc591fbc25f52b8625ad09fc9ed')&&s.includes('cd341dede1926b72cb92bf5515966d5eff311218')&&s.includes('9351dac951a6b914de6d89647e9ff057ab07c611')&&s.includes('git diff --quiet HEAD^^^ HEAD')&&s.includes('b24e7f80e119e939a31d7a091ecc2b7f0bcd73fa')&&s.includes('fd67d06ecac69d08b854abb0357ba9336631d4de')&&s.includes('fetch-depth: 4'));
 assert.ok(s.includes('ref: 6716439664290cd205ae47d219b0c349fd14972f')&&s.includes('18712042fed9d8f5d6cf903f365b2892f6be934f14910747b55de0e0e0e498a5')&&s.includes('311eb23235d25c57912cfc20ee2da7ae811d9ce074e8abdb2bb16e2fa25973d9'));
 assert.match(s,/sparse-checkout: \|\n            \/manifest\.json\n            \/fixtures\/rit-asml\.pdf\n          sparse-checkout-cone-mode: false/u);
 assert.equal((s.match(/persist-credentials: false/gu)??[]).length,2);
 assert.ok(s.includes('python3 -B test/atomic-primary-font-direct.py')&&s.includes('7d64b985f6fe128c99eae5610d5c047338e572bdcfb2bb09736be01b824a7f6c'));
 assert.ok(s.indexOf('node test/atomic-primary-native-focused-source.mjs fixed-public-fixtures')<s.indexOf('python3 -B test/atomic-primary-font-direct.py')&&s.indexOf('python3 -B test/atomic-primary-font-direct.py')<s.indexOf('node test/atomic-primary-native-worker-fixture.mjs fixed-public-fixtures'));
 assert.ok(s.includes('if: always()')&&s.includes('rm -f -- "$p/font.deb" "$p/receipt.json"')&&s.includes('not an application Preview/Save or release receipt'));
}
test('one exact branch-only diagnostic job, read-only, fixed RIT source and same signed font, no publication',()=>strict(workflow));
test('diagnostic trigger, scope, source, font, artifact and gate mutations fail closed',()=>{
 for(const mutation of [s=>s.replace('push:','pull_request:'),s=>s.replace('branches: [review/atomic-primary-physical-c9c8873]','branches: [main]'),s=>s.replace('contents: read','contents: write'),s=>s.replace('persist-credentials: false','persist-credentials: true'),s=>s.replace('/fixtures/rit-asml.pdf\n          sparse','/fixtures\n          sparse'),s=>s.replace('c9c88731d2094dc591fbc25f52b8625ad09fc9ed','0'.repeat(40)),s=>s.replace('7d64b985f6fe128c99eae5610d5c047338e572bdcfb2bb09736be01b824a7f6c','0'.repeat(64)),s=>s+'\n      - uses: actions/upload-artifact@v4\n']){const changed=mutation(workflow);assert.notEqual(changed,workflow);assert.throws(()=>strict(changed));}
});

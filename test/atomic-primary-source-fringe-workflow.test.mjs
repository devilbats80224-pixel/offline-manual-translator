import test from 'node:test';import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';
const wf=await readFile(new URL('../.github/workflows/atomic-primary-source-fringe-80718c9.yml',import.meta.url),'utf8');
function gate(s){
 assert.match(s,/^on:\n  push:\n    branches: \[review\/atomic-primary-source-fringe-80718c9\]\npermissions:\n  contents: read\njobs:\n  source-fringe:\n/mu);
 assert.equal([...s.matchAll(/^  [a-z-]+:\n    name:/gmu)].length,1);
 assert.doesNotMatch(s,/pull_request|workflow_dispatch|workflow_run|id-token:|actions:|secrets\.|continue-on-error|upload-artifact|download-artifact|fetch-model|npm run build|public-technical-phrase-browser|pdftoppm/u);
 assert.ok(s.includes('fetch-depth: 2')&&s.includes('80718c9b2a9f281de83b7baec4f69871f6b7b617')&&s.includes('71fe3dd9a00e052cd232ea44173ffe7dc0d81b97')&&s.includes('HEAD~1^{tree}')&&s.includes('git diff --name-only HEAD^ HEAD'));
 assert.equal((s.match(/persist-credentials: false/gu)??[]).length,2);
 assert.match(s,/ref: 6716439664290cd205ae47d219b0c349fd14972f\n          path: fixed-public-fixtures\n          persist-credentials: false\n          sparse-checkout: \|\n            \/manifest.json\n            \/fixtures\/rit-asml.pdf\n          sparse-checkout-cone-mode: false/u);
 assert.ok(s.includes('18712042fed9d8f5d6cf903f365b2892f6be934f14910747b55de0e0e0e498a5')&&s.includes('311eb23235d25c57912cfc20ee2da7ae811d9ce074e8abdb2bb16e2fa25973d9')&&s.includes('7d64b985f6fe128c99eae5610d5c047338e572bdcfb2bb09736be01b824a7f6c'));
 assert.match(s,/run: python3 -B test\/atomic-primary-font-direct\.py "\$\{RUNNER_TEMP\}\/atomic-primary-font"/u);
 assert.match(s,/run: npx playwright install --with-deps chromium\n      - name: Actual selected source visibility fringe at both normal renderer scales\n        id: attribution\n        run: node test\/atomic-primary-source-fringe-browser\.mjs fixed-public-fixtures/u);
 assert.ok(s.includes('source attribution is not paint/placement or release acceptance')&&s.includes('rm -f -- "$p/font.deb" "$p/receipt.json"'));
}
test('source-only exact one-job bounded hosted diagnostic',()=>gate(wf));
test('mutated trigger, source, permission, dependency, or physical diagnostic denies',()=>{for(const [a,b] of [['push:','pull_request:'],['branches: [review/atomic-primary-source-fringe-80718c9]','branches: [main]'],['contents: read','contents: write'],['persist-credentials: false','persist-credentials: true'],['80718c9b2a9f281de83b7baec4f69871f6b7b617','0'.repeat(40)],['71fe3dd9a00e052cd232ea44173ffe7dc0d81b97','0'.repeat(40)],['/fixtures/rit-asml.pdf\n          sparse','/fixtures\n          sparse'],['311eb23235d25c57912cfc20ee2da7ae811d9ce074e8abdb2bb16e2fa25973d9','0'.repeat(64)],['7d64b985f6fe128c99eae5610d5c047338e572bdcfb2bb09736be01b824a7f6c','0'.repeat(64)],['run: python3 -B test/atomic-primary-font-direct.py','run: true'],['run: node test/atomic-primary-source-fringe-browser.mjs fixed-public-fixtures','run: true'],['source attribution is not paint/placement or release acceptance','accepted placement']]){const v=wf.replace(a,b);assert.notEqual(v,wf);assert.throws(()=>gate(v));}});

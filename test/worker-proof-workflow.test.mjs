import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const workflow=readFileSync(new URL('../.github/workflows/worker-proof.yml',import.meta.url),'utf8');
const required=readFileSync(new URL('../.github/workflows/verify.yml',import.meta.url),'utf8');
test('supplemental branch proof cannot run on main or PR and cannot deploy or upload',()=>{
 assert.match(workflow,/^on:\n  push:\n    branches: \['review\/worker-proof-\*'\]\npermissions:\n  contents: read\njobs:/m);
 assert.match(workflow,/github\.event_name == 'push'.*startsWith\(github\.ref, 'refs\/heads\/review\/worker-proof-'\)/);
 assert.match(workflow,/test "\$GITHUB_REF" = refs\/heads\/review\/worker-proof-c81b9818/);
 assert.equal((workflow.match(/persist-credentials: false/g)||[]).length,2);
 assert.doesNotMatch(workflow,/pull_request|workflow_dispatch|actions:\s*write|id-token|secrets\.|upload-artifact|deploy-pages|environment:|pages:\s*write/);
 assert.equal(createHash('sha256').update(required).digest('hex'),'78d1cab8ab9fb289215684261c9ee266acde532383795c13e0b01d5f892bd812');
 assert.match(required,/pull_request:\n  push:\n    branches: \[main\]/);
 assert.match(required,/node test\/native-trailing-url-worker-fixture\.mjs fixed-public-fixtures/);
});
test('supplemental proof binds original checkout, build and typed-only physical source/worker results',()=>{
 for(const fragment of ['git rev-parse HEAD','"$GITHUB_SHA"','0db32b4283ea759efab46b9fa6544db12dbcea63f55adfda701f8d9610cf803f','6716439664290cd205ae47d219b0c349fd14972f','18712042fed9d8f5d6cf903f365b2892f6be934f14910747b55de0e0e0e498a5','npm ci --ignore-scripts','ensure-ubuntu-zh-tw-font.sh','npm run build -- --lite','node scripts/verify-dist.mjs','node test/public-technical-phrase-fixtures.mjs fixed-public-fixtures','node test/native-trailing-url-worker-fixture.mjs fixed-public-fixtures','sourceCohorts:{url:13,yale:9,fo10:4','p.proved!==13','hostAdmitted:false,paintAuthority:false'])assert.ok(workflow.includes(fragment),fragment);
 assert.equal((workflow.match(/> "\$log" 2>&1/g)||[]).length,3);
 assert.doesNotMatch(workflow,/cat "\$log"|tail .*"\$log"/);
 assert.match(workflow,/timeout-minutes: 18/);
});

test('branch proof checkout contains three exact ancestors rather than failing at shallow HEAD^',()=>{
 const firstCheckout=workflow.split('      - name: Seal exact reviewed source graph')[0];
 assert.match(firstCheckout,/persist-credentials: false[\s\S]*?fetch-depth: 4/);
 assert.ok(workflow.includes('test "$(git rev-parse HEAD^)" = 2e2a8677bd5325017a8781c3bb4d9b9dcf1480e0'));
 assert.ok(workflow.includes('test "$(git rev-parse HEAD^^)" = f07421b1f6e2f4b72d405ee38c541e943b954bda'));
 assert.ok(workflow.includes('test "$(git rev-parse HEAD^^^)" = fe1f50c5e98493f6db2389b12b7c4d21dca25f0e'));
});

test('mixed physical proof uses exact twelve real companions and one standalone-only hold in same Ubuntu job',()=>{
 assert.match(workflow,/node test\/native-trailing-url-mixed-worker-fixture\.mjs fixed-public-fixtures > "\$log" 2>&1/);
 assert.match(workflow,/p\.expected!==12\|\|p\.sourcePairs!==12\|\|p\.standaloneOnly!==1\|\|p\.negatives!==7/);
 assert.match(workflow,/p\.proved!==12/);
 assert.match(workflow,/mixedWorkerReceipt:\{expected:12,sourcePairs:12/);
 assert.equal((workflow.match(/^  isolated-worker-proof:/gm)||[]).length,1);
 assert.match(required,/node test\/native-trailing-url-worker-fixture\.mjs fixed-public-fixtures && node test\/native-trailing-url-mixed-worker-fixture\.mjs fixed-public-fixtures/);
});

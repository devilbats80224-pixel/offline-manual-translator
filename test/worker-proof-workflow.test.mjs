import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {groups,hostReceipt} from './worker-proof-host-runner.mjs';
const workflow=readFileSync(new URL('../.github/workflows/worker-proof.yml',import.meta.url),'utf8');
const required=readFileSync(new URL('../.github/workflows/verify.yml',import.meta.url),'utf8');
test('branch-only supplemental host proof cannot run on main/PR or deploy/upload',()=>{
 assert.match(workflow,/^on:\n  push:\n    branches: \['review\/worker-proof-\*'\]\npermissions:\n  contents: read\njobs:/m);
 assert.match(workflow,/github\.event_name == 'push'.*startsWith\(github\.ref, 'refs\/heads\/review\/worker-proof-'\)/);
 assert.match(workflow,/test "\$GITHUB_REF" = refs\/heads\/review\/worker-proof-c81b9818/);
 assert.equal((workflow.match(/persist-credentials: false/g)||[]).length,2);
 assert.doesNotMatch(workflow,/pull_request|workflow_dispatch|actions:\s*write|id-token|secrets\.|upload-artifact|deploy-pages|environment:|pages:\s*write/);
 assert.equal(createHash('sha256').update(required).digest('hex'),'f261f212653b60243039b67b32380739f68400e3669f3b39b0103d10239a42f8');
 assert.match(required,/pull_request:\n  push:\n    branches: \[main\]/);
});
test('exact source graph, four ancestors, fixed manifest and locked package',()=>{
 for(const f of ['fetch-depth: 5','HEAD^)" = ce3f6e568664b92da178b0837d77903eeb7da7dd','HEAD^^)" = 2e2a8677bd5325017a8781c3bb4d9b9dcf1480e0','HEAD^^^)" = f07421b1f6e2f4b72d405ee38c541e943b954bda','HEAD^^^^)" = fe1f50c5e98493f6db2389b12b7c4d21dca25f0e','5578259633b359b497b9e59f2d54b9e90ed067b6e423e6b4bb137de2a81c78ad','6716439664290cd205ae47d219b0c349fd14972f','18712042fed9d8f5d6cf903f365b2892f6be934f14910747b55de0e0e0e498a5','npm ci --ignore-scripts','ensure-ubuntu-zh-tw-font.sh','npm run build -- --lite','node scripts/verify-dist.mjs','npx playwright install --with-deps chromium','poppler-utils'])assert.ok(workflow.includes(f),f);
 assert.match(workflow,/git diff --quiet HEAD\^ HEAD -- src\/native-trailing-url-omission.mjs/);
 assert.match(workflow,/node test\/native-trailing-url-mixed-worker-fixture.mjs fixed-public-fixtures > "\$log" 2>&1/);
 assert.match(workflow,/p\.proved!==12/);assert.match(workflow,/hostIntent===13&&r\?\.trailingUrlSource\?\.hostNegatives===5/);
 assert.match(workflow,/node test\/lite-smoke.mjs > "\$log" 2>&1/);
 assert.doesNotMatch(workflow,/cat "\$log"|tail .*"\$log"/);
});
test('exact 26 ordinary/SOP cases, balanced shards and no required lane removed',()=>{
 const ids=['tel-unity-drm','foamtec-35','foamtec-27','foamtec-34','foamtec-22','foamtec-33','foamtec-23','foamtec-32','tel-rie-pc','foamtec-26','foamtec-29','foamtec-20','foamtec-31'];
 assert.deepEqual(groups.flat().sort(),ids.sort());assert.equal(new Set(groups.flat()).size,13);
 assert.match(workflow,/mode: \[ordinary, sop\]\n        shard: \[0, 1, 2, 3\]/);
 for(const id of ids)for(const mode of ['ordinary','sop'])assert.ok(required.includes(`url-${id}-${mode}`));
 assert.match(workflow,/node test\/worker-proof-host-runner.mjs fixed-public-fixtures "\$MODE" "\$SHARD"/);
 assert.match(workflow,/!cancelled\(\) && steps.browser.outcome == 'success'/);
});
test('typed host receipt refuses incomplete or foreign success and never forwards raw failed logs',()=>{
 const doc={id:'tel-rie-pc',sha256:'288d7fb5a12303647d36b8100f719010ce415eb258279bc975275d7723ef76b3',pages:9},assetSha='a'.repeat(64),mode='ordinary',status=0;
 const base={stage:'passed-scoped-reading-and-save',lane:'url-tel-rie-pc-ordinary',document:doc.id,sourceSHA:doc.sha256,assetSha,ordinaryOutputSHA:'b'.repeat(64),bodyRows:1,previewRowsChanged:1,savedRowsChanged:1,nativeGeometryPages:9,snapshotMatched:true,outward:0,ownerAuthority:false};
 const run=(r,code=0)=>hostReceipt(JSON.stringify(r),{mode,doc,assetSha,status:code});
 assert.equal(run(base).passed,true);
 for(const m of [{bodyRows:0},{previewRowsChanged:0},{savedRowsChanged:0},{nativeGeometryPages:8},{snapshotMatched:false},{outward:1},{ownerAuthority:true},{assetSha:'b'.repeat(64)},{sourceSHA:'c'.repeat(64)},{ordinaryOutputSHA:null},{lane:'url-tel-rie-pc-sop'}])assert.equal(run({...base,...m}).passed,false);
 assert.equal(run(base,1).passed,false);assert.equal(hostReceipt(JSON.stringify(base)+'\n'+JSON.stringify(base),{mode,doc,assetSha,status}).passed,false);
 const r=run({lane:base.lane,document:doc.id,stage:'actual-url-original-position-preview',actual:'Error',raw:'private test sentinel'},1);assert.equal(r.stage,'actual-url-original-position-preview');assert.doesNotMatch(JSON.stringify(r),/private test sentinel/);
 assert.equal(hostReceipt(JSON.stringify({...base,lane:'url-tel-rie-pc-sop',snapshotMatched:false}),{mode:'sop',doc,assetSha,status}).passed,true);
});

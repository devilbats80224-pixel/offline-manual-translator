import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {groups,hostReceipt,safeAuxiliaryReceipt} from './worker-proof-host-runner.mjs';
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
 for(const f of ['fetch-depth: 11','HEAD^)" = ec460b5f754439ef183e8ff6d6c88429757456c5','HEAD^^)" = 5e837d1b698b443a5120e1026367790d9cf4ef75','HEAD^^^)" = a75afb1511b14016635b2d20a1104ac8efe26675','HEAD^^^^)" = 05556e27c26245a83117b5a7a447c1eb2706d31e','HEAD^^^^^)" = 3c7daad67fdcfcd098ed1c54217fb69c43e2b713','HEAD^^^^^^)" = 92ed382d95f329908a6e520536dafe04968b92a3','HEAD^^^^^^^)" = ce3f6e568664b92da178b0837d77903eeb7da7dd','HEAD^^^^^^^^)" = 2e2a8677bd5325017a8781c3bb4d9b9dcf1480e0','HEAD^^^^^^^^^)" = f07421b1f6e2f4b72d405ee38c541e943b954bda','HEAD^^^^^^^^^^)" = fe1f50c5e98493f6db2389b12b7c4d21dca25f0e','c2b4ba01ee2e1868573fc82f8e9df80866747f46c5e200c3f588ffb08f56f6d7','6716439664290cd205ae47d219b0c349fd14972f','18712042fed9d8f5d6cf903f365b2892f6be934f14910747b55de0e0e0e498a5','npm ci --ignore-scripts','ensure-ubuntu-zh-tw-font.sh','npm run build -- --lite','node scripts/verify-dist.mjs','npx playwright install --with-deps chromium','poppler-utils'])assert.ok(workflow.includes(f),f);
 assert.match(workflow,/priorSourceAndWorker:\{run:51728765730,job:159912583863/);assert.match(workflow,/unchangedSourceClosure:true/);
 assert.match(workflow,/source intent or worker text proof changed/);assert.match(workflow,/TEL extracted source custody changed/);
 assert.match(required,/node test\/native-trailing-url-worker-fixture.mjs fixed-public-fixtures && node test\/native-trailing-url-mixed-worker-fixture.mjs fixed-public-fixtures/);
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
 const base={stage:'passed-scoped-reading-and-save',lane:'url-tel-rie-pc-ordinary',document:doc.id,sourceSHA:doc.sha256,assetSha,ordinaryOutputSHA:'b'.repeat(64),bodyRows:1,previewRowsChanged:1,savedRowsChanged:1,nativeGeometryPages:9,protectedPreviewRows:1,protectedSavedRows:2,urlHostPreview:1,snapshotMatched:true,outward:0,ownerAuthority:false};
 const probe=lane=>({urlCanvasProbe:{lane,document:doc.id,passed:true,rows:[false,true].flatMap(alpha=>[1,1.5].map(scale=>({alpha,scale,colorSpace:'srgb',black:{ink:80,nonNeutral:alpha?0:8,dark:10,nonOpaque:0},blue:{ink:80,nonNeutral:60,dark:0,nonOpaque:0}})))}});
 const run=(r,code=0)=>hostReceipt(JSON.stringify(probe(base.lane))+'\n'+JSON.stringify(r),{mode,doc,assetSha,status:code});
 assert.equal(run(base).passed,true);assert.equal(hostReceipt(JSON.stringify(base),{mode,doc,assetSha,status}).passed,false);const broken=probe(base.lane);broken.urlCanvasProbe.rows[2].black.nonNeutral=1;assert.equal(hostReceipt(JSON.stringify(broken)+'\n'+JSON.stringify(base),{mode,doc,assetSha,status}).passed,false);
 for(const m of [{bodyRows:0},{previewRowsChanged:0},{savedRowsChanged:0},{nativeGeometryPages:8},{protectedPreviewRows:0},{protectedSavedRows:1},{urlHostPreview:0},{snapshotMatched:false},{outward:1},{ownerAuthority:true},{assetSha:'b'.repeat(64)},{sourceSHA:'c'.repeat(64)},{ordinaryOutputSHA:null},{lane:'url-tel-rie-pc-sop'}])assert.equal(run({...base,...m}).passed,false);
 assert.equal(run(base,1).passed,false);assert.equal(hostReceipt(JSON.stringify(base)+'\n'+JSON.stringify(base),{mode,doc,assetSha,status}).passed,false);
 const r=run({lane:base.lane,document:doc.id,stage:'actual-url-original-position-preview',actual:'Error',raw:'private test sentinel'},1);assert.equal(r.stage,'actual-url-original-position-preview');assert.doesNotMatch(JSON.stringify(r),/private test sentinel/);
 assert.equal(hostReceipt(JSON.stringify(probe('url-tel-rie-pc-sop'))+'\n'+JSON.stringify({...base,lane:'url-tel-rie-pc-sop',snapshotMatched:false}),{mode:'sop',doc,assetSha,status}).passed,true);
});

test('full cohort retains diagnostic receipt parser, raw logs stripped, bounded ROI counts and source/Link locations',()=>{
 const doc={id:'foamtec-35',sha256:'fc1db5e63dbbd88707c247779d1a218aec441c8764069e7e9646553e3f3d0e1f',pages:4},assetSha='a'.repeat(64),mode='ordinary';
 const v={case:'pixel-gate',width:918,height:1200,expectedWidth:918,expectedHeight:1200,projected:[[10,20,30,40],[50,60,70,80],[90,100,110,120]],pixels:[{changed:80,exactChanged:100,removed:30,added:30},{changed:0,exactChanged:0,removed:0,added:0},{changed:0,exactChanged:0,removed:0,added:0}],renderPath:'direct',typed:{page:2,expected:2,intent:2,placed:0,stage:'worker-held',enabled:true,workerStage:'worker-timeout',fallback:true,raw:'PRIVATE SENTINEL'},raw:'PRIVATE SENTINEL'};
 const r=hostReceipt(JSON.stringify({lane:'url-foamtec-35-ordinary',document:doc.id,stage:'actual-url-original-position-preview',actual:'Error',firstVisualFailure:v}),{mode,doc,assetSha,status:1});
 assert.equal(r.passed,false);assert.equal(r.detail.typed.workerStage,'worker-timeout');assert.equal(r.detail.pixels.length,3);assert.doesNotMatch(JSON.stringify(r),/PRIVATE SENTINEL/);
 const f=safeAuxiliaryReceipt('raw private sentinel\n at file:///private/test/lite-smoke.mjs:441:3\n'+JSON.stringify({linkStage:'pdfjs-rect',raw:'secret'}),'link',1);assert.deepEqual(f,{kind:'link',status:1,frame:{file:'lite-smoke.mjs',line:441,column:3},linkStage:'pdfjs-rect'});
 assert.match(workflow,/shard: \[0, 1, 2, 3\]/);assert.match(workflow,/safeAuxiliaryReceipt/);assert.match(workflow,/font setup expected exit0 actual=/);
});

test('authenticated URL tile recovery remains full/SOP-only; real lite smoke retains its 5MB gate',()=>{
 const layout=readFileSync(new URL('../src/layout.mjs',import.meta.url),'utf8');
 const app=readFileSync(new URL('../src/app.mjs',import.meta.url),'utf8');
 const build=readFileSync(new URL('../build.mjs',import.meta.url),'utf8');
 const lite=readFileSync(new URL('./lite-smoke.mjs',import.meta.url),'utf8');
 assert.ok(layout.includes("if((typeof __LITE__==='undefined'||!__LITE__)&&!scopedDirect&&s.p===2"));
 assert.equal((app.match(/nativeScopedPreview:!__LITE__/g)||[]).length,2);
 assert.match(build,/const nativeWorkerBuild=!lite;/);
 assert.match(lite,/assert\.ok\(\(await stat\(name\)\)\.size<5e6/);
 assert.match(workflow,/lite-package-bytes=/);
});

test('full supplement exact same successful product bytes, all eight shards and one real Link/negative lane',()=>{
 assert.match(workflow,/git diff --quiet HEAD\^ HEAD --/);
 assert.match(workflow,/959e81d76c156ed89e7fdf6bb108437c897d0f4c4b14d4b80228e05207475024/);
 assert.deepEqual(groups.map(g=>g.length),[4,3,3,3]);
 assert.match(workflow,/timeout-minutes: 75/);
 assert.match(workflow,/if: matrix.mode == 'ordinary' && matrix.shard == 0\n        id: negatives/);
 assert.match(workflow,/node --test test\/public-trailing-url-host-intent.test.mjs test\/public-technical-preview-geometry.test.mjs test\/worker-proof-workflow.test.mjs/);
 assert.match(workflow,/matrix.mode == 'ordinary' && matrix.shard == 0 }\}\n        id: link/);
});

import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync,mkdtempSync,writeFileSync,rmSync,mkdirSync} from 'node:fs';import {spawnSync} from 'node:child_process';import {tmpdir} from 'node:os';import path from 'node:path';
const workflow=readFileSync(new URL('../.github/workflows/verify.yml',import.meta.url),'utf8'),job=name=>workflow.split(new RegExp('^  '+name+':\\s*$','mu'))[1]?.split(/^  [a-z][a-z0-9-]*:\s*$/mu)[0]??'';
const assigned={retrieval:{GUIDE:'mobile_guide',CATALOG:'mobile_catalog',KNOWN_BASE:'mobile_known_base',KNOWN:'mobile_known'},'automatic-context':{AUTOMATIC:'mobile_automatic_memory',AUTOMATIC_DEFAULT:'mobile_automatic_default',NATIVE_COMMON_FORMATS:'mobile_native_common_formats',NATIVE_IMAGE_EPUB:'mobile_native_image_epub',CONTEXT:'mobile_context'},'network-preview':{PUBLIC_FALLBACK:'mobile_context_public_fallback',STREAMING:'model_streaming_mobile',CONSENT:'mobile_excerpt_status',RECTANGLE:'standalone_native_region'},sop:{SOP:'sop_bridge_mobile'}},lanes=Object.keys(assigned),all=Object.assign({},...Object.values(assigned));
const execute=(name,args,env)=>spawnSync('bash',[new URL('../scripts/'+name,import.meta.url).pathname,...args],{env:{...process.env,...env},encoding:'utf8'});
test('every Android acceptance step has exactly one independent matching lane and aggregate current receipt gate',()=>{
 const section=job('mobile-android-lanes'),aggregate=job('mobile');
 assert.deepEqual([...section.matchAll(/profile: android-chromium, lane: ([^}]+)\}/gu)].map(m=>m[1]),lanes);
 assert.match(section,/fail-fast: false/u);assert.match(section,/artifact-ids: \$\{\{ needs\.bundle\.outputs\.publisher-bundle-id \}\}\s+digest-mismatch: error/u);assert.match(section,/test "\$\(sha256sum dist\/SHA256SUMS \| awk '\{print \$1\}'\)" = "\$PUBLISHER_MANIFEST_SHA"/u);
 for(const [lane,steps] of Object.entries(assigned))for(const [key,id] of Object.entries(steps)){
  const actual=section.split(/^      - name: /mu).filter(s=>s.includes(`id: ${id}\n`));assert.equal(actual.length,1,id);assert.ok(actual[0].includes(`matrix.lane == '${lane}'`),id);assert.equal((actual[0].match(/matrix.lane/g)||[]).length,1,id);assert.ok(section.includes(`${key}: \${{ steps.${id}.outcome }}`),id);
 }
 assert.match(section,/id: mobile_required[\s\S]*run: bash scripts\/verify-android-mobile-lane\.sh/u);assert.match(section,/Record independently completed Android lane\s+if: \$\{\{ !cancelled\(\) && steps\.mobile_required\.outcome == 'success' \}\}/u);
 assert.match(aggregate,/name: Cold mobile on Android Chromium\s+needs: \[release-scope, bundle, mobile-android-lanes\]/u);assert.match(aggregate,/test "\$LANES_RESULT" = success && test "\$BUNDLE_RESULT" = success/u);assert.match(aggregate,/pattern: android-mobile-receipt-\$\{\{ github.run_id \}\}-\$\{\{ github.run_attempt \}\}-\*/u);assert.match(aggregate,/run: bash scripts\/verify-android-mobile-receipts\.sh android-mobile-receipts/u);assert.doesNotMatch(section,/continue-on-error/u);
});
test('actual lane outcome guard rejects failed, cancelled, missing or skipped required step and duplicate execution on another lane',()=>{
 const w=mkdtempSync(path.join(tmpdir(),'android-lane-test-')),GITHUB_STEP_SUMMARY=path.join(w,'summary');try{
 for(const lane of lanes){const outcomes={LANE:lane,GITHUB_STEP_SUMMARY,INTEGRITY:'success',BROWSER:'success',...Object.fromEntries(Object.keys(all).map(k=>[k,Object.hasOwn(assigned[lane],k)?'success':'skipped']))};assert.equal(execute('verify-android-mobile-lane.sh',[],outcomes).status,0,lane);
 for(const k of ['INTEGRITY','BROWSER',...Object.keys(assigned[lane])])for(const state of ['failure','cancelled','skipped',''])assert.notEqual(execute('verify-android-mobile-lane.sh',[],{...outcomes,[k]:state}).status,0,`${lane}/${k}/${state}`);
 for(const k of Object.keys(all).filter(k=>!Object.hasOwn(assigned[lane],k)))assert.notEqual(execute('verify-android-mobile-lane.sh',[],{...outcomes,[k]:'success'}).status,0,`${lane}/${k}/duplicate`);
 }
 assert.notEqual(execute('verify-android-mobile-lane.sh',[],{LANE:'all',GITHUB_STEP_SUMMARY}).status,0);
 }finally{rmSync(w,{recursive:true,force:true});}
});
test('actual aggregate rejects missing/extra/foreign/current-wrong attempt and bundle receipts',()=>{
 const w=mkdtempSync(path.join(tmpdir(),'android-receipt-test-')),root=path.join(w,'receipts');mkdirSync(root);const env={GITHUB_STEP_SUMMARY:path.join(w,'summary'),GITHUB_SHA:'a'.repeat(40),PUBLISHER_MANIFEST_SHA:'b'.repeat(64),GITHUB_RUN_ID:'123',GITHUB_RUN_ATTEMPT:'2',PUBLISHER_BUNDLE_ID:'456',PUBLISHER_BUNDLE_DIGEST:'c'.repeat(64)};const file=l=>path.join(root,`android-mobile-${l}.receipt`),stamp=(lane,e=env)=>[lane,e.GITHUB_SHA,e.PUBLISHER_MANIFEST_SHA,e.GITHUB_RUN_ID,e.GITHUB_RUN_ATTEMPT,e.PUBLISHER_BUNDLE_ID,e.PUBLISHER_BUNDLE_DIGEST].join('\n')+'\n',check=()=>execute('verify-android-mobile-receipts.sh',[root],env).status;
 try{for(const lane of lanes)writeFileSync(file(lane),stamp(lane));assert.equal(check(),0);
 for(const key of ['GITHUB_SHA','PUBLISHER_MANIFEST_SHA','GITHUB_RUN_ID','GITHUB_RUN_ATTEMPT','PUBLISHER_BUNDLE_ID','PUBLISHER_BUNDLE_DIGEST']){writeFileSync(file('sop'),stamp('sop',{...env,[key]:'x'}));assert.notEqual(check(),0,key);}
 writeFileSync(file('sop'),stamp('retrieval'));assert.notEqual(check(),0);writeFileSync(file('sop'),stamp('sop'));rmSync(file('sop'));assert.notEqual(check(),0);writeFileSync(file('sop'),stamp('sop'));writeFileSync(file('unknown'),stamp('unknown'));assert.notEqual(check(),0);rmSync(file('unknown'));assert.equal(check(),0);
 }finally{rmSync(w,{recursive:true,force:true});}
});

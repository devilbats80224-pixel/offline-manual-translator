import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,mkdtempSync,mkdirSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const original=readFileSync(new URL('../.github/workflows/verify.yml',import.meta.url),'utf8');
const requiredOfflineResults={BUNDLE_RESULT:'bundle',BROWSER_RESULT:'browser',MOBILE_RESULT:'mobile',IPHONE_RESULT:'mobile-iphone',RETRIEVAL_RESULT:'mobile-retrieval',BACKUP_RESULT:'folder-backup',NATIVE_RESULT:'public-publisher-native',PUBLIC_SAVE_RESULT:'public-publisher-save',SYNTHETIC_PAIR_RESULT:'public-synthetic-semantic-pair',PUBLIC_TECHNICAL_RESULT:'public-technical-reading',FONT_RESULT:'ubuntu-font',UNIT_RESULT:'ubuntu-units'};
function gate(workflow){
 const [,job]=workflow.split(/^  offline-regression:\s*$/mu);
 assert.ok(job);
 const section=job.split(/^  pages-deploy:\s*$/mu)[0];
 assert.match(section,/^    needs: \[release-scope, sop-docs, bundle, browser, mobile, mobile-iphone, mobile-retrieval, folder-backup, public-publisher-native, public-publisher-save, public-synthetic-semantic-pair, public-technical-reading, ubuntu-font, ubuntu-units, current-guide-capture\]$/mu);
 for(const [name,job] of Object.entries(requiredOfflineResults))assert.ok(section.split('\n').includes('          '+name+': ${{ needs.'+job+'.result }}'),name+' must consume the actual required job result');
 assert.ok(section.includes('GUIDE_RESULT: ${{ needs.current-guide-capture.result }}'));
 assert.match(section,/if \[\[ "\$GITHUB_EVENT_NAME" == pull_request \]\]; then[\s\S]*?test "\$GUIDE_RESULT" = success/u);
 const command=section.split('\n').find(l=>l.includes('test "$BUNDLE_RESULT"'))?.trim();
 // Run only this exact static, side-effect-free test-command grammar.
 assert.equal(command,Object.keys(requiredOfflineResults)
  .map(name=>'test "$'+name+'" = success').join(' && '));
 return command;
}
function publisherGate(workflow){
 const native=workflow.split(/^  public-publisher-native:\s*$/mu)[1]?.split(/^  public-publisher-shard:\s*$/mu)[0];
 const shards=workflow.split(/^  public-publisher-shard:\s*$/mu)[1]?.split(/^  public-publisher-save:\s*$/mu)[0];
 const gate=workflow.split(/^  public-publisher-save:\s*$/mu)[1]?.split(/^  [a-z][a-z0-9-]*:\s*$/mu)[0];
 assert.match(native,/^    name: Public publisher Save native ARM$/mu);
 assert.match(native,/^    needs: bundle$/mu);
 assert.match(native,/^    runs-on: macos-26$/mu);
 assert.match(native,/^    timeout-minutes: 55$/mu);
 assert.match(shards,/^    needs: \[release-scope, bundle, public-publisher-native\]$/mu);
 assert.match(shards,/^    name: Public publisher Save \(\$\{\{ matrix\.shard \}\}\)$/mu);
 assert.match(shards,/^      fail-fast: false$/mu);
 assert.match(shards,/^        shard: \[core, lam9400, vat\]$/mu);
 assert.match(shards,/^    runs-on: ubuntu-24\.04$/mu);
 // Scope the existing ephemeral credential exclusively to the four metadata
 // planning steps; no global permissions increase or duplicate job block.
 assert.match(workflow,/^permissions:\n  contents: read\njobs:$/mu);
 assert.equal([...workflow.matchAll(/^permissions:/gmu)].length,1);
 for(const section of [native,shards]){
  assert.match(section,/^    permissions:\n      contents: read\n      actions: read\n    [a-z-]+:/mu);
  assert.equal([...section.matchAll(/^    permissions:/gmu)].length,1);
 }
 const tokenLine='          PUBLISHER_METADATA_TOKEN: ${{ github.token }}';
 assert.equal([...workflow.matchAll(/PUBLISHER_METADATA_TOKEN:/gu)].length,4);
 for(const shard of ['core','lam9400','vat']){
  const plan=native.split('      - name: Discover verified earlier shard '+shard+'\n')[1]?.split(/^      - name:/mu)[0];
  assert.ok(plan.includes('        id: plan-'+shard+'\n        env:\n'+tokenLine+'\n        run: python3 -B scripts/publisher-proof.py plan-reuse '+shard+' '));
 }
 const verificationPlan=shards.split('      - name: Require exact producer and artifact metadata\n')[1]?.split(/^      - name:/mu)[0];
 assert.ok(verificationPlan.includes('        id: plan\n        env:\n'+tokenLine+'\n        run: |\n          python3 -B scripts/publisher-proof.py plan-verify '));
 assert.match(native,/^      - name: Prepare pinned Chromium and independent Poppler renderer on hosted macOS$/mu);
 const macSetup=native.split('      - name: Prepare pinned Chromium and independent Poppler renderer on hosted macOS\n')[1]?.split('      - name: Discover verified earlier shard core')[0];
 assert.match(macSetup,/timeout-minutes: 8[\s\S]*?HOMEBREW_NO_AUTO_UPDATE: '1'[\s\S]*?HOMEBREW_NO_INSTALL_UPGRADE: '1'[\s\S]*?HOMEBREW_NO_INSTALLED_DEPENDENTS_CHECK: '1'/u);
 assert.match(macSetup,/test "\$\(uname -m\)" = arm64[\s\S]*?test "\$\(brew --prefix\)" = \/opt\/homebrew[\s\S]*?npx playwright install chromium/u);
 assert.match(macSetup,/brew,\['deps','--union',\.\.\.roots\][\s\S]*?bottle\?\.stable\?\.files[\s\S]*?candidates\?\.arm64_tahoe\?'arm64_tahoe':'all'[\s\S]*?bottle\.url\.endsWith\('\/blobs\/sha256:'\+bottle\.sha256\)[\s\S]*?missing verified native Tahoe or universal bottle[\s\S]*?return \[name,tag,bottle\.sha256,bottle\.url\][\s\S]*?for\(const tag of \['arm64_tahoe','all'\]\)[\s\S]*?selected\.filter\(entry=>entry\[1\]===tag\)[\s\S]*?brew,\['fetch','--bottle-tag='\+tag,\.\.\.group\][\s\S]*?metadata changed during fetch/u);
 assert.match(macSetup,/spawn\(brew,\['install',\.\.\.roots\][\s\S]*?process\.hrtime\.bigint\(\)\+360_000_000_000n[\s\S]*?process\.kill\(-child\.pid,'SIGKILL'\)[\s\S]*?setTimeout\(\(\)=>stop\('Homebrew install exceeded six minutes'\),360_000\)/u);
 assert.match(macSetup,/process\.once\('SIGINT',interrupted\)[\s\S]*?process\.once\('SIGTERM',interrupted\)[\s\S]*?\(pending\+chunk\)\.split[\s\S]*?inspect\(pending\);[\s\S]*?stream\.on\('end',\(\)=>inspect\(pending\)\)[\s\S]*?child\.once\('close',value=>\{closed=true;ok\(value\);\}\)[\s\S]*?clearTimeout\(timer\)[\s\S]*?metadata changed during install/u);
 assert.doesNotMatch(macSetup,/--build-from-source|--force-bottle|--ignore-dependencies/u);
 assert.match(macSetup,/test -n "\$\(fc-list ':lang=zh-tw' family\)"[\s\S]*?test "\$\(command -v pdftoppm\)" = '\/opt\/homebrew\/bin\/pdftoppm'[\s\S]*?pdftoppm -v/u);

 assert.match(native,/artifact-ids: \$\{\{ needs\.bundle\.outputs\.publisher-bundle-id \}\}\s+digest-mismatch: error\s+path: dist\s+[-] name: Verify the same candidate bundle\s+run: \|\s+node scripts\/verify-dist\.mjs/u);
 const actual=[...native.matchAll(/^      - name: Actual native publisher Save (core|lam9400|vat)$/gmu)].map(x=>x[1]);assert.deepEqual(actual,['core','lam9400','vat']);
 for(const shard of actual){
  const body=native.split('      - name: Actual native publisher Save '+shard+'\n')[1]?.split('      - name: Upload native publisher proof '+shard+'\n')[0];
  assert.ok(body.includes("steps.publisher-setup.outcome == 'success' && steps.reuse-"+shard+".outputs.reuse != 'true'"));
  assert.match(body,/set -euo pipefail[\s\S]*?node scripts\/verify-dist\.mjs[\s\S]*?mktemp -d[\s\S]*?TMPDIR="\$scratch" node test\/public-publisher-save-browser\.mjs "\$PUBLIC_PUBLISHER_SHARD"/u);
  assert.ok(body.includes('PUBLIC_PUBLISHER_SHARD: '+shard+'\n'));
  assert.ok(body.includes('publisher-proof.py native '+shard+' '));
  if(shard==='core')assert.match(body,/TMPDIR="\$scratch" node test\/public-display-native-save-browser\.mjs/u);
  const upload=native.split('      - name: Upload native publisher proof '+shard+'\n')[1]?.split(/^      - name:/mu)[0];
  assert.ok(upload.includes("steps.actual-"+shard+".outcome == 'success'"));
  assert.match(upload,/ea165f8d65b6e75b540449e92b4886f43607fa02[\s\S]*?if-no-files-found: error[\s\S]*?overwrite: false/u);
  const dl=native.split('      - name: Download independently pinned earlier shard '+shard+'\n')[1]?.split('      - name: Validate exact earlier shard '+shard+'\n')[0];
  assert.match(dl,/70fc10c6e5e1ce46ad2ea6f2b72d43f7d47b13c3[\s\S]*?skip-decompress: true\s+digest-mismatch: error/u);
  assert.match(native,new RegExp('publisher-proof\\.py plan-reuse '+shard+' '));
  assert.match(native,new RegExp('publisher-proof\\.py validate-reuse '+shard+' '));
 }
 assert.doesNotMatch(native+shards,/continue-on-error/u);
 assert.match(shards,/plan-verify[\s\S]*?artifact-ids: \$\{\{ steps\.plan\.outputs\.ids \}\}\s+skip-decompress: true\s+digest-mismatch: error[\s\S]*?name: Verify exact shard proof[\s\S]*?validate-verify[\s\S]*?publisher-proof\.py pin[\s\S]*?name: Upload independent shard pin[\s\S]*?overwrite: false/u);
 assert.match(gate,/^    name: Authenticated public-source normal Save and independent reopen$/mu);
 assert.match(gate,/^    needs: \[release-scope, public-publisher-native, public-publisher-shard\]$/mu);
 assert.match(gate,/^    if: \$\{\{ always\(\) && needs\.release-scope\.outputs\.lane != 'docs-candidate' \}\}$/mu);
 assert.match(gate,/^          NATIVE_RESULT: \$\{\{ needs\.public-publisher-native\.result \}\}$/mu);
 assert.match(gate,/^          SHARDS_RESULT: \$\{\{ needs\.public-publisher-shard\.result \}\}$/mu);
 const command=gate.split('\n').find(x=>x.trim().startsWith('test "$PUBLISHER_RESULT"'))?.trim();
 assert.equal(command,'test "$PUBLISHER_RESULT" = success && { test "$NATIVE_RESULT" = success || test "$NATIVE_RESULT" = failure; } && test "$SHARDS_RESULT" = success');
 return command;
}
test('public publisher shards stay bound to the exact candidate and the original required gate',()=>{
 const command=publisherGate(original);gate(original);
 const env={PUBLISHER_RESULT:'success',NATIVE_RESULT:'success',SHARDS_RESULT:'success'};
 const check=(overrides={})=>spawnSync('/bin/bash',['-ec',command],{env:{...env,...overrides},timeout:1000}).status;
 assert.equal(check(),0);
 assert.equal(check({NATIVE_RESULT:'failure'}),0,'iPhone failure may coexist with publisher proof success');
 for(const state of ['failure','skipped','cancelled',''])for(const key of ['PUBLISHER_RESULT','SHARDS_RESULT'])assert.equal(check({[key]:state}),1);
 for(const state of ['skipped','cancelled',''])assert.equal(check({NATIVE_RESULT:state}),1);
 for(const reduced of [
  original.replace('shard: [core, lam9400, vat]','shard: [core, vat]'),
  original.replace('name: Public publisher Save native ARM\n    needs: bundle\n    permissions:\n      contents: read\n      actions: read\n    runs-on: macos-26','name: Public publisher Save native ARM\n    needs: bundle\n    permissions:\n      contents: read\n      actions: read\n    runs-on: macos-26-intel'),
  original.replace('permissions:\n  contents: read\njobs:','permissions:\n  contents: read\n  actions: read\njobs:'),
  original.replace('permissions:\n  contents: read\njobs:','permissions: write-all\npermissions:\n  contents: read\njobs:'),
  original.replace('    permissions:\n      contents: read\n      actions: read','    permissions:\n      contents: read\n      actions: write'),
  original.replace('    permissions:\n      contents: read\n      actions: read','    permissions:\n      contents: read\n      actions: read\n    permissions: write-all'),
  original.replace('PUBLISHER_METADATA_TOKEN: ${{ github.token }}','PUBLISHER_METADATA_TOKEN: unrelated'),
  original.replace('        id: plan-vat\n        env:\n          PUBLISHER_METADATA_TOKEN: ${{ github.token }}','        id: plan-vat'),
  original.replace('      - name: Actual native publisher Save vat\n','      - name: Actual native publisher Save vat\n        env:\n          PUBLISHER_METADATA_TOKEN: ${{ github.token }}\n'),
  original.replace('name: Actual native publisher Save vat','name: Omitted publisher Save vat'),
  original.replace('node test/public-display-native-save-browser.mjs','true'),
  original.replace("process.kill(-child.pid,'SIGKILL')","console.error('ignored')"),
  original.replace("setTimeout(()=>stop('Homebrew install exceeded six minutes'),360_000)","null"),
  original.replace("child.once('close',value=>{closed=true;ok(value);})","ok(0)"),
  original.replace("steps.actual-core.outcome == 'success'","steps.actual-core.outcome != 'success'"),
  original.replace('python3 -B scripts/publisher-proof.py validate-verify','true'),
  original.replace('skip-decompress: true\n          digest-mismatch: error','skip-decompress: true\n          digest-mismatch: warn'),
  original.replace('needs: [release-scope, public-publisher-native, public-publisher-shard]','needs: public-publisher-shard'),
  original.replace('test "$PUBLISHER_RESULT" = success && { test "$NATIVE_RESULT" = success || test "$NATIVE_RESULT" = failure; } && test "$SHARDS_RESULT" = success','test "$SHARDS_RESULT" = success'),
 ]){assert.notEqual(reduced,original,'mutation must change exact current workflow');assert.throws(()=>publisherGate(reduced));}
});

test('release gate rejects missing dependency, omitted result, and unsucceeded lane',()=>{
 for(const [name,job] of Object.entries(requiredOfflineResults)){
  const missing=original.replace(/^(    needs: \[release-scope, sop-docs, bundle, browser, mobile, mobile-iphone, mobile-retrieval, folder-backup, public-publisher-native, public-publisher-save, public-synthetic-semantic-pair, public-technical-reading, ubuntu-font, ubuntu-units, current-guide-capture\])$/mu,match=>match.replace(new RegExp('(?:, )?'+job+'(?=,|\\])'),'').replace('[, ','['));
  assert.notEqual(missing,original,'mutate '+job+' dependency');
  assert.throws(()=>gate(missing));
  const marker='\n  offline-regression:\n';
  const offset=original.indexOf(marker);
  const mutateGate=(before,after)=>original.slice(0,offset)+original.slice(offset).replace(before,after);
  assert.throws(()=>gate(mutateGate('test "$'+name+'" = success', 'true')));
  assert.throws(()=>gate(mutateGate(name+': ${{ needs.'+job+'.result }}',name+': success')));
 }
 const command=gate(original);
 const env=Object.fromEntries(Object.keys(requiredOfflineResults).map(key=>[key,'success']));
 assert.equal(spawnSync('/bin/bash',['-c',command],{env,timeout:1000}).status,0);
 for(const name of Object.keys(requiredOfflineResults)){
  const omitted={...env};delete omitted[name];
  assert.equal(spawnSync('/bin/bash',['-c',command],{env:omitted,timeout:1000}).status,1,name+' omitted');
  for(const state of ['failure','skipped','cancelled',''])assert.equal(spawnSync('/bin/bash',['-c',command],{env:{...env,[name]:state},timeout:1000}).status,1,name+' '+state);
 }
});

function technicalReadingGate(workflow){
 const lane=workflow.split(/^  public-technical-reading:\s*$/mu)[1]?.split(/^  offline-regression:\s*$/mu)[0];
 assert.ok(lane);
 assert.match(lane,/^    needs: \[bundle, ubuntu-font\]$/mu);
 assert.match(lane,/^      fail-fast: false$/mu);
 assert.match(lane,/^        lane: \[ordinary, sop, raster-yale-ordinary, raster-yale-sop, raster-utah-ordinary, raster-utah-sop, raster-arizona-ordinary, raster-arizona-sop, raster-uic-ordinary, raster-uic-sop, raster-foam25-ordinary, raster-foam25-sop, raster-pecvd-ordinary, raster-pecvd-sop, raster-foam22-ordinary, raster-foam22-sop, raster-foam33-ordinary, raster-foam33-sop, raster-oxs-ordinary, raster-oxs-sop, raster-teos-ordinary, raster-teos-sop, reconstructed-foam10-ordinary, reconstructed-foam10-sop, native-bom-foam11-ordinary, native-bom-foam11-sop, native-bom-foam17-ordinary, native-bom-foam17-sop, native-fo13-ordinary, native-fo13-sop, native-mit-precondition-ordinary, native-mit-precondition-sop, native-atomic-primary-ordinary, native-atomic-primary-sop, url-tel-unity-drm-ordinary, url-tel-unity-drm-sop, url-foamtec-35-ordinary, url-foamtec-35-sop, url-foamtec-27-ordinary, url-foamtec-27-sop, url-foamtec-34-ordinary, url-foamtec-34-sop, url-foamtec-22-ordinary, url-foamtec-22-sop, url-foamtec-33-ordinary, url-foamtec-33-sop, url-foamtec-23-ordinary, url-foamtec-23-sop, url-foamtec-32-ordinary, url-foamtec-32-sop, url-tel-rie-pc-ordinary, url-tel-rie-pc-sop, url-foamtec-26-ordinary, url-foamtec-26-sop, url-foamtec-29-ordinary, url-foamtec-29-sop, url-foamtec-20-ordinary, url-foamtec-20-sop, url-foamtec-31-ordinary, url-foamtec-31-sop, novel-novellus-ordinary, novel-novellus-sop\]$/mu);
 assert.match(lane,/^          repository: devilbats80224-pixel\/offline-manual-translator-public-fixtures$/mu);
 assert.match(lane,/^          ref: 6716439664290cd205ae47d219b0c349fd14972f$/mu);
 assert.match(lane,/name: offline-html\s+path: dist[\s\S]*?node scripts\/verify-dist\.mjs/u);
 // Require each actual job responsibility, not adjacent YAML text or
 // a frozen list of every argument. New legitimate regression cases may
 // join the same step without invalidating the original required proof.
 const step=name=>{const matches=lane.split(/^      - name: /mu).slice(1).filter(v=>v.split('\n')[0]===name);assert.equal(matches.length,1,name);return matches[0];};
 assert.match(lane,/artifact-ids: \$\{\{ needs\.ubuntu-font\.outputs\.ubuntu-font-id \}\}\s+digest-mismatch: error/u);
 const fontStep=step('Verify Traditional Chinese font before native source and browser proofs');assert.match(fontStep,/FONT_PACKAGE_SHA: \$\{\{ needs\.ubuntu-font\.outputs\.ubuntu-font-package-sha \}\}/u);assert.match(fontStep,/run: python3 -B scripts\/ubuntu-cjk-font-artifact\.py install /u);
 const ownerStep=step('Exact raised glyph and counted SKU source-owner proof');assert.match(ownerStep,/if: matrix\.lane == 'ordinary'/u);assert.match(ownerStep,/FO16_RESOURCE_FIXTURE: fixed-public-fixtures\/fixtures\/foamtec-16\.pdf/u);assert.match(ownerStep,/run: node --test [^\n]*test\/native-owned-shifted-source\.test\.mjs(?:\s|$)/u);step('All selected exact native source groups and canonical image-owner proof');
 assert.equal((lane.match(/python3 -B scripts\/ubuntu-cjk-font-artifact\.py install/gu)??[]).length,1);assert.doesNotMatch(lane,/bash scripts\/ensure-ubuntu-zh-tw-font\.sh/u);
 assert.match(lane,/name: Exact paired BOM native omission proof\s+if: startsWith\(matrix\.lane, 'native-bom-foam11-'\)\s+run: node test\/reconstructed-bom-omission-fixture\.mjs fixed-public-fixtures\/fixtures\/foamtec-11\.pdf/u);
 assert.match(lane,/name: Prepare pinned Chromium and independent Poppler\s+run: \|\s+npx playwright install --with-deps chromium\s+command -v pdftoppm >\/dev\/null \|\| sudo apt-get install -y poppler-utils\s+[-] name: Actual current authored literal local Preview and protected exterior\s+if: matrix\.lane == 'ordinary'\s+env:\s+FO16_RESOURCE_FIXTURE: fixed-public-fixtures\/fixtures\/foamtec-16\.pdf\s+run: \|\s+node test\/native-authored-literal-local-browser\.mjs\s+node test\/ordinary-grouped-authored-role-browser\.mjs\s+[-] name: Actual reviewed singleton carrier with five-scale and independent Poppler proof\s+if: matrix\.lane == 'ordinary' \|\| matrix\.lane == 'sop'\s+env:\s+NATIVE_SINGLETON_HOSTED_PHYSICAL: '1'\s+NATIVE_SINGLETON_LANE: \$\{\{ matrix\.lane \}\}\s+run: node test\/native-reviewed-singleton-hosted-carrier\.mjs fixed-public-fixtures "\$NATIVE_SINGLETON_LANE"\s+[-] name: Actual source-bound native fit in ordinary and SOP Preview and Save\s+if: matrix\.lane == 'ordinary' \|\| matrix\.lane == 'sop'\s+env:\s+NATIVE_FIT_LANE: \$\{\{ matrix\.lane \}\}\s+run: \|\s+set -euo pipefail\s+node --test test\/pdf-native-disjoint-fit-wire\.test\.mjs\s+node --input-type=module -e "import \{verifyActualDisjointFitSource\} from '\.\/test\/native-fit-disjoint-source-fixture\.mjs'; console\.log\(JSON\.stringify\(await verifyActualDisjointFitSource\('fixed-public-fixtures'\)\)\)"\s+node test\/native-fit-disjoint-packaged-browser\.mjs fixed-public-fixtures "\$NATIVE_FIT_LANE"\s+[-] name: Exact three Yale alpha ink source diagnostics \(no placement\)\s+if: matrix\.lane == 'ordinary'\s+run: node test\/yale-alpha-ink-browser\.mjs fixed-public-fixtures\s+[-] name: Exact thirteen trailing URL prefix-only worker candidates with verified CJK font\s+if: matrix\.lane == 'ordinary'\s+run: node test\/native-trailing-url-worker-fixture\.mjs fixed-public-fixtures && node test\/native-trailing-url-mixed-worker-fixture\.mjs fixed-public-fixtures\s+[-] name: Exact atomic primary mixed-font native worker candidate\s+if: matrix\.lane == 'ordinary'\s+run: node test\/atomic-primary-native-worker-fixture\.mjs fixed-public-fixtures\s+[-] name: Exact Fo17 native compact worker candidate with verified CJK font\s+if: matrix\.lane == 'native-bom-foam17-ordinary'\s+run: node test\/fo17-compact-native-candidate-fixture\.mjs fixed-public-fixtures/u);
 assert.equal((lane.match(/name: Actual reviewed singleton carrier with five-scale and independent Poppler proof/gu)??[]).length,1);
 assert.equal((lane.match(/run: node test\/native-reviewed-singleton-hosted-carrier\.mjs fixed-public-fixtures "\$NATIVE_SINGLETON_LANE"/gu)??[]).length,1);
 assert.match(lane,/test "\$\(git -C fixed-public-fixtures rev-parse HEAD\)" = 6716439664290cd205ae47d219b0c349fd14972f[\s\S]*?test "\$\(sha256sum fixed-public-fixtures\/manifest\.json \| cut -d' ' -f1\)" = 18712042fed9d8f5d6cf903f365b2892f6be934f14910747b55de0e0e0e498a5/u);
 assert.match(lane,/if: matrix\.lane == 'ordinary'\s+run: node test\/public-technical-phrase-fixtures\.mjs fixed-public-fixtures/u);
 assert.match(lane,/name: Exact rotated native glyph fringe and protected neighbours\s+if: matrix\.lane == 'ordinary'\s+run: node test\/rotated-native-overhang-fixture\.mjs fixed-public-fixtures/u);
 assert.match(lane,/^      - name: Actual cold Fo13 six-page local source, current approved native preview and searchable Save\n        if: matrix\.lane == 'native-fo13-ordinary'\n        timeout-minutes: 4\n        run: \|\n          set -euo pipefail\n          node scripts\/verify-dist\.mjs\n          node test\/clean-public-fo13-source-browser\.mjs fixed-public-fixtures 'dist\/維修手冊_離線翻譯\.html'\n          node test\/protected-supplement-fo11-source\.mjs fixed-public-fixtures\/fixtures\/foamtec-11\.pdf\n          node test\/clean-public-fo11-source-save-browser\.mjs fixed-public-fixtures 'dist\/維修手冊_離線翻譯\.html'$/mu);
 assert.ok(lane.indexOf('Actual cold Fo13 six-page local source')<lane.indexOf('Actual ordinary or authenticated SOP body, Save and reopen'),'cold and original strict proofs both run in order');
 assert.match(lane,/^      - name: Actual ordinary or authenticated SOP body, Save and reopen\n        if: "!startsWith\(matrix\.lane, 'novel-novellus-'\)"\n        env:\n          LANE: \$\{\{ matrix\.lane \}\}\n        run: node test\/public-technical-phrase-browser\.mjs fixed-public-fixtures "\$LANE"$/mu);
 assert.match(lane,/^      - name: Actual unseen Novellus full body, figures, Preview, Save and reopen\n        if: startsWith\(matrix\.lane, 'novel-novellus-'\)\n        env:\n          LANE: \$\{\{ matrix\.lane \}\}\n          NOVELLUS_BUNDLE_ID: \$\{\{ needs\.bundle\.outputs\.publisher-bundle-id \}\}\n          NOVELLUS_BUNDLE_DIGEST: \$\{\{ needs\.bundle\.outputs\.publisher-bundle-digest \}\}\n          NOVELLUS_DIST_SHA: \$\{\{ needs\.bundle\.outputs\.publisher-manifest-sha \}\}\n          NOVELLUS_FONT_ID: \$\{\{ needs\.ubuntu-font\.outputs\.ubuntu-font-id \}\}\n          NOVELLUS_FONT_SHA: \$\{\{ needs\.ubuntu-font\.outputs\.ubuntu-font-package-sha \}\}\n          NOVELLUS_BUNDLE_CHECKOUT: \$\{\{ needs\.bundle\.outputs\.publisher-source-checkout \}\}\n          NOVELLUS_FONT_CHECKOUT: \$\{\{ needs\.ubuntu-font\.outputs\.font-source-checkout \}\}\n          NOVELLUS_BUNDLE_TREE: \$\{\{ needs\.bundle\.outputs\.publisher-source-tree \}\}\n          NOVELLUS_FONT_TREE: \$\{\{ needs\.ubuntu-font\.outputs\.font-source-tree \}\}\n          NOVELLUS_BUNDLE_HEAD: \$\{\{ needs\.bundle\.outputs\.publisher-source-head \}\}\n          NOVELLUS_FONT_HEAD: \$\{\{ needs\.ubuntu-font\.outputs\.font-source-head \}\}\n          NOVELLUS_BUNDLE_BASE: \$\{\{ needs\.bundle\.outputs\.publisher-source-base \}\}\n          NOVELLUS_FONT_BASE: \$\{\{ needs\.ubuntu-font\.outputs\.font-source-base \}\}\n          NOVELLUS_BUNDLE_PR: \$\{\{ needs\.bundle\.outputs\.publisher-source-pr \}\}\n          NOVELLUS_FONT_PR: \$\{\{ needs\.ubuntu-font\.outputs\.font-source-pr \}\}\n          NOVELLUS_BUNDLE_EVENT: \$\{\{ needs\.bundle\.outputs\.publisher-source-event \}\}\n          NOVELLUS_FONT_EVENT: \$\{\{ needs\.ubuntu-font\.outputs\.font-source-event \}\}\n          NOVELLUS_BUNDLE_ATTEMPT: \$\{\{ needs\.bundle\.outputs\.publisher-source-attempt \}\}\n          NOVELLUS_FONT_ATTEMPT: \$\{\{ needs\.ubuntu-font\.outputs\.font-source-attempt \}\}\n          NOVELLUS_BUNDLE_RUN: \$\{\{ needs\.bundle\.outputs\.publisher-source-run \}\}\n          NOVELLUS_FONT_RUN: \$\{\{ needs\.ubuntu-font\.outputs\.font-source-run \}\}\n        run: python3 -B test\/trusted-novellus-receipt\.py "\$\{LANE#novel-novellus-\}"$/mu);
 assert.match(lane,/^      - name: Actual authenticated full SOP includes local image reading before Save\n        if: matrix\.lane == 'sop'\n        run: node test\/sop-full-image-scheduling-browser\.mjs$/mu);
 assert.match(lane,/^      - name: Actual local OCR partial-owner recovery, Preview and independent Save\n        if: matrix\.lane == 'ordinary' \|\| matrix\.lane == 'sop'\n        env:\n          LANE: \$\{\{ matrix\.lane \}\}\n        run: \|\n          set \+e\n          node test\/partial-owner-ocr-packaged-browser\.mjs "\$LANE" numeric\n          numeric_status=\$\?\n          node test\/partial-owner-ocr-packaged-browser\.mjs "\$LANE" partial\n          partial_status=\$\?\n          set -e\n          printf 'numeric-image-only=%s partial-owner-recovery=%s\\n' "\$numeric_status" "\$partial_status"\n          test "\$numeric_status" = 0\n          test "\$partial_status" = 0$/mu);
 assert.match(lane,/^      - name: Actual bounded masked owner gap OCR source reading\n        if: matrix\.lane == 'ordinary' \|\| matrix\.lane == 'sop'\n        env:\n          LANE: \$\{\{ matrix\.lane \}\}\n        run: node test\/partial-owner-ocr-packaged-browser\.mjs "\$LANE" gap$/mu);
 assert.doesNotMatch(lane,/continue-on-error/u);
 gate(workflow);
}
test('public technical readings require exact candidate ordinary and authenticated SOP gates, without dropping publisher lanes',()=>{
 technicalReadingGate(original);
 const laneOffset=original.indexOf("\n  public-technical-reading:\n");
 assert.ok(laneOffset>0);
 const mutateTechnical=(before,after)=>original.slice(0,laneOffset)+original.slice(laneOffset).replace(before,after);
 const singletonStep=original.slice(laneOffset).match(/^      - name: Actual reviewed singleton carrier with five-scale and independent Poppler proof\n[\s\S]*?(?=^      - name: Actual source-bound native fit in ordinary and SOP Preview and Save)/mu)?.[0];
 assert.ok(singletonStep);
 for(const mutation of [
  mutateTechnical("node test/native-authored-literal-local-browser.mjs","true"),
  mutateTechnical("node test/ordinary-grouped-authored-role-browser.mjs","true"),
  mutateTechnical("name: Actual current authored literal local Preview and protected exterior\n        if: matrix.lane == 'ordinary'","name: Actual current authored literal local Preview and protected exterior\n        if: matrix.lane == 'sop'"),
  mutateTechnical(singletonStep,''),
  mutateTechnical(singletonStep,'').replace('      - name: Exact three Yale alpha ink source diagnostics (no placement)',singletonStep+'      - name: Exact three Yale alpha ink source diagnostics (no placement)'),
  original.replace('lane: [ordinary, sop, raster-yale-ordinary, raster-yale-sop, raster-utah-ordinary, raster-utah-sop, raster-arizona-ordinary, raster-arizona-sop, raster-uic-ordinary, raster-uic-sop, raster-foam25-ordinary, raster-foam25-sop, raster-pecvd-ordinary, raster-pecvd-sop, raster-foam22-ordinary, raster-foam22-sop, raster-foam33-ordinary, raster-foam33-sop, raster-oxs-ordinary, raster-oxs-sop, raster-teos-ordinary, raster-teos-sop, reconstructed-foam10-ordinary, reconstructed-foam10-sop, native-bom-foam11-ordinary, native-bom-foam11-sop, native-bom-foam17-ordinary, native-bom-foam17-sop, native-fo13-ordinary, native-fo13-sop, native-mit-precondition-ordinary, native-mit-precondition-sop, native-atomic-primary-ordinary, native-atomic-primary-sop, url-tel-unity-drm-ordinary, url-tel-unity-drm-sop, url-foamtec-35-ordinary, url-foamtec-35-sop, url-foamtec-27-ordinary, url-foamtec-27-sop, url-foamtec-34-ordinary, url-foamtec-34-sop, url-foamtec-22-ordinary, url-foamtec-22-sop, url-foamtec-33-ordinary, url-foamtec-33-sop, url-foamtec-23-ordinary, url-foamtec-23-sop, url-foamtec-32-ordinary, url-foamtec-32-sop, url-tel-rie-pc-ordinary, url-tel-rie-pc-sop, url-foamtec-26-ordinary, url-foamtec-26-sop, url-foamtec-29-ordinary, url-foamtec-29-sop, url-foamtec-20-ordinary, url-foamtec-20-sop, url-foamtec-31-ordinary, url-foamtec-31-sop, novel-novellus-ordinary, novel-novellus-sop]','lane: [ordinary]'),
  original.replace('lane: [ordinary, sop, raster-yale-ordinary, raster-yale-sop, raster-utah-ordinary, raster-utah-sop, raster-arizona-ordinary, raster-arizona-sop, raster-uic-ordinary, raster-uic-sop, raster-foam25-ordinary, raster-foam25-sop, raster-pecvd-ordinary, raster-pecvd-sop, raster-foam22-ordinary, raster-foam22-sop, raster-foam33-ordinary, raster-foam33-sop, raster-oxs-ordinary, raster-oxs-sop, raster-teos-ordinary, raster-teos-sop, reconstructed-foam10-ordinary, reconstructed-foam10-sop, native-bom-foam11-ordinary, native-bom-foam11-sop, native-bom-foam17-ordinary, native-bom-foam17-sop, native-fo13-ordinary, native-fo13-sop, native-mit-precondition-ordinary, native-mit-precondition-sop, native-atomic-primary-ordinary, native-atomic-primary-sop, url-tel-unity-drm-ordinary, url-tel-unity-drm-sop, url-foamtec-35-ordinary, url-foamtec-35-sop, url-foamtec-27-ordinary, url-foamtec-27-sop, url-foamtec-34-ordinary, url-foamtec-34-sop, url-foamtec-22-ordinary, url-foamtec-22-sop, url-foamtec-33-ordinary, url-foamtec-33-sop, url-foamtec-23-ordinary, url-foamtec-23-sop, url-foamtec-32-ordinary, url-foamtec-32-sop, url-tel-rie-pc-ordinary, url-tel-rie-pc-sop, url-foamtec-26-ordinary, url-foamtec-26-sop, url-foamtec-29-ordinary, url-foamtec-29-sop, url-foamtec-20-ordinary, url-foamtec-20-sop, url-foamtec-31-ordinary, url-foamtec-31-sop, novel-novellus-ordinary, novel-novellus-sop]','lane: [sop]'),
  ...['raster-yale-ordinary','raster-yale-sop','raster-utah-ordinary','raster-utah-sop','raster-arizona-ordinary','raster-arizona-sop','raster-uic-ordinary','raster-uic-sop','raster-foam25-ordinary','raster-foam25-sop','raster-pecvd-ordinary','raster-pecvd-sop','raster-foam22-ordinary','raster-foam22-sop','raster-foam33-ordinary','raster-foam33-sop','raster-oxs-ordinary','raster-oxs-sop','raster-teos-ordinary','raster-teos-sop','reconstructed-foam10-ordinary','reconstructed-foam10-sop','native-bom-foam11-ordinary','native-bom-foam11-sop','native-bom-foam17-ordinary','native-bom-foam17-sop','native-fo13-ordinary','native-fo13-sop','native-mit-precondition-ordinary','native-mit-precondition-sop','native-atomic-primary-ordinary','native-atomic-primary-sop'].map(lane=>original.replace(', '+lane,'')),
  ...['url-tel-unity-drm-ordinary','url-tel-unity-drm-sop','url-foamtec-35-ordinary','url-foamtec-35-sop','url-foamtec-27-ordinary','url-foamtec-27-sop','url-foamtec-34-ordinary','url-foamtec-34-sop','url-foamtec-22-ordinary','url-foamtec-22-sop','url-foamtec-33-ordinary','url-foamtec-33-sop','url-foamtec-23-ordinary','url-foamtec-23-sop','url-foamtec-32-ordinary','url-foamtec-32-sop','url-tel-rie-pc-ordinary','url-tel-rie-pc-sop','url-foamtec-26-ordinary','url-foamtec-26-sop','url-foamtec-29-ordinary','url-foamtec-29-sop','url-foamtec-20-ordinary','url-foamtec-20-sop','url-foamtec-31-ordinary','url-foamtec-31-sop'].map(l=>original.replace(', '+l,'')),
  mutateTechnical("name: Actual reviewed singleton carrier with five-scale and independent Poppler proof\n        if: matrix.lane == 'ordinary' || matrix.lane == 'sop'","name: Actual reviewed singleton carrier with five-scale and independent Poppler proof\n        if: matrix.lane == 'ordinary'"),
  mutateTechnical("name: Actual reviewed singleton carrier with five-scale and independent Poppler proof\n        if: matrix.lane == 'ordinary' || matrix.lane == 'sop'","name: Actual reviewed singleton carrier with five-scale and independent Poppler proof\n        if: matrix.lane == 'sop'"),
  mutateTechnical("NATIVE_SINGLETON_HOSTED_PHYSICAL: '1'","NATIVE_SINGLETON_HOSTED_PHYSICAL: '0'"),
  mutateTechnical("NATIVE_SINGLETON_LANE: ${{ matrix.lane }}","NATIVE_SINGLETON_LANE: ordinary"),
  mutateTechnical('run: node test/native-reviewed-singleton-hosted-carrier.mjs fixed-public-fixtures "$NATIVE_SINGLETON_LANE"','run: true'),
  mutateTechnical('run: node test/native-reviewed-singleton-hosted-carrier.mjs fixed-public-fixtures "$NATIVE_SINGLETON_LANE"','run: node test/native-reviewed-singleton-hosted-carrier.mjs fixed-public-fixtures "$NATIVE_SINGLETON_LANE" --source-only'),
  mutateTechnical('run: node test/native-reviewed-singleton-hosted-carrier.mjs fixed-public-fixtures "$NATIVE_SINGLETON_LANE"','run: node test/native-reviewed-singleton-hosted-carrier.mjs fixed-public-fixtures "$NATIVE_SINGLETON_LANE" || true'),
  mutateTechnical("name: Actual reviewed singleton carrier with five-scale and independent Poppler proof","name: Actual reviewed singleton carrier with five-scale and independent Poppler proof\n        continue-on-error: true"),
  original.replace("name: Actual source-bound native fit in ordinary and SOP Preview and Save\n        if: matrix.lane == 'ordinary' || matrix.lane == 'sop'","name: Actual source-bound native fit in ordinary and SOP Preview and Save\n        if: matrix.lane == 'ordinary'"),
  original.replace('node test/native-fit-disjoint-packaged-browser.mjs fixed-public-fixtures "$NATIVE_FIT_LANE"','true'),
  original.replace('node --test test/pdf-native-disjoint-fit-wire.test.mjs','true'),
  original.replace("name: Actual local OCR partial-owner recovery, Preview and independent Save\n        if: matrix.lane == 'ordinary' || matrix.lane == 'sop'","name: Actual local OCR partial-owner recovery, Preview and independent Save\n        if: matrix.lane == 'sop'"),
  original.replace('node test/partial-owner-ocr-packaged-browser.mjs "$LANE" numeric','true'),
  original.replace('node test/partial-owner-ocr-packaged-browser.mjs "$LANE" partial','true'),
  original.replace('test "$numeric_status" = 0','true'),
  original.replace('test "$partial_status" = 0','true'),
  original.replace('node test/partial-owner-ocr-packaged-browser.mjs "$LANE" gap','true'),
  original.replace('run: node test/yale-alpha-ink-browser.mjs fixed-public-fixtures','run: true'),
  original.replace("name: Exact three Yale alpha ink source diagnostics (no placement)\n        if: matrix.lane == 'ordinary'","name: Exact three Yale alpha ink source diagnostics (no placement)\n        if: false"),
  original.replace('node test/native-trailing-url-mixed-worker-fixture.mjs fixed-public-fixtures','true'),
  original.replace('run: node test/atomic-primary-native-worker-fixture.mjs fixed-public-fixtures','run: true'),
  original.replace("name: Exact atomic primary mixed-font native worker candidate\n        if: matrix.lane == 'ordinary'","name: Exact atomic primary mixed-font native worker candidate\n        if: false"),
  original.replace('run: node test/public-technical-phrase-fixtures.mjs fixed-public-fixtures','run: true'),
  mutateTechnical('run: python3 -B scripts/ubuntu-cjk-font-artifact.py install "${RUNNER_TEMP}/ubuntu-cjk-font" "$FONT_PACKAGE_SHA"','run: true'),
  mutateTechnical('artifact-ids: ${{ needs.ubuntu-font.outputs.ubuntu-font-id }}','artifact-ids: ${{ needs.bundle.outputs.publisher-bundle-id }}'),
  original.replace('run: node test/rotated-native-overhang-fixture.mjs fixed-public-fixtures','run: true'),
  original.replace("name: Exact rotated native glyph fringe and protected neighbours\n        if: matrix.lane == 'ordinary'","name: Exact rotated native glyph fringe and protected neighbours\n        if: false"),
  original.replace('run: node test/fo17-compact-native-candidate-fixture.mjs fixed-public-fixtures','run: true'),
  original.replace("if: matrix.lane == 'native-bom-foam17-ordinary'","if: false"),
  original.replace('run: node test/reconstructed-bom-omission-fixture.mjs fixed-public-fixtures/fixtures/foamtec-11.pdf','run: true'),
  mutateTechnical("name: Exact raised glyph and counted SKU source-owner proof\n        if: matrix.lane == 'ordinary'","name: Exact raised glyph and counted SKU source-owner proof\n        if: false"),
  mutateTechnical(' test/native-owned-shifted-source.test.mjs',''),
  mutateTechnical("name: Actual cold Fo13 six-page local source, current approved native preview and searchable Save\n        if: matrix.lane == 'native-fo13-ordinary'","name: Actual cold Fo13 six-page local source, current approved native preview and searchable Save\n        if: false"),
  mutateTechnical("node test/clean-public-fo13-source-browser.mjs fixed-public-fixtures 'dist/維修手冊_離線翻譯.html'","true"),
  mutateTechnical("node test/protected-supplement-fo11-source.mjs fixed-public-fixtures/fixtures/foamtec-11.pdf","true"),
  mutateTechnical("node test/clean-public-fo11-source-save-browser.mjs fixed-public-fixtures 'dist/維修手冊_離線翻譯.html'","true"),
  original.replace('run: node test/public-technical-phrase-browser.mjs fixed-public-fixtures "$LANE"','run: true'),
  ...['novel-novellus-ordinary','novel-novellus-sop'].map(l=>original.replace(', '+l,'')),
  original.replace("if: startsWith(matrix.lane, 'novel-novellus-')","if: false"),
  original.replace('run: python3 -B test/trusted-novellus-receipt.py "${LANE#novel-novellus-}"','run: true'),
  original.replace('run: node test/sop-full-image-scheduling-browser.mjs','run: true'),
  mutateTechnical('ref: 6716439664290cd205ae47d219b0c349fd14972f','ref: main'),
  original.replace('name: Actual ordinary or authenticated SOP body, Save and reopen','name: Actual ordinary or authenticated SOP body, Save and reopen\n        continue-on-error: true'),
  original.replace('name: Actual ordinary or authenticated SOP body, Save and reopen','name: Actual ordinary or authenticated SOP body, Save and reopen\n        if: false'),
 ]){assert.notEqual(mutation,original);assert.throws(()=>technicalReadingGate(mutation));}
});

test('ordinary Save cannot be suppressed by a closed or unresolved preview',()=>{
 const probe=readFileSync(new URL('./public-publisher-save-browser.mjs',import.meta.url),'utf8');
 const shell=readFileSync(new URL('../src/shell.html',import.meta.url),'utf8');
 assert.match(shell,/<div id="preview-more"[^>]*>[\s\S]*?id="pdf-compare-close"[\s\S]*?<\/div>/u);
 assert.doesNotMatch(probe,/locator\('#pdf-compare-close'\)/u);
 assert.match(probe,/await check\('ordinary Save download',[\s\S]*?'#save'\)\.click[\s\S]*?await check\('open preview'/u);
 assert.match(probe,/state\.imagesReady==='true'&&state\.updating!=='true'/u);
 assert.match(probe,/noOriginal&&translated&&literals/u);
 assert.match(probe,/px\.changed>=20&&px\.addedInk>=4&&px\.removedInk>=4/u);
 assert.match(probe,/preview\.rects\.length===targets\.length[\s\S]*preview\.rects\.every\(n=>n>=20\)/u);
 assert.match(probe,/if\(failures\.length\)\{failed\+\+;continue;\}[\s\S]*boundary\(failed===0,/u);
});

test('publisher shards run the exact seven sources and 12 targets without extra or silent fallback lanes',async()=>{
 const {publisherDocumentsForShard}=await import('./publisher-save-shards.mjs');
 const fixtures=[
  ['dps',2],['xgen',1],['exelan',2],['lam9400',2],['lam9600vat',2],['wxp-buffer',2],['wxp-wxz',1],
 ].map(([id,count])=>[id,null,null,null,null,Array(count).fill({})]);
 const all=['core','lam9400','vat'].flatMap(shard=>publisherDocumentsForShard(fixtures,shard));
 assert.deepEqual([...all].sort(),[...fixtures].sort());
 assert.deepEqual(publisherDocumentsForShard(fixtures,undefined),fixtures);
 assert.throws(()=>publisherDocumentsForShard(fixtures,'unknown'),/unknown required publisher shard/u);
 assert.throws(()=>publisherDocumentsForShard(fixtures.slice(0,-1),'core'),/all seven documents/u);
 assert.throws(()=>publisherDocumentsForShard([...fixtures.slice(0,-1),fixtures[0]],'vat'),/exactly once/u);
 const reduced=fixtures.map(d=>[...d]);reduced[0][5]=[{}];
 assert.throws(()=>publisherDocumentsForShard(reduced,'lam9400'),/all 12 targets/u);
 const probe=readFileSync(new URL('./public-publisher-save-browser.mjs',import.meta.url),'utf8');
 assert.match(probe,/publisherDocumentsForShard\(documents,process\.argv\[2\]\)/u);
 assert.match(probe,/waitForFunction\(\(\)=>document\.getElementById\('save'\)\?\.disabled===false,null,\{timeout:125000\}\)/u);
});

test('the actual ordinary publisher harness and its imports compile before provisioning a browser',()=>{
 for(const file of ['public-publisher-save-browser.mjs','publisher-source.mjs','publisher-save-shards.mjs','publisher-stage-witness.mjs']){
  const script=new URL('./'+file,import.meta.url);
  const result=spawnSync(process.execPath,['--check',fileURLToPath(script)],{encoding:'utf8',timeout:3000});
  assert.equal(result.status,0,result.stderr);
 }
 assert.match(original,/^      - run: node --check test\/public-publisher-save-browser\.mjs$/mu);
});

function releaseLaneContract(workflow){
 const job=name=>workflow.split(new RegExp('^  '+name+':\\s*$','mu'))[1]?.split(/^  [a-z][a-z0-9-]*:\s*$/mu)[0]??'';
 const scope=job('release-scope'), docs=job('sop-docs'), offline=job('offline-regression'), prod=job('pages-deploy'), publish=job('pages-sop-deploy');
 for(const f of ['ci','observe','scope'])assert.ok(scope.includes('git show "$SOP_BASE:scripts/sop-release-'+f+'.mjs"'));
 assert.ok(scope.includes('node "$temp/sop-release-ci.mjs"')&&scope.includes("printf 'lane=product\\n'"));
 assert.ok(scope.includes('git rev-parse HEAD'));
 for(const name of ['bundle','mobile','mobile-retrieval','mobile-iphone','public-publisher-shard','public-publisher-save']){
  assert.ok(job(name).includes("    if: ${{ always() && needs.release-scope.outputs.lane != 'docs-candidate' }}"));
  assert.match(job(name),/^    needs: (?:\[)?release-scope(?:,|$)/mu);
 }
 assert.match(job('browser'),/^    needs: \[bundle, public-publisher-native\]$/mu);
 assert.ok(job('browser').includes("    if: ${{ !cancelled() && needs.bundle.result == 'success' }}"));
 for(const name of ['mobile-android-lanes','public-publisher-native','public-synthetic-semantic-pair'])assert.match(job(name),/^    needs: bundle$/mu);
 for(const name of ['folder-backup','public-technical-reading'])assert.match(job(name),/^    needs: \[bundle, ubuntu-font\]$/mu);
 assert.match(job('ubuntu-font'),/^    needs: release-scope$/mu);assert.ok(job('ubuntu-font').includes("needs.release-scope.outputs.lane != 'docs-candidate'"));assert.match(job('ubuntu-unit-shards'),/^    needs: ubuntu-font$/mu);assert.match(job('ubuntu-units'),/^    needs: \[ubuntu-font, ubuntu-unit-shards\]$/mu);
 assert.match(docs,/^    needs: release-scope$/mu);
 assert.ok(docs.includes("    if: needs.release-scope.outputs.lane == 'docs-candidate'"));
 for(const evidence of ['test/static-sop-policy.test.mjs','test/sop-release-scope.test.mjs','test/stage-pinned-sop-runtime.test.mjs','test/illustrated-sop-package.test.mjs','await stageIllustratedGuide("sop-check")','node test/sop-only-visual.mjs'])assert.ok(docs.includes(evidence),evidence);
 assert.match(offline,/^    if: always\(\)$/mu);
 assert.ok(offline.includes("if: needs.release-scope.outputs.lane == 'docs-candidate'")&&offline.includes('SOP_RESULT: ${{ needs.sop-docs.result }}')&&offline.includes('run: test "$SOP_RESULT" = success'));
 assert.ok(offline.includes("if: needs.release-scope.outputs.lane != 'docs-candidate'"));gate(workflow);
 assert.match(prod,/^    needs: \[release-scope, bundle, browser, offline-regression\]$/mu);
 assert.match(publish,/^    needs: \[release-scope, sop-docs, offline-regression\]$/mu);
 for(const p of [prod,publish])assert.ok(p.includes("github.event_name == 'push' && github.ref == 'refs/heads/main'")&&p.includes("needs.offline-regression.result == 'success'")&&p.includes('group: paperflow-production-pages')&&p.includes('name: github-pages'));
 assert.ok(prod.includes("needs.release-scope.outputs.lane != 'docs-candidate' && needs.offline-regression.result == 'success' && needs.bundle.result == 'success' && needs.browser.result == 'success'"));
 assert.ok(publish.split("\n").includes("    if: ${{ always() && github.event_name == 'push' && github.ref == 'refs/heads/main' && needs.release-scope.outputs.lane == 'docs-candidate' && needs.sop-docs.result == 'success' && needs.offline-regression.result == 'success' }}"));
 for(const evidence of ['git ls-remote origin refs/heads/main','assert.deepEqual(scope.runtimePin,pin)','await stagePinnedTranslatorRuntime({dest:',"await stageIllustratedGuide('pages-output')",'node scripts/stage-illustrated-sop.mjs --readback','index.html sop-pdf.html sop-full.html sop-contextual-session-v1.mjs','test "$expected" = "$actual"'])assert.ok(publish.includes(evidence),evidence);
}
test('independent SOP lane preserves all old product gates and exact live runtime custody',()=>{
 releaseLaneContract(original);
 for(const [before,after] of [
  ['git show "$SOP_BASE:scripts/sop-release-ci.mjs"','cat scripts/sop-release-ci.mjs'],
  ['needs: [bundle, public-publisher-native]','needs: bundle'],
  ["if: ${{ !cancelled() && needs.bundle.result == 'success' }}","if: ${{ needs.bundle.result == 'success' && needs.public-publisher-native.result == 'success' }}"],
  ["printf 'lane=product\\n'","printf 'lane=docs-candidate\\n'"],
  ['needs: [release-scope, bundle, public-publisher-native]','needs: [bundle, public-publisher-native]'],
  ["if: ${{ always() && needs.release-scope.outputs.lane != 'docs-candidate' }}","if: always()"],
  ['node test/sop-only-visual.mjs','true'],
  ['run: test "$SOP_RESULT" = success','run: true'],
  ["if: needs.release-scope.outputs.lane != 'docs-candidate'","if: false"],
  ['needs: [release-scope, sop-docs, offline-regression]','needs: release-scope'],
  ["if: ${{ always() && github.event_name == 'push' && github.ref == 'refs/heads/main' && needs.release-scope.outputs.lane == 'docs-candidate' && needs.sop-docs.result == 'success' && needs.offline-regression.result == 'success' }}","if: ${{ github.event_name == 'push' && github.ref == 'refs/heads/main' && needs.release-scope.outputs.lane == 'docs-candidate' && needs.sop-docs.result == 'success' && needs.offline-regression.result == 'success' }}"],
  ["needs.sop-docs.result == 'success' && needs.offline-regression.result","needs.offline-regression.result"],
  ['assert.deepEqual(scope.runtimePin,pin)','void pin'],
  ['await stagePinnedTranslatorRuntime({dest:', 'await unrelated({dest:'],
  ['node scripts/stage-illustrated-sop.mjs --readback','true'],
  ['test "$expected" = "$actual"','true']
 ]){
  const mutant=original.replaceAll(before,after);assert.notEqual(mutant,original,before);assert.throws(()=>releaseLaneContract(mutant),undefined,before);
 }
});

test('native publisher reuses the same exact fixed source manifest before running actual shards',()=>{
 const job=workflow=>{
  const lane=workflow.split(/^  public-publisher-native:\s*$/mu)[1]?.split(/^  [a-z-]+:\s*$/mu)[0];assert.ok(lane);
  assert.match(lane,/repository: devilbats80224-pixel\/offline-manual-translator-public-fixtures\s+ref: 6716439664290cd205ae47d219b0c349fd14972f\s+path: fixed-public-fixtures\s+persist-credentials: false/u);
  assert.match(lane,/name: Require exact cached publisher source manifest[\s\S]*?test "\$\(git -C fixed-public-fixtures rev-parse HEAD\)" = 6716439664290cd205ae47d219b0c349fd14972f[\s\S]*?18712042fed9d8f5d6cf903f365b2892f6be934f14910747b55de0e0e0e498a5[\s\S]*?name: Actual native publisher Save core/u);
 };
 job(original);assert.throws(()=>job(original.replace('ref: 6716439664290cd205ae47d219b0c349fd14972f','ref: main')));
 assert.throws(()=>job(original.replace('18712042fed9d8f5d6cf903f365b2892f6be934f14910747b55de0e0e0e498a5','0'.repeat(64))));
});

test('required full-package retained native preview uses only independent public synthetic data and existing exact font/package',()=>{
 const check=workflow=>{
  const lane=workflow.split(/^  folder-backup:\s*$/mu)[1]?.split(/^  public-publisher-native:\s*$/mu)[0];assert.ok(lane);
  const steps=lane.split(/^      - name: /mu);
  const invented=steps.filter(s=>s.startsWith('Actual full-package retained native Preview from independently invented public PDF'));
  assert.equal(invented.length,1);
  assert.equal(invented[0].trim(),`Actual full-package retained native Preview from independently invented public PDF
        id: retained_public_preview
        timeout-minutes: 4
        run: set -o pipefail; node test/native-retained-packaged-preview.mjs --independent-only dist 2>&1 | tee retained-public-preview.log`);
  assert.match(lane,/needs: \[bundle, ubuntu-font\]/u);
  assert.match(lane,/timeout-minutes: 8/u);
  assert.match(lane,/name: offline-html\s+path: dist/u);
  assert.match(lane,/run: node scripts\/verify-dist\.mjs/u);
  assert.match(lane,/artifact-ids: \$\{\{ needs\.ubuntu-font\.outputs\.ubuntu-font-id \}\}\s+digest-mismatch: error/u);
  assert.match(lane,/FONT_PACKAGE_SHA: \$\{\{ needs\.ubuntu-font\.outputs\.ubuntu-font-package-sha \}\}/u);
  assert.match(lane,/ubuntu-cjk-font-artifact\.py install/u);
  assert.doesNotMatch(lane,/fixed-public-fixtures|repository:|id-token:/u);
  assert.ok(lane.indexOf('npx playwright install --with-deps chromium')<lane.indexOf('Verify Traditional Chinese font before independent retained Preview'));
  assert.ok(lane.indexOf('Verify exact reviewed context in standalone native Save and both SOP receivers')<lane.indexOf('Actual full-package retained native Preview'));
  assert.ok(lane.indexOf('Verify Traditional Chinese font before independent retained Preview')<lane.indexOf('Actual full-package retained native Preview'));
  assert.match(workflow,/name: Exact Fo17 native compact worker candidate with verified CJK font\s+if: matrix\.lane == 'native-bom-foam17-ordinary'\s+run: node test\/fo17-compact-native-candidate-fixture\.mjs fixed-public-fixtures/u);
  assert.match(lane,/RETAINED_PUBLIC_FONT: \$\{\{ steps\.retained_public_font\.outcome \}\}/u);
  assert.match(lane,/RETAINED_PUBLIC_PREVIEW: \$\{\{ steps\.retained_public_preview\.outcome \}\}/u);
  assert.match(lane,/grep '\^\{"real":false,"stage":' retained-public-preview\.log/u);
 };
 check(original);
 for(const changed of [original.replace('--independent-only dist','fixed-public-fixtures dist'),original.replace('id: retained_public_preview','id: retained_public_preview\n        continue-on-error: true'),original.replace('id: retained_public_preview','id: retained_public_preview\n        if: false')])assert.throws(()=>check(changed));
});

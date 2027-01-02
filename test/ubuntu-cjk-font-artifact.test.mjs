import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const repo=fileURLToPath(new URL('../',import.meta.url));
function assertFontUnitGate(wf){
 const bundle=wf.slice(wf.indexOf('  bundle:'),wf.indexOf('\n  ubuntu-font:'));
 const font=wf.slice(wf.indexOf('  ubuntu-font:'),wf.indexOf('\n  ubuntu-unit-shards:'));
 const units=wf.slice(wf.indexOf('  ubuntu-unit-shards:'),wf.indexOf('\n  ubuntu-units:'));
 const unitGate=wf.slice(wf.indexOf('  ubuntu-units:'),wf.indexOf('\n  current-guide-capture:'));
 assert.deepEqual(bundle.match(/^    needs:.*$/gmu),['    needs: release-scope']);assert.match(bundle,/needs.release-scope.outputs.lane != 'docs-candidate'/u);assert.doesNotMatch(bundle,/ubuntu-cjk-font-artifact\.py prepare|npm test/mu);
 assert.match(bundle,/npm ci --ignore-scripts[\s\S]*?scripts\/publisher-proof\.py|npm ci --ignore-scripts[\s\S]*?test_publisher_proof\.py/u);
 assert.match(bundle,/bash scripts\/fetch-model\.sh\s+node scripts\/fetch-trained-mozilla-public\.mjs\s+npm run build -- --trained-mozilla-public --public-release-dist\s+npm run build -- --lite\s+npm run build -- --ci-test-fixture/u);
 assert.deepEqual(font.match(/^    needs:.*$/gmu),['    needs: release-scope']);assert.match(font,/needs.release-scope.outputs.lane != 'docs-candidate'/u);assert.doesNotMatch(font,/continue-on-error/mu);
 assert.match(font,/runs-on: ubuntu-24\.04/u);
 assert.doesNotMatch(font,/npm test|Unit cases and regressions/u);
 assert.match(units,/name: Authenticated Ubuntu CJK unit shard .*\s+needs: ubuntu-font\s+runs-on: ubuntu-24\.04\s+strategy:\s+fail-fast: false\s+# Separate GitHub-hosted VMs:[^\n]+\s+matrix:\s+shard: \[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10\]/u);
 assert.doesNotMatch(units,/max-parallel:|timeout-minutes:|^    if:|^        if: (?!failure\(\))/mu);
 assert.match(unitGate,/name: Authenticated Ubuntu CJK font and unit regressions\s+needs: \[ubuntu-font, ubuntu-unit-shards\]/u);
 assert.match(unitGate,/if: \$\{\{ always\(\) && needs\.ubuntu-font\.result != 'skipped' \}\}/u);
 assert.match(unitGate,/FONT_RESULT: \$\{\{ needs\.ubuntu-font\.result \}\}\s+SHARD_RESULT: \$\{\{ needs\.ubuntu-unit-shards\.result \}\}\s+run: test "\$FONT_RESULT" = success && test "\$SHARD_RESULT" = success/u);
 assert.match(unitGate,/pattern: ubuntu-unit-shard-\$\{\{ github\.run_attempt \}\}-\*\s+digest-mismatch: error\s+merge-multiple: false/u);
 assert.match(unitGate,/run: node scripts\/ubuntu-unit-shards\.mjs verify "\$\{RUNNER_TEMP\}\/unit-shards"/u);
 assert.doesNotMatch(unitGate,/continue-on-error/u);
 assert.doesNotMatch(units,/continue-on-error|ubuntu-cjk-font-artifact\.py prepare/u);
 assert.match(units,/name: Install pinned unit dependencies\s+run: npm ci --ignore-scripts\s+- name: Unit cases and regressions\s+id: terms\s+env:\s+UNIT_SHARD: \$\{\{ matrix\.shard \}\}\s+run: set -o pipefail; node scripts\/ubuntu-unit-shards\.mjs run "\$UNIT_SHARD" "\$\{RUNNER_TEMP\}\/unit-proof\/receipt\.json" 2>&1 \| tee unit-summary\.log/u);
 assert.match(units,/name: ubuntu-unit-shard-\$\{\{ github\.run_attempt \}\}-\$\{\{ matrix\.shard \}\}\s+path: \$\{\{ runner\.temp \}\}\/unit-proof\/receipt\.json\s+if-no-files-found: error/u);
 assert.match(font,/ubuntu-font-id: \$\{\{ steps\.ubuntu-font-upload\.outputs\.artifact-id \}\}/u);
 assert.match(font,/ubuntu-font-package-sha: \$\{\{ steps\.ubuntu-font\.outputs\.package-sha \}\}/u);
 assert.match(font,/id: ubuntu-font-cache-key\s+run: python3 -B scripts\/ubuntu-cjk-font-artifact\.py cache-key\s+- uses: actions\/cache\/restore@v4\s+id: ubuntu-font-cache-restore\s+with:\s+path: \$\{\{ runner\.temp \}\}\/ubuntu-cjk-package-cache\/font\.deb\s+key: \$\{\{ steps\.ubuntu-font-cache-key\.outputs\.cache-key \}\}/u);
 assert.doesNotMatch(font,/restore-keys:|path:.*ubuntu-cjk-package-cache\/$/mu);
 assert.match(font,/id: ubuntu-font\s+env:\s+FONT_CACHE_KEY: \$\{\{ steps\.ubuntu-font-cache-key\.outputs\.cache-key \}\}\s+run: python3 -B scripts\/ubuntu-cjk-font-artifact\.py prepare "\$\{RUNNER_TEMP\}\/ubuntu-cjk-font" "\$\{RUNNER_TEMP\}\/ubuntu-cjk-package-cache" "\$FONT_CACHE_KEY"\s+- uses: actions\/upload-artifact@v4\s+id: ubuntu-font-upload/u);
 assert.match(font,/id: ubuntu-font-upload[\s\S]*?- uses: actions\/cache\/save@v4\s+id: ubuntu-font-cache-save\s+if: success\(\) && steps\.ubuntu-font-cache-restore\.outputs\.cache-hit != 'true'\s+with:\s+path: \$\{\{ runner\.temp \}\}\/ubuntu-cjk-package-cache\/font\.deb\s+key: \$\{\{ steps\.ubuntu-font-cache-key\.outputs\.cache-key \}\}/u);
 for (const id of ['ubuntu-font-cache-key','ubuntu-font-cache-restore','ubuntu-font-cache-save']) assert.ok(font.includes(`steps.${id}.outcome`));
 assert.match(font,/name: ubuntu-cjk-font\s+path: \$\{\{ runner\.temp \}\}\/ubuntu-cjk-font\/\s+if-no-files-found: error\s+retention-days: 1/u);
 const technical=wf.slice(wf.indexOf('name: Exact public technical reading and Save'),wf.indexOf('\n  offline-regression:'));
 const backup=wf.slice(wf.indexOf('\n  folder-backup:'),wf.indexOf('\n  public-publisher-native:'));
 for(const lane of [technical,backup]){
  assert.match(lane,/needs: \[bundle, ubuntu-font\]/u);
  assert.match(lane,/artifact-ids: \$\{\{ needs\.ubuntu-font\.outputs\.ubuntu-font-id \}\}\s+digest-mismatch: error/u);
  assert.match(lane,/FONT_PACKAGE_SHA: \$\{\{ needs\.ubuntu-font\.outputs\.ubuntu-font-package-sha \}\}/u);
  assert.match(lane,/run: python3 -B scripts\/ubuntu-cjk-font-artifact\.py install "\$\{RUNNER_TEMP\}\/ubuntu-cjk-font" "\$FONT_PACKAGE_SHA"/u);
  assert.doesNotMatch(lane,/continue-on-error|ensure-ubuntu-zh-tw-font\.sh/u);
 }
 assert.match(backup,/id: retained_public_font[\s\S]*id: retained_public_preview/u);
 const aggregate=wf.slice(wf.indexOf('  offline-regression:'),wf.indexOf('\n  pages-deploy:'));
 assert.match(aggregate,/needs: \[.*public-technical-reading, ubuntu-font, ubuntu-units, current-guide-capture\]/u);
 assert.match(aggregate,/FONT_RESULT: \$\{\{ needs\.ubuntu-font\.result \}\}/u);
 assert.match(aggregate,/test "\$FONT_RESULT" = success && test "\$UNIT_RESULT" = success/u);
 assert.match(aggregate,/UNIT_RESULT: \$\{\{ needs\.ubuntu-units\.result \}\}/u);

 assert.match(technical,/uses: actions\/download-artifact@70fc10c6e5e1ce46ad2ea6f2b72d43f7d47b13c3[^\n]*\n        with:\n          artifact-ids: \$\{\{ needs\.ubuntu-font\.outputs\.ubuntu-font-id \}\}\n          digest-mismatch: error/u);
 assert.match(technical,/FONT_PACKAGE_SHA: \$\{\{ needs\.ubuntu-font\.outputs\.ubuntu-font-package-sha \}\}/u);
 assert.match(technical,/run: python3 -B scripts\/ubuntu-cjk-font-artifact\.py install "\$\{RUNNER_TEMP\}\/ubuntu-cjk-font" "\$FONT_PACKAGE_SHA"/u);
 assert.match(units,/artifact-ids: \$\{\{ needs\.ubuntu-font\.outputs\.ubuntu-font-id \}\}\s+digest-mismatch: error/u);
 assert.match(units,/FONT_PACKAGE_SHA: \$\{\{ needs\.ubuntu-font\.outputs\.ubuntu-font-package-sha \}\}/u);
 assert.match(units,/run: python3 -B scripts\/ubuntu-cjk-font-artifact\.py install "\$\{RUNNER_TEMP\}\/ubuntu-cjk-font" "\$FONT_PACKAGE_SHA"/u);
 assert.match(units,/run: python3 -B scripts\/ubuntu-cjk-font-artifact\.py install[^\n]+\n      - name: Install pinned unit dependencies/u);
 assert.doesNotMatch(technical,/ensure-ubuntu-zh-tw-font\.sh|continue-on-error/u);
 assert.equal((wf.match(/ubuntu-cjk-font-artifact\.py prepare/gu)??[]).length,1);
}
test('independent required font job preserves exact unit gates and the immutable same-run artifact',()=>{
 const wf=readFileSync(new URL('../.github/workflows/verify.yml',import.meta.url),'utf8');
 assertFontUnitGate(wf);
 const unitStart=wf.indexOf('\n  ubuntu-unit-shards:'),unitEnd=wf.indexOf('\n  ubuntu-units:');
 const gateStart=unitEnd,gateEnd=wf.indexOf('\n  current-guide-capture:');
 const mutateLane=(start,end,before,after)=>wf.slice(0,start)+wf.slice(start,end).replace(before,after)+wf.slice(end);
 const mutate=(before,after)=>mutateLane(unitStart,unitEnd,before,after);
 const technicalStart=wf.indexOf('name: Exact public technical reading and Save'),technicalEnd=wf.indexOf('\n  offline-regression:');
 const backupStart=wf.indexOf('\n  folder-backup:'),backupEnd=wf.indexOf('\n  public-publisher-native:');
 const removeExactFontDependency=(start,end)=>mutateLane(start,end,'needs: [bundle, ubuntu-font]','needs: [bundle, ubuntu-font, ubuntu-units]');
 for(const changed of [
  wf.replace('needs: release-scope\n    if: ${{ always()','needs: ubuntu-font\n    if: ${{ always()'),
  mutate('needs: ubuntu-font','needs: bundle'),
  mutate('artifact-ids: ${{ needs.ubuntu-font.outputs.ubuntu-font-id }}','artifact-ids: ${{ needs.bundle.outputs.publisher-bundle-id }}'),
  mutate('digest-mismatch: error','digest-mismatch: warn'),
  mutate('FONT_PACKAGE_SHA: ${{ needs.ubuntu-font.outputs.ubuntu-font-package-sha }}','FONT_PACKAGE_SHA: invalid'),
  mutate('run: python3 -B scripts/ubuntu-cjk-font-artifact.py install','run: true # ignored install'),
  mutate('node scripts/ubuntu-unit-shards.mjs run','true # ignored shard'),
  mutate('shard: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]','shard: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]'),
  mutate('fail-fast: false','fail-fast: true'),
  mutate('fail-fast: false','fail-fast: false\n      max-parallel: 4'),
  mutateLane(gateStart,gateEnd,'test "$SHARD_RESULT" = success','true'),
  mutateLane(gateStart,gateEnd,'node scripts/ubuntu-unit-shards.mjs verify','true # skipped proof'),
  mutateLane(gateStart,gateEnd,'digest-mismatch: error','digest-mismatch: warn'),
  removeExactFontDependency(technicalStart,technicalEnd),
  removeExactFontDependency(backupStart,backupEnd),
  mutateLane(backupStart,backupEnd,'digest-mismatch: error','digest-mismatch: warn'),
  mutateLane(backupStart,backupEnd,'FONT_PACKAGE_SHA: ${{ needs.ubuntu-font.outputs.ubuntu-font-package-sha }}','FONT_PACKAGE_SHA: invalid'),
  wf.replace('test "$UNIT_RESULT" = success','true'),
  wf.replace('python3 -B scripts/ubuntu-cjk-font-artifact.py cache-key','true'),
  wf.replace('path: ${{ runner.temp }}/ubuntu-cjk-package-cache/font.deb','path: ${{ runner.temp }}/ubuntu-cjk-font/'),
  wf.replace('id: ubuntu-font-cache-restore\n        with:','id: ubuntu-font-cache-restore\n        with:\n          restore-keys: broad'),
  wf.replace("if: success() && steps.ubuntu-font-cache-restore.outputs.cache-hit != 'true'","if: always()"),

 ]){
  assert.notEqual(changed,wf);assert.throws(()=>assertFontUnitGate(changed));
 }
});
test('actual script functions reject foreign/unverified/missing package and preserve local-only font gate',()=>{
 const p=spawnSync('python3',['-B','-m','unittest','discover','-s','test','-p','test_ubuntu_cjk_font_artifact.py'],{cwd:repo,encoding:'utf8',timeout:15000});
 assert.equal(p.status,0,p.stderr);
});

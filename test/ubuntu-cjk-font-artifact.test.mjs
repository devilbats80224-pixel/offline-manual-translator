import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const repo=fileURLToPath(new URL('../',import.meta.url));
test('same-run official font artifact is mandatory and downloaded by exact immutable bundle output',()=>{
 const wf=readFileSync(new URL('../.github/workflows/verify.yml',import.meta.url),'utf8');
 const bundle=wf.slice(wf.indexOf('  bundle:'),wf.indexOf('\n  browser:'));
 assert.match(bundle,/ubuntu-font-id: \$\{\{ steps\.ubuntu-font-upload\.outputs\.artifact-id \}\}/u);
 assert.match(bundle,/ubuntu-font-package-sha: \$\{\{ steps\.ubuntu-font\.outputs\.package-sha \}\}/u);
 assert.match(bundle,/id: ubuntu-font\s+run: python3 -B scripts\/ubuntu-cjk-font-artifact\.py prepare "\$\{RUNNER_TEMP\}\/ubuntu-cjk-font"\s+- uses: actions\/upload-artifact@v4\s+id: ubuntu-font-upload/u);
 assert.match(bundle,/name: ubuntu-cjk-font\s+path: \$\{\{ runner\.temp \}\}\/ubuntu-cjk-font\/\s+if-no-files-found: error\s+retention-days: 1/u);
 const technical=wf.slice(wf.indexOf('name: Exact public technical reading and Save'),wf.indexOf('\n  offline-regression:'));
 assert.match(technical,/uses: actions\/download-artifact@70fc10c6e5e1ce46ad2ea6f2b72d43f7d47b13c3[^\n]*\n        with:\n          artifact-ids: \$\{\{ needs\.bundle\.outputs\.ubuntu-font-id \}\}\n          digest-mismatch: error/u);
 assert.match(technical,/FONT_PACKAGE_SHA: \$\{\{ needs\.bundle\.outputs\.ubuntu-font-package-sha \}\}/u);
 assert.match(technical,/run: python3 -B scripts\/ubuntu-cjk-font-artifact\.py install "\$\{RUNNER_TEMP\}\/ubuntu-cjk-font" "\$FONT_PACKAGE_SHA"/u);
 assert.doesNotMatch(technical,/ensure-ubuntu-zh-tw-font\.sh|continue-on-error/u);
 assert.equal((wf.match(/ubuntu-cjk-font-artifact\.py prepare/gu)??[]).length,1);
});
test('actual script functions reject foreign/unverified/missing package and preserve local-only font gate',()=>{
 const p=spawnSync('python3',['-B','-m','unittest','discover','-s','test','-p','test_ubuntu_cjk_font_artifact.py'],{cwd:repo,encoding:'utf8',timeout:15000});
 assert.equal(p.status,0,p.stderr);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
const source=path=>process.env.HOSTED_STARTUP_TEST_REF
 ?execFileSync('git',['show',process.env.HOSTED_STARTUP_TEST_REF+':'+path],{encoding:'utf8'})
 :readFileSync(new URL('../'+path,import.meta.url),'utf8');
const workflow=source('.github/workflows/verify.yml');
const shared=source('test/shared-frame-pages-browser.mjs');
const startup=source('test/hosted-app-startup-browser.mjs');
test('required public technical CI runs hosted startup recovery on the same previously staged candidate',()=>{
 const technical=workflow.split(/^  public-technical-reading:\s*$/mu)[1];
 assert.match(technical,/    needs: \[bundle, ubuntu-font\]/u);
 assert.match(technical,/name: offline-html\n          path: dist/u);
 assert.match(technical,/if: matrix\.lane == 'native-fo13-ordinary'\n        timeout-minutes: \d+\n        run: \|\n          set -euo pipefail\n          node test\/shared-frame-pages-browser\.mjs fixed-public-fixtures[^\n]*\|\| \{/u);
 assert.match(technical,/Actual \/ first failed stage:[\s\S]*?tail -60 "\$RUNNER_TEMP\/shared-frame-startup.log"[\s\S]*?exit 1/u);
 assert.match(shared,/import \{exerciseHostedStartup\} from '\.\/hosted-app-startup-browser\.mjs'/u,'the focused browser must actually be invoked rather than only checked in');
 assert.equal((shared.match(/await stagePages\(/gu)??[]).length,1);
 assert.match(shared,/stagePages\(resolve\('dist\/維修手冊_離線翻譯.html'\),out,process.env.GITHUB_SHA/u);
 assert.match(shared,/await exerciseHostedNativeLazy[\s\S]*?await browser.close\(\);browser=null;server.closeAllConnections\(\);await new Promise\(r=>server.close\(r\)\);\s*await exerciseHostedStartup\(\{stage:out,original:join\(root,'fixtures','foamtec-02.pdf'\),port:hostedPort,focusedOnly:true,skipEager:true\}\)/u);
 // The production smoke now registers cleanup before the operation so a
 // teardown error cannot replace the first failing hosted browser stage.
 // Confirm the exact staging directory remains covered by the same wrapper.
 assert.match(shared,/import \{runTestWithCleanup\} from '\.\/test-primary-failure-cleanup\.mjs'/u);
 assert.match(shared,/await runTestWithCleanup\(\{stage:\(\)=>stage,cleanups:\[[\s\S]*?\['shared-frame-temp-cleanup',\(\)=>rm\(tmp,\{recursive:true,force:true\}\)\]\s*\],run:async\(\)=>\{[\s\S]*?await exerciseHostedStartup\(/u);
 assert.doesNotMatch(startup,/await stagePages\(|npm run build/u);
 assert.match(startup,/failNextApp[\s\S]*?writeHead\(503\)[\s\S]*?files.length\),1[\s\S]*?attempts,2/u);
 assert.match(startup,/getPageCount\(\)[\s\S]*?immutable known frame is reused on warm reload/u);
 assert.match(startup,/lastSuccessfulStage:lastStage/u);
});

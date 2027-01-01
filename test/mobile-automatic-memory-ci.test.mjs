import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
const load=path=>readFileSync(new URL(path,import.meta.url),'utf8');
const job=(workflow,name)=>workflow.split(new RegExp('^  '+name+':\\s*$','mu'))[1]?.split(/^  [a-z][a-z0-9-]*:\s*$/mu)[0]??'';
const step=(section,id)=>section.split(/^      - name: /mu).find(s=>s.includes('id: '+id+'\n'))??'';
function automaticGate(workflow){
 const android=job(workflow,'mobile-android-lanes'),native=job(workflow,'public-publisher-native'),
  ios=native.split('      - name: Isolate cold iPhone workspace and browser state\n')[1]??'';
 assert.match(android,/^          - \{platform: Android Chromium, runner: ubuntu-24\.04, engine: chromium, profile: android-chromium, lane: automatic-context\}$/mu);
 assert.equal([...android.matchAll(/profile: android-chromium, lane: /gu)].length,4);assert.doesNotMatch(android,/profile: ios-webkit/);
 assert.match(android,/artifact-ids: \$\{\{ needs\.bundle\.outputs\.publisher-bundle-id \}\}\s+digest-mismatch: error\s+path: dist/);
 assert.match(ios,/artifact-ids: \$\{\{ needs\.bundle\.outputs\.publisher-bundle-id \}\}\s+digest-mismatch: error\s+path: iphone-cold\/dist/);
 assert.match(ios,/test "\$\(shasum -a 256 dist\/SHA256SUMS \| awk '\{print \$1\}'\)" = "\$PUBLISHER_MANIFEST_SHA"/);
 for(const section of [android,ios]){
  const memory=step(section,'mobile_automatic_memory'),required=step(section,'mobile_required');
  assert.ok(section.indexOf('scripts/verify-dist.mjs')>=0&&section.indexOf('scripts/verify-dist.mjs')<section.indexOf('id: mobile_automatic_memory'));
  assert.match(memory,/timeout-minutes: 3/);
  assert.match(memory,/run: set -o pipefail; node test\/automatic-translation-memory-browser\.mjs "\$PROFILE" --slow-vetted-open 2>&1 \| tee memory-mobile\.log/);
  assert.match(required,/AUTOMATIC: \$\{\{ steps\.mobile_automatic_memory\.outcome \}\}/);
  if(section===ios){assert.match(required,/all\) retrieval=success; preview=success ;;/);assert.match(required,/require_outcomes "\$preview" AUTOMATIC CONTEXT PUBLIC_FALLBACK STREAMING SOP CONSENT RECTANGLE/);}else assert.match(required,/run: bash scripts\/verify-android-mobile-lane\.sh/);
 }
 assert.match(step(android,'mobile_automatic_memory'),/if: \$\{\{ !cancelled\(\) && steps\.mobile_integrity\.outcome == 'success' && steps\.mobile_browser\.outcome == 'success' && matrix\.lane == 'automatic-context' \}\}\s+timeout-minutes: 3\s+env:\s+PROFILE: \$\{\{ matrix\.profile \}\}/);
 const memory=step(ios,'mobile_automatic_memory');
 assert.match(memory,/if: \$\{\{ !cancelled\(\) && steps\.mobile_browser\.outcome == 'success' \}\}/);
 assert.match(memory,/PROFILE: ios-webkit\s+shell: bash\s+working-directory: iphone-cold/);
 assert.match(memory,/PLAYWRIGHT_BROWSERS_PATH: \$\{\{ runner\.temp \}\}\/iphone-cold-webkit/);
 assert.match(ios,/id: iphone_record\s+if: \$\{\{ !cancelled\(\) && steps\.mobile_required\.outcome == 'success' \}\}/);
 assert.match(step(ios,'iphone_phase'),/test "\$MOBILE_REQUIRED" = success && test "\$MOBILE_RECEIPT" = success && test "\$MOBILE_UPLOAD" = success/);
 assert.match(job(workflow,'mobile-iphone'),/test "\$IPHONE_RESULT" = success && test "\$RETRIEVAL_RESULT" = success/);
}
test('both required mobile profiles exercise automatic reuse on the same pinned candidate, in a separate timed step',()=>{
 const workflow=load('../.github/workflows/verify.yml'),harness=load('./reused-maintenance-smoke.mjs');
 automaticGate(workflow);
 assert.match(harness,/if\(selected==='desktop'\)\{\s+await import\('\.\/automatic-translation-memory-browser\.mjs'\)/);
 assert.equal(harness.match(/automatic-translation-memory-browser\.mjs/g)?.length,1);
});
test('missing, bypassed or wrong-profile automatic reuse on either actual mobile path is rejected',()=>{
 const workflow=load('../.github/workflows/verify.yml'),command='node test/automatic-translation-memory-browser.mjs "$PROFILE" --slow-vetted-open';
 assert.throws(()=>automaticGate(workflow.replace('profile: android-chromium','profile: ios-webkit')));
 const iosStep=step(job(workflow,'public-publisher-native').split('      - name: Isolate cold iPhone workspace and browser state\n')[1],'mobile_automatic_memory');
 assert.ok(iosStep.includes('PROFILE: ios-webkit'));
 assert.throws(()=>automaticGate(workflow.replace(iosStep,iosStep.replace('PROFILE: ios-webkit','PROFILE: android-chromium'))));
 assert.throws(()=>automaticGate(workflow.replace(command,'true')));
 const at=workflow.lastIndexOf(command);assert.ok(at>workflow.indexOf(command));
 assert.throws(()=>automaticGate(workflow.slice(0,at)+'true'+workflow.slice(at+command.length)));
 const gate='require_outcomes "$preview" AUTOMATIC CONTEXT PUBLIC_FALLBACK STREAMING SOP CONSENT RECTANGLE';
 assert.throws(()=>automaticGate(workflow.replace(gate,gate.replace('AUTOMATIC ',''))));
 assert.throws(()=>automaticGate(workflow.replace('AUTOMATIC: ${{ steps.mobile_automatic_memory.outcome }}','AUTOMATIC: skipped')));
});

import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';

const workflow=readFileSync(new URL('../.github/workflows/verify.yml',import.meta.url),'utf8');
const mobile=workflow.split(/^  mobile:\s*$/mu)[1]?.split(/^  offline-regression:\s*$/mu)[0]??'';
const steps=mobile.split(/^      - name: /mu).slice(1);

const tests={
 mobile_catalog:['retrieval','test/public-catalog-smoke.mjs'],
 mobile_known:['retrieval','test/reused-maintenance-smoke.mjs'],
 mobile_automatic_memory:['preview','test/automatic-translation-memory-browser.mjs'],
 mobile_context:['preview','test/pdf-maintenance-context-suites.mjs'],
 mobile_context_public_fallback:['preview','test/pdf-maintenance-context-suites.mjs'],
 model_streaming_mobile:['preview','test/embedded-model-streaming-browser.mjs'],
 sop_bridge_mobile:['preview','test/sop-pdf-bridge-browser.mjs'],
 mobile_excerpt_status:['preview','test/consented-excerpts-browser.mjs'],
 standalone_native_region:['preview','test/standalone-native-region-browser.mjs'],
};
const expr=(...lanes)=>lanes.map(x=>"matrix.lane == '"+x+"'").join(' || ');

test('iPhone coverage partitions into independent pinned lanes without weakening the existing cap',()=>{
 const rows=[...mobile.matchAll(/- \{platform: ([^,]+), runner: ([^,]+), engine: ([^,]+), profile: ([^,]+), lane: ([^}]+)\}/gu)].map(m=>m.slice(1));
 assert.deepEqual(rows,[
  ['iPhone WebKit','macos-latest','webkit','ios-webkit','preview'],
  ['iPhone WebKit retrieval','macos-latest','webkit','ios-webkit','retrieval'],
  ['Android Chromium','ubuntu-24.04','chromium','android-chromium','all'],
 ],'actual configured pinned platform lanes, original check names and division');
 assert.match(mobile,/needs: bundle[\s\S]*fail-fast: false[\s\S]*timeout-minutes: 12/u);
 assert.match(mobile,/name: offline-html\s+path: dist[\s\S]*node scripts\/verify-dist\.mjs[\s\S]*npx playwright install "\$ENGINE"/u);
 for(const [id,[lane,script]] of Object.entries(tests)){
  const matches=steps.filter(s=>s.includes('\n        id: '+id+'\n'));
  assert.equal(matches.length,1,id+' must remain one independently scheduled check');
  const [step]=matches;
  assert.ok(step.includes('\n        if: '+expr('all',lane)+'\n'),id+' must run on Android and exactly one WebKit lane');
  assert.ok(step.includes(script),id+' must invoke its original test');
  assert.match(step,lane==='retrieval'&&id==='mobile_catalog'?/timeout-minutes: 5/u:/timeout-minutes: 3/u);
 }
 assert.match(steps.find(s=>s.includes('id: mobile_context\n')),/node --test test\/pdf-maintenance-context-partition\.test\.mjs[\s\S]*PDF_CONTEXT_GROUP=core/u);
 assert.match(steps.find(s=>s.includes('id: mobile_context_public_fallback\n')),/PDF_CONTEXT_GROUP=network/u);
 assert.match(steps.find(s=>s.includes('id: mobile_catalog\n')),/TEST_CATALOG_REUSE_ONLY=1/u);
 assert.match(steps.find(s=>s.includes('id: mobile_automatic_memory\n')),/--slow-vetted-open/u);
 const audit=steps.find(s=>s.startsWith('Require every check assigned to this mobile lane'));
 assert.ok(audit?.includes('require_outcomes "$retrieval" CATALOG KNOWN'));
 assert.ok(audit.includes('require_outcomes "$preview" AUTOMATIC CONTEXT PUBLIC_FALLBACK STREAMING SOP CONSENT RECTANGLE'));
 assert.match(workflow,/offline-regression:\s*\n\s+name: Offline regression\s*\n\s+needs: \[bundle, browser, mobile\][\s\S]*test "\$MOBILE_RESULT" = success/u);
 assert.match(workflow,/pages-deploy:\s*\n\s+name: Deploy verified GitHub Pages\s*\n\s+needs: \[bundle, browser, offline-regression\]/u);
});

test('macOS desktop stays native on the same major version and runs every previous desktop assertion',()=>{
 const desktop=workflow.split(/^  browser:\s*$/mu)[1]?.split(/^  mobile:\s*$/mu)[0]??'';
 assert.match(desktop,/\{platform: macOS, runner: macos-26-intel\}/u);
 assert.ok(desktop.includes("if: matrix.platform == 'macOS'"));
 for(const probe of ['RUNNER_OS','RUNNER_ARCH','sw_vers -productVersion',"process.platform!=='darwin'","process.arch!=='x64'"])
  assert.ok(desktop.includes(probe),'native host receipt must verify '+probe);
 assert.match(desktop,/needs: bundle[\s\S]*timeout-minutes: 17/u);
 assert.match(desktop,/name: offline-html\s+path: dist[\s\S]*node scripts\/verify-dist\.mjs[\s\S]*npx playwright install chromium/u);
 for(const file of ['hosted-smoke.mjs','format-smoke.mjs','lite-smoke.mjs','pdf-pair-smoke.mjs','reused-maintenance-smoke.mjs',
  'pdf-bounded-white-prefix-browser.mjs','pdf-verified-scan-step-render-smoke.mjs','pdf-chamber-heading-anchor-render-smoke.mjs',
  'scoped-shared-reuse-render-smoke.mjs','public-catalog-smoke.mjs','durable-vetted-browser.mjs'])
  assert.ok(desktop.includes('node test/'+file),'retains actual desktop test '+file);
});

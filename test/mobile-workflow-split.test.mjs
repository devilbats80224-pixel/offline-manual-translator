import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import {spawnSync} from 'node:child_process';
import {devNull} from 'node:os';

const workflow=readFileSync(new URL('../.github/workflows/verify.yml',import.meta.url),'utf8');
const mobile=workflow.split(/^  mobile:\s*$/mu)[1]?.split(/^  mobile-retrieval:\s*$/mu)[0]??'';
const native=workflow.split(/^  public-publisher-native:\s*$/mu)[1]?.split(/^  public-publisher-shard:\s*$/mu)[0]??'';
const iphone=native.split('      - name: Isolate cold iPhone workspace and browser state\n')[1]??'';
const steps=iphone.split(/^      - name: /mu).slice(1);

const tests={
 mobile_catalog:['retrieval','test/public-catalog-smoke.mjs'],
 mobile_known_base:['retrieval','test/reused-maintenance-smoke.mjs'],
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

test('one native iPhone runner executes both independent browser suites within a bounded WebKit budget',()=>{
 const rows=[...mobile.matchAll(/- \{platform: ([^,]+), runner: ([^,]+), engine: ([^,]+), profile: ([^,]+), lane: ([^}]+)\}/gu)].map(m=>m.slice(1));
 assert.deepEqual(rows,[
  ...['retrieval','automatic-context','network-preview','sop'].map(lane=>['Android Chromium','ubuntu-24.04','chromium','android-chromium',lane]),
 ],'actual configured pinned platform lanes, original check names and division');
 assert.match(mobile,/name: Cold mobile on Android Chromium[\s\S]*needs: \[release-scope, bundle, mobile-android-lanes\][\s\S]*needs: bundle[\s\S]*fail-fast: false[\s\S]*timeout-minutes: 12/u);
 assert.match(native,/runs-on: macos-26[\s\S]*timeout-minutes: 55/u);
 assert.match(iphone,/artifact-ids: \$\{\{ needs\.bundle\.outputs\.publisher-bundle-id \}\}\s+digest-mismatch: error\s+path: iphone-cold\/dist[\s\S]*node scripts\/verify-dist\.mjs[\s\S]*npx playwright install "\$ENGINE"/u);
 for(const [id,[lane,script]] of Object.entries(tests)){
  const matches=steps.filter(s=>s.includes('\n        id: '+id+'\n'));
  assert.equal(matches.length,1,id+' must remain one independently scheduled check');
  const [step]=matches;
  assert.ok(step.includes("!cancelled() && steps.mobile_browser.outcome == 'success'"),id+' must run on Android and native WebKit');
  assert.ok(step.includes(script),id+' must invoke its original test');
  const android=mobile.split(/^      - name: /mu).slice(1).find(s=>s.includes('\n        id: '+id+'\n'));
  assert.ok(android?.includes(script),id+' must retain actual Android test');
  assert.match(step,lane==='retrieval'&&id==='mobile_catalog'?/timeout-minutes: 5/u:/timeout-minutes: 3/u);
 }
 assert.match(steps.find(s=>s.includes('id: mobile_context\n')),/node --test test\/pdf-maintenance-context-partition\.test\.mjs[\s\S]*PDF_CONTEXT_GROUP=core/u);
 assert.match(steps.find(s=>s.includes('id: mobile_context_public_fallback\n')),/PDF_CONTEXT_GROUP=network/u);
 assert.match(steps.find(s=>s.includes('id: mobile_catalog\n')),/TEST_CATALOG_REUSE_ONLY=1/u);
 assert.match(steps.find(s=>s.includes('id: mobile_automatic_memory\n')),/--slow-vetted-open/u);
 const attestation=steps.find(s=>s.includes('id: mobile_webkit_host\n'));
 assert.match(attestation,/if: \$\{\{ !cancelled\(\) && steps\.mobile_browser\.outcome == 'success' \}\}[\s\S]*ARM64[\s\S]*webkit-2248/u);
 assert.ok(attestation.includes('[[ "$version" == 26.* ]]'),'native iPhone job must explicitly attest the pinned macOS major');
 for(const assertion of ['process.platform!=="darwin"','process.arch!=="arm64"','!path.includes("/webkit-2248/")','accessSync(path)'])
  assert.ok(attestation.includes(assertion),'native WebKit launcher must retain '+assertion);
 const audit=steps.find(s=>s.startsWith('Require every check assigned to this mobile lane'));
 assert.ok(audit?.includes('require_outcomes success WEBKIT_HOST'));
 assert.ok(audit?.includes('require_outcomes "$retrieval" CATALOG KNOWN'));
 assert.ok(audit.includes('require_outcomes "$preview" AUTOMATIC CONTEXT PUBLIC_FALLBACK STREAMING SOP CONSENT RECTANGLE'));
 assert.match(workflow,/offline-regression:\s*\n\s+name: Offline regression\s*\n\s+needs: \[release-scope, sop-docs, bundle, browser, mobile, mobile-iphone, mobile-retrieval, folder-backup, public-publisher-native, public-publisher-save, public-synthetic-semantic-pair, public-technical-reading, ubuntu-font, ubuntu-units, current-guide-capture\][\s\S]*test "\$MOBILE_RESULT" = success/u);
 assert.match(workflow,/mobile-retrieval:[\s\S]*name: Cold mobile on iPhone WebKit retrieval[\s\S]*needs: \[release-scope, bundle, public-publisher-native\][\s\S]*cmp -s expected webkit-retrieval-receipt/u);
 assert.match(workflow,/test "\$RETRIEVAL_RESULT" = success/u);
 assert.match(workflow,/pages-deploy:\s*\n\s+name: Deploy verified GitHub Pages\s*\n\s+needs: \[release-scope, bundle, browser, offline-regression\]/u);
});

test('macOS desktop stays native on the same major version and runs every previous desktop assertion',()=>{
 const desktop=workflow.split(/^  browser:\s*$/mu)[1]?.split(/^  mobile:\s*$/mu)[0]??'';
 assert.match(desktop,/\{platform: macOS, runner: macos-26-intel, lane: render\}/u);
 assert.ok(desktop.includes("if: matrix.runner == 'macos-26-intel'"));
 for(const probe of ['RUNNER_OS','RUNNER_ARCH','sw_vers -productVersion',"process.platform!=='darwin'","process.arch!=='x64'"])
  assert.ok(desktop.includes(probe),'native host receipt must verify '+probe);
 assert.match(desktop,/needs: \[bundle, public-publisher-native\][\s\S]*timeout-minutes: 17/u);
 assert.match(desktop,/name: offline-html\s+path: dist[\s\S]*node scripts\/verify-dist\.mjs[\s\S]*npx playwright install chromium/u);
 for(const file of ['hosted-smoke.mjs','format-smoke.mjs','shared-no-model-fixture-browser.mjs','pdf-pair-smoke.mjs','reused-maintenance-smoke.mjs',
  'pdf-bounded-white-prefix-browser.mjs','pdf-verified-scan-step-render-smoke.mjs','pdf-chamber-heading-anchor-render-smoke.mjs',
  'scoped-shared-reuse-render-smoke.mjs','public-catalog-smoke.mjs','durable-vetted-browser.mjs'])
  assert.ok(desktop.includes('node test/'+file),'retains actual desktop test '+file);
});

test('disjoint native Intel desktop lanes gate the same full assertion set within the original budget',()=>{
 const desktop=workflow.split(/^  browser:\s*$/mu)[1]?.split(/^  mobile:\s*$/mu)[0]??'';
 const matrix=[...desktop.matchAll(/- \{platform: ([^,]+), runner: ([^,]+), lane: ([^}]+)\}/gu)].map(m=>m.slice(1));
 assert.deepEqual(matrix,[
  ['Windows','windows-latest','all'],['macOS','macos-26-intel','render'],
  ['macOS render verification','macos-26-intel','render-verify'],
  ['macOS hosted','macos-26-intel','hosted'],['macOS cold formats','macos-26-intel','formats'],
  ['macOS catalog','macos-26-intel','catalog'],
  ['macOS canonical reuse','macos-26-intel','canonical-reuse'],['macOS canonical white prefix','macos-26-intel','canonical-prefix'],
  ['macOS canonical SKU knockout','macos-26-intel','canonical-sku'],['macOS canonical controlled wipe','macos-26-intel','canonical-wipe'],
  ['Linux','ubuntu-24.04','all'],
 ]);
 assert.ok(desktop.includes("if: matrix.runner == 'macos-26-intel'"),'every Intel lane independently attests the native architecture');
 const assigned={hosted:['hosted','hosted-smoke.mjs'],catalog:['catalog','public-catalog-smoke.mjs'],
  'cold-formats':['formats','format-smoke.mjs','shared-no-model-fixture-browser.mjs','rotated-reviewed-packaged-browser.mjs','chamber-component-cache-browser.mjs','pdf-pair-smoke.mjs'],
  'scan-limit-render':['render-verify','pdf-verified-scan-step-render-smoke.mjs','pdf-chamber-heading-anchor-render-smoke.mjs','scoped-shared-reuse-render-smoke.mjs','native-white-procedure-render-browser.mjs','ocr-admission-render-browser.mjs','source-graphic-inventory-browser.mjs'],
  'history-restart':['render-verify','durable-vetted-browser.mjs']};
 const desktopSteps=desktop.split(/^      - name: /mu).slice(1);
 for(const [id,[lane,...scripts]] of Object.entries(assigned)){
  const step=desktopSteps.filter(s=>s.includes('\n        id: '+id+'\n'));
  assert.equal(step.length,1,id+' must run exactly once');
  assert.ok(step[0].includes('\n        if: '+expr('all',lane)+'\n'),id+' required on both other OSes and exactly one Intel lane');
  for(const script of scripts)assert.ok(step[0].includes('node test/'+script),id+' must still run '+script);
 }
 const audit=desktopSteps.find(s=>s.startsWith('Require every check assigned to this desktop lane'));
 assert.ok(audit?.includes('require_outcomes "$hosted" HOSTED'));
 assert.ok(audit.includes('require_outcomes "$formats" FORMATS'));
 assert.ok(audit.includes('require_outcomes "$catalog" CATALOG'));
 assert.ok(audit.includes('require_outcomes "$render_verify" SCAN_LIMIT HISTORY_RESTART'));
 const cases=[['reuse','reused-maintenance-smoke.mjs'],['prefix','pdf-bounded-white-prefix-browser.mjs'],['sku','pdf-sku-white-knockout-browser.mjs'],['wipe','controlled-wipe-packaged-browser.mjs']];
 const combined=desktopSteps.find(s=>s.includes('id: browser\n'));
 assert.ok(combined.includes("if: matrix.lane == 'all'\n"));
 for(const [lane,file] of cases){
  const step=desktopSteps.filter(s=>s.includes('id: canonical-'+lane+'\n'));
  assert.equal(step.length,1);assert.ok(step[0].includes("if: matrix.lane == 'canonical-"+lane+"'\n"));
  assert.ok(step[0].includes('run: set -o pipefail; node test/'+file+' 2>&1 | tee browser-summary.log\n'));
  assert.ok(combined.includes('node test/'+file));
  const env='CANONICAL_'+lane.toUpperCase();
  assert.ok(audit.includes(env+': ${{ steps.canonical-'+lane+'.outcome }}'));
  assert.ok(audit.includes('require_outcomes "$canonical_'+lane+'" '+env));
  assert.ok(audit.includes('canonical-'+lane+') canonical_'+lane+'=success ;;'));
 }
 assert.ok(audit.includes('require_outcomes "$combined" BROWSER'));
 assert.ok(audit.includes('*) echo "Unknown desktop CI lane"'));
 assert.ok(audit.includes('if [[ "$RUNNER_OS" == macOS && "$LANE" == render ]]; then require_outcomes success NATIVE_PDF_WORKER_NORMAL NATIVE_PDF_WORKER_DELAYED; else require_outcomes skipped NATIVE_PDF_WORKER_NORMAL NATIVE_PDF_WORKER_DELAYED; fi'));
 assert.match(desktop,/fail-fast: false/u);
 assert.doesNotMatch(desktop,/continue-on-error|timeout-minutes: (?!17\b|2\b|4\b)\d+/u);
 assert.match(desktop,/needs: \[bundle, public-publisher-native\][\s\S]*timeout-minutes: 17/u);
 assert.match(workflow,/offline-regression:\s*\n\s+name: Offline regression\s*\n\s+needs: \[release-scope, sop-docs, bundle, browser, mobile, mobile-iphone, mobile-retrieval, folder-backup, public-publisher-native, public-publisher-save, public-synthetic-semantic-pair, public-technical-reading, ubuntu-font, ubuntu-units, current-guide-capture\][\s\S]*test "\$BROWSER_RESULT" = success/u);
 const workerNormal=desktopSteps.find(s=>s.includes('id: native_pdf_worker_normal\n')),workerDelayed=desktopSteps.find(s=>s.includes('id: native_pdf_worker_delayed\n'));
 assert.match(workerNormal,/if: matrix.runner == 'macos-26-intel' && matrix.lane == 'render'[\s\S]*timeout-minutes: 2[\s\S]*native-worker-normal-package-browser.mjs/u);
 assert.match(workerDelayed,/if: matrix.runner == 'macos-26-intel' && matrix.lane == 'render' && steps.native_pdf_worker_normal.outcome == 'success'[\s\S]*timeout-minutes: 2[\s\S]*native-worker-delayed-switch-browser.mjs/u);
 assert.ok(desktopSteps.find(s=>s.includes('id: hosted\n')).includes('node test/simple-utility-browser.mjs desktop-chromium'));
});

test('actual desktop lane audit rejects any required missing, skipped, failed or cancelled case',()=>{
 const desktop=workflow.split(/^  browser:\s*$/mu)[1]?.split(/^  mobile:\s*$/mu)[0]??'';
 const audit=desktop.split('      - name: Require every check assigned to this desktop lane\n')[1].split('      - name: Browser failure details\n')[0];
 const script=audit.split('        run: |\n')[1].trimEnd().split('\n').map(line=>line.slice(10)).join('\n');
 const canonical=['CANONICAL_REUSE','CANONICAL_PREFIX','CANONICAL_SKU','CANONICAL_WIPE'];
 const keys=['HOSTED','AUTOMATIC_DEFAULT_DESKTOP','NATIVE_COMMON_PREVIEW_DESKTOP','NATIVE_COMMON_FORMATS_DESKTOP','NATIVE_IMAGE_EPUB_DESKTOP','LOCAL_OBSERVED_DRAFT_PACKAGE','NATIVE_APPROVED_LIFECYCLE','CATALOG','FORMATS','BROWSER','SCAN_LIMIT','HISTORY_RESTART','NATIVE_PDF_WORKER_NORMAL','NATIVE_PDF_WORKER_DELAYED',...canonical];
 const lanes=[
  ['all','Linux',['HOSTED','AUTOMATIC_DEFAULT_DESKTOP','NATIVE_COMMON_PREVIEW_DESKTOP','NATIVE_COMMON_FORMATS_DESKTOP','NATIVE_IMAGE_EPUB_DESKTOP','LOCAL_OBSERVED_DRAFT_PACKAGE','NATIVE_APPROVED_LIFECYCLE','CATALOG','FORMATS','BROWSER','SCAN_LIMIT','HISTORY_RESTART']],
  ['all','Windows',['HOSTED','CATALOG','FORMATS','BROWSER','SCAN_LIMIT','HISTORY_RESTART']],
  ['hosted','macOS',['HOSTED']],
  ['formats','macOS',['FORMATS']],
  ['catalog','macOS',['CATALOG']],
  ['render','macOS',['NATIVE_PDF_WORKER_NORMAL','NATIVE_PDF_WORKER_DELAYED']],
  ['render-verify','macOS',['SCAN_LIMIT','HISTORY_RESTART']],
  ...canonical.map(key=>['canonical-'+key.slice(10).toLowerCase(),'macOS',[key]]),
 ];
 const run=(env)=>spawnSync('bash',['-c',script],{env:{PATH:process.env.PATH,GITHUB_STEP_SUMMARY:'/dev/null',...env},encoding:'utf8'});
 for(const [lane,os,required] of lanes){
  const env={LANE:lane,RUNNER_OS:os,...Object.fromEntries(keys.map(key=>[key,required.includes(key)?'success':'skipped']))};
  assert.equal(run(env).status,0,lane);
  for(const key of required)for(const status of ['failure','cancelled','skipped','']){
   assert.notEqual(run({...env,[key]:status}).status,0,lane+' '+key+' '+status);
  }
  for(const key of keys.filter(key=>!required.includes(key)))for(const bad of ['success','failure','cancelled',''])assert.notEqual(run({...env,[key]:bad}).status,0,lane+' unexpected '+key+' '+bad);
  for(const key of required){const omitted={...env};delete omitted[key];assert.notEqual(run(omitted).status,0,lane+' missing '+key);}
  assert.notEqual(run({...env,LANE:'unknown'}).status,0);
 }
});

function exactDesktopNativePair(workflow){
 const desktop=workflow.split(/^  browser:\s*$/mu)[1]?.split(/^  mobile:\s*$/mu)[0]??'';
 const steps=desktop.split(/^      - name: /mu).slice(1);
 const normal=steps.filter(s=>s.includes('\n        id: native_pdf_worker_normal\n'));
 const delayed=steps.filter(s=>s.includes('\n        id: native_pdf_worker_delayed\n'));
 assert.equal(normal.length,1);assert.equal(delayed.length,1);
 assert.ok(steps.indexOf(delayed[0])===steps.indexOf(normal[0])+1,'normal must finish first');
 assert.equal(normal[0].trim(),`Verify scoped native PDF normal Save and independent reopen on desktop
        id: native_pdf_worker_normal
        if: matrix.runner == 'macos-26-intel' && matrix.lane == 'render'
        timeout-minutes: 2
        run: set -o pipefail; node test/native-worker-normal-package-browser.mjs 2>&1 | tee native-pdf-desktop-normal.log`);
 assert.equal(delayed[0].trim(),`Verify native PDF delayed worker switch guard on desktop
        id: native_pdf_worker_delayed
        if: matrix.runner == 'macos-26-intel' && matrix.lane == 'render' && steps.native_pdf_worker_normal.outcome == 'success'
        timeout-minutes: 2
        run: set -o pipefail; node test/native-worker-delayed-switch-browser.mjs 2>&1 | tee native-pdf-desktop-delayed.log`);
 const audit=steps.find(s=>s.startsWith('Require every check assigned to this desktop lane'));
 const failure=steps.find(s=>s.startsWith('Browser failure details'));
 for(const s of [audit,failure])for(const lane of ['NORMAL','DELAYED'])
  assert.ok(s.includes('NATIVE_PDF_WORKER_'+lane+': ${{ steps.native_pdf_worker_'+lane.toLowerCase()+'.outcome }}'));
 assert.ok(audit.includes('then require_outcomes success NATIVE_PDF_WORKER_NORMAL NATIVE_PDF_WORKER_DELAYED; else require_outcomes skipped NATIVE_PDF_WORKER_NORMAL NATIVE_PDF_WORKER_DELAYED; fi'));
 assert.ok(failure.includes('Native PDF stages: normal=%s, delayed=%s.'));
 assert.ok(failure.includes('if [[ "$NATIVE_PDF_WORKER_NORMAL" == failure || "$NATIVE_PDF_WORKER_NORMAL" == cancelled ]]'));
 assert.ok(failure.includes('elif [[ "$NATIVE_PDF_WORKER_DELAYED" == failure || "$NATIVE_PDF_WORKER_DELAYED" == cancelled ]]'));
 assert.ok(failure.includes('tail -35 native-pdf-desktop-normal.log')&&failure.includes('tail -35 native-pdf-desktop-delayed.log'));
 assert.doesNotMatch(desktop,/continue-on-error/u);
}
test('separate required macOS normal and delayed worker tests preserve each two-minute cap and deny missing or bypassed steps',()=>{
 exactDesktopNativePair(workflow);
 const section=workflow.match(/      - name: Verify scoped native PDF normal Save and independent reopen on desktop\n[\s\S]*?(?=      - name: Verify scan-limit)/u)?.[0];assert.ok(section);
 const priorCombined=`      - name: Verify scoped native PDF normal Save and stale-worker guard on desktop
        id: native_pdf_worker
        if: matrix.runner == 'macos-26-intel' && matrix.lane == 'render'
        timeout-minutes: 2
        run: set -o pipefail; (node test/native-worker-normal-package-browser.mjs && node test/native-worker-delayed-switch-browser.mjs) 2>&1 | tee native-pdf-desktop.log
`;
 const original=workflow.replace(section,priorCombined);assert.notEqual(original,workflow);assert.throws(()=>exactDesktopNativePair(original));
 for(const [a,b] of [
  ["&& steps.native_pdf_worker_normal.outcome == 'success'",""],
  ['node test/native-worker-normal-package-browser.mjs 2>&1 | tee native-pdf-desktop-normal.log','true'],
  ['node test/native-worker-delayed-switch-browser.mjs 2>&1 | tee native-pdf-desktop-delayed.log','true'],
  ['timeout-minutes: 2\n        run: set -o pipefail; node test/native-worker-normal','timeout-minutes: 1\n        run: set -o pipefail; node test/native-worker-normal'],
  ['timeout-minutes: 2\n        run: set -o pipefail; node test/native-worker-delayed','timeout-minutes: 3\n        run: set -o pipefail; node test/native-worker-delayed'],
  ['require_outcomes success NATIVE_PDF_WORKER_NORMAL NATIVE_PDF_WORKER_DELAYED','require_outcomes success NATIVE_PDF_WORKER_NORMAL'],
  ['require_outcomes skipped NATIVE_PDF_WORKER_NORMAL NATIVE_PDF_WORKER_DELAYED','require_outcomes skipped NATIVE_PDF_WORKER_DELAYED'],
  ['steps.native_pdf_worker_delayed.outcome','steps.native_pdf_worker_normal.outcome'],
  ['tail -35 native-pdf-desktop-delayed.log','tail -35 native-pdf-desktop-normal.log']
 ]){const changed=workflow.replace(a,b);assert.notEqual(changed,workflow);assert.throws(()=>exactDesktopNativePair(changed));}
});

test('cold desktop dependency install prefers the integrity-bound npm cache, without weakening install or audit',()=>{
 const desktop=workflow.split(/^  browser:\s*$/mu)[1]?.split(/^  mobile:\s*$/mu)[0]??'';
 assert.match(desktop,/cache: npm\s+[-] name: Install exact locked desktop dependencies\s+id: dependencies\s+run: npm ci --ignore-scripts --prefer-offline --fetch-retries=1 --fetch-timeout=60000/u);
 assert.ok(!/--(?:offline|no-audit|omit|force)\b/u.test(desktop));
 assert.match(desktop,/DEPENDENCIES: \$\{\{ steps\.dependencies\.outcome \}\}/u);
});

import {createHash} from 'node:crypto';
import {createServer} from 'node:http';
import {mkdtemp,mkdir,writeFile,readFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {spawn} from 'node:child_process';

test('actual npm ci retains lock, audit and integrity on cached, missing and wrong registry bytes',async()=>{
 const work=await mkdtemp(join(tmpdir(),'locked-desktop-npm-'));
 const command=workflow.match(/run: (npm ci --ignore-scripts --prefer-offline --fetch-retries=1 --fetch-timeout=60000)/u)?.[1]?.split(' ');
 assert.ok(command);
 const env={...process.env,NPM_CONFIG_USERCONFIG:join(work,'empty-npmrc'),NPM_CONFIG_AUDIT:'true',NPM_CONFIG_FETCH_RETRY_MINTIMEOUT:'5',NPM_CONFIG_FETCH_RETRY_MAXTIMEOUT:'10'};
 await writeFile(env.NPM_CONFIG_USERCONFIG,'');
 const run=async(args,cwd)=>new Promise((resolve,reject)=>{
  const cli=process.env.npm_execpath;
  const p=spawn(cli?process.execPath:'npm',cli?[cli,...args]:args,{cwd,env,stdio:['ignore','pipe','pipe']});
  let out='',err='';p.stdout.on('data',b=>out+=b);p.stderr.on('data',b=>err+=b);
  p.on('error',reject);p.on('close',code=>resolve({code,out,err}));
 });
 let server;
 try{
  const source=join(work,'source'),app=join(work,'app'),cache=join(work,'cache'),missingCache=join(work,'missing-cache'),wrongCache=join(work,'wrong-cache');
  await mkdir(source);await mkdir(app);
  const name='desktop-integrity-fixture';
  await writeFile(join(source,'package.json'),JSON.stringify({name,version:'1.0.0',scripts:{install:'node -e "process.exit(42)"'}}));
  await writeFile(join(source,'index.js'),'module.exports = 42;\n');
  const pack=await run(['pack','--ignore-scripts','--json'],source);assert.equal(pack.code,0,pack.err);
  const bytes=await readFile(join(source,JSON.parse(pack.out)[0].filename));
  const integrity='sha512-'+createHash('sha512').update(bytes).digest('base64');
  let mode='good',tarHits=0,auditHits=0;
  server=createServer((req,res)=>{
   req.resume();
   if(req.method==='POST'&&req.url.includes('/security/')){auditHits++;res.setHeader('content-type','application/json');res.end('{}');return;}
   if(req.method==='GET'&&req.url==='/fixture.tgz'){
    tarHits++;
    if(mode==='unavailable'){res.statusCode=503;res.end('not available');return;}
    const payload=Buffer.from(bytes);if(mode==='wrong')payload[payload.length-1]^=1;
    res.setHeader('content-type','application/octet-stream');res.end(payload);return;
   }
   res.statusCode=404;res.end();
  });
  await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve);});
  const registry='http://127.0.0.1:'+server.address().port;
  const pkg={name:'desktop-lock-fixture',version:'1.0.0',dependencies:{[name]:'1.0.0'}};
  const lock={name:pkg.name,version:pkg.version,lockfileVersion:3,requires:true,packages:{'':pkg,['node_modules/'+name]:{version:'1.0.0',resolved:registry+'/fixture.tgz',integrity}}};
  const lockBytes=JSON.stringify(lock);
  await writeFile(join(app,'package.json'),JSON.stringify(pkg));await writeFile(join(app,'package-lock.json'),lockBytes);
  const install=c=>run([...command.slice(1),'--registry='+registry,'--cache='+c],app);
  const initial=await install(cache);assert.equal(initial.code,0,initial.err);assert.equal(tarHits,1);assert.ok(auditHits>0);
  assert.equal(await readFile(join(app,'node_modules',name,'index.js'),'utf8'),'module.exports = 42;\n');
  assert.equal(await readFile(join(app,'package-lock.json'),'utf8'),lockBytes);
  const previousAudit=auditHits;mode='unavailable';
  const cached=await install(cache);assert.equal(cached.code,0,cached.err);assert.equal(tarHits,1,'cached exact tarball must not require registry GET');assert.ok(auditHits>previousAudit,'audit remains enabled');
  assert.equal(await readFile(join(app,'package-lock.json'),'utf8'),lockBytes);
  const unavailable=await install(missingCache);assert.notEqual(unavailable.code,0);assert.match(unavailable.err,/503|Service Unavailable/i);
  assert.equal(await readFile(join(app,'package-lock.json'),'utf8'),lockBytes);
  const beforeWrong=tarHits;mode='wrong';
  const corrupt=await install(wrongCache);assert.notEqual(corrupt.code,0);assert.match(corrupt.err,/EINTEGRITY|integrity checksum/i);assert.ok(tarHits>beforeWrong);
  assert.equal(await readFile(join(app,'package-lock.json'),'utf8'),lockBytes);
 }finally{
  if(server)await new Promise(resolve=>server.close(resolve));
  await rm(work,{recursive:true,force:true});
 }
});

test('ARM is admitted before any competing Intel desktop job and no required result is waived',()=>{
 const desktop=workflow.split(/^  browser:\s*$/mu)[1]?.split(/^  mobile:\s*$/mu)[0]??'';
 const arm=workflow.split(/^  public-publisher-native:\s*$/mu)[1]?.split(/^  public-publisher-shard:\s*$/mu)[0]??'';
 assert.match(desktop,/^    needs: \[bundle, public-publisher-native\]$/mu);
 assert.ok(desktop.includes("    if: ${{ !cancelled() && needs.bundle.result == 'success' }}"));
 assert.match(arm,/^    needs: bundle$/mu);
 assert.match(arm,/^    runs-on: macos-26$/mu);
 assert.equal([...workflow.matchAll(/runner: macos-26-intel/gu)].length,9,'original five and four independently required canonical Intel lanes');
 assert.equal([...workflow.matchAll(/^    runs-on: macos-26$/gmu)].length,1);
 assert.match(workflow,/offline-regression:[\s\S]*test "\$BROWSER_RESULT" = success[\s\S]*test "\$NATIVE_RESULT" = success/u);
});

test('both mobile known source stages remain mandatory without increasing their deadlines',()=>{
 for(const suite of [mobile,iphone]){const steps=suite.split(/^      - name: /mu);for(const [id,mode] of [['mobile_known_base','base'],['mobile_known','reviewed']]){const s=steps.find(x=>x.includes('id: '+id+'\n'));assert.ok(s?.includes('node test/reused-maintenance-smoke.mjs "$PROFILE" '+mode));assert.match(s,/timeout-minutes: 3/u);}if(suite===iphone)assert.ok(suite.includes("steps.mobile_known_base.outcome == 'success' && steps.mobile_known.outcome || steps.mobile_known_base.outcome"));else{assert.ok(suite.includes('KNOWN_BASE: ${{ steps.mobile_known_base.outcome }}'));assert.ok(suite.includes('KNOWN: ${{ steps.mobile_known.outcome }}'));}}
});

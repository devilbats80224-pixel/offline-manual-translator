import assert from 'node:assert/strict';
import {readFileSync,mkdtempSync,mkdirSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {test} from 'node:test';
import {spawnSync} from 'node:child_process';
const workflow=readFileSync(new URL('../.github/workflows/verify.yml',import.meta.url),'utf8');
const job=(name)=>workflow.split(new RegExp('^  '+name+':\\s*$','mu'))[1]?.split(/^  [a-z][a-z0-9-]*:\s*$/mu)[0]??'';
test('exact single acquired native ARM runner and independently gated cold iPhone',()=>{
 assert.equal([...workflow.matchAll(/^    runs-on: macos-26$/gmu)].length,1);
 assert.doesNotMatch(job('mobile'),/runner: (?:macos-26|macos-latest)[,}]/);
 const native=job('public-publisher-native');
 assert.match(native,/path: iphone-cold/);
 assert.match(native,/id: mobile_webkit_host[\s\S]*?\[\[ "\$version" == 26\.\* \]\][\s\S]*?webkit-2248/);
 assert.match(native,/id: iphone_upload[\s\S]*?name: webkit-retrieval-receipt-/);
 assert.match(job('mobile-iphone'),/name: Cold mobile on iPhone WebKit\n/);
 assert.match(job('mobile-retrieval'),/needs: \[release-scope, bundle, public-publisher-native\]/);
 assert.match(job('offline-regression'),/test "\$IPHONE_RESULT" = success/);
 assert.match(job('offline-regression'),/test "\$NATIVE_RESULT" = success/);
});
test('independent phase guards never promote failed or missing actual evidence',()=>{
 const publisher=job('public-publisher-save');
 const command=publisher.split('\n').find(x=>x.trim().startsWith('test "$PUBLISHER_RESULT"'))?.trim();
 assert.equal(command,'test "$PUBLISHER_RESULT" = success && { test "$NATIVE_RESULT" = success || test "$NATIVE_RESULT" = failure; } && test "$SHARDS_RESULT" = success');
 const check=(env)=>spawnSync('/bin/bash',['-ec',command],{env,timeout:1000}).status;
 const ok={PUBLISHER_RESULT:'success',NATIVE_RESULT:'success',SHARDS_RESULT:'success'};
 assert.equal(check(ok),0);assert.equal(check({...ok,NATIVE_RESULT:'failure'}),0);
 for(const state of ['failure','skipped','cancelled','']) for(const key of ['PUBLISHER_RESULT','SHARDS_RESULT'])assert.equal(check({...ok,[key]:state}),1);
 for(const state of ['skipped','cancelled',''])assert.equal(check({...ok,NATIVE_RESULT:state}),1);
});
test('all cold iPhone original checks have independent execution and failure semantics',()=>{
 const native=job('public-publisher-native');
 const iphone=native.split('      - name: Isolate cold iPhone workspace and browser state\n')[1];
 assert.ok(iphone);
 const sign=iphone.indexOf('id: mobile_webkit_host'),formats=iphone.indexOf('id: mobile_native_common_formats'),images=iphone.indexOf('id: mobile_native_image_epub'),catalog=iphone.indexOf('id: mobile_catalog');
 assert.ok(sign>=0&&sign<formats&&formats<images&&images<catalog,'independent real file-format checks must execute before the longer source retrieval matrix');
 const phase=iphone.split('      - name: Require every check assigned to this mobile lane\n')[1].split('      - name: Record independently passed native WebKit retrieval\n')[0];
 const run=phase.split('        run: |\n')[1].replace(/^          /gmu,'').trim();
 const keys=['MOBILE_INTEGRITY','MOBILE_BROWSER','NATIVE_SOURCE_TRACE','WEBKIT_HOST','CATALOG','KNOWN','AUTOMATIC','AUTOMATIC_DEFAULT','NATIVE_COMMON_FORMATS','NATIVE_IMAGE_EPUB','CONTEXT','PUBLIC_FALLBACK','STREAMING','SOP','CONSENT','RECTANGLE','NATIVE_PDF_WORKER','NATIVE_PDF_WORKER_LEGACY','NATIVE_PDF_WORKER_HOSTED','CONTEXTUAL_PACK'];
 const env={LANE:'all',ENGINE:'webkit',GITHUB_STEP_SUMMARY:'/dev/null',...Object.fromEntries(keys.map(k=>[k,'success']))};
 const check=(e)=>spawnSync('/bin/bash',['-c',run],{env:e,timeout:2000}).status;
 assert.equal(check(env),0);
 for(const k of keys)for(const state of ['failure','skipped','cancelled',''])assert.equal(check({...env,[k]:state}),1,k+' '+state);
 for(const id of ['mobile_catalog','mobile_known','mobile_automatic_memory','mobile_automatic_default','mobile_native_common_formats','mobile_native_image_epub','mobile_context','mobile_context_public_fallback','model_streaming_mobile','sop_bridge_mobile','mobile_excerpt_status','standalone_native_region','mobile_native_pdf_worker','mobile_native_pdf_worker_legacy','mobile_native_pdf_worker_hosted','mobile_contextual_pack']){
  const step=iphone.split(/^      - name: /mu).find(x=>x.includes('id: '+id+'\n'));
  assert.ok(step.includes("!cancelled() && steps.mobile_browser.outcome == 'success'"));
  assert.ok(step.includes('working-directory: iphone-cold'));
  assert.ok(step.includes('PLAYWRIGHT_BROWSERS_PATH: ${{ runner.temp }}/iphone-cold-webkit'));
  assert.ok(step.includes('TMPDIR: ${{ runner.temp }}/iphone-cold-tmp'));
 }
 assert.match(iphone,/id: iphone_record[\s\S]*?steps.mobile_required.outcome == 'success'[\s\S]*?"\$GITHUB_RUN_ID" "\$GITHUB_RUN_ATTEMPT"/);
 assert.match(iphone,/id: iphone_upload[\s\S]*?steps.iphone_record.outcome == 'success'/);
 assert.match(iphone,/id: iphone_phase[\s\S]*?test "\$MOBILE_REQUIRED" = success && test "\$MOBILE_RECEIPT" = success && test "\$MOBILE_UPLOAD" = success/);
 assert.match(job('mobile-retrieval'),/name: webkit-retrieval-receipt-\$\{\{ github.run_id \}\}-\$\{\{ github.run_attempt \}\}/);
 assert.match(job('mobile-retrieval'),/cmp -s expected webkit-retrieval-receipt/);
});
test('iPhone and retrieval pin exact bundle artifact, digest and manifest',()=>{
 const native=job('public-publisher-native');
 const iphone=native.split('      - name: Isolate cold iPhone workspace and browser state\n')[1];
 const retrieval=job('mobile-retrieval');
 for(const section of [iphone,retrieval]){
  assert.match(section,/actions\/download-artifact@70fc10c6e5e1ce46ad2ea6f2b72d43f7d47b13c3[\s\S]*?artifact-ids: \$\{\{ needs\.bundle\.outputs\.publisher-bundle-id \}\}\s+digest-mismatch: error/);
  assert.match(section,/test "\$\((?:sha256sum|shasum -a 256) dist\/SHA256SUMS \| awk '\{print \$1\}'\)" = "\$PUBLISHER_MANIFEST_SHA"/);
  assert.match(section,/"\$GITHUB_RUN_ATTEMPT" "\$PUBLISHER_BUNDLE_ID" "\$PUBLISHER_BUNDLE_DIGEST"/);
 }
 assert.match(retrieval,/PUBLISHER_BUNDLE_ID: \$\{\{ needs\.bundle\.outputs\.publisher-bundle-id \}\}/);
 assert.match(retrieval,/PUBLISHER_BUNDLE_DIGEST: \$\{\{ needs\.bundle\.outputs\.publisher-bundle-digest \}\}/);
 assert.match(retrieval,/PUBLISHER_MANIFEST_SHA: \$\{\{ needs\.bundle\.outputs\.publisher-manifest-sha \}\}/);
});

test('actual retrieval receipt comparison refuses changed identity, digest, manifest, run or attempt',()=>{
 const dir=mkdtempSync(join(tmpdir(),'mobile-proof-synthetic-'));
 try{
  const hash=x=>createHash('sha256').update(x).digest('hex');
  const payload='synthetic package only';
  const manifest=hash(payload)+'  synthetic.html\n';
  mkdirSync(join(dir,'dist'));
  writeFileSync(join(dir,'dist','synthetic.html'),payload);
  writeFileSync(join(dir,'dist','SHA256SUMS'),manifest);
  const env={PATH:process.env.PATH,GITHUB_SHA:'a'.repeat(40),PUBLISHER_MANIFEST_SHA:hash(manifest),
   GITHUB_RUN_ID:'12345',GITHUB_RUN_ATTEMPT:'2',PUBLISHER_BUNDLE_ID:'98765',PUBLISHER_BUNDLE_DIGEST:'b'.repeat(64),
   GITHUB_STEP_SUMMARY:join(dir,'summary.txt')};
  const keys=['GITHUB_SHA','PUBLISHER_MANIFEST_SHA','GITHUB_RUN_ID','GITHUB_RUN_ATTEMPT','PUBLISHER_BUNDLE_ID','PUBLISHER_BUNDLE_DIGEST'];
  const expected=keys.map(k=>env[k]);
  const run=job('mobile-retrieval').split('      - name: Require native WebKit retrieval receipt for this exact commit and bundle\n')[1].split('        run: |\n')[1].replace(/^          /gmu,'').trim();
  const check=(fields,overrides={})=>{
   writeFileSync(join(dir,'webkit-retrieval-receipt'),fields.join('\n')+'\n');
   return spawnSync('/bin/bash',['-c',run],{cwd:dir,env:{...env,...overrides},timeout:2000}).status;
  };
  assert.equal(check(expected),0);
  for(let i=0;i<keys.length;i++){
   const altered=[...expected];altered[i]='wrong';
   assert.equal(check(altered),1,keys[i]+' receipt mismatch');
  }
  assert.equal(check(expected,{PUBLISHER_BUNDLE_DIGEST:'wrong'}),1);
  assert.equal(check(expected,{PUBLISHER_BUNDLE_ID:''}),1);
  assert.equal(check(expected,{PUBLISHER_MANIFEST_SHA:'c'.repeat(64)}),1);
  writeFileSync(join(dir,'dist','synthetic.html'),'mutated');
  assert.equal(check(expected),1,'actual package bytes differ');
 }finally{rmSync(dir,{recursive:true,force:true});}
});

test('standalone, legacy receiver and verified staged mobile native PDF are separately executed and required',()=>{
 const native=job('public-publisher-native'),iphone=native.split('      - name: Isolate cold iPhone workspace and browser state\n')[1];
 const step=id=>iphone.split(/^      - name: /mu).find(x=>x.includes('id: '+id+'\n'));
 const normal=step('mobile_native_pdf_worker'),legacy=step('mobile_native_pdf_worker_legacy'),hosted=step('mobile_native_pdf_worker_hosted');
 assert.ok(normal&&legacy&&hosted,'all three actual tests must execute even when another fails');
 for(const s of [normal,legacy,hosted]){
  assert.ok(s.includes("!cancelled() && steps.mobile_browser.outcome == 'success'"));
  assert.doesNotMatch(s,/timeout-minutes:/);
 }
 assert.match(normal,/node test\/native-worker-normal-package-browser.mjs ios-webkit/);
 assert.doesNotMatch(normal,/sop-page-focus-browser/);
 assert.match(legacy,/node test\/sop-page-focus-browser.mjs ios-webkit --native-worker --native-legacy-negative/);
 assert.doesNotMatch(legacy,/stage-pages/);
 assert.match(hosted,/PAPERFLOW_STAGE_TEST_PORT=18761 node scripts\/stage-pages.mjs native-pdf-verified-pages &&/);
 assert.match(hosted,/PAPERFLOW_TEST_HTML=native-pdf-verified-pages\/sop-full.html node test\/sop-page-focus-browser.mjs ios-webkit --native-worker/);
 assert.doesNotMatch(hosted,/native-legacy-negative/);
 const fail=iphone.split('      - name: Mobile failure details\n')[1];
 for(const [key,id,log] of [['NATIVE_PDF_WORKER','mobile_native_pdf_worker','native-pdf-mobile.log'],['NATIVE_PDF_WORKER_LEGACY','mobile_native_pdf_worker_legacy','native-pdf-legacy-mobile.log'],['NATIVE_PDF_WORKER_HOSTED','mobile_native_pdf_worker_hosted','native-pdf-hosted-mobile.log']]){
  assert.ok(fail.includes(key+': ${{ steps.'+id+'.outcome }}'));
  assert.ok(fail.includes(log));
 }
});

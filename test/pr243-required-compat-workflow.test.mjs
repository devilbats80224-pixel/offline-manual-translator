import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const workflow=await readFile(new URL('../.github/workflows/verify.yml',import.meta.url),'utf8');
test('current package actual automatic correction, backup and TXT run on the existing desktop, Android and genuine iPhone jobs',()=>{
 const jobs=Object.fromEntries([...workflow.split(/^jobs:\s*$/mu)[1].matchAll(/^  ([a-z][a-z0-9-]+):\n([\s\S]*?)(?=^  [a-z][a-z0-9-]+:\n|(?![\s\S]))/gmu)].map(m=>[m[1],m[2]]));
 for(const name of ['browser','mobile-android-lanes','public-publisher-native']){
  const body=jobs[name];assert.ok(body,name);
  for(const file of ['automatic-excerpt-browser','automatic-ordinary-lookup-browser','automatic-portable-browser','plain-text-packaged-browser'])assert.ok(body.includes('node test/'+file+'.mjs'),name+' '+file);
 }
 assert.match(jobs['public-publisher-native'],/require_outcomes "\$preview" AUTOMATIC_DEFAULT/u);
 const android=jobs['mobile-android-lanes'],automatic=android.split('id: mobile_automatic_default\n')[1]?.split('      - name: ')[0]??'';
 assert.match(automatic,/matrix\.lane == 'automatic-context'/u);
 assert.match(android,/AUTOMATIC_DEFAULT: \$\{\{ steps\.mobile_automatic_default\.outcome \}\}/u);
 assert.match(android,/run: bash scripts\/verify-android-mobile-lane\.sh/u);
 assert.match(jobs.mobile,/name: Cold mobile on Android Chromium\s+needs: \[release-scope, bundle, mobile-android-lanes\][\s\S]*test "\$LANES_RESULT" = success && test "\$BUNDLE_RESULT" = success[\s\S]*verify-android-mobile-receipts\.sh/u);
 assert.match(jobs.browser,/require_outcomes success AUTOMATIC_DEFAULT_DESKTOP/u);
 assert.match(jobs['public-technical-reading'],/if: matrix.lane == 'native-fo13-ordinary'[\s\S]*?node test\/retained-draft-scoped-edit-actual\.mjs/u);
 assert.match(jobs['offline-regression'],/current-guide-capture[\s\S]*?test "\$GUIDE_RESULT" = success/u);
 assert.match(jobs['public-publisher-native'],/runs-on: macos-26/u);
});

test('new native format cases have independent required steps on the same pinned package and platform, not old automatic-default timeout',()=>{
 const jobs=Object.fromEntries([...workflow.split(/^jobs:\s*$/mu)[1].matchAll(/^  ([a-z][a-z0-9-]+):\n([\s\S]*?)(?=^  [a-z][a-z0-9-]+:\n|(?![\s\S]))/gmu)].map(m=>[m[1],m[2]]));
 for(const [name,profile] of [['browser','desktop'],['mobile-android-lanes','"$PROFILE"'],['public-publisher-native','"$PROFILE"']]){
  const job=jobs[name],steps=job.split(/^      - name: /mu),automatic=steps.find(s=>s.includes(name==='browser'?'id: automatic-default-desktop\n':'id: mobile_automatic_default\n'));
  assert.ok(automatic);assert.doesNotMatch(automatic,/timeout-minutes:/u);assert.doesNotMatch(automatic,/local-common-(?:document|formats)|image-epub-packaged/u);
  for(const [script,id,key,log] of [
   ['local-common-formats-packaged-browser',name==='browser'?'native-common-formats-desktop':'mobile_native_common_formats',name==='browser'?'NATIVE_COMMON_FORMATS_DESKTOP':'NATIVE_COMMON_FORMATS',name==='browser'?'native-common-formats-desktop.log':'native-common-formats-mobile.log'],
   ['image-epub-packaged-browser',name==='browser'?'native-image-epub-desktop':'mobile_native_image_epub',name==='browser'?'NATIVE_IMAGE_EPUB_DESKTOP':'NATIVE_IMAGE_EPUB',name==='browser'?'native-image-epub-desktop.log':'native-image-epub-mobile.log']]){
    const step=steps.find(s=>s.includes('id: '+id+'\n'));assert.ok(step);assert.ok(step.includes('node test/'+script+'.mjs '+profile));assert.equal(job.split('node test/'+script+'.mjs').length,2);
    assert.doesNotMatch(step,/timeout-minutes|continue-on-error/u);assert.match(step,/!cancelled\(\)/u);
    assert.ok(job.includes(key+': ${{ steps.'+id+'.outcome }}'));assert.ok(job.includes(log));
    if(name==='public-publisher-native'){assert.match(step,/PROFILE: ios-webkit/u);assert.match(step,/working-directory: iphone-cold/u);assert.match(step,/PLAYWRIGHT_BROWSERS_PATH: .*iphone-cold-webkit/u);}
    else if(name==='mobile-android-lanes')assert.match(step,/matrix\.lane == 'automatic-context'/u);
    else assert.match(step,/matrix\.runner == 'ubuntu-24\.04'/u);
  }
  assert.doesNotMatch(job,/timeout-minutes:/u);if(name==='browser')assert.match(job,/name: offline-html\s+path: dist[\s\S]*?node scripts\/verify-dist\.mjs/u);else assert.match(job,/needs\.bundle\.outputs\.publisher-bundle-id/u);
 }
 const desktop=jobs.browser;assert.equal(desktop.split('node test/local-common-document-preview-browser.mjs').length,2);assert.match(desktop,/NATIVE_COMMON_PREVIEW_DESKTOP: \$\{\{ steps\.native-common-preview-desktop\.outcome \}\}/u);
});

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

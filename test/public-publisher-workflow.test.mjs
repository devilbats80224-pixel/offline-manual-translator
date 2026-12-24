import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,mkdtempSync,mkdirSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const original=readFileSync(new URL('../.github/workflows/verify.yml',import.meta.url),'utf8');
const requiredOfflineResults={BUNDLE_RESULT:'bundle',BROWSER_RESULT:'browser',MOBILE_RESULT:'mobile',RETRIEVAL_RESULT:'mobile-retrieval',BACKUP_RESULT:'folder-backup',PUBLIC_SAVE_RESULT:'public-publisher-save',SYNTHETIC_PAIR_RESULT:'public-synthetic-semantic-pair',PUBLIC_TECHNICAL_RESULT:'public-technical-reading'};
function gate(workflow){
 const [,job]=workflow.split(/^  offline-regression:\s*$/mu);
 assert.ok(job);
 const section=job.split(/^  pages-deploy:\s*$/mu)[0];
 assert.match(section,/^    needs: \[bundle, browser, mobile, mobile-retrieval, folder-backup, public-publisher-save, public-synthetic-semantic-pair, public-technical-reading\]$/mu);
 for(const [name,job] of Object.entries(requiredOfflineResults))assert.ok(section.split('\n').includes('          '+name+': ${{ needs.'+job+'.result }}'),name+' must consume the actual required job result');
 const command=section.split('\n').find(l=>l.includes('test "$BUNDLE_RESULT"'))?.trim();
 // Run only this exact static, side-effect-free test-command grammar.
 assert.equal(command,Object.keys(requiredOfflineResults)
  .map(name=>'test "$'+name+'" = success').join(' && '));
 return command;
}
function publisherGate(workflow){
 const shards=workflow.split(/^  public-publisher-shard:\s*$/mu)[1]?.split(/^  public-publisher-save:\s*$/mu)[0];
 const gate=workflow.split(/^  public-publisher-save:\s*$/mu)[1]?.split(/^  [a-z][a-z0-9-]*:\s*$/mu)[0];
 assert.match(shards,/^    needs: bundle$/mu);
 assert.match(shards,/^      fail-fast: false$/mu);
 const assignments=[...shards.matchAll(/^          - \{shard: (core|lam9400|vat), runner: ([a-z0-9.-]+)\}$/gmu)].map(match=>match.slice(1));
 assert.deepEqual(assignments,[['core','macos-26'],['lam9400','macos-26'],['vat','macos-26']]);
 assert.match(shards,/^    runs-on: \$\{\{ matrix\.runner \}\}$/mu);
 assert.match(shards,/^    timeout-minutes: 28$/mu);
 assert.match(shards,/^      - name: Prepare pinned Chromium and independent Poppler renderer on hosted macOS$/mu);
 const macSetup=shards.split('      - name: Prepare pinned Chromium and independent Poppler renderer on hosted macOS\n')[1]?.split('      - name: Verify this required shard using ordinary Save')[0];
 assert.match(macSetup,/timeout-minutes: 8[\s\S]*?HOMEBREW_NO_AUTO_UPDATE: '1'[\s\S]*?HOMEBREW_NO_INSTALL_UPGRADE: '1'[\s\S]*?HOMEBREW_NO_INSTALLED_DEPENDENTS_CHECK: '1'/u);
 assert.match(macSetup,/test "\$\(uname -m\)" = arm64[\s\S]*?test "\$\(brew --prefix\)" = \/opt\/homebrew[\s\S]*?npx playwright install chromium/u);
 assert.match(macSetup,/brew,\['deps','--union',\.\.\.roots\][\s\S]*?bottle\?\.stable\?\.files[\s\S]*?candidates\?\.arm64_tahoe\?'arm64_tahoe':'all'[\s\S]*?bottle\.url\.endsWith\('\/blobs\/sha256:'\+bottle\.sha256\)[\s\S]*?missing verified native Tahoe or universal bottle[\s\S]*?return \[name,tag,bottle\.sha256,bottle\.url\][\s\S]*?for\(const tag of \['arm64_tahoe','all'\]\)[\s\S]*?selected\.filter\(entry=>entry\[1\]===tag\)[\s\S]*?brew,\['fetch','--bottle-tag='\+tag,\.\.\.group\][\s\S]*?metadata changed during fetch/u);
 assert.match(macSetup,/spawn\(brew,\['install',\.\.\.roots\][\s\S]*?process\.hrtime\.bigint\(\)\+360_000_000_000n[\s\S]*?process\.kill\(-child\.pid,'SIGKILL'\)[\s\S]*?setTimeout\(\(\)=>stop\('Homebrew install exceeded six minutes'\),360_000\)/u);
 assert.match(macSetup,/process\.once\('SIGINT',interrupted\)[\s\S]*?process\.once\('SIGTERM',interrupted\)[\s\S]*?\(pending\+chunk\)\.split[\s\S]*?inspect\(pending\);[\s\S]*?stream\.on\('end',\(\)=>inspect\(pending\)\)[\s\S]*?child\.once\('close',value=>\{closed=true;ok\(value\);\}\)[\s\S]*?clearTimeout\(timer\)[\s\S]*?metadata changed during install/u);
 assert.doesNotMatch(macSetup,/--build-from-source|--force-bottle|--ignore-dependencies/u);
 assert.match(macSetup,/test -n "\$\(fc-list ':lang=zh-tw' family\)"[\s\S]*?test "\$\(command -v pdftoppm\)" = '\/opt\/homebrew\/bin\/pdftoppm'[\s\S]*?pdftoppm -v/u);
 assert.match(shards,/name: offline-html\s+path: dist\s+[-] name: Verify the same candidate bundle\s+run: node scripts\/verify-dist\.mjs/u);
 assert.match(shards,/TMPDIR="\$scratch" node test\/public-publisher-save-browser\.mjs "\$PUBLIC_PUBLISHER_SHARD"/u);
 assert.match(shards,/if \[\[ "\$PUBLIC_PUBLISHER_SHARD" == core \]\]; then\s+TMPDIR="\$scratch" node test\/public-display-native-save-browser\.mjs/u);
 assert.doesNotMatch(shards,/continue-on-error/u);
 assert.match(shards,/tee public-publisher-summary\.log[\s\S]*?printf '%s\\n' "\$GITHUB_SHA" > "\$RUNNER_TEMP\/publisher-receipt\/\$PUBLIC_PUBLISHER_SHARD"[\s\S]*?path: \$\{\{ runner\.temp \}\}\/publisher-receipt\/\$\{\{ matrix\.shard \}\}/u);
 assert.match(gate,/^    name: Authenticated public-source normal Save and independent reopen$/mu);
 assert.match(gate,/^    needs: public-publisher-shard$/mu);
 assert.match(gate,/^    if: always\(\)$/mu);
 assert.match(gate,/^          SHARDS_RESULT: \$\{\{ needs\.public-publisher-shard\.result \}\}$/mu);
 assert.match(gate,/pattern: publisher-proof-\*\s+path: publisher-proof\s+merge-multiple: true/u);
 const command=gate.split('\n').slice(gate.split('\n').findIndex(x=>x.trim()==='test "$SHARDS_RESULT" = success')).join('\n');
 assert.match(command,/for shard in core lam9400 vat; do[\s\S]*?grep -Fxq "\$GITHUB_SHA" "publisher-proof\/\$shard"[\s\S]+?exit 1/u);
 return command;
}
test('public publisher shards stay bound to the exact candidate and the original required gate',()=>{
 const command=publisherGate(original);
 gate(original);
 const dir=mkdtempSync(join(tmpdir(),'publisher-shards-'));
 try{
  const sha='d'.repeat(40);
  const env={SHARDS_RESULT:'success',GITHUB_SHA:sha,GITHUB_STEP_SUMMARY:join(dir,'summary')};
  const check=(overrides={})=>spawnSync('/bin/bash',['-ec',command],{cwd:dir,env:{...env,...overrides},timeout:1000}).status;
  const proof=join(dir,'publisher-proof');mkdirSync(proof);
  for(const shard of ['core','lam9400'])writeFileSync(join(proof,shard),sha+'\n');
  assert.equal(check(),1,'a missing VAT shard is never implied by successful aggregate');
  writeFileSync(join(proof,'vat'),'wrong\n');
  assert.equal(check(),1,'wrong-commit receipt must fail');
  writeFileSync(join(proof,'vat'),sha+'\n');
  assert.equal(check(),0);
  for(const state of ['failure','skipped','cancelled',''])assert.equal(check({SHARDS_RESULT:state}),1);
 }finally{rmSync(dir,{recursive:true,force:true});}
 for(const reduced of [
  original.replace('          - {shard: vat, runner: macos-26}\n',''),
  original.replace('{shard: vat, runner: macos-26}','{shard: vat, runner: ubuntu-24.04}'),
  original.replace('{shard: core, runner: macos-26}','{shard: core, runner: ubuntu-24.04}'),
  original.replace('{shard: lam9400, runner: macos-26}','{shard: lam9400, runner: ubuntu-24.04}'),
  original.replace('node test/public-display-native-save-browser.mjs','true'),
  original.replace('process.kill(-child.pid,\'SIGKILL\')','console.error(\'ignored\')'),
  original.replace("setTimeout(()=>stop('Homebrew install exceeded six minutes'),360_000)","null"),
  original.replace("child.once('close',value=>{closed=true;ok(value);})","ok(0)"),
  original.replace('needs: public-publisher-shard','needs: bundle'),
  original.replace('SHARDS_RESULT: \${{ needs.public-publisher-shard.result }}','SHARDS_RESULT: success'),
 ])assert.throws(()=>publisherGate(reduced));
});

test('release gate rejects missing dependency, omitted result, and unsucceeded lane',()=>{
 for(const [name,job] of Object.entries(requiredOfflineResults)){
  const missing=original.replace(/^(    needs: \[bundle, browser, mobile, mobile-retrieval, folder-backup, public-publisher-save, public-synthetic-semantic-pair, public-technical-reading\])$/mu,match=>match.replace(new RegExp('(?:, )?'+job+'(?=,|\\])'),'').replace('[, ','['));
  assert.notEqual(missing,original,'mutate '+job+' dependency');
  assert.throws(()=>gate(missing));
  assert.throws(()=>gate(original.replace('test "$'+name+'" = success', 'true')));
  assert.throws(()=>gate(original.replace(name+': ${{ needs.'+job+'.result }}',name+': success')));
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
 assert.match(lane,/^    needs: bundle$/mu);
 assert.match(lane,/^      fail-fast: false$/mu);
 assert.match(lane,/^        lane: \[ordinary, sop, raster-yale-ordinary, raster-yale-sop, raster-utah-ordinary, raster-utah-sop, raster-arizona-ordinary, raster-arizona-sop, raster-uic-ordinary, raster-uic-sop, raster-foam25-ordinary, raster-foam25-sop, raster-pecvd-ordinary, raster-pecvd-sop, raster-foam22-ordinary, raster-foam22-sop, raster-foam33-ordinary, raster-foam33-sop, raster-oxs-ordinary, raster-oxs-sop, raster-teos-ordinary, raster-teos-sop, reconstructed-foam10-ordinary, reconstructed-foam10-sop\]$/mu);
 assert.match(lane,/^          repository: devilbats80224-pixel\/offline-manual-translator-public-fixtures$/mu);
 assert.match(lane,/^          ref: 6716439664290cd205ae47d219b0c349fd14972f$/mu);
 assert.match(lane,/name: offline-html\s+path: dist[\s\S]*?node scripts\/verify-dist\.mjs/u);
 assert.match(lane,/test "\$\(git -C fixed-public-fixtures rev-parse HEAD\)" = 6716439664290cd205ae47d219b0c349fd14972f[\s\S]*?test "\$\(sha256sum fixed-public-fixtures\/manifest\.json \| cut -d' ' -f1\)" = 18712042fed9d8f5d6cf903f365b2892f6be934f14910747b55de0e0e0e498a5/u);
 assert.match(lane,/if: matrix\.lane == 'ordinary'\s+run: node test\/public-technical-phrase-fixtures\.mjs fixed-public-fixtures/u);
 assert.match(lane,/^      - name: Actual ordinary or authenticated SOP body, Save and reopen\n        env:\n          LANE: \$\{\{ matrix\.lane \}\}\n        run: node test\/public-technical-phrase-browser\.mjs fixed-public-fixtures "\$LANE"$/mu);
 assert.match(lane,/^      - name: Actual authenticated full SOP includes local image reading before Save\n        if: matrix\.lane == 'sop'\n        run: node test\/sop-full-image-scheduling-browser\.mjs$/mu);
 assert.doesNotMatch(lane,/continue-on-error/u);
 gate(workflow);
}
test('public technical readings require exact candidate ordinary and authenticated SOP gates, without dropping publisher lanes',()=>{
 technicalReadingGate(original);
 for(const mutation of [
  original.replace('lane: [ordinary, sop, raster-yale-ordinary, raster-yale-sop, raster-utah-ordinary, raster-utah-sop, raster-arizona-ordinary, raster-arizona-sop, raster-uic-ordinary, raster-uic-sop, raster-foam25-ordinary, raster-foam25-sop, raster-pecvd-ordinary, raster-pecvd-sop, raster-foam22-ordinary, raster-foam22-sop, raster-foam33-ordinary, raster-foam33-sop, raster-oxs-ordinary, raster-oxs-sop, raster-teos-ordinary, raster-teos-sop, reconstructed-foam10-ordinary, reconstructed-foam10-sop]','lane: [ordinary]'),
  original.replace('lane: [ordinary, sop, raster-yale-ordinary, raster-yale-sop, raster-utah-ordinary, raster-utah-sop, raster-arizona-ordinary, raster-arizona-sop, raster-uic-ordinary, raster-uic-sop, raster-foam25-ordinary, raster-foam25-sop, raster-pecvd-ordinary, raster-pecvd-sop, raster-foam22-ordinary, raster-foam22-sop, raster-foam33-ordinary, raster-foam33-sop, raster-oxs-ordinary, raster-oxs-sop, raster-teos-ordinary, raster-teos-sop, reconstructed-foam10-ordinary, reconstructed-foam10-sop]','lane: [sop]'),
  ...['raster-yale-ordinary','raster-yale-sop','raster-utah-ordinary','raster-utah-sop','raster-arizona-ordinary','raster-arizona-sop','raster-uic-ordinary','raster-uic-sop','raster-foam25-ordinary','raster-foam25-sop','raster-pecvd-ordinary','raster-pecvd-sop','raster-foam22-ordinary','raster-foam22-sop','raster-foam33-ordinary','raster-foam33-sop','raster-oxs-ordinary','raster-oxs-sop','raster-teos-ordinary','raster-teos-sop','reconstructed-foam10-ordinary','reconstructed-foam10-sop'].map(lane=>original.replace(', '+lane,'')),
  original.replace('run: node test/public-technical-phrase-fixtures.mjs fixed-public-fixtures','run: true'),
  original.replace('run: node test/public-technical-phrase-browser.mjs fixed-public-fixtures "$LANE"','run: true'),
  original.replace('run: node test/sop-full-image-scheduling-browser.mjs','run: true'),
  original.replace('ref: 6716439664290cd205ae47d219b0c349fd14972f','ref: main'),
  original.replace('name: Actual ordinary or authenticated SOP body, Save and reopen','name: Actual ordinary or authenticated SOP body, Save and reopen\n        continue-on-error: true'),
  original.replace('name: Actual ordinary or authenticated SOP body, Save and reopen','name: Actual ordinary or authenticated SOP body, Save and reopen\n        if: false'),
 ])assert.throws(()=>technicalReadingGate(mutation));
});

test('ordinary Save cannot be suppressed by a closed or unresolved preview',()=>{
 const probe=readFileSync(new URL('./public-publisher-save-browser.mjs',import.meta.url),'utf8');
 const shell=readFileSync(new URL('../src/shell.html',import.meta.url),'utf8');
 assert.match(shell,/<details id="preview-more"[^>]*>[\s\S]*?id="pdf-compare-close"[\s\S]*?<\/details>/u);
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

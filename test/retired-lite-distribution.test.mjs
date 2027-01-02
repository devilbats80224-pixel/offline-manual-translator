import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,mkdir,mkdtemp,writeFile,rm} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {resolve,join} from 'node:path';
import {readLitePin,validateLitePin,liteReceipt,verifyLiteReceipt,liteName,liteManifestName} from '../scripts/retained-lite-lane.mjs';
const run=(file,args=[],cwd=process.cwd(),env={})=>spawnSync(process.execPath,[resolve(file),...args],{cwd,encoding:'utf8',env:{...process.env,CI:'false',...env}});
const fixtureName='ci-no-model-test-fixture.html',fullName='維修手冊_離線翻譯.html',protocol='sop-contextual-session-v1.mjs';

test('public Lite remains its own build and CI fixture cannot be used outside CI or combined with it',async()=>{
 const mixed=run('build.mjs',['--lite','--ci-test-fixture']);assert.notEqual(mixed.status,0);assert.match(mixed.stderr,/public Lite lane cannot be combined/u);
 const fixture=run('build.mjs',['--ci-test-fixture']);assert.notEqual(fixture.status,0);assert.match(fixture.stderr,/fixture is CI-only/u);
 const build=await readFile('build.mjs','utf8');assert.match(build,/await buildRetainedLiteLane\(\);process.exit\(0\)/u);
 const same=run('scripts/retained-lite-lane.mjs',['build'],process.cwd(),{LITE_SOURCE_DIR:process.cwd()});assert.notEqual(same.status,0);assert.match(same.stderr,/Lite must not build from the current core checkout/u);
});

test('public Lite exact source pin, size and independently tested bytes cannot be substituted',async()=>{
 const pin=await readLitePin(),bytes=Buffer.from('existing public Lite HTML'),receipt=liteReceipt(pin,bytes);assert.equal(verifyLiteReceipt(pin,receipt,bytes),true);
 for(const changed of [{...pin,commit:'0'.repeat(39)},{...pin,tree:'x'.repeat(40)},{...pin,packageLockSHA256:'0'.repeat(63)},{...pin,extra:true}])assert.throws(()=>validateLitePin(changed));
 for(const changed of [{...receipt,commit:'f'.repeat(40)},{...receipt,tree:'a'.repeat(40)},{...receipt,packageLockSHA256:'3'.repeat(64)},{...receipt,htmlSHA256:'0'.repeat(64)},{...receipt,bytes:receipt.bytes+1}])assert.throws(()=>verifyLiteReceipt(pin,changed,bytes));
 assert.throws(()=>verifyLiteReceipt(pin,receipt,Buffer.from('other bytes')));assert.equal(liteReceipt(pin,Buffer.alloc(5_000_001)).bytes,5_000_001);
 assert.throws(()=>liteReceipt(pin,Buffer.alloc(0)));
});

test('CI fixture size is independent; public Lite, full and SOP bytes are fully distinguished and mandatory',async()=>{
 const dir=await mkdtemp(join(process.cwd(),'.ci-fixture-manifest-'));
 try{
  const dist=join(dir,'dist');await mkdir(dist);const pin=await readLitePin(),lite=Buffer.from('small real-public-lane placeholder');
  const inputs=new Map([[fullName,Buffer.from('full')],[fixtureName,Buffer.alloc(5_000_001,1)],[protocol,Buffer.from('protocol')],[liteName,lite],[liteManifestName,Buffer.from(JSON.stringify(liteReceipt(pin,lite))+'\n')]]);
  for(const [name,data] of inputs)await writeFile(join(dist,name),data);
  const entries=names=>names.map(name=>createHash('sha256').update(inputs.get(name)).digest('hex')+'  '+name).join('\n')+'\n';
  const manifest=join(dist,'SHA256SUMS'),verify=(...args)=>run('scripts/verify-dist.mjs',args,dir),all=[...inputs.keys()],release=all.filter(n=>n!==fixtureName);
  await writeFile(manifest,entries(all));assert.equal(verify().status,0);assert.notEqual(verify('--full-only').status,0);assert.notEqual(verify('--release').status,0);
  await writeFile(manifest,entries(release));assert.notEqual(verify().status,0);assert.notEqual(verify('--release').status,0); // stale, unlisted fixture
  await rm(join(dist,fixtureName));assert.equal(verify('--release').status,0);
  await writeFile(join(dist,'unexpected.txt'),'unlisted');assert.notEqual(verify('--release').status,0);await rm(join(dist,'unexpected.txt'));
  assert.notEqual(verify('--unknown').status,0);assert.notEqual(verify('--full-only','--full-only').status,0);
  await writeFile(join(dist,protocol),'different protocol');assert.notEqual(verify('--release').status,0);await writeFile(join(dist,protocol),inputs.get(protocol));
  // A changed Lite cannot be authorized by a manifest rehash alone. But
  // an exact independently pinned receipt is not rejected only by size.
  const larger=Buffer.alloc(5_000_001,1);await writeFile(join(dist,liteName),larger);inputs.set(liteName,larger);
  await writeFile(manifest,entries(release));assert.notEqual(verify('--release').status,0);
  const largerReceipt=Buffer.from(JSON.stringify(liteReceipt(pin,larger))+'\n');inputs.set(liteManifestName,largerReceipt);await writeFile(join(dist,liteManifestName),largerReceipt);
  await writeFile(manifest,entries(release));assert.equal(verify('--release').status,0);
  inputs.set(liteName,lite);await writeFile(join(dist,liteName),lite);
  const smallReceipt=Buffer.from(JSON.stringify(liteReceipt(pin,lite))+'\n');inputs.set(liteManifestName,smallReceipt);await writeFile(join(dist,liteManifestName),smallReceipt);
  await writeFile(manifest,entries([fullName,protocol]));assert.notEqual(verify('--full-only').status,0);
  await rm(join(dist,liteName));await rm(join(dist,liteManifestName));assert.equal(verify('--full-only').status,0);
  await writeFile(manifest,entries([fullName]));assert.notEqual(verify('--full-only').status,0);
  for(const [name,data] of inputs)await writeFile(join(dist,name),data);
  await writeFile(manifest,entries(all.filter(name=>name!==liteName)));assert.notEqual(verify().status,0);
  await writeFile(manifest,entries(all.filter(name=>name!==fixtureName)));assert.notEqual(verify().status,0);
  await writeFile(manifest,entries(all).replace(fixtureName,liteName));assert.notEqual(verify().status,0);
  await writeFile(manifest,entries(all));await writeFile(join(dist,fullName),'different');assert.notEqual(verify().status,0);
 }finally{await rm(dir,{recursive:true,force:true});}
});

test('workflow builds and cold-tests both independent lanes and still does not publish the CI fixture',async()=>{
 const yml=await readFile('.github/workflows/verify.yml','utf8');
 assert.equal(yml.split('npm run build -- --lite').length,2);assert.equal(yml.split('npm run build -- --ci-test-fixture').length,2);
 assert.match(yml,/npm run build -- --trained-mozilla-public --public-release-dist\n\s+npm run build -- --lite\n\s+npm run build -- --ci-test-fixture/u);
 assert.match(yml,/ref: \$\{\{ steps\.lite-source-pin\.outputs\.commit \}\}\s+path: \.retained-lite-source/u);
 assert.match(yml,/ref: \$\{\{ steps\.browser-lite-source-pin\.outputs\.commit \}\}\s+path: \.retained-lite-source/u);
 assert.match(yml,/node scripts\/retained-lite-lane\.mjs smoke && node test\/shared-no-model-fixture-browser\.mjs/u);
 for(const f of ['shared-no-model-fixture-browser.mjs','rotated-reviewed-packaged-browser.mjs','chamber-component-cache-browser.mjs','domain-active-sense-packaged-browser.mjs','format-smoke.mjs','pdf-pair-smoke.mjs','native-worker-normal-package-browser.mjs','public-publisher-save-browser.mjs','public-catalog-smoke.mjs'])assert.ok(yml.includes(f),f);
 // This is a native WebKit case, not a second unreachable Android branch.
 const ios=yml.split('      - name: Isolate cold iPhone workspace and browser state\n')[1]?.split(/^  public-publisher-shard:/mu)[0]??'',android=yml.split(/^  mobile-android-lanes:\s*$/mu)[1]?.split(/^  mobile-retrieval:/mu)[0]??'',desktop=yml.split(/^  browser:\s*$/mu)[1]?.split(/^  mobile:/mu)[0]??'';
 const reviewed=ios.split('id: mobile_known\n')[1]?.split('      - name: ')[0]??'';
 assert.match(reviewed,/PROFILE: ios-webkit[\s\S]*working-directory: iphone-cold[\s\S]*node test\/rotated-reviewed-packaged-browser\.mjs webkit/u);
 assert.equal(ios.split('test/rotated-reviewed-packaged-browser.mjs webkit').length,2);
 assert.doesNotMatch(android,/rotated-reviewed-packaged-browser\.mjs webkit/u);
 assert.match(desktop,/node test\/rotated-reviewed-packaged-browser\.mjs && node test\/chamber-component-cache-browser\.mjs/u);assert.match(yml,/retention-days: 1/u);
 const README=await readFile('README.md','utf8');assert.match(README,/--lite.*不以固定檔案大小/u);assert.match(README,/--ci-test-fixture.*不是輕量版/u);
 const stage=await readFile('scripts/stage-pages.mjs','utf8');assert.match(stage,/stagePages\(resolve\('dist\/維修手冊_離線翻譯.html'\)/u);assert.doesNotMatch(stage,/ci-no-model-test-fixture/u);
});

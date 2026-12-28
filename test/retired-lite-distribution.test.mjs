import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,mkdir,mkdtemp,writeFile,rm} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {resolve,join} from 'node:path';

const run=(file,args=[],cwd=process.cwd())=>spawnSync(process.execPath,[resolve(file),...args],{cwd,encoding:'utf8',env:{...process.env,CI:'false'}});
const fixtureName='ci-no-model-test-fixture.html';
const fullName='維修手冊_離線翻譯.html';
const protocol='sop-contextual-session-v1.mjs';

test('retired product option and local use of internal fixture refuse before pack creation',()=>{
 const retired=run('build.mjs',['--lite']);
 assert.notEqual(retired.status,0);assert.match(retired.stderr,/separate Lite product is retired/u);
 const fixture=run('build.mjs',['--ci-test-fixture']);
 assert.notEqual(fixture.status,0);assert.match(fixture.stderr,/fixture is CI-only/u);
});

test('CI fixture integrity is independent of product size; full and SOP bytes are still mandatory',async()=>{
 const dir=await mkdtemp(join(process.cwd(),'.ci-fixture-manifest-'));
 try{
  const dist=join(dir,'dist');await mkdir(dist);
  const inputs=new Map([[fullName,Buffer.from('full')],[fixtureName,Buffer.alloc(5_000_001,1)],[protocol,Buffer.from('protocol')]]);
  for(const [name,data] of inputs)await writeFile(join(dist,name),data);
  const entries=names=>names.map(name=>createHash('sha256').update(inputs.get(name)).digest('hex')+'  '+name).join('\n')+'\n';
  const manifest=join(dist,'SHA256SUMS'),verify=(...args)=>run('scripts/verify-dist.mjs',args,dir);
  await writeFile(manifest,entries([...inputs.keys()]));assert.equal(verify().status,0);assert.notEqual(verify('--full-only').status,0);
  await writeFile(manifest,entries([fullName,protocol]));assert.notEqual(verify().status,0);assert.notEqual(verify('--full-only').status,0); // stale, unlisted fixture
  await rm(join(dist,fixtureName));assert.equal(verify('--full-only').status,0);
  await writeFile(join(dist,'unexpected.txt'),'unlisted');assert.notEqual(verify('--full-only').status,0);await rm(join(dist,'unexpected.txt'));
  assert.notEqual(verify('--unknown').status,0);assert.notEqual(verify('--full-only','--full-only').status,0);
  await writeFile(join(dist,protocol),'different protocol');assert.notEqual(verify('--full-only').status,0);await writeFile(join(dist,protocol),inputs.get(protocol));
  await writeFile(manifest,entries([fullName]));assert.notEqual(verify('--full-only').status,0);
  await writeFile(join(dist,fixtureName),inputs.get(fixtureName));
  await writeFile(manifest,entries([fullName,fixtureName]));assert.notEqual(verify().status,0);
  await writeFile(manifest,entries([...inputs.keys()]).replace(fixtureName,'維修手冊_輕量翻譯.html'));assert.notEqual(verify().status,0);
  await writeFile(manifest,entries([...inputs.keys()]));await writeFile(join(dist,fullName),'different');assert.notEqual(verify().status,0);
  await writeFile(manifest,entries([fullName,protocol]));await rm(join(dist,fixtureName));assert.notEqual(verify('--full-only').status,0);
 }finally{await rm(dir,{recursive:true,force:true});}
});

test('only the existing workflow creates the transient fixture, preserving shared and full product checks',async()=>{
 const yml=await readFile('.github/workflows/verify.yml','utf8');
 assert.doesNotMatch(yml,/npm run build -- --lite/u);
 assert.equal(yml.split('npm run build -- --ci-test-fixture').length,2);
 assert.match(yml,/npm run build\n\s+npm run build -- --ci-test-fixture/u);
 for(const f of ['shared-no-model-fixture-browser.mjs','rotated-reviewed-packaged-browser.mjs','chamber-component-cache-browser.mjs','domain-active-sense-packaged-browser.mjs','format-smoke.mjs','pdf-pair-smoke.mjs','native-worker-normal-package-browser.mjs','public-publisher-save-browser.mjs','public-catalog-smoke.mjs']) assert.ok(yml.includes(f),f);
 assert.equal(yml.split('test/rotated-reviewed-packaged-browser.mjs webkit').length,3);
 assert.match(yml,/retention-days: 1/u);
 const README=await readFile('README.md','utf8');assert.doesNotMatch(README,/--lite|輕量版|輕量公司瀏覽器/u);
 const stage=await readFile('scripts/stage-pages.mjs','utf8');assert.match(stage,/stagePages\(resolve\('dist\/維修手冊_離線翻譯.html'\)/u);
 assert.doesNotMatch(stage,/ci-no-model-test-fixture/u);
});

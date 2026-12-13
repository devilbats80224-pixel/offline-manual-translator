import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import test from 'node:test';

const get=path=>readFileSync(new URL('../'+path,import.meta.url));
const digest=b=>createHash('sha256').update(b).digest('hex');
test('offline CPU translation pins a paired CPU-only ORT module and binary',()=>{
 const source=get('build.mjs').toString('utf8');
 const runtime=get('src/engine-wasm-core.mjs').toString('utf8');
 const expected=JSON.parse(get('assets.sha256.json'));
 const artifact='ort-wasm-simd-threaded';
 const pinned=JSON.parse(get('package-lock.json')).packages['node_modules/onnxruntime-web'].version;
 assert.equal(JSON.parse(get('node_modules/onnxruntime-web/package.json')).version,pinned);
 for(const ext of ['mjs','wasm']){
  const path='node_modules/onnxruntime-web/dist/'+artifact+'.'+ext;
  assert.ok(source.includes("'runtime."+ext+"':'"+path+"'"),'The offline artifact must not compile the unrelated JSEP backend');
  assert.equal(digest(get(path)),expected['runtime.'+ext]);
 }
 const upstream=get('node_modules/onnxruntime-web/dist/'+artifact+'.mjs').toString('utf8');
 const locator='new URL("'+artifact+'.wasm",import.meta.url)';
 assert.equal(upstream.split(locator).length,2,'Pinned CPU module must reference exactly its own binary');
 assert.ok(runtime.includes(locator),'The offline loader must bind the same pinned pair');
});

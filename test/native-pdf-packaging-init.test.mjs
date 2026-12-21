import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {runInNewContext} from 'node:vm';
import {transform} from 'esbuild';

const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
const workerInit=app.split('globalThis.pdfjsWorker={WorkerMessageHandler};\n')[1].split('const openNativeHostPdf=')[0];

async function boot(define={}){
 const {code}=await transform(workerInit+'\nresult(nativePdfWorker);',{define,minify:true});
 const calls=[];
 let result;
 runInNewContext(code,{embeddedNativePdfWorker:(version,options)=>{calls.push({version,opaque:options.opaqueMobileReview});return worker;},
  result:value=>{result=value;}});
 return {calls,result};
}
const worker=()=>{};
test('Partial app bundles intentionally omit optional native worker compile constants without aborting the app',async()=>{
 const noTokens=await boot();assert.equal(noTokens.result,null);assert.deepEqual(noTokens.calls,[]);
 const lite=await boot({__NATIVE_PDF_WORKER_VERSION__:'""',__NATIVE_PDF_OPAQUE_REVIEW__:'false'});
 assert.equal(lite.result,null);assert.deepEqual(lite.calls,[]);
});
test('Full pack uses its injected identity and opaque capability; omitted opaque flag is false',async()=>{
 const version='a'.repeat(64),define={__NATIVE_PDF_WORKER_VERSION__:JSON.stringify(version)};
 const full=await boot({...define,__NATIVE_PDF_OPAQUE_REVIEW__:'true'});
 assert.equal(full.result,worker);assert.deepEqual(full.calls,[{version,opaque:true}]);
 const partial=await boot(define);
 assert.equal(partial.result,worker);assert.deepEqual(partial.calls,[{version,opaque:false}]);
});

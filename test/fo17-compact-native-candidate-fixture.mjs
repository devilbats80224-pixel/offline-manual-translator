// Actual fixed public original, one page only. Requires host CJK coverage.
// This is a worker-candidate test, not the independent browser/Poppler gate.
import assert from 'node:assert/strict';
import {readFile,realpath,lstat} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import path from 'node:path';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {createCanvas} from '@napi-rs/canvas';
import {prepareFo17CompactNativeCandidate} from '../src/pdf-native-fo17-compact-candidate.mjs';
const sha=b=>createHash('sha256').update(b).digest('hex');
const sourceSha='da6e0490784f56777ec6ae6275dee72acaa074d0554eeaffaf82fa67a25bb680';
const rows=()=>[{index:22,sourceSHA:'d92edc3df8c7038809fd922bcfc4a0cab2dc99a1494e1df8b8224048471d8305',targetSHA:'ba690112ba16d40b1255415fe2ce8f5f7e3845f38e6c3724484a2c9cd75b26a4'},{index:23,sourceSHA:'5698f4c336af4e3817bc7f133c3befdcfef3b5209997fcc0ee03cea4ac7bbf0a',targetSHA:'a7caa1855a99a2bd084e9fcc93ce35c43c9f8c6034af4f605460bc5c0fef25ae'}];
const open=data=>getDocument({data,isEvalSupported:false,disableFontFace:true,useSystemFonts:true,verbosity:VerbosityLevel.ERRORS});
const root=await realpath(process.argv[2]??'');
const manifest=await readFile(path.join(root,'manifest.json'));
assert.equal(sha(manifest),'18712042fed9d8f5d6cf903f365b2892f6be934f14910747b55de0e0e0e498a5');
const original=JSON.parse(manifest).rows.find(r=>r.id==='foamtec-17');
assert.equal(original.sha256,sourceSha);
const file=path.join(root,'fixtures','foamtec-17.pdf');assert.equal(await realpath(file),file);const st=await lstat(file);assert.ok(st.isFile()&&!st.isSymbolicLink());
const source=new Uint8Array(await readFile(file));assert.equal(source.length,original.bytes);assert.equal(sha(source),sourceSha);
const run=(extra={})=>prepareFo17CompactNativeCandidate({source,sourceSha,pageNumber:1,targets:rows(),open,OPS,createCanvas,...extra});
const result=await run();assert.ok(result,'exact Fo17 compact visible worker candidate');
const b=result.binding;
assert.equal(sha(result.bytes),b.sha);assert.equal(b.compact,'鑽石研磨墊');assert.deepEqual(b.canonicalRows,rows());
assert.equal(b.measuredPoints.length,2);assert.ok(b.measuredPoints.every(x=>x>=8));
assert.equal(b.changes.length,2);assert.ok(b.changes.every(x=>[x.removed,x.written,x.finalDelta].every(y=>y.length===2&&y.every(n=>n>=20))));
assert.equal(b.paintAuthority,false);assert.equal(b.saveAuthority,false);assert.equal(b.automaticStore,false);
const missing=rows();missing.pop();const duplicate=rows();duplicate[1]=duplicate[0];const wrong=rows();wrong[1].targetSHA='0'.repeat(64);
let getterCalls=0;const accessor=rows();Object.defineProperty(accessor[0],'index',{enumerable:true,get(){getterCalls++;return 22}});
const changed=source.slice();changed[0]^=1;
for(const bad of [{targets:missing},{targets:duplicate},{targets:wrong},{targets:rows().reverse()},{targets:accessor},{source:changed},{sourceSha:'0'.repeat(64)},{pageNumber:2},{signal:{aborted:true}}])assert.equal(await run(bad),null);
assert.equal(getterCalls,0);
const drift=rows();let called=false;assert.equal(await run({targets:drift,open:data=>{called=true;drift[0].targetSHA='0'.repeat(64);return open(data);}}),null);assert.equal(called,true);
// Exact candidate hash return fence: mutate live state during the last
// output digest, after all real visible/native comparisons completed.
for(const which of ['source','target','abort']){
 const input=source.slice(),targets=rows(),controller=new AbortController(),proto=Object.getPrototypeOf(crypto.subtle),d=Object.getOwnPropertyDescriptor(proto,'digest');let reached=false;
 Object.defineProperty(proto,'digest',{...d,value:async function(algorithm,data){
  const output=await d.value.call(this,algorithm,data);
  if(!reached&&Buffer.from(output).toString('hex')===b.sha){reached=true;if(which==='source')input[0]^=1;else if(which==='target')targets[0].targetSHA='0'.repeat(64);else controller.abort();}
  return output;
 }});
 try{assert.equal(await run({source:input,targets,signal:controller.signal}),null);assert.equal(reached,true);}
 finally{Object.defineProperty(proto,'digest',d);}
}
console.log(JSON.stringify({sourceSha,positive:1,negative:13,measuredPoints:b.measuredPoints,changes:b.changes,paintAuthority:false,saveAuthority:false}));

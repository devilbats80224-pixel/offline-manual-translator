import test from 'node:test';import assert from 'node:assert/strict';import {createHash} from 'node:crypto';
import {hostedRuntimeDownloadLanes} from '../src/hosted-shared-runtime.mjs';
const sha=x=>createHash('sha256').update(x).digest('hex'),root='http://127.0.0.1:1234/offline-manual-translator/assets/runtime/';
const row=(value,attrs)=>{const bytes=Buffer.from(value),hash=sha(bytes);return {name:hash+'.bin',sha256:hash,bytes:bytes.length,kind:'base64',attrs};};
const resource=(value,name)=>row(value,{'data-resource':name}),ocr=(value,name)=>row(value,{'data-ocr':name});
test('capacity-derived lanes use more capable devices without fixed three- or four-download ceilings',()=>{
 const rows=Array.from({length:64},()=>({bytes:1572864}));
 assert.equal(hostedRuntimeDownloadLanes(rows,{hardwareConcurrency:24,deviceMemory:16,connection:{effectiveType:'4g'}}),24);
 assert.equal(hostedRuntimeDownloadLanes(rows,{hardwareConcurrency:10,deviceMemory:8,connection:{effectiveType:'4g'}}),10);
 assert.equal(hostedRuntimeDownloadLanes(rows,{hardwareConcurrency:2,deviceMemory:.5,connection:{effectiveType:'2g'}}),1);
 assert.ok(hostedRuntimeDownloadLanes(rows,{hardwareConcurrency:10,deviceMemory:8,connection:{effectiveType:'3g'}})<10);
 assert.ok(hostedRuntimeDownloadLanes(rows,{hardwareConcurrency:10,deviceMemory:8,connection:{effectiveType:'4g',saveData:true}})<10);
 assert.ok(hostedRuntimeDownloadLanes(rows,{hardwareConcurrency:8,deviceMemory:.5})<8);
 assert.equal(hostedRuntimeDownloadLanes([{bytes:99}],{}),1);
 assert.ok(hostedRuntimeDownloadLanes(rows,{})>=1);
});
async function fixture(groups,bodyByName,{bad=null,hosted=true}={}){
 const original={document:globalThis.document,location:globalThis.location,fetch:globalThis.fetch,navigator:Object.getOwnPropertyDescriptor(globalThis,'navigator')};const installed=[],calls=[],active=new Set();let peak=0,broken=bad;
 const meta={content:root},manifest={textContent:JSON.stringify(groups)};
 const node=()=>({attrs:new Map(),setAttribute(k,v){this.attrs.set(k,v);},textContent:''});
 globalThis.location={origin:'http://127.0.0.1:1234',protocol:'http:',hostname:'127.0.0.1'};
 Object.defineProperty(globalThis,'navigator',{configurable:true,value:{hardwareConcurrency:8,deviceMemory:8,connection:{effectiveType:'4g'}}});
 globalThis.document={readyState:'complete',querySelector(q){if(q==='meta[name="paperflow-shared-runtime"]')return hosted?meta:null;if(q==='#paperflow-runtime-manifest')return manifest;const m=/^template\[(.*)\]$/.exec(q);return m?installed.find(n=>n.name==='template'&&n.attrs.has(m[1])):null;},createElement(name){return {...node(),name};},createDocumentFragment(){return {nodes:[],append(n){this.nodes.push(n);}};},body:{append(fragment){installed.push(...fragment.nodes);}}};
 globalThis.fetch=async(url,options)=>{
  const name=url.slice(root.length);calls.push({name,cache:options.cache});active.add(name);peak=Math.max(peak,active.size);
  await new Promise(r=>setTimeout(r,5+(bodyByName[name].length%5)*10));
  const bytes=name===broken?Buffer.alloc(bodyByName[name].length,80):bodyByName[name],response=new Response(bytes);Object.defineProperty(response,'url',{value:url});active.delete(name);return response;
 };
 const m=await import('../src/hosted-shared-runtime.mjs?test='+Math.random());
 return {m,installed,calls,active,get peak(){return peak;},fix(){broken=null;},restore(){globalThis.document=original.document;globalThis.location=original.location;globalThis.fetch=original.fetch;if(original.navigator)Object.defineProperty(globalThis,'navigator',original.navigator);else delete globalThis.navigator;}};
}
function bodies(...values){return Object.fromEntries(values.map(x=>{const b=Buffer.from(x);return [sha(b)+'.bin',b];}));}
test('real SHA-checked wire promises coalesce across concurrent group calls and install original ordered roles atomically',async()=>{
 const a=resource('long-unique-data-A','onnx/a'),b=resource('z','onnx/b'),c=resource('long-unique-data-A','onnx/c'),d=ocr('long-unique-data-A','eng.gz'),e=ocr('worker-data','worker.js');
 const env=await fixture({translation:[a,b,c],ocr:[d,e]},bodies('long-unique-data-A','z','worker-data'));
 try{await Promise.all([env.m.loadHostedAssetGroup('translation'),env.m.loadHostedAssetGroup('translation'),env.m.loadHostedAssetGroup('ocr')]);
  assert.equal(env.calls.filter(x=>x.name===a.name).length,1);assert.equal(env.calls.length,3);assert.ok(env.peak>=2);
  assert.deepEqual(env.installed.filter(n=>n.attrs.has('data-resource')).map(n=>n.attrs.get('data-resource')),['onnx/a','onnx/b','onnx/c']);assert.deepEqual(env.installed.filter(n=>n.attrs.has('data-ocr')).map(n=>n.attrs.get('data-ocr')),['eng.gz','worker.js']);
  assert.equal(env.installed.filter(n=>n.name==='template').length,2);for(const n of env.installed.filter(n=>n.name==='script')){assert.ok([...env.calls].some(x=>x.name===sha(Buffer.from(n.textContent,'base64'))+'.bin'));}
  await env.m.loadHostedAssetGroup('translation');assert.equal(env.calls.length,3);
 }finally{env.restore();}
});
test('corrupt wire aborts the group without nodes or a ready marker, retry checks fresh wire, offline never fetches',async()=>{
 const a=resource('first asset','onnx/a'),b=resource('bad asset','onnx/b'),d=ocr('ocr asset','eng.gz'),groups={translation:[a,b],ocr:[d]};
 const env=await fixture(groups,bodies('first asset','bad asset','ocr asset'),{bad:b.name});
 try{await assert.rejects(env.m.loadHostedAssetGroup('translation'),/指紋不符/);assert.deepEqual(env.installed,[]);assert.equal(env.active.size,0);
  env.fix();assert.equal(await env.m.loadHostedAssetGroup('translation'),true);assert.equal(env.calls.filter(x=>x.name===b.name).at(-1).cache,'reload');assert.equal(env.calls.filter(x=>x.name===a.name).at(-1).cache,'force-cache');assert.deepEqual(env.installed.filter(n=>n.name==='script').map(n=>n.attrs.get('data-resource')),['onnx/a','onnx/b']);
 }finally{env.restore();}
 const offline=await fixture(groups,bodies('first asset','bad asset','ocr asset'),{hosted:false});try{assert.equal(await offline.m.loadHostedAssetGroup('translation'),false);assert.deepEqual(offline.calls,[]);}finally{offline.restore();}
});

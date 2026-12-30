import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {normalSavePhaseTag,recordNormalSavePhases,readNormalSavePhase,normalSaveDispatchPhases} from '../src/pdf-native-normal-witness.mjs';

test('normal native worker phase witness emits only unique allowlisted phase and clock fields',()=>{
 let at=1_700_000_000_000;
 const emitted=[],observe=recordNormalSavePhases({clock:()=>at++,emit:(tag,raw)=>emitted.push([tag,JSON.parse(raw)])});
 observe('request-delivered');
 observe('unrecognized-source-detail');
 observe('request-delivered');
 observe('source-bound');
 observe('reply-attempt');
 assert.deepEqual(emitted.map(([tag])=>tag),Array(3).fill(normalSavePhaseTag));
 assert.deepEqual(normalSaveDispatchPhases(emitted.map(([,v])=>v),{origin:1_699_999_999_988,matchedSentAt:10}),[
  {phase:'request-delivered',dispatchRelativeMs:2},{phase:'source-bound',dispatchRelativeMs:3},{phase:'reply-attempt',dispatchRelativeMs:4},
 ]);
 assert.equal(readNormalSavePhase({phase:'source-bound',at,privateContent:'leave out'}),null);
 assert.equal(readNormalSavePhase({phase:'source-bound',at:123}),null);
 assert.deepEqual(normalSaveDispatchPhases(emitted.map(([,v])=>v),{origin:at,matchedSentAt:9999}),[]);
 assert.doesNotThrow(()=>recordNormalSavePhases({clock:()=>at,emit:()=>{throw Error('no logger');}})('reply-attempt'));
 assert.doesNotThrow(()=>recordNormalSavePhases()('reply-enqueued'));
});

test('normal same-worker CI witness is fixture-scoped and not an alternative to the exact private-port result',()=>{
 const harness=readFileSync(new URL('./native-worker-normal-package-browser.mjs',import.meta.url),'utf8');
 assert.match(harness,/m\?\.kind==='review'&&m\.sourceSha===fixtureSha/u);
 assert.match(harness,/matched&&phaseTrace\?\{\.\.\.m,normalSaveSyntheticPhaseTrace:true\}:m/u);
 assert.match(harness,/phaseTrace:trace&&!workerClock&&accept/u);
 assert.match(harness,/assert\.equal\(text\.includes\(compact\(localizedA\)\),accept\)/u);
 assert.match(harness,/sameWorkerPhases:normalSaveDispatchPhases/u);
 const worker=readFileSync(new URL('../src/pdf-native-worker.mjs',import.meta.url),'utf8');
 assert.match(worker,/data\.kind==='review'&&data\.normalSaveSyntheticPhaseTrace===true/u);
 assert.match(worker,/note\?\.\('reply-attempt'\);\s+reply\(\{kind:'reviewed'[\s\S]+?note\?\.\('reply-enqueued'\)/u);
});

test('only byte-free bootstrap witness can precede the same job dispatch',()=>{
 const origin=1_700_000_000_000,matchedSentAt=2000;
 assert.deepEqual(normalSaveDispatchPhases([
  {phase:'bundle-ready',at:origin+500},
  {phase:'request-delivered',at:origin+500},
  {phase:'request-delivered',at:origin+2005},
 ],{origin,matchedSentAt}),[
  {phase:'bundle-ready',dispatchRelativeMs:-1500},{phase:'request-delivered',dispatchRelativeMs:5},
 ]);
});

test('source binding subphase trace keeps only fixed post-dispatch timing metadata',()=>{
 const origin=1_700_000_000_000,phases=["source-open","source-baseline-operators","source-baseline-rendered","source-baseline-text","source-probe-reopened","source-probe-operators","source-probe-rendered","source-probe-text","source-provenance-verified"];
 const events=[],observe=recordNormalSavePhases({clock:()=>origin+100+events.length,emit:(_tag,raw)=>events.push(JSON.parse(raw))});
 for(const phase of phases){observe(phase);observe(phase);}
 observe('private-source-detail');
 assert.deepEqual(normalSaveDispatchPhases(events,{origin,matchedSentAt:100}),phases.map((phase,dispatchRelativeMs)=>({phase,dispatchRelativeMs})));
 assert.equal(readNormalSavePhase({phase:phases[0],at:origin+100,source:'no output'}),null);
});

test('per-scale measurements carry only exact bounded synthetic phase metadata',async()=>{
 const {readNormalSaveScaleTiming}=await import('../src/pdf-native-normal-witness.mjs');
 const x={phase:'omission',scale:5,renderedPlanes:4,renderMs:100,readbackMs:250,compareMs:45,archiveAddMs:8,baselineReadMs:12,exteriorCompareMs:14,interiorCompareMs:3,roiMaterializeMs:2};
 assert.deepEqual(readNormalSaveScaleTiming(x),x);
 for(const bad of [{source:'never log'},{scale:1.4},{phase:'private'},{renderedPlanes:5},{renderMs:-1},{compareMs:120000},{readbackMs:1.2},{archiveAddMs:-1},{baselineReadMs:120000},{exteriorCompareMs:NaN},{interiorCompareMs:"1"},{roiMaterializeMs:0.5}])assert.equal(readNormalSaveScaleTiming({...x,...bad}),null);
});

test('expanded exact timing envelope fits both bounded browser observers',async()=>{
 const {normalSaveScaleTag,readNormalSaveScaleTiming}=await import('../src/pdf-native-normal-witness.mjs');
 const {readFile}=await import('node:fs/promises');
 const fields=['archiveAddMs','baselineReadMs','compareMs','exteriorCompareMs','interiorCompareMs','readbackMs','renderMs','roiMaterializeMs'];
 const max={phase:'omission',scale:1.8,renderedPlanes:4,...Object.fromEntries(fields.map(k=>[k,119999]))};
 assert.ok(readNormalSaveScaleTiming(max));
 const envelope=normalSaveScaleTag+' '+JSON.stringify(max);
 for(const file of ['native-worker-normal-package-browser.mjs','native-worker-delayed-switch-browser.mjs']){
  const src=await readFile(new URL(file,import.meta.url),'utf8'),limit=Number(src.match(/raw\.startsWith\(scalePrefix\)&&raw\.length<=(\d+)/u)?.[1]);
  assert.ok(limit>=envelope.length&&limit<=320);
 }
});

test('same worker isolates request shape and source digest from provider phases',async()=>{
 const {verifyNormalNativeRequestSource}=await import('../src/pdf-native-normal-witness.mjs');
 const source=new Uint8Array([1,2,3]),safe={source,sourceSha:'a'.repeat(64),renderMode:'standard'};
 const observed=[];
 let release;
 const pending=verifyNormalNativeRequestSource({safe,hash:()=>new Promise(r=>{release=r;}),allowOpaque:false,note:p=>observed.push(p)});
 assert.deepEqual(observed,['request-shaped','source-digest-dispatched']);
 release(safe.sourceSha);
 assert.equal(await pending,true);
 assert.deepEqual(observed,['request-shaped','source-digest-dispatched','source-digest-resolved']);
 const bad=[];
 assert.equal(await verifyNormalNativeRequestSource({safe,hash:async()=> 'b'.repeat(64),allowOpaque:false,note:p=>bad.push(p)}),false);
 assert.deepEqual(bad,['request-shaped','source-digest-dispatched','source-digest-resolved']);
 assert.equal(await verifyNormalNativeRequestSource({safe:null,hash:()=>{throw Error('must not hash');},note:p=>bad.push(p)}),false);
 assert.equal(await verifyNormalNativeRequestSource({safe:{...safe,renderMode:'opaque'},hash:()=>{throw Error('must not hash');},allowOpaque:false}),false);
 for(const phase of observed)assert.ok(readNormalSavePhase({phase,at:1_700_000_000_000}));
});

test('actual native transcript separates pixel, asynchronous hash and original-task disposal before provenance',async()=>{
 const {readFile}=await import('node:fs/promises'),src=await readFile(new URL('../src/pdf-native-browser-transcript.mjs',import.meta.url),'utf8');
 const from=src.indexOf('async function observe('),to=src.indexOf('// Tiny raw marker',from);assert.ok(from>=0&&to>from);
 const stages=[],hashed=Promise.withResolvers(),destroyed=Promise.withResolvers();let destroying=false;
 const page={rotate:0,getViewport:()=>({width:2,height:2}),getOperatorList:async()=>({fnArray:[]}),render:()=>({promise:Promise.resolve()}),getTextContent:async()=>({items:[]}),cleanup(){},view:[0,0,2,2]};
 const open=()=>({promise:Promise.resolve({numPages:1,getPage:async()=>page}),destroy(){destroying=true;return destroyed.promise;}});
 const createCanvas=()=>({getContext:()=>({getImageData:()=>({data:new Uint8ClampedArray(16)})})});
 const actual=new Function('maxPixels','transcript','pdfVectorMarks','sha',src.slice(from,to)+'return observe;')(100,()=>[],()=>[],()=>hashed.promise);
 const work=actual({bytes:new Uint8Array([1]),pageNumber:1,open,createCanvas,OPS:{},fonts:{},raw:[],marked:false,note:s=>stages.push(s)});
 await new Promise(r=>setImmediate(r));assert.equal(stages.at(-1),'source-baseline-hash-start');assert.equal(destroying,false);
 hashed.resolve('a'.repeat(64));await new Promise(r=>setImmediate(r));assert.equal(stages.at(-1),'source-baseline-destroy-start');assert.equal(destroying,true);
 destroyed.resolve();assert.equal((await work).ink,'a'.repeat(64));assert.equal(stages.at(-1),'source-baseline-destroy-end');
 for(const phase of stages)assert.ok(readNormalSavePhase({phase,at:1_700_000_000_000}));
 for(const phase of ['source-provenance-start','source-provenance-read-start','source-provenance-read-end','source-marker-await-start','source-marker-await-end'])assert.ok(readNormalSavePhase({phase,at:1_700_000_000_000}));
 assert.equal(readNormalSavePhase({phase:'source-private-text',at:1_700_000_000_000}),null);
});

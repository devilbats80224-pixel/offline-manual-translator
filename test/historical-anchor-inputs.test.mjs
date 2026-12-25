import test from 'node:test';import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {recoverHistoricalAnchorInputs,classifyAnchorReplayObservation,historicalAnchorEdition,historicalAnchorRevision} from './historical-anchor-inputs.mjs';
test('historical replay refuses absent or altered original before git/source/model access',async()=>{
 assert.match(historicalAnchorEdition,/^[a-f0-9]{64}$/u);assert.match(historicalAnchorRevision,/^[a-f0-9]{40}$/u);
 for(const raw of [null,new Uint8Array(0),new Uint8Array(3945880)])await assert.rejects(recoverHistoricalAnchorInputs(raw,{repo:'/nonexistent'}),/exact-source-identity/u);
});
test('hosted actual candidate replay gates all historical identities, real request count and positive before any independent approval',async()=>{
 const code=await readFile(new URL('./anchor-historical-replay-browser.mjs',import.meta.url),'utf8');
 assert.match(code,/GITHUB_ACTIONS==='true'[\s\S]*git'\s*,\['rev-parse','HEAD'\]/u);
 assert.match(code,/candidate-package-sha/u);assert.match(code,/candidate-engine-stamp/u);
 assert.match(code,/classifyAnchorReplayObservation\(result,recovered.inputs,controlSHA,\{outward,pageErrors\}\)/u);
 assert.match(code,/need\(evidence.complete,'real-model-proof-held'\)/u);
 assert.doesNotMatch(code,/console\.(?:log|error)\((?:raw|query|inputs)\)/u);
});

test('typed replay requires all 25 exact identities, real dispatch count, no fallback/egress and positive marker recovery',()=>{
 const hash=n=>Number(n).toString(16).padStart(64,'0'),inputs=Array.from({length:25},(_,i)=>({sha:hash(i+1),markers:['marker']})),controlSHA=hash(26);
 const rows=inputs.map(x=>({inputSHA:x.sha,outputSHA:hash(99),markerCount:1,seen:0,recoverable:false,positiveReading:null,control:false}));
 rows.push({inputSHA:controlSHA,outputSHA:hash(100),markerCount:1,seen:1,recoverable:true,positiveReading:true,control:true});
 const baseline={state:'completed',rows,workerRequests:26,localFallbackRequests:0},environment={outward:0,pageErrors:0};
 const get=(result=baseline,env=environment)=>classifyAnchorReplayObservation(result,inputs,controlSHA,env);
 assert.equal(get()?.complete,true);assert.equal(get()?.activation,'independent-review-required');
 for(const r of [{...baseline,workerRequests:25},{...baseline,localFallbackRequests:1},{...baseline,rows:rows.slice(0,25)},
 {...baseline,rows:[{...rows[0],inputSHA:hash(444)},...rows.slice(1)]},{...baseline,rows:[{...rows[0],raw:'foreign'},...rows.slice(1)]},{...baseline,rows:[{...rows[0],markerCount:2},...rows.slice(1)]}]){
  assert.equal(get(r),null);
 }
 assert.equal(get(baseline,{...environment,outward:1}),null);
 assert.equal(get({...baseline,rows:[{...rows[0],recoverable:true,seen:1},...rows.slice(1)]})?.complete,false);
 assert.equal(get({...baseline,rows:[...rows.slice(0,25),{...rows[25],positiveReading:false}]})?.complete,false);
});

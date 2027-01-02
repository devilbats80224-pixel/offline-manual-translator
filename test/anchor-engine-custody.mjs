// Source/test-only custody. A telemetry projection is diagnostic evidence,
// NOT permission to skip a model request with a new exact engine stamp.
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const H=x=>createHash('sha256').update(x).digest('hex');
const files=Object.freeze(['package-lock.json','assets.sha256.json','src/engine-wasm-core.mjs','src/engine-worker.mjs','src/engine.mjs','src/mozilla-owner-batch.mjs','src/packed-resource.mjs','src/raw-figure-model-candidate.mjs','src/native-marian-source-encoder.mjs','src/bounded-source-sha.mjs']);
const candidateFiles=Object.freeze(['src/mozilla-candidate-assets.json','src/engine-mozilla-core.mjs','src/mozilla-model-result.mjs','src/mozilla-literal-rebind.mjs','src/mozilla-operational-equivalence.mjs','scripts/fetch-mozilla-candidate.mjs']);
const sharedFiles=Object.freeze(['src/current-fo13-figure-source.mjs','src/current-rit-exit-semantic-revision.mjs','src/approved-native-target-geometry.json']);
const trainedPublicFiles=Object.freeze(['scripts/public-derived-model-release.mjs','src/trained-mozilla-public-release-assets.json']);
const trainedNativeFiles=Object.freeze(['src/trained-mozilla-action-selection.mjs','src/trained-mozilla-native-session.mjs','src/trained-mozilla-native-paired-role.mjs','src/trained-mozilla-public-optical-role.mjs','src/trained-mozilla-product-authority.mjs','src/native-recovered-translation-authority.mjs','src/approved-native-group-source.mjs','src/approved-native-group-source-extent.json','src/portable-private-model.mjs','src/engine-trained-mozilla-core.mjs','scripts/trained-mozilla-local-build.mjs']);
const previousEngineSHA='1d3cbd5f5f11ab18699b141bdee7b5f232b64fe895295cbd54b192eb1f462e47';
const telemetryEngineSHA='fc29b25d55b5c561fa4bb6d8c112043a6c0ab670f7d2339319fed0bb64c2ec1f';
const observationSHA='c38478da1813f67e946235fec05e5bc3bd15578a9eb89e7fdd5270a8234a16c4';
const figureObservationSHA='3afbabe79001fe3b65c2f79117f682a490c2a12c80758c35eba11b75518b4280';
function exactObserverSource(source){
 const sha=H(source);
 if(sha===observationSHA)return true;
 // The independently staged figure-retry diagnostic adds exactly one finite
 // reason enum entry. Verify the complete new bytes and reverse that entry.
 const addition="'instruction-retry','figure-protected-whole','native-alternate'";
 return sha===figureObservationSHA&&source.split(addition).length===2&&H(source.replace(addition,"'instruction-retry','native-alternate'"))===observationSHA;
}
const changes=[
 ["import {recordLocalModelRequest} from './local-model-request-observation.mjs';\n",''],
 ["function call(type,rest={},provenance){","function call(type,rest={}){"],
 ["owner.postMessage({type,id,...rest});if(type==='translate')recordLocalModelRequest(rest.text,provenance);","owner.postMessage({type,id,...rest});"],
 ["if(localFallback){recordLocalModelRequest(t,opts?.provenance,'local-fallback');result=await localFallback.translate(t,opts);}","if(localFallback)result=await localFallback.translate(t,opts);"],
 ["else try{result=await call('translate',{text:t},opts?.provenance);}","else try{result=await call('translate',{text:t});}"],
 ["recordLocalModelRequest(t,opts?.provenance,'local-fallback');result=await localFallback.translate(t,opts);","result=await localFallback.translate(t,opts);"]
];
export function exactTransportProjection(engine,observation){
 if(typeof engine!=='string'||typeof observation!=='string'||H(engine)!==telemetryEngineSHA||!exactObserverSource(observation))return null;
 let old=engine;
 for(const [a,b] of changes){if(old.split(a).length!==2)return null;old=old.replace(a,b);}
 return H(old)===previousEngineSHA?old:null;
}
const stamp=hashes=>H(JSON.stringify(hashes));
// Parse only the build's explicit literal roster grammar, never execute its
// source or freeze the number of members. Every declared current engine input
// is hashed in order; future legitimate added sources change its stamp and
// remain unapproved until independent model replay. Missing required roles,
// duplicate files, traversal, or arbitrary expressions are still held.
export function readAnchorEngineRoster(expression){
 const literals=list=>list.map(x=>"'"+x+"'").join(',');
 const bare='['+literals(files)+']',candidate='[...(mozilla?['+literals(candidateFiles)+']:[]),'+literals(files)+']';
 if(expression===bare)return {primaryFiles:[...files],candidateScope:null};
 if(expression===candidate)return {primaryFiles:[...files],candidateScope:[...candidateFiles,...files]};
 const m=typeof expression==='string'&&expression.match(/^\[([^\[\]]+),\.\.\.\(trainedPublic\?\[([^\[\]]+)\]:\[\]\),\.\.\.\(trainedNative\?\[([^\[\]]+)\]:\[\]\),\.\.\.\(mozilla\?\[([^\[\]]+)\]:\[\]\),([^\[\]]+)\]$/u);
 if(!m)throw Error('Anchor engine identity source changed');
 const parse=(raw,required)=>{
  const values=raw.split(',').map(v=>v.match(/^'((?:(?:src|scripts)\/[a-zA-Z0-9._/-]+|package-lock\.json|assets\.sha256\.json))'$/u)?.[1]);
  if(values.some(v=>!v||v.split('/').some(c=>c==='.'||c==='..'||!c)))throw Error('Anchor engine identity literal held');
  let i=0;for(const name of values)if(name===required[i])i++;
  if(i!==required.length)throw Error('Anchor engine identity required role held');
  return values;
 };
 const [shared,trainedPublic,trainedNative,mozilla,base]=[parse(m[1],sharedFiles),parse(m[2],trainedPublicFiles),parse(m[3],trainedNativeFiles),parse(m[4],candidateFiles),parse(m[5],files)];
 const primaryFiles=[...shared,...trainedPublic,...trainedNative,...mozilla,...base];
 if(new Set(primaryFiles).size!==primaryFiles.length)throw Error('Anchor engine identity duplicate source held');
 return {primaryFiles,candidateScope:[...shared,...mozilla,...base]};
}
export async function anchorEngineCustody(root=new URL('../',import.meta.url)){
 const read=p=>readFile(new URL(p,root),'utf8');
 const build=await read('build.mjs'),identity=build.match(/^const anchorEngineFiles=(.+);$/mu);
 const roster=readAnchorEngineRoster(identity?.[1]);
 const {primaryFiles,candidateScope}=roster;
 const proof=await read('src/anchor-retry-proof.mjs');
 const allowed=['provenEngine','reviewedChunkedEngine'].map(k=>proof.match(new RegExp("const "+k+"='([a-f0-9]{64})';","u"))?.[1]);
 if(allowed.some(x=>!x)||new Set(allowed).size!==2)throw Error('Anchor proof policy changed');
 const hashes=await Promise.all(primaryFiles.map(async f=>[f,H(await readFile(new URL(f,root)))])),engineStamp=stamp(hashes);
 // The projection is strictly a source diagnostic. The current actual
 // engine must remain unapproved until real hosted model proof is reviewed.
 const old=exactTransportProjection(await read('src/engine.mjs'),await read('src/local-model-request-observation.mjs'));
 const projectedStamp=old?stamp(hashes.map(([f,h])=>[f,f==='src/engine.mjs'?H(old):h])):null;
 const approved=allowed.includes(engineStamp);
 const candidateStamp=candidateScope?stamp(await Promise.all(candidateScope.map(async f=>[f,H(await readFile(new URL(f,root)))]))):null;
 const candidateApproved=candidateStamp!==null&&allowed.includes(candidateStamp);
 return Object.freeze({engineStamp,approved,candidateStamp,candidateApproved,transportProjection:!!old&&allowed.includes(projectedStamp),projectedStamp,
  actualModelReplayRequired:!approved,requiredKnownRequests:25,requiredPositiveControls:1});
}

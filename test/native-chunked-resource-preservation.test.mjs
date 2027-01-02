import assert from 'node:assert/strict';
import test from 'node:test';
import {PDFDocument,PDFName,PDFRef,PDFHexString} from 'pdf-lib';
import {proveNativeOriginalResourcePreservation,proveChunkedNativeOriginalResourcePreservation,proveBoundedNativePageGraphPreservation} from '../src/native-original-resource-preservation.mjs';
const N=PDFName.of,H=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),v=>v.toString(16).padStart(2,'0')).join(''),load=b=>PDFDocument.load(b,{updateMetadata:false,throwOnInvalidObject:true}),save=d=>d.save({useObjectStreams:false});
async function fixture(count=520){const d=await PDFDocument.create();for(let i=0;i<2;i++){const p=d.addPage([40,30]);p.node.set(N('Contents'),d.context.obj([d.context.register(d.context.flateStream('q Q'))]));p.node.set(N('Resources'),d.context.obj({Font:{}}));}const refs=[];for(let i=0;i<count;i++)refs.push(d.context.register(d.context.obj({Ordinal:i,Pair:[i,i+1]})));return {source:await save(d),refs};}
async function candidate(source,mutate){const d=await load(source),p=d.getPage(0);p.node.set(N('Contents'),d.context.obj([d.context.register(d.context.flateStream('q n Q'))]));await mutate?.(d,p);return save(d);}
test('exact original graph uses deterministic bounded batches with cumulative counts and source-only acceptance',async()=>{
 const {source}=await fixture(),sourceSha=await H(source),b=await candidate(source),args={source,sourceSha,candidate:b,selectedPage:1,current:()=>true};
 assert.equal(await proveNativeOriginalResourcePreservation(args),null,'legacy512 gate unchanged');const proof=await proveChunkedNativeOriginalResourcePreservation(args);assert.ok(proof);assert.equal(proof.chunks.length,2);assert.equal(proof.chunks[0].count,512);assert.equal(proof.chunks[1].count,proof.originalRefs-512);assert.equal(proof.freshChunk.count,1);assert.equal(proof.candidateRefs,proof.originalRefs+1);assert.equal(proof.candidateSHA,await H(b));assert.equal(proof.paintAuthority,false);assert.equal(proof.selectedContentAcceptance,'unknown');assert.equal(proof.physicalAcceptance,'held');
 assert.deepEqual(await proveBoundedNativePageGraphPreservation(args),proof,'source-only integration selects complete chunk path');
 assert.deepEqual(await proveChunkedNativeOriginalResourcePreservation(args),proof,'deterministic full graph manifest, not batch-dependent');
});
test('mutations in both batches, unrelated fresh refs, lost old refs, old content borrowing, nonselected pages, stale and total bounds refuse',async()=>{
 const {source,refs}=await fixture(),sourceSha=await H(source),d=await load(source),ordered=d.context.enumerateIndirectObjects().map(([r])=>r).sort((a,b)=>String(a)<String(b)?-1:String(a)>String(b)?1:0),first=ordered.find(r=>refs.some(x=>String(x)===String(r))),last=ordered.slice(512).find(r=>refs.some(x=>String(x)===String(r)));assert.ok(first&&last);
 const run=(b,current=()=>true)=>proveChunkedNativeOriginalResourcePreservation({source,sourceSha,candidate:b,selectedPage:1,current});
 // Compare an original resource in each chunk, including the late one.
 for(const ref of [first,last])assert.equal(await run(await candidate(source,d=>d.context.lookup(ref).set(N('Ordinal'),d.context.obj(-1)))),null);
 for(const mutate of [d=>d.context.register(d.context.obj({Unused:1})),d=>d.context.delete(last),d=>d.getPage(1).setCropBox(1,1,20,20),(d,p)=>p.node.set(N('Contents'),d.getPage(1).node.get(N('Contents'))),(d,p)=>p.node.Resources().set(N('Foreign'),d.context.obj(1)),d=>{d.context.trailerInfo.Info=d.context.register(d.context.obj({Bogus:1}));},d=>d.context.lookup(last).set(N('Missing'),PDFRef.of(65000,0))])assert.equal(await run(await candidate(source,mutate)),null);
 const good=await candidate(source);let calls=0;assert.equal(await run(good,()=>++calls<8),null);assert.equal(calls,8,'recheck after first complete 512-ref chunk');assert.equal(await proveChunkedNativeOriginalResourcePreservation({source,sourceSha:'0'.repeat(64),candidate:good,selectedPage:1,current:()=>true}),null);
 const tooMany=await fixture(1024);assert.equal(await proveChunkedNativeOriginalResourcePreservation({source:tooMany.source,sourceSha:await H(tooMany.source),candidate:await candidate(tooMany.source),selectedPage:1,current:()=>true}),null);
 const small=await fixture(20);assert.ok(await proveNativeOriginalResourcePreservation({source:small.source,sourceSha:await H(small.source),candidate:await candidate(small.source),selectedPage:1,current:()=>true}));assert.equal(await proveChunkedNativeOriginalResourcePreservation({source:small.source,sourceSha:await H(small.source),candidate:await candidate(small.source),selectedPage:1,current:()=>true}),null);
});
test('cumulative source stream/node limits are not independently reset per batch',async()=>{
 const base=await fixture(),d=await load(base.source),raw=new Uint8Array(512*1024+1);d.context.register(d.context.stream(raw));const source=await save(d),b=await candidate(source);assert.equal(await proveChunkedNativeOriginalResourcePreservation({source,sourceSha:await H(source),candidate:b,selectedPage:1,current:()=>true}),null);
 const nodes=await fixture(0),n=await load(nodes.source);for(let i=0;i<650;i++)n.context.register(n.context.obj(Array.from({length:100},(_,j)=>j)));const sourceNodes=await save(n),candidateNodes=await candidate(sourceNodes);assert.equal(await proveChunkedNativeOriginalResourcePreservation({source:sourceNodes,sourceSha:await H(sourceNodes),candidate:candidateNodes,selectedPage:1,current:()=>true}),null,'two chunks may individually fit but total node cap still holds');
});
test('chunked append proves entire old graph and all reachable fresh carrier objects; wrong prefix, stale, modified old or unrelated fresh refuse',async()=>{
 const {proveChunkedNativeRoleCarrierPreservation,proveNativeLogicalRoleCarrierPreservation,proveBoundedNativeRoleCarrierPreservation}=await import('../src/native-original-resource-preservation.mjs'),{appendNativeLogicalRoleImageOperators,appendDisplayScopedPageCarriers}=await import('../src/pdf-native-chinese-carrier.mjs'),{source:clean,refs}=await fixture(),cleanSha=await H(clean),png=Uint8Array.from(Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=','base64'));
 const append=async mutate=>{const d=await load(clean),image=await d.embedPng(png);assert.ok(appendNativeLogicalRoleImageOperators(d,d.getPage(0),[{image,x:10,y:10,width:1,height:1}]));mutate?.(d);return save(d);};
 const visible=await append(),args={clean,cleanSha,candidate:visible,selectedPage:1,current:()=>true},run=(candidate,current=()=>true)=>proveChunkedNativeRoleCarrierPreservation({...args,candidate,current});
 assert.equal(await proveNativeLogicalRoleCarrierPreservation(args),null);const proof=await run(visible);assert.ok(proof);assert.equal(proof.chunks[0].count,512);assert.equal(proof.originalRefs+proof.freshRefs,proof.candidateRefs);assert.equal(proof.nonselectedPages,1);assert.equal(proof.paintAuthority,false);assert.deepEqual(await proveBoundedNativeRoleCarrierPreservation(args),proof);
 const final=await appendDisplayScopedPageCarriers({visiblePdf:visible,visibleSha:await H(visible),pageNumber:1,displayRotation:0,rows:[{box:[0,0,40,30],localized:'測試',placement:{x:10,y:10,size:8},measure:()=>1}]});assert.ok(final);assert.ok(await run(final));
 for(const mutate of [d=>d.context.lookup(refs[0]).set(N('Ordinal'),d.context.obj(-1)),d=>d.context.lookup(refs.at(-1)).set(N('Ordinal'),d.context.obj(-1)),d=>d.getPage(1).setCropBox(1,1,20,20),d=>d.context.register(d.context.obj({Unused:1})),d=>{const p=d.getPage(0),a=p.node.get(N('Contents')).asArray();p.node.set(N('Contents'),d.context.obj([d.context.register(d.context.flateStream('n\n')),...a.slice(1)]));},d=>d.getPage(0).node.Resources().set(N('Foreign'),d.context.obj(1))])assert.equal(await run(await append(mutate)),null);
 assert.equal(await run(visible,()=>false),null);
});

test('bounded carrier chunk admission handles exact candidate-only inventory crossing without raising either cap',async()=>{
 const {proveChunkedNativeRoleCarrierPreservation,proveNativeLogicalRoleCarrierPreservation,proveBoundedNativeRoleCarrierPreservation}=await import('../src/native-original-resource-preservation.mjs'),{appendNativeLogicalRoleImageOperators,appendDisplayScopedPageCarriers}=await import('../src/pdf-native-chinese-carrier.mjs'),{source:clean,refs}=await fixture(490),cleanSha=await H(clean),png=Uint8Array.from(Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=','base64'));
 const d=await load(clean),image=await d.embedPng(png);assert.ok(appendNativeLogicalRoleImageOperators(d,d.getPage(0),[{image,x:10,y:10,width:1,height:1}]));const visible=await save(d);
 const final=await appendDisplayScopedPageCarriers({visiblePdf:visible,visibleSha:await H(visible),pageNumber:1,displayRotation:0,rows:[{box:[0,0,40,30],localized:'測試完整原文翻譯字型保護',placement:{x:1,y:10,size:8},measure:()=>.3}]});assert.ok(final);
 const oldCount=(await load(clean)).context.enumerateIndirectObjects().length,newCount=(await load(final)).context.enumerateIndirectObjects().length;assert.ok(oldCount<=512&&newCount>512&&newCount<=1024);
 const args={clean,cleanSha,candidate:final,selectedPage:1,current:()=>true};
 let reason;assert.equal(await proveNativeLogicalRoleCarrierPreservation({...args,onRefusal:r=>reason=r}),null);assert.equal(reason,'object-inventory');
 const proof=await proveBoundedNativeRoleCarrierPreservation(args);assert.ok(proof);assert.equal(proof.originalRefs,oldCount);assert.equal(proof.candidateRefs,newCount);assert.equal(proof.chunks.length,1);assert.equal(proof.originalRefs+proof.freshRefs,newCount);
 const wrong=await load(final);wrong.context.lookup(refs[0]).set(N('Ordinal'),wrong.context.obj(-1));assert.equal(await proveChunkedNativeRoleCarrierPreservation({...args,candidate:await save(wrong)}),null);
 const foreign=await load(final);foreign.context.register(foreign.context.obj({Unused:1}));assert.equal(await proveChunkedNativeRoleCarrierPreservation({...args,candidate:await save(foreign)}),null);
 assert.equal(await proveChunkedNativeRoleCarrierPreservation({...args,current:()=>false}),null);
});

// Actual synthetic >512-ref multi-page PDF graphs. The real public bounded
// entry refuses a fake prepared host; only the private graph kernel is
// extracted to exercise the bounded branch without minting a fake capability.
test('bounded damaged multi-page graph preserves full old graph, exact layer hashes and refuses foreign/late mutation',async()=>{
 const {readFile}=await import('node:fs/promises'),lib=await import('pdf-lib'),{appendNativeLogicalRoleImageOperators}=await import('../src/pdf-native-chinese-carrier.mjs'),{joinNativeMultiPageCarrierLayers,joinBoundedReviewedDamagedCarrierLayers}=await import('../src/native-original-resource-preservation.mjs');
 const {source,refs}=await fixture(520),sourceSha=await H(source),parts=[],png=Uint8Array.from(Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=','base64'));
 for(const page of [1,2]){
  const d=await load(source),p=d.getPage(page-1);p.node.set(N('Contents'),d.context.obj([d.context.register(d.context.flateStream('q n Q'))]));const clean=await save(d),v=await load(clean),image=await v.embedPng(png);assert.ok(appendNativeLogicalRoleImageOperators(v,v.getPage(page-1),[{image,x:10,y:10,width:1,height:1}]));const visible=await save(v);parts.push({page,clean,visible,final:visible.slice()});
 }
 const args={source,sourceSha,parts,current:()=>true},bindings=await Promise.all(parts.map(async p=>({pageNumber:p.page,cleanSha:await H(p.clean),visibleSHA:await H(p.visible),finalSha:await H(p.final)})));
 assert.equal(await joinNativeMultiPageCarrierLayers(args),null,'ordinary 512-ref join remains red');
 assert.equal(await joinBoundedReviewedDamagedCarrierLayers({...args,host:{},doc:{fileDigest:sourceSha}}),null,'no caller forged role');
 const code=(await readFile(new URL('../src/native-original-resource-preservation.mjs',import.meta.url),'utf8')).replace(/^import .*;$/gmu,'').replace(/^export /gmu,'');
 const names=['PDFDocument','PDFRawStream','PDFDict','PDFArray','PDFRef','PDFName','PDFNumber','PDFBool','PDFString','PDFHexString','PDFNull','PDFObjectCopier','decodePDFRawStream','drawImage','degrees'],fixed=await import('../src/native-reviewed-fixed-bytes.mjs'),{boundedSourceSHA256}=await import('../src/bounded-source-sha.mjs');
 const kernel=new Function(...names,...Object.keys(fixed),'boundedSourceSHA256',code+'\nreturn joinMultiPageCarrierLayers;')(...names.map(n=>lib[n]),...Object.values(fixed),boundedSourceSHA256);
 const run=(plan,bs=bindings)=>{const deadline=performance.now()+5000;return kernel(plan,()=>performance.now()<deadline,bs);};
 const green=await run(args);assert.ok(green);assert.deepEqual(green.pages,[1,2]);assert.equal(green.paintAuthority,false);assert.equal(await H(green.final),green.finalSha);
 assert.equal(await run({...args,current:()=>false}),null);assert.equal(await run(args,[{...bindings[0],finalSha:'0'.repeat(64)},bindings[1]]),null);
 const bad=await load(parts[1].final);bad.context.lookup(refs.at(-1)).set(N('Ordinal'),bad.context.obj(-1));const altered=await save(bad),badParts=[parts[0],{...parts[1],final:altered}];assert.equal(await run({...args,parts:badParts},[bindings[0],{...bindings[1],finalSha:await H(altered)}]),null,'late original object mutation still refused');
});

test('bounded host lease snapshots before await and rereads genuine host after external current callback, sticky byte drift',async()=>{
 const {readFile}=await import('node:fs/promises'),fixed=await import('../src/native-reviewed-fixed-bytes.mjs'),code=await readFile(new URL('../src/native-original-resource-preservation.mjs',import.meta.url),'utf8'),a=code.indexOf('async function joinReviewedDamagedCarrierLayers('),b=code.indexOf('// A distinct bounded source-only path',a);
 assert.ok(a>=0&&b>a);
 const wrapper=code.slice(a,b).replace('export async function','async function').replace("await import('./native-reviewed-damaged-host.mjs')",'await readHostModule()'),sourceSha='0'.repeat(64);
 const setup=()=>{
  const source=new Uint8Array([1,2,3]),doc={fileDigest:sourceSha},host={},parts=[1,2].map(page=>({page,clean:new Uint8Array([page]),visible:new Uint8Array([page]),final:new Uint8Array([page])})),token={binding:{sourceSha,pageNumber:1}},state={live:true,join:0,read:0,callback:0,copies:0},reader=(h,d,s)=>{state.read++;return state.live&&h===host&&d===doc&&s===source?token:null;},readHostModule=async()=>({readReviewedDamagedHostBoundCarrier:reader,readReviewedDamagedHostBoundCarriers:()=>null});
  const instrumented={...fixed,copyReviewedFixedBytes:value=>{state.copies++;return fixed.copyReviewedFixedBytes(value);}};
  const run=(callback,hook=readHostModule,joinHook=async(_args,_budget,_bindings,snapshot)=>{state.join++;assert.notEqual(snapshot.source,source);assert.notEqual(snapshot.parts[0].clean,parts[0].clean);return {sourceOnly:true};},d=doc)=>new Function(...Object.keys(instrumented),'limit','contentBytes','chunkDeadlineMs','readHostModule','joinMultiPageCarrierLayers',wrapper+'\nreturn joinReviewedDamagedCarrierLayers;')(...Object.values(instrumented),16*1024*1024,65536,5000,hook,joinHook)({host,doc:d,source,sourceSha,parts,current:()=>{state.callback++;return callback();}});
  return {source,doc,host,parts,state,run,readHostModule};
 };
 const good=setup();assert.ok(await good.run(()=>true));assert.equal(good.state.join,1);assert.equal(good.state.copies,7);
 const oversized=setup();oversized.parts[0].clean=new Uint8Array(8*65536+4);assert.equal(await oversized.run(()=>true),null);assert.deepEqual([oversized.state.copies,oversized.state.read,oversized.state.callback,oversized.state.join],[0,0,0,0]);
 const empty=setup();empty.parts[1].visible=new Uint8Array();assert.equal(await empty.run(()=>true),null);assert.deepEqual([empty.state.copies,empty.state.read,empty.state.callback,empty.state.join],[0,0,0,0]);
 const terminal=setup();assert.equal(await terminal.run(()=>{terminal.state.live=false;return true;}),null);assert.equal(terminal.state.join,0);
 const early=setup();assert.equal(await early.run(()=>true,async()=>{early.parts[0].clean[0]=9;return early.readHostModule();}),null);assert.equal(early.state.read,0);
 const cross=setup();assert.equal(await cross.run(()=>true,undefined,undefined,{fileDigest:sourceSha}),null);assert.equal(cross.state.join,0);
 const raw=setup();assert.equal(await raw.run(()=>{raw.parts[0].final[0]=8;return true;}),null);assert.equal(raw.state.join,0);
 const after=setup();assert.equal(await after.run(()=>true,undefined,async(args)=>{after.state.live=false;assert.equal(args.current(),false);after.state.live=true;assert.equal(args.current(),false);return {sourceOnly:true};}),null);
});

test('adaptive optical append permits only exact fresh row images beyond unchanged original graph cap',async()=>{
 const {proveAdaptiveOpticalCarrierPreservation,proveChunkedNativeRoleCarrierPreservation}=await import('../src/native-original-resource-preservation.mjs'),{appendNativeLogicalRoleImageOperators}=await import('../src/pdf-native-chinese-carrier.mjs');
 const f=await fixture(1010),d=await load(f.source);while(d.context.enumerateIndirectObjects().length<1023)d.context.register(d.context.obj({Extra:d.context.enumerateIndirectObjects().length}));
 const clean=await save(d),cleanSha=await H(clean),data=Uint8Array.from(Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=','base64'));
 const append=async mutate=>{const p=await load(clean),rows=[];for(let i=0;i<3;i++)rows.push({image:await p.embedPng(data),x:i*5,y:4,width:3,height:3});assert.ok(appendNativeLogicalRoleImageOperators(p,p.getPage(0),rows));mutate?.(p);return save(p);};
 const visible=await append(),args={clean,cleanSha,candidate:visible,selectedPage:1,opticalRows:3,current:()=>true};
 assert.equal(await proveChunkedNativeRoleCarrierPreservation(args),null,'legacy candidate total cap unchanged');
 const exact=await proveAdaptiveOpticalCarrierPreservation(args);assert.ok(exact);assert.equal(exact.originalRefs,1023);assert.equal(exact.candidateRefs,1028);assert.equal(exact.freshRefs,5);assert.equal(exact.paintAuthority,false);
 assert.equal(await proveAdaptiveOpticalCarrierPreservation({...args,opticalRows:2}),null);
 for(const mutate of [p=>p.context.register(p.context.obj({Unused:1})),p=>p.context.lookup(f.refs.at(-1)).set(N('Ordinal'),p.context.obj(-1)),p=>p.getPage(0).node.Resources().set(N('Foreign'),p.context.obj(1))])assert.equal(await proveAdaptiveOpticalCarrierPreservation({...args,candidate:await append(mutate)}),null);
});

// Real graph proof, independently count WebCrypto submissions. The old
// 2x per-object digest loop fails this resource budget without timing guesses.
test('exact graph hashes each equal canonical pair once in bounded batches and reports a closed first refusal',async t=>{
 const {source,refs}=await fixture(1000),sourceSha=await H(source),b=await candidate(source),native=crypto.subtle.digest.bind(crypto.subtle);
 let active=0,peak=0,calls=0;
 const spy=t.mock.method(crypto.subtle,'digest',async(...args)=>{calls++;active++;peak=Math.max(peak,active);try{return await native(...args);}finally{active--;}});
 const proof=await proveChunkedNativeOriginalResourcePreservation({source,sourceSha,candidate:b,selectedPage:1,current:()=>true});
 assert.ok(proof);assert.ok(calls<80&&calls<=proof.originalRefs+40,'small exact canonical pairs must not dispatch individual WebCrypto jobs');assert.ok(peak>=1&&peak<=32,'remaining digest dispatch bounded; independent raw stream fixture requires actual concurrency');spy.mock.restore();
 const bad=await candidate(source,d=>d.context.lookup(refs.at(-1)).set(N('Ordinal'),d.context.obj(-1))),notes=[];
 assert.equal(await proveChunkedNativeOriginalResourcePreservation({source,sourceSha,candidate:bad,selectedPage:1,current:()=>true,onRefusal:n=>notes.push(n)}),null);
 assert.equal(notes.length,1);assert.equal(notes[0].reason,'original-object-changed');assert.equal(notes[0].phase,'original-objects');assert.ok(Number.isSafeInteger(notes[0].compared)&&Number.isSafeInteger(notes[0].elapsedMs));
});

test('native omission reuses one privately parsed exact original and reopens only the serialized derivative',async t=>{
 const {prepareChunkedNativeOriginalWitness}=await import('../src/native-original-resource-preservation.mjs');
 const {source}=await fixture(1000),sourceSha=await H(source),b=await candidate(source),args={source,sourceSha,candidate:b,selectedPage:1,current:()=>true};
 const baseline=await proveChunkedNativeOriginalResourcePreservation(args);assert.ok(baseline);
 const native=PDFDocument.load.bind(PDFDocument),loads=[];
 const spy=t.mock.method(PDFDocument,'load',async (bytes,options)=>{loads.push({sha:await H(bytes),speed:options?.parseSpeed});return native(bytes,options)});
 const originalWitness=await prepareChunkedNativeOriginalWitness({source,sourceSha,pageNumber:1,current:()=>true});assert.ok(originalWitness?.witness&&originalWitness?.token);
 assert.deepEqual(Reflect.ownKeys(originalWitness.token),[],'parsed original never leaves the module');
 const graph=await proveChunkedNativeOriginalResourcePreservation({...args,originalWitness:originalWitness.token});
 assert.deepEqual(graph,baseline);assert.deepEqual(loads,[{sha:sourceSha,speed:1024},{sha:await H(b),speed:1024}],'one actual source parse and one serialized derivative parse');
 assert.equal(await proveChunkedNativeOriginalResourcePreservation({...args,originalWitness:originalWitness.token}),null,'one-use source witness');
 assert.equal(await proveChunkedNativeOriginalResourcePreservation({...args,originalWitness:{}}),null,'no caller-provided parsed context');
 assert.equal(loads.length,2);
 const second=await prepareChunkedNativeOriginalWitness({source,sourceSha,pageNumber:1,current:()=>true});assert.ok(second);
 const copy=source.slice();source[0]^=1;
 assert.equal(await proveChunkedNativeOriginalResourcePreservation({...args,source:copy,originalWitness:second.token}),null,'private original source lease cannot drift');
 source[0]^=1; assert.equal(await proveChunkedNativeOriginalResourcePreservation({...args,originalWitness:second.token}),null,'observed drift remains refused');
 spy.mock.restore();
});

test('ordinary adaptive omission snapshots fixed source before the first current callback',async()=>{
 const {prepareAdaptiveChunkedDisplayBoundPageOmission}=await import('../src/pdf-native-scoped-omission.mjs');
 const {source}=await fixture(),sourceSha=await H(source),targets=[{scope:[0,0,20,20],original:'Original'}],args={source,sourceSha,pageNumber:1,displayRotation:0,targets,OPS:{},open:()=>{throw Error('unexpected renderer')}};
 let stages=0,calls=0,invalid=source.slice();invalid[0]^=1;
 assert.equal(await prepareAdaptiveChunkedDisplayBoundPageOmission({...args,source:invalid,current:()=>{calls++;invalid[0]^=1;return true;},onStage:()=>stages++}),null);
 assert.equal(calls,1);assert.equal(stages,0,'initial bad source cannot be restored by callback before seal');
 let getter=0;Object.defineProperty(invalid,'length',{get(){getter++;return source.length}});
 assert.equal(await prepareAdaptiveChunkedDisplayBoundPageOmission({...args,source:invalid,current:()=>true}),null);assert.equal(getter,0);
});

test('equal independently charged raw streams reuse one digest and reject any byte change',async t=>{
 const {source}=await fixture(520),doc=await load(source),streams=[];
 for(let i=0;i<300;i++)streams.push(doc.context.register(doc.context.flateStream("q "+i+" 0 m Q")));
 const a=await save(doc),sha=await H(a),b=await candidate(a),native=crypto.subtle.digest.bind(crypto.subtle);let calls=0;
 const spy=t.mock.method(crypto.subtle,'digest',async(...args)=>{calls++;return native(...args)});
 const proof=await proveChunkedNativeOriginalResourcePreservation({source:a,sourceSha:sha,candidate:b,selectedPage:1,current:()=>true});
 assert.ok(proof);assert.ok(calls<proof.originalRefs+streams.length+40,'no duplicate hash for literally equal raw source stream');assert.ok(proof.candidateStreamBytes>proof.originalStreamBytes);
 spy.mock.restore();
 const bad=await candidate(a,d=>d.context.assign(streams.at(-1),d.context.flateStream("q 999 0 m Q"))),notes=[];
 assert.equal(await proveChunkedNativeOriginalResourcePreservation({source:a,sourceSha:sha,candidate:bad,selectedPage:1,current:()=>true,onRefusal:n=>notes.push(n)}),null);
 assert.equal(notes[0]?.reason,'stream-content-changed');assert.equal(notes[0]?.phase,'original-objects');
});

test('original raw stream digests schedule in bounded batches without changing graph signatures',async t=>{
 const {source}=await fixture(520),doc=await load(source),streams=[];
 for(let i=0;i<300;i++)streams.push(doc.context.register(doc.context.flateStream("q "+i+" 0 m Q")));
 const a=await save(doc),sha=await H(a),b=await candidate(a),args={source:a,sourceSha:sha,candidate:b,selectedPage:1,current:()=>true};
 const baseline=await proveChunkedNativeOriginalResourcePreservation(args);assert.ok(baseline);
 const native=crypto.subtle.digest.bind(crypto.subtle);let liveStreams=0,peak=0,count=0;
 const spy=t.mock.method(crypto.subtle,'digest',async(...args)=>{const raw=args[1],stream=raw instanceof Uint8Array&&raw[0]===0x78&&raw[1]===0x9c;if(stream){count++;liveStreams++;peak=Math.max(peak,liveStreams);}try{return await native(...args);}finally{if(stream)liveStreams--;}});
 const proof=await proveChunkedNativeOriginalResourcePreservation(args);assert.deepEqual(proof,baseline);
 assert.ok(count>=300);assert.ok(peak>1&&peak<=32,'raw stream digest batch must be concurrent and bounded');spy.mock.restore();
});

test('bounded local canonical SHA removes per-reference WebCrypto submissions without changing any signature or deadline',async t=>{
 const f=await fixture(1000),doc=await load(f.source);
 while(doc.context.enumerateIndirectObjects().length<1021)doc.context.register(doc.context.obj({Ordinal:doc.context.enumerateIndirectObjects().length}));
 // Include non-ASCII canonical values and one string over the local hash
 // bound so fallback still uses the original UTF-8 WebCrypto path.
 doc.context.register(doc.context.obj({Unicode:PDFHexString.fromText('測試 😀'),Large:PDFHexString.fromText('a'.repeat(20000))}));
 const source=await save(doc),sourceSha=await H(source),b=await candidate(source),args={source,sourceSha,candidate:b,selectedPage:1,current:()=>true};
 const baseline=await proveChunkedNativeOriginalResourcePreservation(args);assert.ok(baseline);assert.equal(baseline.originalRefs,1022);
 const native=crypto.subtle.digest.bind(crypto.subtle);let count=0,largeCanonical=0;
 const spy=t.mock.method(crypto.subtle,'digest',async(...a)=>{count++;if(a[1]?.length>65536&&a[1][0]===91)largeCanonical++;return native(...a);});
 const proof=await proveChunkedNativeOriginalResourcePreservation(args);assert.deepEqual(proof,baseline);assert.equal(largeCanonical,1);
 assert.ok(count<80,'small canonical refs must not each cross the WebCrypto boundary');
 spy.mock.restore();
 const {boundedSourceSHA256}=await import('../src/bounded-source-sha.mjs');
 for(const s of ['', '測試 😀', '["dict",[]]', '"'+ 'a'.repeat(65534)+'"'])assert.equal(boundedSourceSHA256(s),await H(new TextEncoder().encode(s)));
 assert.equal(boundedSourceSHA256('a'.repeat(65537)),null);
 // Deterministic scheduler model, not an empirical browser time claim:
 // charge five clock milliseconds per actual WebCrypto submission, while
 // still computing native SHA. The unchanged 5000ms graph deadline rejects
 // the old per-object dispatch at the exact late-object boundary.
 let clock=0;const clockSpy=t.mock.method(performance,'now',()=>clock);
 const scheduleSpy=t.mock.method(crypto.subtle,'digest',(...a)=>{clock+=5;return native(...a);});
 try{const scheduled=await proveChunkedNativeOriginalResourcePreservation(args);assert.deepEqual(scheduled,baseline);assert.ok(clock<400);}
 finally{scheduleSpy.mock.restore();clockSpy.mock.restore();}
});

test('exact same native witness current function is evaluated once per graph checkpoint, distinct callbacks stay independent',async t=>{
 const {prepareChunkedNativeOriginalWitness}=await import('../src/native-original-resource-preservation.mjs');
 const f=await fixture(1000),doc=await load(f.source);while(doc.context.enumerateIndirectObjects().length<1022)doc.context.register(doc.context.obj({Ordinal:doc.context.enumerateIndirectObjects().length}));
 const source=await save(doc),sourceSha=await H(source),b=await candidate(source),args={source,sourceSha,candidate:b,selectedPage:1};
 let sharedCalls=0,foreignCalls=0,charge=0,clock=0,mutate=null;
 const sameCurrent=()=>{sharedCalls++;clock+=charge;mutate?.();return true;},otherCurrent=()=>{foreignCalls++;return true;};
 const make=async()=>{const w=await prepareChunkedNativeOriginalWitness({source,sourceSha,pageNumber:1,current:sameCurrent});assert.ok(w);sharedCalls=0;foreignCalls=0;clock=0;return w.token;};
 const baseline=await proveChunkedNativeOriginalResourcePreservation({...args,current:()=>true});assert.ok(baseline);assert.equal(baseline.originalRefs,1022);
 const distinct=await proveChunkedNativeOriginalResourcePreservation({...args,current:otherCurrent,originalWitness:await make()});assert.deepEqual(distinct,baseline);assert.ok(foreignCalls>0);assert.equal(sharedCalls,2*foreignCalls);
 const checkpoints=foreignCalls;
 const shared=await proveChunkedNativeOriginalResourcePreservation({...args,current:sameCurrent,originalWitness:await make()});assert.deepEqual(shared,baseline);assert.equal(sharedCalls,checkpoints);
 // Deterministic cost model for exactly the repeated policy, not measured
 // hosted wall time. Keep the production 5s bound.
 const token=await make(),clockSpy=t.mock.method(performance,'now',()=>clock);
 try{charge=400;const result=await proveChunkedNativeOriginalResourcePreservation({...args,current:sameCurrent,originalWitness:token});assert.deepEqual(result,baseline);assert.equal(sharedCalls,checkpoints);assert.ok(clock<5000);}
 finally{charge=0;clockSpy.mock.restore();}
 // Actual graph bytes and genuine one-use witness are still fenced at
 // the last callback; mutation and post-refusal restore cannot be reused.
 const stale=await make();mutate=()=>{if(sharedCalls===checkpoints)b[0]^=1;};
 assert.equal(await proveChunkedNativeOriginalResourcePreservation({...args,current:sameCurrent,originalWitness:stale}),null);mutate=null;b[0]^=1;
 assert.equal(await proveChunkedNativeOriginalResourcePreservation({...args,current:sameCurrent,originalWitness:stale}),null);
 const staleSource=await make();mutate=()=>{if(sharedCalls===checkpoints)source[0]^=1;};
 assert.equal(await proveChunkedNativeOriginalResourcePreservation({...args,current:sameCurrent,originalWitness:staleSource}),null);mutate=null;source[0]^=1;
 assert.equal(await proveChunkedNativeOriginalResourcePreservation({...args,current:sameCurrent,originalWitness:staleSource}),null);
});

test('one-use exact optical graph continuation copies actual image resources without reparsing full clean/visible PDFs',async t=>{
 const {proveAdaptiveOpticalCarrierPreservation,prepareAdaptiveOpticalGraphImageCopies,consumeAdaptiveOpticalGraphImageCopies}=await import('../src/native-original-resource-preservation.mjs'),{appendNativeLogicalRoleImageOperators}=await import('../src/pdf-native-chinese-carrier.mjs');
 const {source:clean}=await fixture(12),cleanSha=await H(clean),doc=await load(clean),data=Uint8Array.from(Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=','base64')),tiles=[{box:[3,4,3.25,4.25],width:1,height:1},{box:[8,4,8.25,4.25],width:1,height:1}],view=[0,0,40,30];
 const rows=[];for(const tile of tiles)rows.push({image:await doc.embedPng(data),x:tile.box[0],y:tile.box[1],width:.25,height:.25});assert.ok(appendNativeLogicalRoleImageOperators(doc,doc.getPage(0),rows));const visible=await save(doc),visibleSha=await H(visible);
 let mutate=false,calls=0;const current=()=>{calls++;if(mutate)visible[0]=0;return true;},args={clean,cleanSha,candidate:visible,selectedPage:1,opticalRows:2,current,captureImageCopies:true},imageArgs={clean,visible,cleanSha,visibleSha,pageNumber:1,tiles,view,current};
 const graph=await proveAdaptiveOpticalCarrierPreservation(args);assert.ok(graph?.originalObjectsPreserved);assert.equal(graph.paintAuthority,false);assert.equal(await prepareAdaptiveOpticalGraphImageCopies({...imageArgs,graph:{...graph}}),null);
 const loadCalls=[],realLoad=PDFDocument.load.bind(PDFDocument),spy=t.mock.method(PDFDocument,'load',async(b,...rest)=>{loadCalls.push(b.length);return realLoad(b,...rest);});
 const token=await prepareAdaptiveOpticalGraphImageCopies({...imageArgs,graph});assert.ok(token);assert.deepEqual(Object.keys(token),[]);assert.equal(await prepareAdaptiveOpticalGraphImageCopies({...imageArgs,graph}),null);
 assert.equal(loadCalls.length,tiles.length,'only isolated actual image PDFs reopened; no clean/visible reparsing');assert.ok(loadCalls.every(n=>n<clean.length&&n<visible.length));
 const copies=await consumeAdaptiveOpticalGraphImageCopies({...imageArgs,token});assert.equal(copies.length,2);assert.equal(loadCalls.length,tiles.length);assert.equal(await consumeAdaptiveOpticalGraphImageCopies({...imageArgs,token}),null);spy.mock.restore();
 for(const b of copies){const one=await load(b);assert.equal(one.getPageCount(),1);assert.equal(one.getPage(0).node.Resources().lookup(N('XObject')).keys().length,1);}
 const wrong=await proveAdaptiveOpticalCarrierPreservation(args);assert.ok(wrong);assert.equal(await prepareAdaptiveOpticalGraphImageCopies({...imageArgs,graph:wrong,visible:visible.slice()}),null);assert.equal(await prepareAdaptiveOpticalGraphImageCopies({...imageArgs,graph:wrong}),null);
 const mismatch=await proveAdaptiveOpticalCarrierPreservation(args);assert.ok(mismatch);assert.equal(await prepareAdaptiveOpticalGraphImageCopies({...imageArgs,graph:mismatch,tiles:[{...tiles[0],box:[4,4,4.25,4.25]},tiles[1]]}),null);
 const stale=await proveAdaptiveOpticalCarrierPreservation(args),staleToken=await prepareAdaptiveOpticalGraphImageCopies({...imageArgs,graph:stale});assert.ok(staleToken);const first=visible[0];mutate=true;assert.equal(await consumeAdaptiveOpticalGraphImageCopies({...imageArgs,token:staleToken}),null);visible[0]=first;mutate=false;assert.equal(await consumeAdaptiveOpticalGraphImageCopies({...imageArgs,token:staleToken}),null);
 const getter=await proveAdaptiveOpticalCarrierPreservation(args);let dispatched=0;const bad={...tiles[0]};Object.defineProperty(bad,'width',{get(){dispatched++;return 1;}});assert.equal(await prepareAdaptiveOpticalGraphImageCopies({...imageArgs,graph:getter,tiles:[bad,tiles[1]]}),null);assert.equal(dispatched,0);assert.ok(calls>0);
});
test('exact bounded parsed/saved scheduler changes no PDF object identities or serialized bytes',async()=>{
 const {source}=await fixture(1010),ordinary=await load(source),count=ordinary.context.enumerateIndirectObjects().length;assert.ok(count>512&&count<=1024);const bounded=await PDFDocument.load(source,{updateMetadata:false,throwOnInvalidObject:true,parseSpeed:1024});assert.equal(bounded.context.enumerateIndirectObjects().length,count);assert.deepEqual(await save(ordinary),await bounded.save({useObjectStreams:false,objectsPerTick:1024}));
});

test('reviewed hidden and clean candidates share one exact private original graph; each full receipt matches independent old proof',async()=>{
 const {prepareReviewedOmissionGraphSession}=await import('../src/native-original-resource-preservation.mjs');
 const {source,refs}=await fixture(20),sourceSha=await H(source),a=await candidate(source),d=await load(source);d.getPage(0).node.set(N('Contents'),d.context.obj([d.context.register(d.context.flateStream('q 0 Tr Q'))]));const b=await save(d);
 const current=()=>true,normal=candidate=>proveNativeOriginalResourcePreservation({source,sourceSha,candidate,selectedPage:1,current});
 const expectedA=await normal(a),expectedB=await normal(b);assert.ok(expectedA&&expectedB);assert.notEqual(expectedA.candidateSHA,expectedB.candidateSHA);
 const session=await prepareReviewedOmissionGraphSession({source,sourceSha,selectedPage:1,current});assert.ok(session);assert.equal(session.originalRefs,expectedA.originalRefs);
 assert.deepEqual(await session.prove(a),expectedA);assert.equal(await session.prove(a),null,'replayed candidate cannot take second slot');assert.deepEqual(await session.prove(b),expectedB);assert.equal(await session.prove(b.slice()),null,'bounded two candidates');
 let live=true;const stale=await prepareReviewedOmissionGraphSession({source,sourceSha,selectedPage:1,current:()=>live});assert.ok(stale);live=false;assert.equal(await stale.prove(a),null);live=true;assert.equal(await stale.prove(a),null);
 const wrong=await candidate(source,x=>x.context.lookup(refs[0]).set(N('Ordinal'),x.context.obj(-1))),held=await prepareReviewedOmissionGraphSession({source,sourceSha,selectedPage:1,current});assert.equal(await held.prove(wrong),null);
 const changedSource=source.slice(),lease=await prepareReviewedOmissionGraphSession({source:changedSource,sourceSha,selectedPage:1,current});changedSource[changedSource.length-1]^=1;assert.equal(await lease.prove(a),null);changedSource[changedSource.length-1]^=1;assert.equal(await lease.prove(a),null);
 const drift=a.slice();let armed=false,mutated=false;const dirty=await prepareReviewedOmissionGraphSession({source,sourceSha,selectedPage:1,current:()=>{if(armed&&!mutated){mutated=true;drift[drift.length-1]^=1;}return true;}});assert.ok(dirty);armed=true;assert.equal(await dirty.prove(drift),null);assert.equal(mutated,true);drift[drift.length-1]^=1;assert.equal(await dirty.prove(drift),null,'observed candidate byte drift cannot retry or silently enter chunk fallback');
 assert.equal(await proveNativeOriginalResourcePreservation({source,sourceSha,candidate:a,selectedPage:1,current,privateOmissionSession:{}}),null);
 const large=await fixture(520),largeSha=await H(large.source),largeCandidate=await candidate(large.source);const largeSession=await prepareReviewedOmissionGraphSession({source:large.source,sourceSha:largeSha,selectedPage:1,current});assert.ok(largeSession);assert.ok(largeSession.originalRefs>512);const largeProof=await largeSession.prove(largeCandidate);assert.ok(largeProof?.originalObjectsPreserved&&largeProof?.nonselectedPagesPreserved);
});
test('actual existing graph byte predicate uses exact intrinsic path only for genuine fixed inputs',async()=>{
 const {readFileSync}=await import('node:fs'),{reviewedFixedBytes,equalReviewedFixedBytes}=await import('../src/native-reviewed-fixed-bytes.mjs');
 const src=readFileSync(new URL('../src/native-original-resource-preservation.mjs',import.meta.url),'utf8'),a=src.indexOf('plainBytes=v=>'),b=src.indexOf('const limit=',a);let calls=0;
 const same=new Function('reviewedFixedBytes','equalReviewedFixedBytes','const '+src.slice(a,b)+'return unchanged;')(reviewedFixedBytes,(x,y)=>{calls++;return equalReviewedFixedBytes(x,y);});
 const x=new Uint8Array(14780000),y=x.slice();assert.ok(same(x,y));assert.equal(calls,1);for(const i of [0,7,123,x.length-1]){y[i]^=1;assert.equal(same(x,y),false);y[i]^=1;}assert.equal(calls,5);
 const odd=new Uint8Array([1,2]),equal=odd.slice();Object.defineProperty(odd,'subarray',{value:()=>{throw Error('unused callback');}});assert.equal(same(odd,equal),true);assert.equal(calls,5);equal[1]^=1;assert.equal(same(odd,equal),false);
});

test('same independently reopened derivative verifies exact selected content and full graph once, distinct candidates remain independent',async t=>{
 const {prepareReviewedOmissionGraphSession}=await import('../src/native-original-resource-preservation.mjs');
 const {readBoundedNativeContentStream}=await import('../src/pdf-native-resource-witness.mjs');
 const {source}=await fixture(20),sourceSha=await H(source),make=async text=>{const d=await load(source);d.getPage(0).node.set(N('Contents'),d.context.obj([d.context.register(d.context.flateStream(text))]));return save(d);};
 const hiddenText='q 3 Tr Q',cleanText='q 0 Tr Q',hidden=await make(hiddenText),clean=await make(cleanText),current=()=>true,args={source,sourceSha,selectedPage:1,current};
 const old=await prepareReviewedOmissionGraphSession(args),fast=await prepareReviewedOmissionGraphSession(args);assert.ok(old&&fast);
 const realLoad=PDFDocument.load.bind(PDFDocument),loads=[],spy=t.mock.method(PDFDocument,'load',async(bytes,...rest)=>{loads.push(await H(bytes));return realLoad(bytes,...rest);});
 const readback=async bytes=>{const d=await PDFDocument.load(bytes,{updateMetadata:false,throwOnInvalidObject:true}),v=d.getPage(0).node.get(N('Contents')),arr=v.asArray(),chunks=[];for(const r of arr)chunks.push(await readBoundedNativeContentStream(d.context.lookup(r)));return chunks.map(b=>Buffer.from(b).toString('latin1')).join('');};
 try{
  for(const [bytes,text] of [[hidden,hiddenText],[clean,cleanText]]){
   loads.length=0;assert.equal(await readback(bytes),text);const prior=await old.prove(bytes);assert.ok(prior);assert.equal(loads.length,2);assert.equal(loads[0],loads[1]);assert.equal(loads[0],await H(bytes));
   loads.length=0;const next=await fast.prove(bytes,text);assert.deepEqual(next,prior);assert.equal(loads.length,1);assert.equal(loads[0],await H(bytes));
  }
  const wrong=await prepareReviewedOmissionGraphSession(args);loads.length=0;assert.equal(await wrong.prove(hidden,'q 9 Tr Q'),null);assert.equal(loads.length,1);assert.equal(await wrong.prove(hidden,hiddenText),null);assert.ok(await wrong.prove(clean,cleanText));
  const dirty=hidden.slice();let armed=false;const stale=await prepareReviewedOmissionGraphSession({...args,current:()=>{if(armed){armed=false;dirty[0]^=1;}return true;}});assert.ok(stale);armed=true;assert.equal(await stale.prove(dirty,hiddenText),null);dirty[0]^=1;assert.equal(await stale.prove(dirty,hiddenText),null);
 }finally{spy.mock.restore();}
});

test('exact original stream and canonical graph cache retains normal receipt, hashes only fresh values and refuses changed original bytes',async t=>{
 const {prepareReviewedOmissionGraphSession}=await import('../src/native-original-resource-preservation.mjs');
 const initial=await fixture(20),d=await load(initial.source),rawRef=d.context.register(d.context.stream(Uint8Array.from({length:12345},(_,i)=>i%251))),source=await save(d),sourceSha=await H(source),make=async (text,mutate)=>{const c=await load(source);c.getPage(0).node.set(N('Contents'),c.context.obj([c.context.register(c.context.flateStream(text))]));mutate?.(c);return save(c);};
 const hidden=await make('q 3 Tr Q'),clean=await make('q 0 Tr Q'),args={source,sourceSha,selectedPage:1,current:()=>true},priorHidden=await proveNativeOriginalResourcePreservation({...args,candidate:hidden}),priorClean=await proveNativeOriginalResourcePreservation({...args,candidate:clean});assert.ok(priorHidden&&priorClean);
 const session=await prepareReviewedOmissionGraphSession(args);assert.ok(session);const digest=crypto.subtle.digest.bind(crypto.subtle);let calls=0,hashBytes=0;
 const spy=t.mock.method(crypto.subtle,'digest',(alg,buf)=>{calls++;hashBytes+=buf.byteLength;return digest(alg,buf);});
 try{assert.deepEqual(await session.prove(hidden,'q 3 Tr Q'),priorHidden);assert.deepEqual(await session.prove(clean,'q 0 Tr Q'),priorClean);assert.equal(calls,8);assert.ok(hashBytes>hidden.length+clean.length);}
 finally{spy.mock.restore();}
 const wrongRaw=await make('q 0 Tr Q',c=>{c.context.lookup(rawRef).getContents()[9]^=1;}),wrongCanonical=await make('q 0 Tr Q',c=>{c.context.lookup(initial.refs[0]).set(N('Ordinal'),c.context.obj(-1));});
 const held=await prepareReviewedOmissionGraphSession(args);assert.equal(await held.prove(wrongRaw,'q 0 Tr Q'),null);assert.equal(await held.prove(wrongCanonical,'q 0 Tr Q'),null);
});


test('private initial PDF-lib writer consumed once for actual hidden derivative; exact new graph and independent clean parity',async t=>{
 const {readFile}=await import('node:fs/promises'),{PDFArray,PDFRawStream}=await import('pdf-lib'),{readBoundedNativeContentStream}=await import('../src/pdf-native-resource-witness.mjs'),{prepareReviewedOmissionGraphSession}=await import('../src/native-original-resource-preservation.mjs'),{equalReviewedFixedBytes}=await import('../src/native-reviewed-fixed-bytes.mjs');
 const sourceCode=await readFile(new URL('../src/native-logical-role-page-omission.mjs',import.meta.url),'utf8'),start=sourceCode.indexOf('async function content('),end=sourceCode.indexOf('async function inspect(',start),dep={PDFDocument,PDFArray,PDFRef,PDFRawStream,N,MAX_CONTENT:65536,raw:b=>Buffer.from(b).toString('latin1'),bytes:s=>Uint8Array.from(s,c=>c.charCodeAt(0)),readBoundedNativeContentStream,proveBoundedNativePageGraphPreservation};
 const {content,stage,captureOriginalOmissionWriter}=new Function(...Object.keys(dep),sourceCode.slice(start,end)+'\nreturn {content,stage,captureOriginalOmissionWriter};')(...Object.values(dep));
 const root=await fixture(0),d=await load(root.source);
 // Actual representative bounded source, no manual or source-derived material.
 for(let n=0;n<40;n++)d.context.register(d.context.stream(Uint8Array.from({length:368000},(_,i)=>(i+n)%251)));
 while(d.context.enumerateIndirectObjects().length<457)d.context.register(d.context.obj({Ordinal:d.context.enumerateIndirectObjects().length}));
 const source=await save(d),sourceSha=await H(source),current=()=>true,args={source,sourceSha,selectedPage:1,current},oldGraph=await prepareReviewedOmissionGraphSession(args),newGraph=await prepareReviewedOmissionGraphSession(args);assert.ok(oldGraph&&newGraph);assert.equal(oldGraph.originalRefs,457);
 const oldDoc=await load(source),oldContent=await content(oldDoc,1),newDoc=await load(source),newContent=await content(newDoc,1);assert.equal(oldContent.text,'q Q');assert.equal(newContent.text,oldContent.text);
 const common={sealed:source,pageNumber:1,sourceSha,live:current,expectedText:newContent.text},hidden={...common,edits:[{from:2,to:3,value:'3 Tr Q'}]},clean={...common,edits:[{from:2,to:3,value:'n Q'}]},writer=captureOriginalOmissionWriter({...common,doc:newDoc,c:newContent});
 const original=PDFDocument.load.bind(PDFDocument);let loads=0;const spy=t.mock.method(PDFDocument,'load',async(...a)=>{loads++;return original(...a);});
 try{
  const a=performance.now(),old=await stage({...hidden,graphSession:oldGraph}),oldMs=performance.now()-a;assert.ok(old);assert.equal(loads,2);loads=0;
  const phases=[];assert.equal(await stage({...hidden,sealed:source.slice(),graphSession:newGraph,originalWriter:writer}),null);assert.equal(await stage({...hidden,graphSession:newGraph,originalWriter:{}}),null);assert.equal(loads,0);
  const b=performance.now(),fast=await stage({...hidden,graphSession:newGraph,originalWriter:writer,onWriteStage:s=>phases.push(s)}),newMs=performance.now()-b;assert.ok(fast);assert.equal(loads,1);assert.deepEqual(fast,old);assert.deepEqual(phases,['omission-hidden-writer-reused','omission-hidden-written']);
  assert.equal(await stage({...hidden,graphSession:newGraph,originalWriter:writer}),null);assert.equal(loads,1);
  const oldClean=await stage({...clean,graphSession:oldGraph}),newClean=await stage({...clean,graphSession:newGraph});assert.ok(oldClean);assert.deepEqual(oldClean,newClean);assert.equal(loads,5);assert.notDeepEqual(old.bytes,oldClean.bytes);
  const mutable=source.slice(),snapshot=mutable.slice(),foreignDoc=await load(mutable),foreignContent=await content(foreignDoc,1);let valid=true;const live=()=>valid=valid&&equalReviewedFixedBytes(mutable,snapshot),foreignWriter=captureOriginalOmissionWriter({sealed:mutable,pageNumber:1,sourceSha,live,doc:foreignDoc,c:foreignContent});mutable[mutable.length-1]^=1;
  assert.equal(await stage({...hidden,sealed:mutable,live,originalWriter:foreignWriter}),null);mutable[mutable.length-1]^=1;assert.equal(await stage({...hidden,sealed:mutable,live,originalWriter:foreignWriter}),null);
  console.info('Actual representative original bytes/refs, hidden loads 2→1, ms',source.length,oldGraph.originalRefs,Math.round(oldMs),Math.round(newMs));
 }finally{spy.mock.restore();}
});

test('optical append exact canonical pair reuses raw stream digest, preserves old manifest/closure and actual clean count',async t=>{
 const {proveAdaptiveOpticalCarrierPreservation,proveChunkedNativeRoleCarrierPreservation}=await import('../src/native-original-resource-preservation.mjs'),{appendNativeLogicalRoleImageOperators}=await import('../src/pdf-native-chinese-carrier.mjs');
 const f=await fixture(600),d=await load(f.source),streams=[];for(let i=0;i<16;i++)streams.push(d.context.register(d.context.flateStream('q '+i+' 0 0 cm Q')));
 const clean=await save(d),cleanSha=await H(clean),cleanRefCount=d.context.enumerateIndirectObjects().length,data=Uint8Array.from(Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=','base64'));
 const append=async mutate=>{const p=await load(clean),image=await p.embedPng(data);assert.ok(appendNativeLogicalRoleImageOperators(p,p.getPage(0),[{image,x:4,y:4,width:3,height:3}]));mutate?.(p);return save(p);};
 const visible=await append(),args={clean,cleanSha,candidate:visible,selectedPage:1,opticalRows:1,current:()=>true};
 const native=crypto.subtle.digest.bind(crypto.subtle);let calls=0;const spy=t.mock.method(crypto.subtle,'digest',async (...args)=>{calls++;return native(...args);});
 const old=await proveChunkedNativeRoleCarrierPreservation(args);assert.ok(old,'unchanged independent legacy manifest');const originalCalls=calls;calls=0;
 const exact=await proveAdaptiveOpticalCarrierPreservation({...args,cleanRefCount});spy.mock.restore();assert.deepEqual(exact,old);assert.ok(calls<originalCalls,'paired exact graph digests avoid prior repeated work: '+calls+' vs '+originalCalls);
 const reasons=[];assert.equal(await proveAdaptiveOpticalCarrierPreservation({...args,cleanRefCount:cleanRefCount-1,onRefusal:r=>reasons.push(r)}),null);assert.deepEqual(reasons,[{phase:'inventory',reason:'held'}]);
 const bad=await append(p=>p.context.assign(streams[5],p.context.flateStream('q 999 0 0 cm Q')));reasons.length=0;assert.equal(await proveAdaptiveOpticalCarrierPreservation({...args,candidate:bad,cleanRefCount,onRefusal:r=>reasons.push(r)}),null);assert.deepEqual(reasons,[{phase:'original-objects',reason:'held'}]);
 let clock=0;const clockSpy=t.mock.method(performance,'now',()=>clock);reasons.length=0;
 try{assert.deepEqual(await proveAdaptiveOpticalCarrierPreservation({...args,cleanRefCount,current:()=>{clock=5001;return true;},onRefusal:r=>reasons.push(r)}),exact);assert.deepEqual(reasons,[]);
  clock=0;let terminalCalls=0;assert.ok(await proveAdaptiveOpticalCarrierPreservation({...args,cleanRefCount,current:()=>{terminalCalls++;return true;}}));assert.ok(terminalCalls>2);
  let late=0;reasons.length=0;assert.equal(await proveAdaptiveOpticalCarrierPreservation({...args,cleanRefCount,current:()=>++late!==terminalCalls,onRefusal:r=>reasons.push(r)}),null);assert.ok(reasons.length>0);
 }finally{clockSpy.mock.restore();}
 const small=await fixture(10),derivative=await candidate(small.source),g=await proveNativeOriginalResourcePreservation({source:small.source,sourceSha:await H(small.source),candidate:derivative,selectedPage:1,current:()=>true});assert.ok(g);assert.equal(g.candidateRefs,(await load(derivative)).context.enumerateIndirectObjects().length);
});

test('current owned source graph session compares every actual object, regardless of previous page/ref/stream ceiling',async()=>{
 const {prepareReviewedOmissionGraphSession,prepareReviewedAuthoredRoleGraphSession}=await import('../src/native-original-resource-preservation.mjs');
 const {appendNativeLogicalRoleImageOperators}=await import('../src/pdf-native-chinese-carrier.mjs');
 const f=await fixture(530),d=await load(f.source);
 for(let i=2;i<25;i++){const page=d.addPage([40,30]);page.node.set(N('Contents'),d.context.obj([d.context.register(d.context.flateStream('q Q'))]));page.node.set(N('Resources'),d.context.obj({Font:{}}));}
 d.context.register(d.context.stream(new Uint8Array(512*1024+1)));
 const source=await save(d),sourceSha=await H(source),current=()=>true;
 const omission=await prepareReviewedOmissionGraphSession({source,sourceSha,selectedPage:25,current});assert.ok(omission);
 const edited=await load(source);edited.getPage(24).node.set(N('Contents'),edited.context.obj([edited.context.register(edited.context.flateStream('q n Q'))]));
 const clean=await save(edited),proof=await omission.prove(clean,'q n Q');assert.ok(proof);assert.equal(proof.selectedContentReferencesChanged,1);assert.equal(proof.nonselectedPages,24);
 const foreign=await load(clean);foreign.getPage(0).setCropBox(1,1,20,20);assert.equal(await omission.prove(await save(foreign),'q n Q'),null);
 const cleanSha=await H(clean),role=await prepareReviewedAuthoredRoleGraphSession({clean,cleanSha,selectedPage:25,current});assert.ok(role);
 const visible=await load(clean),png=Uint8Array.from(Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=','base64')),image=await visible.embedPng(png);
 assert.ok(appendNativeLogicalRoleImageOperators(visible,visible.getPage(24),[{image,x:10,y:10,width:1,height:1}]));
 const candidate=await save(visible);assert.ok(await role.prove(candidate));
 const stale=await load(candidate);stale.context.lookup(f.refs[0]).set(N('Ordinal'),stale.context.obj(-1));assert.equal(await role.prove(await save(stale)),null);
});

test('actual optical append keeps a complete current large graph and every source-owned image without old ref/row gates',async()=>{
 const {proveAdaptiveOpticalCarrierPreservation}=await import('../src/native-original-resource-preservation.mjs');
 const {appendNativeLogicalRoleImageOperators}=await import('../src/pdf-native-chinese-carrier.mjs');
 const f=await fixture(1100),d=await load(f.source);
 for(let i=2;i<25;i++){const p=d.addPage([200,30]);p.node.set(N('Contents'),d.context.obj([d.context.register(d.context.flateStream('q Q'))]));p.node.set(N('Resources'),d.context.obj({Font:{}}));}
 const clean=await save(d),cleanSha=await H(clean),x=await load(clean),png=Uint8Array.from(Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=','base64')),rows=[];
 for(let i=0;i<26;i++)rows.push({image:await x.embedPng(png),x:i*3,y:4,width:1,height:1});
 assert.ok(appendNativeLogicalRoleImageOperators(x,x.getPage(24),rows));const candidate=await save(x);
 const args={clean,cleanSha,candidate,selectedPage:25,opticalRows:26,current:()=>true};
 const proof=await proveAdaptiveOpticalCarrierPreservation(args);assert.ok(proof);assert.ok(proof.originalRefs>1024);assert.equal(proof.nonselectedPages,24);
 assert.equal(await proveAdaptiveOpticalCarrierPreservation({...args,opticalRows:25}),null);
 const changed=await load(candidate);changed.context.lookup(f.refs[0]).set(N('Ordinal'),changed.context.obj(-1));
 assert.equal(await proveAdaptiveOpticalCarrierPreservation({...args,candidate:await save(changed)}),null);
});

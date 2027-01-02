import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {atomicPrimaryDeltaEvidence,proveAtomicPrimaryHostRenderScale,atomicPrimaryOutlineOpen} from '../src/pdf-native-display-replacement.mjs';
import {atomicPrimaryHostRasterEvidence,atomicPrimaryHostStage} from '../src/pdf-native-atomic-primary-wire.mjs';
const scopes=[[1,1,13,13],[17,1,29,13]],frame=()=>({w:32,h:16,pixels:new Uint8ClampedArray(32*16*4).fill(255),point:(x,y)=>[x,y]});
const copy=x=>({...x,pixels:x.pixels.slice()});
function ink(f,x,y,w=4,h=5,color=[0,0,0]){for(let Y=y;Y<y+h;Y++)for(let X=x;X<x+w;X++){const p=(Y*f.w+X)*4;f.pixels.set(color,p);}}
function fixtures(){const original=frame(),clean=frame(),candidate=frame();for(const x of [2,18]){ink(original,x,2);ink(candidate,x+5,7);}return {outlineOriginal:original,outlineClean:clean,outlineCandidate:candidate,defaultOriginal:copy(original),defaultClean:copy(clean),defaultCandidate:copy(candidate),scopes};}
test('held ordinary intermediate alone cannot erase an independently exact actual ordinary candidate and controlled source proof',()=>{
 const f=fixtures();ink(f.defaultClean,0,0,1,1);
 const prior=atomicPrimaryDeltaEvidence(f.defaultOriginal,f.defaultClean,scopes);assert.equal(prior.state,'foreign');assert.equal(prior.outside,1);assert.deepEqual(prior.owned,[20,20]);
 const actual=atomicPrimaryDeltaEvidence(f.defaultOriginal,f.defaultCandidate,scopes);assert.deepEqual(actual,{state:'pass',outside:0,shared:0,owned:[40,40]});
 assert.equal(proveAtomicPrimaryHostRenderScale(f),'pass');
});
test('default candidate exterior or insufficient neutral source removal/target ink never borrows controlled proof',()=>{
 for(const [mutate,expected] of [
  [f=>ink(f.defaultCandidate,0,0,1,1),'default-final'],
  [f=>{f.defaultCandidate=copy(f.outlineClean);},'default-ink'],
  [f=>{f.defaultCandidate=copy(f.outlineOriginal);for(const x of [2,18])ink(f.defaultCandidate,x+5,7);},'default-ink'],
  [f=>ink(f.defaultCandidate,2,2,1,1,[244,0,0]),'default-ink'],
  [f=>ink(f.outlineClean,0,0,1,1),'omission'],
  [f=>ink(f.outlineCandidate,0,0,1,1),'foreground'],
  [f=>{f.outlineCandidate=copy(f.outlineClean);},'foreground'],
 ]){const f=fixtures();mutate(f);assert.equal(proveAtomicPrimaryHostRenderScale(f),expected);}
});
test('ordinary renderer stays unmodified and only outline proof forces explicit glyph-path option',()=>{
 const calls=[],open=(data,opts)=>{calls.push(opts);return {data,opts};},bytes=new Uint8Array([1,2,3]),extra={disableFontFace:false,marker:'source-only'};
 open(bytes,extra);const outline=atomicPrimaryOutlineOpen(open);const r=outline(bytes,extra);
 assert.deepEqual(calls,[{disableFontFace:false,marker:'source-only'},{disableFontFace:true,marker:'source-only'}]);assert.equal(r.data,bytes);assert.equal(extra.disableFontFace,false);
});
test('typed raster diagnostic contains counts only and rejects impossible or accessor payloads',()=>{
 const f=fixtures();ink(f.defaultClean,0,0,1,1);const a=atomicPrimaryDeltaEvidence(f.defaultOriginal,f.defaultClean,scopes),b=atomicPrimaryDeltaEvidence(f.defaultOriginal,f.defaultCandidate,scopes);
 const evidence=[1,1.5].map(scale=>({scale,defaultOmission:a,defaultCandidate:b}));assert.deepEqual(atomicPrimaryHostRasterEvidence(evidence),evidence);
 for(const mutate of [x=>x[0].defaultCandidate.state='foreign',x=>x[0].defaultOmission.outside=0,x=>x[0].defaultCandidate.owned[0]=0,x=>x[1].defaultCandidate.owned[0]=2_000_000,x=>x[0].defaultOmission.raw='no',x=>x[0].scale=3,x=>x.reverse()]){const x=structuredClone(evidence);mutate(x);assert.equal(atomicPrimaryHostRasterEvidence(x),null);}
 let calls=0;const v=structuredClone(evidence);Object.defineProperty(v[0].defaultOmission,'outside',{get(){calls++;return 1;},enumerable:true});assert.equal(atomicPrimaryHostRasterEvidence(v),null);assert.equal(calls,0);
 assert.equal(atomicPrimaryHostStage('host-default-final-pixels-one-held'),'host-default-final-pixels-one-held');assert.equal(atomicPrimaryHostStage('host-outline-clean-render-held'),'host-outline-clean-render-held');assert.equal(atomicPrimaryHostStage('foreign pixels raw'),'unknown');
});
test('actual application retains normal window Preview and final Save proof gates and mandatory both lanes',async()=>{
 const [layout,src,runner,wf]=await Promise.all(['../src/layout.mjs','../src/pdf-native-display-replacement.mjs','./public-technical-phrase-browser.mjs','../.github/workflows/verify.yml'].map(p=>readFile(new URL(p,import.meta.url),'utf8')));
 const start=layout.indexOf('export const pipePDF=()=>('),end=layout.indexOf(';',start);assert.ok(start>=0&&end>start);
 const EmbeddedPdfBinaryData=Object.freeze({embeddedOnly:true}),pipe=new Function('EmbeddedPdfBinaryData',layout.slice(start,end).replace('export const','const')+';return pipePDF();')(EmbeddedPdfBinaryData);
 assert.equal(pipe.isEvalSupported,false);assert.equal(pipe.useWasm,true);assert.equal(pipe.useWorkerFetch,false);assert.equal(pipe.BinaryDataFactory,EmbeddedPdfBinaryData);
 // Retain the shared native decoder route instead of optional browser
 // ImageDecoder support; all independent native host/Save gates below remain.
 assert.equal(pipe.isImageDecoderSupported,false);assert.equal(pipe.useSystemFonts,true);assert.equal(pipe.stopAtErrors,true);
 assert.match(layout,/verifyAtomicPrimaryNativeHostCandidate\(\{source:current\.slice\(\),sourceSha,request:atomicStart\.bound\.request,candidate:bytes,receipt,open:\(data,extra=\{\}\)=>pdfjs\.getDocument\(\{\.\.\.pipePDF\(\),\.\.\.extra,data\}\)/u);
 assert.match(src,/const outline=atomicPrimaryOutlineOpen\(open\)/u);
 assert.match(src,/ordinaryCandidate=await readPage\(open,candidate,request\.pageNumber,createCanvas,signal\)/u);
 assert.match(layout,/await originalPage\.render\(\{canvas:before,viewport:canvasViewport,background:'white'\}\)\.promise/u);
 assert.match(layout,/verifyDisplayNativeAfterPaint\(\{candidate:payload,output,pageNumber:p\.page/u);
 assert.match(runner,/for\(const dpi of \[144,216\]\)/u);assert.match(runner,/atomic independent saved protected exterior halo/u);
 assert.match(wf,/native-atomic-primary-ordinary, native-atomic-primary-sop/u);
});

import {proveAtomicDefaultSourceRemoval} from '../src/pdf-native-atomic-removal-proof.mjs';
function visibilityFixture(){
 const f=fixtures(),a=f.defaultOriginal,b=f.defaultClean,c=f.defaultCandidate;
 // Source authored black but normal rasterization yields chromatic subpixel
 // antialiasing. The isolated visibility omission independently removes it.
 ink(a,2,2,2,2,[20,40,60]);ink(a,0,3,1,2,[30,80,110]);ink(a,16,3,1,1,[20,80,100]);
 const isolated=[copy(a),copy(a)];ink(isolated[0],2,2,4,5,[255,255,255]);ink(isolated[0],0,3,1,2,[255,255,255]);ink(isolated[1],18,2,4,5,[255,255,255]);ink(isolated[1],16,3,1,1,[255,255,255]);
 return {f,args:{original:a,clean:b,candidate:c,isolated,scopes,protectedSource:[],allowFringe:true}};
}
test('exact selected source-only left fringe and chromatic source removal are independently bound, not target paint',()=>{
 const {f,args}=visibilityFixture();
 assert.equal(proveAtomicPrimaryHostRenderScale(f),'default-final');
 assert.deepEqual(proveAtomicDefaultSourceRemoval(args),{fringe:[2,1],sourceChroma:7,unexplainedExterior:0});
});
test('source removal never admits unexplained, foreign, protected, alpha or colored candidate pixels',()=>{
 const cases=[
  a=>ink(a.isolated[0],0,3,1,1,[10,20,30]),
  a=>ink(a.isolated[1],0,3,1,1,[255,255,255]),
  a=>ink(a.isolated[0],31,15,1,1),
  a=>ink(a.candidate,0,3,1,1),
  a=>ink(a.candidate,31,15,1,1),
  a=>{a.protectedSource=[[0,3,1,5]];},
  a=>{a.allowFringe=false;},
  a=>{a.original.pixels[(3*32)*4+3]=254;},
  a=>ink(a.clean,2,2,1,1,[255,250,255]),
  a=>ink(a.clean,2,2,1,1,[230,230,230]),
  a=>ink(a.candidate,7,7,1,1,[0,40,0]),
  a=>{a.isolated[0].point=(x,y)=>[x+1,y];},
  a=>{a.candidate=copy(a.clean);},
  a=>{a.isolated[0]=copy(a.original);},
  a=>{ink(a.original,15,3,1,1);ink(a.isolated[1],15,3,1,1,[255,255,255]);},
 ];
 for(const mutate of cases){const {args}=visibilityFixture();mutate(args);assert.equal(proveAtomicDefaultSourceRemoval(args),null);}
});
test('source-only fringe typed diagnostic must conserve exact exterior and cannot authorize target paint',()=>{
 const {args}=visibilityFixture(),e=proveAtomicDefaultSourceRemoval(args);
 const d={scale:1,defaultOmission:atomicPrimaryDeltaEvidence(args.original,args.clean,scopes),defaultCandidate:atomicPrimaryDeltaEvidence(args.original,args.candidate,scopes),sourceRemoval:e};
 const f=fixtures(),second={scale:1.5,defaultOmission:atomicPrimaryDeltaEvidence(f.defaultOriginal,f.defaultClean,scopes),defaultCandidate:atomicPrimaryDeltaEvidence(f.defaultOriginal,f.defaultCandidate,scopes)};
 assert.deepEqual(atomicPrimaryHostRasterEvidence([d,second]),[d,second]);
 for(const mutate of [x=>x[0].sourceRemoval.fringe[0]++,x=>x[0].sourceRemoval.unexplainedExterior=1,x=>x[0].sourceRemoval.sourceChroma=2_000_000,x=>x[0].sourceRemoval.raw='no',x=>x[0].sourceRemoval.fringe.pop()]){const v=structuredClone([d,second]);mutate(v);assert.equal(atomicPrimaryHostRasterEvidence(v),null);}
});

test('RIT current preview failure reports the first typed independent exterior reason, never arbitrary source text',async()=>{
 const {atomicIndependentRasterFailure}=await import('./atomic-preview-failure-summary.mjs');
 const f=fixtures(),a=atomicPrimaryDeltaEvidence(f.defaultOriginal,f.defaultClean,scopes),b=atomicPrimaryDeltaEvidence(f.defaultOriginal,f.defaultCandidate,scopes),valid=[1,1.5].map(scale=>({scale,defaultOmission:a,defaultCandidate:b}));
 const cases=[
  [null,'diagnostic-missing'],
  [{},'host-stage-missing'],
  [{hostStage:'private source string',rasterEvidence:valid},'host-stage-not-proved'],
  [{hostStage:'host-proved'},'raster-evidence-missing'],
  [{hostStage:'host-proved',rasterEvidence:[valid[0]]},'raster-evidence-invalid'],
  [{hostStage:'host-proved',rasterEvidence:[{...valid[0],defaultCandidate:{state:'shared',outside:0,shared:1,owned:[40,40]}},valid[1]]},'candidate-shared'],
  [{hostStage:'host-proved',rasterEvidence:[valid[0],{...valid[1],defaultCandidate:{state:'foreign',outside:1,shared:0,owned:[40,40]}}]},'candidate-exterior-unproved'],
  [{hostStage:'host-proved',rasterEvidence:[{...valid[0],defaultCandidate:{state:'ink-count',outside:0,shared:0,owned:[0,40]}},valid[1]]},'candidate-ink-unproved'],
 ];
 for(const [diag,reason] of cases){const summary=atomicIndependentRasterFailure(diag);assert.equal(summary.case,'atomic-independent-renderer-exterior');assert.equal(summary.page,7);assert.equal(summary.actual.reason,reason);assert.doesNotMatch(JSON.stringify(summary),/private source string/);}
 const summary=atomicIndependentRasterFailure(cases.find(([,reason])=>reason==='candidate-exterior-unproved')[0]);assert.deepEqual(summary.actual,{reason:'candidate-exterior-unproved',hostStage:'host-proved',scale:1.5,state:'foreign',outside:1,shared:0});
 assert.equal(atomicIndependentRasterFailure({hostStage:'host-proved',rasterEvidence:valid}),null);
 const {args}=visibilityFixture(),fringe={scale:1,defaultOmission:atomicPrimaryDeltaEvidence(args.original,args.clean,scopes),defaultCandidate:atomicPrimaryDeltaEvidence(args.original,args.candidate,scopes),sourceRemoval:proveAtomicDefaultSourceRemoval(args)};
 assert.equal(atomicIndependentRasterFailure({hostStage:'host-proved',rasterEvidence:[fringe,valid[1]]}),null,'existing independently attributed source-only exterior remains accepted');
 const runner=await readFile(new URL('./public-technical-phrase-browser.mjs',import.meta.url),'utf8');assert.match(runner,/if\(!independentlyProved\)firstVisualFailure=atomicIndependentRasterFailure\(actualDiagnostic\);\s+need\(independentlyProved,'atomic independent actual ordinary renderer exterior evidence'\);/u);
});

test('atomic preview wait exposes only closed browser error category and latest matching live host stage',async()=>{
 const {atomicPreviewWaitFailure}=await import('./atomic-preview-failure-summary.mjs');
 const stages=[
  {page:7,ticket:2,phase:'ui-layout-atomic-proof-host-source-plan'},
  {page:7,ticket:2,phase:'ui-layout-atomic-proof-host-carrier-plan'},
  {page:3,ticket:4,phase:'ui-layout-atomic-proof-host-font-fit'},
  {page:7,ticket:1,phase:'ui-layout-atomic-proof-host-proved'},
  {page:7,ticket:2,phase:'ui-layout-atomic-proof-private source string'}
 ];
 for(const [error,state,category] of [
  [new Error('Execution context was destroyed, most likely because of a navigation, private source string'),{},'execution-context-destroyed'],
  [new Error('Frame was detached, private source string'),{},'frame-detached'],
  [new Error('Target page, context or browser has been closed'),{},'target-closed'],
  [new Error('private source string'),{crashed:true},'page-crash'],
  [new Error('private source string'),{frameDetached:true},'frame-detached'],
  [new Error('Evaluation failed: private source string'),{},'evaluation-failed'],
  [Object.assign(new Error('private source string'),{name:'TimeoutError'}),{},'timeout'],
  [new Error('private source string'),{},'other-runtime-error']
 ]){
  const r=atomicPreviewWaitFailure({error,phase:'wait-current-preview',stages,state});assert.deepEqual(r,{case:'atomic-preview-stage',page:7,phase:'wait-current-preview',reason:category,lastHostStage:'host-carrier-plan',ticket:2});assert.doesNotMatch(JSON.stringify(r),/private source string/);
 }
});

test('authenticated per-owner source and target ink is independent of raster pixel count',()=>{
 const original=frame(),clean=frame(),candidate=frame();
 for(const x of [2,18]){ink(original,x,2,1,2);ink(candidate,x+5,7,1,2);}
 const f={outlineOriginal:original,outlineClean:clean,outlineCandidate:candidate,defaultOriginal:copy(original),defaultClean:copy(clean),defaultCandidate:copy(candidate),scopes};
 const a=atomicPrimaryDeltaEvidence(original,clean,scopes),b=atomicPrimaryDeltaEvidence(original,candidate,scopes);
 assert.deepEqual(a,{state:'pass',outside:0,shared:0,owned:[2,2]});
 assert.deepEqual(b,{state:'pass',outside:0,shared:0,owned:[4,4]});
 assert.equal(proveAtomicPrimaryHostRenderScale(f),'pass');
 assert.ok(atomicPrimaryHostRasterEvidence([1,1.5].map(scale=>({scale,defaultOmission:a,defaultCandidate:b}))));
 const foreign=copy(candidate);ink(foreign,0,0,1,1);assert.equal(proveAtomicPrimaryHostRenderScale({...f,defaultCandidate:foreign}),'default-final');
 const one=copy(clean);ink(one,7,7,1,2);assert.equal(proveAtomicPrimaryHostRenderScale({...f,outlineCandidate:one}),'foreground');
 assert.equal(proveAtomicPrimaryHostRenderScale({...f,defaultCandidate:copy(original)}),'default-final');
});

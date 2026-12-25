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
 for(const mutate of [x=>x[0].defaultCandidate.state='foreign',x=>x[0].defaultOmission.outside=0,x=>x[0].defaultCandidate.owned[0]=1,x=>x[1].defaultCandidate.owned[0]=2_000_000,x=>x[0].defaultOmission.raw='no',x=>x[0].scale=3,x=>x.reverse()]){const x=structuredClone(evidence);mutate(x);assert.equal(atomicPrimaryHostRasterEvidence(x),null);}
 let calls=0;const v=structuredClone(evidence);Object.defineProperty(v[0].defaultOmission,'outside',{get(){calls++;return 1;},enumerable:true});assert.equal(atomicPrimaryHostRasterEvidence(v),null);assert.equal(calls,0);
 assert.equal(atomicPrimaryHostStage('host-default-final-pixels-one-held'),'host-default-final-pixels-one-held');assert.equal(atomicPrimaryHostStage('host-outline-clean-render-held'),'host-outline-clean-render-held');assert.equal(atomicPrimaryHostStage('foreign pixels raw'),'unknown');
});
test('actual application retains normal window Preview and final Save proof gates and mandatory both lanes',async()=>{
 const [layout,src,runner,wf]=await Promise.all(['../src/layout.mjs','../src/pdf-native-display-replacement.mjs','./public-technical-phrase-browser.mjs','../.github/workflows/verify.yml'].map(p=>readFile(new URL(p,import.meta.url),'utf8')));
 assert.match(layout,/export const pipePDF=\(\)=>\(\{isEvalSupported:false,useWasm:true,useWorkerFetch:false,BinaryDataFactory:EmbeddedPdfBinaryData,useSystemFonts:true,stopAtErrors:true\}\)/u);
 assert.match(layout,/verifyAtomicPrimaryNativeHostCandidate\(\{source:current\.slice\(\),sourceSha,request:atomicStart\.bound\.request,candidate:bytes,receipt,open:\(data,extra=\{\}\)=>pdfjs\.getDocument\(\{\.\.\.pipePDF\(\),\.\.\.extra,data\}\)/u);
 assert.match(src,/const outline=atomicPrimaryOutlineOpen\(open\)/u);
 assert.match(src,/ordinaryCandidate=await readPage\(open,candidate,request\.pageNumber,createCanvas,signal\)/u);
 assert.match(layout,/await originalPage\.render\(\{canvas:before,viewport:canvasViewport,background:'white'\}\)\.promise/u);
 assert.match(layout,/verifyDisplayNativeAfterPaint\(\{candidate:payload,output,pageNumber:p\.page/u);
 assert.match(runner,/for\(const dpi of \[144,216\]\)/u);assert.match(runner,/atomic independent saved protected exterior halo/u);
 assert.match(wf,/native-atomic-primary-ordinary, native-atomic-primary-sop/u);
});

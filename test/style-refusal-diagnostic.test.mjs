import {pdfInk,yaleInkDiagnosticScope} from '../src/pdf-style.mjs';
import test from 'node:test';import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';
const source=await readFile(new URL('../src/layout.mjs',import.meta.url),'utf8');
const first=source.indexOf('        async function colorPlan('),end=source.indexOf('        async function replaceFlatOcrLabel(',first);
assert.ok(first>=0&&end>first);
const make=values=>{
 const state={proof:{pv:{convertToViewportPoint:(x,y)=>[x,y]},clean:{canvas:{}},context:{},proof:{}},ink:'rgb(0, 0, 0)',traits:{bold:false,italic:false},runs:[{text:'test',x:0,w:20,italic:false,bold:false}],plan:null,...values};
 const code=source.slice(first,end);
 return new Function('getTextFreeProof','sourceInk','traitsAt','styledRuns','pdfEmphasisPlan','captionSkuPrevious','pdfCaptionSkuDialect','pdfNativeBoundSkuInkSplit','exactEdition','s',code+'\nreturn {styleAt,colorPlan};')(
  ()=>state.proof,()=>state.ink,()=>state.traits,()=>state.runs,()=>state.plan,()=>null,()=>null,()=>null,null,{p:1});
};
const box={x:0,y:10,w:20,h:10};
test('actual styleAt null decisions expose only proof, ink or font refusal without changing result',async()=>{
 for(const [values,expected] of [[{proof:null},'proof-unavailable'],[{ink:null},'ink-unconfirmed'],[{traits:null},'font-traits-unconfirmed']]){
  const a=make(values),notes=[];assert.equal(await a.styleAt(box,20,12,1,null,x=>notes.push(x)),null);assert.deepEqual(notes,[expected]);assert.equal(await a.styleAt(box,20,12,1,null),null);
 }
 const a=make({}),notes=[];assert.ok(await a.styleAt(box,20,12,1,null,x=>notes.push(x)));assert.deepEqual(notes,[]);
});
test('actual fallback colorPlan null decisions expose only fixed evaluated reasons',async()=>{
 for(const [values,expected] of [[{proof:null},'proof-unavailable'],[{runs:[null]},'source-run-unbound'],[{ink:null},'paired-label-unbound'],[{},'emphasis-plan-unconfirmed']]){
  const a=make(values),notes=[];assert.equal(await a.colorPlan([box],'測試',1,{onRefusal:x=>notes.push(x)}),null);assert.deepEqual(notes,[expected]);assert.equal(await a.colorPlan([box],'測試',1),null);
 }
 const plan={base:{ink:'rgb(0, 0, 0)'},spans:[]},a=make({plan}),notes=[];assert.equal(await a.colorPlan([box],'測試',1,{onRefusal:x=>notes.push(x)}),plan);assert.deepEqual(notes,[]);
});

test('actual final generic gate records only last evaluated failure subtype, not successful rows',async()=>{
 const start=source.indexOf('          const styleRefusals=new Set();'),stop=source.indexOf('          const repeating=',start);
 assert.ok(start>0&&stop>start);
 const run=new Function('box','styleAt','colorPlan','fitAfter','emphasisInitial','yaleInkDiagnosticScope','countedSkuProof','return (async()=>{let found=true,emphasis=emphasisInitial,glyphs=[],compact=false,concise=null;const exactEdition=null,t={orig:"source",tr:"target",boxes:[box]},s={p:1},rowId=0,klaBoldBinding=null,contextualStyle=null,styleCurrent=()=>true,takeStyle=plan=>!plan?.contextual,draw=[{box}],scale=2.5,segmentedInk=false,inlineMarks=[],originalLines=1,linesAtOriginalSize=1,overflow=[],layout=[];const styledAtoms=x=>[x],fit=()=>{found=fitAfter;},timedOwner=async(_kind,operation)=>operation();for(let i=0;i<1;i++){'+source.slice(start,stop)+'}return {overflow,layout};})()');
 const refuse=(reason)=>async(_b,_w,_h,_s,_e,report)=>{report?.(reason);return null;};
 const failed=await run(box,refuse('ink-unconfirmed'),async(_b,_tr,_s,opt)=>{opt.onRefusal?.('paired-label-unbound');return null;},true,null,()=>false);
 assert.equal(failed.overflow.length,1);assert.equal(failed.overflow[0],failed.layout[0]);assert.deepEqual(failed.layout[0].styleDiagnostic,{styleAt:'ink-unconfirmed',colorPlan:'paired-label-unbound'});
 const noFit=await run(box,refuse('ink-unconfirmed'),async()=>({base:{},spans:[]}),false,null,()=>false);assert.deepEqual(noFit.layout[0].styleDiagnostic,{styleAt:'fit-after-color-plan',colorPlan:'available'});
 const green=await run(box,async()=>({ink:'black'}),async()=>null,true,null,()=>false);assert.deepEqual(green,{overflow:[],layout:[]});
 // The actual counted source plan must be evaluated even when the old
 // whole-line dominant ink was confirmed; failed separation cannot flatten it.
 let forced=0;const counted={};
 const held=await run(box,async()=>({ink:'black'}),async(_b,_tr,_s,opt)=>{forced++;assert.equal(opt.countedSkuProof,counted);opt.onRefusal?.('sku-ink-split-unconfirmed');return null;},true,null,()=>false,counted);
 assert.equal(forced,1);assert.equal(held.overflow.length,1);assert.equal(held.overflow[0].styleDiagnostic.colorPlan,'sku-ink-split-unconfirmed');
 const restored=await run(box,async()=>({ink:'black'}),async(_b,_tr,_s,opt)=>{forced++;assert.equal(opt.countedSkuProof,counted);return {base:{ink:'black'},spans:[]};},true,null,()=>false,counted);
 assert.equal(forced,2);assert.deepEqual(restored,{overflow:[],layout:[]});
});

test('ink classification reports only bounded numeric metadata and never changes the former gate',()=>{
 const rgba=(...colors)=>Uint8ClampedArray.from(colors.flatMap(c=>[...c,255]));
 const paper=rgba([255,255,255],[255,255,255],[255,255,255],[255,255,255]);
 for(const [pixels,reason,expected] of [
  [paper,'insufficient-ink',null],
  [rgba([0,0,0],[255,255,255],[255,255,255],[255,255,255]),'insufficient-ink',null],
  [rgba([0,0,0],[0,0,0],[255,255,255],[255,255,255]),'confirmed','rgb(0, 0, 0)'],
  [rgba([0,0,0],[0,0,0],[255,0,0],[255,0,0]),'mixed-hue',null],
  [rgba([0,0,0]),'length-mismatch',null],
 ]){
  let notes=[];assert.equal(pdfInk(pixels,paper,x=>notes.push(x)),expected);
  assert.equal(pdfInk(pixels,paper),expected);
  assert.equal(pdfInk(pixels,paper,()=>{throw Error('observer');}),expected);
  assert.equal(notes.length,1);assert.deepEqual(Object.keys(notes[0]),['reason','changed','leaders']);assert.equal(notes[0].reason,reason);
  assert.ok(notes[0].leaders.length<=2);for(const x of notes[0].leaders){assert.deepEqual(Object.keys(x),['hue','count','energy']);assert.ok(x.count<=4&&x.energy<=255);}
 }
 assert.equal(yaleInkDiagnosticScope('0'.repeat(64),3,30,'English','中文'),false);
});

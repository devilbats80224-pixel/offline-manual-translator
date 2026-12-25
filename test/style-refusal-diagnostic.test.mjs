import test from 'node:test';import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';
const source=await readFile(new URL('../src/layout.mjs',import.meta.url),'utf8');
const first=source.indexOf('        async function colorPlan('),end=source.indexOf('        async function replaceFlatOcrLabel(',first);
assert.ok(first>=0&&end>first);
const make=values=>{
 const state={proof:{pv:{convertToViewportPoint:(x,y)=>[x,y]},clean:{canvas:{}},context:{},proof:{}},ink:'rgb(0, 0, 0)',traits:{bold:false,italic:false},runs:[{text:'test',x:0,w:20,italic:false,bold:false}],plan:null,...values};
 const code=source.slice(first,end);
 return new Function('getTextFreeProof','sourceInk','traitsAt','styledRuns','pdfEmphasisPlan','captionSkuPrevious','pdfCaptionSkuDialect','pdfNativeBoundSkuInkSplit',code+'\nreturn {styleAt,colorPlan};')(
  ()=>state.proof,()=>state.ink,()=>state.traits,()=>state.runs,()=>state.plan,()=>null,()=>null,()=>null);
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
 const run=new Function('box','styleAt','colorPlan','fitAfter','emphasisInitial','return (async()=>{let found=true,emphasis=emphasisInitial,glyphs=[],compact=false,concise=null;const t={orig:"source",tr:"target",boxes:[box]},s={p:1},draw=[{box}],scale=2.5,segmentedInk=false,inlineMarks=[],originalLines=1,linesAtOriginalSize=1,overflow=[],layout=[];const styledAtoms=x=>[x],fit=()=>{found=fitAfter;};for(let i=0;i<1;i++){'+source.slice(start,stop)+'}return {overflow,layout};})()');
 const refuse=(reason)=>async(_b,_w,_h,_s,_e,report)=>{report?.(reason);return null;};
 const failed=await run(box,refuse('ink-unconfirmed'),async(_b,_tr,_s,opt)=>{opt.onRefusal?.('paired-label-unbound');return null;},true,null);
 assert.equal(failed.overflow.length,1);assert.equal(failed.overflow[0],failed.layout[0]);assert.deepEqual(failed.layout[0].styleDiagnostic,{styleAt:'ink-unconfirmed',colorPlan:'paired-label-unbound'});
 const noFit=await run(box,refuse('ink-unconfirmed'),async()=>({base:{},spans:[]}),false,null);assert.deepEqual(noFit.layout[0].styleDiagnostic,{styleAt:'fit-after-color-plan',colorPlan:'available'});
 const green=await run(box,async()=>({ink:'black'}),async()=>null,true,null);assert.deepEqual(green,{overflow:[],layout:[]});
});

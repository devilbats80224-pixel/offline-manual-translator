import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {pdfNativeBoundSkuInkSplit,prepareNativeCountedSkuInkSource} from '../src/pdf-style.mjs';
const run={text:'ZX3895 Sponge',x:70,w:87};
const proof={code:'ZX3895',baseY:80,provenCombined:true,knockoutPad:1,mark:{pathIndex:3,ink:'#0070c0',box:[70,78,108,79],boundSku:{code:'ZX3895',baseY:80}}};
test('only a unique exact native knockout-proved SKU prefix owns a separate ink strip',()=>{
 assert.deepEqual(pdfNativeBoundSkuInkSplit(run,80,[proof]),{code:'ZX3895',tail:'Sponge',split:108,ink:'#0070c0'});
});
test('do not borrow color from changed part, run, baseline or mark, or from unresolved/removable-only marks',()=>{
 for(const [r,y,m] of [
  [{...run,text:'ZX3895-2 Sponge'},80,[proof]],
  [{...run,text:'Other ZX3895 Sponge'},80,[proof]],
  [{...run,text:'ZX3895 15 Sponge'},80,[proof]],
  [{...run,text:'ZX3895 Swab'},80,[proof]],
  [{...run,text:'ZX3895 Sponge or Wipe'},80,[proof]],
  [run,81,[proof]], [run,80,[proof,proof]], [run,80,[{...proof,knockoutPad:null}]],
  [run,80,[{...proof,mark:{...proof.mark,box:[72,78,110,79]}}]],
  [run,80,[{...proof,mark:{...proof.mark,box:[70,78,158,79]}}]],
  [run,80,[{...proof,mark:{...proof.mark,pathIndex:null}}]],
  [run,80,[{...proof,mark:{...proof.mark,boundSku:{...proof.mark.boundSku,code:'ZX3894'}}}]],
 ]) assert.equal(pdfNativeBoundSkuInkSplit(r,y,m),null);
});

// Run the actual counted-SKU layout branch and its real later receipt
// declaration. The same isolated knockout fixture above reaches the
// data-dependent branch without opening a manual or minting source proof.
test('counted SKU layout invokes exact original document without the later receipt TDZ',async()=>{
 const code=await readFile(new URL('../src/layout.mjs',import.meta.url),'utf8');
 const start=code.indexOf('          let countedSkuProof=null;'),end=code.indexOf('          const highlightTokens=',start);
 const finish=code.indexOf('      const result={blob:directRequested?',end),finishEnd=code.indexOf('\n',finish);
 assert.ok(start>=0&&end>start&&finish>end&&finishEnd>finish);
 const AsyncFunction=Object.getPrototypeOf(async function(){}).constructor;
 const branch=new AsyncFunction('sourceOwnerDocument','s','t','inlineMarks','originalPage','styledRuns','prepareNativeCountedSkuInkSource','opList','pdfjs','exactEdition','pendingCurrent','artwork','styleCurrent','savedCurrent','staleProcedure','procedureGuards','directRequested','overflow','layout','nativeRegion','previewPage','sections','retainedDamagedFinalCurrent','adaptivePreviewGuards',
  'let nativeLabelItems;const protectedSupplementRows=[];const readOriginalRaw=()=>originalPage.getTextContent(); const klaBoldBinding=null,contextualActive=false,ordinaryVisualOverlay=null;\n'+code.slice(start,end)+code.slice(finish,finishEnd)+'\nreturn {countedSkuProof,result};');
 const box={text:run.text},unit={text:run.text,orig:run.text,tr:'核對候選',boxes:[box]},section={p:1,units:[unit]},sections=[section],edition='a'.repeat(64);
 const original={fileDigest:edition,sections},rawItems=[],list={fnArray:[],argsArray:[]},ops={},guards=[];
 let calls=0;const checked=args=>{calls++;assert.equal(args.doc,original,'real layout owner must be the original document, never the later export receipt');assert.equal(args.section,section);assert.equal(args.unit,unit);assert.equal(args.rawItems,rawItems);assert.equal(args.list,list);return prepareNativeCountedSkuInkSource(args);};
 const outcome=await branch(original,section,unit,[proof],{getTextContent:async()=>({items:rawItems})},()=>[run],checked,list,{OPS:ops},edition,()=>true,{stopped:()=>false},()=>true,()=>true,Symbol('stale'),guards,true,[],[],null,1,sections,null,[]);
 assert.equal(calls,1,'actual proven-combined branch reaches the strict source kernel');assert.equal(outcome.countedSkuProof,null,'synthetic non-counted source gains no authority');assert.deepEqual(guards,[]);assert.notEqual(outcome.result,original);assert.equal(outcome.result.direct,true);
});
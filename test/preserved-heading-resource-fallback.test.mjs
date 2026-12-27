import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
const layout=readFileSync(new URL('../src/layout.mjs',import.meta.url),'utf8');
const start=layout.indexOf('        const priorUnits=prior?.page===s.p?'),end=layout.indexOf('        current=receipt.read();sourceSha=receipt.finalSha;',start);
assert.ok(start>=0&&end>start);
const actual=layout.slice(start,end);
const AsyncFunction=Object.getPrototypeOf(async function(){}).constructor;
async function scenario({first='omission-source-resource',twoHeadings=false,priorPage=false,stale=false,foreign=false,abort=false,firstSuccess=false,secondHeld=false,special=false,single=false}={}){
 const firstRow={kind:'display',rowIndex:0,localized:'標題'},other={kind:special?'contextual':'display',rowIndex:1,localized:'一般'},extra={kind:'display',rowIndex:2,localized:'另個'};
 const rows=single?[firstRow]:[firstRow,other,...twoHeadings?[extra]:[]], units=[{orig:'invented heading'},{orig:'invented ordinary'},{orig:'invented extra'}],section={p:1,units,view:{viewBox:[0,0,300,400]}};
 let live=true;const signal={aborted:false},owner={current:()=>live&&!signal.aborted,owner:[1,2,3,4]},headings=new Map([[firstRow,owner],...twoHeadings?[[extra,owner]]:[]]);
 const calls=[],unresolved=[],trace={},bytes=new Uint8Array([1,2,3]),sha='a'.repeat(64),receiptFor=(args,bad=false)=>({brand:true,sourceSha:bad?'b'.repeat(64):sha,pageNumber:1,displayRotation:0,scopes:args.scopedPage.rows.map(()=>[1,2,3,4])});
 const context={section,rows,prior:priorPage?{page:1,scoped:false,unit:{}}:null,typed:[],preservedHeadings:headings,diagnostic:{},trace,rotation:0,sourceSha:sha,current:bytes,signal,
  digest:sha,documentBuffer:bytes.buffer,contextualEdition:sha,unresolved,initialCurrent:()=>live&&!signal.aborted,
  isNativeWorkerReceipt:r=>r.brand===true,
  nativeReplacementProducer:async args=>{
   assert.equal(args.source,bytes);assert.equal(args.sourceSha,sha);
   calls.push(args.scopedPage.rows.map(r=>r.rowIndex));
   if(calls.length===1&&!single&&!firstSuccess){args.onStage(first);if(stale)live=false;if(abort)signal.aborted=true;return null;}
   args.onStage('pixel-proof');return secondHeld&&calls.length===2?null:receiptFor(args,foreign&&calls.length===2);
  }};
 const run=new AsyncFunction('c', 'let {section,rows,prior,typed,preservedHeadings,diagnostic,trace,rotation,sourceSha,current,signal,digest,documentBuffer,contextualEdition,unresolved,initialCurrent,isNativeWorkerReceipt,nativeReplacementProducer}=c;const pageTrace=trace;for(const s of [section]){'+actual+'return {requested:requested.map(r=>r.rowIndex),heading:!!heading};}return {held:true};');
 const result=await run(context);return {result,calls,unresolved:unresolved.map(r=>units.indexOf(r.unit))};
}
test('actual layout resource refusal retries only exact same live sole heading, other rows held',async()=>{
 assert.deepEqual(await scenario(),{result:{requested:[0],heading:true},calls:[[1],[0]],unresolved:[1]});
 assert.deepEqual(await scenario({firstSuccess:true}),{result:{requested:[1],heading:false},calls:[[1]],unresolved:[0]});
 assert.deepEqual(await scenario({single:true}),{result:{requested:[0],heading:true},calls:[[0]],unresolved:[]});
 for(const opts of [{first:'pixel-proof'},{twoHeadings:true},{special:true},{priorPage:true},{stale:true},{abort:true}]){
  const q=await scenario(opts);assert.ok(q.calls.length<=1);assert.ok(q.result===null||q.result.held);
 }
 for(const opts of [{foreign:true},{secondHeld:true}]){
  const q=await scenario(opts);assert.equal(q.calls.length,2);assert.equal(q.result.held,true);assert.deepEqual(q.unresolved,[1,0]);
 }
});

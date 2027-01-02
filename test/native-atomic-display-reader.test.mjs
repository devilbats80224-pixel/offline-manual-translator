import test from 'node:test';import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';
const source=await readFile(new URL('../src/layout.mjs',import.meta.url),'utf8');
const start=source.indexOf('  async function checkedDisplaySave('),stop=source.indexOf('  const canWarm=',start);assert.ok(start>=0&&stop>start);
function setup({generic=false,stale=false}={}){
 const counts={reader:0,destroy:0,worker:0,getPage:0},phases=[];
 const doc={p:7,view:{rotation:0,viewBox:[0,0,612,792]},units:generic?[{orig:'other',tr:'其他',boxes:[{}]}]:[]};
 const intent={section:doc,request:{rows:[{rowIndex:16},{rowIndex:17}]},current:()=>!stale};
 const deps={documentBuffer:new Uint8Array([1,2,3]).buffer,digest:Promise.resolve('a'.repeat(64)),nativeReplacementProducer:async()=>{counts.worker++;return null;},
  pdfjs:{getDocument:()=>{counts.reader++;return {promise:Promise.resolve({getPage:async()=>{counts.getPage++;throw new Error('synthetic independent reader hold');}}),destroy:async()=>{counts.destroy++;}};}},pipePDF:()=>({}),sections:[doc],pdfPreviewSections:s=>s,planScopedSavePages:()=>[],imageGeometry:new Map(),readReviewedContextualNative:()=>null,
  nativeDisplayCandidate:({rowIndex})=>generic?{rowIndex}:null,hitsRaster:()=>false,prepareFo17CompactMarkerPlan:()=>null,prepareDualBomMarkerPlan:()=>null,readPublicPrimaryBodyReading:()=>null};
 const fn=new Function(...Object.keys(deps),source.slice(start,stop)+'return checkedDisplaySave;')(...Object.values(deps));
 return {counts,phases,fn,intent,diagnostic:{observeAtomic:p=>phases.push(p)}};
}
test('a strict atomic worker refusal never opens a redundant display-only original reader',async()=>{
 const x=setup();assert.equal(await x.fn(null,x.diagnostic,null,7,()=>true,null,null,null,x.intent),null);
 assert.deepEqual(x.counts,{reader:0,destroy:0,worker:1,getPage:0});assert.deepEqual(x.phases,['ui-layout-atomic-worker-start','ui-layout-atomic-worker-end','ui-layout-atomic-worker-held']);assert.equal(x.diagnostic.displayTrace.pages[0].stage,'atomic-primary-worker-held');
});
test('an actual foreign display candidate still opens and closes its own original reader; stale atomic custody stays rejected',async()=>{
 const x=setup({generic:true});assert.equal(await x.fn(null,x.diagnostic,null,7,()=>true,null,null,null,x.intent),null);
 assert.deepEqual(x.counts,{reader:1,destroy:1,worker:0,getPage:1});assert.deepEqual(x.phases,['ui-layout-atomic-incompatible']);
 const y=setup({stale:true});assert.equal(await y.fn(null,y.diagnostic,null,7,()=>true,null,null,null,y.intent),null);assert.deepEqual(y.counts,{reader:0,destroy:0,worker:0,getPage:0});
});

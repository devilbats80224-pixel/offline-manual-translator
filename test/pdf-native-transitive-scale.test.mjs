import test from 'node:test';
import assert from 'node:assert/strict';
import {captureNativeTransitiveScale,bindExactTransitiveLayer,exactTransitiveProof} from '../src/pdf-native-transitive-scale.mjs';
import {proveIndependentNativeInkGroup} from '../src/pdf-native-owned-group.mjs';

const binding=Object.freeze({sourceSha:"a".repeat(64),finalSha:"b".repeat(64),pageNumber:3}),scale=1.8;
const width=9,height=40,group=[1,21,8,39],old=[41,13,66,255],foreign=[109,116,121,255],chinese=[0,112,192,255];
const canvasSource=(...paint)=>(x,y,w,h)=>{
 const data=new Uint8ClampedArray(w*h*4).fill(255);
 for(const [a,b,c] of paint)if(a>=x&&a<x+w&&b>=y&&b<y+h)data.set(c,4*((b-y)*w+a-x));
 return data;
};
function setup({mode='ownership',bad,uniform=false}={}){
 let live=0,peak=0,cleared=0;
 function createCanvas(w,h){
  live++;peak=Math.max(live,peak);
  return {width:w,get height(){return h;},set height(v){if(h!==1&&v===1){live--;cleared++;}h=v;},
   getContext(){return {getImageData:(...r)=>({data:this.paint(...r)})};}};
 }
 const siblings=bad==='exterior-alpha'?[[0,0,[109,116,121,254]],[7,37,foreign]]:uniform?[[7,37,foreign]]:[[0,0,foreign],[7,37,foreign]];
 const o=canvasSource([3,35,old],...siblings);
 const own=canvasSource([3,35,old],...(bad==='owned-outside'?[[0,1,old]]:[]));
 const retained=canvasSource(...siblings,...(bad==='retained-outside'?[[0,1,old]]:[]));
 const omitted=canvasSource(...siblings,...(bad==='omitted-inside'?[[4,32,old]]:[]),...(bad==='omitted-outside'?[[0,1,old]]:[]));
 const visibleInk=bad==='visible-alpha'?[0,112,192,254]:chinese;
 const visual=canvasSource([4,33,visibleInk],...siblings,...(bad==='visual-outside'?[[0,1,old]]:[]));
 const final=canvasSource([4,33,visibleInk],...siblings,...(bad==='final-inside'?[[6,31,old]]:[]));
 const set=mode==='ownership'?[o,own,omitted,retained]:[o,visual,final];
 const planes=set.map(paint=>({viewport:{width,height},page:{render({canvas}){canvas.paint=paint;return {promise:Promise.resolve()};}}}));
 return {planes,set,mode,binding,scale,createCanvas,metrics:()=>({live,peak,cleared})};
}
test('one compressed authoritative frame retains exact full ownership and optical planes including cross-stripe and patch reads',async()=>{
 for(const mode of ['ownership','final']){
  const s=setup({mode}),cap=await captureNativeTransitiveScale({...s,width,height,group});
  assert.ok(cap);
  assert.deepEqual(s.metrics(),{live:0,peak:1,cleared:s.set.length});
  for(const [i,read] of cap.readers.entries()){
   for(const xy of [[0,0,9,32],[0,32,9,8],[2,30,5,5],[0,37,9,1],[0,0,9,1]]){
    assert.deepEqual(new Uint8ClampedArray(read(...xy)),s.set[i](...xy));
   }
  }
  if(mode==='ownership'){
   const [original,owned,omitted,retained]=cap.readers;
   assert.deepEqual(proveIndependentNativeInkGroup({width,height,group,original,owned,omitted,retained}),{changed:1,retained:2});
   const layer=bindExactTransitiveLayer(cap,{original,owned,omitted,retained,width,height,group,binding,scale});
   assert.ok(layer);assert.deepEqual(exactTransitiveProof(layer,{mode,scale,binding}),{changed:1,retained:2});
  }
  cap.close();assert.equal(cap.stats().bytes,0);assert.equal(cap.readers[0](0,0,9,1),null);
 }
});
test('all independent image invariants still reject and release resources',async()=>{
 for(const [mode,bads] of [['ownership',['owned-outside','omitted-inside','retained-outside']],['final',['visual-outside','final-inside']]]){
  for(const bad of bads){
   const s=setup({mode,bad});
   assert.equal(await captureNativeTransitiveScale({...s,width,height,group}),null,bad);
   assert.equal(s.metrics().peak,1);assert.equal(s.metrics().live,0);
  }
 }
 const s=setup(),abort=new AbortController();let entered,stop,cancelled=0;
 const step=new Promise(r=>{entered=r;});
 const hanging=new Promise(r=>{stop=r;});
 s.planes[3].page.render=()=>{entered();return {promise:hanging,cancel(){cancelled++;stop();}};};
 const pending=captureNativeTransitiveScale({...s,width,height,group,signal:abort.signal});
 await step;abort.abort();assert.equal(await pending,null);assert.equal(cancelled,1);assert.equal(s.metrics().live,0);
});

test('not possible to reuse a copied, rebound, altered, expired, or wrong-role transitive proof',async()=>{
 const cap=await captureNativeTransitiveScale({...setup({mode:'final'}),width,height,group});
 const [original,visual,final]=cap.readers;
 const fields={original,visual,final,width,height,group,binding,scale};
 const layer=bindExactTransitiveLayer(cap,fields);
 const expected={mode:'final',scale,binding},newSource=Object.freeze({...binding,sourceSha:'c'.repeat(64)});
 assert.ok(layer);assert.deepEqual(exactTransitiveProof(layer,expected),{changed:2});
 assert.equal(exactTransitiveProof({...layer},expected),null);
 assert.equal(exactTransitiveProof(layer,{...expected,binding:newSource}),null);
 assert.equal(exactTransitiveProof(layer,{...expected,scale:5}),null);
 assert.equal(exactTransitiveProof(layer,{...expected,mode:'ownership'}),null);
 for(const wrong of [{scale:5},{binding:newSource},{group:[2,21,8,39]},{final:()=>new Uint8Array()}]){
  assert.equal(bindExactTransitiveLayer(cap,{...fields,...wrong}),null);
 }
 cap.close();
 assert.equal(exactTransitiveProof(layer,expected),null);
});

test('approved baseline leases at every required scale skip only the original paint',async()=>{
 const {createNativeSourceRasterCache}=await import('../src/pdf-native-source-raster-cache.mjs');
 for(const scale of [1,1.8,2.7,4,5])for(const fork of [undefined,'source','transform','group','independent-final','unaccepted']){
  const pre=setup(),post=setup({mode:'final',bad:fork==='independent-final'?'final-inside':undefined});
  const open=()=>{},transform=[scale,0,0,-scale,0,200],signal=new AbortController().signal;
  for(const s of [pre,post]) {
   s.scale=scale;
   for(const {viewport} of s.planes) viewport.transform=transform.slice();
  }
  if(fork==='transform')for(const {viewport} of post.planes)viewport.transform[4]=.25;
  if(fork==='source')post.binding=Object.freeze({...binding,sourceSha:'c'.repeat(64)});
  const sourceCache=createNativeSourceRasterCache({...binding,open,createCanvas:pre.createCanvas,signal});
  const options={width,height,group,open,sourceCache,signal,createCanvas:pre.createCanvas};
  const first=await captureNativeTransitiveScale({...pre,...options});assert.ok(first);
  first.close(fork!=='unaccepted');
  assert.equal(first.readers[0](0,0,9,1),null,'ownership readers expire even if buffer is still retained');
  const end=await captureNativeTransitiveScale({...post,...options,group:fork==='group'?[1,20,8,39]:group});
  assert.equal(!!end,fork!=='independent-final');
  const reused=!fork||fork==='independent-final';
  assert.equal(sourceCache.budget.stats().hits,Number(reused));
  assert.equal(pre.metrics().cleared,4+(reused?2:3));
  if(end){assert.equal(end.stats().borrowedSourceBaseline,reused);assert.deepEqual(new Uint8ClampedArray(end.readers[2](0,32,9,8)),post.set[2](0,32,9,8));}
  end?.close();sourceCache.close();
  assert.equal(sourceCache.budget.stats().bytes,0);
 }
});

test('low-scale leases never evict a higher-scale idle when a lower one can satisfy the same shared budget',async()=>{
 const {createNativeSourceRasterCache}=await import('../src/pdf-native-source-raster-cache.mjs');
 const open=()=>{},createCanvas=()=>{},limit=16;
 const cache=createNativeSourceRasterCache({...binding,open,createCanvas,limit});assert.ok(cache);
 const meta=(scale,mode='ownership')=>({...binding,scale,mode,width:9,height:40,group,transform:[scale,0,0,-scale,0,200]});
 const released=[];
 for(const scale of [1,5]){
  const free=cache.budget.reserve(8);assert.ok(free);
  assert.ok(cache.keep(meta(scale),{close(){released.push(scale);free();}}));
 }
 const scratch=cache.budget.reserve(8);assert.ok(scratch);
 assert.deepEqual(released,[1]);assert.equal(cache.budget.stats().peak,16);
 assert.equal(cache.take(meta(1,'final')),null);
 const kept=cache.take(meta(5,'final'));assert.ok(kept);
 kept.close();scratch();cache.close();assert.equal(cache.budget.stats().bytes,0);
});

test('uniform stripes compare every captured external pixel without materializing redundant source RGBA',async()=>{
 const s=setup({mode:'ownership',uniform:true});
 const proofGroup=[1,33,8,39];
 const cap=await captureNativeTransitiveScale({...s,width,height,group:proofGroup});
 assert.ok(cap);
 const stats=cap.stats();
 assert.ok(stats.uniformExteriorComparisons>=1);
 assert.ok(stats.elidedBaselineBytes>=width*4);
 const [root,owned,omitted,retained]=cap.readers;
 assert.equal(root(0,0,width,1).length,width*4);
 assert.deepEqual(omitted(0,0,width,1),retained(0,0,width,1));
 assert.equal(owned(0,0,width,1).length,width*4);
 cap.close();
 const wrong=setup({mode:'ownership',bad:'omitted-outside',uniform:true});
 assert.equal(await captureNativeTransitiveScale({...wrong,width,height,group:proofGroup}),null,'outside ink still fails on a uniform source stripe');
});

test('fused measured scan rejects matching-but-translucent exterior and actual translucent new ink',async()=>{
 for(const [mode,bad] of [['ownership','exterior-alpha'],['final','exterior-alpha'],['final','visible-alpha']]){
  const s=setup({mode,bad});assert.equal(await captureNativeTransitiveScale({...s,width,height,group}),null);assert.equal(s.metrics().live,0);
 }
 const s=setup({mode:'ownership'}),cap=await captureNativeTransitiveScale({...s,width,height,group,timing:true});
 assert.ok(cap);const m=cap.stats().timing;assert.equal(m.renderedPlanes,4);for(const k of ['renderMs','readbackMs','compareMs','archiveAddMs','baselineReadMs','exteriorCompareMs','interiorCompareMs','roiMaterializeMs'])assert.ok(Number.isSafeInteger(m[k])&&m[k]>=0);
 cap.close();
});

test('original and comparison readback use only free archive budget and check every tail pixel',async()=>{
 const W=1024,H=385,G=[3,31,7,35],originalInk=[4,32,old],replacementInk=[5,33,chinese];
 for(const mode of ['ownership','final'])for(const bad of [false,true]){
  const source=canvasSource(originalInk),owned=canvasSource(originalInk),retained=canvasSource(),
   visible=canvasSource(replacementInk),last=canvasSource(...(mode==='ownership'?[originalInk]:[replacementInk]),...(bad?[[W-1,H-1,foreign]]:[]));
  const set=mode==='ownership'?[source,last,retained,retained]:[source,visible,last],calls=set.map(()=>[]);
  let index=0,closed=0;
  const planes=set.map((paint,i)=>({viewport:{width:W,height:H},page:{render({canvas}){canvas.index=i;canvas.paint=paint;return {promise:Promise.resolve()};}}}));
  function createCanvas(w,h){return {width:w,get height(){return h;},set height(v){if(v===1&&h!==1)closed++;h=v;},
   getContext(){return {getImageData:(...r)=>{calls[this.index].push(r);return {data:this.paint(...r)};}};}};}
  const cap=await captureNativeTransitiveScale({planes,width:W,height:H,group:G,mode,scale,binding,createCanvas});
  assert.equal(Boolean(cap),!bad);
  assert.equal(closed,set.length);
  assert.deepEqual(calls[0].map(r=>r[3]),[H]);
  for(const reads of calls.slice(1))assert.deepEqual(reads,[[0,0,W,H]]);
  if(cap){assert.ok(cap.stats().peak<=cap.stats().limit&&cap.stats().peak>=W*H*4);cap.close();assert.equal(cap.stats().bytes,0);}
 }
});

test('adaptive readback never evicts an idle baseline, and releases reserved scratch on readback throw or cancel',async()=>{
 const {createNativeSourceRasterCache}=await import('../src/pdf-native-source-raster-cache.mjs');
 const W=1024,H=385,G=[3,31,7,35],transform=[1,0,0,-1,0,H],source=canvasSource([4,32,old]),
  visible=canvasSource([5,33,chinese]),set=[source,visible,visible];
 for(const checkedScale of [scale,4,5])for(const action of ['fallback','throw','abort']){
  const controller=new AbortController(),open=()=>{};
  let closed=0;const calls=[[],[],[]];
  function createCanvas(w,h){return {width:w,get height(){return h;},set height(v){if(v===1&&h!==1)closed++;h=v;},
   getContext(){return {getImageData:(...r)=>{
    calls[this.index].push(r);
    if(this.index===1&&action==='throw')throw Error('readback failed');
    if(this.index===1&&action==='abort')controller.abort();
    return {data:this.paint(...r)};
   }};}};}
  const sourceCache=createNativeSourceRasterCache({...binding,open,createCanvas,limit:2*1024*1024});
  const idleBytes=action==='fallback'?1792*1024:16,free=sourceCache.budget.reserve(idleBytes);
  let leaseClosed=0;
  assert.ok(sourceCache.keep({...binding,mode:'ownership',scale:1,width:W,height:H,group:G,transform},{close(){leaseClosed++;free();}}));
  const planes=set.map((paint,i)=>({viewport:{width:W,height:H,transform},page:{render({canvas}){canvas.index=i;canvas.paint=paint;return {promise:Promise.resolve()};}}}));
  const cap=await captureNativeTransitiveScale({planes,width:W,height:H,group:G,mode:'final',scale:checkedScale,binding,createCanvas,open,sourceCache,signal:controller.signal});
  assert.equal(Boolean(cap),action==='fallback');
  assert.equal(closed,action==='fallback'?3:2);
  assert.deepEqual(calls[0].map(r=>r[3]),action==='fallback'?[128,128,128,1]:[224,161]);
  assert.deepEqual(calls[1].map(r=>r[3]),action==='fallback'?[128,128,128,1]:[H]);
  cap?.close();
  const stats=sourceCache.budget.stats();
  assert.equal(stats.bytes,idleBytes);assert.equal(stats.evictions,0);assert.equal(stats.idle,1);assert.equal(leaseClosed,0);
  assert.ok(stats.peak<=stats.limit);
  sourceCache.close();assert.equal(leaseClosed,1);assert.equal(sourceCache.budget.stats().bytes,0);
 }
});

test('high-width original readback batches use idle shared budget and retain exact full-stripe bytes',async()=>{
 const W=2448,H=385,G=[3,31,7,35],sourceInk=[4,32,old],foreignInk=[W-1,H-2,foreign],replacementInk=[5,33,chinese];
 const source=canvasSource(sourceInk,foreignInk),owned=canvasSource(sourceInk),retained=canvasSource(foreignInk),visual=canvasSource(replacementInk,foreignInk);
 for(const mode of ['ownership','final'])for(const mismatch of [false,true]){
  const last=canvasSource(...(mode==='ownership'?[sourceInk]:[replacementInk,foreignInk]),...(mismatch?[[W-1,H-1,foreign]]:[]));
  const set=mode==='ownership'?[source,last,retained,retained]:[source,visual,last],calls=set.map(()=>[]);let live=0,peak=0;
  const planes=set.map((paint,i)=>({viewport:{width:W,height:H},page:{render({canvas}){canvas.index=i;canvas.paint=paint;return {promise:Promise.resolve()};}}}));
  function createCanvas(w,h){live++;peak=Math.max(peak,live);return {width:w,get height(){return h;},set height(v){if(v===1&&h!==1)live--;h=v;},getContext(){return {getImageData:(...r)=>{calls[this.index].push(r);return {data:this.paint(...r)};}};}};}
  const cap=await captureNativeTransitiveScale({planes,width:W,height:H,group:G,mode,scale:4,binding,createCanvas});
  assert.equal(Boolean(cap),!mismatch);
  assert.equal(peak,1);assert.equal(live,0);
  const oldReadCalls=Math.ceil(H/32);assert.equal(oldReadCalls,13);assert.deepEqual(calls[0].map(r=>r[3]),[385]);assert.ok(calls[0].length<oldReadCalls,'original must use fewer than old 32-row capture calls');assert.equal(calls[0].reduce((n,r)=>n+r[3],0),H);
  assert.ok(calls[0].every(r=>r[0]===0&&r[2]===W&&r[3]*W*4<=4*1024*1024));
  for(const reads of calls.slice(1).filter(r=>r.length))assert.deepEqual(reads,[[0,0,W,H]],'every independent comparison reads the exact full height in one budgeted transfer');
  if(cap){
   for(const [i,reader] of cap.readers.entries())for(let y=0;y<H;y+=32){const rows=Math.min(32,H-y);assert.deepEqual(new Uint8ClampedArray(reader(0,y,W,rows)),set[i](0,y,W,rows));}
   const stats=cap.stats();assert.ok(stats.peak<=8*1024*1024&&stats.peakAppCanvases===1);cap.close();assert.equal(cap.stats().bytes,0);
  }
 }
});

test('original readback batching leaves worst-case archival allowance and releases scratch on source failure',async()=>{
 const {createNativeSourceRasterCache}=await import('../src/pdf-native-source-raster-cache.mjs');
 const W=1024,H=385,G=[3,31,7,35],open=()=>{},transform=[1,0,0,-1,0,H],originalInk=[4,32,old],replacementInk=[5,33,chinese];
 const pattern=(ink)=>(x,y,w,h)=>{
  const data=new Uint8ClampedArray(w*h*4);
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
   const X=x+i,Y=y+j,k=(j*w+i)*4;
   // deterministic high-entropy opaque exterior; the tiny owner scope is white.
   let v=Math.imul(Y*W+X+1,2654435761)>>>0;v^=v>>>13;v=Math.imul(v,2246822519)>>>0;v^=v>>>16;
   if(X>=G[0]&&X<G[2]&&Y>=G[1]&&Y<G[3])data.set([255,255,255,255],k);
   else data.set([v&255,(v>>>8)&255,(v>>>16)&255,255],k);
  }
  const [X,Y,color]=ink;if(X>=x&&X<x+w&&Y>=y&&Y<y+h)data.set(color,4*((Y-y)*w+X-x));
  return data;
 };
 const source=pattern(originalInk),visible=pattern(replacementInk);
 for(const action of ['complete','throw','abort']){
  const controller=new AbortController(),calls=[];let live=0,closedLease=0;
  function createCanvas(w,h){live++;return {width:w,get height(){return h;},set height(v){if(v===1&&h!==1)live--;h=v;},getContext(){return {getImageData:(...r)=>{
    if(this.index===0){calls.push(r);if(action==='throw')throw Error('source readback failure');if(action==='abort')controller.abort();}
    return {data:this.paint(...r)};
  }}}};}
  const cache=createNativeSourceRasterCache({...binding,open,createCanvas,limit:2*1024*1024,signal:controller.signal});
  const free=cache.budget.reserve(256*1024);assert.ok(free);
  assert.ok(cache.keep({...binding,mode:'ownership',scale:1,width:W,height:H,group:G,transform},{close(){closedLease++;free();}}));
  const planes=[source,visible,visible].map((paint,i)=>({viewport:{width:W,height:H,transform},page:{render({canvas}){canvas.index=i;canvas.paint=paint;return {promise:Promise.resolve()};}}}));
  const cap=await captureNativeTransitiveScale({planes,width:W,height:H,group:G,mode:'final',scale,binding,createCanvas,open,sourceCache:cache,signal:controller.signal});
  assert.equal(Boolean(cap),action==='complete');assert.ok(calls[0][3]>128);assert.equal(live,0);
  if(cap){assert.ok(calls.length<4);assert.deepEqual(new Uint8ClampedArray(cap.readers[0](0,352,W,32)),source(0,352,W,32));cap.close();}
  const stats=cache.budget.stats();assert.equal(stats.evictions,0);assert.ok(stats.peak<=stats.limit);
  assert.equal(stats.bytes,action==='abort'?0:256*1024);assert.equal(closedLease,action==='abort'?1:0);
  cache.close();assert.equal(closedLease,1);assert.equal(cache.budget.stats().bytes,0);
 }
});

test('all-scale comparison uses a larger exact readback only from idle shared budget, with source archive allowance unchanged',async()=>{
 for(const [proofScale,W,H,sourceReads] of [[5,3060,500,[320,180]],[4,2448,600,[416,184]],[2.7,1653,800,[608,192]]]){
 const G=[3,31,7,35],sourceInk=[4,32,old],foreignInk=[W-1,H-2,foreign],replacementInk=[5,33,chinese];
 const source=canvasSource(sourceInk,foreignInk),owned=canvasSource(sourceInk),retained=canvasSource(foreignInk),visible=canvasSource(replacementInk,foreignInk);
 for(const mode of ['ownership','final'])for(const mismatch of [false,true]){
  const last=canvasSource(...(mode==='ownership'?[sourceInk]:[replacementInk,foreignInk]),...(mismatch?[[W-1,H-1,foreign]]:[]));
  const set=mode==='ownership'?[source,last,retained,retained]:[source,visible,last],calls=set.map(()=>[]);let live=0,peak=0;
  const planes=set.map((paint,i)=>({viewport:{width:W,height:H},page:{render({canvas}){canvas.index=i;canvas.paint=paint;return {promise:Promise.resolve()};}}}));
  function createCanvas(w,h){live++;peak=Math.max(live,peak);return {width:w,get height(){return h;},set height(v){if(v===1&&h!==1)live--;h=v;},getContext(){return {getImageData:(...r)=>{calls[this.index].push(r);return {data:this.paint(...r)};}};}};}
  const cap=await captureNativeTransitiveScale({planes,width:W,height:H,group:G,mode,scale:proofScale,binding,createCanvas});
  assert.equal(Boolean(cap),!mismatch);assert.equal(peak,1);assert.equal(live,0);
  assert.deepEqual(calls[0].map(r=>r[3]),sourceReads,'original retains 4 MiB and double-headroom bound');
  for(const reads of calls.slice(1).filter(r=>r.length))assert.deepEqual(reads,[[0,0,W,H]],'comparison independently checks every pixel including the last row in one bounded read');
  if(cap){
   for(const [i,reader] of cap.readers.entries())for(let y=0;y<H;y+=32){const rows=Math.min(32,H-y);assert.deepEqual(new Uint8ClampedArray(reader(0,y,W,rows)),set[i](0,y,W,rows));}
   const stats=cap.stats();assert.ok(stats.peak<=8*1024*1024&&stats.peak>=W*H*4&&stats.peakAppCanvases===1);cap.close();assert.equal(cap.stats().bytes,0);
  }
 }
 }
});

test('full native proof initializes readback-friendly canvas context before first PDF.js render, every independent plane',async()=>{
 for(const mode of ['ownership','final'])for(const bad of [undefined,mode==='ownership'?'owned-outside':'final-inside']){
  const s=setup({mode,bad}),planes=s.planes,first=[],contexts=new WeakMap(),created=[];
  const createCanvas=(w,h)=>{
   const canvas=s.createCanvas(w,h),raw=canvas.getContext;
   created.push(canvas);
   canvas.getContext=function(kind,options){
    let ctx=contexts.get(canvas);
    if(!ctx){first.push({kind,options,canvas});ctx=raw.call(canvas);contexts.set(canvas,ctx);}
    return ctx;
   };
   return canvas;
  };
  for(const p of planes){
   const oldRender=p.page.render;
   p.page.render=function(args){
    // PDF.js obtains its own 2D context with default options. If it is
    // first, later willReadFrequently is ignored by the browser.
    args.canvas.getContext('2d');
    return oldRender.call(this,args);
   };
  }
  const cap=await captureNativeTransitiveScale({...s,createCanvas,width,height,group});
  assert.equal(Boolean(cap),!bad);
  assert.equal(first.length,created.length);
  assert.ok(first.every(x=>x.kind==='2d'&&x.options?.willReadFrequently===true),'first context creation, not late getContext, must opt in');
  assert.equal(s.metrics().peak,1);assert.equal(s.metrics().live,0);
  cap?.close();
 }
});

test('fully interior exact retained reads elide the redundant root decode but partial, exterior and foreign changes remain exact',async()=>{
 for(const mode of ['ownership','final']){
  const s=setup({mode}),cap=await captureNativeTransitiveScale({...s,width,height,group});
  assert.ok(cap);
  const reader=cap.readers[mode==='ownership'?2:1],source=s.set[mode==='ownership'?2:1],before=cap.stats().elidedInteriorBaselineReads;
  // Cross a source archive stripe boundary while entirely inside both axes.
  for(const box of [[2,30,5,5],[1,21,7,18],[4,33,1,1]])assert.deepEqual(new Uint8ClampedArray(reader(...box)),source(...box));
  assert.equal(cap.stats().elidedInteriorBaselineReads,before+3);
  for(const box of [[0,30,5,5],[2,18,5,5],[0,0,9,32],[4,36,5,4]])assert.deepEqual(new Uint8ClampedArray(reader(...box)),source(...box));
  assert.equal(cap.stats().elidedInteriorBaselineReads,before+3);
  // Returned bytes are detached; no caller can alter the captured region.
  const q=reader(2,30,5,5);q.fill(0);assert.deepEqual(new Uint8ClampedArray(reader(2,30,5,5)),source(2,30,5,5));
  assert.equal(cap.stats().peakAppCanvases,1);assert.ok(cap.stats().peak<=cap.stats().limit);cap.close();assert.equal(cap.stats().bytes,0);assert.equal(reader(2,30,5,5),null);
 }
});

test('actual timing-only scale detail measures every category without changing bytes or untimed clock use',async t=>{
 let ticks=0;t.mock.method(performance,'now',()=>++ticks);
 for(const mode of ['ownership','final']){
  const before=ticks,plain=setup({mode}),untimed=await captureNativeTransitiveScale({...plain,width,height,group});
  assert.ok(untimed);assert.equal(ticks,before);assert.equal(untimed.stats().timing,undefined);
  const measured=setup({mode}),timed=await captureNativeTransitiveScale({...measured,width,height,group,timing:true});
  assert.ok(timed);
  for(const [i,read] of timed.readers.entries())for(const rect of [[0,0,width,32],[0,32,width,8],[2,30,5,5]])assert.deepEqual(read(...rect),untimed.readers[i](...rect));
  const detail=timed.stats().timing;
  for(const key of ['archiveAddMs','baselineReadMs','exteriorCompareMs','interiorCompareMs','roiMaterializeMs'])assert.ok(Number.isSafeInteger(detail[key])&&detail[key]>0,key);
  assert.equal(timed.stats().peakAppCanvases,untimed.stats().peakAppCanvases);
  timed.close();untimed.close();assert.equal(timed.stats().bytes,0);assert.equal(untimed.stats().bytes,0);
 }
});

test('uniform baseline stripes intersecting the ROI avoid redundant source allocations at all five scales, with unchanged exact plane evidence',async()=>{
 const W=64,H=96,G=[4,21,60,75],area=W*32*4;
 // Middle stripe is nonuniform and carries actual old ink. The first and
 // last stripes intersect this same target and are independently uniform.
 for(const scale of [1,1.8,2.7,4,5]){
  for(const failure of [null,'visual-exterior','final-exterior','final-interior','alpha']){
   const original=canvasSource([10,45,old]),visible=canvasSource([14,45,chinese],...(failure==='visual-exterior'?[[0,24,foreign]]:[]),...(failure==='alpha'?[[15,50,[0,0,0,254]]]:[]));
   const final=canvasSource([14,45,chinese],...(failure==='final-exterior'?[[63,70,foreign]]:[]),...(failure==='final-interior'?[[15,70,foreign]]:[]),...(failure==='alpha'?[[15,50,[0,0,0,254]]]:[]));
   const paints=[original,visible,final];
   let renders=0;
   const planes=paints.map(paint=>({viewport:{width:W,height:H},page:{render({canvas}){renders++;canvas.paint=paint;return {promise:Promise.resolve()};}}}));
   const createCanvas=(w,h)=>({width:w,height:h,getContext(){return {getImageData:(...r)=>({data:this.paint(...r)})};}});
   const cap=await captureNativeTransitiveScale({planes,width:W,height:H,group:G,mode:'final',scale,binding,createCanvas});
   assert.equal(!!cap,!failure);
   if(!cap)continue;
   assert.equal(renders,3);
   // Before: zero bytes elided, since every stripe intersects the ROI.
   // After: both independently uniform stripes on both comparison planes.
   assert.equal(cap.stats().elidedBaselineBytes,4*area);
   const [originalRead,visualRead,finalRead]=cap.readers;
   const layer=bindExactTransitiveLayer(cap,{original:originalRead,visual:visualRead,final:finalRead,width:W,height:H,group:G,binding,scale});
   assert.deepEqual(exactTransitiveProof(layer,{mode:'final',scale,binding}),{changed:2});
   for(let y=0;y<H;y+=32)for(let i=0;i<3;i++)assert.deepEqual(new Uint8ClampedArray(cap.readers[i](0,y,W,32)),paints[i](0,y,W,32));
   cap.close();assert.equal(cap.stats().bytes,0);
  }
 }
});

test('all five scales retain exact decoded source stripes across independent comparison planes with no more than existing budget',async()=>{
 for(const mode of ['ownership','final'])for(const scale of [1,1.8,2.7,4,5]){
  const s=setup({mode}),cap=await captureNativeTransitiveScale({...s,width,height,group,scale});
  assert.ok(cap);
  // Both source stripes are nonuniform; the second independent
  // comparison reuses the same exact original bytes, not its output.
  assert.equal(cap.stats().reusedBaselineStripeReads,2);
  assert.equal(cap.stats().pairedBaselineHits,2);
  assert.equal(cap.stats().pairedBaselineBytes,width*height*4);
  assert.equal(cap.stats().baselineStripeScratchAllocations,1);
  for(const [i,read] of cap.readers.entries())for(const xy of [[0,0,9,32],[0,32,9,8],[2,30,5,5]])assert.deepEqual(new Uint8ClampedArray(read(...xy)),s.set[i](...xy));
  assert.ok(cap.stats().peak<=8*1024*1024);cap.close();assert.equal(cap.stats().bytes,0);
 }
});

test('nonuniform complete exterior stripes compare each full source relation in a single exact batch at all proof scales',async()=>{
 const W=64,H=96,G=[4,35,60,61];
 for(const mode of ['ownership','final'])for(const scale of [1,1.8,2.7,4,5]){
  const o=canvasSource([0,0,foreign],[63,95,foreign],[10,45,old]);
  const retained=canvasSource([0,0,foreign],[63,95,foreign]),owned=canvasSource([10,45,old]),translated=canvasSource([0,0,foreign],[63,95,foreign],[14,45,chinese]);
  const paints=mode==='ownership'?[o,owned,retained,retained]:[o,translated,translated];
  const createCanvas=(w,h)=>({width:w,height:h,getContext(){return {getImageData:(...r)=>({data:this.paint(...r)})};}});
  const planes=paints.map(paint=>({viewport:{width:W,height:H},page:{render({canvas}){canvas.paint=paint;return {promise:Promise.resolve()};}}}));
  const cap=await captureNativeTransitiveScale({planes,width:W,height:H,group:G,mode,scale,binding,createCanvas});
  assert.ok(cap);assert.equal(cap.stats().pairedExteriorBatchCalls,4);
  for(let y=0;y<H;y+=32)for(let i=0;i<paints.length;i++)assert.deepEqual(new Uint8ClampedArray(cap.readers[i](0,y,W,32)),paints[i](0,y,W,32));
  cap.close();assert.equal(cap.stats().bytes,0);
 }
});

test('paired decoded source reuse is optional when idle budget cannot preserve full readback headroom',async()=>{
 const {createNativeSourceRasterCache}=await import('../src/pdf-native-source-raster-cache.mjs');
 for(const mode of ['ownership','final']){
  const s=setup({mode}),open=()=>{},cache=createNativeSourceRasterCache({sourceSha:binding.sourceSha,pageNumber:binding.pageNumber,open,createCanvas:s.createCanvas,limit:256*1024});
  for(const p of s.planes)p.viewport.transform=[1,0,0,-1,0,height];
  const cap=await captureNativeTransitiveScale({...s,width,height,group,open,sourceCache:cache});
  assert.ok(cap);assert.equal(cap.stats().pairedBaselineHits,0);assert.equal(cap.stats().pairedBaselineBytes,0);assert.equal(cap.stats().reusedBaselineStripeReads,4);
  for(const [i,read] of cap.readers.entries())assert.deepEqual(new Uint8ClampedArray(read(0,0,width,32)),s.set[i](0,0,width,32));
  assert.ok(cap.stats().peak<=256*1024);cap.close();cache.close();assert.equal(cap.stats().bytes,0);
 }
});

test('dense original decode uses private compact run cache while every independent plane remains byte exact',async()=>{
 const W=3060,H=320,G=[30,141,120,179],sc=4;
 const images=Array.from({length:4},()=>new Uint8ClampedArray(W*H*4).fill(255));
 const put=(img,x,y,v)=>img.set(v,(y*W+x)*4);
 // Thousands of nonwhite pixels on each exterior stripe exceed the prior
 // sparse source archive threshold. Their true runs still fit the same
 // private decode arena without retaining another canvas or altering RGBA.
 for(let stripe=0;stripe<10;stripe++)for(let dy=4;dy<16;dy++)for(let x=350;x<525;x++){
  const color=[x%151,dy*13,91,255];for(const i of [0,2,3])put(images[i],x,stripe*32+dy,color);
 }
 put(images[0],40,150,old);put(images[1],40,150,old);
 const source=img=>(x,y,w,h)=>{const result=new Uint8ClampedArray(w*h*4);for(let row=0;row<h;row++)result.set(img.subarray(((y+row)*W+x)*4,((y+row)*W+x+w)*4),row*w*4);return result;};
 const paints=images.map(source);
 const createCanvas=(w,h)=>({width:w,height:h,getContext(){return {getImageData:(...r)=>({data:this.paint(...r)})};}});
 const make=()=>paints.map(paint=>({viewport:{width:W,height:H},page:{render({canvas}){canvas.paint=paint;return {promise:Promise.resolve()};}}}));
 const input={width:W,height:H,group:G,mode:'ownership',scale:sc,binding,createCanvas},cap=await captureNativeTransitiveScale({...input,planes:make()});
 assert.ok(cap);assert.ok(cap.stats().pairedPackedHits>0,'real compact cache hits, not raw-prefix or absent route');assert.ok(cap.stats().pairedPackedBytes>0);
 assert.ok(cap.stats().pairedBaselineBytes<=2*1024*1024);assert.ok(cap.stats().peak<=8*1024*1024);assert.equal(cap.stats().peakAppCanvases,1);
 for(let y=0;y<H;y+=32)for(let i=0;i<4;i++)assert.deepEqual(new Uint8ClampedArray(cap.readers[i](0,y,W,32)),paints[i](0,y,W,32));
 cap.close();assert.equal(cap.stats().bytes,0);
 // Any changed neighbor word (even alpha only) must fail despite cached original decode.
 const at=(9*32+10)*W*4+351*4+3;images[2][at]=254;
 assert.equal(await captureNativeTransitiveScale({...input,planes:make()}),null);
});

test('dense exact reopened source exceeding 8 MiB uses geometry-accounted archive instead of a proof hold',async()=>{
 const width=1800,height=1800,group=[1,1,8,8],viewport={width,height,transform:[1,0,0,-1,0,height]};
 const source=(target=false,foreignChanged=false)=>(x,y,w,h)=>{
  const data=new Uint8ClampedArray(w*h*4);
  for(let dy=0;dy<h;dy++)for(let dx=0;dx<w;dx++){
   const X=x+dx,Y=y+dy,k=(dy*w+dx)*4;
   let v=Math.imul(X+1,0x45d9f3b)^Math.imul(Y+1,0x119de1f3);v^=v>>>16;v=Math.imul(v,0x45d9f3b);v^=v>>>16;
   if(X>=1&&X<8&&Y>=1&&Y<8)v=(target&&X===3&&Y===3)||(!target&&X===2&&Y===2)?0:0xffffff;
   if(foreignChanged&&X===0&&Y===0)v^=255;
   data[k]=v&255;data[k+1]=(v>>>8)&255;data[k+2]=(v>>>16)&255;data[k+3]=255;
  }return data;
 };
 const createCanvas=(w,h)=>({width:w,height:h,getContext(){return {getImageData:(...r)=>({data:this.paint(...r)})};}});
 const planes=(bad=false)=>[source(),source(true),source(true,bad)].map(paint=>({viewport,page:{render({canvas}){canvas.paint=paint;return {promise:Promise.resolve()};}}}));
 const input={width,height,group,mode:'final',binding,scale,createCanvas};
 const cap=await captureNativeTransitiveScale({...input,planes:planes()});assert.ok(cap);assert.ok(cap.stats().peak>8*1024*1024);assert.equal(cap.stats().peakAppCanvases,1);cap.close();assert.equal(cap.stats().bytes,0);
 assert.equal(await captureNativeTransitiveScale({...input,planes:planes(true)}),null,'actual exterior difference still holds');
});

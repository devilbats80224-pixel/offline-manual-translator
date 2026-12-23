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
 assert.ok(cap);const m=cap.stats().timing;assert.equal(m.renderedPlanes,4);for(const k of ['renderMs','readbackMs','compareMs'])assert.ok(Number.isSafeInteger(m[k])&&m[k]>=0);
 cap.close();
});

test('all-plane adaptive readback reserves conservative worst-case source archive capacity and checks every tail pixel',async()=>{
 const W=1024,H=385,G=[3,31,7,35],originalInk=[4,32,old],replacementInk=[5,33,chinese];
 for(const mode of ['ownership','final'])for(const adaptiveOriginalReadback of [false,true])for(const bad of [false,true]){
  const source=canvasSource(originalInk),owned=canvasSource(originalInk),retained=canvasSource(),
   visible=canvasSource(replacementInk),last=canvasSource(...(mode==='ownership'?[originalInk]:[replacementInk]),...(bad?[[W-1,H-1,foreign]]:[]));
  const set=mode==='ownership'?[source,last,retained,retained]:[source,visible,last],calls=set.map(()=>[]);
  let index=0,closed=0;
  const planes=set.map((paint,i)=>({viewport:{width:W,height:H},page:{render({canvas}){canvas.index=i;canvas.paint=paint;return {promise:Promise.resolve()};}}}));
  function createCanvas(w,h){return {width:w,get height(){return h;},set height(v){if(v===1&&h!==1)closed++;h=v;},
   getContext(){return {getImageData:(...r)=>{calls[this.index].push(r);return {data:this.paint(...r)};}};}};}
  const cap=await captureNativeTransitiveScale({planes,width:W,height:H,group:G,mode,scale,binding,createCanvas,adaptiveOriginalReadback});
  assert.equal(Boolean(cap),!bad);
  assert.equal(closed,set.length);
  assert.deepEqual(calls[0].map(r=>r[3]),adaptiveOriginalReadback?[H]:[128,128,128,1]);
  for(const reads of calls.slice(1))assert.deepEqual(reads,[[0,0,W,H]]);
  if(cap){assert.ok(cap.stats().peak<=cap.stats().limit&&cap.stats().peak>=W*H*4);cap.close();assert.equal(cap.stats().bytes,0);}
 }
});

test('adaptive readback never evicts an idle baseline, and releases reserved scratch on readback throw or cancel',async()=>{
 const {createNativeSourceRasterCache}=await import('../src/pdf-native-source-raster-cache.mjs');
 const W=1024,H=385,G=[3,31,7,35],transform=[1,0,0,-1,0,H],source=canvasSource([4,32,old]),
  visible=canvasSource([5,33,chinese]),set=[source,visible,visible];
 for(const action of ['fallback','throw','abort']){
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
  const cap=await captureNativeTransitiveScale({planes,width:W,height:H,group:G,mode:'final',scale,binding,createCanvas,open,sourceCache,signal:controller.signal,adaptiveOriginalReadback:true});
  assert.equal(Boolean(cap),action==='fallback');
  assert.equal(closed,action==='fallback'?3:2);
  if(action==='fallback')assert.deepEqual(calls[0].map(r=>r[3]),[128,128,128,1]);
  else{assert.ok(calls[0].some(r=>r[3]>128));assert.equal(calls[0].reduce((n,r)=>n+r[3],0),H);}
  assert.deepEqual(calls[1].map(r=>r[3]),action==='fallback'?[128,128,128,1]:[H]);
  cap?.close();
  const stats=sourceCache.budget.stats();
  assert.equal(stats.bytes,idleBytes);assert.equal(stats.evictions,0);assert.equal(stats.idle,1);assert.equal(leaseClosed,0);
  assert.ok(stats.peak<=stats.limit);
  sourceCache.close();assert.equal(leaseClosed,1);assert.equal(sourceCache.budget.stats().bytes,0);
 }
});

test('source batches preserve exact high-entropy pixels, worst-case headroom, idle leases and release on source cancellation',async()=>{
 const {createNativeSourceRasterCache}=await import('../src/pdf-native-source-raster-cache.mjs');
 const W=512,H=193,G=[3,31,7,35],transform=[1,0,0,-1,0,H];
 function paint(replacement,x,y,w,h){
  const pix=new Uint8ClampedArray(w*h*4);
  for(let row=0;row<h;row++)for(let col=0;col<w;col++){
   const n=(y+row)*W+x+col;
   let v=Math.imul(n+12345,0x9e3779b1);v=Math.imul(v^(v>>>16),0x85ebca6b);
   const at=(row*w+col)*4;
   pix[at]=v&255;pix[at+1]=(v>>>8)&255;pix[at+2]=(v>>>16)&255;pix[at+3]=255;
   if(replacement&&x+col===5&&y+row===33)pix.set(chinese,at);
  }
  return pix;
 }
 for(const action of ['normal','throw','abort']){
  const controller=new AbortController(),open=()=>{},calls=[[],[],[]];
  let closed=0,leaseClosed=0;
  function createCanvas(w,h){return {width:w,get height(){return h;},set height(v){if(v===1&&h!==1)closed++;h=v;},
   getContext(){return {getImageData:(...r)=>{
    calls[this.index].push(r);
    if(this.index===0&&action==='throw')throw Error('source capture failed');
    if(this.index===0&&action==='abort')controller.abort();
    return {data:paint(this.index!==0,...r)};
   }};}};}
  const planes=[0,1,2].map(i=>({viewport:{width:W,height:H,transform},page:{render({canvas}){canvas.index=i;return {promise:Promise.resolve()};}}}));
  // Available = 768 KiB: exactly enough for 192 source rows twice,
  // not 193 rows twice. The tail therefore needs a second read.
  const cache=createNativeSourceRasterCache({...binding,open,createCanvas,limit:1024*1024});
  const idle=256*1024,free=cache.budget.reserve(idle);
  assert.ok(cache.keep({...binding,mode:'ownership',scale:1,width:W,height:H,group:G,transform},{close(){leaseClosed++;free();}}));
  const cap=await captureNativeTransitiveScale({planes,width:W,height:H,group:G,mode:'final',scale,binding,createCanvas,open,sourceCache:cache,signal:controller.signal,adaptiveOriginalReadback:true});
  assert.equal(Boolean(cap),action==='normal');
  assert.deepEqual(calls[0].map(r=>r[3]),action==='normal'?[192,1]:[192]);
  assert.equal(closed,action==='normal'?3:1);
  if(cap){for(const [i,read] of cap.readers.entries())for(const coords of [[0,0,W,32],[0,H-1,W,1],[2,31,8,3]])
   assert.deepEqual(new Uint8ClampedArray(read(...coords)),paint(i!==0,...coords));cap.close();}
  const stats=cache.budget.stats();
  assert.equal(stats.bytes,idle);assert.equal(stats.evictions,0);assert.equal(stats.idle,1);assert.equal(leaseClosed,0);
  assert.ok(stats.peak<=stats.limit);
  cache.close();assert.equal(cache.budget.stats().bytes,0);assert.equal(leaseClosed,1);
 }
});

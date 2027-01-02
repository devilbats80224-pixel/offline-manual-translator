import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {createCanvas,GlobalFonts} from '@napi-rs/canvas';
import {pdfjs} from '../src/read.mjs';
import {produceLocalNativeReplacement} from '../src/pdf-native-local-provider.mjs';
import {wireFractionalNativeRegion,copyAndPaintFractionalNativeRegion} from '../src/pdf-native-fractional-region.mjs';
import {createNativePdfWorkerClient} from '../src/pdf-native-worker-boundary.mjs';
import {readWorkerNativeReplacement} from '../src/pdf-native-final-review.mjs';
import {createSameHostNativeReproof} from '../src/pdf-native-host-reproof.mjs';
import {startNativeReviewJob} from '../src/pdf-native-review-budget.mjs';
import {makeNativeWorkerBrowserFixture,nativeWorkerFixturePlan} from './native-worker-browser-fixture.mjs';

const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
const make=(w,h)=>{
 const c=createCanvas(w,h);c.toBlob=f=>void c.encode('png').then(b=>f(new Blob([b],{type:'image/png'})));return c;
};

async function exercise(mode){
 const saved=globalThis.FontFace,savedCanvas=globalThis.OffscreenCanvas;
 let stagedCopies=0,stagedAllocated=0,stageSize=0;
 globalThis.OffscreenCanvas=class{
  #native;#ctx;
  constructor(w,h){this.#native=make(w,h);stagedAllocated++;stageSize=w*h;}
  get width(){return this.#native.width;} set width(v){this.#native.width=v;stageSize=v*this.#native.height;}
  get height(){return this.#native.height;} set height(v){this.#native.height=v;stageSize=v*this.#native.width;}
  getContext(kind,opts){
   if(this.#ctx)return this.#ctx;const inner=this.#native.getContext(kind,opts);
   this.#ctx=new Proxy(inner,{get:(target,key)=>{
    if(key==='canvas')return this;
    if(key==='putImageData')return (...args)=>{stagedCopies++;return target.putImageData(...args);};
    const value=target[key];return typeof value==='function'?value.bind(target):value;
   }});return this.#ctx;
  }
 };
 globalThis.FontFace=class{
  constructor(family,data){
   this.family=family;assert.ok(GlobalFonts.register(Buffer.from(data),family));this.loaded=Promise.resolve(this);
  }
 };
 const ownerDocument={fonts:{add(){},delete(){}}};
 const normal=(data,options={})=>pdfjs.getDocument({data,disableFontFace:false,useSystemFonts:true,ownerDocument,...options});
 const outline=(data,options={})=>pdfjs.getDocument({data,disableFontFace:true,useSystemFonts:true,...options});
 const version='a'.repeat(64),source=Uint8Array.from(await makeNativeWorkerBrowserFixture()),sourceSha=sha(source);
 const {plan,allPageUnits}=nativeWorkerFixturePlan();
 let workerEdge, workerStops=0,hostCanvases=0;
 const client=createNativePdfWorkerClient({version,start(){
  const cancel=new AbortController();
  return {terminate(){workerStops++;cancel.abort();},postMessage(job){
   void (async()=>{
    const staged=await produceLocalNativeReplacement({...job,signal:cancel.signal,opaquePaperReview:true,
     open:outline,OPS:pdfjs.OPS,createCanvas:make,onFractional:x=>workerEdge=x});
    if(!staged||!workerEdge||cancel.signal.aborted)return;
    const bytes=staged.read('export'),fractional=wireFractionalNativeRegion(workerEdge.receipt,workerEdge.view);
    job.replyPort.postMessage({kind:'reviewed',version,nonce:job.nonce,sourceSha,finalSha:staged.binding.finalSha,
     pageNumber:1,renderMode:'opaque',proofs:staged.proofs,bytes,fractional},[bytes.buffer,fractional.host.buffer,fractional.rgba.buffer]);
   })();
  }};
 }});
 try{
  let budget,failure,clockShift=0;
  budget=startNativeReviewJob({clock:()=>performance.now()+clockShift,work:async signal=>{
   try{
   const job={source,sourceSha,plan,allPageUnits,signal,hostRenderer:normal,renderMode:'opaque',fractionalPreview:true};
   const receipt=await client(job);
   assert.ok(receipt,'synthetic Worker must produce its own approved proof');
   const workerReview=await readWorkerNativeReplacement({...job,receipt,version,open:normal});
   assert.ok(workerReview);
   const sameHost=createSameHostNativeReproof({open:normal,createCanvas:(...args)=>{hostCanvases++;return make(...args);},OPS:pdfjs.OPS});
   const input={source,workerReview,plan,allPageUnits,signal,remaining:budget.remaining,renderer:normal};
   if(mode==='foreignRenderer'){
    // This is an independent admission scenario, not a phase of original paint.
    // Both verdicts below still use this job's identical, unextended deadline.
    const otherRenderer=(...args)=>normal(...args);
    const otherHost=createSameHostNativeReproof({open:otherRenderer,createCanvas:make,OPS:pdfjs.OPS});
    assert.equal(await otherHost({...input,renderer:otherRenderer}),null);
    const rereviewed=await readWorkerNativeReplacement({...job,receipt,version,open:otherRenderer});
    assert.ok(rereviewed,'ordinary export verification remains separately compatible');
    assert.ok(!signal.aborted&&budget.remaining()>=300,'foreign-renderer assertion must reach the live witness guard');
    assert.equal(await otherHost({...input,workerReview:rereviewed,renderer:otherRenderer}),null);
    assert.ok(await sameHost(input),'foreign renderer must not consume the original job witness');
    return true;
   }
   assert.equal(await sameHost({...input,renderer:outline}),null);
   assert.equal(await sameHost({...input,remaining:()=>1}),null);
   const expired=startNativeReviewJob({work:()=>null});expired.cancel();
   assert.equal(await sameHost({...input,signal:expired.signal,remaining:expired.remaining}),null);
   const wrong=new AbortController();
   assert.equal(await sameHost({...input,signal:wrong.signal}),null);

   assert.equal(await sameHost({...input,plan:{...plan,scope:[...plan.scope.slice(0,3),plan.scope[3]+1]}}),null);
   const tampered=source.slice();tampered[16]^=1;
   assert.equal(await sameHost({...input,source:tampered}),null);
   let getterReads=0;
   const extra={...plan,unit:{...plan.unit,get untrusted(){getterReads++;return 'unexpected';}}};
   assert.equal(await sameHost({...input,plan:extra}),null);
   assert.equal(await sameHost({...input,allPageUnits:Array(193).fill(allPageUnits[0])}),null);
   const oversized=[{...allPageUnits[0],boxes:[{...allPageUnits[0].boxes[0],text:'a'.repeat(1025)}]}];
   assert.equal(await sameHost({...input,allPageUnits:oversized}),null);
   const substituted=allPageUnits.map((u,i)=>i===1?{...u,boxes:u.boxes.map(b=>({...b,y:b.y+1}))}:u);
   assert.equal(await sameHost({...input,allPageUnits:substituted}),null);
   assert.deepEqual({getterReads,hostCanvases},{getterReads:0,hostCanvases:0});
   let replay;
   if(mode==='normal'){
    let fresh;fresh=startNativeReviewJob({work:signal=>sameHost({...input,signal,remaining:fresh.remaining})});
    replay=await fresh.pending;

   }
   const local=await sameHost(input);assert.ok(local,'Host-normal font raster must pass its own exact proof');
   assert.ok(Number.isSafeInteger(local.peakArchive)&&local.peakArchive>0,'observed actual lossless backing; independent source/target proof controls acceptance, not a fixed byte quota');
   if(['expiry','cancel','view'].includes(mode))return local;
   assert.equal(await sameHost(input),null,'only one proof attempt for the originating Worker job');

   const task=normal(source.slice());let old,target;
   try{
    const page=await(await task.promise).getPage(1),viewport=page.getViewport({scale:1200/792});
    old=make(928,1200);target=make(928,1200);await page.render({canvas:old,viewport,background:'white'}).promise;
    const a=old.getContext('2d'),b=target.getContext('2d'),before=sha(a.getImageData(0,0,928,1200).data);
    assert.equal(copyAndPaintFractionalNativeRegion({receipt:workerEdge.receipt,view:workerEdge.view,source:a,target:b,signal}),null);
    const use=(stage,opts={})=>stage.commit({source:a,renderer:normal,shouldStop:()=>false,...opts});
    assert.equal(use(local,{shouldStop:undefined}),null,'view guard cannot be omitted');
    assert.equal(use(local,{renderer:outline}),null);
    const priorTarget=sha(b.getImageData(0,0,928,1200).data);
    assert.equal(use(local,{target:b}),null,'visible caller-owned staging target is forbidden');
    assert.equal(use(local,{target:a}),null,'source alias is forbidden');
    assert.equal(stagedAllocated,0);
    if(mode==='mid'){
     const aborted=use(local,{shouldStop:()=>stagedCopies>=2});
     assert.equal(aborted,null);
     assert.equal(stagedCopies,2,'stop after genuinely partial offscreen stripe work');
     assert.equal(stagedAllocated,1);assert.equal(stageSize,1);
     assert.equal(sha(b.getImageData(0,0,928,1200).data),priorTarget);
     assert.equal(sha(a.getImageData(0,0,928,1200).data),before);
     return true;
    }
    const remainingAtCommit=Math.ceil(budget.remaining());
    const actual=use(local);
    assert.ok(actual,`produce an opaque hold, not the mutable canvas (remaining before/after commit: ${remainingAtCommit}/${Math.ceil(budget.remaining())} ms; cancelled: ${signal.aborted})`);
    assert.equal('canvas' in actual,false);
    assert.equal(stagedAllocated,1);
    if(mode==='takeExpiry'){
     const owned=old;old=null;return {actual,a,owned};
    }
    if(mode==='takeMutation'){a.fillStyle='#8d041d';a.fillRect(0,1,1,1);}
    let entered=0,inner;
    const current={source:a,renderer:normal,shouldStop(){
     entered++;
     if(entered===1&&mode==='takeReenter')inner=actual.take({source:a,renderer:normal,shouldStop:()=>false});
     if(entered===1&&mode==='takeThrow')throw Error('independent caller view guard stopped');
     if(entered===1&&mode==='takeDiscard')actual.discard();
     if(entered===1&&mode==='takeClock')clockShift=9001;
     // Previous logic executed callback 41 after scanning all 38 stripes.
     if(entered===41&&mode==='takeOldExterior'){a.fillStyle='#8d041d';a.fillRect(0,1,1,1);}
     if(entered===1&&mode==='takeCallbackMutation'){a.fillStyle='#8d041d';a.fillRect(0,1,1,1);}

     return false;
    }};
    const last=actual.take(current);
    if(mode==='takeReenter'){assert.equal(inner,null,'only the outer call can claim the stage');assert.equal(entered,1);}
    if(mode==='takeThrow'||mode==='takeDiscard'||mode==='takeClock'){
     if(mode!=='takeThrow')assert.equal(entered,1,'external guard must run before final readback');
     if(mode==='takeClock')clockShift=0;
     assert.equal(last,null,'no staged artifact after guard throws or discard overtakes');
     assert.equal(stageSize,1);
     assert.equal(sha(b.getImageData(0,0,928,1200).data),priorTarget);
     assert.equal(sha(a.getImageData(0,0,928,1200).data),before);
     assert.equal(actual.take(current),null);
     return true;
    }
    if(mode==='takeMutation'||mode==='takeCallbackMutation'){
     assert.equal(last,null,'first consume must enforce current deadline and whole exterior equality');
     assert.equal(stageSize,1);
     assert.equal(sha(b.getImageData(0,0,928,1200).data),priorTarget);
     return true;
    }
    if(mode==='takeOldExterior')assert.equal(entered,1,'externally supplied guard must not run after final pixel verification');
    assert.ok(last?.pixels>0&&last.canvas!==a.canvas&&last.canvas!==b.canvas);
    assert.equal(actual.take({source:a,renderer:normal,shouldStop:()=>false}),null);
    assert.equal(stageSize,928*1200);
    assert.equal(sha(b.getImageData(0,0,928,1200).data),priorTarget);
    assert.equal(sha(a.getImageData(0,0,928,1200).data),before);
    assert.equal(workerStops,1);
    const secondWrite=use(local);
    last.canvas.width=last.canvas.height=1;
    assert.deepEqual({newJob:!!replay,secondWrite:!!secondWrite},
     {newJob:false,secondWrite:false},'No fresh job or replay may succeed');

    return true;
   }finally{if(old)old.width=old.height=1;if(target)target.width=target.height=1;await task.destroy();}
   }catch(error){failure=error;throw error;}
  }});
  const result=await budget.pending;
  if(failure)throw failure;
  if(mode==='takeExpiry'){
   assert.ok(result&&budget.remaining()>0&&!budget.signal.aborted);
   try{
    clockShift=9001;
    assert.equal(result.actual.take({source:result.a,renderer:normal,shouldStop:()=>false}),null,
     'settled valid work cannot expose buffered pixels after its original deadline');
    assert.equal(stageSize,1);assert.equal(budget.signal.aborted,false);
   }finally{result.owned.width=result.owned.height=1;}
  }else if(!['expiry','cancel','view'].includes(mode))assert.equal(result,true);
  else{
   assert.ok(result&&budget.remaining()>0&&!budget.signal.aborted,'settled result still has the originating absolute clock');
   if(mode==='expiry')clockShift=9001;
   else if(mode==='cancel')budget.cancel();
   let accessed=0;
   const inaccessible={get canvas(){accessed++;throw Error('expired stage touched a destination');}};
   assert.equal(result.commit({source:inaccessible,renderer:normal,shouldStop:()=>mode==='view'}),null);
   assert.equal(accessed,0);
   assert.equal('receipt' in result,false,'do not expose a generic staging token');
  }
 }finally{
  if(saved===undefined)delete globalThis.FontFace;else globalThis.FontFace=saved;
  if(savedCanvas===undefined)delete globalThis.OffscreenCanvas;else globalThis.OffscreenCanvas=savedCanvas;
 }
}
test('source-locked host proof rejects old mixed faces, replay and oversized input',()=>exercise('normal'));
test('foreign-renderer proof cannot consume the original live job witness',()=>exercise('foreignRenderer'));
test('a settled proof with an expired originating clock cannot make its FIRST paint',()=>exercise('expiry'));
test('view cancellation after settlement revokes its unconsumed first paint',()=>exercise('cancel'));
test('view guard stops the first paint before touching the source or staging destination',()=>exercise('view'));

test('mid-stripe stop can only touch an internally allocated offscreen stage and cannot expose it',()=>exercise('mid'));
test('expired unconsumed offscreen stage cannot be taken',()=>exercise('takeExpiry'));
test('changed original exterior invalidates the already painted offscreen stage',()=>exercise('takeMutation'));
test('a proof factory refuses a missing detached platform canvas capability',()=>{
 assert.equal(typeof globalThis.OffscreenCanvas,'undefined');
 assert.equal(createSameHostNativeReproof({open:()=>null,createCanvas:make,OPS:pdfjs.OPS}),null);
});

test('nested take cannot steal the outer staging acquisition',()=>exercise('takeReenter'));
test('discard in the last external guard cannot return a null canvas object',()=>exercise('takeDiscard'));
test('a throwing view guard discards the stage without exposing or modifying visible pixels',()=>exercise('takeThrow'));

test('the final external guard cannot advance the original clock and still expose staging',()=>exercise('takeClock'));

test('former post-scan callback cannot mutate a passed exterior before handoff',()=>exercise('takeOldExterior'));
test('final external callback changes exterior before exact scan and fails it',()=>exercise('takeCallbackMutation'));

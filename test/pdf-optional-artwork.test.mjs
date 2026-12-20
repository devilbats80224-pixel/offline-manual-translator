import test from 'node:test';
import assert from 'node:assert/strict';
import {setTimeout as pause} from 'node:timers/promises';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {reviewedRasterWordmarkAsset,verifiedRasterWordmark,publishRasterWordmark} from '../src/reviewed-figure-scope.mjs';

let api;
try{api=await import('../src/pdf-optional-artwork.mjs');}catch(e){if(e.code!=='ERR_MODULE_NOT_FOUND')throw e;}
const probe=(...args)=>api?.readOptionalPdfImage?.(...args);
const sourceImage={width:353,height:173,digest:'2b19003ff9dfe50b12d2968c5751405816c29a8f94e807f15944e15768c2fcf6'};
const imageStore=value=>({
 ready:false,polls:0,reads:0,callbacks:0,
 has(){this.polls++;return this.ready;},
 get(_id,cb){this.reads++;if(cb){this.callbacks++;return null;}if(!this.ready)throw new Error('object unresolved');return value;}
});
const finish=(p,ms=200)=>Promise.race([p,pause(ms,'HUNG')]);
test('optional wordmark uses native PDF objects only when ready and never installs the stuck callback',async()=>{
 const store=imageStore(sourceImage);
 const hints=await finish(probe(store,'absent',{timeoutMs:8,intervalMs:2}));
 assert.equal(hints,null);
 assert.equal(store.reads,0);assert.equal(store.callbacks,0);
 assert.ok(store.polls>=1);
 const after=store.polls;store.ready=true;await pause(14);
 assert.equal(store.polls,after,'timer must stop; later arrival is not auto-applied');
 const next=await probe(store,'later',{timeoutMs:0});
 assert.deepEqual(next,sourceImage);
});
test('existing stop signal and stopped predicate end pending logo waits without a callback, even if source later appears',async()=>{
 const store=imageStore(sourceImage),cancel=new AbortController();
 const changes=[];
 const signal={
   get aborted(){return cancel.signal.aborted;},
   addEventListener(...args){changes.push('add');cancel.signal.addEventListener(...args);},
   removeEventListener(...args){changes.push('remove');cancel.signal.removeEventListener(...args);}
 };
 const p=probe(store,'pending',{timeoutMs:150,intervalMs:8,signal});
 cancel.abort();
 assert.equal(await finish(p,75),null);
 assert.deepEqual(changes,['add','remove']);
 const count=store.polls;
 await pause(14);
 assert.equal(store.polls,count);
 store.ready=true;
 assert.equal(await probe(store,'ready-but-cancelled',{signal}),null);
 let ticks=0;
 const predicate=await probe(imageStore(sourceImage),'pending',{timeoutMs:150,intervalMs:2,shouldStop:()=>++ticks>2});
 assert.equal(predicate,null);
});
test('pending optional artwork does not hold either native page discovery or a native export continuation',async()=>{
 const budget=api?.createOptionalPdfArtworkWait?.({timeoutMs:8,intervalMs:2,totalMs:14});
 assert.ok(budget);
 const store=imageStore(sourceImage),events=[];
 for(const label of ['cold text page ready','ordinary native export complete']){
  const optional=await finish(budget.read(store,'missing'));
  assert.equal(optional,null);events.push(label);
 }
 assert.deepEqual(events,['cold text page ready','ordinary native export complete']);
 store.ready=true;
 assert.deepEqual(await budget.read(store,'already-ready'),sourceImage,'ready assets remain eligible after wait budget is used');
 assert.equal(store.callbacks,0);
});
test('reviewed three-strip logo still paints once; same dimensions with a distinct two-line mark do not authorize painting',async()=>{
 const ready=imageStore(sourceImage);ready.ready=true;
 const identity=await probe(ready,'positive',{timeoutMs:0});
 const exact=verifiedRasterWordmark({asset:identity,anchor:[20,40,373,213]});
 const measure=()=>({width:22,left:11,right:11,ascent:5,descent:4});
 let paintCalls=0;
 assert.equal((await publishRasterWordmark(exact,measure,async rows=>{paintCalls++;return rows.length===3;}))?.length,3);
 const p=Buffer.alloc(353*173*4,255);
 for(const top of [14,73])for(let y=top;y<top+12;y++)for(let x=80;x<220;x++)p.fill(0,(y*353+x)*4,(y*353+x)*4+3);
 const lookalike={width:353,height:173,digest:createHash('sha256').update(p).digest('hex')};
 const other=imageStore(lookalike);other.ready=true;
 const recognized=await probe(other,'two-line',{timeoutMs:0});
 assert.equal(reviewedRasterWordmarkAsset(recognized),null);
 assert.equal(verifiedRasterWordmark({asset:recognized,anchor:[20,40,373,213]}),null);
 assert.equal(paintCalls,1);
});
test('cold recognition and both export lookups actually use the optional bounded artwork gate',async()=>{
 const text=await readFile(new URL('../src/layout.mjs',import.meta.url),'utf8');
 assert.match(text,/createOptionalPdfArtworkWait/);
 assert.doesNotMatch(text,/new Promise\(resolve=>store\.get\(name,resolve\)\)/);
});

test('closing a comparison ends an active optional PDF lookup without changing the native preview contract',async()=>{
 const {getPdfDirectPreview,clearPdfDirectPreview}=await import('../src/pdf-preview-scope.mjs');
 const store=imageStore(sourceImage);let started;
 const start=new Promise(r=>{started=r;});
 const native={p:1};
 const job={sections:[{p:1}],imageSections:[],doc:{sections:[{p:1}],export:async (_a,_b,_p,_canvases,control)=>{
  started();
  const artwork=await api.createOptionalPdfArtworkWait({...control,timeoutMs:200,intervalMs:4}).read(store,'pending');
  return {direct:true,native,artwork};
 }}};
 const generated=getPdfDirectPreview(job,1,()=>[{},{}]);
 await start;
 clearPdfDirectPreview(job);
 const result=await finish(generated,85);
 assert.equal(result?.pdf?.native,native);
 assert.equal(result.pdf.artwork,null);
 assert.equal(store.callbacks,0);
});

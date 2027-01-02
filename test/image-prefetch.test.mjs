import {readReviewedOriginalRasterPartitionLabel} from '../src/reviewed-original-raster-partition-source.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {prefetchImagePages,chooseBatchImagePrefetchOwner} from '../src/image-prefetch.mjs';

test('recognition starts before body translation requests any recognized page',async()=>{
 const calls=[];
 const p=prefetchImagePages(async(emit,signal)=>{
   calls.push('start');
   await emit(1,{labels:[{text:'Screen Label'}]});
   calls.push('recognized');
 },{maxBytes:1_000});
 await Promise.resolve();await Promise.resolve();
 assert.deepEqual(calls,['start','recognized']);
 assert.deepEqual(await p.take(1),{labels:[{text:'Screen Label'}]});
 assert.equal(await p.take(2),null);
 await p.close();
});
test('completed page survives buffer pressure; true worker errors remain distinct',async()=>{
 let stopped=false;
 const p=prefetchImagePages(async(emit,signal)=>{
   await emit(1,{text:'ok'});
   await emit(2,{text:'abc'.repeat(100)});
   stopped=signal.aborted;
 },{maxBytes:50});
 assert.deepEqual(await p.take(1),{text:'ok'});
 assert.deepEqual(await p.take(2),{text:'abc'.repeat(100)});
 assert.equal(stopped,false);
 await p.close();
 const q=prefetchImagePages(async()=>{throw Error('worker failed');});
 assert.equal(await q.take(1),null);
 await q.close();
});

test('two OCR lanes steal unclaimed pages while a slow first page retains ordered publication',async()=>{
 const {scanImageGroups,chooseImageLanes}=await import('../src/image-prefetch.mjs');
 const active=[],emitted=[];
 let release;
 const waiting=new Promise(r=>{release=r;});
 const options={first:1,last:10,lanes:2,shouldStop:()=>false,emit:(index)=>emitted.push(index)};
 await scanImageGroups(async(first,last,send)=>{
   active.push([first,last]);
   if(first===1)await waiting;
   for(let i=first;i<=last;i++)send(i,{labels:[]});
   if(first===8){
     assert.deepEqual(emitted,[]);
     release();
   }
 },options);
 assert.deepEqual(active.sort((a,b)=>a[0]-b[0]),Array.from({length:10},(_,i)=>[i+1,i+1]));
 assert.deepEqual(emitted,[1,2,3,4,5,6,7,8,9,10]);
 assert.equal(chooseImageLanes({pages:18,memory:8,cores:8,pointer:'fine'}),4);
 assert.equal(chooseImageLanes({pages:10,memory:8,cores:4,pointer:'fine'}),2);
 assert.equal(chooseImageLanes({pages:13,memory:8,cores:3,pointer:'fine'}),1);
 assert.equal(chooseImageLanes({pages:13,memory:undefined,cores:10,pointer:'fine'}),1);
 assert.equal(chooseImageLanes({pages:9,memory:16,cores:10,pointer:'fine'}),5);
 assert.equal(chooseImageLanes({pages:13,memory:16,cores:10,pointer:'none'}),5);
 assert.equal(chooseImageLanes({pages:4,memory:8,cores:8,pointer:'fine'}),4);
 assert.equal(chooseImageLanes({pages:18,memory:2,cores:8,pointer:'fine'}),1);
 assert.equal(chooseImageLanes({pages:18,memory:8,cores:8,pointer:'coarse'}),4);
});

test('an incomplete range cannot silently allow later OCR pages through',async()=>{
 const {scanImageGroups}=await import('../src/image-prefetch.mjs');
 const emitted=[];
 await assert.rejects(scanImageGroups(async(first,last,emit)=>{
  if(first===1){emit(1,{});throw new Error('worker incomplete');}
  for(let i=first;i<=last;i++)emit(i,{});
 },{first:1,last:8,lanes:2,shouldStop:()=>false,emit:i=>emitted.push(i)}),/worker incomplete/u);
 assert.deepEqual(emitted,[]);
});

test('PDF artwork source loads once per lane across groups and closes each task once',async()=>{
 const {scanImageGroups,createDocumentIllustrationSession}=await import('../src/image-prefetch.mjs');
 assert.equal(typeof createDocumentIllustrationSession,'function','share a PDF source task per illustration lane');
 const opens=[],closes=[],seen=[];
 const owner=createDocumentIllustrationSession(lane=>{
  opens.push(lane);
  return {promise:Promise.resolve({document:'immutable-fixture',lane}),destroy(){closes.push(lane);}};
 },async(source,first,last,emit,stop)=>{
  assert.equal(source.document,'immutable-fixture');
  for(let p=first;p<=last&&!stop();p++)emit(p,{labels:[]});
 });
 try{
  await scanImageGroups((first,last,accept,stop,lane)=>owner.scan(lane,first,last,accept,stop),{
   first:1,last:13,lanes:2,shouldStop:()=>false,emit:p=>seen.push(p),
  });
 }finally{await owner.close();await owner.close();}
 assert.deepEqual(seen,Array.from({length:13},(_,i)=>i+1));
 assert.deepEqual(opens.sort(),[0,1]);assert.deepEqual(closes.sort(),[0,1]);
});

test('cancellation during PDF source loading releases the caller and destroys once',async()=>{
 const {createDocumentIllustrationSession}=await import('../src/image-prefetch.mjs');
 const ctl=new AbortController(),stalled=new Promise(()=>{});
 let loads=0,closed=0,scans=0;
 const owner=createDocumentIllustrationSession(()=>{loads++;return {promise:stalled,destroy(){closed++;}};},
  ()=>{scans++;},ctl.signal);
 const pending=owner.scan(0,1,4,()=>{},()=>false);
 await Promise.resolve();ctl.abort();
 await assert.rejects(pending,{name:'AbortError'});
 await owner.close();assert.deepEqual([loads,closed,scans],[1,1,0]);
});

test('a changed document identity cannot use a previous PDF source or open another lane',async()=>{
 const {createDocumentIllustrationSession}=await import('../src/image-prefetch.mjs');
 const original={},other={};
 let current=original,opens=0,closes=0,scans=0;
 const owner=createDocumentIllustrationSession(()=>{opens++;return {promise:Promise.resolve(original),destroy(){closes++;}};},
  ()=>{scans++;},null,()=>current===original);
 await owner.scan(0,1,4,()=>{},()=>false);
 current=other;
 await assert.rejects(owner.scan(1,5,8,()=>{},()=>false),{name:'AbortError'});
 await owner.close();
 assert.deepEqual([opens,scans,closes],[1,1,1]);
});


test('phase observation is sourced from the active scan and cannot reject an OCR page',async()=>{
 const {createDocumentIllustrationSession}=await import('../src/image-prefetch.mjs');
 const ctl=new AbortController(),phases=[],rows=[];
 const owner=createDocumentIllustrationSession(()=>({promise:Promise.resolve({}),destroy(){}}),
  async(_page,_lo,_hi,emit,_stop,_recognize,_signal,observe)=>{
   observe('whole-image',3,0,0,1500);
   emit(3,{labels:['kept']});
   ctl.abort();
   observe('image-crop',3,1,1,400);
  },ctl.signal);
 await assert.rejects(owner.scan(0,3,3,(_p,r)=>rows.push(r),()=>false,()=>[],(...args)=>{
  phases.push(args);throw Error('Observer failure must not alter outputs');
 }),{name:'AbortError'});
 await owner.close();
 assert.deepEqual(phases,[['whole-image',3,0,0,1500]]);
 assert.deepEqual(rows,[{labels:['kept']}]);
});

test('short image-heavy documents qualify for the already bounded two-lane plan without changing total ordered OCR work',async()=>{
 const {chooseImageLanes,scanImageGroups,sourceImageWorkload}=await import('../src/image-prefetch.mjs');
 const {readFileSync}=await import('node:fs');
 const pins=JSON.parse(readFileSync(new URL('./novellus-whole-source-pins.json',import.meta.url)));
 const counts=pins.pages.map(p=>p.rasterRegionSHAs.length);
 assert.equal(counts.length,9);assert.equal(counts.reduce((a,b)=>a+b,0),33);
 const doc={sections:counts.map((_,i)=>({p:i+1})),graphicInventoryAt:p=>({rasterCount:counts[p-1],needsQuickScan:true})};
 const caps={pages:9,memory:8,cores:4,pointer:'fine'},workload=sourceImageWorkload(doc,1,9);
 assert.deepEqual(workload,counts);assert.equal(chooseImageLanes({...caps,workload}),2);assert.equal(chooseImageLanes({...caps,workload,pointer:'coarse'}),2);
 for(const bad of [{memory:undefined},{memory:2},{cores:3}])assert.equal(chooseImageLanes({...caps,workload,...bad}),1);
 for(const unknown of [{workload:null},{workload:new Array(9)},{workload:counts.slice(1)},{workload:[...counts.slice(0,8),NaN]},{workload:[...counts.slice(0,8),-1]}])assert.equal(chooseImageLanes({...caps,workload,...unknown}),2);
 assert.equal(chooseImageLanes({...caps,workload:Array(9).fill(1)}),2);
 assert.equal(chooseImageLanes({...caps,workload:[33,0,0,0,0,0,0,0,0]}),1);
 assert.equal(sourceImageWorkload({...doc,graphicInventoryAt:p=>p===4?undefined:doc.graphicInventoryAt(p)},1,9),null);
 const scan=async lanes=>{
  const calls=[],emitted=[];
  await scanImageGroups(async(first,last,send,stopped,lane)=>{
   for(let p=first;p<=last&&!stopped();p++){
    const rows=Array.from({length:counts[p-1]+1},(_,i)=>[p,i]);calls.push(...rows);
    await Promise.resolve();send(p,{rows,sourceCoverage:'unknown'});
   }
  },{first:1,last:9,lanes,shouldStop:()=>false,emit:(p,r)=>emitted.push([p,r])});
  return {calls:calls.sort((a,b)=>a[0]-b[0]||a[1]-b[1]),emitted};
 };
 const serial=await scan(1);assert.equal(serial.calls.length,42);assert.deepEqual(await scan(2),serial);
});

test('actual scan caller counts every OCR invocation by mode without replacing crop outputs or admitting held work',async()=>{
 const {createImageRecognitionCounter,createImagePipelineTiming}=await import('../src/image-prefetch.mjs');
 const {readFileSync}=await import('node:fs');
 const app=readFileSync(new URL('../src/app.mjs',import.meta.url),'utf8');
 const start=app.indexOf('async function scanImageRange('),end=app.indexOf('function appendImageSection(',start);
 const compile=new Function('current','$','activeGlossary','catalogStamp','coverageRevision','reportImagePipelineTiming','memoryScopeFor',app.slice(start,end)+';return scanImageRange;');
 let clock=100;const job={doc:{},ocrWork:createImageRecognitionCounter(),ocrPipelineTiming:createImagePipelineTiming({pageCurrent:()=>true,clock:()=>clock})},progress={dataset:{}},calls=[],results=[];
 const readingRevision=['current-source','terms'];
 const scan=compile(job,()=>progress,()=> 'current',()=> 'catalog',()=>readingRevision,(_job,timing)=>{progress.dataset.ocrPipelineTiming=JSON.stringify(timing.snapshot());},()=> 'fixture-scope');
 const signal=new AbortController();
 const ocr={signal:signal.signal,async recognize(lane,frame,mode,_memo,_page,onStart){onStart();calls.push([lane,frame,mode]);clock+=5;return [{frame}];},illustrations:{async scan(lane,lo,hi,deliver,stopped,recognize,observe,_confirm,revision){
  assert.equal(revision,readingRevision);
  const rows=[];observe('page-open',lo);observe('render',lo);clock+=7;
  for(const [stage,frame,mode] of [['whole-image','full',undefined],['suspect-crop','retry',7],['image-crop','image',11],['unknown','opaque',11]]){
   if(stage.endsWith('crop')){observe('crop-render',lo);clock+=3;}observe(stage,lo);rows.push(...await recognize(frame,mode));
  }
  // A planned but not executed crop must not appear in the counters.
  observe('image-crop',lo);deliver(lo,{labels:rows,sourceCoverage:'unknown'});
 }}};
 await scan(job,1,1,(_p,r)=>results.push(r),()=>false,ocr,0,true);
 assert.deepEqual(calls,[[0,'full',undefined],[0,'retry',7],[0,'image',11],[0,'opaque',11]]);
 assert.deepEqual(results,[{labels:[{frame:'full'},{frame:'retry'},{frame:'image'},{frame:'opaque'}],sourceCoverage:'unknown'}]);
 assert.deepEqual(JSON.parse(progress.dataset.ocrWork),{wholeImage:1,suspectCrop:1,imageCrop:1,other:1,completed:4});
 const timing=JSON.parse(progress.dataset.ocrPipelineTiming).rows[0];assert.deepEqual([timing.scanPasses,timing.renderMs,timing.cropRenderMs,timing.recognizeCalls,timing.recognizeCompleted,timing.recognizeMs,timing.sourceReadyAt],[1,7,6,4,4,20,33]);
 // Actual cancelled recognition remains an attempt, without a completed
 // observation or a committed result. It cannot become coverage.
 ocr.illustrations.scan=async(_lane,lo,_hi,deliver,_stopped,recognize,observe)=>{
  observe('whole-image',lo);await recognize('cancelled');deliver(lo,{labels:['never']});
 };
 ocr.recognize=async(_lane,_frame,_mode,_memo,_page,onStart)=>{onStart();signal.abort();throw new DOMException('cancelled','AbortError');};
 await assert.rejects(scan(job,2,2,(_p,r)=>results.push(r),()=>false,ocr,0,true),{name:'AbortError'});
 assert.deepEqual(JSON.parse(progress.dataset.ocrWork),{wholeImage:2,suspectCrop:1,imageCrop:1,other:1,completed:4});
 assert.equal(results.length,1);
});

test('actual app confirmation policy is deterministic, current and source-only; callback reaches the bounded document session',async()=>{
 const {readFileSync}=await import('node:fs');
 const {createDocumentIllustrationSession}=await import('../src/image-prefetch.mjs');
 const app=readFileSync(new URL('../src/app.mjs',import.meta.url),'utf8');
 const start=app.indexOf('async function scanImageRange('),end=app.indexOf('function appendImageSection(',start);
 const compile=new Function('current','$','activeGlossary','catalogStamp','termsFor','bulkSourceFence','readApprovedDomainRelation','approvedBrandTerm','approvedEtchEquipmentTerm','readSupplyLabel','safeLabels','exactVerifiedEquipmentLabel','guardDomainSenseDraft','renderText','reviewedNativeOcrPage','isPublicTechnicalImagePage','bulkClaimAt','graphicSourceUnknownAt','ocrConfirmationRevision','nativeSelectionEpoch','memoryEpoch','scopedLexicalRevision','stickyHeldConfirmationCurrent','coverageRevision','memoryScopeFor',app.slice(start,end)+';return {scanImageRange,bump:()=>{ocrConfirmationRevision++;}};');
 const job={doc:{sections:[{units:[]}]}},progress={dataset:{}},terms=new Map([['focus','對焦']]);
 let current=true,override=false,mode='valid';
 const fence=()=>({current:()=>current,overridden:()=>override}),none=()=>null;
 const {stickyHeldConfirmationCurrent}=await import('../src/ocr-coverage.mjs');
 const readingRevision=['source-identity','terms'];
 const {scanImageRange:scan,bump}=compile(job,()=>progress,()=> 'current',()=> 'catalog',()=>terms,fence,none,none,none,none,none,none,(_s,d)=>d,
  async(source,_terms,call)=>{
   if(mode==='provider')try{call('draft');}catch{}
   return {text:mode==='wrong'?'其他（FOCUS）':'對焦（FOCUS）',review:mode==='review',untranslated:false};
  },()=>false,()=>false,()=>[],()=>0,1,1,1,1,stickyHeldConfirmationCurrent,()=>readingRevision,()=> 'fixture-scope');
 const owner=createDocumentIllustrationSession(()=>({promise:Promise.resolve({}),destroy(){}}),
  async(_source,lo,_hi,deliver,_stop,_recognize,_signal,_observe,confirm,revision)=>{
   assert.equal(revision,readingRevision);
   assert.equal(typeof confirm,'function');
   const verified=await confirm(lo,'FOCUS');assert.ok(verified?.current());
   current=false;assert.equal(verified.current(),false);assert.equal(await confirm(lo,'FOCUS'),null);current=true;assert.equal(verified.current(),false);
   override=true;assert.equal(await confirm(lo,'FOCUS'),null);override=false;
   for(const m of ['provider','wrong','review']){mode=m;assert.equal(await confirm(lo,'FOCUS'),null);}
   mode='valid';assert.equal(await confirm(lo,'UNKNOWN'),null);
   const transient=await confirm(lo,'FOCUS');assert.ok(transient.current());bump();bump();assert.equal(transient.current(),false);
   deliver(lo,{labels:[]});
  });
 try{await scan(job,1,1,()=>{},()=>false,{signal:new AbortController().signal,illustrations:owner},0,true);}
 finally{await owner.close();}
});

test('normal buffer pressure preserves every already completed source; actual cancellation retires custody',async()=>{
 let ended;const done=new Promise(resolve=>ended=resolve);
 const p=prefetchImagePages(async emit=>{try{emit(1,{labels:['one']});emit(2,{labels:['x'.repeat(200)]});}finally{ended();}},{maxBytes:100});
 await done;assert.equal(p.current(),true);assert.deepEqual(await p.take(1),{labels:['one']});assert.deepEqual(await p.take(2),{labels:['x'.repeat(200)]});
 p.cancel();assert.equal(p.current(),false);await p.close();
});

test('passive pipeline timing preserves per-page source/queue/recognition and overlapping preview clocks without raw or duplicate completion',async()=>{
 const {createImagePipelineTiming}=await import('../src/image-prefetch.mjs');
 let now=1000,live=true;const q=createImagePipelineTiming({clock:()=>now,pageCurrent:p=>p===1?live:p===2,limit:2});
 q.mark(1,'scan');const render=q.begin(1,'render');now=1010;render();render();
 const rec=q.begin(1,'recognize');now=1020;const paint=q.begin(2,'preview');now=1040;rec();rec(false);
 q.mark(1,'sourceReady');now=1060;const consume=q.begin(1,'consume'),reading=q.begin(1,'reading');
 now=1070;paint();now=1080;reading();const commit=q.begin(1,'commit');now=1090;commit();consume();
 now=1100;q.mark(1,'scan');now=1110;q.mark(1,'sourceReady');const canceled=q.begin(1,'recognize');now=1120;canceled(false);
 let value=q.snapshot(),a=value.rows[0],b=value.rows[1];assert.equal(value.schema,'ocr-pipeline-timing-v2');
 assert.deepEqual([a.scanPasses,a.scanAt,a.scanLastAt,a.sourceReadyAt,a.sourceReadyLastAt,a.renderMs,a.recognizeCalls,a.recognizeCompleted,a.recognizeMs,a.consumeAt,a.consumeDoneAt,a.readingMs,a.commitAt],[2,0,100,40,110,10,2,1,40,60,90,20,90]);
 assert.deepEqual([b.previewAttempts,b.previewAt,b.previewDoneAt,b.previewMs],[1,20,70,50]);
 assert.equal(Object.values(a).some(x=>typeof x==='string'),false);assert.equal(Object.values(b).some(x=>typeof x==='string'),false);
 q.mark(10,'scan');q.begin(1,'foreign-input')();assert.equal(q.snapshot().rows.length,2);
 live=false;assert.equal(q.snapshot().rows.length,1);live=true;assert.equal(q.snapshot().rows.length,1,'observed stale original cannot reappear');
});

test('ready ordinary page can begin reading before an earlier OCR page, commits stay ordered and stale drafts fail closed',async()=>{
 const {scanImageGroups,createOrderedImageCommitBuffer}=await import('../src/image-prefetch.mjs');
 let release;const blocked=new Promise(r=>release=r),commits=[];
 const q=prefetchImagePages((emit,signal)=>scanImageGroups(async(from,to,send)=>{
  if(from===1)await blocked;
  for(let p=from;p<=to;p++)send(p,{labels:[p]});
 },{first:1,last:4,lanes:2,shouldStop:()=>signal.aborted,emit,emitReady:true}));
 const staged=createOrderedImageCommitBuffer({next:()=>commits.length+1,commit:(p,s)=>commits.push([p,s])});
 const next=await q.takeReady(1,(p)=>staged.canStage(p));assert.equal(next.page,2);
 staged.store(2,'two',null,()=>true);assert.deepEqual(commits,[]);
 release();
 for(const p of [1,3]){const item=await q.takeReady(p);assert.equal(item.page,p);staged.store(p,String(p),null,()=>true);}
 assert.deepEqual(commits,[[1,'1'],[2,'two'],[3,'3']]);
 assert.equal((await q.takeReady(4)).page,4);await q.close();
 const observed=[];let live=true;
 const other=createOrderedImageCommitBuffer({next:()=>observed.length+1,commit:(p)=>observed.push(p)});
 other.store(2,'held',null,()=>live);live=false;
 assert.throws(()=>other.store(1,'one',null,()=>true),/來源已變動/);assert.deepEqual(observed,[1]);
});


test('foreground OCR admission preserves every result, selected work is eligible, and normal lanes resume without cancelling active tasks',async()=>{
 const {createDocumentOCRSession}=await import('../src/image-prefetch.mjs');
 let selected=2,notes=0,closed=0;const listeners=new Set(),requests=new Map(),started=[],finished=[];
 const priority={currentPage:()=>selected,subscribe:f=>{listeners.add(f);return ()=>listeners.delete(f);},onDeferred:()=>notes++};
 const controller=new AbortController(),worker=createDocumentOCRSession(async lane=>({recognize(canvas){started.push([lane,canvas.id]);const r=Promise.withResolvers();requests.set(canvas.id,r);return r.promise;},close(){closed++;}}),controller.signal,priority);
 const tick=()=>new Promise(r=>setImmediate(r)),select=p=>{selected=p;for(const f of listeners)f();},launch=(lane,page,id)=>worker.recognize(lane,{id},undefined,false,page,()=>finished.push('start:'+id)),done=(id,value)=>requests.get(id).resolve([value]);
 try{
  const a=launch(0,1,'a'),b=launch(1,3,'b');await tick();assert.deepEqual(started,[[0,'a']]);assert.equal(notes,1);
  select(3);await tick();assert.deepEqual(started,[[0,'a'],[1,'b']]);done('b','B');assert.deepEqual(await b,['B']);done('a','A');assert.deepEqual(await a,['A']);
  select(2);const c=launch(0,4,'c'),d=launch(1,5,'d');await tick();assert.deepEqual(started.at(-1),[0,'c']);done('c','C');assert.deepEqual(await c,['C']);await tick();assert.deepEqual(started.at(-1),[1,'d']);done('d','D');assert.deepEqual(await d,['D']);
  const e=launch(0,6,'e'),f=launch(1,7,'f');await tick();assert.deepEqual(started.at(-1),[0,'e']);select(null);await tick();assert.deepEqual(started.at(-1),[1,'f']);done('e','E');done('f','F');assert.deepEqual(await Promise.all([e,f]),[['E'],['F']]);
  assert.deepEqual(finished,['start:a','start:b','start:c','start:d','start:e','start:f']);assert.equal(closed,0,'priority never terminates active workers');
  select(2);const g=launch(0,1,'g'),h=launch(1,4,'h');g.catch(()=>{});h.catch(()=>{});await tick();assert.equal(requests.has('h'),false);controller.abort();await assert.rejects(h,{name:'AbortError'});await assert.rejects(g,{name:'AbortError'});assert.equal(requests.has('h'),false);assert.equal(listeners.size,0);assert.equal(closed,2);
 }finally{worker.close();}
});

test('live early ready take is nonblocking exact next page and never removes an unavailable or held item',async()=>{
 let emit,finish;const pending=new Promise(r=>finish=r),p=prefetchImagePages(async f=>{emit=f;await pending;});await Promise.resolve();
 const own={labels:[{text:'label'}]},other={labels:[{text:'later'}]};emit(2,other);assert.equal(p.hasReady(1),false);assert.equal(p.takeReadyNow(1,()=>true),null);
 emit(1,own);assert.equal(p.hasReady(1),true);assert.equal(p.takeReadyNow(1,()=>false),null);assert.equal(p.takeReadyNow(1,()=>{throw Error('held')}),null);assert.equal(p.hasReady(1),true);
 assert.deepEqual(p.takeReadyNow(1,(page,data)=>page===1&&data===own),{page:1,data:own});assert.equal(p.takeReadyNow(1,()=>true),null);assert.equal(await p.take(2),other);
 emit(3,own);assert.equal(p.takeReadyNow(3,()=>{p.cancel();return true;}),null);assert.equal(p.hasReady(3),false);finish();await p.close();
});


test('passive figure timing counts the exact final post-dedup label occurrences and separates source decode and actual worker boot',async()=>{
 const {createImagePipelineTiming}=await import('../src/image-prefetch.mjs');let now=0,live=true;
 const q=createImagePipelineTiming({clock:()=>now,pageCurrent:()=>live,limit:1});
 q.mark(1,'sourceOpen');now=5;q.mark(1,'scan');const decode=q.begin(1,'pageOpen');now=9;decode();
 const boot=q.begin(1,'workerBoot'),render=q.begin(1,'render');now=12;render();now=20;boot();
 const recog=q.begin(1,'recognize');now=27;recog();q.countLabels(1,[{text:'Pump 2'},{text:'晶圓'},{text:'Pump 2'}]);q.mark(1,'sourceReady');
 const r=q.snapshot().rows[0];assert.deepEqual([r.sourceOpenAt,r.scanAt,r.pageOpenMs,r.workerBootCalls,r.workerBootCompleted,r.workerBootMs,r.workerBootAt,r.workerBootDoneAt,r.renderMs,r.recognizeMs,r.dedupedLabelCount,r.dedupedWordCount,r.dedupedCharacterCount],[0,5,4,1,1,11,9,20,3,7,3,5,12]);
 assert.ok(Object.values(r).every(x=>x===null||typeof x==='number'));
 let accessed=false;q.countLabels(1,[{get text(){accessed=true;return 'private';}}]);assert.equal(accessed,false);assert.equal(q.snapshot().rows[0].dedupedLabelCount,3);
 q.countLabels(1,[]);assert.equal(q.snapshot().rows[0].dedupedCharacterCount,0);
 live=false;assert.equal(q.snapshot().rows.length,0);live=true;q.countLabels(1,[{text:'old'}]);assert.equal(q.snapshot().rows.length,0);
});

test('mixed Office and PDF batch begins one exact pending image owner without waiting for unrelated body work',async()=>{
 const make=(kind,bodyDone=false)=>({doc:{sections:[{},{}],hasEnglish:true,...(kind==='pdf'?{scanIllustrations(){}}:{})},sections:bodyDone?[{},{}]:[],imageSections:[],autoOcr:kind==='pdf'});
 const office=make('word'),other=make('sheet'),one=make('pdf'),two=make('pdf'),done=make('pdf',true);
 const rules={enabled:true,onePage:false,finished:j=>j.sections.length===j.doc.sections.length,awaitingImages:j=>j.autoOcr};
 assert.equal(chooseBatchImagePrefetchOwner([office,other,one],office,rules),one);
 assert.equal(chooseBatchImagePrefetchOwner([one,two],two,rules),two);
 assert.equal(chooseBatchImagePrefetchOwner([one],one,rules),one);
 assert.equal(chooseBatchImagePrefetchOwner([office,done],office,rules),null);
 assert.equal(chooseBatchImagePrefetchOwner([one],one,{...rules,onePage:true}),null);
 assert.equal(chooseBatchImagePrefetchOwner([one],one,{...rules,enabled:false}),null);
 let started=0;const p=prefetchImagePages(async emit=>{started++;await emit(1,{labels:[]});},{owner:one});
 await Promise.resolve();await Promise.resolve();assert.equal(started,1);
 assert.equal(p.ownedBy(one),true);assert.equal(p.ownedBy(two),false);assert.equal(p.ownedBy(office),false);assert.equal(p.hasReady(1),true);
 const doc=one.doc;one.doc={...doc};assert.equal(p.ownedBy(one),false);one.doc=doc;assert.equal(p.ownedBy(one),false);
 p.cancel();assert.equal(p.ownedBy(one),false);await p.close();
 const q=prefetchImagePages(async emit=>emit(1,{labels:[]} ),{owner:two});assert.equal(q.ownedBy(two),true);q.cancel();assert.equal(q.ownedBy(two),false);await q.close();
});


test('owned OCR prefetch refuses replacement before deferred start and during emit',async()=>{
 const owner={doc:{sections:[]}};let calls=0;const prior=owner.doc;
 const p=prefetchImagePages(async emit=>{calls++;emit(1,{labels:[]});},{owner});owner.doc={sections:[]};await Promise.resolve();owner.doc=prior;assert.equal(p.ownedBy(owner),false);assert.equal(p.hasReady(1),false);await p.close();assert.equal(calls,0);
 let release,started,proceed=new Promise(r=>release=r),observed=new Promise(r=>started=r),emitted;
 const q=prefetchImagePages(async(emit,signal)=>{started();await proceed;emitted=emit(2,{labels:[]});assert.equal(signal.aborted,true);},{owner});await observed;owner.doc={sections:[]};release();await Promise.resolve();await Promise.resolve();owner.doc=prior;assert.equal(q.ownedBy(owner),false);assert.equal(await q.take(2),null);await q.close();assert.equal(emitted,false);
});

test('two genuinely scan-required pages may use two bounded OCR lanes even with a vector-only page; unknown or constrained stays single',async()=>{
 const {chooseImageLanes,sourceImageRecognitionWorkload}=await import('../src/image-prefetch.mjs'),doc={sections:[{p:1},{p:2}],graphicInventoryAt:p=>({needsQuickScan:true,rasterCount:p===1?1:0})};const options={pages:2,memory:8,cores:4,pointer:'fine',recognitionWorkload:sourceImageRecognitionWorkload(doc,1,2)};
 assert.deepEqual(options.recognitionWorkload,[true,true]);assert.equal(chooseImageLanes(options),2);assert.equal(chooseImageLanes({...options,pointer:'coarse'}),2);for(const q of [{memory:2},{cores:3},{recognitionWorkload:[true,false]}])assert.equal(chooseImageLanes({...options,...q}),1);for(const q of [{recognitionWorkload:[true,null]},{recognitionWorkload:null}])assert.equal(chooseImageLanes({...options,...q}),2);
 assert.equal(sourceImageRecognitionWorkload({...doc,graphicInventoryAt:p=>p===1?{needsQuickScan:true}:null},1,2),null);
});
test('two disjoint OCR lanes share one actual source task and clean only after both complete',async()=>{
 const {createDocumentIllustrationSession}=await import('../src/image-prefetch.mjs');let opens=0,destroys=0,cleanups=0,live=true,releaseA,releaseB,enterA,enterB;
 const a=new Promise(r=>enterA=r),b=new Promise(r=>enterB=r),holdA=new Promise(r=>releaseA=r),holdB=new Promise(r=>releaseB=r),doc={async cleanup(){cleanups++;}};
 const source=createDocumentIllustrationSession(()=>{opens++;return {promise:Promise.resolve(doc),destroy(){destroys++;}};},async(d,first,last,consume,stopped,recognize,signal,observe,confirmLabel,revision,cleanupDocument)=>{assert.equal(d,doc);assert.equal(cleanupDocument,false);if(first===1){enterA();await holdA;}else{enterB();await holdB;}if(!stopped())consume(first,{});},undefined,()=>live,{sharedSource:true});
 const consumed=[],scan=(lane,page)=>source.scan(lane,page,page,n=>consumed.push(n),()=>false,()=>[],()=>{throw Error('passive observer');});const s=scan(0,1);await a;await assert.rejects(scan(1,1),/重疊/);const q=scan(1,2);await b;assert.equal(opens,1);assert.equal(cleanups,0);await assert.rejects(scan(1,1));releaseA();await s;assert.equal(cleanups,0);releaseB();await q;assert.equal(cleanups,1);assert.deepEqual(consumed,[1,2]);live=false;await source.close();assert.equal(destroys,1);
});

test('closing shared OCR source destroys once even if idle cleanup has not yet returned',async()=>{
 const {createDocumentIllustrationSession}=await import('../src/image-prefetch.mjs');let entered,release,closed=0;const ready=new Promise(r=>entered=r),held=new Promise(r=>release=r),doc={async cleanup(){entered();await held;}};
 const src=createDocumentIllustrationSession(()=>({promise:Promise.resolve(doc),destroy(){closed++;}}),async()=>{},undefined,()=>true,{sharedSource:true});const scan=src.scan(0,1,1,()=>{},()=>false,()=>[]);scan.catch(()=>{});await ready;await src.close();assert.equal(closed,1);await assert.rejects(scan,{name:'AbortError'});release();await src.close();assert.equal(closed,1);
});

 test('exact ordinary suspect crop reuses a completed pixel/mode observation, not independent confirmation',async()=>{
 const {createDocumentOCRSession}=await import('../src/image-prefetch.mjs');
 const calls=[],starts=[];const pixels=new Uint8ClampedArray(640*640*4);pixels[3]=255;
 const frame={width:640,height:640,getContext:()=>({getImageData:()=>({data:pixels})})};
 const session=createDocumentOCRSession(async lane=>({recognize(_canvas,mode){calls.push([lane,mode]);return Promise.resolve(mode===7?[{text:'Example'}]:[{text:'Other mode'}]);},close(){}}));
 const read=(lane,mode,ordinary)=>session.recognize(lane,frame,mode,ordinary,1,()=>starts.push(1));
 try{assert.deepEqual(await read(0,7,true),[{text:'Example'}]);assert.deepEqual(await read(1,7,true),[{text:'Example'}]);assert.equal(calls.length,1);assert.equal(starts.length,1);
 await read(1,11,true);assert.equal(calls.length,2);await read(1,7,false);assert.equal(calls.length,3);pixels[0]=1;await read(0,7,true);assert.equal(calls.length,4);assert.equal(starts.length,4);assert.equal(session.cropReuseHits(),1);
 }finally{session.close();}
 });

 test('actual ordinary figure app preflight skips known roles, vectors independent fresh readings, and refuses stale reuse',async()=>{
 const {readFileSync}=await import('node:fs');const {createMozillaPageBatch,runOrderedMozillaOwners,chooseMozillaOwnerWindow}=await import('../src/mozilla-owner-batch.mjs');
 const app=readFileSync(new URL('../src/app.mjs',import.meta.url),'utf8');const begin=app.indexOf('        const figurePrepared=new Map();'),end=app.indexOf('        for(const x of data.labels){',begin);assert.ok(begin>=0&&end>begin);
 const args=['__MOZILLA_ENGINE__','syntheticPublic','publicImageRecovery','bulkRecovery','graphicSourceUnknownAt','coverageDoc','index','reviewedNativeOcrPage','j','isPublicTechnicalImagePage','bulkClaims','data','halt','running','activeGlossary','stamp','alternateSourceCurrent','closedOcrReadings','hasNativeLayeredTitleSource','readNativeOcrLineDuplicate','canonicalMiraWipeReading','findScopedCorrection','corrections','memoryScopeFor','acceptsApprovedEtchText','acceptsApprovedBrandText','approvedBrandTerm','approvedEtchEquipmentTerm','p15CursorReading','catalogConflict','scopedLexicalConflict','terms','lexicalResolutionKey','exactVerifiedEquipmentLabel','readApprovedDomainRelation','requireConfirmation','createMozillaPageBatch','runOrderedMozillaOwners','chooseMozillaOwnerWindow','navigator','matchMedia','ensureEngine','renderText','requestMeta','coverageContext','closedOcrGuards','stopped','fullSopOffline','memoryOption','onlineDraftMemory','acceptedFigureDraft','figureNumericDraftCurrent','guardDomainSenseDraft','compareGraphicOwner','maintenanceContext','imageWorkCurrent','dispatchDocumentModel','readReviewedOriginalRasterPartitionLabel'];
 const prepare=new Function(...args,'return (async()=>{const fragmentIntake=null,reviewedPartitionReading=x=>readReviewedOriginalRasterPartitionLabel(x,coverageDoc,index);'+app.slice(begin,end)+';return takeFigurePrepared;})();');
 const labels=[{text:'Wafer',kind:'label'},{text:'Unknown A',kind:'label',box:[0,0,1,1],figure:[0,0,2,2]},{text:'Unknown B',kind:'label',lowConfidenceSourceObservation:true},{text:'Reference',kind:'reference'},{text:'Unknown C',kind:'label',box:[2,2,1,1],figure:[0,0,4,4]}],data={labels};
 const doc={fileDigest:'synthetic',sections:[{units:[{text:'Current local page'}]}]},j={doc},halt=new AbortController(),scope={},sent=[];let valid=true;
 const no=()=>false,nil=()=>null,sourceCurrent=()=>valid,closed=new Map();
 const guards=[],compared=[];let dispatched=0;const getter=await prepare(true,false,null,null,no,doc,1,no,j,no,[],data,halt,j,()=> 'stamp','stamp',sourceCurrent,closed,no,no,(_s,v)=>v,nil,{},()=>scope,no,no,s=>s==='Wafer'?'晶圓':null,nil,nil,nil,nil,new Map(),'lexical',nil,nil,()=>{},createMozillaPageBatch,runOrderedMozillaOwners,chooseMozillaOwnerWindow,{hardwareConcurrency:8,deviceMemory:8},()=>({matches:false}),async()=>({translateBatch(rows){sent.push(rows.map(r=>r.text));return rows.map(r=>({ok:true,target:'測試 '+r.text.slice(-1)}));}}),async(s,_terms,call)=>({text:await call(s,'primary')}),(area,context,source,reason)=>({area,context,source,reason}),scope,guards,()=>false,false,{checkbox:{checked:false}},[],()=>null,(_s,d)=>d,(_s,d)=>d,(x,row)=>compared.push([x.text,row.target]),()=>false,()=>true,async(work,signal)=>{assert.equal(signal,halt.signal);dispatched++;return work();},readReviewedOriginalRasterPartitionLabel);
 assert.equal(dispatched,1);
 assert.deepEqual(compared,[['Unknown A','測試 A'],['Unknown B','測試 B'],['Unknown C','測試 C']]);
 assert.deepEqual(sent,[['Unknown A','Unknown B','Unknown C']]);assert.equal(getter(labels[0]),null);assert.equal(getter(labels[3]),null);assert.equal(getter(labels[1]).text,'測試 A');assert.equal(getter(labels[2]).text,'測試 B');assert.equal(getter(labels[4]).text,'測試 C');assert.equal(guards.length,3);valid=false;assert.equal(guards.every(g=>g()),false);assert.throws(()=>getter(labels[1]),/來源已變動/);valid=true;assert.throws(()=>getter(labels[1]),/來源已變動/);
 });

 test('actual body boundary drains ready independent figure owners and commits ordered across retired interleave tokens',async()=>{
 const {readFileSync}=await import('node:fs');const {prefetchImagePages,createOrderedImageCommitBuffer}=await import('../src/image-prefetch.mjs');
 const app=readFileSync(new URL('../src/app.mjs',import.meta.url),'utf8');
 const x=app.indexOf('const bodyFigureInterleaves=new WeakMap()'),y=app.indexOf('async function runBatch(eligible)',x);
 const z=app.indexOf('    const existingStage=prefetch&&!focus?'),e=app.indexOf('    const store=',z);
 const k=app.indexOf('const item=prefetch.takeReadyNow(early.page'),l=app.indexOf('\n    }',k);
 assert.ok(x>=0&&y>x&&z>=0&&e>z&&k>=0&&l>k);
 const construct=new Function('j','prefetch','batch','halt','createOrderedImageCommitBuffer','consumed','committed',app.slice(x,y)+
  `const pendingImagePrefetch=prefetch,activeBatch=batch,running=j,current={},compareJob=null,cancelled=false;const $=()=>({checked:false,value:'1'}),activeGlossary=()=> 'terms',nativeSourceGraph=x=>x,previewPageWaitingForImages=()=>false,reviewedNativeOcrPage=()=>false,isPublicTechnicalImagePage=()=>false,bulkClaimAt=()=>[],graphicSourceUnknownAt=()=>false;
  async function translateImages(j,prefetch,{bodyInterleave}){const early=bodyFigureInterleaves.get(bodyInterleave),focus=null,stamp='terms',imageJobDocument=j.doc;const stopped=()=>!early.live(),commit=(page,section)=>{j.imageSections.push(section);committed.push(page);};
  `+app.slice(z,e)+`
  const consume=async(page,data)=>{consumed.push(page);staged.store(page,data,null,early.durableCurrent);};
  `+app.slice(k,l)+`
  }
  return {drain:()=>consumeReadySelectedFigureDuringBody(j,halt.signal,prefetch,batch),buffer:()=>bodyFigureStageBuffers.get(prefetch)?.buffer};`);
 const job={doc:{scanIllustrations(){},sections:Array.from({length:6},(_,i)=>({p:i+1,units:[{text:'Source '+i}]}))},sections:Array.from({length:6},(_,i)=>({lines:['Source '+i],result:['翻譯 '+i],unresolved:[false]})),imageSections:[],imageGlossary:'terms'};
 const halt=new AbortController(),batch={},consumed=[],committed=[];let emit,done;
 const ready=prefetchImagePages(async(send)=>{emit=send;await new Promise(r=>done=r);},{owner:job});await Promise.resolve();
 const q=construct(job,ready,batch,halt,createOrderedImageCommitBuffer,consumed,committed);
 try{
  for(const n of [4,1,3])emit(n,{labels:[]});emit(5,{savedSection:{}});assert.deepEqual(ready.readyPages(),[1,3,4,5]);
  assert.equal(await q.drain(),true);assert.deepEqual(consumed,[1,3,4]);assert.deepEqual(committed,[1]);assert.ok(q.buffer().has(3)&&q.buffer().has(4));assert.equal(ready.hasReady(5),true);
  emit(2,{labels:[]});emit(6,{labels:[]});assert.equal(await q.drain(),true);
  assert.deepEqual(consumed,[1,3,4,2,6]);assert.deepEqual(committed,[1,2,3,4]);assert.ok(q.buffer().has(6));assert.equal(ready.hasReady(5),true);
  // The earlier special page uses its existing later ordered path, then
  // drains the already consumed sixth source without re-recognition.
  const special=ready.takeReadyNow(5,()=>true);assert.ok(special);q.buffer().store(5,special.data,null,()=>true);assert.deepEqual(committed,[1,2,3,4,5,6]);assert.equal(job.imageSections.length,6);
 }finally{done();await ready.close();assert.deepEqual(ready.readyPages(),[]);}
 // A true later mutation of an already staged exact body source is never
 // hidden by the retired interleave token or a subsequent restoration.
 const changed={doc:{scanIllustrations(){},sections:[{p:1,units:[{text:'One'}]},{p:2,units:[{text:'Two'}]}]},sections:[{lines:['One'],result:['一'],unresolved:[false]},{lines:['Two'],result:['二'],unresolved:[false]}],imageSections:[],imageGlossary:'terms'};
 let emit2,done2;const ready2=prefetchImagePages(async send=>{emit2=send;await new Promise(r=>done2=r);},{owner:changed});await Promise.resolve();
 const c=[],published=[],q2=construct(changed,ready2,batch,new AbortController(),createOrderedImageCommitBuffer,c,published);
 try{
  emit2(2,{labels:[]});assert.equal(await q2.drain(),true);assert.deepEqual(published,[]);
  changed.sections[1].result[0]='錯誤';emit2(1,{labels:[]});assert.equal(await q2.drain(),false);assert.deepEqual(published,[1]);
  changed.sections[1].result[0]='二';assert.equal(q2.buffer().has(2),true);assert.deepEqual(published,[1]);
 }finally{done2();await ready2.close();}
 // Body controller abort alone is sufficient to revoke a staged reading,
 // even if the final owner starts another controller and cancelled is false.
 const aborted={doc:{scanIllustrations(){},sections:[{p:1,units:[{text:'One'}]},{p:2,units:[{text:'Two'}]}]},sections:[{lines:['One'],result:['一'],unresolved:[false]},{lines:['Two'],result:['二'],unresolved:[false]}],imageSections:[],imageGlossary:'terms'};
 let emit3,done3;const ready3=prefetchImagePages(async send=>{emit3=send;await new Promise(r=>done3=r);},{owner:aborted});await Promise.resolve();
 const bodyController=new AbortController(),out=[],commits=[],q3=construct(aborted,ready3,batch,bodyController,createOrderedImageCommitBuffer,out,commits);
 try{emit3(2,{labels:[]});assert.equal(await q3.drain(),true);bodyController.abort();assert.throws(()=>q3.buffer().store(1,{labels:[]},null,()=>true),/來源已變動/);assert.deepEqual(commits,[1]);}
 finally{done3();await ready3.close();}
 });

 test('actual body model transport yields ready figure consumption only after the existing response has settled',async()=>{
 const {readFileSync}=await import('node:fs'),app=readFileSync(new URL('../src/app.mjs',import.meta.url),'utf8');
 const start=app.indexOf('owner=ownerModelBatch=createMozillaPageBatch(async rows=>{'),end=app.indexOf('},{signal,width:ownerWindow,current:()=>ownerModelBatch===owner',start);
 assert.ok(start>=0&&end>start);
 const fn=app.slice(start+ 'owner=ownerModelBatch=createMozillaPageBatch('.length,end+1);
 const events=[],response=Promise.withResolvers(),owner={},doc={},j={doc},signal=new AbortController().signal;
 const send=new Function('ensureEngine','signal','ownerModelBatch','owner','j','doc','focus','one','bodyFigurePrefetch','bodyFigureBatch','consumeReadySelectedFigureDuringBody','let multiBodyTransport=null;const first=0,updateBodyProgress=()=>{};'+app.slice(app.indexOf('const dispatchDocumentModel='),app.indexOf('\n',app.indexOf('const dispatchDocumentModel=')))+'\nreturn '+fn)(async()=>({translateBatch(rows){events.push('transport');return response.promise;}}),signal,owner,owner,j,doc,false,false,{ownedBy:()=>true},{},async()=>{events.push('ready-consume');});
 const pending=send([{text:'Fictional'}]);await Promise.resolve();assert.deepEqual(events,['transport']);response.resolve(['result']);assert.deepEqual(await pending,['result']);assert.deepEqual(events,['transport','ready-consume']);
 });

test('known pure-photo pages do not strand the other real OCR lane before page 11',async()=>{
 const {scanImageGroups}=await import('../src/image-prefetch.mjs');const wait=Promise.withResolvers(),entered=[],emitted=[];const known=Array.from({length:18},(_,i)=>i+1).filter(p=>p!==1&&p!==11);let stopped=false;
 const work=scanImageGroups(async(from,to,deliver,stop)=>{assert.equal(from,to);entered.push(from);if(from===1)await wait.promise;if(!stop())deliver(from,{reviewedPhotoOnly:known.includes(from)});},{first:1,last:18,lanes:2,readyPhotoPages:known,emitReady:true,shouldStop:()=>stopped,emit:(p,x)=>emitted.push([p,x])});
 await new Promise(r=>setImmediate(r));assert.ok(entered.includes(11),'second actual recognition lane reaches page11 while first still pending');assert.ok(!emitted.some(([p])=>p===1));wait.resolve();await work;assert.equal(new Set(entered).size,18);assert.equal(emitted.filter(([_p,x])=>x.reviewedPhotoOnly).length,16);assert.deepEqual(emitted.filter(([_p,x])=>!x.reviewedPhotoOnly).map(([p])=>p).sort((a,b)=>a-b),[1,11]);
});

test('same high resource phone or desktop dispatches up to four actual jobs concurrently, keeping one shared source and ordered publication',async()=>{
 const {chooseImageLanes,scanImageGroups,createDocumentIllustrationSession,createDocumentOCRSession}=await import('../src/image-prefetch.mjs');
 assert.equal(chooseImageLanes({pages:12,memory:8,cores:12,pointer:'fine',recognitionWorkload:Array(12).fill(true),maxParallel:4}),4);
 assert.equal(chooseImageLanes({pages:12,memory:8,cores:8,pointer:'fine',recognitionWorkload:Array(12).fill(true),maxParallel:4}),4);
 assert.equal(chooseImageLanes({pages:12,memory:2,cores:12,pointer:'fine',recognitionWorkload:Array(12).fill(true),maxParallel:4}),1);
 assert.equal(chooseImageLanes({pages:12,memory:8,cores:12,pointer:'coarse',recognitionWorkload:Array(12).fill(true),maxParallel:4}),4);
 let opened=0,destroyed=0,active=0,maxActive=0,workers=0,closed=0;const emitted=[];
 const controller=new AbortController(),ocr=createDocumentOCRSession(async()=>{workers++;return{async recognize(){return []},async close(){closed++}}},controller.signal);
 const source=createDocumentIllustrationSession(()=>{opened++;return{promise:Promise.resolve({}),destroy(){destroyed++}}},async(_,first,last,consume,stop,recognize)=>{active++;maxActive=Math.max(maxActive,active);await new Promise(r=>setTimeout(r,7));await recognize({});active--;await consume(first,{first,last});},controller.signal,()=>true,{sharedSource:true});
 await scanImageGroups((from,to,emit,stopped,lane)=>source.scan(lane,from,to,emit,stopped,c=>ocr.recognize(lane,c,11)),{first:1,last:8,lanes:4,shouldStop:()=>false,emit:(page)=>emitted.push(page)});
 assert.equal(maxActive,4);assert.equal(opened,1);assert.equal(workers,4);assert.deepEqual(emitted,[1,2,3,4,5,6,7,8]);await source.close();ocr.close();assert.equal(destroyed,1);assert.equal(closed,4);
});

// Use actual scheduler + document reader + OCR worker-session lifecycle.
// Workers here deliberately return known synthetic observations, never real
// model inference or original content. Source and output authority are not
// changed by the scheduling or backing-allocation measurement.
test('unknown memory starts one actual OCR lane, probes two only after true measured scans, then pressure drains and serializes new work',async()=>{
 const {createImageWorkController,scanImageGroups,createDocumentIllustrationSession,createDocumentOCRSession}=await import('../src/image-prefetch.mjs');
 const light={bytes:40*1024*1024,work:2,known:true,decodedBytes:0},abort=new AbortController();let pressure=false,lag=1,ticks=0,opened=0,destroyed=0,workers=0,closed=0,active=0,maxActive=0;const dispatched=[],emitted=[],widths=[];
 const controller=createImageWorkController({pages:12,bytes:4e6,cores:10,memory:undefined,recognitionWorkload:Array(12).fill(true),maxParallel:4,signal:abort.signal,now:()=>ticks,readPressure:()=>pressure,sampleLoopDelay:async()=>lag});
 const ocr=createDocumentOCRSession(async()=>{workers++;return{async recognize(){return []},async close(){closed++}}},abort.signal);
 const source=createDocumentIllustrationSession(()=>{opened++;return{promise:Promise.resolve({}),destroy(){destroyed++}}},async(_,first,last,emit,stop,recognize)=>{active++;maxActive=Math.max(maxActive,active);dispatched.push([first,active,pressure]);await new Promise(r=>setTimeout(r,2));await recognize({});if(first===4){pressure=true;lag=70;}ticks+=20;active--;if(!stop())await emit(first,{first,last});},abort.signal,()=>true,{sharedSource:true});
 try{assert.equal(controller.snapshot().width,1);assert.equal(controller.snapshot().ceiling,3);await scanImageGroups((from,to,emit,stop,lane)=>source.scan(lane,from,to,emit,stop,c=>{ocr.noteRaster(lane,'render',from,400*250);return ocr.recognize(lane,c,11);}),{first:1,last:12,lanes:controller.snapshot().ceiling,controller,costAt:()=>light,resources:ocr.resources,releaseResources:ocr.releaseRaster,onLanes:n=>widths.push(n),shouldStop:()=>abort.signal.aborted,emit:p=>emitted.push(p)});
  assert.deepEqual(dispatched.slice(0,2),[[1,1,false],[2,1,false]]);assert.equal(maxActive,2);assert.ok(dispatched.some(([p,n])=>p>=3&&n===2));assert.ok(dispatched.some(([,n,p])=>p&&n===1));assert.ok(dispatched.filter(([,_,p])=>p).every(([,n])=>n===1),'no additional concurrent launch after actual pressure; existing work drains');assert.deepEqual(emitted,Array.from({length:12},(_,i)=>i+1));assert.equal(new Set(dispatched.map(r=>r[0])).size,12);assert.equal(opened,1);assert.equal(workers,2);assert.equal(controller.snapshot().width,1);assert.equal(ocr.resources().rasters.length,0);
 }finally{await source.close();ocr.close();}assert.equal(destroyed,1);assert.equal(closed,2);
});
test('adaptive OCR retains real ready-ahead and bounded ordered publication while a selected page is slow; aborted work emits nothing later',async()=>{
 const {createImageWorkController,scanImageGroups}=await import('../src/image-prefetch.mjs');const cost={bytes:24*1024*1024,work:1,known:true,decodedBytes:0},hold=Promise.withResolvers(),ready=[],starts=[],abort=new AbortController();
 const controller=createImageWorkController({pages:18,bytes:5e6,cores:12,memory:8,recognitionWorkload:Array.from({length:18},(_,i)=>i===0||i===10),maxParallel:4,signal:abort.signal,readPressure:()=>false,sampleLoopDelay:async()=>0});
 const known=Array.from({length:18},(_,i)=>i+1).filter(p=>p!==1&&p!==11),work=scanImageGroups(async(p,_to,emit,stop)=>{starts.push(p);if(p===1)await hold.promise;if(!stop())emit(p,{reviewedPhotoOnly:known.includes(p)});},{first:1,last:18,lanes:controller.snapshot().ceiling,controller,costAt:()=>cost,readyPhotoPages:known,emitReady:true,shouldStop:()=>abort.signal.aborted,emit:p=>ready.push(p)});
 await new Promise(r=>setTimeout(r,10));assert.ok(starts.includes(11),'real unclassified ahead page reached while selected slow');assert.ok(ready.includes(11));assert.ok(!ready.includes(1));abort.abort();const previous=[...ready];hold.resolve();await work;assert.deepEqual(ready,previous);assert.equal(new Set(starts).size,starts.length);
});
test('actual live OCR backing resources track page plus crop and release only after settled task',async()=>{
 const {createDocumentOCRSession}=await import('../src/image-prefetch.mjs');const ocr=createDocumentOCRSession(async()=>({async recognize(){return []},async close(){}}));
 try{ocr.prepare(0);ocr.noteRaster(0,'render',1,1000);ocr.noteRaster(0,'crop-render',1,250);assert.deepEqual(ocr.resources(),{workerLanes:[0],rasters:[{lane:0,page:1,bytes:5000,peakBytes:5000}]});ocr.noteRaster(0,'image-crop',1,100);assert.equal(ocr.resources().rasters[0].bytes,4400);assert.deepEqual(ocr.releaseRaster(0,2),{observed:false,peakBytes:0});assert.equal(ocr.resources().rasters.length,1);assert.deepEqual(ocr.releaseRaster(0,1),{observed:true,peakBytes:5000});assert.deepEqual(ocr.resources(),{workerLanes:[0],rasters:[]});}finally{ocr.close();}
});

test('strong measured OCR resources can ramp four reusable lanes and do not publish or dispatch after an incomplete actual page',async()=>{
 const {createImageWorkController,scanImageGroups,createDocumentIllustrationSession,createDocumentOCRSession}=await import('../src/image-prefetch.mjs'),light={bytes:32*1024*1024,work:2,known:true,decodedBytes:0};
 const ctl=createImageWorkController({pages:28,bytes:8e6,cores:12,memory:8,maxParallel:4,recognitionWorkload:Array(28).fill(true),readPressure:()=>false,sampleLoopDelay:async()=>0});let opened=0,workers=0,active=0,max=0;const emitted=[],ocr=createDocumentOCRSession(async()=>{workers++;return{async recognize(){return []},async close(){}}});
 const source=createDocumentIllustrationSession(()=>{opened++;return{promise:Promise.resolve({}),destroy(){}}},async(_,first,last,emit,stop,recognize)=>{active++;max=Math.max(max,active);try{await new Promise(r=>setTimeout(r,3));await recognize({});if(!stop())await emit(first,{first,last});}finally{active--; }},undefined,()=>true,{sharedSource:true});
 try{await scanImageGroups((from,to,emit,stop,lane)=>source.scan(lane,from,to,emit,stop,c=>{ocr.noteRaster(lane,'render',from,300*200);return ocr.recognize(lane,c,11);}),{first:1,last:28,lanes:ctl.snapshot().ceiling,controller:ctl,costAt:()=>light,resources:ocr.resources,releaseResources:ocr.releaseRaster,shouldStop:()=>false,emit:p=>emitted.push(p)});assert.equal(max,4);assert.equal(workers,4);assert.equal(opened,1);assert.deepEqual(emitted,Array.from({length:28},(_,i)=>i+1));}finally{await source.close();ocr.close();}
 const bad=createImageWorkController({pages:5,bytes:4e6,cores:8,memory:8,recognitionWorkload:Array(5).fill(true),readPressure:()=>false,sampleLoopDelay:async()=>0}),seen=[],published=[],hold=Promise.withResolvers();const run=scanImageGroups(async(p,_to,emit)=>{seen.push(p);if(p===1){emit(p,{});throw Error('incomplete actual page');}await hold.promise;emit(p,{});},{first:1,last:5,lanes:bad.snapshot().ceiling,controller:bad,costAt:()=>light,shouldStop:()=>false,emit:p=>published.push(p)});await new Promise(r=>setImmediate(r));hold.resolve();await assert.rejects(run,/incomplete actual page/);assert.deepEqual(seen,Array.from({length:bad.snapshot().width},(_,i)=>i+1));assert.deepEqual(published,[]);
});

test('manual fallback skips only genuinely staged ahead source pages; their original ordered commit remains responsible for currentness',async()=>{
 const {createImageWorkController,scanImageGroups}=await import('../src/image-prefetch.mjs'),light={bytes:24*1024*1024,work:1,known:true,decodedBytes:0};const ctl=createImageWorkController({pages:5,bytes:4e6,cores:8,memory:8,recognitionWorkload:Array(5).fill(true),readPressure:()=>false,sampleLoopDelay:async()=>0}),ready=new Set([2,4]),scanned=[],emitted=[];
 await scanImageGroups(async(p,_to,emit)=>{scanned.push(p);emit(p,{p});},{first:1,last:5,lanes:ctl.snapshot().ceiling,controller:ctl,costAt:()=>light,alreadyReady:p=>ready.has(p),emitReady:true,shouldStop:()=>false,emit:p=>emitted.push(p)});assert.deepEqual(scanned,[1,3,5]);assert.deepEqual(emitted,[1,3,5]);assert.deepEqual([...ready],[2,4]);
});

test('actual multi-document body-ready figure route publishes independent image and visual work before deferred sibling, with one exact ordered writer',async()=>{
 const {readFile}=await import('node:fs/promises'),{createReadyDocumentImageWork,createImageWorkController,imagePageWorkCost,sourceImageRecognitionWorkload}=await import('../src/image-prefetch.mjs');
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),a=app.indexOf('function createMultiReadyFigureCoordinator('),b=app.indexOf('const pendingOnlineImageDrafts=',a),c=app.indexOf('function appendImageSection('),d=app.indexOf('async function translateImages(',c),e=app.indexOf('if(early.ocr){',d),f=app.indexOf('// This exact source is already recognized',e);assert.ok(a>=0&&b>a&&c>=0&&d>c&&e>d&&f>e);
 assert.match(app,/j\.sections\.push\(entry\);[\s\S]*?scheduleOrdinaryVisualCompletion\(j\);readyFigures\?\.notify\(j\);/u);
 assert.match(app,/finally\{await readyFigures\?\.finish\(\);await sharedBodyPool\?\.close\(\);sharedBodyPool=null;multiBodyTransport=null;running=null;halt=null;/u);
 const make=id=>({id,doc:{hasEnglish:true,sections:[1,2].map(p=>({p,units:[{text:'Source '+id+p,orig:'Source '+id+p}],view:{width:612,height:792}})),scanIllustrations(){},graphicInventoryAt:()=>({needsQuickScan:true,rasterCount:1})},file:{size:100},sections:[],imageSections:[],glossary:'terms'});
 const slow=make('held body'),fast=make('ready body'),stale=make('stale source'),jobs=[slow,fast,stale],batch={},halt=new AbortController(),bodyWorkOwners=new Set([slow,fast,stale]),earlyImageWorkOwners=new Set(),bodyFigureInterleaves=new WeakMap(),scans=[],commits=[],visual=[],sessions=[],globalCurrent={};let releaseSlow,releaseStale,readyStale,readyFast;
 const slowBody=new Promise(r=>releaseSlow=r),staleScan=new Promise(r=>releaseStale=r),staleStarted=new Promise(r=>readyStale=r),fastCommitted=new Promise(r=>readyFast=r),body=(job,page)=>({lines:[job.doc.sections[page-1].units[0].text],result:['完整譯文 '+page],unresolved:[false]});
 const append=new Function('publishCurrentNativePageCompletion','scheduleOrdinaryVisualCompletion','liveReader','current','$','offerProgressivePreview','card','showImageProgress',app.slice(c,d)+'return appendImageSection;')((j,p)=>{commits.push([j.id,p]);if(j===fast&&p===1)readyFast();},j=>visual.push(j.id),()=>{},globalCurrent,()=>({append(){}}),()=>{},()=>{},()=>{});
 const scanImageRange=async(job,page,last,consume,stopped,ocr)=>{assert.equal(last,page);assert.equal(ocr.owner,job);scans.push([job.id,page]);if(job===stale){readyStale();await staleScan;}if(stopped())return;await consume(page,{lines:['Graphic '+page],result:['圖中文字 '+page],unresolved:[false]});};
 const earlyBranch=new Function('early','stopped','j','scanImageRange','consume','return (async()=>{'+app.slice(e,f)+'})();');
 const translateImages=async(job,prefetch,{bodyInterleave})=>{const early=bodyFigureInterleaves.get(bodyInterleave);assert.equal(prefetch,null);assert.ok(early?.live());if(job.imageGlossary!=='terms'){job.imageSections=[];job.imageGlossary='terms';}return earlyBranch(early,()=>!early.live(),job,scanImageRange,async(page,data)=>{if(early.live())append(job,data);});};
 const bindings={jobs,activeGlossary:()=> 'terms',documentResourceOptions:()=>({cores:8,memory:8,bytes:300}),sourceImageRecognitionWorkload,createImageWorkController,imagePageWorkCost,createReadyDocumentImageWork,activeBatch:batch,halt,cancelled:false,earlyImageWorkOwners,withDocumentOCR:async(job,signal,fn)=>{sessions.push(job.id);return fn({signal,owner:job});},nativeSourceGraph:s=>s,bodyFigureInterleaves,translateImages,showQueue:()=>{},setButtons:()=>{},scheduleOrdinaryVisualCompletion:()=>{},ordinaryVisualActiveResources:{bytes:0,count:0},bodyWorkOwners,earlyImageWorkResources:{count:0,bytes:0}};
 const build=new Function(...Object.keys(bindings),app.slice(a,b)+'return createMultiReadyFigureCoordinator;')(...Object.values(bindings)),coordinator=build(batch,jobs,halt.signal);
 let slowFinished=false;const held=slowBody.then(()=>{slowFinished=true;slow.sections.push(body(slow,1));coordinator.notify(slow);});
 try{
  coordinator.notify(slow);assert.equal(sessions.length,0,'uncommitted source must not reserve OCR');
  fast.sections.push(body(fast,1),body(fast,2));coordinator.notify(fast);coordinator.notify(fast);
  stale.sections.push(body(stale,1));coordinator.notify(stale);
  await Promise.all([fastCommitted,staleStarted]);assert.equal(slowFinished,false);
  assert.ok(commits.some(([id,p])=>id===fast.id&&p===1));assert.ok(visual.includes(fast.id),'actual append schedules independent visual work immediately');assert.equal(scans.some(([id])=>id===slow.id),false);
  // The owner changes during a real independently admitted work request; no
  // stale result may enter the ordered image or visual ledger.
  stale.sections[0].result[0]='changed';releaseStale();releaseSlow();await held;await coordinator.finish();
  assert.deepEqual(commits.filter(([id])=>id===fast.id),[[fast.id,1],[fast.id,2]]);assert.equal(sessions.filter(id=>id===fast.id).length,1,'same document reuses active OCR session for contiguous ready pages');
  assert.equal(commits.some(([id])=>id===stale.id),false);assert.ok(commits.some(([id])=>id===slow.id));assert.equal(scans.filter(([id,p])=>id===fast.id&&p===1).length,1);assert.equal(earlyImageWorkOwners.size,0);
 }finally{halt.abort();releaseStale();releaseSlow();await held;await coordinator.finish();}
});


test('resource buffer backpressure preserves completed oversized OCR, drains before next admission, and never repeats source work',async()=>{
 const {scanImageGroups}=await import('../src/image-prefetch.mjs'),sourceCalls=[];
 const p=prefetchImagePages((emit,signal)=>scanImageGroups(async(page,_last,deliver)=>{sourceCalls.push(page);deliver(page,{labels:['a'.repeat(800000),String(page)]});},{first:1,last:4,lanes:1,shouldStop:()=>signal.aborted,emitReady:true,emit}),{maxBytes:100,readPressure:()=>false});
 await new Promise(r=>setImmediate(r));assert.deepEqual(sourceCalls,[1]);
 for(let page=1;page<=4;page++){const result=await p.take(page);assert.equal(result.labels[0].length,800000);assert.equal(result.labels[1],String(page));}
 assert.equal(await p.take(5),null);assert.deepEqual(sourceCalls,[1,2,3,4]);assert.equal(p.current(),true);await p.close();
});

test('resource-confirmed OCR may use more than four worker lanes without changing source order or recognition total',async()=>{
 const {createImageWorkController,scanImageGroups,createDocumentOCRSession}=await import('../src/image-prefetch.mjs');
 const options={pages:18,bytes:2e6,cores:16,memory:16,recognitionWorkload:Array(18).fill(true),readPressure:()=>false,sampleLoopDelay:async()=>0};
 const c=createImageWorkController(options),workers=new Set(),closed=new Set(),calls=[],emitted=[];let active=0,peak=0;
 const ocr=createDocumentOCRSession(async lane=>({async recognize(frame){workers.add(lane);active++;peak=Math.max(peak,active);await new Promise(r=>setTimeout(r,2));calls.push(frame.page);active--;return [];},close(){closed.add(lane);}}));
 try{await scanImageGroups(async(page,_to,deliver,_stop,lane)=>{await ocr.recognize(lane,{page},11);deliver(page,{page});},{first:1,last:18,lanes:c.snapshot().ceiling,controller:c,costAt:()=>({bytes:32*1024*1024,work:1,known:true}),shouldStop:()=>false,emit:page=>emitted.push(page)});
 assert.ok(peak>4);assert.ok(workers.size>4);assert.deepEqual(calls.sort((a,b)=>a-b),Array.from({length:18},(_,i)=>i+1));assert.deepEqual(emitted,calls);
 }finally{await ocr.close();}assert.equal(closed.size,workers.size);
});

test('pending original UI source refinement replaces only the same current staged page and keeps earlier siblings',async()=>{
 const {createOrderedImageCommitBuffer}=await import('../src/image-prefetch.mjs');let next=1,live=true;const committed=[],first={rows:['first']},prior={rows:['known'],unknown:1},resolved={rows:['known','proved'],unknown:0};
 const b=createOrderedImageCommitBuffer({next:()=>next,commit:(p,s)=>{committed.push([p,s]);next++;}});b.store(2,prior,null,()=>live);
 assert.equal(b.replaceCurrent(2,{...prior},resolved,null,()=>true),false);assert.equal(b.replaceCurrent(2,prior,resolved,null,()=>false),false);
 assert.equal(b.replaceCurrent(2,prior,resolved,null,()=>live),true);assert.equal(b.replaceCurrent(2,prior,{rows:['foreign']},null,()=>true),false);
 b.store(1,first,null,()=>true);assert.deepEqual(committed,[[1,first],[2,resolved]]);assert.equal(b.replaceCurrent(2,resolved,prior,null,()=>true),false);
 b.store(4,prior,null,()=>live);live=false;assert.equal(b.replaceCurrent(4,prior,resolved,null,()=>true),false);
});

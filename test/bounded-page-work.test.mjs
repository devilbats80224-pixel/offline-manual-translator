import test from 'node:test';import assert from 'node:assert/strict';
import {chooseNativePagePreparationWidth,boundedOrderedPageWork,createAdaptivePageWorkController,estimateNativePageWork} from '../src/bounded-page-work.mjs';
import {PDFDocument,StandardFonts} from 'pdf-lib';import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {pdfDirectSourceSession} from '../src/pdf-preview-session.mjs';import {readAdaptiveUploadSourcePage} from '../src/adaptive-preview-source-session.mjs';import {createHash} from 'node:crypto';
const wait=ms=>new Promise(r=>setTimeout(r,ms));
test('adaptive preparation width bounds device, memory and current file budget',()=>{
 const base={pages:18,bytes:4e6,cores:8,memory:8};assert.equal(chooseNativePagePreparationWidth(base),4);assert.equal(chooseNativePagePreparationWidth({...base,mobile:true}),4);assert.equal(chooseNativePagePreparationWidth({...base,memory:2,mobile:false}),1);assert.equal(chooseNativePagePreparationWidth({...base,memory:undefined,cores:8}),1);assert.equal(chooseNativePagePreparationWidth({...base,bytes:20e6}),4);assert.equal(chooseNativePagePreparationWidth({...base,pages:2}),2);assert.equal(chooseNativePagePreparationWidth({...base,cores:2}),1);
 assert.equal(chooseNativePagePreparationWidth({...base,cores:12,memory:8,mobile:true}),6);assert.equal(chooseNativePagePreparationWidth({...base,cores:12,memory:2,mobile:false}),1);assert.equal(chooseNativePagePreparationWidth({...base,bytes:20e6,pageCost:{bytes:800*1024*1024,work:10,known:true}}),1);
});
test('independent pages overlap, commit in source order, run exactly once, drain pending on failure',async()=>{
 const opened=[],done=[],committed=[];let active=0,max=0;
 for await(const {page,value} of boundedOrderedPageWork({first:1,last:7,width:3,prepare:async p=>{opened.push(p);max=Math.max(max,++active);await wait(p%3===1?12:1);active--;done.push(p);return 'p'+p;}})){committed.push([page,value]);}
 assert.equal(max,3);assert.deepEqual(opened,[1,2,3,4,5,6,7]);assert.notDeepEqual(done,opened);assert.deepEqual(committed,opened.map(i=>[i,'p'+i]));
 let pending=0,seen=[];await assert.rejects(async()=>{for await(const {page} of boundedOrderedPageWork({first:1,last:5,width:3,prepare:async p=>{pending++;try{await wait(p===2?1:8);if(p===2)throw Error('source-held');return p;}finally{pending--;}}}))seen.push(page);},/source-held/);assert.equal(pending,0);assert.deepEqual(seen,[1]);
});
test('real multi-page retained reader parses each raw page once while preserving unique identity and order',async()=>{
 const doc=await PDFDocument.create({updateMetadata:false}),font=await doc.embedFont(StandardFonts.Helvetica);for(const i of [1,2,3,4])doc.addPage([400,250]).drawText('Independent native page '+i,{x:30,y:200,size:12,font});const source=new Uint8Array(await doc.save()),edition=createHash('sha256').update(source).digest('hex');let opens=0;const open=bytes=>{opens++;return getDocument({data:new Uint8Array(bytes),disableFontFace:true,verbosity:VerbosityLevel.ERRORS});};const session=pdfDirectSourceSession({open:()=>open(source),sourceBytes:source,readEdition:()=>edition,openSource:open}),sections=[],calls=[];
 try{await session.withDocument(async(pdf,lease)=>{assert.ok(lease);const controller=createAdaptivePageWorkController({pages:pdf.numPages,bytes:source.length,cores:12,memory:8,readPressure:()=>false});for await(const {page,value} of boundedOrderedPageWork({first:1,last:pdf.numPages,controller,costOf:value=>estimateNativePageWork({section:value.extracted.section,raw:value.raw,operatorList:value.list,OPS}),prepare:async page=>{calls.push(page);return readAdaptiveUploadSourcePage({directLease:lease,source,edition,page,sections,OPS});}})){assert.equal(value.page.pageNumber,page);assert.ok(value.raw.items.some(x=>x.str.includes('Independent native page '+page)));sections.push(value.extracted.section);}});assert.equal(opens,1);assert.deepEqual(calls,[1,2,3,4]);assert.deepEqual(sections.map(x=>x.p),[1,2,3,4]);}finally{await session.close();}
});

const light={bytes:40*1024*1024,work:2,known:true,decodedBytes:0};
test('unknown RAM probes only after observed light pages; loop delay, active pressure, actual slower work and abort reduce launch width',async()=>{
 let lag=1,press=false,now=0;const abort=new AbortController(),base={pages:18,bytes:20e6,cores:12,signal:abort.signal,now:()=>now,sampleLoopDelay:async()=>lag,readPressure:()=>press};const c=createAdaptivePageWorkController(base),available=()=>c.available({first:0,last:17,costAt:()=>light});
 assert.equal(available(),1);for(let i=0;i<2;i++)await c.observe({elapsedMs:20,costs:[{...light,known:false}]});assert.equal(available(),1,'no measured complete resource census');
 await c.observe({elapsedMs:20,costs:[light]});assert.equal(available(),1);await c.observe({elapsedMs:20,costs:[light]});assert.equal(available(),2,'one conservative extra-slot probe');
 await c.observe({elapsedMs:20,costs:[light,light]});assert.equal(available(),2,'unknown RAM not manufactured from CPU');lag=80;await c.observe({elapsedMs:20,costs:[light,light]});assert.equal(available(),1);lag=1;for(let i=0;i<4;i++)await c.observe({elapsedMs:20,costs:[light]});assert.equal(available(),2);press=true;assert.equal(available(),1);press=false;for(let i=0;i<4;i++)await c.observe({elapsedMs:20,costs:[light]});assert.equal(available(),2);await c.observe({elapsedMs:250,costs:[light,light]});assert.equal(available(),1,'real throughput deterioration');
 abort.abort();assert.equal(available(),0);assert.equal(c.snapshot().stopped,true);assert.equal(c.snapshot().width,1);
});
test('actual source geometry and decoded raster reservation bound strong devices without splitting source',()=>{
 const section={units:[{orig:'test actual source',boxes:[{}]}]},ops={fnArray:[OPS.paintImageXObject],argsArray:[['img',4000,3000]]};const cost=estimateNativePageWork({section,operatorList:ops,OPS});assert.equal(cost.decodedBytes,48e6);assert.ok(cost.known&&cost.bytes>96e6);const repeat=estimateNativePageWork({section,operatorList:{fnArray:[OPS.paintImageXObjectRepeat],argsArray:[['img',1,1,[0,0]]]},OPS});assert.equal(repeat.known,false,'display scale is not decoded dimensions');
 const c=createAdaptivePageWorkController({pages:20,bytes:20e6,cores:12,memory:8,readPressure:()=>false,sampleLoopDelay:async()=>0});assert.equal(c.available({first:0,last:19,costAt:()=>light}),2);assert.equal(c.available({first:0,last:19,costAt:()=>cost,activeBytes:c.snapshot().budget-80e6}),1,'active resource reservation prevents additional launch');assert.equal(c.available({first:0,last:19,costAt:()=>light,activeCount:1,activeBytes:light.bytes}),1);assert.equal(c.available({first:0,last:19,costAt:()=>light,activeCount:2,activeBytes:2*light.bytes}),0,'active workers already own every current slot');assert.equal(c.available({first:0,last:19,costAt:()=>cost,activeCount:1,activeBytes:c.snapshot().budget-80e6}),0,'do not dispatch additional resource-heavy page while a worker is live');
});
test('adaptive ordered work executes actual concurrent tasks once and stops all later dispatch on abort',async()=>{
 let live=0,max=0;const opened=[],commits=[],c=createAdaptivePageWorkController({pages:9,bytes:30e6,cores:12,memory:8,readPressure:()=>false,sampleLoopDelay:async()=>0});for await(const {page}of boundedOrderedPageWork({first:1,last:9,controller:c,costAt:()=>light,prepare:async p=>{opened.push(p);max=Math.max(max,++live);await wait(2+p%2);live--;return p;}}))commits.push(page);assert.ok(max>=2);assert.deepEqual(opened,[1,2,3,4,5,6,7,8,9]);assert.deepEqual(commits,opened);assert.equal(live,0);
 const stop=new AbortController(),held=createAdaptivePageWorkController({pages:5,bytes:4e6,cores:8,memory:8,signal:stop.signal,readPressure:()=>false,sampleLoopDelay:async()=>0});let release;const gate=new Promise(r=>release=r),seen=[],published=[];const work=(async()=>{for await(const {page}of boundedOrderedPageWork({first:1,last:5,controller:held,signal:stop.signal,costAt:()=>light,prepare:async p=>{seen.push(p);live++;try{await gate;return p;}finally{live--;}}}))published.push(page);})();await wait(1);assert.deepEqual(seen,[1,2]);stop.abort();release();await assert.rejects(work,{name:'AbortError'});assert.equal(live,0);assert.deepEqual(published,[]);assert.deepEqual(seen,[1,2]);
});

test('adaptive source extraction publishes the selected first ready page without waiting for a slow ahead page',async()=>{
 const c=createAdaptivePageWorkController({pages:3,bytes:4e6,cores:8,memory:8,readPressure:()=>false,sampleLoopDelay:async()=>0});let release;const held=new Promise(r=>release=r),opened=[];const iterator=boundedOrderedPageWork({first:1,last:3,controller:c,costAt:()=>light,prepare:async p=>{opened.push(p);if(p===2)await held;return p;}});
 try{const ready=await iterator.next();assert.equal(ready.value.page,1);assert.deepEqual(opened,[1,2]);release();assert.equal((await iterator.next()).value.page,2);assert.equal((await iterator.next()).value.page,3);assert.equal((await iterator.next()).done,true);}finally{release();await iterator.return();}
});
test('shared page and document queues start from available device resources rather than fixed two slots',async()=>{
 const base={pages:100,bytes:20e6,cores:10,memory:8,readPressure:()=>false,sampleLoopDelay:async()=>0};
 for(const capacityKind of ['shared-visual','document']){const c=createAdaptivePageWorkController({...base,capacityKind});const count=c.available({first:0,last:99,costAt:()=>light});assert.ok(count>=5);assert.ok(c.snapshot().ceiling>=count);const reduced=createAdaptivePageWorkController({...base,capacityKind,readPressure:()=>true});assert.ok(reduced.available({first:0,last:99,costAt:()=>light})<count);}
 const unknown=createAdaptivePageWorkController({...base,capacityKind:'shared-visual',memory:undefined});assert.equal(unknown.available({first:0,last:99,costAt:()=>light}),1);
 const powerful=createAdaptivePageWorkController({...base,capacityKind:'shared-visual',cores:24,memory:32});assert.ok(powerful.snapshot().ceiling>6);assert.ok(powerful.available({first:0,last:99,costAt:()=>light})>6);
});
test('native page preparation grows beyond old six-slot cap only on measured adequate resources and keeps all pages in order',async()=>{
 const base={pages:30,bytes:20e6,cores:24,memory:32,readPressure:()=>false,sampleLoopDelay:async()=>0};
 const c=createAdaptivePageWorkController(base);
 for(let i=0;i<20;i++)await c.observe({elapsedMs:20,costs:[light]});
 assert.ok(c.available({first:0,last:29,costAt:()=>light})>6);
 const seen=[];for await(const {page} of boundedOrderedPageWork({first:1,last:30,width:10,controller:c,costAt:()=>light,prepare:async p=>p}))seen.push(page);
 assert.deepEqual(seen,Array.from({length:30},(_,i)=>i+1));
 const heavy=estimateNativePageWork({section:{units:Array.from({length:20001},()=>({orig:'source',boxes:[{}]}))}});assert.ok(heavy.bytes>64*1024*1024);
});

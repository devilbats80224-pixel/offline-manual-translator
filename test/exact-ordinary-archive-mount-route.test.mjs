import test from 'node:test';import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import {readEarlyBundledDraft,readBundledCompletedVisualFrame} from '../src/reviewed-results-pack.mjs';
import * as routes from '../src/ordinary-archive-mount-route.mjs';
test('explicit ordinary Fo29 page/tab selection retains exact source-derived visual target, not strict native original-only route',async()=>{
 const p=packs.find(p=>p.id==='foamtec-29'),prior=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe});let live=true;
 const f=await readBundledCompletedVisualFrame(prior,2,{current:()=>live});assert.ok(f?.current());
 const frame=Object.freeze({page:2,png:f.after,originalPNG:f.before,pngSHA:f.afterSHA,originalPNGSHA:f.beforeSHA,canvasWidth:f.width,canvasHeight:f.height,rows:f.rows,layout:f.layout,overflow:f.overflow,current:f.current,archiveReceipt:f,reusedArchive:true,saveVerified:false,sourceOnly:true});
 const input={frame,page:2,body:prior.body[1],image:prior.images[1],explicitSelection:true};
 assert.equal(routes.resolveOrdinaryArchiveMountRoute(input),'source-derived-archive');
 assert.equal(routes.resolveOrdinaryArchiveMountRoute({...input,explicitSelection:false}),'source-derived-archive');
 assert.equal(routes.resolveOrdinaryArchiveMountRoute({...input,nativeProofRequested:true}),'strict-native-probe');
 assert.equal(routes.resolveOrdinaryArchiveMountRoute({...input,frame:{...frame,archiveReceipt:{...f}}}),'strict-native-probe');
 assert.equal(routes.resolveOrdinaryArchiveMountRoute({...input,frame:{...frame,png:f.before}}),'strict-native-probe');
 assert.equal(routes.resolveOrdinaryArchiveMountRoute({...input,body:{...input.body}}),'strict-native-probe');
 assert.equal(routes.resolveOrdinaryArchiveMountRoute({...input,page:7}),'stale');
 assert.equal(routes.resolveOrdinaryArchiveMountRoute({...input,frame:{...frame,archiveReceipt:undefined}}),'strict-native-probe');
 live=false;assert.equal(routes.resolveOrdinaryArchiveMountRoute(input),'stale');
});

test('fresh privately captured fully positioned ordinary preview mounts before unrelated native intent; no native proof granted',async()=>{
 const {createCanvas}=await import('@napi-rs/canvas'),scope=await import('../src/pdf-preview-scope.mjs'),{eligibleCurrentMountedVisualDraftReading}=await import('../src/current-mounted-visual-draft-save.mjs');
 const create=()=>{const c=createCanvas(12,10);c.toBlob=cb=>cb(new Blob([c.toBuffer('image/png')],{type:'image/png'}));return c;};
 const edition='a'.repeat(64),page=1,unit={orig:'Wear PPE',text:'Wear PPE',tr:'戴防護具',boxes:[{x:0,y:1,w:10,h:2,text:'Wear PPE'}]},section={p:1,view:{viewBox:[0,0,12,10],rotation:0},units:[unit]},body={lines:[unit.orig],result:[unit.tr]},image={lines:[],result:[],unresolved:[]},doc={fileDigest:edition,sections:[section],renderComparison(){}},job={doc,sections:[body],imageSections:[image],repairs:[],glossary:'g'};
 const lease=scope.reservePdfPreviewForSave(job,{current:()=>true},()=>true);assert.ok(lease);assert.equal(await lease.ready(),true);
 let live=true,calls=0;
 const worker={async exportPage(page,notes,repairs,canvases,control){calls++;
  for(const c of canvases){const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,12,10);}const g=canvases[1].getContext('2d');g.fillStyle='#000';g.fillRect(1,1,3,2);
  const pdf={direct:true,blob:null,nativeRegion:{page,width:12,height:10,rows:[{rowId:0,source:unit.orig,boxes:[[0,0,10,4]]}],placements:[{rowId:0,source:unit.orig,translation:unit.tr,boxes:[[0,0,10,4]]}]},layout:[],overflow:[],nativeOrdinaryAdaptiveCurrent:()=>true};assert.equal(await control.nativeOrdinaryFinalFrame(pdf),true);return pdf;
 }};
 try{
 const frame=await scope.capturePdfVisualDraftFrameForSave({job,page,reservation:lease,allocate:()=>[create(),create()],figureRevision:()=>['g'],nativeOrdinaryVisualDraftOverlay:true,worker,workCurrent:()=>live});
 assert.ok(scope.isCapturedVisualDraftFrame(frame));assert.equal(calls,1);
 const evidence={page,rendered:true,partial:false,pngSHA:frame.pngSHA,originalPNGSHA:frame.originalPNGSHA,retainedReadingComplete:[],imageReviewHeld:false,bodyTranslationMissing:[],retainedReadingNeedsReview:[],bodyReadingHeld:[],bodyRequiredReadingCorrections:[],bodyPlacementMissing:[],imageUnresolved:[],imageReadingHeld:[],imageRequiredReadingCorrections:[],imagePlacementMissing:[],holds:[]};
 const args={frame,evidence,body,image,section,edition,page,explicitSelection:true};assert.ok(eligibleCurrentMountedVisualDraftReading(args));
 assert.equal(routes.resolveOrdinaryArchiveMountRoute(args),'source-derived-captured');
 const queue={generation:{current:()=>live},frames:new Map([[page,frame]]),attempted:new Set([page]),complete:new Set(),pageEvidence:new Map([[page,evidence]])};
 assert.equal(routes.canMountCurrentCapturedOrdinaryBeforeNativeHydration({...args,queue,current:()=>live}),true);
 // A real current fresh captured frame must not wait for a whole document or
 // an archive scheduler bit. This is display only, not the Save reservation.
 const autoQueue={...queue,doc,complete:new Set([page])},autoInput={job,queue:autoQueue,preferred:2,allowFresh:true,includes:()=>true,current:()=>live};
 const app=readFileSync(new URL('../src/app.mjs',import.meta.url),'utf8'),start=app.indexOf('function publishOrdinaryVisualCompletion('),end=app.indexOf('let sharedOrdinaryVisualRun=',start);assert.ok(start>=0&&end>start);
 const refreshStart=app.indexOf('function refreshMountedOrdinarySnapshot('),refreshEnd=app.indexOf('function refreshPdfPreviewProgress(',refreshStart);assert.ok(refreshStart>=0&&refreshEnd>refreshStart);
 const run=new Function('job','q','readCompletedOrdinaryAutoMount','options',`let current=job,compareJob=options.foreignJob?{}:null,compareTicket=0;job.previewWasOpened=!!options.manualClosed;
 const earlyMountedArchivePresentations=new WeakMap(),ordinaryVisualCompletionStates=new WeakMap([[job,q]]),sharedOrdinaryVisualRun=null,fullSopOffline=false,syntheticPublic=false,__LITE__=false,cancelled=false,ordinarySaveHandoffPending=false,ordinarySaveWaitingJob=options.saveWaiting?job:null,activeNativeUiRenderTicket=options.nativeRender?1:null;
 const node={hidden:true,textContent:''},stage={dataset:{}},select={value:'',replaceChildren(){}},panel={hidden:true},count={dataset:{}},range={value:''};
 const $=id=>({'ordinary-visual-progress':node,'queue':{querySelectorAll:()=>[]},'pdf-compare':panel,'pdf-compare-page':select,'pdf-compare-range':range,'pdf-compare-stage':stage,'count':count,'page-step':{checked:false}}[id]);
 const retainedPreviewFirst=()=>2,retainedPreviewIncludes=()=>true,isAutomaticRetainedArchivePreview=()=>false,pdfPreviewSaveReserved=()=>!!options.save,applySplit=()=>{},ordinaryVisualTerminalSummary=()=>({}),hasSourceReviewedRaster=()=>false,previewReadyCount=()=>1,Option=class{};
 let mounted=null;const mountOrdinaryVisualCompletionFrame=async(j,p,s,live)=>{mounted={same:j===job,p,live:live()};return true;};
 ${app.slice(refreshStart,refreshEnd)}
 ${app.slice(start,end)}
 publishOrdinaryVisualCompletion(job,q);return {mounted,selected:select.value,open:!panel.hidden};`);
 autoQueue.started=performance.now();autoQueue.peak=1;
 assert.deepEqual(run(job,autoQueue,routes.readCompletedOrdinaryAutoMount,{}),{mounted:{same:true,p:1,live:true},selected:'1',open:true},'actual publisher must immediately mount current fresh completed page, not require archive scheduler or preferred page2');
 for(const options of [{manualClosed:true},{foreignJob:true},{nativeRender:true},{save:true},{saveWaiting:true}])assert.deepEqual(run(job,autoQueue,routes.readCompletedOrdinaryAutoMount,options),{mounted:null,selected:'',open:false});
 const first=routes.readCompletedOrdinaryAutoMount(autoInput);
 assert.equal(first?.page,page);assert.equal(first?.frame,frame);assert.equal(first?.current(),true);
 assert.equal(routes.readCompletedOrdinaryAutoMount({...autoInput,allowFresh:false}),null);
 assert.equal(routes.readCompletedOrdinaryAutoMount({...autoInput,queue:{...autoQueue,complete:new Set()}}),null);
 assert.equal(routes.readCompletedOrdinaryAutoMount({...autoInput,queue:{...autoQueue,frames:new Map([[page,{...frame}]])}}),null);
 assert.equal(routes.readCompletedOrdinaryAutoMount({...autoInput,queue:{...autoQueue,doc:{...doc}}}),null);
 assert.equal(routes.readCompletedOrdinaryAutoMount({...autoInput,queue:{...autoQueue,pageEvidence:new Map([[page,{...evidence,partial:true}]])}}),null);
 assert.equal(routes.readCompletedOrdinaryAutoMount({...autoInput,includes:()=>false}),null);
 assert.equal(routes.readCompletedOrdinaryAutoMount({...autoInput,current:()=>false}),null);
 autoQueue.frames.set(page,{...frame});assert.equal(first.current(),false);autoQueue.frames.set(page,frame);

 assert.equal(routes.canMountCurrentCapturedOrdinaryBeforeNativeHydration({...args,queue,protectedSource:true,current:()=>live}),false);
 assert.equal(routes.canMountCurrentCapturedOrdinaryBeforeNativeHydration({...args,queue:{...queue,attempted:new Set()},current:()=>live}),false);

 assert.equal(routes.resolveOrdinaryArchiveMountRoute({...args,frame:{...frame}}),'strict-native-probe');
 assert.equal(routes.resolveOrdinaryArchiveMountRoute({...args,nativeProofRequested:true}),'strict-native-probe');
 assert.equal(routes.resolveOrdinaryArchiveMountRoute({...args,protectedSource:true}),'strict-native-probe');
 assert.equal(routes.resolveOrdinaryArchiveMountRoute({...args,evidence:{...evidence,bodyPlacementMissing:[0]}}),'strict-native-probe');
 assert.equal(routes.resolveOrdinaryArchiveMountRoute({...args,edition:'b'.repeat(64)}),'strict-native-probe');
 live=false;assert.equal(routes.resolveOrdinaryArchiveMountRoute(args),'stale');
 }finally{lease.release();}
});

test('actual OXS page1 approved retained source shape is visually eligible while raw source readings remain held',async()=>{
 const {readRetainedOxsCombinedPage}=await import('../src/retained-oxs-combined-archive.mjs'),{eligibleCurrentMountedVisualDraftReading}=await import('../src/current-mounted-visual-draft-save.mjs');
 const pack=packs.find(x=>x.id==='tel-oxs-appnote'),page=1,proof=readRetainedOxsCombinedPage(pack,page),section=structuredClone(pack.nativeSkeleton[page-1]),unresolved=[0,4,5,9,11],body={...proof.body,result:proof.body.result.map((v,i)=>unresolved.includes(i)?proof.body.lines[i]:v),unresolved:proof.body.lines.map((_,i)=>unresolved.includes(i))},image=proof.images,edition=pack.rawSHA;
 const frame={page,sourceSHA:edition,sourceOnly:true,saveVerified:false,canvasWidth:928,canvasHeight:1200,pngSHA:'a'.repeat(64),originalPNGSHA:'b'.repeat(64),current:()=>true,rows:proof.searchRows,overflow:[],layout:proof.images.lines.map((source,i)=>({page,source,translation:proof.images.result[i],state:'image-caption',previewOnly:true,saveVerified:false,box:[40,677,179,702]}))};
 const evidence={page,rendered:true,partial:false,pngSHA:frame.pngSHA,originalPNGSHA:frame.originalPNGSHA,retainedReadingComplete:unresolved,imageReviewHeld:false,bodyTranslationMissing:[],retainedReadingNeedsReview:[],bodyReadingHeld:[],bodyRequiredReadingCorrections:[],bodyPlacementMissing:[],imageUnresolved:[],imageReadingHeld:[],imageRequiredReadingCorrections:[],imagePlacementMissing:[],holds:[]};
 const args={frame,evidence,body,image,section,edition,page,explicitSelection:true};
 assert.ok(eligibleCurrentMountedVisualDraftReading(args));
 assert.equal(routes.resolveOrdinaryArchiveMountRoute(args),'strict-native-probe'); // shape alone cannot mint brand
 assert.equal(eligibleCurrentMountedVisualDraftReading({...args,evidence:{...evidence,bodyPlacementMissing:[11]}}),false);
});

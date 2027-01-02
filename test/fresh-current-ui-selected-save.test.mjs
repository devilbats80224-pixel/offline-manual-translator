import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
const section=(a,b)=>app.slice(app.indexOf(a),app.indexOf(b,app.indexOf(a)+1));
test('complete source-reviewed current UI frame can mount and Save without waiting for unrelated incomplete pages',()=>{
 const text=section('function currentFreshReviewedUIVisualFrame(','function currentOrdinaryCapturedMountInput(');
 assert.ok(text.length>0,'real current painted proof lease is required');
 let live=true;const edition='1fc24e00b119b576b8fe56a7b13c539096d820d99dc533d3c910b3b56aa44f51',page=2;
 const doc={fileDigest:edition,sections:[{p:1},{p:2},{p:3},{p:4}]},body={},image={},j={doc,sections:[{},body],imageSections:[{},image],publicTechnicalImagePending:new Set([3,4])};
 const frame={sourceSHA:edition,page,sourceOnly:true,saveVerified:false,partial:false,pngSHA:'a'.repeat(64),originalPNGSHA:'b'.repeat(64),current:()=>live};const evidence={page,rendered:true,partial:false,pngSHA:frame.pngSHA,originalPNGSHA:frame.originalPNGSHA,imageReviewHeld:false,bodyTranslationMissing:[],bodyPlacementMissing:[],bodyReadingHeld:[],bodyRequiredReadingCorrections:[],imageUnresolved:[],imageReadingHeld:[],imageRequiredReadingCorrections:[],imagePlacementMissing:[],counts:{bodyUnresolved:0,imageUnresolved:0,bodyPlaced:3,bodySearchCovered:3,holds:0},holds:[]};
 const proof={complete:true,evidence,current:()=>live},sourceProof={complete:true,current:()=>live},uiProof={current:()=>live};
 const q={doc,generation:{current:()=>live},complete:new Set([1,2]),frames:new Map([[page,frame]]),pageEvidence:new Map([[page,evidence]]),currentFreshUIFrameProofs:new Map([[page,{frame,proof,sourceProof,uiProof,rawBody:body,image,section:doc.sections[1]}]])};
 const read=new Function('ordinaryVisualCompletionStates','isCapturedVisualDraftFrame','fullSopOffline','syntheticPublic','__LITE__','hasSourceReviewedRaster',text+'return currentFreshReviewedUIVisualFrame;')(new WeakMap([[j,q]]),f=>f===frame,false,false,false,()=>false);
 assert.equal(read(j,q,page),frame);
 q.complete.delete(page);assert.equal(read(j,q,page),null);q.complete.add(page);
 q.frames.set(page,{...frame});assert.equal(read(j,q,page),null);q.frames.set(page,frame);
 j.imageSections[1]={};assert.equal(read(j,q,page),null);j.imageSections[1]=image;
 j.publicTechnicalImagePending.add(page);assert.equal(read(j,q,page),null);j.publicTechnicalImagePending.delete(page);
 live=false;assert.equal(read(j,q,page),null);live=true;
 assert.match(app,/currentFreshReviewedUIVisualFrame\(j,q,p\)/u);
 assert.match(app,/currentFreshReviewedUIVisualFrame\(j,q,page\)/u);
});

test('selected current mounted private frames permit the existing partial Save only; missing or held selection cannot borrow sibling proof',()=>{
 const fragment=section('function currentIndependentMountedVisualDraft(','async function saveIndependentMountedVisualDraft('),admission=section('function documentSaveAvailable(','// The batch owns its entire lifetime');
 let live=true,selected=2;const doc={renderComparison:true,sections:[{p:1},{p:2},{p:3},{p:4}]},j={doc,sections:[{},{}],imageSections:[{},{}],bundledDraftRevision:'r',reviewedPackCheck:'draft',ordinaryExactFigureReadiness:{blocked:()=>true}};
 const f1={page:1},f2={page:2},q={doc,complete:new Set([1,2]),currentFreshUIFrameProofs:new Map([[1,{}],[2,{}]]),mountedVisualDraftFrames:new Map([[1,f1],[2,f2]]),strictPreviewPages:new Map()};
 const $=id=>id==='pdf-compare-stage'?{dataset:{ready:'true',imagesReady:'true',updating:'false',visualDraftSnapshot:'true',page:String(selected)}}:{value:String(selected)};
 const read=new Function('__LITE__','fullSopOffline','syntheticPublic','ordinaryVisualCompletionStates','$','compareJob','currentFreshReviewedUIVisualFrame',fragment+'return currentIndependentMountedVisualDraft;')(false,false,false,new WeakMap([[j,q]]),$,j,(_j,_q,p)=>live?[f1,f2][p-1]:null);
 assert.deepEqual(read(j,()=>true),[f1,f2]);
 const enabled=new Function('strictNativePreparationReady','currentIndependentMountedVisualDraft','current','loading','queuedExport','running','activeBatch','readyDocument','syntheticPublic',admission+'return documentSaveAvailable;')(()=>false,read,j,false,null,null,null,()=>false,false);
 assert.equal(enabled(j),true);
 j.ordinaryExactFigureReadiness={blocked:()=>false};j.ordinaryReconstructedReadingPending=new Set([3]);assert.equal(enabled(j),true);
 selected=3;assert.deepEqual(read(j,()=>true),[]);assert.equal(enabled(j),false);selected=2;
 q.strictPreviewPages.set(2,true);assert.deepEqual(read(j,()=>true),[]);assert.equal(enabled(j),false);q.strictPreviewPages.clear();
 live=false;assert.deepEqual(read(j,()=>true),[]);assert.equal(enabled(j),false);
 assert.match(app,/if\(sourceHeld.length&&!independentMounted\)/u);
 assert.match(app,/if\(requireMountedPartial\).*throw new StaleRenderGenerationError/u);
});

test('mounted independent partial Save never force-hydrates unrelated lazy native pages; other routes retain existing preparation',()=>{
 const click=app.slice(app.indexOf("$('save').onclick=async()=>"),app.indexOf("const control=$('save'),observe="));
 const start=click.indexOf('if(current?.lazyDraftPrior'),end=click.indexOf('const selected=current,doc=selected.doc,epoch=nativeSelectionEpoch;',start);
 assert.ok(start>=0&&end>start);
 const guard=click.slice(start,end).replace(/\{\s*$/u,'');
 let calls=0,job={doc:{},lazyDraftPrior:{}};
 const check=new Function('current','independentMounted','currentCompleteArchiveFrames','selectedOrdinaryJob','selectedDoc',guard+' return true; return false;');
 const complete=()=>{calls++;return false;};
 // Actual UIC receipt: all seven terminal before click; selected1/2
 // current, held3/4, installed5/6/7. Lazy all hydration had advanced
 // nativeHydratedPages1→7 and displaced unrelated archive frames.
 const q={nativeHydratedPages:1,complete:[1,2,5,6,7],held:[3,4],pending:[]};
 const hydrateAll=()=>Object.assign(q,{nativeHydratedPages:7,complete:[1,2],held:[3],pending:[4,5,6,7]});
 if(check(job,true,complete,job,job.doc))hydrateAll();
 assert.deepEqual(q,{nativeHydratedPages:1,complete:[1,2,5,6,7],held:[3,4],pending:[]});
 assert.equal(calls,0,'no complete archive probing or lazy source hydration with exact mounted partial lease');
 assert.equal(check(job,false,complete,job,job.doc),true);assert.equal(calls,1,'held/native/SOP route still requires original preparation');
 assert.equal(check(job,false,()=>true,job,job.doc),false,'already complete whole archive needs no preparation');
 assert.match(click,/prepareLazyDraftPage\(selected,Number\(\$\('pdf-compare-page'\)\.value\)\|\|1,\{all:true\}\)/u);
});

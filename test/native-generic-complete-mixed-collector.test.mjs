import test from 'node:test';import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';
import {PDFDocument} from 'pdf-lib';import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';import {createCanvas} from '@napi-rs/canvas';import {fileURLToPath} from 'node:url';
import {makeInventedGenericTargetTileFixture} from './native-generic-target-tile-fixture.mjs';
import {readReviewedGenericNativeTargetTile} from '../src/native-generic-target-tile.mjs';
import {preparePureNativeOwnerVisibility} from '../src/pdf-native-scoped-omission.mjs';
import {appendOwnedGenericPagePaint,sealOwnedGenericPagePaint,readOwnedGenericPagePaint} from '../src/native-generic-page-paint.mjs';
const fontDir=fileURLToPath(new URL('../node_modules/pdfjs-dist/standard_fonts/',import.meta.url));
const open=(data,extra={})=>getDocument({data,disableFontFace:true,useSystemFonts:false,isEvalSupported:false,standardFontDataUrl:fontDir,verbosity:VerbosityLevel.ERRORS,...extra});
const body=async name=>(await readFile(new URL('../src/'+name+'.mjs',import.meta.url),'utf8')).replace(/^import .*;$/gmu,'').replace(/^export /gmu,'');
test('actual complete mixed collector cannot shrink genuine committed page ledger at verifier boundary',async()=>{
 let worker,collectorApi,attempted=0,samePageView,samePageToken;
 const base={PDFDocument,fastExactPhysicalSourceBytesEqual:(await import('../src/native-paragraph-physical-source.mjs')).fastExactPhysicalSourceBytesEqual,...(await import('../src/native-item-ownership.mjs')),...(await import('../src/source-graphic-inventory.mjs')),...(await import('../src/render-unit-revision.mjs')),...(await import('../src/native-page-text.mjs')),...(await import('../src/pdf-image-bounds.mjs')),...(await import('../src/native-generic-page-paint.mjs')),...(await import('../src/native-generic-target-tile.mjs')),...(await import('../src/pdf-native-display-replacement.mjs')),...(await import('../src/native-paragraph-physical-runtime.mjs')),...(await import('../src/pdf-native-scoped-omission.mjs')),...(await import('../src/native-original-resource-preservation.mjs')),...(await import('../src/pdf-native-scoped-layout.mjs')),
 readReviewedWorkerSamePageLayers:(host,source,page)=>host===worker&&source===worker.source&&page===worker.page?worker:null,
 ...(await import('../src/native-logical-role-physical-candidate.mjs')),...(await import('../src/native-reviewed-damaged-host.mjs')),readReviewedWorkerJoinParts:(host,source)=>host===worker&&source===worker.source?{pages:[worker.page],current:worker.current}:null,
 readReviewedGenericMixedBatch:token=>collectorApi?.readReviewedGenericMixedBatch(token)??null};
 // Only the already-verified worker host boundary is controlled. Every
 // source/target token, owner transaction, collector ledger, composed PDF
 // graph and independent pixel proof is the actual production algorithm.
 const api=new Function(...Object.keys(base),await body('native-generic-stamped-page-verification')+'\nreturn {readReviewedGenericWorkerJoinParts,captureReviewedGenericNativePage,captureReviewedGenericNativeStamp,captureReviewedGenericNativeTransactionOwner,reviewedGenericNativeStampCurrent,prepareReviewedGenericFullOwnerSource,readReviewedGenericFullOwnerSource,verifyReviewedGenericFullOwnerPage,readReviewedGenericFullOwnerPart,prepareReviewedGenericSamePageSource,readReviewedGenericSamePageSource,verifyReviewedGenericSamePageOutput,readReviewedGenericSamePageOutput,composeReviewedGenericDisjointOwnerPages,composeReviewedGenericMixedOwnerPages,readReviewedGenericMixedOwnerOutput,renderReviewedGenericSamePagePreview};')(...Object.values(base));
 const collectorEnv={...base,...api,composeReviewedGenericMixedOwnerPages:async args=>{
   attempted++;const view=collectorApi.readReviewedGenericMixedBatch(args.batchToken);assert.ok(view);assert.deepEqual(view.expectedPages,[1,2,3]);assert.ok(Object.isFrozen(view.parts));assert.ok(Object.isFrozen(view.expectedPages));assert.equal(view.parts.length,2);samePageToken=view.samePageToken;samePageView=api.readReviewedGenericSamePageOutput(samePageToken);assert.ok(samePageView);
   assert.equal(await api.composeReviewedGenericMixedOwnerPages({...args,batchToken:{...args.batchToken}}),null);
   assert.equal(await api.composeReviewedGenericMixedOwnerPages({...args,parts:[view.parts[0]],expectedPages:Object.freeze([1,2])}),null,'real genuine part subset under old caller shape must not compose');
   return api.composeReviewedGenericMixedOwnerPages(args);
 }};
 collectorApi=new Function(...Object.keys(collectorEnv),await body('native-generic-commit-collector')+'\nreturn {createReviewedGenericCommitCollector,readReviewedGenericMixedBatch};')(...Object.values(collectorEnv));
 const f=await makeInventedGenericTargetTileFixture({ordinals:[0,1]});try{
  const current=()=>true,pageTokens=f.pages.map(p=>api.captureReviewedGenericNativePage({doc:f.doc,page:p.page,current})),p=f.pages[0],workerTile=p.tiles[1],wSource=await api.prepareReviewedGenericFullOwnerSource({pageToken:pageTokens[0],targetTokens:[workerTile.tileToken],source:f.source,open,OPS,current});assert.ok(wSource);
  const ws=api.readReviewedGenericFullOwnerSource(wSource),clean=ws.readClean(),pdf=await PDFDocument.load(clean.slice(),{updateMetadata:false,throwOnInvalidObject:true}),t=readReviewedGenericNativeTargetTile(workerTile.tileToken),image=await pdf.embedPng(t.readPng()),op={kind:'image',bounds:t.bounds.slice(),scope:t.scope.slice(),clip:null,image,operationIdentity:Object.freeze({}),ownerReceipt:null};
  op.ownerReceipt=api.captureReviewedGenericNativeStamp({pageToken:pageTokens[0],ordinal:1,tile:0,operation:op,targetToken:workerTile.tileToken,current});assert.ok(op.ownerReceipt);
  const a=appendOwnedGenericPagePaint(pdf,[{page:1,operations:[op]}]),assembly=await sealOwnedGenericPagePaint({assembly:a,candidate:clean,candidateSha:ws.cleanSHA,current:()=>api.reviewedGenericNativeStampCurrent(op.ownerReceipt)}),output=readOwnedGenericPagePaint(assembly).readOutput(),part=await api.verifyReviewedGenericFullOwnerPage({sourceToken:wSource,assembly,output,open,createCanvas,current}),prior=api.readReviewedGenericFullOwnerPart(part);assert.ok(prior);
  const b=workerTile.unit.boxes[0],scope=[b.x,b.y-b.h*.22,b.x+b.w,b.y+b.h],priorRaw=await preparePureNativeOwnerVisibility({pageNumber:1,source:f.source,sourceSha:f.sourceSha,targets:[{scope,original:workerTile.unit.orig}],open,OPS,current});assert.ok(priorRaw);
  worker={page:1,source:f.source,sourceSHA:f.sourceSha,cleanSHA:prior.cleanSHA,finalSHA:prior.finalSHA,scopes:[scope],selectedOperators:priorRaw.selectedOperatorGroups.flat(),selectedRawSHAs:priorRaw.selectedRawSHAs.flat(),readClean:prior.readClean,readFinal:prior.readOutput,current:prior.current};
  const candidate=prior.readOutput(),doc=await PDFDocument.load(candidate.slice(),{updateMetadata:false}),collector=collectorApi.createReviewedGenericCommitCollector({doc,sourceSha:f.sourceSha,candidate,candidateSha:prior.finalSHA,current}),expected=[];
  for(const p of f.pages){const pageToken=pageTokens[p.page-1],tile=p.tiles[0],q=readReviewedGenericNativeTargetTile(tile.tileToken),other=p.tiles[1].unit.boxes[0],protect=[other.x,other.y-other.h*.22,other.x+other.w,other.y+other.h],tx=collector.beginOwner({pageToken,ordinal:0,protectedScopes:[protect],viewports:[1,1.5].map(scale=>tile.args.originalPage.getViewport({scale})),current});
   assert.ok(tx);assert.ok(collector.stage(tx,pageToken,tile.tileToken));assert.equal(tx.finish(),'committed');expected.push({page:p.page,scopes:[q.scope.slice()]});}
  const result=await collector.finalizeMixedOwnerPages(expected,{host:worker,source:f.source,open,OPS,createCanvas});assert.ok(result);assert.equal(attempted,1);
  const r=api.readReviewedGenericMixedOwnerOutput(result);assert.deepEqual(r.pages,[1,2,3]);assert.deepEqual(r.disjointPages,[2,3]);assert.equal(r.samePage,1);
  const ledger=collector.readFinalizedLedger();assert.deepEqual(ledger.pages.map(p=>p.page),[1,2,3]);assert.equal(await collector.finalizeMixedOwnerPages(expected,{host:worker,source:f.source,open,OPS,createCanvas}),null);
  // Exercise actual exact-scale UI render using the same private source
  // proof (not a second worker/independent proof). A real rendered frame
  // with one changed pixel must fail even though dimensions match.
  let renders=0;
  const realOpen=(data,extra)=>{const task=open(data,extra);return {promise:task.promise.then(doc=>({numPages:doc.numPages,getPage:async n=>{const page=await doc.getPage(n);return {view:page.view,rotate:page.rotate,getViewport:args=>page.getViewport(args),render:args=>{renders++;return page.render(args);}};}})),destroy:()=>task.destroy()};};
  const wrongOpen=(data,extra)=>{const task=realOpen(data,extra);return {promise:task.promise.then(doc=>({numPages:doc.numPages,getPage:async n=>{const page=await doc.getPage(n);return {...page,render:args=>{const rendered=page.render(args);return {promise:rendered.promise.then(()=>{const g=args.canvas.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,1,1);})};}};}})),destroy:task.destroy};};
  const wrong=[createCanvas(1,1),createCanvas(1,1)];
  assert.equal(await api.renderReviewedGenericSamePagePreview({token:samePageToken,canvases:wrong,open:wrongOpen,current}),null,'same-size wrong actual pixel cannot become UI frame');
  for(const c of wrong)c.width=c.height=0;
  assert.equal(renders,1);
  const layout=await readFile(new URL('../src/layout.mjs',import.meta.url),'utf8'),start=layout.indexOf('          const display=await renderReviewedGenericSamePagePreview'),end=layout.indexOf('        }\n      }\n      if(directRequested&&adaptiveGroupPlacementProofs.length)',start);
  assert.ok(start>=0&&end>start);const canvases=[createCanvas(1,1),createCanvas(1,1)],review={displayPages:[{page:1,rows:[{unit:workerTile.unit,line:0,used:true,scope,translation:workerTile.unit.tr}]}]};
  const preview=new Function('genericPreviewToken','renderReviewedGenericSamePagePreview','directCanvases','genericJoined','genericCurrent','ledger','sections','review','previewPage','pdfjs','pipePDF','artworkControl',`return (async()=>{let nativeRegion=null,retainedGenericFinalCurrent=null;const rejected=Symbol('held');${layout.slice(start,end)}return {nativeRegion,current:retainedGenericFinalCurrent};})();`);
  assert.ok(samePageView.current());
  const actual=await preview(samePageToken,api.renderReviewedGenericSamePagePreview,canvases,samePageView,current,ledger,f.doc.sections,review,1,{getDocument:({data,...extra})=>realOpen(data,extra)},()=>({}),{});
  assert.equal(renders,3);assert.ok(actual.current());const frame=actual.nativeRegion;assert.deepEqual(frame.placements.map(r=>r.rowId).sort(),[0,1]);assert.equal(frame.width,canvases[1].width);assert.equal(frame.width,160);assert.equal(frame.height,100);
  const aPixels=canvases[0].getContext('2d').getImageData(0,0,frame.width,frame.height).data,bPixels=canvases[1].getContext('2d').getImageData(0,0,frame.width,frame.height).data;assert.ok(aPixels.some((v,i)=>v!==bPixels[i]));
  const g=canvases[1].getContext('2d');g.fillStyle='#000';g.fillRect(0,0,1,1);assert.equal(actual.current(),false);g.fillStyle='#fff';g.fillRect(0,0,1,1);assert.equal(actual.current(),false,'observed display mutation cannot revive');
  for(const c of canvases)c.width=c.height=0;
 }finally{await f.close();}
});

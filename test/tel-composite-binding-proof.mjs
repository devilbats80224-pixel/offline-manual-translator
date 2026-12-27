import {compileSourceExtraction,layoutFixtureSource,layoutSingletonSelectionSource} from './source-extraction-closure.mjs';
import {hasPublicTrailingUrlPage,preparePublicTrailingUrlHostIntent,publicTrailingUrlRows} from '../src/public-trailing-url-host-intent.mjs';
// Existing fixed public original. This verifies canonical one-row→six-mask
// transport, worker and original-slot proof without claiming paint or Save.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {PDFDocument,PDFName} from 'pdf-lib';
import {sameTelOriginalResourceSubset} from '../src/pdf-native-resource-witness.mjs';
import {getDocument,OPS} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {extractNativePdfPageText} from '../src/native-page-text.mjs';
import {preparePublicReconstructedBodyReading,readPublicReconstructedBodyReading,sealPublicReconstructedBodyDocument} from '../src/public-reconstructed-body-reading.mjs';
import {preparePublicTechnicalPhrasePage,publicTechnicalPhraseReading,commitPublicPrimaryBodyReadings,clearPublicPrimaryBodyReading} from '../src/public-technical-phrases.mjs';
import {prepareTelCompositeHostRow,prepareTelCompositeHostPlan,verifyTelCompositeWorker,isVerifiedTelComposite,telCompositeEdition,telCompositeScopes,telCompositeProtectedNeighbor,protectTelCompositeCanvas,exactTelCompositeFit} from '../src/public-tel-composite.mjs';
import {boundedScopedSaveWorkerRequest,createNativePdfWorkerClient} from '../src/pdf-native-worker-boundary.mjs';
import {prepareDisplayNativePageReplacement} from '../src/pdf-native-display-replacement.mjs';
// Execute the exact host review selection with the actual canonical marker
// and controlled worker outcomes. This is a custody test, not a paint proof.
async function hostSelectionCustody({source,sections,section,unit,host,token}){
 const layout=await readFile(new URL('../src/layout.mjs',import.meta.url),'utf8');
 const a=layout.indexOf('  async function checkedTelCompositeSave('),b=layout.indexOf('  let trailingUrlRevision=0;',a);
 const c=layout.indexOf('    const editionHex=await digest;'),d=layout.indexOf('    let adoptedHostCanvas,retryTarget;',c);
 assert.ok(a>=0&&b>a&&c>=0&&d>c);
 // The exact fixture is the actual >8 MiB TEL composite. Native fit is
 // ineligible on this branch by the production size gate, not by a stub.
 assert.ok(source.byteLength>8*1024*1024);
 const AsyncFunction=Object.getPrototypeOf(async function(){}).constructor;
 let ordinary=0,workers=0,scopedCalls=0,negatives=0;const originalX=unit.boxes[0].x,stale=()=>{unit.boxes[0].x+=.01;};
 const execute=await compileSourceExtraction({sourceURL:layoutFixtureSource,source:layout,body:'return (async function(){\n'+layout.slice(a,b)+'\n'+layoutSingletonSelectionSource(layout)+'\n'+layout.slice(c,d),async:true,
  mockImports:['isNativeWorkerReceipt'],prelude:`const {source,sections,section,token,nativeReplacementProducer,checkedNativeReview,checkedScopedSave,checkedDisplaySave}=ctx;
   const documentBuffer=source.buffer,previewPage=null,directCanvases=null,digest=Promise.resolve(telCompositeEdition),
   artworkControl={nativeExplicitSave:true,signal:new AbortController().signal},hostRenderer=null,nativeHostPreview=null,
   artwork={stopped:()=>false},klaBoldRevisions=new WeakMap(),fo13Revisions=new WeakMap(),
   reconstructedBodyProofs=new Map([[section.p,{edition:telCompositeEdition,section,token}]]);`,
  suffix:'return {pending,pendingCurrent,singletonIntent,singletonTrace};}).call({sections,fileDigest:telCompositeEdition});'});
 const base={source,sections,section,token,checkedNativeReview:async()=>null,checkedScopedSave:async()=>{scopedCalls++;return null;},checkedDisplaySave:async()=>{ordinary++;return null;},isNativeWorkerReceipt:()=>true};
 const receipt={composite:true,sourceSha:telCompositeEdition,displayRotation:0,pageNumber:1,scopes:telCompositeScopes,protectedScope:telCompositeProtectedNeighbor,telFit:Array.from({length:6},()=>({points:8,widthFactor:1})),read:()=>source};
 const produce=outcome=>{workers++;if(outcome==='exception')throw Error('fixture refusal');return outcome==='receipt'?receipt:outcome==='refused'?{composite:false}:null;};
 // Stale before request or during null, refusal, exception and accepted-shaped
 // reply must not call ordinary fallback. Unchanged refusals still may.
 for(const outcome of ['legacy','scoped','null','refused','exception','receipt','ordinary']){
  ordinary=workers=scopedCalls=0;
  try{
   const result=await execute({...base,
    ...(outcome==='legacy'?{checkedNativeReview:async()=>{stale();return null;}}:{}),
    ...(outcome==='scoped'?{checkedScopedSave:async()=>{scopedCalls++;stale();return null;}}:{}),
    ...(outcome==='ordinary'?{checkedDisplaySave:async()=>{ordinary++;stale();return null;}}:{}),
    nativeReplacementProducer:async()=>{if(outcome!=='ordinary')stale();return produce(outcome);}});
   assert.equal(Boolean(result),false,'superseded canonical review '+outcome);
   assert.equal(ordinary,outcome==='ordinary'?1:0,'ordinary fallback after stale '+outcome);
   assert.equal(workers,['legacy','scoped'].includes(outcome)?0:1);
   if(outcome==='legacy')assert.equal(scopedCalls,0);
   negatives++;
  }finally{unit.boxes[0].x=originalX;}
  assert.ok(host.current(),'original marker restored for next independent case');
 }
 for(const outcome of ['null','refused','exception']){
  ordinary=workers=0;const result=await execute({...base,nativeReplacementProducer:async()=>produce(outcome)});
  assert.ok(result&&result.pendingCurrent()&&result.pending===null);assert.equal(result.singletonIntent,null);assert.equal(result.singletonTrace,null);assert.equal(ordinary,1);assert.equal(workers,1);
 }
 // Exercise the actual exported attempt/fallback dispatch and cleanup seam.
 const dispatchStart=layout.lastIndexOf('    if(pending){'),dispatchEnd=layout.indexOf('  }};',dispatchStart);
 assert.ok(dispatchStart>d&&dispatchEnd>dispatchStart);
 const dispatch=new AsyncFunction('ctx',`const {pending,pendingCurrent,attempt,discardAdopted,rejected,staleProcedure}=ctx;
  const adoptedHostCanvas=null,artwork={stopped:()=>false},nativeOnce=null,explicitSave=true,retryTarget=null,scopedDiagnostic=null,observeGeneric=()=>{},singletonCompositionTrace=null;
  ${layout.slice(dispatchStart,dispatchEnd)}`);
 for(const outcome of ['before','pending-null','pending-rejected','pending-exception','pending-result','fallback-result','fallback-exception']){
  let calls=0,ordinaryCalls=0,discards=0;
  const rejected=Symbol('reject'),staleProcedure=Symbol('stale'),pending=outcome.startsWith('fallback-')?null:{scoped:false};
  try{
   if(outcome==='before')stale();
   const result=await dispatch({pending,pendingCurrent:()=>host.current(),rejected,staleProcedure,discardAdopted:()=>{discards++;},
    attempt:async v=>{calls++;if(v===null)ordinaryCalls++;stale();
     if(outcome.endsWith('exception'))throw Error('fixture compose error');
     if(outcome.endsWith('rejected'))return rejected;
     if(outcome.endsWith('null'))return null;return {fixture:true};}});
   assert.equal(result,null,outcome);
   assert.equal(calls,outcome==='before'?0:1);assert.equal(ordinaryCalls,outcome.startsWith('fallback-')?1:0);
   negatives++;
  }finally{unit.boxes[0].x=originalX;}
 }
 // A still-current refused candidate may compose the ordinary source-only
 // fallback; a live successful candidate may return normally.
 let fallbackCalls=0;const liveResult={fixture:true};
 assert.equal(await dispatch({pending:{scoped:false},pendingCurrent:()=>host.current(),rejected:Symbol(),staleProcedure:Symbol(),discardAdopted:()=>{},attempt:async p=>{if(p)return null;fallbackCalls++;return liveResult;}}),liveResult);
 assert.equal(fallbackCalls,1);
 return negatives;
}
const H=b=>createHash('sha256').update(b).digest('hex'),version='1'.repeat(64);
export async function proveTelCompositeBinding(input,oldAdmission){
 const source=new Uint8Array(input);assert.equal(H(source),telCompositeEdition);
 const open=data=>getDocument({data,disableFontFace:true,useSystemFonts:false,isEvalSupported:false,verbosity:0}),task=open(source.slice());
 let scopedPage,worker,host,negatives=0;
 try{
  const doc=await task.promise,p=await doc.getPage(1),raw=await p.getTextContent(),section=(await extractNativePdfPageText({pg:p,p:1,view:p.getViewport({scale:1}),raw,OPS})).section;
  const sections=[section];for(let i=2;i<=doc.numPages;i++){const pg=await doc.getPage(i);try{const raw=await pg.getTextContent();sections.push((await extractNativePdfPageText({pg,p:i,view:pg.getViewport({scale:1}),raw,OPS})).section);}finally{pg.cleanup();}}
  const unit=section.units[13];
  const token=await preparePublicReconstructedBodyReading({source,edition:telCompositeEdition,pageCount:7,raw,section,sections});
  assert.equal(sealPublicReconstructedBodyDocument(token,sections),true);
  const origin={fileDigest:telCompositeEdition,sections,publicReconstructedBodyReadingAt:()=>readPublicReconstructedBodyReading(token)};
  const args={section,edition:telCompositeEdition};
  assert.equal(await prepareTelCompositeHostRow(unit,args),null,'no canonical marker');negatives++;
  const markerToken=await preparePublicTechnicalPhrasePage(origin,section),reading=publicTechnicalPhraseReading(markerToken,unit);
  assert.ok(reading?.primaryOnly&&commitPublicPrimaryBodyReadings(markerToken,[{u:unit,reading}]));
  host=await prepareTelCompositeHostRow(unit,args);assert.ok(host?.current());assert.equal(host.row.rowIndex,13);assert.equal(host.row.boxes.length,6);
  assert.equal(unit.tr,null); // reading marker did not grant paint/learning.
  negatives+=await hostSelectionCustody({source,sections,section,unit,host,token});
  scopedPage={pageNumber:1,displayRotation:0,view:p.view,rows:[host.row]};
  worker=await verifyTelCompositeWorker({source,sourceSha:telCompositeEdition,scopedPage,page:p,OPS});
  assert.ok(isVerifiedTelComposite(worker,{sourceSha:telCompositeEdition,pageNumber:1}));
  assert.equal(worker.boxes.length,6);assert.deepEqual(worker.protectedScope,telCompositeProtectedNeighbor);
  assert.equal(isVerifiedTelComposite({...worker},{sourceSha:telCompositeEdition,pageNumber:1}),false);negatives++;
  for(const alter of [
   x=>{x.rows[0].boxes[0].x+=.01;},x=>{x.rows[0].boxes.reverse();},x=>{x.rows[0].localized+='假';x.rows[0].current=x.rows[0].localized;},
   x=>{x.rows[0].boxes[0].text+='X';},x=>{x.rows.push(x.rows[0]);}
  ]){const q=structuredClone(scopedPage);alter(q);assert.equal(Boolean(await verifyTelCompositeWorker({source,sourceSha:telCompositeEdition,scopedPage:q,page:p,OPS})),false);negatives++;}
  const changed=source.slice();changed[0]^=1;
  assert.equal(await verifyTelCompositeWorker({source:changed,sourceSha:telCompositeEdition,scopedPage,page:p,OPS}),null);negatives++;
  const pendingWire=structuredClone(scopedPage),pendingWorker=verifyTelCompositeWorker({source,sourceSha:telCompositeEdition,scopedPage:pendingWire,page:p,OPS});
  pendingWire.rows[0].boxes[0].x+=.5;
  assert.equal(Boolean(await pendingWorker),false,'worker target mutated during source hash');negatives++;
  const drift=unit.boxes[0].x;unit.boxes[0].x+=.01;assert.equal(host.current(),false);unit.boxes[0].x=drift;negatives++;
  const pendingHost=prepareTelCompositeHostRow(unit,args);unit.boxes[0].x+=.01;
  assert.equal(Boolean(await pendingHost),false,'host target mutated while review awaits');unit.boxes[0].x=drift;negatives++;
  clearPublicPrimaryBodyReading(unit);assert.equal(host.current(),false);assert.equal(await prepareTelCompositeHostRow(unit,args),null);negatives++;
 }finally{await task.destroy();}
 const request={source,sourceSha:telCompositeEdition,scopedPage},safe=boundedScopedSaveWorkerRequest(request,version);
 assert.equal(safe?.scopedPage.rows.length,1);assert.equal(safe.scopedPage.rows[0].boxes.length,6);
 if(oldAdmission)assert.equal(oldAdmission(request,version),null,'same actual canonical input old wire red');
 for(const alter of [{source:new Uint8Array(source.length+1)},{sourceSha:'a'.repeat(64)},{scopedPage:{...scopedPage,pageNumber:2}},
  {scopedPage:{...scopedPage,rows:[...scopedPage.rows,...scopedPage.rows]}},{contextualOriginal:source}]){
  assert.equal(Boolean(boundedScopedSaveWorkerRequest({...request,...alter},version)),false);negatives++;
 }
 // No fake accepted worker reply: reject scope count1 or altered mask1.
 for(const scopes of [telCompositeScopes.slice(0,1),telCompositeScopes.map((s,i)=>i?[...s]:[s[0]-1,...s.slice(1)])]){
  let requestWire,channel;const create=()=>({port1:{start(){},close(){}},port2:{close(){}}});
  const c=createNativePdfWorkerClient({version,newChannel:()=>channel=create(),start:()=>({terminate(){},postMessage(r){requestWire=r;}})});
  const pending=c(request),stage=new TextEncoder().encode('%PDF-1.7\nsynthetic rejected receipt');
  channel.port1.onmessage({data:{kind:'scoped-reviewed',version,nonce:requestWire.nonce,bytes:stage,sourceSha:telCompositeEdition,finalSha:H(stage),pageNumber:1,displayRotation:0,
    composite:true,protectedScope:telCompositeProtectedNeighbor,telFit:Array.from({length:6},()=>({points:8,widthFactor:1})),scopes,proofs:[1,1.5].map(scale=>({scale,removed:Array(6).fill(20),written:Array(6).fill(20),finalDelta:Array(6).fill(20)}))}});
  assert.equal(await pending,null);negatives++;
 }
 // The actual branded target must reach the original raw-slot omission.
 // Stop at the first raster allocation; this is explicitly NOT visual proof.
 const phases=[];let canvas=0;
 const result=await prepareDisplayNativePageReplacement({source,sourceSha:telCompositeEdition,pageNumber:1,displayRotation:0,targets:[worker],open,OPS,
  createCanvas:()=>{canvas++;throw Error('nonrender fixture stops before paint');},onStage:x=>phases.push(x)});
 assert.equal(result,null);assert.equal(canvas,1);
 assert.ok(phases.includes('omission-native-omission-proved')&&phases.at(-1)==='omission-raster');
 const forged=await prepareDisplayNativePageReplacement({source,sourceSha:telCompositeEdition,pageNumber:1,displayRotation:0,targets:[{...worker}],open,OPS,createCanvas:()=>{throw Error('forged must not render');}});
 assert.equal(forged,null);negatives++;
 const mutable=[worker];let staleCanvas=0;
 const stale=await prepareDisplayNativePageReplacement({source,sourceSha:telCompositeEdition,pageNumber:1,displayRotation:0,targets:mutable,open,OPS,
  createCanvas:()=>{staleCanvas++;throw Error('stale composite must not render');},onStage:phase=>{if(phase==='source-omission')mutable[0]={...worker};}});
 assert.equal(stale,null);assert.equal(staleCanvas,0);negatives++;
 // Actual resource table projection after PDF-lib adds six synthetic
 // image aliases and six synthetic carrier alias pairs. This checks only
 // original resource custody, never actual paint or carrier acceptance.
 const N=PDFName.of,doc=await PDFDocument.load(source.slice(),{updateMetadata:false,throwOnInvalidObject:true}),page=doc.getPage(0);
 const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAACklEQVR4nGNgAAAAAgABSK+kcQAAAABJRU5ErkJggg==','base64');
 for(let i=0;i<6;i++){const img=await doc.embedPng(png);page.drawImage(img,{x:i,y:0,width:1,height:1});}
 const visible=await PDFDocument.load(await doc.save({useObjectStreams:false}),{updateMetadata:false,throwOnInvalidObject:true});
 assert.ok(await sameTelOriginalResourceSubset(visible,1,'visible'));
 assert.equal(await sameTelOriginalResourceSubset(visible,1,'carrier'),false);negatives++;
 const resources=visible.getPage(0).node.Resources(),fonts=resources.lookup(N('Font')),states=resources.lookup(N('ExtGState'));
 for(let i=0;i<6;i++){
  fonts.set(N('LocalDisplayCjkText'+i),visible.context.register(visible.context.obj({Type:'Font',Subtype:'Type3'})));
  states.set(N('LocalDisplayCjkAlpha'+i),visible.context.register(visible.context.obj({Type:'ExtGState',CA:0,ca:0})));
 }
 assert.ok(await sameTelOriginalResourceSubset(visible,1,'carrier'));
 assert.ok(await sameTelOriginalResourceSubset(visible,1,'host-final'));
 const img=resources.lookup(N('XObject')).lookup(N('Im0'));img.getContents()[0]^=1;
 assert.equal(await sameTelOriginalResourceSubset(visible,1,'carrier'),false);
 assert.equal(await sameTelOriginalResourceSubset(visible,1,'host-final'),false);negatives+=2;
 // Exact post-paint pixel guard: synthetic isolated canvas data only.
 const w=612,h=792,pixels=new Uint8ClampedArray(w*h*4).fill(255),ctx={getImageData(x,y,W,H){const d=new Uint8ClampedArray(W*H*4);for(let i=0;i<H;i++)d.set(pixels.subarray(((y+i)*w+x)*4,((y+i)*w+x+W)*4),i*W*4);return {data:d};}};
 const guard=protectTelCompositeCanvas({width:w,height:h,getContext:()=>ctx},{convertToViewportPoint:(x,y)=>[x,h-y]});
 assert.ok(guard?.());pixels[4*(600*w+20)]^=1;assert.equal(guard(),true,'outside protected set can be independently painted');
 const x=Math.floor(telCompositeProtectedNeighbor[0])+1,y=Math.floor(h-telCompositeProtectedNeighbor[3])+1;pixels[4*(y*w+x)]^=1;assert.equal(guard(),false);negatives++;
 return {canonicalRows:1,physicalMasks:6,protectedNeighbor:true,negatives,sourceOmission:true,paint:false,...(oldAdmission?{oldWireRefused:true}:{})};
}

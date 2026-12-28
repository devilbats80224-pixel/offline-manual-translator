// Genuine locked PDF.js + browser Canvas controlled optical regression.
// Only synthetic source/derived pages; private reviewed token admission remains separate.
import {readFile} from 'node:fs/promises';
import {createServer} from 'node:http';
import {build} from 'esbuild';
import {chromium} from '@playwright/test';
const source=await readFile('src/native-adaptive-initial-host.mjs','utf8');
const start=source.indexOf('const same='),end=source.indexOf('// Existing special native lanes');
const fnStart=source.indexOf('async function renderFreshAlphaNativePair'),fnEnd=source.indexOf('// The fresh pair is unavailable');
if(start<0||end<=start||fnStart<end||fnEnd<=fnStart)throw Error('exact controlled helper held');
const entry=String.raw`
import * as pdfjs from 'pdfjs-dist/legacy/build/pdf.mjs';
import {WorkerMessageHandler} from 'pdfjs-dist/legacy/build/pdf.worker.mjs';
import {PDFDocument,rgb,StandardFonts} from 'pdf-lib';
import {prepareReviewedSingletonHostRasterContext,readRetainedAdaptiveAuthoredSourcePageAtScale,readReviewedVisiblePreviewPageAtScale,borrowRetainedAdaptiveVectorBaseline,releaseRetainedAdaptiveAuthoredReadback,prepareAdaptiveAuthoredSourceFilterSession} from './src/pdf-native-display-replacement.mjs';
import {captureNativeVectorOpticalSelection,prepareNativeVectorRenderedSupport,nativeProtectedVectorTargetCurrent} from './src/native-vector-optical-protection.mjs';
import {reviewedSingletonSelectedRawSHAs} from './src/pdf-native-scoped-omission.mjs';
import {bindTypedVectorSourceAlias} from './src/native-reviewed-raster-label-omission.mjs';
import {scopedDirectCanvasWitness} from './src/pdf-native-scoped-layout.mjs';
import {reviewedFixedBytes,copyReviewedFixedBytes,equalReviewedFixedBytes} from './src/native-reviewed-fixed-bytes.mjs';
import {simpleNativeTypedInitialHostEligible,prepareSimpleNativeTypedAlphaHost} from './src/native-adaptive-initial-host.mjs';
globalThis.pdfjsWorker={WorkerMessageHandler};
`+source.slice(start,end)+source.slice(fnStart,fnEnd)+String.raw`
const check=(v,m)=>{if(!v)throw Error(m);},canvas=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
async function pdf(changed=false,foreign=false){
 const d=await PDFDocument.create(),p=d.addPage([100,100]);
 p.drawRectangle({x:10,y:10,width:20,height:12,color:changed?rgb(.2,.6,.8):rgb(0,0,0)});
 p.drawRectangle({x:65,y:60,width:12,height:10,color:foreign?rgb(.7,.2,.1):rgb(.4,.5,.7),opacity:.5});
 return d.save();
}
globalThis.runInitialHost=async()=>{
 check(pdfjs.version==='6.5.438','locked PDF.js version');
 const open=b=>pdfjs.getDocument({data:b,useWasm:false,useWorkerFetch:false,isEvalSupported:false,useSystemFonts:true,stopAtErrors:true});
 const a=open(await pdf()),b=open(await pdf(true)),c=open(await pdf(true,true));let result;
 try{
  const sourcePage=await (await a.promise).getPage(1),replacementPage=await (await b.promise).getPage(1),foreignPage=await (await c.promise).getPage(1);
  const viewport=sourcePage.getViewport({scale:1}),nextViewport=replacementPage.getViewport({scale:1}),priorScopes=[[9,9,31,23]],oldBefore=canvas(100,100),oldAfter=canvas(100,100);
  // Actual old default PDF.js opaque path still proves its native prior region;
  // cannot retroactively acquire the authored alpha context.
  await sourcePage.render({canvas:oldBefore,viewport,background:'white'}).promise;
  await replacementPage.render({canvas:oldAfter,viewport:nextViewport,background:'white'}).promise;
  const oldProof=scopedDirectCanvasWitness(oldBefore,oldAfter,priorScopes,viewport);
  check(oldProof?.check()===true,'old native prior witness');check(oldBefore.getContext('2d').getContextAttributes().alpha===false,'old default is opaque');check(prepareReviewedSingletonHostRasterContext(oldBefore)===null,'old exact alpha-context RED');
  const oldA=copyReviewedFixedBytes(oldBefore.getContext('2d').getImageData(0,0,100,100).data,true),oldB=copyReviewedFixedBytes(oldAfter.getContext('2d').getImageData(0,0,100,100).data,true);
  let live=true,allocations=0;
  const args={oldBefore,oldAfter,sourcePage,replacementPage,viewport,nextViewport,priorScopes,current:()=>live,createCanvas:(w,h)=>{allocations++;return canvas(w,h);}};
  const prepared=await renderFreshAlphaNativePair(args),pair=prepared?.take();
  check(!!pair&&pair.before!==oldBefore&&pair.after!==oldAfter&&pair.witness.check()===true,'new actual alpha native prior GREEN');
  check([pair.before,pair.after].every(x=>x.getContext('2d').getContextAttributes().alpha===true&&x.getContext('2d').getContextAttributes().colorSpace==='srgb'),'actual alpha/sRGB');
  check(prepared.take()===null,'one-use adoption');check(allocations===2,'single fresh pair');
  check(equalReviewedFixedBytes(oldA,copyReviewedFixedBytes(oldBefore.getContext('2d').getImageData(0,0,100,100).data,true))&&equalReviewedFixedBytes(oldB,copyReviewedFixedBytes(oldAfter.getContext('2d').getImageData(0,0,100,100).data,true))&&oldProof.check(),'old prior undisturbed');
  const held=await renderFreshAlphaNativePair({...args,replacementPage:foreignPage,nextViewport:foreignPage.getViewport({scale:1})});
  check(held?.held===true&&held.claimed===true&&!held.take&&oldProof.check(),'foreign post-claim held with old pair untouched');
  const driftPage={rotate:0,render(params){const actual=sourcePage.render(params);return {promise:actual.promise.then(()=>{live=false;})};}};
  const drift=await renderFreshAlphaNativePair({...args,sourcePage:driftPage});check(drift?.held===true&&drift.claimed===true&&oldProof.check(),'observed current drift after actual PDF.js render holds');live=true;
  const mounted=canvas(100,100);document.body.append(mounted);const countMounted=allocations;check(await renderFreshAlphaNativePair({...args,oldBefore:mounted})===null&&allocations===countMounted,'mounted original refused');mounted.remove();
  live=false;const n=allocations;check(await renderFreshAlphaNativePair(args)===null&&allocations===n,'stale current before allocation');
  live=true;const changedScopes=[[9,9,31,23]],driftScope=await renderFreshAlphaNativePair({...args,priorScopes:changedScopes,current:()=>{changedScopes[0].push(99);return true;}});check(driftScope===null&&oldProof.check(),'extra scope coordinates held before claim');changedScopes[0].pop();
  live=true;const late=await renderFreshAlphaNativePair(args);check(!!late,'late genuine private candidate');live=false;check(late.take()===null,'late source current held');
  const unit={tr:'prior'},prior={unit,scope:[9,9,31,23],translation:'prior'},simple={scoped:[prior],displayRows:[]};
  check(simpleNativeTypedInitialHostEligible(simple),'simple route');
  for(const extra of [{accepted:{}},{fo13Page:true},{compositePage:true},{atomicScale:1},{displayPage:{reviewedSingleton:true}},{displayPage:{legacyPrimaryMulti:true}},{displayPage:{legacyPrimarySingle:true}},{displayPage:{atomicPrimary:true}},{displayPage:{disjointFit:true}},{displayPage:{mixedScopes:[[1,1,3,3]]}},{displayRows:[{...prior,preservedRasterHeading:true,current:()=>true,kind:'fo17-compact'}]}])check(!simpleNativeTypedInitialHostEligible({...simple,...extra}),'other prior route held');
  const count=allocations;check(await prepareSimpleNativeTypedAlphaHost({...args,...simple,priorRows:[prior],token:{},doc:{},unit:{},current:()=>true})===null&&allocations===count,'fabricated typed receipt no render');
  result={schema:'initial-native-alpha-host-controlled-v1',oldOpaquePrior:true,oldAlphaHeld:true,newAlphaPrior:true,oldPairUnchanged:true,foreignHeld:true,postClaimDriftHeld:true,staleHeld:true,specialHeld:true,forgedHeld:true};
  return result;
 }finally{await Promise.all([a.destroy(),b.destroy(),c.destroy()]);}
};
// Genuine typed display-list/recorded glyph source plus same actual retained
// baseline, separate equal byte sources and separate current callbacks.
globalThis.runTypedRetainedVectorBorrow=async()=>{
 check(pdfjs.version==='6.5.438','locked PDF.js typed vector');const fixture=await PDFDocument.create({updateMetadata:false}),p=fixture.addPage([64,48]),font=await fixture.embedFont(StandardFonts.Helvetica);
 p.drawRectangle({x:7,y:8,width:35,height:2,color:rgb(0,0,0),borderWidth:0});p.drawText('SYNTHETIC',{x:8,y:24,size:8,font,color:rgb(0,0,0)});
 const tiny=canvas(4,4),ctx=tiny.getContext('2d');ctx.fillStyle='#99bbee';ctx.fillRect(0,0,4,4);const image=await fixture.embedPng(tiny.toDataURL('image/png'));p.drawImage(image,{x:48,y:27,width:8,height:8});
 const source=await fixture.save({useObjectStreams:false}),typedSource=source.slice(),clean=source.slice(),H=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),n=>n.toString(16).padStart(2,'0')).join(''),sourceSha=await H(source),cleanSha=await H(clean),scale=1.8,current=()=>true;
 let opens=0,renders=0;const owned=new WeakSet(),open=b=>{opens++;const task=pdfjs.getDocument({data:b.slice(),isEvalSupported:false,useWasm:false,useWorkerFetch:false,stopAtErrors:true});task.promise.then(doc=>{const get=doc.getPage.bind(doc);doc.getPage=async n=>{const page=await get(n);if(!owned.has(page)){owned.add(page);const render=page.render.bind(page);page.render=x=>{renders++;return render(x);};}return page;};});return task;};
 const task=open(source);let proof,plan;try{const page=await (await task.promise).getPage(1),list=await page.getOperatorList(),OPS=pdfjs.OPS,indices=list.fnArray.flatMap((op,i)=>op===OPS.constructPath?[i]:[]),shows=list.fnArray.flatMap((op,i)=>op===OPS.showText?[i]:[]);check(indices.length===1&&shows.length>0,'typed vector source inventory');
  plan=captureNativeVectorOpticalSelection({list,OPS,view:page.view,indices,current});check(plan,'typed vector plan');
  const groups=[shows],hashes=reviewedSingletonSelectedRawSHAs(list,{showText:OPS.showText},groups);
  const imageOps=['save','restore','transform','paintFormXObjectBegin','paintFormXObjectEnd','paintImageXObject','paintInlineImageXObject','paintImageMaskXObject','paintImageXObjectRepeat','paintInlineImageXObjectGroup','paintImageMaskXObjectGroup','paintImageMaskXObjectRepeat'];
  proof={ownerRole:'reviewed-native-raster-label-v1',sourceSha,sourceShowGroups:groups,sourceShowHashes:hashes,sourceOperatorCount:list.fnArray.length,sourceShowOpCode:OPS.showText,sourceDisplayDependencyOpCode:OPS.dependency,sourceRasterOps:Object.fromEntries(imageOps.map(k=>[k,OPS[k]])),vectorCount:1};
 }finally{await task.destroy();}
 const retained=await readRetainedAdaptiveAuthoredSourcePageAtScale(open,source,1,canvas,null,scale,proof,current);check(retained,'actual typed retained source');
 try{
  const expectedClean=await readReviewedVisiblePreviewPageAtScale(open,clean,1,canvas,null,scale);check(expectedClean,'typed clean baseline');
  const args={plan,source,cleanPdf:clean,sourceSha,cleanSha,pageNumber:1,expectedOriginal:retained,expectedClean,open,createCanvas:canvas,scale,current};
  opens=renders=0;const old=await prepareNativeVectorRenderedSupport(args);check(old&&opens===2&&renders===4,'old typed vector exact reopen');
  const alias=bindTypedVectorSourceAlias({typedSource,carrierSource:source,typedCurrent:()=>true,carrierCurrent:current});check(alias?.(),'typed literal alias');
  const borrow=()=>borrowRetainedAdaptiveVectorBaseline({readback:retained,source,sourceSha,pageNumber:1,scale,current});
  opens=renders=0;const oldForeign=borrowRetainedAdaptiveVectorBaseline({readback:retained,source:source.slice(),sourceSha,pageNumber:1,scale,current});
  check(oldForeign,'foreign borrow refusal sentinel');check(await prepareNativeVectorRenderedSupport({...args,borrowOriginal:()=>oldForeign})===null&&opens===0&&renders===0,'foreign borrow refused');
  const lease=borrow();check(lease,'typed borrow');check(await prepareNativeVectorRenderedSupport({...args,borrowOriginal:borrow})===null&&opens===0&&renders===0,'busy borrow refused');
  const next=await prepareNativeVectorRenderedSupport({...args,current:alias,borrowSourceCurrent:current,borrowOriginal:()=>lease});check(next&&opens===1&&renders===3,'new typed borrow actual 1 open 3 renders');
  opens=renders=0;check(await prepareNativeVectorRenderedSupport({...args,current:alias,borrowSourceCurrent:current,borrowOriginal:borrow})===null&&opens===0&&renders===0,'one-use borrow replay refused');
  const raw=new Uint8Array(retained.renders[0].pixels),target=raw.slice(),point=retained.renders[0].point,[x,y]=point(12,9),k=(Math.floor(y)*retained.renders[0].w+Math.floor(x))*4;
  check(nativeProtectedVectorTargetCurrent(old,{target,current})&&nativeProtectedVectorTargetCurrent(next,{target,current}),'same old/new true vector support');
  target[k]=target[k+1]=target[k+2]=255;check(!nativeProtectedVectorTargetCurrent(old,{target,current})&&!nativeProtectedVectorTargetCurrent(next,{target,current}),'true vector ink mutation refused');
  // The independently retained original page still supports its exact typed
  // source filter afterward; the borrow has released, not consumed its page.
  const scopes=retained.renders[0].sourcePaintSupport.flat(),filter=await prepareAdaptiveAuthoredSourceFilterSession({open,source,pageNumber:1,createCanvas:canvas,scale,proof,expected:retained,sourceScopes:scopes,current});check(filter,'typed retained source filter after borrow');try{check(await filter.read(0),'actual typed source filtered row after borrow');}finally{await filter.close();}
  return {schema:'typed-vector-retained-baseline-controlled-v1',oldOpen:2,oldRender:4,newOpen:1,newRender:3,protectedHeld:true,foreignHeld:true,busyHeld:true,replayHeld:true,typedSourceFilterCurrent:true};
 }finally{await releaseRetainedAdaptiveAuthoredReadback(retained);}
};
`;
const bundle=await build({stdin:{contents:entry,resolveDir:process.cwd()},bundle:true,write:false,format:'iife',platform:'browser',target:'chrome138'});
const server=createServer((q,r)=>{if(q.method==='GET'&&q.url==='/'){r.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});r.end('<!doctype html><meta charset="utf-8"><script src="/test.js"></script>');}else if(q.method==='GET'&&q.url==='/test.js'){r.writeHead(200,{'Content-Type':'text/javascript; charset=utf-8'});r.end(bundle.outputFiles[0].contents);}else if(q.url==='/favicon.ico'){r.writeHead(204).end();}else r.writeHead(404).end();});
let browser;
try{await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port+'/';browser=await chromium.launch({headless:true});const page=await browser.newPage();let outward=false;
 await page.route('**/*',r=>r.request().url().startsWith(url)?r.continue():(outward=true,r.abort()));
 await page.goto(url);await page.waitForFunction(()=>typeof globalThis.runInitialHost==='function');const receipt=await page.evaluate(()=>globalThis.runInitialHost());
 if(outward||!receipt||Object.values(receipt).slice(1).some(v=>v!==true))throw Error('controlled actual PDF.js prior regression held');
 console.log(JSON.stringify(receipt));
 const typed=await page.evaluate(()=>globalThis.runTypedRetainedVectorBorrow());if(outward||typed?.oldOpen!==2||typed?.oldRender!==4||typed?.newOpen!==1||typed?.newRender!==3||typed?.typedSourceFilterCurrent!==true)throw Error('controlled actual typed retained borrow held');console.log(JSON.stringify(typed));
}finally{await browser?.close();await new Promise(r=>server.close(r));}

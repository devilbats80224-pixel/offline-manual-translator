// Synthetic optical resources only. Actual pinned Chromium/PDF.js parity.
import {getDocument,version,OPS} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {WorkerMessageHandler} from 'pdfjs-dist/legacy/build/pdf.worker.mjs';
import {PDFDocument,PDFName,PDFNumber,rgb,StandardFonts} from 'pdf-lib';
import {copyAdaptiveOpticalImagePage,proveAdaptiveOpticalCarrierPreservation,prepareAdaptiveOpticalGraphImageCopies} from '../src/native-original-resource-preservation.mjs';
import {readExactAdaptiveOpticalRaster,drawExactAdaptiveOpticalRaster} from '../src/adaptive-optical-direct-raster.mjs';
import {appendNativeLogicalRoleImageOperators} from '../src/pdf-native-chinese-carrier.mjs';
import {prepareAdaptiveOpticalTargetImageSession,readReviewedVisiblePreviewPageAtScale,readRetainedAdaptiveAuthoredSourcePageAtScale,releaseRetainedAdaptiveAuthoredReadback,borrowRetainedAdaptiveVectorBaseline} from '../src/pdf-native-display-replacement.mjs';
globalThis.pdfjsWorker={WorkerMessageHandler};
const N=PDFName.of,createCanvas=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h}),need=v=>{if(!v)throw Error('synthetic-optical-held');};
globalThis.runAdaptiveDirectRasterParity=async()=>{
 need(version==='6.5.438');const rows=[];
 for(const mask of [false,true]){
  const doc=await PDFDocument.create({updateMetadata:false}),width=43,height=29,n=width*height,rgb=new Uint8Array(n*3),alpha=new Uint8Array(n);
  for(let i=0;i<n;i++){rgb[i*3]=i%191;rgb[i*3+1]=(i*7)%251;rgb[i*3+2]=(i*11)%253;alpha[i]=i%7===0?0:i%5===0?255:i%256;}
  const props={Type:'XObject',Subtype:'Image',Width:width,Height:height,BitsPerComponent:8,ColorSpace:'DeviceRGB'};
  if(mask)props.SMask=doc.context.register(doc.context.flateStream(alpha,{Type:'XObject',Subtype:'Image',Width:width,Height:height,BitsPerComponent:8,ColorSpace:'DeviceGray',Decode:[0,1]}));
  const ref=doc.context.register(doc.context.flateStream(rgb,props)),name=N('LocalRoleImage0'),view=[0,0,48,40],tile={width,height,box:[9.125,8.375,9.125+width/4,8.375+height/4]};
  doc.addPage([48,40]);const source=await PDFDocument.load(await doc.save({useObjectStreams:false}),{updateMetadata:false,throwOnInvalidObject:true});const isolated=await copyAdaptiveOpticalImagePage(source,ref,name,tile,view);need(isolated);const copy=await PDFDocument.load(isolated.bytes,{updateMetadata:false,throwOnInvalidObject:true}),copyRef=copy.getPage(0).node.Resources().lookup(N('XObject')).get(name);
  const raster=readExactAdaptiveOpticalRaster(source,ref,copy,copyRef);need(raster&&raster.rgba.length===n*4&&raster.rgba.every((v,i)=>i%4===3?v===(mask?alpha[i>>2]:255):v===rgb[(i>>2)*3+i%4]));
  const task=getDocument({data:isolated.bytes.slice(),isEvalSupported:false,useWasm:false,useWorkerFetch:false,stopAtErrors:true});
  try{const pdf=await task.promise,page=await pdf.getPage(1);
   for(const scale of [.75,1,1.3,1.8])for(const bg of [[255,255,255,255],[238,231,227,255]]){
    const viewport=page.getViewport({scale}),w=Math.ceil(viewport.width),h=Math.ceil(viewport.height),canvas=createCanvas(w,h),direct=createCanvas(w,h),g=canvas.getContext('2d',{alpha:true,colorSpace:'srgb',willReadFrequently:true});
    await page.render({canvas,viewport,background:'rgb('+bg.slice(0,3).join(',')+')'}).promise;
    const a=g.getImageData(0,0,w,h).data,b=drawExactAdaptiveOpticalRaster({raster,tile,viewport,canvas:direct,createCanvas,background:bg,pixelRatio:devicePixelRatio});
    need(b&&a.length===b.length);let mismatched=0;for(let i=0;i<a.length;i+=4)if(a[i]!==b[i]||a[i+1]!==b[i+1]||a[i+2]!==b[i+2]||a[i+3]!==b[i+3])mismatched++;
    rows.push({mask,scale,background:bg[0]===255?'white':'colored',equal:mismatched===0,mismatched});canvas.width=canvas.height=direct.width=direct.height=1;
   }
  }finally{await task.destroy();}
  // Unsupported image dictionary and literal raw-stream mismatch refuse.
  const stream=copy.context.lookup(copyRef);if(mask){const m=copy.context.lookup(stream.dict.get(N('SMask')));m.dict.set(N('Decode'),copy.context.obj([1,0]));need(readExactAdaptiveOpticalRaster(source,ref,copy,copyRef)===null);m.dict.set(N('Decode'),copy.context.obj([0,1]));need(readExactAdaptiveOpticalRaster(source,ref,copy,copyRef));}stream.dict.set(N('Interpolate'),copy.context.obj(true));need(readExactAdaptiveOpticalRaster(source,ref,copy,copyRef)===null);stream.dict.delete(N('Interpolate'));stream.getContents()[3]^=1;need(readExactAdaptiveOpticalRaster(source,ref,copy,copyRef)===null);
 }return {schema:'synthetic-optical-direct-parity-v1',rows,unsupportedHeld:true,rawMutationHeld:true};
};

const H=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),x=>x.toString(16).padStart(2,'0')).join('');
const samePixels=(a,b)=>a?.length===b?.length&&a.every((v,i)=>v===b[i]);
globalThis.runAdaptiveDirectRasterSession=async()=>{
 const seed=await PDFDocument.create({updateMetadata:false}),page=seed.addPage([48,40]);page.node.set(N('Contents'),seed.context.obj([seed.context.register(seed.context.flateStream('q Q'))]));page.node.set(N('Resources'),seed.context.obj({Font:{}}));
 const clean=await seed.save({useObjectStreams:false}),cleanSha=await H(clean),doc=await PDFDocument.load(clean,{updateMetadata:false,throwOnInvalidObject:true}),width=43,height=29,tile={width,height,box:[9.125,8.375,9.125+width/4,8.375+height/4]};
 const canvas=createCanvas(width,height),g=canvas.getContext('2d',{alpha:true,colorSpace:'srgb',willReadFrequently:true});
 g.fillStyle='rgba(0,0,0,0.7)';g.fillRect(1,1,width-2,height-2);g.clearRect(8,7,9,12);g.fillStyle='rgba(0,0,0,1)';g.fillRect(14,10,13,15);
 const image=await doc.embedPng(canvas.toDataURL('image/png'));canvas.width=canvas.height=1;
 need(appendNativeLogicalRoleImageOperators(doc,doc.getPage(0),[{image,x:tile.box[0],y:tile.box[1],width:width/4,height:height/4}]));
 const visible=await doc.save({useObjectStreams:false}),visibleSha=await H(visible),scale=1.8,current=()=>true,open=b=>getDocument({data:b,isEvalSupported:false,useWasm:false,useWorkerFetch:false,stopAtErrors:true});
 const expectedClean=await readReviewedVisiblePreviewPageAtScale(open,clean,1,createCanvas,null,scale),expected=await readReviewedVisiblePreviewPageAtScale(open,visible,1,createCanvas,null,scale);need(expectedClean&&expected);
 const tiles=[tile],args={clean,cleanSha,visible,visibleSha,pageNumber:1,tiles,view:[0,0,48,40],current};
 const makeToken=async()=>{const graph=await proveAdaptiveOpticalCarrierPreservation({clean,cleanSha,candidate:visible,selectedPage:1,opticalRows:1,current,captureImageCopies:true});need(graph?.originalObjectsPreserved);const token=await prepareAdaptiveOpticalGraphImageCopies({...args,graph});need(token);return token;};
 const sessionArgs={clean,cleanSha,visible,visibleSha,pageNumber:1,createCanvas,scale,expected,expectedClean,opticalTiles:tiles,targetScopes:[tile.box],sourceRasterCount:0,OPS,authoredBackground:[255,255,255,255],current};
 const exercise=async ({token,want=expected,mutate=false}={})=>{let opens=0,stages=[];const session=await prepareAdaptiveOpticalTargetImageSession({...sessionArgs,expected:want,imageToken:token,open:b=>{opens++;return open(b);},onStage:s=>{stages.push(s);if(mutate&&s==='target-image-direct-render')visible[0]^=1;}});need(session);try{const result=await session.read(0);return {result,opens,stages,current:session.current()};}finally{await session.close();}};
 const token=await makeToken(),direct=await exercise({token});if(!direct.result||direct.opens!==1||!direct.stages.includes('target-image-direct-current')||direct.stages.includes('target-image-render')||!samePixels(direct.result.pixels,expected.renders[0].pixels))throw Error('synthetic-direct-session-held:'+JSON.stringify({result:!!direct.result,opens:direct.opens,directRender:direct.stages.includes('target-image-direct-render'),directCurrent:direct.stages.includes('target-image-direct-current'),legacyRender:direct.stages.includes('target-image-render'),fallback:direct.stages.includes('target-image-direct-fallback'),fullEqual:!!direct.result&&samePixels(direct.result.pixels,expected.renders[0].pixels)}));
 const prior=await exercise();if(!prior.result)throw Error('synthetic-legacy-no-result');need(prior.result&&prior.opens===2&&prior.stages.includes('target-image-render')&&!prior.stages.includes('target-image-direct-current')&&samePixels(prior.result.pixels,direct.result.pixels));
 const mismatch=await exercise({token:await makeToken(),want:expectedClean});if(!mismatch.result)throw Error('synthetic-mismatch-no-fallback');need(mismatch.result&&mismatch.opens===2&&mismatch.stages.includes('target-image-direct-fallback')&&!mismatch.stages.includes('target-image-direct-current')&&samePixels(mismatch.result.pixels,expected.renders[0].pixels));
 const first=visible[0],stale=await exercise({token:await makeToken(),mutate:true});visible[0]=first;need(stale.result===null&&!stale.current&&stale.opens===1);
 need(await prepareAdaptiveOpticalTargetImageSession({...sessionArgs,imageToken:token,open})===null);
 return {schema:'synthetic-optical-direct-session-v1',directCurrent:true,legacyEqual:true,directOpens:direct.opens,legacyOpens:prior.opens,mismatchFallback:true,staleHeld:true,replayHeld:true};
};

import {captureNativeVectorOpticalSelection,prepareNativeVectorRenderedSupport,nativeProtectedVectorTargetCurrent} from '../src/native-vector-optical-protection.mjs';
import {reviewedSingletonSelectedRawSHAs} from '../src/pdf-native-scoped-omission.mjs';
globalThis.runNativeVectorRetainedBaselineParity=async()=>{
 const fixture=await PDFDocument.create({updateMetadata:false}),p=fixture.addPage([64,48]),font=await fixture.embedFont(StandardFonts.Helvetica);
 p.drawRectangle({x:7,y:8,width:35,height:2,color:rgb(0,0,0),borderWidth:0});
 p.drawText('SYNTHETIC',{x:8,y:24,size:8,font,color:rgb(0,0,0)});
 const source=await fixture.save({useObjectStreams:false}),clean=source.slice(),sourceSha=await H(source),cleanSha=await H(clean),scale=1.8,current=()=>true;
 let opens=0,renders=0,owned=new WeakSet();
 const open=b=>{opens++;const task=getDocument({data:b.slice(),isEvalSupported:false,useWasm:false,useWorkerFetch:false,stopAtErrors:true});task.promise.then(doc=>{const get=doc.getPage.bind(doc);doc.getPage=async n=>{const page=await get(n);if(!owned.has(page)){owned.add(page);const render=page.render.bind(page);page.render=a=>{renders++;return render(a);};}return page;};});return task;};
 const originalTask=open(source);let sourceProof,plan;
 try{const doc=await originalTask.promise,page=await doc.getPage(1),list=await page.getOperatorList(),indices=list.fnArray.flatMap((op,i)=>op===OPS.constructPath?[i]:[]),shows=list.fnArray.flatMap((op,i)=>op===OPS.showText?[i]:[]);
  need(indices.length===1&&shows.length>0);plan=captureNativeVectorOpticalSelection({list,OPS,view:page.view,indices,current});need(plan);
  const groups=[shows],hashes=reviewedSingletonSelectedRawSHAs(list,{showText:OPS.showText},groups);need(hashes);
  sourceProof={sourceSha,sourceShowGroups:groups,sourceShowHashes:hashes,sourceOperatorCount:list.fnArray.length,sourceShowOpCode:OPS.showText,retainedHeadingOpticalPlan:plan};
 }finally{await originalTask.destroy();}
 const retained=await readRetainedAdaptiveAuthoredSourcePageAtScale(open,source,1,createCanvas,null,scale,sourceProof,current);
 if(!retained)throw Error('synthetic-vector-retained-source-held');
 try{
  const expectedClean=await readReviewedVisiblePreviewPageAtScale(open,clean,1,createCanvas,null,scale);need(expectedClean);
  const args={plan,source,cleanPdf:clean,sourceSha,cleanSha,pageNumber:1,expectedOriginal:retained,expectedClean,open,createCanvas,scale,current};
  const counts=[],refusals=[],reuseStages=[];opens=renders=0;
  const old=await prepareNativeVectorRenderedSupport({...args,onRefusal:r=>refusals.push(r)});counts.push({opens,renders});
  if(!old)throw Error('synthetic-vector-old-held:'+JSON.stringify(refusals));need(opens===2&&renders===4);
  opens=renders=0;const borrow=()=>borrowRetainedAdaptiveVectorBaseline({readback:retained,source,sourceSha,pageNumber:1,scale,current});
  const wrappedCurrent=()=>current()===true;const foreignLease=borrowRetainedAdaptiveVectorBaseline({readback:retained,source:source.slice(),sourceSha,pageNumber:1,scale,current});need(foreignLease);const foreign=await prepareNativeVectorRenderedSupport({...args,borrowOriginal:()=>foreignLease,onRefusal:r=>refusals.push(r)});need(foreign===null&&opens===0&&renders===0);
  const lease=borrow();need(lease);const busy=await prepareNativeVectorRenderedSupport({...args,borrowOriginal:borrow,onRefusal:r=>refusals.push(r)});need(busy===null&&opens===0&&renders===0);
  const next=await prepareNativeVectorRenderedSupport({...args,current:wrappedCurrent,borrowSourceCurrent:current,borrowOriginal:()=>lease,onRefusal:r=>refusals.push(r),onStage:s=>reuseStages.push(s)});counts.push({opens,renders});
  if(!next||opens!==1||renders!==3||reuseStages.length!==1||reuseStages[0]!=='original-baseline-reused')throw Error('synthetic-vector-borrow-held:'+JSON.stringify({accepted:!!next,counts,refusals}));
  opens=renders=0;const replay=await prepareNativeVectorRenderedSupport({...args,current:wrappedCurrent,borrowSourceCurrent:current,borrowOriginal:borrow,onRefusal:r=>refusals.push(r)});need(replay===null&&opens===0&&renders===0);
  const raw=new Uint8Array(retained.renders[0].pixels),target=raw.slice(),point=retained.renders[0].point,[x,y]=point(12,9),k=(Math.floor(y)*retained.renders[0].w+Math.floor(x))*4;
  need(nativeProtectedVectorTargetCurrent(old,{target,current})&&nativeProtectedVectorTargetCurrent(next,{target,current}));
  target[k]=target[k+1]=target[k+2]=255;need(!nativeProtectedVectorTargetCurrent(old,{target,current})&&!nativeProtectedVectorTargetCurrent(next,{target,current}));
  opens=renders=0;const forged=await prepareNativeVectorRenderedSupport({...args,borrowOriginal:()=>Object.freeze({}),onRefusal:r=>refusals.push(r)});
  need(forged===null&&opens===0&&renders===0);
  const stale=await readRetainedAdaptiveAuthoredSourcePageAtScale(open,source,1,createCanvas,null,scale,sourceProof,current);need(stale);try{opens=renders=0;const staleBorrow=()=>borrowRetainedAdaptiveVectorBaseline({readback:stale,source,sourceSha,pageNumber:1,scale,current});const first=source[0];source[0]^=1;const held=staleBorrow();source[0]=first;need(held);const denied=await prepareNativeVectorRenderedSupport({...args,expectedOriginal:stale,borrowOriginal:staleBorrow,onRefusal:r=>refusals.push(r)});need(denied===null&&opens===0&&renders===0);}finally{await releaseRetainedAdaptiveAuthoredReadback(stale);}
  return {schema:'synthetic-retained-vector-baseline-v1',oldOpen:counts[0].opens,oldRender:counts[0].renders,newOpen:counts[1].opens,newRender:counts[1].renders,protectedTargetHeld:true,forgedHeld:true,replayHeld:true,foreignHeld:true,busyHeld:true,staleHeld:true};
 }finally{await releaseRetainedAdaptiveAuthoredReadback(retained);}
};

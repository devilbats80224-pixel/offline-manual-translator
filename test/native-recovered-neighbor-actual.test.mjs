import {mergeReviewedDamagedPreviewPixels} from '../src/native-reviewed-damaged-host.mjs';
import {captureNativeVectorOpticalSelection,prepareNativeVectorRenderedSupport,nativeProtectedVectorTargetCurrent,captureNativeVectorPriorOwner,captureNativeVectorHostDelta,observeNativeVectorHostMismatch} from '../src/native-vector-optical-protection.mjs';
import {deriveAdaptiveRecordedSourceScopes,deriveRecoveredRecordedSourceScopes,clipAdaptivePreviewFrame} from '../src/pdf-paragraph-reflow.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {captureNativeProtectedNeighborPlan,prepareNativeProtectedNeighborSupport,readNativeProtectedNeighborInkScopes,readNativeProtectedNeighborEnvelopeScopes,nativeProtectedNeighborTargetCurrent,nativeProtectedNeighborHostDeltaCurrent} from '../src/native-protected-neighbor-optical.mjs';
import {proveRecoveredOverlappingSourceRows} from '../src/native-recovered-overlap-optical.mjs';
import {atomicSourceProtectedGeometry} from '../src/pdf-native-atomic-removal-proof.mjs';
import {reviewedSingletonSelectedRawSHAs} from '../src/pdf-native-scoped-omission.mjs';
import {borrowRetainedAdaptiveAuthoredOriginalBaseline,readRetainedAdaptiveAuthoredSourcePageAtScale,readReviewedVisiblePreviewPageAtScale,prepareAdaptiveAuthoredSourceFilterSession,releaseRetainedAdaptiveAuthoredReadback} from '../src/pdf-native-display-replacement.mjs';
const H=b=>createHash('sha256').update(b).digest('hex');
test('actual embedded native glyph source rows with overlapping metric envelopes preserve independently filtered retained heading',async()=>{
 const {PDFDocument,PDFName}=await import('pdf-lib'),{getDocument,OPS,VerbosityLevel}=await import('pdfjs-dist/legacy/build/pdf.mjs'),{createCanvas}=await import('@napi-rs/canvas');
 const {readFile}=await import('node:fs/promises'),{fileURLToPath}=await import('node:url'),N=PDFName.of;
 const fontBytes=await readFile(new URL('../node_modules/pdfjs-dist/standard_fonts/LiberationSans-Regular.ttf',import.meta.url));
 const u=o=>fontBytes.readUInt16BE(o),i=o=>fontBytes.readInt16BE(o),U=o=>fontBytes.readUInt32BE(o);
 const tables=Object.fromEntries(Array.from({length:u(4)},(_,k)=>[fontBytes.toString('ascii',12+k*16,16+k*16),U(20+k*16)]));
 const head=tables.head,hhea=tables.hhea,hmtx=tables.hmtx,cmap=tables.cmap,units=u(head+18),metrics=u(hhea+34),fontScale=n=>Math.round(1000*n/units);
 const record=Array.from({length:u(cmap+2)},(_,k)=>cmap+4+k*8).find(k=>u(k)===3&&u(k+2)===1&&u(cmap+U(k+4))===4);
 assert.ok(record&&units&&metrics);const map=cmap+U(record+4),segments=u(map+6)/2,end=map+14,start=end+segments*2+2,delta=start+segments*2,range=delta+segments*2;
 const glyph=code=>{let k=0;while(k<segments&&code>u(end+k*2))k++;assert.ok(k<segments&&code>=u(start+k*2));const x=u(range+k*2),g=x?u(range+k*2+x+2*(code-u(start+k*2))):code;return g?(g+i(delta+k*2))&65535:0;};
 const widths=Array.from({length:95},(_,k)=>fontScale(u(hmtx+4*Math.min(glyph(k+32),metrics-1))));
 const d=await PDFDocument.create({updateMetadata:false}),p=d.addPage([240,120]),ctx=d.context;
 const descriptor=ctx.register(ctx.obj({Type:'FontDescriptor',FontName:'LiberationSans',Flags:32,FontBBox:[36,38,40,42].map(k=>fontScale(i(head+k))),ItalicAngle:0,Ascent:fontScale(i(hhea+4)),Descent:fontScale(i(hhea+6)),CapHeight:fontScale(i(hhea+4)),StemV:80,FontFile2:ctx.register(ctx.flateStream(fontBytes,{Length1:fontBytes.length}))}));
 const font=ctx.register(ctx.obj({Type:'Font',Subtype:'TrueType',BaseFont:'LiberationSans',FirstChar:32,LastChar:126,Widths:widths,Encoding:'WinAnsiEncoding',FontDescriptor:descriptor}));
 p.node.set(N('Resources'),ctx.obj({Font:{F1:font}}));

 const fills=Array.from({length:4},(_,i)=>'q 0.2 0.3 0.4 rg '+(25+i*8)+' 65.5 '+(2+i/4)+' 0.75 re f Q').join('\n');
 const content=i=>['BT /F1 12 Tf 20 80 Td (Retained) Tj ( ) Tj (heading) Tj ET','BT /F1 12 Tf 20 68 Td '+Array.from({length:31},(_,j)=>j%2?'(l) Tj':'(i) Tj').join(' ')+' ET','BT /F1 12 Tf 20 56 Td (Second source row) Tj ET'][i];
 p.node.set(N('Contents'),ctx.register(ctx.flateStream([fills,...[0,1,2].map(content)].join('\n'))));
 const source=new Uint8Array(await d.save({useObjectStreams:false})),cleanDoc=await PDFDocument.load(source),cleanPage=cleanDoc.getPage(0);
 cleanPage.node.set(N('Contents'),cleanDoc.context.register(cleanDoc.context.flateStream([fills,content(0)].join('\n'))));
 const clean=new Uint8Array(await cleanDoc.save({useObjectStreams:false})),sourceSha=H(source),cleanSha=H(clean),current=()=>true;
 const open=(bytes,extra={})=>getDocument({data:new Uint8Array(bytes),disableFontFace:false,fontExtraProperties:true,useSystemFonts:false,standardFontDataUrl:fileURLToPath(new URL('../node_modules/pdfjs-dist/standard_fonts/',import.meta.url)),verbosity:VerbosityLevel.ERRORS,...extra});
 const task=open(source);let before,filter;
 try{
  const pg=await (await task.promise).getPage(1),raw=await pg.getTextContent(),list=await pg.getOperatorList(),view=pg.view,records=atomicSourceProtectedGeometry(raw,new Set(),list,view,OPS,{fillGeometry:true,records:true});
  const native=records.filter(r=>r.kind==='native'),shows=list.fnArray.flatMap((n,i)=>n===OPS.showText?[i]:[]);
  assert.equal(native.length,3);assert.equal(shows.length,35);
  const selectedRaw=native.slice(1).map(r=>r.index),sourceScopes=Object.freeze(native.slice(1).map(r=>Object.freeze(r.scope.slice()))),sourceShowGroups=[shows.slice(3,34),[shows[34]]],sourceShowHashes=reviewedSingletonSelectedRawSHAs(list,OPS,sourceShowGroups);
  const vectors=records.filter(r=>r.kind==='vector');assert.equal(vectors.length,4);assert.ok(vectors.every(r=>sourceScopes.some(q=>Math.max(q[0],r.scope[0])<Math.min(q[2],r.scope[2])&&Math.max(q[1],r.scope[1])<Math.min(q[3],r.scope[3]))));
  const coarse=native[0].scope;assert.ok(coarse[1]<sourceScopes[0][3]&&sourceScopes[0][1]<sourceScopes[1][3]);
  const plan=captureNativeProtectedNeighborPlan({page:pg,raw,list,view,OPS,sourceScopes,selectedRaw,selectedShows:shows.slice(3),sourceSha,pageNumber:1,current});assert.ok(plan,'exact actual retained native source role');
  assert.deepEqual(readNativeProtectedNeighborEnvelopeScopes(plan),[coarse]);
  const vectorPlan=captureNativeVectorOpticalSelection({list,OPS,view,indices:vectors.map(r=>r.index),current});assert.ok(vectorPlan,'all four genuinely painted vectors independently selected');
  const proof={ownerRole:'native-run-in-celsius-complete-source',sourceSha,sourceShowGroups,sourceShowHashes,sourceOperatorCount:list.fnArray.length,sourceShowOpCode:OPS.showText,sourceDisplayDependencyOpCode:OPS.dependency,sourceRasterOps:OPS,sourceUnderlineGroups:[[],[]],protectedScopes:[coarse]};
  before=await readRetainedAdaptiveAuthoredSourcePageAtScale(open,source,1,createCanvas,null,1,proof,current);assert.ok(before,'actual completed original display binding');
  const after=await readReviewedVisiblePreviewPageAtScale(open,clean,1,createCanvas,null,1);assert.ok(after);
  const exactBorrow={source,sourceSha,pageNumber:1,scale:1,current};assert.ok(borrowRetainedAdaptiveAuthoredOriginalBaseline(before,exactBorrow)?.current());assert.equal(borrowRetainedAdaptiveAuthoredOriginalBaseline(before,{...exactBorrow,source:new Uint8Array(source)}),null);assert.equal(borrowRetainedAdaptiveAuthoredOriginalBaseline(before,{...exactBorrow,scale:1.5}),null);assert.equal(borrowRetainedAdaptiveAuthoredOriginalBaseline(before,{...exactBorrow,current:()=>true}),null);
  let held=null;const opens=[],stages=[],countedOpen=bytes=>{opens.push(H(bytes));return open(bytes);};const neighbor=await prepareNativeProtectedNeighborSupport({plan,source,cleanPdf:clean,sourceSha,cleanSha,pageNumber:1,expectedOriginal:before,expectedClean:after,open:countedOpen,createCanvas,scale:1,current,onRefusal:r=>{held=r;},onStage:r=>stages.push(r)});assert.ok(neighbor,'actual independently filtered heading remains visible: '+(held?held.mode+':'+held.reason:'no-stage'));assert.deepEqual(opens,[cleanSha],'same exact original parser and recorded baseline must not reopen');assert.deepEqual(stages,['original-baseline-reused']);
  opens.length=0;stages.length=0;let vectorHeld=null;const vector=await prepareNativeVectorRenderedSupport({plan:vectorPlan,source,cleanPdf:clean,sourceSha,cleanSha,pageNumber:1,expectedOriginal:before,expectedClean:after,open:countedOpen,createCanvas,scale:1,current,onRefusal:r=>{vectorHeld=r;},onStage:r=>stages.push(r)});assert.ok(vector,'four independently retained vector painters: '+(vectorHeld??'no-stage'));assert.deepEqual(opens,[cleanSha]);assert.deepEqual(stages,['original-baseline-reused']);
  assert.equal(nativeProtectedVectorTargetCurrent(vector,{target:new Uint8Array(after.renders[0].pixels),current}),true);
  const protectedScopes=readNativeProtectedNeighborInkScopes(neighbor);assert.ok(protectedScopes?.length===1);
  const recordedArgs={sourceScopes,sourcePaintSupport:before.renders[0].sourcePaintSupport,sourceShowGroups,protectedScopes:[],page:view};const exactRecorded=deriveRecoveredRecordedSourceScopes(recordedArgs);assert.ok(exactRecorded);assert.deepEqual(deriveAdaptiveRecordedSourceScopes(recordedArgs),exactRecorded);assert.equal(deriveAdaptiveRecordedSourceScopes({...recordedArgs,protectedScopes:[coarse]}),null);assert.equal(deriveRecoveredRecordedSourceScopes({...recordedArgs,sourceShowGroups:[sourceShowGroups[0].slice(1),sourceShowGroups[1]]}),null);
  const sourceEnvelope=Object.freeze(exactRecorded.map(q=>Object.freeze(q)));
  filter=await prepareAdaptiveAuthoredSourceFilterSession({open,source,pageNumber:1,createCanvas,scale:1,proof,expected:before,expectedClean:after.renders[0],sourceScopes:sourceEnvelope,current});assert.ok(filter);
  const rows=await proveRecoveredOverlappingSourceRows({original:before.renders[0],clean:after.renders[0],sourceScopes:sourceEnvelope,protectedScopes,read:i=>filter.read(i),current});
  assert.ok(rows,'actual selected row delta union independently equals numeric clean');
  assert.equal(rows.scopes.length,2);assert.equal(nativeProtectedNeighborTargetCurrent(neighbor,{target:after.renders[0].pixels,current}),true);
  const replacementDoc=await PDFDocument.load(clean),replacementPage=replacementDoc.getPage(0);
  replacementPage.node.set(N('Contents'),replacementDoc.context.register(replacementDoc.context.flateStream([fills,content(0),'BT /F1 12 Tf 20 68 Td (Replacement) Tj ET'].join('\n'))));
  const replacement=new Uint8Array(await replacementDoc.save({useObjectStreams:false})),target=await readReviewedVisiblePreviewPageAtScale(open,replacement,1,createCanvas,null,1);
  assert.ok(target);assert.ok(target.items.some(r=>r[0]==='Replacement'));assert.equal(target.items.some(r=>r[0]==='Second source row'),false);
  assert.equal(nativeProtectedVectorTargetCurrent(vector,{target:new Uint8Array(target.renders[0].pixels),current}),true);
  assert.equal(nativeProtectedNeighborTargetCurrent(neighbor,{target:target.renders[0].pixels,current}),true);
  // A genuine earlier independent owner translated the adjacent heading on
  // another rendered PDF. The second independently rendered replacement
  // must preserve that current actual prior heading rather than restoring
  // its old English ink, while preserving the source artwork exactly.
  const priorDoc=await PDFDocument.load(source),priorPage=priorDoc.getPage(0);
  priorPage.node.set(N('Contents'),priorDoc.context.register(priorDoc.context.flateStream([fills,content(0).replace('(Retained)','(Prepared)'),content(1),content(2)].join('\n'))));
  const prior=await readReviewedVisiblePreviewPageAtScale(open,new Uint8Array(await priorDoc.save({useObjectStreams:false})),1,createCanvas,null,1);
  assert.ok(prior);assert.ok(prior.items.some(r=>r[0].includes('Prepared')));
  const previous=new Uint8Array(prior.renders[0].pixels),original=new Uint8Array(before.renders[0].pixels),isolated=new Uint8Array(target.renders[0].pixels);
  assert.notDeepEqual(previous,original);
  const merged=mergeReviewedDamagedPreviewPixels(original,previous,isolated,240,120,[],undefined,{allowIdenticalPrior:true});
  assert.ok(merged,'actual prior and selected target deltas are physically compatible');assert.ok(merged.changed>0);
  opens.length=0;const legacyNeighbor=await prepareNativeProtectedNeighborSupport({plan,source,cleanPdf:clean,sourceSha,cleanSha,pageNumber:1,expectedOriginal:before,expectedClean:after,open:countedOpen,createCanvas,scale:1,current});
  assert.ok(legacyNeighbor);assert.deepEqual(opens,[sourceSha,cleanSha],'without live retained original authority the actual independent legacy source reopening remains mandatory');
  assert.equal(nativeProtectedNeighborTargetCurrent(legacyNeighbor,{target:merged.merged,current}),false,'actual prior pristine host gate RED on independently rendered changed neighboring heading');
  assert.equal(nativeProtectedNeighborHostDeltaCurrent(neighbor,{isolated,base:previous,merged:merged.merged,current}),true,'retain actual prior translated neighbor, not pristine old ink');
  assert.equal(nativeProtectedVectorTargetCurrent(vector,{target:merged.merged,current}),true);
  for(let i=0;i<previous.length;i+=4)if([0,1,2,3].some(k=>previous[i+k]!==original[i+k]))assert.deepEqual(merged.merged.subarray(i,i+4),previous.subarray(i,i+4));
  const targetRect=[20,65,100,79],clipped=clipAdaptivePreviewFrame({original:after.renders[0],derived:target.renders[0],scopes:[targetRect],protectedScopes});
  assert.ok(clipped);assert.equal(clipped.discarded,0);
  // Actual retained vector-background cell can be covered only by an exact
  // independently committed prior owner's glyph; the selected adaptive
  // candidate must preserve the pristine vector itself.
  const pristine=new Uint8Array(before.renders[0].pixels),selected=new Uint8Array(target.renders[0].pixels);
  const oc=pristine.findIndex((n,i)=>i%4===0&&n!==pristine[i+1]&&n!==255);assert.ok(oc>=0);
  const px=oc/4%240,py=Math.floor(oc/4/240),region=[px,py,px+1,py+1],ocanvas=createCanvas(240,120),hcanvas=createCanvas(240,120);
  const put=(c,p)=>{const x=c.getContext('2d');const i=x.createImageData(240,120);i.data.set(p);x.putImageData(i,0,0);};
  const previousOverlay=pristine.slice();previousOverlay.set([0,0,0,255],oc);
  const mergedOverlay=selected.slice();mergedOverlay.set([0,0,0,255],oc);
  put(ocanvas,pristine);put(hcanvas,previousOverlay);
  assert.equal(captureNativeVectorPriorOwner({before:ocanvas,after:hcanvas,region,sourcePixels:pristine.slice(oc,oc+4),resultPixels:previousOverlay.slice(oc,oc+4),current}),null,'arbitrary actual crop without verified composition and commit cannot mint');
  const legacyVector=await prepareNativeVectorRenderedSupport({plan:vectorPlan,source,cleanPdf:clean,sourceSha,cleanSha,pageNumber:1,expectedOriginal:before,expectedClean:after,open,createCanvas,scale:1,current});assert.ok(legacyVector);
  assert.equal(nativeProtectedVectorTargetCurrent(legacyVector,{target:mergedOverlay,current}),false,'actual prior legitimate glyph over vector support was held by pristine gate RED');
  const args={token:vector,isolated:selected,base:previousOverlay,merged:mergedOverlay,before:ocanvas,after:hcanvas,current};
  const observed=observeNativeVectorHostMismatch({...args,scopes:[{kind:'native',rect:region},{kind:'stamp',rect:region}]});
  assert.ok(observed&&observed.support>0);assert.deepEqual([observed.isolatedDelta,observed.baseDelta,observed.mergedDelta,observed.tokens,observed.matched,observed.ambiguous,observed.unmatched,observed.native,observed.protectedPaint,observed.stamp,observed.unlocated],[0,1,0,0,0,0,1,1,0,1,0]);
  assert.equal(captureNativeVectorHostDelta(args),null,'unproved prior vector modification remains held');
  assert.equal(captureNativeVectorHostDelta({...args,priorOwners:[{}]}),null,'unbranded owner held');
  assert.equal(captureNativeVectorHostDelta({...args,priorOwners:[Object.freeze({})]}),null);
  const badVector=new Uint8Array(target.renders[0].pixels);let vectorCell=-1;
  for(let j=0;j<badVector.length;j+=4)if(badVector[j]!==badVector[j+1]||badVector[j+1]!==badVector[j+2]){vectorCell=j;break;}
  assert.ok(vectorCell>=0);badVector.set([255,255,255,255],vectorCell);
  assert.equal(nativeProtectedVectorTargetCurrent(vector,{target:badVector,current}),false);assert.equal(nativeProtectedVectorTargetCurrent(vector,{target:new Uint8Array(target.renders[0].pixels),current}),false);
  const bad=new Uint8ClampedArray(after.renders[0].pixels),q=protectedScopes[0],x=Math.floor(q[0]),y=Math.floor(120-q[3]);let k=-1;
  for(let yy=y;yy<Math.ceil(120-q[1]);yy++)for(let xx=x;xx<Math.ceil(q[2]);xx++)if(bad[(yy*240+xx)*4]!==255)k=(yy*240+xx)*4;
  assert.ok(k>=0);bad[k]=255;bad[k+1]=255;bad[k+2]=255;
  const tampered=merged.merged.slice();tampered[k]=tampered[k]===255?0:255;
  assert.equal(nativeProtectedNeighborHostDeltaCurrent(neighbor,{isolated,base:previous,merged:tampered,current}),false,'second owner must not overwrite actual earlier neighbor');
  assert.equal(nativeProtectedNeighborTargetCurrent(neighbor,{target:bad,current}),false);assert.equal(nativeProtectedNeighborTargetCurrent(neighbor,{target:after.renders[0].pixels,current}),false);
 }finally{await filter?.close();await releaseRetainedAdaptiveAuthoredReadback(before);await task.destroy();}
});

test('actual vector background accepts a genuine previously committed graphic glyph, not a caller crop',async()=>{
 const {PDFDocument,StandardFonts,rgb}=await import('pdf-lib'),{getDocument,OPS}=await import('pdfjs-dist/legacy/build/pdf.mjs'),{createCanvas,ImageData}=await import('@napi-rs/canvas');
 const {fileURLToPath}=await import('node:url'),{proveOwnedTightGraphicMask,composeOwnedTightGraphicTarget,readOwnedTightGraphicComposition}=await import('../src/ocr-flat-label-layout.mjs'),{beginProtectedOwnerCanvas}=await import('../src/pdf-native-scoped-layout.mjs');
 const current=()=>true,d=await PDFDocument.create({updateMetadata:false}),p=d.addPage([180,100]),font=await d.embedFont(StandardFonts.Helvetica);
 p.drawRectangle({x:10,y:30,width:160,height:60,color:rgb(.88,.88,.88)});p.drawText('ABC',{x:40,y:55,size:16,font,color:rgb(0,0,0)});
 const source=new Uint8Array(await d.save()),clean=source.slice(),open=(bytes,extra={})=>getDocument({data:new Uint8Array(bytes),disableFontFace:false,fontExtraProperties:true,useSystemFonts:false,standardFontDataUrl:fileURLToPath(new URL('../node_modules/pdfjs-dist/standard_fonts/',import.meta.url)),...extra});
 const task=open(source),doc=await task.promise,pg=await doc.getPage(1),list=await pg.getOperatorList();
 const oldImageData=globalThis.ImageData;globalThis.ImageData=ImageData;
 try{
  const vectors=atomicSourceProtectedGeometry({items:[]},new Set(),list,pg.view,OPS,{fillGeometry:true,records:true}).filter(x=>x.kind==='vector');assert.equal(vectors.length,1);
  const plan=captureNativeVectorOpticalSelection({list,OPS,view:pg.view,indices:vectors.map(x=>x.index),current});assert.ok(plan);
  const before=await readReviewedVisiblePreviewPageAtScale(open,source,1,createCanvas,null,1),after=await readReviewedVisiblePreviewPageAtScale(open,clean,1,createCanvas,null,1);
  assert.ok(before&&after);const support=await prepareNativeVectorRenderedSupport({plan,source,cleanPdf:clean,sourceSha:H(source),cleanSha:H(clean),pageNumber:1,expectedOriginal:before,expectedClean:after,open,createCanvas,scale:1,current});assert.ok(support);
  // All pixels are real PDF.js/Canvas. The optional metadata adapter supplies
  // actual requested/default alpha + sRGB attributes on Node Canvas only.
  const canvas=(w,h)=>{const c=createCanvas(w,h),g=c.getContext('2d',{alpha:true,colorSpace:'srgb'});if(!g.getContextAttributes)g.getContextAttributes=()=>({alpha:true,colorSpace:'srgb',willReadFrequently:true});return c;};
  const oc=canvas(180,100),hc=canvas(180,100),put=(c,p0)=>{const g=c.getContext('2d'),im=g.createImageData(180,100);im.data.set(p0);g.putImageData(im,0,0);};
  const original=new Uint8Array(before.renders[0].pixels);put(oc,original);put(hc,original);
  const region=[30,25,100,65],halo=[29,24,101,66],w=72,h=42,pixels=oc.getContext('2d').getImageData(halo[0],halo[1],w,h).data,bg=Array.from(pixels.slice(0,3));
  let l=w,t=h,r=0,b=0;for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const i=(y*w+x)*4;if(bg.some((v,k)=>pixels[i+k]!==v)){l=Math.min(l,x);t=Math.min(t,y);r=Math.max(r,x+1);b=Math.max(b,y+1);}}
  const box=[l,t,r,b];assert.ok(l<r&&t<b);const mask=proveOwnedTightGraphicMask({pixels,width:w,height:h,frame:[1,1,w-1,h-1],source:box,words:[box]});assert.ok(mask);
  const composed=composeOwnedTightGraphicTarget({host:mask,translation:'XYZ',createCanvas:canvas,current});assert.ok(composed);
  const g=hc.getContext('2d'),footprints=[[0,0,180,25],[0,65,180,100],[0,25,30,65],[100,25,180,65]],tx=beginProtectedOwnerCanvas({target:g,createCanvas:canvas,footprints,current,verify:current});assert.ok(tx);
  tx.context.putImageData(new ImageData(composed.pixels,70,40),30,25);
  assert.equal(tx.finish({captureRegion:region,onCommit:()=>true}),'committed');
  let ownerLive=true;const owner=captureNativeVectorPriorOwner({before:oc,after:hc,region,composition:composed,transaction:tx,current:()=>ownerLive});assert.ok(owner);
  assert.equal(captureNativeVectorPriorOwner({before:oc,after:hc,region,composition:{...composed},transaction:tx,current}),null,'forged graphic composition held');
  assert.equal(captureNativeVectorPriorOwner({before:oc,after:hc,region,composition:composed,transaction:{...tx},current}),null,'forged commit held');
  const prior=new Uint8Array(g.getImageData(0,0,180,100).data),isolated=original.slice(),merged=prior.slice();
  assert.notDeepEqual(prior,original);isolated.set([0,0,0,255],(95*180+170)*4);merged.set([0,0,0,255],(95*180+170)*4);
  const args={token:support,isolated,base:prior,merged,before:oc,after:hc,current};
  assert.equal(captureNativeVectorHostDelta(args),null,'valid prior overlay without its exact proof held');
  const observed=observeNativeVectorHostMismatch({...args,priorOwners:[owner],scopes:[{kind:'protected-paint',rect:region}]});
  assert.ok(observed&&observed.baseDelta>0);assert.equal(observed.matched,observed.baseDelta);assert.equal(observed.unmatched,0);
  const proof=captureNativeVectorHostDelta({...args,priorOwners:[owner]});assert.ok(proof);assert.ok(proof.priorChanged>0);
  put(hc,merged);assert.equal(proof.current(merged,current),true);
  const tampered=merged.slice();for(let i=0;i<tampered.length;i+=4)if(prior[i]!==original[i]||prior[i+1]!==original[i+1]||prior[i+2]!==original[i+2]){tampered[i]^=1;break;}
  assert.equal(proof.current(tampered,current),false);assert.equal(proof.current(merged,current),false);
  ownerLive=false;const stale=observeNativeVectorHostMismatch({...args,priorOwners:[owner],scopes:[{kind:'protected-paint',rect:region}]});assert.ok(stale&&stale.baseDelta>0);assert.equal(stale.tokens,0);assert.equal(stale.matched,0);assert.equal(stale.unmatched,stale.baseDelta);
  const second=composeOwnedTightGraphicTarget({host:mask,translation:'XYZ',createCanvas:canvas,current});assert.ok(second&&readOwnedTightGraphicComposition(second));
  let getterCalls=0;const originalPixels=second.pixels;
  Object.defineProperty(second,'pixels',{configurable:true,get(){getterCalls++;mask.original[0]^=1;return originalPixels;}});
  assert.equal(readOwnedTightGraphicComposition(second),null);assert.equal(getterCalls,0);
  Object.defineProperty(second,'pixels',{configurable:true,writable:true,enumerable:true,value:originalPixels});
  assert.equal(readOwnedTightGraphicComposition(second),null,'observed accessor replacement is permanently held');
  const third=composeOwnedTightGraphicTarget({host:mask,translation:'XYZ',createCanvas:canvas,current});assert.ok(third&&readOwnedTightGraphicComposition(third));
  const originalBackground=mask.background;
  Object.defineProperty(mask,'background',{configurable:true,get(){getterCalls++;mask.original[0]^=1;return originalBackground;}});
  assert.equal(readOwnedTightGraphicComposition(third),null);assert.equal(getterCalls,0);
  Object.defineProperty(mask,'background',{configurable:true,writable:true,enumerable:true,value:originalBackground});
  assert.equal(readOwnedTightGraphicComposition(third),null,'observed mask accessor replacement remains held');
 }finally{globalThis.ImageData=oldImageData;await task.destroy();}
});

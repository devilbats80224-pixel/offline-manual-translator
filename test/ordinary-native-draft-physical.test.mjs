import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {PDFDocument,PDFName} from 'pdf-lib';
import {getDocument,OPS} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {createCanvas,ImageData} from '@napi-rs/canvas';
import {extractNativePdfPageText} from '../src/native-page-text.mjs';
import {bindNativeItemOwnershipDocument} from '../src/native-item-ownership.mjs';
import {captureOrdinaryDraftNativeOwner} from '../src/ordinary-native-draft-owner.mjs';
import {prepareOrdinaryDraftNativeParagraphAdaptiveSource,readAdaptiveParagraphSource,readOrdinaryAdaptivePrimarySource,ordinaryDraftAdaptiveSourceMatches} from '../src/native-ordinary-primary-adaptive-source.mjs';
import {prepareAdaptiveParagraphPreviewCandidate,mergeAdaptiveParagraphHostPreview,readAdaptiveParagraphPreviewReceipt,prepareAdaptiveParagraphSaveCandidate} from '../src/pdf-adaptive-paragraph-carrier.mjs';
import {proveRecoveredOverlappingSourceRows,recoveredOpticalSourceRowsCurrent} from '../src/native-recovered-overlap-optical.mjs';
const H=b=>createHash('sha256').update(b).digest('hex');
const open=(bytes,extra={})=>getDocument({data:new Uint8Array(bytes),disableFontFace:false,fontExtraProperties:true,useSystemFonts:false,standardFontDataUrl:fileURLToPath(new URL('../node_modules/pdfjs-dist/standard_fonts/',import.meta.url)),...extra});
const current=()=>true;
async function originalFixture(longTranscript,fragmented=false,vectorBorder=false,colored=false,singleton=false){
 const fontBytes=await readFile(new URL('../node_modules/pdfjs-dist/standard_fonts/LiberationSans-Regular.ttf',import.meta.url)),N=PDFName.of;
 const u=o=>fontBytes.readUInt16BE(o),i=o=>fontBytes.readInt16BE(o),U=o=>fontBytes.readUInt32BE(o);
 const tables=Object.fromEntries(Array.from({length:u(4)},(_,k)=>[fontBytes.toString('ascii',12+k*16,16+k*16),U(20+k*16)]));
 const head=tables.head,hhea=tables.hhea,hmtx=tables.hmtx,cmap=tables.cmap,units=u(head+18),metrics=u(hhea+34),fontScale=n=>Math.round(1000*n/units);
 const record=Array.from({length:u(cmap+2)},(_,k)=>cmap+4+k*8).find(k=>u(k)===3&&u(k+2)===1&&u(cmap+U(k+4))===4);assert.ok(record&&units&&metrics);
 const map=cmap+U(record+4),segments=u(map+6)/2,end=map+14,start=end+segments*2+2,delta=start+segments*2,range=delta+segments*2;
 const glyph=code=>{let k=0;while(k<segments&&code>u(end+k*2))k++;assert.ok(k<segments&&code>=u(start+k*2));const x=u(range+k*2);if(!x)return (code+i(delta+k*2))&65535;const g=u(range+k*2+x+2*(code-u(start+k*2)));return g?(g+i(delta+k*2))&65535:0;};
 const widths=Array.from({length:95},(_,k)=>fontScale(u(hmtx+4*Math.min(glyph(k+32),metrics-1))));
 const pdf=await PDFDocument.create({updateMetadata:false}),page=pdf.addPage([300,180]),ctx=pdf.context;
 const descriptor=ctx.register(ctx.obj({Type:'FontDescriptor',FontName:'LiberationSans',Flags:32,FontBBox:[36,38,40,42].map(k=>fontScale(i(head+k))),ItalicAngle:0,Ascent:fontScale(i(hhea+4)),Descent:fontScale(i(hhea+6)),CapHeight:fontScale(i(hhea+4)),StemV:80,FontFile2:ctx.register(ctx.flateStream(fontBytes,{Length1:fontBytes.length}))}));
 const font=ctx.register(ctx.obj({Type:'Font',Subtype:'TrueType',BaseFont:'LiberationSans',FirstChar:32,LastChar:126,Widths:widths,Encoding:'WinAnsiEncoding',FontDescriptor:descriptor}));
 page.node.set(N('Resources'),ctx.obj({Font:{F1:font}}));
 const shows=s=>fragmented?[...s].map(ch=>`(${ch}) Tj`).join(' '):`(${s}) Tj`;
 const lines=singleton?[`BT /F1 10 Tf 20 142 Td ${shows('Verify that the cover is closed before operating the tool.')} ET`,'BT /F1 8 Tf 20 100 Td (Retained neighbor label) Tj ET']:[`${colored?'0.8 0.2 0.4 rg ':''}BT /F1 10 Tf 20 142 Td ${shows('Verify that the cover is')} ET`,`${colored==='mixed'?'0.2 0.4 0.8 rg ':''}BT /F1 10 Tf 20 128 Td ${shows('closed before operating the tool.')} ET`,`${colored?'0 0 0 rg ':''}BT /F1 8 Tf 20 100 Td (Retained neighbor label) Tj ET`];
 if(vectorBorder==='fold')lines.unshift('0.3 0.4 0.5 rg q 1 0 0 1 10 10 cm 1 1 12 5 re f Q');else if(vectorBorder==='fold-neutral')lines.unshift('q 1 0 0 1 10 10 cm 1 1 12 5 re f Q');else if(vectorBorder)lines.push('q 0.15 0.35 0.7 RG 1 w 12 110 245 48 re S Q');
 if(longTranscript)for(let n=0;n<7;n++)lines.push('BT /F1 5 Tf 20 '+(10+n*8)+' Td '+Array.from({length:30},()=>'(A) Tj').join(' ')+' ET');
 page.node.set(N('Contents'),ctx.register(ctx.flateStream(lines.join('\n'))));return new Uint8Array(await pdf.save({useObjectStreams:false}));
}
function canvas(w,h){const c=createCanvas(w,h),g=c.getContext('2d',{alpha:true,colorSpace:'srgb'});if(!g.getContextAttributes)g.getContextAttributes=()=>({alpha:true,colorSpace:'srgb',willReadFrequently:true});return c;}
async function actualOwner(longTranscript,fragmented=false,vectorBorder=false,colored=false,singleton=false){
 const source=await originalFixture(longTranscript,fragmented,vectorBorder,colored,singleton),task=open(source,{disableFontFace:true}),pdf=await task.promise,pg=await pdf.getPage(1),raw=await pg.getTextContent(),view=pg.getViewport({scale:1}),{section}=await extractNativePdfPageText({pg,raw,view,p:1,OPS});
 const unit=section.units.find(u=>u.orig==='Verify that the cover is closed before operating the tool.');assert.ok(unit&&unit.boxes.length===(singleton?1:2),'actual authored source line count');
 const ordinal=section.units.indexOf(unit),sections=[section],fileDigest=H(source),doc={sections,fileDigest,nativeSourceItemAt:bindNativeItemOwnershipDocument(sections,fileDigest)};
 const body={lines:section.units.map(q=>q.orig),result:section.units.map(q=>q.orig),unresolved:section.units.map(()=>false)},terms=new Map(),context=Object.freeze({nativeDocumentRef:doc,nativeSectionRef:section,nativePageUnits:section.units,nativePageView:view,nativePageRotation:view.rotation,sourcePage:1,sourceOrdinal:ordinal,nativePageLines:section.units.map(q=>q.text),maintenanceContext:true,documentDigest:fileDigest});
 const committedTarget='操作設備前，確認外蓋已關閉。';unit.tr=committedTarget;body.result[ordinal]=committedTarget;
 const singletonCapture=singleton?(await import('../src/ordinary-native-draft-owner.mjs')).captureOrdinarySingleLineDraftNativeOwner:null;
 const ordinaryDraftOwner=(singletonCapture??captureOrdinaryDraftNativeOwner)({doc,section,body,ordinal,terms,context,current});assert.ok(ordinaryDraftOwner,singleton?'actual singleton current ordinary owner must pass':'actual ordinary multiline owner');
 return {source,task,pg,view,doc,section,ordinal,body,terms,context,committedTarget,ordinaryDraftOwner,open,OPS,current};
}
test('actual ordinary embedded native source and complete target enter physical preview without approved pair or Save',async()=>{
 const f=await actualOwner(false),stages=[],oldImageData=globalThis.ImageData;globalThis.ImageData=ImageData;
 try{
  const token=await prepareOrdinaryDraftNativeParagraphAdaptiveSource({...f,onStage:s=>stages.push(s)});
  assert.ok(token,'actual source proof last closed stage: '+stages.at(-1));const proof=readAdaptiveParagraphSource(token);assert.ok(proof?.draftOnly&&proof.semanticApproved===false&&proof.paintAuthority===false);
  assert.equal(proof.target,f.committedTarget);assert.equal(proof.sourceScopes.length,2);assert.equal(ordinaryDraftAdaptiveSourceMatches(token,f.committedTarget,2),true);assert.equal(ordinaryDraftAdaptiveSourceMatches({...token},f.committedTarget,2),false);assert.equal(ordinaryDraftAdaptiveSourceMatches(token,f.committedTarget,1),false);assert.equal(ordinaryDraftAdaptiveSourceMatches(token,'替代內容',2),false);assert.equal(readOrdinaryAdaptivePrimarySource(token),null,'ordinary draft is not the reviewed primary source reader');
  assert.equal(await prepareOrdinaryDraftNativeParagraphAdaptiveSource({...f,ordinaryDraftOwner:{...f.ordinaryDraftOwner}}),null);
  // Same target and source count does not permit borrowing another
  // authentic exact token's independently bound optical row receipt.
  const secondToken=await prepareOrdinaryDraftNativeParagraphAdaptiveSource({...f});assert.ok(secondToken&&secondToken!==token);
  const point=(x,y)=>[x,8-y],frame=pixels=>({w:8,h:8,pixels,point,viewportTransform:[1,0,0,-1,0,8]}),a=new Uint8ClampedArray(8*8*4).fill(255),b=a.slice();
  a.set([180,180,180,255],(2*8+2)*4);a.set([200,200,200,255],(5*8+2)*4);
  const first=a.slice(),second=a.slice();first.set(b.subarray((2*8+2)*4,(2*8+3)*4),(2*8+2)*4);second.set(b.subarray((5*8+2)*4,(5*8+3)*4),(5*8+2)*4);
  const original=frame(a),clean=frame(b),scope=Object.freeze([[1,5,4,7],[1,2,4,4]].map(Object.freeze));
  const r=await proveRecoveredOverlappingSourceRows({original,clean,sourceScopes:scope,protectedScopes:Object.freeze([]),read:async i=>frame((i?second:first).slice()),current,ordinaryDraftSourceToken:token,ordinaryDraftTarget:f.committedTarget});
  assert.ok(r);const exact={original,clean,sourceScopes:r.scopes};assert.equal(recoveredOpticalSourceRowsCurrent(r,{...exact,ordinaryDraftSourceToken:secondToken}),false);assert.equal(recoveredOpticalSourceRowsCurrent(r,exact),false);assert.equal(recoveredOpticalSourceRowsCurrent(r,{...exact,ordinaryDraftSourceToken:token}),true);
  const candidate=await prepareAdaptiveParagraphPreviewCandidate({source:f.source,sourceToken:token,open,createCanvas:canvas,previewScale:1,onStage:s=>stages.push(s)});
  assert.ok(candidate,'actual visible draft carrier closed stages: '+stages.slice(-20).join(','));assert.equal(candidate.binding.draftOnly,true);assert.ok(candidate.binding.proof[0].source.every(r=>r.changed>0));
  const reader=open(f.source),d=await reader.promise,pg=await d.getPage(1),viewport=pg.getViewport({scale:1}),before=canvas(300,180),after=canvas(300,180);
  try{
   await pg.render({canvas:before,viewport,background:'white'}).promise;after.getContext('2d').putImageData(before.getContext('2d').getImageData(0,0,300,180),0,0);
   const host=await mergeAdaptiveParagraphHostPreview({candidate,source:f.source,before,after,viewport,protectedBoxes:[],open,createCanvas:canvas,current,postCommit:current,onStage:s=>stages.push(s)});
   assert.ok(host?.wholePageComposed&&host.changed>0,'actual mounted physical preview last stage '+stages.at(-1));
   const receipt=readAdaptiveParagraphPreviewReceipt(candidate,f.source,'normal');assert.ok(receipt?.wholePageComposed&&receipt.binding.draftOnly&&receipt.target===f.committedTarget);
   assert.equal(await prepareAdaptiveParagraphSaveCandidate({previewCandidate:candidate,source:f.source,open,createCanvas:canvas}),null);
  }finally{await reader.destroy();}
  f.body.result[f.ordinal]='替代內容';assert.equal(readAdaptiveParagraphSource(token),null);assert.equal(ordinaryDraftAdaptiveSourceMatches(token,f.committedTarget,2),false);
 }finally{globalThis.ImageData=oldImageData;await f.task.destroy();}
});
test('actual long ordinary original retains full raw transcript without reviewed-complete authority',async()=>{
 const f=await actualOwner(true),stages=[];
 try{
  const token=await prepareOrdinaryDraftNativeParagraphAdaptiveSource({...f,onStage:s=>stages.push(s)});
  assert.ok(token,'actual complete raw original last stage '+stages.at(-1));const proof=readAdaptiveParagraphSource(token);
  assert.ok(proof?.draftOnly&&proof.semanticApproved===false&&proof.sourceOperatorCount>192);assert.equal(proof.target,f.committedTarget);
 }finally{await f.task.destroy();}
});

test('actual embedded native original retains every fragmented show of a complete ordinary line beyond old 24 cap',async()=>{
 const f=await actualOwner(false,true),stages=[];
 try{
  const {captureBoundedNativeLogicalOmissionTranscript}=await import('../src/pdf-native-scoped-omission.mjs');
  const trace=captureBoundedNativeLogicalOmissionTranscript(f.pg,await f.pg.getOperatorList(),OPS);
  assert.ok(trace?.out.length>24,'actual pinned PDF.js kept fragmented shows');
  const token=await prepareOrdinaryDraftNativeParagraphAdaptiveSource({...f,onStage:s=>stages.push(s)});
  assert.ok(token,'actual complete source beyond 24 show positions: '+stages.at(-1));
  const proof=readAdaptiveParagraphSource(token);assert.equal(proof.target,f.committedTarget);assert.equal(proof.sourceScopes.length,2);assert.equal(proof.draftOnly,true);assert.equal(proof.paintAuthority,false);
 }finally{await f.task.destroy();}
});

test('actual overlapping vector envelope is measured for a current exact owner without erasing foreign ink or granting Save',async()=>{
 const f=await actualOwner(false,false,true),stages=[],oldImageData=globalThis.ImageData;globalThis.ImageData=ImageData;
 try{
  const {captureAdaptiveProtectedOverlapPlans,adaptivePreviewMeasuredSourceMatches}=await import('../src/native-ordinary-primary-adaptive-source.mjs');
  const {captureBoundedNativeLogicalOmissionTranscript}=await import('../src/pdf-native-scoped-omission.mjs');
  const {atomicSourceProtectedGeometry}=await import('../src/pdf-native-atomic-removal-proof.mjs');
  const {readOrdinaryDraftNativeOwner}=await import('../src/ordinary-native-draft-owner.mjs');
  const raw=await f.pg.getTextContent(),list=await f.pg.getOperatorList(),p=readOrdinaryDraftNativeOwner(f.ordinaryDraftOwner,{doc:f.doc,section:f.section,ordinal:f.ordinal,target:f.committedTarget,terms:f.terms,context:f.context});assert.ok(p);
  const sourceScopes=f.section.units[f.ordinal].boxes.map(b=>[b.x,b.y-b.h*.22,b.x+b.w,b.y+b.h*.88]),selectedRaw=p.membership.lines.flatMap(l=>l.indices);
  const transcript=captureBoundedNativeLogicalOmissionTranscript(f.pg,list,OPS);assert.ok(transcript);
  const selectedShows=transcript.out.filter(q=>q.text.includes('Verify that the cover is')||q.text.includes('closed before operating the tool.')).map(q=>q.i);assert.equal(selectedShows.length,2);
  const protectedNative=atomicSourceProtectedGeometry(raw,new Set(selectedRaw),list,f.view.viewBox,OPS,{fillGeometry:true,records:true});assert.ok(protectedNative);
  const protectedScopes=protectedNative.map(r=>r.scope),base={pdfPage:f.pg,raw,list,view:f.view.viewBox,OPS,sourceScopes,protectedNative,protectedScopes,ownPaths:new Set(),selectedRaw,selectedShows,sourceSha:H(f.source),pageNumber:1,current};
  const plan=captureAdaptiveProtectedOverlapPlans(base);assert.ok(plan?.crossed>0&&plan.recoveredVectorPlan&&plan.sourceOnly&&plan.paintAuthority===false,'real original coarse vector overlaps selected source geometry');
  assert.equal(captureAdaptiveProtectedOverlapPlans({...base,protectedScopes:[...protectedScopes,sourceScopes[0]]}),null,'unowned overlapping raster/scope cannot be ignored');
  const token=await prepareOrdinaryDraftNativeParagraphAdaptiveSource({...f,onStage:s=>stages.push(s)});assert.ok(token,'actual current source '+stages.at(-1));
  assert.equal(adaptivePreviewMeasuredSourceMatches(token,f.committedTarget,2),true);assert.equal(adaptivePreviewMeasuredSourceMatches({...token},f.committedTarget,2),false);assert.equal(adaptivePreviewMeasuredSourceMatches(token,'另一內容',2),false);
  const candidate=await prepareAdaptiveParagraphPreviewCandidate({source:f.source,sourceToken:token,open,createCanvas:canvas,previewScale:1,onStage:s=>stages.push(s)});assert.ok(candidate,'actual optical source/target + vacancy '+stages.slice(-10).join(','));
  const reader=open(f.source);try{const previewPage=await (await reader.promise).getPage(1),before=canvas(300,180),after=canvas(300,180),viewport=previewPage.getViewport({scale:1});await previewPage.render({canvas:before,viewport,background:'white'}).promise;after.getContext('2d').putImageData(before.getContext('2d').getImageData(0,0,300,180),0,0);
  const old=before.getContext('2d').getImageData(0,0,300,180).data,host=await mergeAdaptiveParagraphHostPreview({candidate,source:f.source,before,after,viewport,protectedBoxes:[],open,createCanvas:canvas,current,postCommit:current,onStage:s=>stages.push(s)});assert.ok(host?.wholePageComposed&&host.changed>0,'actual mounted candidate '+stages.at(-1));
  const now=after.getContext('2d').getImageData(0,0,300,180).data;let vectorInk=0;for(let k=0;k<old.length;k+=4)if(old[k+2]>old[k]&&old[k+2]>old[k+1]){vectorInk++;assert.deepEqual(now.subarray(k,k+4),old.subarray(k,k+4),'actual foreign blue vector unchanged');}assert.ok(vectorInk>0);
  assert.equal(await prepareAdaptiveParagraphSaveCandidate({previewCandidate:candidate,source:f.source,open,createCanvas:canvas}),null);
  }finally{await reader.destroy();}
 }finally{globalThis.ImageData=oldImageData;await f.task.destroy();}
});

test('generic measured preview token is privately bound and cannot be borrowed into strict source reader',async()=>{
 // Source-policy seam only: prove the exact current native token decision,
 // not a substitute for the actual embedded-font optical control above.
 const src=await readFile(new URL('../src/native-ordinary-primary-adaptive-source.mjs',import.meta.url),'utf8');
 const at=src.indexOf('export function ordinaryDraftAdaptiveSourceMatches('),end=src.indexOf('\n',src.indexOf('export function readOrdinaryAdaptivePrimarySource(',at));assert.ok(at>=0&&end>at);
 const f=new Function('proofs','readAdaptiveParagraphSource',src.slice(at,end).replaceAll('export function','function')+'return {adaptivePreviewMeasuredSourceMatches,ordinaryDraftAdaptiveSourceMatches,readOrdinaryAdaptivePrimarySource};');
 const records=new WeakMap(),exact=Object.freeze({}),arbitrary=Object.freeze({}),other=Object.freeze({});let live=true;const data={previewMeasuredOverlap:true,target:'正確譯文',sourceScopes:[[1,2,3,4],[1,5,3,6]]};
 records.set(exact,{data,recoveredVectorPlan:{sourceOnly:true},current:()=>live});records.set(other,{data,current:()=>true});const actual=f(records,()=>({strict:true}));
 assert.equal(actual.adaptivePreviewMeasuredSourceMatches(exact,'正確譯文',2),true);assert.equal(actual.ordinaryDraftAdaptiveSourceMatches(exact,'正確譯文',2),false);
 assert.equal(actual.adaptivePreviewMeasuredSourceMatches(arbitrary,'正確譯文',2),false);assert.equal(actual.adaptivePreviewMeasuredSourceMatches(other,'正確譯文',2),false);assert.equal(actual.adaptivePreviewMeasuredSourceMatches(exact,'錯誤譯文',2),false);assert.equal(actual.adaptivePreviewMeasuredSourceMatches(exact,'正確譯文',3),false);assert.equal(actual.readOrdinaryAdaptivePrimarySource(exact),null);live=false;assert.equal(actual.adaptivePreviewMeasuredSourceMatches(exact,'正確譯文',2),false);
});

test('actual ordinary mixed authored color refusal carries only closed owner hash and specific terminal style reason',async()=>{
 const f=await actualOwner(false,false,false,'mixed'),stages=[];
 try{
  const token=await prepareOrdinaryDraftNativeParagraphAdaptiveSource({...f,onStage:s=>stages.push(s)});
  assert.equal(token,null,'existing refusal must remain held');
  const expected='asp-p5o-'+(f.ordinal+1)+'-'+H(f.section.units[f.ordinal].orig);
  assert.ok(stages.includes('ordinary-primary-source-style-semantic-held'),'actual aggregate stage: '+stages.at(-1));
  assert.deepEqual(stages.filter(s=>/^asp-(?:p|r|u|s|m|l)\d[go]-/u.test(s)),[expected]);
 }finally{await f.task.destroy();}
});

test('actual one-line ordinary native owner with current complete target reaches same-scale physical preview without typed role or Save',async()=>{
 const f=await actualOwner(false,false,false,false,true),stages=[],oldImageData=globalThis.ImageData;globalThis.ImageData=ImageData;
 try{
  const {readOrdinaryDraftNativeOwner}=await import('../src/ordinary-native-draft-owner.mjs');
  const {nativeSingleLineRawSourceMatches}=await import('../src/native-item-ownership.mjs');
  const raw=await f.pg.getTextContent(),args={doc:f.doc,section:f.section,ordinal:f.ordinal,target:f.committedTarget,terms:f.terms,context:f.context};
  assert.equal(nativeSingleLineRawSourceMatches(f.doc,1,f.ordinal,raw.items),true);
  const owner=readOrdinaryDraftNativeOwner(f.ordinaryDraftOwner,args);assert.ok(owner?.previewOnly&&owner.semanticApproved===false&&owner.paintAuthority===false&&owner.saveVerified===false);
  assert.equal(owner.membership.lines.length,1);assert.deepEqual(owner.membership.lines[0].indices,owner.owner.indices);
  assert.equal(readOrdinaryDraftNativeOwner({...f.ordinaryDraftOwner},args),null);
  assert.equal(readOrdinaryDraftNativeOwner(f.ordinaryDraftOwner,{...args,target:'錯誤譯文'}),null);
  const token=await prepareOrdinaryDraftNativeParagraphAdaptiveSource({...f,onStage:s=>stages.push(s)});
  assert.ok(token,'actual exact singleton source current last stage '+stages.at(-1));
  const proof=readAdaptiveParagraphSource(token);assert.ok(proof?.draftOnly&&proof.semanticApproved===false&&proof.paintAuthority===false);
  assert.equal(proof.sourceScopes.length,1);assert.equal(proof.target,f.committedTarget);assert.equal(ordinaryDraftAdaptiveSourceMatches(token,f.committedTarget,1),true);assert.equal(ordinaryDraftAdaptiveSourceMatches(token,f.committedTarget,2),false);
  assert.equal(await prepareOrdinaryDraftNativeParagraphAdaptiveSource({...f,ordinaryDraftOwner:{...f.ordinaryDraftOwner}}),null);
  const candidate=await prepareAdaptiveParagraphPreviewCandidate({source:f.source,sourceToken:token,open,createCanvas:canvas,previewScale:1,onStage:s=>stages.push(s)});
  assert.ok(candidate,'actual singleton same-scale physical carrier last stages '+stages.slice(-20).join(','));
  assert.ok(candidate.binding.proof[0].source.every(r=>r.changed>0));assert.ok(candidate.binding.proof[0].target.every(r=>r.changed>=20&&r.dark>=8));
  const reader=open(f.source);try{
   const pg=await (await reader.promise).getPage(1),viewport=pg.getViewport({scale:1}),before=canvas(300,180),after=canvas(300,180);
   await pg.render({canvas:before,viewport,background:'white'}).promise;after.getContext('2d').putImageData(before.getContext('2d').getImageData(0,0,300,180),0,0);
   const host=await mergeAdaptiveParagraphHostPreview({candidate,source:f.source,before,after,viewport,protectedBoxes:[],open,createCanvas:canvas,current,postCommit:current,onStage:s=>stages.push(s)});
   assert.ok(host?.wholePageComposed&&host.changed>0,'actual singleton mounted full preview '+stages.at(-1));
   const original=before.getContext('2d').getImageData(0,0,300,180).data,placed=after.getContext('2d').getImageData(0,0,300,180).data;
   const project=q=>{const a=viewport.convertToViewportPoint(q[0],q[1]),b=viewport.convertToViewportPoint(q[2],q[3]);return [Math.floor(Math.min(a[0],b[0])),Math.floor(Math.min(a[1],b[1])),Math.ceil(Math.max(a[0],b[0])),Math.ceil(Math.max(a[1],b[1]))];};
   const scopes=[...candidate.binding.sourceScopes,...candidate.binding.targetScopes].map(project),protect=proof.protectedScopes.map(project),inside=(q,x,y)=>x>=q[0]&&x<q[2]&&y>=q[1]&&y<q[3];
   let removed=0,added=0,protectedInk=0,exterior=0;
   for(let k=0;k<original.length;k+=4){const x=k/4%300,y=Math.floor(k/4/300),different=!original.subarray(k,k+4).every((v,i)=>placed[k+i]===v);
    if(protect.some(q=>inside(q,x,y))){if(original[k]<150&&original[k+1]<150&&original[k+2]<150)protectedInk++;assert.equal(different,false,'actual protected neighbor unchanged');}
    if(!scopes.some(q=>inside(q,x,y))){exterior++;assert.equal(different,false,'entire actual exterior unchanged');}
    if(different&&original[k]<placed[k])removed++;if(different&&original[k]>placed[k])added++;
   }
   assert.ok(removed>0&&added>0&&protectedInk>0&&exterior>0,'actual original ink removed, target ink added, neighbor and entire exterior retained');
   const receipt=readAdaptiveParagraphPreviewReceipt(candidate,f.source,'normal');assert.ok(receipt?.wholePageComposed&&receipt.target===f.committedTarget&&receipt.saveVerified===false);
   assert.equal(await prepareAdaptiveParagraphSaveCandidate({previewCandidate:candidate,source:f.source,open,createCanvas:canvas}),null);
  }finally{await reader.destroy();}
  f.body.result[f.ordinal]='替代內容';assert.equal(readAdaptiveParagraphSource(token),null);f.body.result[f.ordinal]=f.committedTarget;assert.equal(readAdaptiveParagraphSource(token),null,'sticky invalid after ABA');assert.equal(readOrdinaryDraftNativeOwner(f.ordinaryDraftOwner,args),null);
 }finally{globalThis.ImageData=oldImageData;await f.task.destroy();}
});

// Actual authored uniform source only. Never construct a target or Save candidate.
test('actual uniform authored color owner source-only preserves exact ink and refuses forged or stale token',async()=>{
 const f=await actualOwner(false,false,false,true),stages=[];
 try{
  const {readRecoveredAuthoredInkPolicy,recoveredAuthoredTargetRunsCurrent,resolveUniformAdaptiveParagraphStyles}=await import('../src/pdf-adaptive-paragraph-style.mjs');
  const token=await prepareOrdinaryDraftNativeParagraphAdaptiveSource({...f,onStage:s=>stages.push(s)});
  assert.ok(token,'actual uniform authored source-only must pass, last stage '+stages.at(-1));
  const proof=readAdaptiveParagraphSource(token);assert.ok(proof?.draftOnly&&proof.semanticApproved===false&&proof.paintAuthority===false&&proof.sourceOnly===true&&proof.physicalAcceptance==='held');
  assert.deepEqual(proof.baseStyle,{ink:'#cc3366',bold:false,italic:false});assert.deepEqual(proof.styles,[]);
  const policy=readRecoveredAuthoredInkPolicy(proof.authoredInkPolicy,f.committedTarget);assert.ok(policy&&policy.styleProjection==='authored-uniform-owner');assert.deepEqual(policy.sourceInkRows,[['#cc3366'],['#cc3366']]);assert.deepEqual(policy.palette,['#cc3366']);
  assert.equal(readRecoveredAuthoredInkPolicy({...proof.authoredInkPolicy},f.committedTarget),null);assert.equal(readRecoveredAuthoredInkPolicy(proof.authoredInkPolicy,'替代內容'),null);
  assert.equal(resolveUniformAdaptiveParagraphStyles({source:f.section.units[f.ordinal].orig,target:f.committedTarget,authoredProof:{roles:[{text:f.section.units[f.ordinal].orig,ink:'#cc3366',bold:false,italic:false}]},current}),null);
  const fullRun={text:f.committedTarget,start:0,end:f.committedTarget.length,ink:'#cc3366',bold:false,italic:false};
  assert.equal(recoveredAuthoredTargetRunsCurrent(proof.authoredInkPolicy,f.committedTarget,[fullRun]),true);
  for(const changed of [{ink:'#000000'},{bold:true},{italic:true}])assert.equal(recoveredAuthoredTargetRunsCurrent(proof.authoredInkPolicy,f.committedTarget,[{...fullRun,...changed}]),false);
  f.body.result[f.ordinal]='替代內容';assert.equal(readRecoveredAuthoredInkPolicy(proof.authoredInkPolicy,f.committedTarget),null);assert.equal(readAdaptiveParagraphSource(token),null);
 }finally{await f.task.destroy();}
});

// Actual renderer-optimized path before a complete ordinary uniform owner.
// Source-only: the exact source and finished display have different op count,
// and selected SHOW positions must be rebound before reading recorder bounds.
test('actual ordinary uniform source recorded display rebind preserves real neighbor and rejects stale or altered show',async()=>{
 const f=await actualOwner(false,false,'fold',true),prior=globalThis.ImageData;globalThis.ImageData=ImageData;
 try{
  const {readRetainedAdaptiveAuthoredSourcePageAtScale,releaseRetainedAdaptiveAuthoredReadback,readReviewedVisiblePreviewPageAtScale}=await import('../src/pdf-native-display-replacement.mjs');
  const {deriveRecoveredRecordedSourceScopes}=await import('../src/pdf-paragraph-reflow.mjs');
  const t=await prepareOrdinaryDraftNativeParagraphAdaptiveSource({...f});assert.ok(t);const proof=readAdaptiveParagraphSource(t);assert.ok(proof?.sourceOnly&&proof.paintAuthority===false);
  let sourceCount,displayCount,recordLength;
  const observe=bytes=>{const task=open(bytes),p=task.promise;return {promise:p.then(d=>({numPages:d.numPages,getPage:async i=>{
   const page=await d.getPage(i),get=page.getOperatorList.bind(page),render=page.render.bind(page);
   page.getOperatorList=async (...args)=>{const list=await get(...args);sourceCount=list.fnArray.length;return list;};
   page.render=(...args)=>{const r=render(...args);r.promise.then(()=>{displayCount=r._internalRenderTask?.operatorList?.fnArray?.length;recordLength=page.recordedBBoxes?.length;});return r;};
   return page;}})),destroy:()=>task.destroy()};};
  const live=()=>proof.current()===true;
  const before=await readRetainedAdaptiveAuthoredSourcePageAtScale(observe,f.source,1,canvas,undefined,1,proof,live);
  assert.ok(sourceCount>displayCount&&displayCount===recordLength,'actual optimized renderer must have different source and display count: '+sourceCount+'/'+displayCount+'/'+recordLength);
  assert.ok(before,'actual ordinary uniform source renderer recorded binding must pass');
  try{
   const frame=before.renders[0],rows=deriveRecoveredRecordedSourceScopes({sourceScopes:proof.sourceScopes,sourcePaintSupport:frame.sourcePaintSupport,sourceShowGroups:proof.sourceShowGroups,protectedScopes:[],page:before.view});assert.ok(rows&&rows.length===2);
   for(const r of rows)for(const p of proof.protectedScopes)assert.ok(r[2]<=p[0]||r[0]>=p[2]||r[3]<=p[1]||r[1]>=p[3],'actual source support must not absorb protected neighbor');
   const clean=await readReviewedVisiblePreviewPageAtScale(open,proof.cleanPdf,1,canvas,undefined,1);assert.ok(clean);const after=clean.renders[0];
   let protectedInk=0,protectedChanged=0;for(let k=0;k<frame.pixels.length;k+=4){const x=k/4%frame.w,y=Math.floor(k/4/frame.w),inside=proof.protectedScopes.some(q=>{const p=[[q[0],q[1]],[q[0],q[3]],[q[2],q[1]],[q[2],q[3]]].map(v=>frame.point(...v)),xs=p.map(v=>v[0]),ys=p.map(v=>v[1]);return x>=Math.floor(Math.min(...xs))&&x<Math.ceil(Math.max(...xs))&&y>=Math.floor(Math.min(...ys))&&y<Math.ceil(Math.max(...ys));});if(inside){if(frame.pixels[k]<150&&frame.pixels[k+1]<150&&frame.pixels[k+2]<150)protectedInk++;if(!frame.pixels.subarray(k,k+4).every((v,i)=>after.pixels[k+i]===v))protectedChanged++;}}
   assert.ok(protectedInk>0);assert.equal(protectedChanged,0);
  }finally{await releaseRetainedAdaptiveAuthoredReadback(before);}
  const bad={...proof,sourceShowHashes:proof.sourceShowHashes.map(g=>g.map(()=> '0'.repeat(64)))};assert.equal(await readRetainedAdaptiveAuthoredSourcePageAtScale(open,f.source,1,canvas,undefined,1,bad,live),null);
  f.body.result[f.ordinal]='替代內容';assert.equal(await readRetainedAdaptiveAuthoredSourcePageAtScale(open,f.source,1,canvas,undefined,1,proof,live),null);
 }finally{globalThis.ImageData=prior;await f.task.destroy();}
});

test('actual ordinary neutral source private recorded display rebind preserves real neighbor and rejects stale or altered show',async()=>{
 const f=await actualOwner(false,false,'fold-neutral',false),prior=globalThis.ImageData;globalThis.ImageData=ImageData;
 try{
  const {readRetainedAdaptiveAuthoredSourcePageAtScale,releaseRetainedAdaptiveAuthoredReadback,readReviewedVisiblePreviewPageAtScale}=await import('../src/pdf-native-display-replacement.mjs');
  const {deriveRecoveredRecordedSourceScopes}=await import('../src/pdf-paragraph-reflow.mjs');
  const stages=[],t=await prepareOrdinaryDraftNativeParagraphAdaptiveSource({...f,onStage:s=>stages.push(s)});assert.ok(t,stages.join(','));const proof=readAdaptiveParagraphSource(t);assert.ok(proof?.sourceOnly&&proof.paintAuthority===false);
  const {ordinaryNeutralRecordedSourceCurrent}=await import('../src/native-ordinary-primary-adaptive-source.mjs');assert.equal(ordinaryNeutralRecordedSourceCurrent(proof),true);assert.equal(ordinaryNeutralRecordedSourceCurrent({...proof}),false);
  let sourceCount,displayCount,recordLength;
  const observe=bytes=>{const task=open(bytes),p=task.promise;return {promise:p.then(d=>({numPages:d.numPages,getPage:async i=>{
   const page=await d.getPage(i),get=page.getOperatorList.bind(page),render=page.render.bind(page);
   page.getOperatorList=async (...args)=>{const list=await get(...args);sourceCount=list.fnArray.length;return list;};
   page.render=(...args)=>{const r=render(...args);r.promise.then(()=>{displayCount=r._internalRenderTask?.operatorList?.fnArray?.length;recordLength=page.recordedBBoxes?.length;});return r;};
   return page;}})),destroy:()=>task.destroy()};};
  const live=()=>proof.current()===true;
  const before=await readRetainedAdaptiveAuthoredSourcePageAtScale(observe,f.source,1,canvas,undefined,1,proof,live);
  assert.ok(sourceCount>displayCount&&displayCount===recordLength,'actual optimized renderer must have different source and display count: '+sourceCount+'/'+displayCount+'/'+recordLength);
  assert.ok(before,'actual ordinary neutral source renderer recorded binding must pass');
  try{
   const frame=before.renders[0],rows=deriveRecoveredRecordedSourceScopes({sourceScopes:proof.sourceScopes,sourcePaintSupport:frame.sourcePaintSupport,sourceShowGroups:proof.sourceShowGroups,protectedScopes:[],page:before.view});assert.ok(rows&&rows.length===2);
   for(const r of rows)for(const p of proof.protectedScopes)assert.ok(r[2]<=p[0]||r[0]>=p[2]||r[3]<=p[1]||r[1]>=p[3],'actual source support must not absorb protected neighbor');
   const clean=await readReviewedVisiblePreviewPageAtScale(open,proof.cleanPdf,1,canvas,undefined,1);assert.ok(clean);const after=clean.renders[0];
   let protectedInk=0,protectedChanged=0;for(let k=0;k<frame.pixels.length;k+=4){const x=k/4%frame.w,y=Math.floor(k/4/frame.w),inside=proof.protectedScopes.some(q=>{const p=[[q[0],q[1]],[q[0],q[3]],[q[2],q[1]],[q[2],q[3]]].map(v=>frame.point(...v)),xs=p.map(v=>v[0]),ys=p.map(v=>v[1]);return x>=Math.floor(Math.min(...xs))&&x<Math.ceil(Math.max(...xs))&&y>=Math.floor(Math.min(...ys))&&y<Math.ceil(Math.max(...ys));});if(inside){if(frame.pixels[k]<150&&frame.pixels[k+1]<150&&frame.pixels[k+2]<150)protectedInk++;if(!frame.pixels.subarray(k,k+4).every((v,i)=>after.pixels[k+i]===v))protectedChanged++;}}
   assert.ok(protectedInk>0);assert.equal(protectedChanged,0);
  }finally{await releaseRetainedAdaptiveAuthoredReadback(before);}
  const bad={...proof,sourceShowHashes:proof.sourceShowHashes.map(g=>g.map(()=> '0'.repeat(64)))};assert.equal(await readRetainedAdaptiveAuthoredSourcePageAtScale(open,f.source,1,canvas,undefined,1,bad,live),null);
  f.body.result[f.ordinal]='替代內容';assert.equal(ordinaryNeutralRecordedSourceCurrent(proof),false);assert.equal(await readRetainedAdaptiveAuthoredSourcePageAtScale(open,f.source,1,canvas,undefined,1,proof,live),null);
 }finally{globalThis.ImageData=prior;await f.task.destroy();}
});

// The background proof must use the same genuine ordinary draft token
// that owns the independently proved source rows; never infer identity
// from the same source/target text or permit an omitted token.
test('ordinary uniform authored backdrop requires exact authentic source token across clip',async()=>{
 const f=await actualOwner(false,false,false,true);
 try{
  const {deriveAdaptiveParagraphBackdrop,clipAdaptivePreviewFrame}=await import('../src/pdf-paragraph-reflow.mjs');
  const token=await prepareOrdinaryDraftNativeParagraphAdaptiveSource({...f}),other=await prepareOrdinaryDraftNativeParagraphAdaptiveSource({...f});assert.ok(token&&other&&token!==other);
  const proof=readAdaptiveParagraphSource(token);assert.ok(proof?.authoredInkPolicy&&proof.sourceOnly&&proof.paintAuthority===false);
  const point=(x,y)=>[x,8-y],frame=pixels=>({w:8,h:8,pixels,point,viewportTransform:[1,0,0,-1,0,8]}),a=new Uint8ClampedArray(8*8*4).fill(255),b=a.slice();
  a.set([204,51,102,255],(2*8+2)*4);a.set([204,51,102,255],(5*8+2)*4);
  const one=a.slice(),two=a.slice();one.set(b.subarray((2*8+2)*4,(2*8+3)*4),(2*8+2)*4);two.set(b.subarray((5*8+2)*4,(5*8+3)*4),(5*8+2)*4);
  const original=frame(a),clean=frame(b),scopes=Object.freeze([[1,5,4,7],[1,2,4,4]].map(Object.freeze));
  const receipt=await proveRecoveredOverlappingSourceRows({original,clean,sourceScopes:scopes,protectedScopes:Object.freeze([]),read:async i=>frame((i?two:one).slice()),current,ordinaryDraftSourceToken:token,ordinaryDraftTarget:f.committedTarget});assert.ok(receipt);
  const clipped=clipAdaptivePreviewFrame({original,derived:clean,scopes:receipt.scopes});assert.ok(clipped&&clipped.discarded===0);
  const args={before:original,clean:clipped.frame,sourceScopes:receipt.scopes,recoveredSourceRows:receipt};
  assert.equal(deriveAdaptiveParagraphBackdrop(args),null,'omitted authentic ordinary token must refuse');
  assert.equal(deriveAdaptiveParagraphBackdrop({...args,ordinaryDraftSourceToken:other}),null,'a second genuine token is not the owner');
  assert.equal(deriveAdaptiveParagraphBackdrop({...args,ordinaryDraftSourceToken:{...token}}),null,'forged token must refuse');
  assert.deepEqual(deriveAdaptiveParagraphBackdrop({...args,ordinaryDraftSourceToken:token}),[255,255,255,255],'exact ordinary authored backdrop token must pass');
  f.body.result[f.ordinal]='替代內容';assert.equal(deriveAdaptiveParagraphBackdrop({...args,ordinaryDraftSourceToken:token}),null,'stale owner must refuse');
  f.body.result[f.ordinal]=f.committedTarget;assert.equal(deriveAdaptiveParagraphBackdrop({...args,ordinaryDraftSourceToken:token}),null,'stale ABA must remain refused');
 }finally{await f.task.destroy();}
});

// Actual ordinary source owner and private authored policy, synthetic exact
// pixels. Source and target use original >=20 changed / >=8 high-alpha
// threshold; a thin authored row cannot inherit the relaxed group rule.
test('ordinary uniform physical proof binds same private policy and source token with strict two sided ink thresholds',async()=>{
 const f=await actualOwner(false,false,false,true);
 try{
  const {proveAdaptiveParagraphFramesStreaming}=await import('../src/pdf-paragraph-reflow.mjs'),t=await prepareOrdinaryDraftNativeParagraphAdaptiveSource(f),other=await prepareOrdinaryDraftNativeParagraphAdaptiveSource(f);assert.ok(t&&other&&t!==other);
  const p=readAdaptiveParagraphSource(t),otherP=readAdaptiveParagraphSource(other);assert.ok(p?.authoredInkPolicy&&otherP?.authoredInkPolicy&&p.authoredInkPolicy!==otherP.authoredInkPolicy);
  const frame=pixels=>({w:20,h:20,pixels,point,viewportTransform:[1,0,0,-1,0,20]}),point=(x,y)=>[x,20-y],scopes=Object.freeze([[2,12,10,19],[2,3,10,10]].map(Object.freeze)),protect=Object.freeze([[14,3,18,18]].map(Object.freeze)),target=f.committedTarget,ink='#cc3366';
  const set=(a,x,y,color)=>a.set([...color,255],(y*20+x)*4),strong=[204,51,102],thin=[235,173,194],make=async ({weakSource=false,weakTarget=false,foreign=false}={})=>{
   const c=new Uint8ClampedArray(20*20*4).fill(255);set(c,15,6,[0,0,0]);
   const a=c.slice(),one=c.slice(),two=c.slice(),v=c.slice();for(let y=2;y<7;y++)for(let x=3;x<8;x++){set(a,x,y,weakSource?thin:strong);set(two,x,y,weakSource?thin:strong);set(v,x,y,weakTarget?thin:strong);}for(let y=11;y<16;y++)for(let x=3;x<8;x++){set(a,x,y,strong);set(one,x,y,strong);}
   if(foreign)set(v,15,6,[255,255,255]);
   const original=frame(a),clean=frame(c),visible=frame(v),receipt=await proveRecoveredOverlappingSourceRows({original,clean,sourceScopes:scopes,protectedScopes:protect,read:async i=>frame((i?two:one).slice()),current,ordinaryDraftSourceToken:t,ordinaryDraftTarget:target});assert.ok(receipt);
   const run={text:target,start:0,end:target.length,ink,bold:false,italic:false},plan={complete:true,paintAuthority:false,sourceScopes:receipt.scopes,targetScopes:[receipt.scopes[0]],lines:[{text:target,runs:[run]}]},readIsolatedVisible=async()=>frame(v.slice());
   return {plan,original,clean,visible,protectedScopes:protect,readIsolatedClean:async i=>receipt.read(i),readIsolatedVisible,previewOnly:true,current,authoredInkPolicy:p.authoredInkPolicy,recoveredSourceRows:receipt,ordinaryDraftSourceToken:t};
  };
  const args=await make(),actual=await proveAdaptiveParagraphFramesStreaming(args);assert.ok(actual,'exact same authored uniform ordinary physical proof must pass');assert.equal(actual.saveVerified,false);assert.deepEqual(actual.source,[{changed:25,dark:25},{changed:25,dark:25}]);assert.deepEqual(actual.target,[{changed:25,dark:25}]);
  for(const change of [{ordinaryDraftSourceToken:other},{ordinaryDraftSourceToken:{...t}},{ordinaryDraftSourceToken:null},{authoredInkPolicy:otherP.authoredInkPolicy},{authoredInkPolicy:{...p.authoredInkPolicy}},{previewOnly:false,readFinal:async()=>args.visible}])assert.equal(await proveAdaptiveParagraphFramesStreaming({...args,...change}),null);
  for(const change of [{weakSource:true},{weakTarget:true},{foreign:true}])assert.equal(await proveAdaptiveParagraphFramesStreaming(await make(change)),null);
  f.body.result[f.ordinal]='替代內容';assert.equal(await proveAdaptiveParagraphFramesStreaming(args),null);f.body.result[f.ordinal]=target;assert.equal(await proveAdaptiveParagraphFramesStreaming(args),null,'stale ABA held');
 }finally{await f.task.destroy();}
});

// Real product uniform rasterization uses the actual private authored role;
// the alpha comes from the independent actual canvas and remains unchanged
// in the embedded PDF image mask. Neutral encoding keeps the old route.
test('actual uniform authored rendered PNG preserves exact palette and canvas alpha without changing neutral encoding',async()=>{
 const f=await actualOwner(false,false,false,true),prior=globalThis.ImageData;globalThis.ImageData=ImageData;
 try{
  const {rasterizeAdaptiveStyledRows}=await import('../src/pdf-adaptive-paragraph-carrier.mjs'),{PDFRawStream,decodePDFRawStream}=await import('pdf-lib');
  const token=await prepareOrdinaryDraftNativeParagraphAdaptiveSource(f),proof=readAdaptiveParagraphSource(token);assert.ok(proof?.authoredInkPolicy&&proof.current());
  const target=f.committedTarget,fontFamily='"PingFang TC","Microsoft JhengHei","Noto Sans CJK TC",sans-serif',size=12,scope=Object.freeze([20,50,280,90]),x=25,y=65,w=1040,h=160,measure=canvas(8,8).getContext('2d');measure.font=(size*4)+'px '+fontFamily;
  const width=Math.max(measure.measureText(target).width/4,Array.from(target).reduce((n,ch)=>n+Math.round(measure.measureText(ch).width/(size*4)*1000),0)*size/1000);
  const mk=ink=>Object.freeze([Object.freeze({text:target,start:0,end:target.length,ink,bold:false,italic:false,advance:0,width})]);
  const run=mk('#cc3366'),line=Object.freeze({scope,text:target,x,y,size,runs:run}),plan=Object.freeze({complete:true,lines:Object.freeze([line])}),placement={x,y,size};
  const snapshots=[];let oldEncodeCalls=0;const watched=(a,b)=>{const c=canvas(a,b);if(a===w&&b===h){const g=c.getContext('2d'),read=g.getImageData.bind(g);g.getImageData=(...xs)=>{const r=read(...xs);snapshots.push(new Uint8Array(r.data));return r;};if(typeof c.toBlob==='function'){const old=c.toBlob.bind(c);c.toBlob=(...args)=>{oldEncodeCalls++;return old(...args);};}}return c;};
  const actual=await rasterizeAdaptiveStyledRows({rows:[{box:scope,localized:target,placement,runs:run}],createCanvas:watched,current:()=>proof.current(),authoredInkPolicy:proof.authoredInkPolicy,authoredTargetPlan:plan});assert.ok(actual&&actual.pngs.length===1&&snapshots.length>=1);
  const doc=await PDFDocument.create({updateMetadata:false}),page=doc.addPage([300,180]),image=await doc.embedPng(actual.pngs[0]);page.drawImage(image,{x:0,y:0,width:50,height:30});await doc.save({useObjectStreams:false});const im=doc.context.lookup(image.ref),mask=im?.dict.lookup(PDFName.of('SMask'));assert.ok(im instanceof PDFRawStream&&mask instanceof PDFRawStream);
  const rgb=decodePDFRawStream(im).decode(),alpha=decodePDFRawStream(mask).decode(),original=snapshots.at(-1);assert.equal(alpha.length,original.length/4);let partial=0,positive=0,wrong=0;
  for(let i=0;i<alpha.length;i++){assert.equal(alpha[i],original[i*4+3],'actual canvas alpha must be unchanged');if(alpha[i]>0){positive++;if(alpha[i]<255)partial++;if(rgb[i*3]!==204||rgb[i*3+1]!==51||rgb[i*3+2]!==102)wrong++;}}
  assert.ok(positive>0&&partial>0);assert.equal(wrong,0,'actual authored encoded straight RGB palette must be exact');assert.equal(oldEncodeCalls,0,'uniform route never requantizes on canvas encode');
  const neutral=await rasterizeAdaptiveStyledRows({rows:[{box:scope,localized:target,placement,runs:mk('#000000')}],createCanvas:watched,current:()=>true});assert.ok(neutral&&oldEncodeCalls===1,'neutral uses unchanged existing canvas PNG encoder');
 }finally{globalThis.ImageData=prior;await f.task.destroy();}
});

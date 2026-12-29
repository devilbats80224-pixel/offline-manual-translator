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
async function originalFixture(longTranscript,fragmented=false,vectorBorder=false,colored=false){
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
 const lines=[`${colored?'0.8 0.2 0.4 rg ':''}BT /F1 10 Tf 20 142 Td ${shows('Verify that the cover is')} ET`,`${colored==='mixed'?'0.2 0.4 0.8 rg ':''}BT /F1 10 Tf 20 128 Td ${shows('closed before operating the tool.')} ET`,`${colored?'0 0 0 rg ':''}BT /F1 8 Tf 20 100 Td (Retained neighbor label) Tj ET`];
 if(vectorBorder)lines.push('q 0.15 0.35 0.7 RG 1 w 12 110 245 48 re S Q');
 if(longTranscript)for(let n=0;n<7;n++)lines.push('BT /F1 5 Tf 20 '+(10+n*8)+' Td '+Array.from({length:30},()=>'(A) Tj').join(' ')+' ET');
 page.node.set(N('Contents'),ctx.register(ctx.flateStream(lines.join('\n'))));return new Uint8Array(await pdf.save({useObjectStreams:false}));
}
function canvas(w,h){const c=createCanvas(w,h),g=c.getContext('2d',{alpha:true,colorSpace:'srgb'});if(!g.getContextAttributes)g.getContextAttributes=()=>({alpha:true,colorSpace:'srgb',willReadFrequently:true});return c;}
async function actualOwner(longTranscript,fragmented=false,vectorBorder=false,colored=false){
 const source=await originalFixture(longTranscript,fragmented,vectorBorder,colored),task=open(source,{disableFontFace:true}),pdf=await task.promise,pg=await pdf.getPage(1),raw=await pg.getTextContent(),view=pg.getViewport({scale:1}),{section}=await extractNativePdfPageText({pg,raw,view,p:1,OPS});
 const unit=section.units.find(u=>u.orig==='Verify that the cover is closed before operating the tool.');assert.ok(unit&&unit.boxes.length===2);
 const ordinal=section.units.indexOf(unit),sections=[section],fileDigest=H(source),doc={sections,fileDigest,nativeSourceItemAt:bindNativeItemOwnershipDocument(sections,fileDigest)};
 const body={lines:section.units.map(q=>q.orig),result:section.units.map(q=>q.orig),unresolved:section.units.map(()=>false)},terms=new Map(),context=Object.freeze({nativeDocumentRef:doc,nativeSectionRef:section,nativePageUnits:section.units,nativePageView:view,nativePageRotation:view.rotation,sourcePage:1,sourceOrdinal:ordinal,nativePageLines:section.units.map(q=>q.text),maintenanceContext:true,documentDigest:fileDigest});
 const committedTarget='操作設備前，確認外蓋已關閉。';unit.tr=committedTarget;body.result[ordinal]=committedTarget;
 const ordinaryDraftOwner=captureOrdinaryDraftNativeOwner({doc,section,body,ordinal,terms,context,current});assert.ok(ordinaryDraftOwner);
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

test('actual uniform authored nonblack owner retains exact ink and traits in current full preview with protected exterior',async()=>{
 const f=await actualOwner(false,false,false,true),stages=[],oldImageData=globalThis.ImageData;globalThis.ImageData=ImageData;
 try{
  const {readRecoveredAuthoredInkPolicy,recoveredAuthoredTargetRunsCurrent,resolveUniformAdaptiveParagraphStyles}=await import('../src/pdf-adaptive-paragraph-style.mjs');
  const token=await prepareOrdinaryDraftNativeParagraphAdaptiveSource({...f,onStage:s=>stages.push(s)});
  assert.ok(token,'actual uniform authored source must pass, last stage '+stages.at(-1));
  const proof=readAdaptiveParagraphSource(token);assert.ok(proof?.draftOnly&&proof.semanticApproved===false&&proof.paintAuthority===false);
  assert.deepEqual(proof.baseStyle,{ink:'#cc3366',bold:false,italic:false});assert.deepEqual(proof.styles,[]);
  const policy=readRecoveredAuthoredInkPolicy(proof.authoredInkPolicy,f.committedTarget);assert.ok(policy&&policy.styleProjection==='authored-uniform-owner');
  assert.deepEqual(policy.sourceInkRows,[['#cc3366'],['#cc3366']]);assert.deepEqual(policy.palette,['#cc3366']);
  assert.equal(readRecoveredAuthoredInkPolicy({...proof.authoredInkPolicy},f.committedTarget),null);
  assert.equal(readRecoveredAuthoredInkPolicy(proof.authoredInkPolicy,'替代內容'),null);
  assert.equal(resolveUniformAdaptiveParagraphStyles({source:f.section.units[f.ordinal].orig,target:f.committedTarget,authoredProof:{roles:[{text:f.section.units[f.ordinal].orig,ink:'#cc3366',bold:false,italic:false}]},current}),null);
  const fullRun={text:f.committedTarget,start:0,end:f.committedTarget.length,ink:'#cc3366',bold:false,italic:false};
  assert.equal(recoveredAuthoredTargetRunsCurrent(proof.authoredInkPolicy,f.committedTarget,[fullRun]),true);
  for(const changed of [{ink:'#000000'},{bold:true},{italic:true}])assert.equal(recoveredAuthoredTargetRunsCurrent(proof.authoredInkPolicy,f.committedTarget,[{...fullRun,...changed}]),false);
  const candidate=await prepareAdaptiveParagraphPreviewCandidate({source:f.source,sourceToken:token,open,createCanvas:canvas,previewScale:1,onStage:s=>stages.push(s)});
  assert.ok(candidate,'actual uniform authored source and target physical proof last stages '+stages.slice(-20).join(','));
  const physical=candidate.binding.proof[0];assert.ok(physical.source.every(r=>r.changed>=20&&r.dark>=8)&&physical.target.every(r=>r.changed>=20&&r.dark>=8));
  const reader=open(f.source);try{
   const pg=await (await reader.promise).getPage(1),viewport=pg.getViewport({scale:1}),before=canvas(300,180),after=canvas(300,180);
   await pg.render({canvas:before,viewport,background:'white'}).promise;after.getContext('2d').putImageData(before.getContext('2d').getImageData(0,0,300,180),0,0);
   const host=await mergeAdaptiveParagraphHostPreview({candidate,source:f.source,before,after,viewport,protectedBoxes:[],open,createCanvas:canvas,current,postCommit:current,onStage:s=>stages.push(s)});
   assert.ok(host?.wholePageComposed&&host.changed>0,'actual uniform authored mounted host '+stages.at(-1));
   const old=before.getContext('2d').getImageData(0,0,300,180).data,now=after.getContext('2d').getImageData(0,0,300,180).data;
   const project=q=>{const a=viewport.convertToViewportPoint(q[0],q[1]),b=viewport.convertToViewportPoint(q[2],q[3]);return [Math.floor(Math.min(a[0],b[0])),Math.floor(Math.min(a[1],b[1])),Math.ceil(Math.max(a[0],b[0])),Math.ceil(Math.max(a[1],b[1]))];};
   const scopes=[...candidate.binding.sourceScopes,...candidate.binding.targetScopes].map(project),protectedScopes=proof.protectedScopes.map(project),inside=(q,x,y)=>x>=q[0]&&x<q[2]&&y>=q[1]&&y<q[3];
   const ink=(p,k)=>p[k]===204&&p[k+1]===51&&p[k+2]===102&&p[k+3]===255;
   let removed=0,added=0,protectedInk=0,exterior=0;
   for(let k=0;k<old.length;k+=4){
    const x=k/4%300,y=Math.floor(k/4/300),changed=!old.subarray(k,k+4).every((v,i)=>now[k+i]===v);
    if(protectedScopes.some(q=>inside(q,x,y))){if(old[k]<150&&old[k+1]<150&&old[k+2]<150)protectedInk++;assert.equal(changed,false,'actual protected neighbor unchanged');}
    if(!scopes.some(q=>inside(q,x,y))){exterior++;assert.equal(changed,false,'entire actual exterior unchanged');}
    if(changed&&ink(old,k)&&!ink(now,k))removed++;if(changed&&!ink(old,k)&&ink(now,k))added++;
   }
   assert.ok(removed>0&&added>0&&protectedInk>0&&exterior>0,'actual source red removed, target red added, real foreign protected ink and full exterior retained');
   assert.equal(await prepareAdaptiveParagraphSaveCandidate({previewCandidate:candidate,source:f.source,open,createCanvas:canvas}),null);
  }finally{await reader.destroy();}
  f.body.result[f.ordinal]='替代內容';assert.equal(readRecoveredAuthoredInkPolicy(proof.authoredInkPolicy,f.committedTarget),null);assert.equal(readAdaptiveParagraphSource(token),null);
 }finally{globalThis.ImageData=oldImageData;await f.task.destroy();}
});

test('same-scale actual authored source-only RGB and exact isolated row coverage diagnosis',async()=>{
 const f=await actualOwner(false,false,false,true),stages=[],oldImageData=globalThis.ImageData;globalThis.ImageData=ImageData;
 let original=null,filter=null;
 try{
  const {readRecoveredAuthoredInkPolicy}=await import('../src/pdf-adaptive-paragraph-style.mjs');
  const {readRetainedAdaptiveAuthoredSourcePageAtScale,readReviewedVisiblePreviewPageAtScale,releaseRetainedAdaptiveAuthoredReadback,prepareAdaptiveAuthoredSourceFilterSession}=await import('../src/pdf-native-display-replacement.mjs');
  const {deriveRecoveredRecordedSourceScopes,clipAdaptivePreviewFrame,deriveAdaptiveParagraphBackdrop}=await import('../src/pdf-paragraph-reflow.mjs');
  const token=await prepareOrdinaryDraftNativeParagraphAdaptiveSource({...f,onStage:s=>stages.push(s)});assert.ok(token);
  const proof=readAdaptiveParagraphSource(token),policy=readRecoveredAuthoredInkPolicy(proof.authoredInkPolicy,f.committedTarget);assert.ok(policy?.styleProjection==='authored-uniform-owner');assert.deepEqual(policy.palette,['#cc3366']);
  const source=f.source,cleanBytes=proof.cleanPdf,scale=1,opener=b=>open(b,{disableFontFace:false,fontExtraProperties:true}),live=()=>proof.current()===true;
  original=await readRetainedAdaptiveAuthoredSourcePageAtScale(opener,source,proof.page,canvas,undefined,scale,proof,live,s=>stages.push(s));
  const clean=await readReviewedVisiblePreviewPageAtScale(opener,cleanBytes,proof.page,canvas,undefined,scale);assert.ok(original&&clean&&live());
  assert.deepEqual(original.view,clean.view);
  const selected=new Set(proof.selectedItems.map(r=>r.index));assert.deepEqual(original.items.filter((_,i)=>!selected.has(i)),clean.items);
  const before=original.renders[0],after=clean.renders[0],sourceEnvelope=Object.freeze(deriveRecoveredRecordedSourceScopes({sourceScopes:proof.sourceScopes,sourcePaintSupport:before.sourcePaintSupport,sourceShowGroups:proof.sourceShowGroups,protectedScopes:[],page:original.view}).map(Object.freeze));
  filter=await prepareAdaptiveAuthoredSourceFilterSession({open:opener,source,pageNumber:proof.page,createCanvas:canvas,scale,proof,expected:original,expectedClean:after,sourceScopes:sourceEnvelope,current:live});assert.ok(filter);
  const rows=await proveRecoveredOverlappingSourceRows({original:before,clean:after,sourceScopes:sourceEnvelope,protectedScopes:proof.protectedScopes,read:i=>filter.read(i),current:live,ordinaryDraftSourceToken:token,ordinaryDraftTarget:f.committedTarget});
  await filter.close();filter=null;assert.ok(rows?.current()&&live());
  const clip=clipAdaptivePreviewFrame({original:before,derived:after,scopes:rows.scopes,protectedScopes:proof.protectedScopes,expectedExterior:null});assert.ok(clip&&clip.discarded===0);
  const background=deriveAdaptiveParagraphBackdrop({before,clean:clip.frame,sourceScopes:rows.scopes});assert.deepEqual(background,[255,255,255,255]);
  // The actual existing production alpha calculation, not a reimplementation.
  const code=await readFile(new URL('../src/pdf-paragraph-reflow.mjs',import.meta.url),'utf8'),start=code.indexOf('function adaptiveNeutralCoverage('),end=code.indexOf('function exactAdaptiveSourceLineDelta(',start);assert.ok(start>=0&&end>start);
  const actual=new Function(code.slice(start,end)+'return {adaptiveAuthoredCoverage,authoredDirections}')();
  const dirs=actual.authoredDirections(policy.palette,background),{w,h,pixels:a}=before,c=clip.frame.pixels;
  assert.equal(w,300);assert.equal(h,180);assert.equal(dirs.length,1);
  const project=q=>{const p1=before.point(q[0],q[1]),p2=before.point(q[2],q[3]);return [Math.floor(Math.min(p1[0],p2[0])),Math.floor(Math.min(p1[1],p2[1])),Math.ceil(Math.max(p1[0],p2[0])),Math.ceil(Math.max(p1[1],p2[1]))];};
  const sourceQ=rows.scopes.map(project),protect=proof.protectedScopes.map(project),inside=(q,x,y)=>x>=q[0]&&x<q[2]&&y>=q[1]&&y<q[3],marker=new Uint8Array(w*h);
  const equal=(p,q,k)=>p[k]===q[k]&&p[k+1]===q[k+1]&&p[k+2]===q[k+2]&&p[k+3]===q[k+3],counts=[];
  for(let row=0;row<sourceQ.length;row++){
   const isolated=await rows.read(row);assert.ok(isolated&&live());const p=isolated.pixels;let changed=0,actualDark=0,actualZero=0,guaranteedDark=0,possibleDark=0,incompatible=0,under=0,over=0,fullInk=0,maxAlpha=0,alphaSum=0;
   for(let k=0;k<a.length;k+=4){if(equal(a,p,k))continue;
    const cell=k/4,x=cell%w,y=Math.floor(cell/w);assert.equal(marker[cell],0);assert.ok(inside(sourceQ[row],x,y)&&!protect.some(q=>inside(q,x,y)));assert.ok(equal(c,p,k));assert.ok(background.every((v,i)=>c[k+i]===v));assert.equal(a[k+3],255);marker[cell]=1;changed++;
    const value=[a[k],a[k+1],a[k+2]],alpha=actual.adaptiveAuthoredCoverage(a,k,background,dirs);
    if(!alpha)actualZero++;if(alpha>=.75)actualDark++;maxAlpha=Math.max(maxAlpha,alpha);alphaSum+=alpha;
    if(value.every((v,i)=>v===background[i]+dirs[0][i]))fullInk++;
    // Independent interval solution of the same authored RGB equation,
    // allowing exactly the existing per-channel error <=1, never more.
    let lo=0,hi=1;
    for(let i=0;i<3;i++){const d=dirs[0][i],v=value[i]-background[i];if(d===0){if(Math.abs(v)>1){lo=1;hi=0;}}else{const x=(v-1)/d,y=(v+1)/d;lo=Math.max(lo,Math.min(x,y));hi=Math.min(hi,Math.max(x,y));}}
    if(lo>hi+1e-12){incompatible++;continue;}
    if(lo>=.75){guaranteedDark++;if(alpha<.75)under++;}
    if(hi>=.75)possibleDark++;if(alpha>=.75&&hi<.75)over++;
   }
   counts.push({row,changed,actualDark,actualZero,guaranteedDark,possibleDark,incompatible,under,over,fullInk,maxAlpha:Math.round(maxAlpha*1000000)/1000000,alphaSum:Math.round(alphaSum*1000000)/1000000});
  }
  for(let k=0;k<a.length;k+=4)assert.equal(Boolean(marker[k/4]),!equal(a,c,k),'exact complete source union and exterior');
  assert.ok(counts.length===2&&counts.every(r=>r.changed>0)&&live());
  console.log('UNIFORM_SOURCE_RGB_ASSAY '+JSON.stringify({scale,w,h,sourceSHA:proof.sourceSha,ink:policy.palette[0],background,rows:counts,exactSourceUnion:true,protectedExteriorCurrent:true}));
 }finally{await filter?.close();if(original)await releaseRetainedAdaptiveAuthoredReadback(original);globalThis.ImageData=oldImageData;await f.task.destroy();}
});

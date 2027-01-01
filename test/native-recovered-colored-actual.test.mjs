import {paintAdaptiveStyledRows,matchesAdaptivePreviewLineContract} from '../src/pdf-adaptive-paragraph-carrier.mjs';
import {proveAdaptiveOpticalCarrierPreservation,prepareAdaptiveOpticalGraphImageCopies} from '../src/native-original-resource-preservation.mjs';
import {rasterBounds} from '../src/pdf-image-bounds.mjs';
import {createHash} from 'node:crypto';
import {extractNativePdfPageText} from '../src/native-page-text.mjs';
import {readNativeRunInCelsiusPhysicalGroup,nativeRunInCelsiusSourceGroups} from '../src/native-run-in-celsius-source.mjs';
import {captureAdaptiveRecoveredCompleteRawPlan,prepareAdaptiveRecoveredCompleteGroupSourceOmission,reviewedSingletonSelectedRawSHAs} from '../src/pdf-native-scoped-omission.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {captureBoundedNativeLogicalOmissionTranscript,reviewedCompleteRawSlotChunks} from '../src/pdf-native-scoped-omission.mjs';
import {quotedShowOps,tokenize} from '../src/pdf-native-row-span-pilot.mjs';
import {matchRecoveredPhysicalLineShows as match} from '../src/native-recovered-line-matching.mjs';
import {proveAdaptiveAuthoredShowFonts,bindRecoveredAuthoredCurrentContinuation} from '../src/native-adaptive-authored-font.mjs';
import {projectNativeRunInCelsiusStyleRuns} from '../src/native-run-in-celsius-source.mjs';
import {resolveAdaptiveParagraphStyles,resolveRecoveredAdaptiveParagraphStyles,readRecoveredAuthoredInkPolicy,readRecoveredAuthoredInkPolicyAtContinuation,recoveredAuthoredTargetRunsCurrent} from '../src/pdf-adaptive-paragraph-style.mjs';
import {readRetainedAdaptiveAuthoredSourcePageAtScale,readReviewedVisiblePreviewPageAtScale,readReviewedVisiblePreviewFrameGeometry,prepareAdaptiveAuthoredSourceFilterSession,releaseRetainedAdaptiveAuthoredReadback,prepareAdaptiveOpticalTargetImageSession} from '../src/pdf-native-display-replacement.mjs';
import {deriveRecoveredRecordedSourceScopes,deriveAdaptiveParagraphBackdrop,planAdaptivePdfParagraph,prepareAdaptiveParagraphVacancy,prepareAdaptiveParagraphPixelOccupancy,proveAdaptiveParagraphFramesStreaming} from '../src/pdf-paragraph-reflow.mjs';
import {proveRecoveredOverlappingSourceRows} from '../src/native-recovered-overlap-optical.mjs';
test('actual two authored colors keep complete source/target semantics and independent physical coverage',async()=>{
 const {PDFDocument,PDFName,StandardFonts,rgb}=await import('pdf-lib'),{getDocument,OPS,VerbosityLevel}=await import('pdfjs-dist/legacy/build/pdf.mjs');
 const {createCanvas:makeCanvas,GlobalFonts}=await import('@napi-rs/canvas'),{readFile}=await import('node:fs/promises'),{fileURLToPath}=await import('node:url'),N=PDFName.of;
 const cjkAsset=fileURLToPath(new URL('../assets/native-reviewed-serif-regular.otf',import.meta.url));assert.ok(GlobalFonts.registerFromPath(cjkAsset,'Noto Sans CJK TC'));
 const createCanvas=(w,h)=>{const c=makeCanvas(w,h);c.toBlob=(cb)=>cb(new Blob([c.toBuffer('image/png')],{type:'image/png'}));return c;};
 const fontBytes=await readFile(new URL('../node_modules/pdfjs-dist/standard_fonts/LiberationSans-Regular.ttf',import.meta.url));
 const u=o=>fontBytes.readUInt16BE(o),i=o=>fontBytes.readInt16BE(o),U=o=>fontBytes.readUInt32BE(o);
 const tables=Object.fromEntries(Array.from({length:u(4)},(_,k)=>[fontBytes.toString('ascii',12+k*16,16+k*16),U(20+k*16)]));
 const head=tables.head,hhea=tables.hhea,hmtx=tables.hmtx,cmap=tables.cmap,units=u(head+18),metrics=u(hhea+34),fontScale=n=>Math.round(1000*n/units);
 const record=Array.from({length:u(cmap+2)},(_,k)=>cmap+4+k*8).find(k=>u(k)===3&&u(k+2)===1&&u(cmap+U(k+4))===4);
 assert.ok(record&&units&&metrics);const map=cmap+U(record+4),segments=u(map+6)/2,end=map+14,start=end+segments*2+2,delta=start+segments*2,range=delta+segments*2;
 const glyph=code=>{let k=0;while(k<segments&&code>u(end+k*2))k++;assert.ok(k<segments&&code>=u(start+k*2));const x=u(range+k*2),g=x?u(range+k*2+x+2*(code-u(start+k*2))):code;return g?(g+i(delta+k*2))&65535:0;};
 const widths=Array.from({length:95},(_,k)=>fontScale(u(hmtx+4*Math.min(glyph(k+32),metrics-1))));
 const d=await PDFDocument.create({updateMetadata:false}),p=d.addPage([800,400]),ctx=d.context;
 const descriptor=ctx.register(ctx.obj({Type:'FontDescriptor',FontName:'LiberationSans',Flags:32,FontBBox:[36,38,40,42].map(k=>fontScale(i(head+k))),ItalicAngle:0,Ascent:fontScale(i(hhea+4)),Descent:fontScale(i(hhea+6)),CapHeight:fontScale(i(hhea+4)),StemV:80,FontFile2:ctx.register(ctx.flateStream(fontBytes,{Length1:fontBytes.length}))}));
 const font=ctx.register(ctx.obj({Type:'Font',Subtype:'TrueType',BaseFont:'LiberationSans',FirstChar:32,LastChar:126,Widths:widths,Encoding:'WinAnsiEncoding',FontDescriptor:descriptor}));
 p.node.set(N('Resources'),ctx.obj({Font:{F1:font}}));



 const headingFont=ctx.register(ctx.obj({Type:'Font',Subtype:'TrueType',BaseFont:'LiberationSans',FirstChar:32,LastChar:126,Widths:widths,Encoding:'WinAnsiEncoding',FontDescriptor:descriptor}));
 const im=ctx.register(ctx.flateStream(new Uint8Array([120,90,40]),{Type:'XObject',Subtype:'Image',Width:1,Height:1,ColorSpace:'DeviceRGB',BitsPerComponent:8}));
 p.node.set(N('Resources'),ctx.obj({Font:{F1:font,F2:headingFont},XObject:{Im:im}}));
 const items=[],shows=[],w=(text,size)=>Array.from(text,c=>widths[c.charCodeAt(0)-32]*size/1000).reduce((a,b)=>a+b,0);let x=20,y=320,color='0 0 1';
 const run=(str,{different=false,height=12,size=height||12,eol=false,rise=0}={})=>{
  const width=w(str,size),alias=different?'F2':'F1',yy=y+rise;
  items.push({str,dir:'ltr',fontName:different?'heading':'body',transform:[size,0,0,size,x,yy],width,height,hasEOL:eol});
  shows.push('q '+(different?'0 0 0':color)+' rg BT /'+alias+' '+size+' Tf 1 0 0 1 '+x+' '+yy+' Tm ('+str+') Tj ET Q');x+=width;
 };
 run('Purpose:',{different:true});run(' ',{different:true,height:0});
 run('Use the soft cleaning pad ');run('to carefully remove-',{eol:true});
 x=20;y-=14;run('deposited material from the chamber ');run('lid and chamber walls.');run(' ',{height:0});
 color='1 0 0';run('Because the chamber is cleaned at 72.5');run('o',{height:8,size:8,rise:5.5});run('C,',{eol:true});
 x=20;y-=14;run('then immediately wipe the treated area ');run('with a clean pad.',{eol:true});
 x=20;y-=14;run('Unrelated printed heading.',{different:true,eol:true});
 const rawModel={items},view={rotation:0,width:800,height:400,viewBox:[0,0,800,400],transform:[1,0,0,-1,0,400]};
 const synthetic=await extractNativePdfPageText({pg:{rotate:0},raw:rawModel,view,p:1,OPS:{}}),section=synthetic.section,group=nativeRunInCelsiusSourceGroups(section)[0];
 assert.ok(group,'genuine private recovered source role in exact authored synthetic source projection');
 const physical=readNativeRunInCelsiusPhysicalGroup(section,group.memberOrdinals[0]);assert.ok(physical);assert.equal(physical.members.length,2);
 const targets=physical.rows.map(r=>({original:r.text,scope:r.scope.slice()}));const committed=['清潔室壁。','72.5°C 擦拭清潔區域。'];physical.members.forEach((n,i)=>section.units[n].put(committed[i]));
 const foreign=Array.from({length:332-shows.length},(_,i)=>'BT /F1 8 Tf '+(20+(i%20)*12)+' '+(240-Math.floor(i/20)*12)+' Td (Z) Tj ET');
 const content=[...shows,...foreign,'q 10 0 0 10 650 40 cm /Im Do Q'].join('\n');
 p.node.set(N('Contents'),ctx.register(ctx.flateStream(content)));
 const bytes=new Uint8Array(await d.save({useObjectStreams:false})),sourceSha=createHash('sha256').update(bytes).digest('hex'),doc={fileDigest:sourceSha,sections:[section]};
 const open=(data,extra={})=>getDocument({data:new Uint8Array(data),disableFontFace:false,fontExtraProperties:true,useSystemFonts:false,standardFontDataUrl:fileURLToPath(new URL('../node_modules/pdfjs-dist/standard_fonts/',import.meta.url)),verbosity:VerbosityLevel.ERRORS,...extra});
 let exactCurrentCalls=0;const current=()=>{exactCurrentCalls++;return true;},task=open(bytes);
 try{
  const pg=await (await task.promise).getPage(1),raw=await pg.getTextContent(),list=await pg.getOperatorList(),annotations=await pg.getAnnotations({intent:'any'}),trace=captureBoundedNativeLogicalOmissionTranscript(pg,list,OPS);
  assert.ok(trace);assert.equal(trace.out.length,332);
  const selected=targets.map(t=>{const m=match(trace.out,t.scope,t.original);assert.equal(m.length,1);return m[0].map(i=>trace.out[i].i);});
  const hashes=reviewedSingletonSelectedRawSHAs(list,OPS,selected);assert.ok(hashes);
  const authored=await proveAdaptiveAuthoredShowFonts({source:bytes,sourceSha,pageNumber:1,page:pg,list,OPS,indices:selected.flat(),adaptiveDecorationResources:true,recoveredOwner:{doc,section,physical},current});assert.ok(authored,'actual two-color authored font roles');
  const plan=captureAdaptiveRecoveredCompleteRawPlan({doc,section,physical,source:bytes,sourceSha,page:pg,raw,list,OPS,annotations,sourceShowGroups:selected,sourceShowHashes:hashes,current,authoredColorProof:authored});
  assert.ok(plan,'exact private source plan and real disjoint raster');
  const held=await prepareAdaptiveRecoveredCompleteGroupSourceOmission({plan:{},source:bytes,sourceSha,pageNumber:1,displayRotation:0,targets,current,open,OPS,marks:[]});assert.equal(held,null);
  let phase='';const omission=await prepareAdaptiveRecoveredCompleteGroupSourceOmission({plan,source:bytes,sourceSha,pageNumber:1,displayRotation:0,targets,current,open,OPS,marks:[],onStage:s=>{phase=s;}});
  assert.ok(omission,'actual complete decorated numeric source omission: '+phase);assert.equal(omission.binding.reviewedCompleteGroup,true);assert.equal(omission.binding.rawSlotCount,332);assert.deepEqual(omission.binding.rawSlotChunkCounts,[192,140]);assert.ok(omission.binding.adaptiveDecorationResourceClosure);assert.equal(omission.binding.paintAuthority,false);
  assert.deepEqual(omission.binding.selectedOperatorGroups,selected);assert.deepEqual(omission.binding.selectedRawSHAs,hashes);
  const next=open(omission.bytes);try{const q=await (await next.promise).getPage(1),out=await q.getTextContent();assert.ok(out.items.some(r=>r.str?.includes('Purpose:')));assert.equal(out.items.some(r=>r.str?.includes('72.5')),false);}finally{await next.destroy();}

  const sourceRunsByLine=selected.map(ids=>ids.map(i=>{const r=authored.roles.find(r=>r.index===i);assert.ok(r);return {text:r.text,ink:r.ink,bold:r.bold,italic:r.italic};}));
  assert.equal(new Set(authored.roles.map(r=>r.ink)).size,2);
  const target=committed.join(' '),semantic=projectNativeRunInCelsiusStyleRuns(physical,sourceRunsByLine.flat());assert.ok(semantic);
  assert.equal(resolveAdaptiveParagraphStyles({source:physical.source,target,runs:semantic,approvedTargetCurrent:current,committedTarget:target}),null);
  const style=resolveRecoveredAdaptiveParagraphStyles({physical,authoredProof:authored,sourceRunsByLine,targets:committed,current});assert.ok(style);assert.equal(resolveRecoveredAdaptiveParagraphStyles({physical,authoredProof:authored,sourceRunsByLine:sourceRunsByLine.map((r,i)=>i?r:r.map(q=>({...q,ink:'#00ff00'}))),targets:committed,current}),null);const policy=readRecoveredAuthoredInkPolicy(style.token,target);assert.ok(policy);assert.equal(policy.palette.length,2);assert.ok(style.plan.styles.length);
  // The actual generated PDF's authenticated authored proof and policy
  // have identical source callback identity; each policy read now invokes
  // that live source exactly once, retaining its full operator fences.
  exactCurrentCalls=0;assert.equal(readRecoveredAuthoredInkPolicy(style.token,target),policy);assert.equal(exactCurrentCalls,1);
  const separate=resolveRecoveredAdaptiveParagraphStyles({physical,authoredProof:authored,sourceRunsByLine,targets:committed,current:()=>current()});assert.ok(separate);
  exactCurrentCalls=0;assert.ok(readRecoveredAuthoredInkPolicy(separate.token,target));assert.equal(exactCurrentCalls,3);
  // Actual authenticated private role accepts only the original callback
  // lineage; the continuation's independent source fences both execute.
  let fences=0;const continuation=bindRecoveredAuthoredCurrentContinuation(current,()=>{fences++;return true;});
  exactCurrentCalls=0;assert.equal(readRecoveredAuthoredInkPolicyAtContinuation(style.token,target,continuation),policy);assert.equal(exactCurrentCalls,1);assert.equal(fences,2);
  const foreign=bindRecoveredAuthoredCurrentContinuation(()=>current(),()=>true);
  assert.equal(readRecoveredAuthoredInkPolicyAtContinuation(style.token,target,foreign),undefined);


  const sourceProof={ownerRole:'native-run-in-celsius-complete-source',sourceSha,sourceShowGroups:selected,sourceShowHashes:hashes,sourceOperatorCount:list.fnArray.length,sourceShowOpCode:OPS.showText,sourceDisplayDependencyOpCode:OPS.dependency,sourceRasterOps:OPS,sourceUnderlineGroups:selected.map(()=>[]),protectedScopes:[]};
  let before,filter;try{
   before=await readRetainedAdaptiveAuthoredSourcePageAtScale(open,bytes,1,createCanvas,null,1,sourceProof,current);assert.ok(before);
   const after=await readReviewedVisiblePreviewPageAtScale(open,omission.bytes,1,createCanvas,null,1);assert.ok(after);
   const envelopes=deriveRecoveredRecordedSourceScopes({sourceScopes:physical.rows.map(r=>r.scope),sourcePaintSupport:before.renders[0].sourcePaintSupport,sourceShowGroups:selected,protectedScopes:[],page:view.viewBox});assert.ok(envelopes);
   const scopes=Object.freeze(envelopes.map(Object.freeze));
   filter=await prepareAdaptiveAuthoredSourceFilterSession({open,source:bytes,pageNumber:1,createCanvas,scale:1,proof:sourceProof,expected:before,expectedClean:after.renders[0],sourceScopes:scopes,current});assert.ok(filter);
   const rows=await proveRecoveredOverlappingSourceRows({original:before.renders[0],clean:after.renders[0],sourceScopes:scopes,protectedScopes:Object.freeze([]),read:i=>filter.read(i),current});assert.ok(rows);await filter.close();filter=null;
   const background=deriveAdaptiveParagraphBackdrop({before:before.renders[0],clean:after.renders[0],sourceScopes:rows.scopes,recoveredSourceRows:rows});assert.deepEqual(background,[255,255,255,255]);assert.equal(deriveAdaptiveParagraphBackdrop({before:before.renders[0],clean:after.renders[0],sourceScopes:rows.scopes}),null);const vacancy=prepareAdaptiveParagraphVacancy([{before:before.renders[0],clean:after.renders[0]}],background);assert.ok(vacancy);const occupancy=prepareAdaptiveParagraphPixelOccupancy({before:before.renders[0],clean:after.renders[0],beforeGeometry:readReviewedVisiblePreviewFrameGeometry(before.renders[0]),cleanGeometry:readReviewedVisiblePreviewFrameGeometry(after.renders[0])});assert.ok(occupancy,'actual vacancy geometry');
   const measuring=createCanvas(8,8),mc=measuring.getContext('2d'),font='"PingFang TC","Microsoft JhengHei","Noto Sans CJK TC",sans-serif';
   const measure=(t,size,style)=>{mc.font=(style.italic?'italic ':'')+(style.bold?'bold ':'')+(size*4)+'px '+font;const m=mc.measureText(t),carrier=Array.from(t).reduce((n,ch)=>n+Math.round(mc.measureText(ch).width/(size*4)*1000),0)*size/1000;return {width:Math.max(m.width/4,carrier),left:m.actualBoundingBoxLeft/4,right:m.actualBoundingBoxRight/4,ascent:m.actualBoundingBoxAscent/4,descent:m.actualBoundingBoxDescent/4};};
   const fitted=planAdaptivePdfParagraph({target,sourceScopes:rows.scopes,page:view.viewBox,nominalSize:12,measure,baseStyle:style.plan.baseStyle,styles:style.plan.styles,isVacant:q=>occupancy.isVacant(q),verifyVacancy:q=>vacancy.isVacant(q),current,authoredInkPolicy:style.token});measuring.width=measuring.height=1;assert.ok(fitted,'actual colored target layout');
   assert.equal(matchesAdaptivePreviewLineContract(fitted.lines,target,style.token),true);
   const wrongRuns=fitted.lines.flatMap(l=>l.runs).map(r=>({...r,ink:policy.palette.find(q=>q!==r.ink)}));assert.equal(recoveredAuthoredTargetRunsCurrent(style.token,target,wrongRuns),false);
   const styledRows=fitted.lines.map(l=>({box:l.scope,localized:l.text,placement:{x:l.x,y:l.y,size:l.size},runs:l.runs,createCanvas}));
   const painted=await paintAdaptiveStyledRows({cleanBytes:omission.bytes,pageNumber:1,rows:styledRows,createCanvas,current,authoredInkPolicy:style.token,authoredTargetPlan:fitted});assert.ok(painted,'actual production CJK colored PNG source');
   const visibleSha=createHash('sha256').update(painted.visiblePdf).digest('hex'),cleanSha=omission.binding.sha;
   const graph=await proveAdaptiveOpticalCarrierPreservation({clean:omission.bytes,cleanSha,candidate:painted.visiblePdf,selectedPage:1,opticalRows:styledRows.length,current,captureImageCopies:true});assert.ok(graph,'actual colored appended PNG graph');
   const imageToken=await prepareAdaptiveOpticalGraphImageCopies({graph,clean:omission.bytes,visible:painted.visiblePdf,cleanSha,visibleSha,pageNumber:1,tiles:painted.opticalTiles,view:view.viewBox,current});assert.ok(imageToken);
   const targetRead=await readReviewedVisiblePreviewPageAtScale(open,painted.visiblePdf,1,createCanvas,null,1);assert.ok(targetRead);const visible=targetRead.renders[0];
   const targetSession=await prepareAdaptiveOpticalTargetImageSession({open,clean:omission.bytes,cleanSha,visible:painted.visiblePdf,visibleSha,pageNumber:1,createCanvas,scale:1,expected:targetRead,expectedClean:after,opticalTiles:painted.opticalTiles,targetScopes:fitted.targetScopes,sourceRasterCount:rasterBounds(list,OPS).length,OPS,authoredBackground:[255,255,255,255],current,imageToken,authoredInkPolicy:style.token,authoredTarget:target});assert.ok(targetSession,'actual colored image isolate session');
   const isolated=[];try{for(let i=0;i<styledRows.length;i++){const f=await targetSession.read(i);assert.ok(f);isolated.push({...f,pixels:f.pixels.slice()});}}finally{await targetSession.close();}
   const draw=async i=>({...isolated[i],pixels:isolated[i].pixels.slice()}),args={plan:fitted,original:before.renders[0],clean:after.renders[0],visible,readIsolatedClean:i=>rows.read(i),readIsolatedVisible:draw,previewOnly:true,protectedScopes:[],current,authoredInkPolicy:style.token,recoveredSourceRows:rows};
   let refusal=null;const accepted=await proveAdaptiveParagraphFramesStreaming({...args,onRefusal:r=>{refusal=r;}});assert.ok(accepted,'all actual independently rendered source/target color changes complete '+JSON.stringify(refusal));
   let retainedUnderlying=0;const sourcePixels=before.renders[0].pixels,underlyingPixels=after.renders[0].pixels,targetPixels=visible.pixels;for(let k=0;k<sourcePixels.length;k+=4){const different=sourcePixels[k]!==underlyingPixels[k]||sourcePixels[k+1]!==underlyingPixels[k+1]||sourcePixels[k+2]!==underlyingPixels[k+2]||sourcePixels[k+3]!==underlyingPixels[k+3];if(different&&(underlyingPixels[k]!==255||underlyingPixels[k+1]!==255||underlyingPixels[k+2]!==255)){retainedUnderlying++;assert.deepEqual(targetPixels.slice(k,k+4),underlyingPixels.slice(k,k+4));}}assert.ok(retainedUnderlying>0,'actual nonwhite underlying source contribution is retained, never painted over');
   assert.equal(await proveAdaptiveParagraphFramesStreaming({...args,authoredInkPolicy:null}),null);assert.equal(await proveAdaptiveParagraphFramesStreaming({...args,recoveredSourceRows:null}),null);assert.equal(await proveAdaptiveParagraphFramesStreaming({...args,recoveredSourceRows:{...rows}}),null);
   const bad=new Uint8ClampedArray(visible.pixels),cleanPixels=after.renders[0].pixels;let k=-1;for(let j=0;j<bad.length;j+=4)if(bad[j]!==cleanPixels[j]||bad[j+1]!==cleanPixels[j+1]||bad[j+2]!==cleanPixels[j+2]){k=j;break;}assert.ok(k>=0);bad.set([0,255,0,255],k);const wrong={...visible,pixels:bad};
   assert.equal(await proveAdaptiveParagraphFramesStreaming({...args,visible:wrong,readIsolatedVisible:async i=>{const f=await draw(i);if(f.pixels[k]!==cleanPixels[k]||f.pixels[k+1]!==cleanPixels[k+1]||f.pixels[k+2]!==cleanPixels[k+2])f.pixels.set([0,255,0,255],k);return f;}}),null);
   const foreignClean={...after.renders[0],pixels:new Uint8ClampedArray(after.renders[0].pixels)};foreignClean.pixels.set([0,255,0,255],k);assert.equal(await proveAdaptiveParagraphFramesStreaming({...args,clean:foreignClean}),null);
   console.log('actual-recovered-colored-physical',JSON.stringify({sourceRows:accepted.sourceLineCount,targetRows:accepted.targetLineCount,sourceChanged:accepted.source.reduce((n,r)=>n+r.changed,0),targetChanged:accepted.target.reduce((n,r)=>n+r.changed,0),retainedUnderlying,foreignCleanHeld:true,foreignTargetHeld:true}));
   // The callback can retire the exact committed target even though the
   // source physical text/geometry remains current. It must not mint a
   // different palette lease, and an observed restore stays rejected.
   let drift=false;const other=resolveRecoveredAdaptiveParagraphStyles({physical,authoredProof:authored,sourceRunsByLine,targets:committed,current:()=>{if(drift)section.units[physical.members[0]].put('另一段文字');return true;}});assert.ok(other);
   drift=true;assert.equal(readRecoveredAuthoredInkPolicy(other.token,target),null);drift=false;section.units[physical.members[0]].put(committed[0]);assert.equal(readRecoveredAuthoredInkPolicy(other.token,target),null);
  }finally{await filter?.close();await releaseRetainedAdaptiveAuthoredReadback(before);}

 }finally{await task.destroy();}
});

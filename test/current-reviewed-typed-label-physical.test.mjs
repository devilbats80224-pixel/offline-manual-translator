import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {PDFDocument,PDFName} from 'pdf-lib';
import {getDocument,OPS} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {createCanvas,ImageData} from '@napi-rs/canvas';
import {extractNativePdfPageText} from '../src/native-page-text.mjs';
import {bindNativeItemOwnershipDocument,nativeItemOwnershipForPage} from '../src/native-item-ownership.mjs';
import {registerHooks} from 'node:module';
const H=b=>createHash('sha256').update(b).digest('hex');
const open=(bytes,extra={})=>getDocument({data:new Uint8Array(bytes),disableFontFace:false,fontExtraProperties:true,useSystemFonts:false,standardFontDataUrl:fileURLToPath(new URL('../node_modules/pdfjs-dist/standard_fonts/',import.meta.url)),...extra});
const current=()=>true;
async function originalFixture(longTranscript,fragmented=false,vectorBorder=false){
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
 const lines=['BT /F1 8 Tf 20 160 Td (P5000 TEOS SOP) Tj ET',`BT /F1 12 Tf 30 120 Td ${shows('Alignment reference mark')} ET`,'BT /F1 8 Tf 20 80 Td (Retained neighbor label) Tj ET'];
 if(vectorBorder)lines.push('q 0.15 0.35 0.7 RG 1 w 10 65 240 25 re S Q');
 if(longTranscript)for(let n=0;n<7;n++)lines.push('BT /F1 5 Tf 20 '+(10+n*8)+' Td '+Array.from({length:30},()=>'(A) Tj').join(' ')+' ET');
 page.node.set(N('Contents'),ctx.register(ctx.flateStream(lines.join('\n'))));return new Uint8Array(await pdf.save({useObjectStreams:false}));
}
function canvas(w,h){const c=createCanvas(w,h),g=c.getContext('2d',{alpha:true,colorSpace:'srgb'});if(!g.getContextAttributes)g.getContextAttributes=()=>({alpha:true,colorSpace:'srgb',willReadFrequently:true});return c;}

test('actual reviewed typed singleton source and exact target compose in original position with no Save',async()=>{
 const source=await originalFixture(false,false,true),edition=H(source),task=open(source,{disableFontFace:true}),pdf=await task.promise,pg=await pdf.getPage(1),raw=await pg.getTextContent(),view=pg.getViewport({scale:1}),{section}=await extractNativePdfPageText({pg,raw,view,p:1,OPS}),units=section.units;
 const text='Alignment reference mark',target='對準參考標記',ordinal=units.findIndex(u=>u.orig===text),unit=units[ordinal];
 assert.ok(ordinal>0&&ordinal+1<units.length&&unit.boxes.length===1,'one genuine native row');
 const owners=nativeItemOwnershipForPage(section),owner=owners.rows[ordinal],rawRows=raw.items.map(x=>[x.str,x.dir,x.transform,x.width,x.height,x.hasEOL]),nativeRows=units.map(u=>[u.text,u.orig,u.boxes.map(b=>[b.x,b.y,b.w,b.h,b.noOverlay===true])]),fonts=new Map(),fontIds=raw.items.map(x=>{if(!fonts.has(x.fontName))fonts.set(x.fontName,fonts.size);return fonts.get(x.fontName);});
 assert.ok(owner?.role==='native-extraction-source-items-only'&&owner.lineItemSHAs.length===1&&owner.indices.length);
 const role='reviewed-typed-label-v1',pin={edition,page:1,pageCount:1,rotation:0,rawCount:rawRows.length,rawSHA:H(JSON.stringify(rawRows)),nativeSHA:H(JSON.stringify([1,0,nativeRows])),fontPartitionSHA:H(JSON.stringify(fontIds)),groups:[{sourceSHA:H(text),targetSHA:H(target),target,previousSHA:H(units[ordinal-1].orig),nextSHA:H(units[ordinal+1].orig),rows:[{index:ordinal,sourceSHA:H(text),ownerSHA:H(JSON.stringify([owner.ordinal,owner.sourceSHA,owner.geometrySHA,owner.indices,owner.role,[owner.indices.length]]))}],singleMemberMainRole:role}]};
 const catalogue=new URL('../src/reviewed-complete-native-source-groups.json',import.meta.url).href,hook=registerHooks({load(url,ctx,next){if(url===catalogue)return {format:'json',source:JSON.stringify({ownerProofVersion:2,pages:[pin],crossPageGroups:[]}),shortCircuit:true};return next(url,ctx);}});
 const oldImageData=globalThis.ImageData;globalThis.ImageData=ImageData;let reader;
 try{
  const {preparePublicReconstructedBodyReading,readPublicReconstructedBodyReading}=await import('../src/public-reconstructed-body-reading.mjs');
  const {prepareReviewedCompleteNativeAssociations,reviewedNativeCompleteGroupsForPage,translateNativeContinuedParagraph,commitContinuedParagraphReading,currentApprovedCommittedParagraphReading}=await import('../src/source-semantic-group.mjs');
  const {bindNativeParagraphPhysicalReading,readReviewedNativeParagraphAdaptiveOwner}=await import('../src/native-paragraph-physical-runtime.mjs');
  const {prepareReviewedNativeParagraphAdaptiveSource,readAdaptiveParagraphSource,readOrdinaryAdaptivePrimarySource}=await import('../src/native-ordinary-primary-adaptive-source.mjs');
  const {prepareAdaptiveParagraphPreviewCandidate,mergeAdaptiveParagraphHostPreview,readAdaptiveParagraphPreviewReceipt,prepareAdaptiveParagraphSaveCandidate,bindAdaptiveGroupPlacementObservation,readAdaptiveGroupPlacementObservation}=await import('../src/pdf-adaptive-paragraph-carrier.mjs');
  const {parseGlossary}=await import('../src/core.mjs'),{defaultTerms}=await import('../src/glossary.mjs'),{detectDocumentProfile}=await import('../src/document-profile.mjs'),{detectAutomaticMemoryScopeForDocument}=await import('../src/automatic-translation-memory.mjs');
  const sections=[section],doc={fileDigest:edition,sections,scannedPages:[],renderComparison(){throw Error('the synthetic semantic document never renders through this method');},nativeSourceItemAt:bindNativeItemOwnershipDocument(sections,edition)};
  const sourceProof=await preparePublicReconstructedBodyReading({source,edition,pageCount:1,raw,section,sections});assert.ok(sourceProof,'exact actual synthetic reviewed source hash and current owner');
  doc.publicReconstructedBodyReadingAt=()=>readPublicReconstructedBodyReading(sourceProof);
  const profile=detectDocumentProfile(doc.sections),scope=detectAutomaticMemoryScopeForDocument(doc,profile),terms=parseGlossary(defaultTerms(profile)),lines=units.map(u=>u.orig),body={lines:lines.slice(),result:lines.slice(),unresolved:lines.map(()=>true)},context={profile,documentScope:null,automaticMemoryScope:scope,documentDigest:edition,sourcePage:1,nativeDocumentRef:doc,nativeSectionRef:section,nativePageUnits:units,nativePageView:view,nativePageRotation:0,nativePageLines:lines.slice(),nativeDocumentLines:lines.slice(),nativeAdjacentPageLines:{prev:null,next:null},maintenanceContext:true,documentMaintenanceContext:true};
  let blocked=false,live=true,provider=0;const current=()=>live;
  const associations=prepareReviewedCompleteNativeAssociations(doc,0,{profile,scope,terms,current,blocked:()=>blocked});assert.equal(associations?.active.length,1,'actual source+terms exact reviewed association: '+JSON.stringify({profile,scope:scope===null?'none':typeof scope,held:associations?.held.map(x=>x.reason)}));
  const groups=reviewedNativeCompleteGroupsForPage(doc,0,associations);assert.equal(groups.length,1);
  const reading=await translateNativeContinuedParagraph(groups[0],doc,{current,maintenance:true,reviewedTerms:terms,reviewedProfile:profile,reviewedScope:scope,reviewedContext:context,translate:()=>{provider++;throw Error('reviewed typed target does not infer');},accept:t=>t===target});assert.ok(reading);assert.equal(reading.text,target);assert.equal(provider,0);
  assert.ok(commitContinuedParagraphReading(reading,doc,current));assert.equal(currentApprovedCommittedParagraphReading(reading,doc,1)?.singleMemberMainRole,role);
  const token=bindNativeParagraphPhysicalReading({doc,reading,body,current});assert.ok(token);assert.equal(bindNativeParagraphPhysicalReading({doc,reading:{...reading,group:{...groups[0],role:'native-reviewed-complete-reading'}},body,current}),null,'caller-shaped role cannot borrow committed receipt');assert.equal(bindNativeParagraphPhysicalReading({doc,reading:{...reading,reviewedWholeParagraph:false},body,current}),null,'unapproved reading cannot borrow exact target');assert.equal(readReviewedNativeParagraphAdaptiveOwner({},doc),null);assert.equal(readReviewedNativeParagraphAdaptiveOwner(token,{...doc}),null);
  const plan=readReviewedNativeParagraphAdaptiveOwner(token,doc);assert.ok(plan,'current independently approved typed singleton must enter the exact separate adaptive owner lane');
  assert.equal(plan.role,role);assert.deepEqual(plan.ordinals,[ordinal]);assert.equal(plan.target,target);assert.equal(plan.paintAuthority,false);
  const stages=[];const input=await prepareReviewedNativeParagraphAdaptiveSource({token,doc,section,source,open,OPS,current,onStage:s=>stages.push(s)});
  assert.ok(input,'actual source held: '+stages.slice(-12).join(','));const proof=readAdaptiveParagraphSource(input);assert.equal(proof.ownerRole,role);assert.equal(proof.sourceScopes.length,1);assert.deepEqual(proof.members,[ordinal]);assert.equal(proof.target,target);assert.equal(readOrdinaryAdaptivePrimarySource(input),null);
  const candidate=await prepareAdaptiveParagraphPreviewCandidate({source,sourceToken:input,open,createCanvas:canvas,previewScale:1,onStage:s=>stages.push(s)});assert.ok(candidate,'actual carrier held: '+stages.slice(-20).join(','));assert.equal(candidate.binding.ownerRole,role);
  reader=open(source);const original=await reader.promise,originalPage=await original.getPage(1),viewport=originalPage.getViewport({scale:1}),before=canvas(300,180),after=canvas(300,180);
  await originalPage.render({canvas:before,viewport,background:'white'}).promise;const pixels=c=>c.getContext('2d').getImageData(0,0,300,180).data;after.getContext('2d').putImageData(new ImageData(pixels(before).slice(),300,180),0,0);
  const projected=proof.sourceScopes.map(q=>{const r=viewport.convertToViewportRectangle(q);return [Math.min(r[0],r[2]),Math.min(r[1],r[3]),Math.max(r[0],r[2]),Math.max(r[1],r[3])];});
  const blockedHost=await mergeAdaptiveParagraphHostPreview({candidate,source,before,after,viewport,protectedBoxes:projected,open,createCanvas:canvas,current,postCommit:current,onStage:s=>stages.push(s)});assert.equal(blockedHost,null,'actual protected overlap must not paint');assert.deepEqual(pixels(before),pixels(after));
  const host=await mergeAdaptiveParagraphHostPreview({candidate,source,before,after,viewport,protectedBoxes:[],open,createCanvas:canvas,current,postCommit:current,onStage:s=>stages.push(s)});assert.ok(host?.wholePageComposed&&host.changed>0,'actual typed label original-position host held: '+stages.slice(-16).join(','));
  const origPixels=pixels(before),targetPixels=pixels(after);let removed=0,added=0,exterior=0,changed=0;for(let i=0;i<origPixels.length;i+=4){const x=i/4%300,y=Math.floor(i/4/300),diff=[0,1,2,3].some(k=>origPixels[i+k]!==targetPixels[i+k]);if(!diff)continue;changed++;if(!host.pixelScopes.some(q=>x>=q[0]&&x<q[2]&&y>=q[1]&&y<q[3]))exterior++;const old=origPixels[i]+origPixels[i+1]+origPixels[i+2]<510,next=targetPixels[i]+targetPixels[i+1]+targetPixels[i+2]<510;removed+=Number(old&&!next);added+=Number(!old&&next);}assert.ok(changed&&removed&&added);assert.equal(exterior,0,'no independent exterior or neighbor ink change');
  const placed=readAdaptiveParagraphPreviewReceipt(candidate,source,'normal');assert.ok(placed?.wholePageComposed);assert.equal(placed.target,target);
  assert.ok(bindAdaptiveGroupPlacementObservation({before,after,edition,page:1,proofs:[host],terminal:host}));const observed=readAdaptiveGroupPlacementObservation({before,after,edition,page:1});assert.equal(observed?.groups.length,1);assert.equal(observed.groups[0].role,role);assert.deepEqual(observed.groups[0].members,[ordinal]);assert.equal(observed.groups[0].sourceSHA,H(text));assert.equal(observed.groups[0].targetSHA,H(target));assert.equal(observed.groups[0].saveVerified,false);
  assert.equal(await prepareAdaptiveParagraphSaveCandidate({previewCandidate:candidate,source,open,createCanvas:canvas}),null);
  body.result[ordinal]='其他內容';assert.equal(readReviewedNativeParagraphAdaptiveOwner(token,doc),null);assert.equal(readAdaptiveGroupPlacementObservation({before,after,edition,page:1}),null);
 }finally{hook.deregister();globalThis.ImageData=oldImageData;await reader?.destroy();await task.destroy();}
});

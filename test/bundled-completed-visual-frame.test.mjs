import {currentAuthoredInlineFrameRevisions,currentAuthoredInlineSourceScope,retiredAuthoredInlineVisualFrame} from '../src/current-authored-inline-frame-revision.mjs';
import {currentRitExitRevision,currentRitExitSourceOwnerMatches,retiredRitExitVisualFrame} from '../src/current-rit-exit-semantic-revision.mjs';
import {readCurrentRaisedMarkSourceVariant} from '../src/current-raised-mark-source-variant.mjs';
import {readCurrentUICInstitutionEditionPage,isAuditOnlyIncompleteUICInstitutionFrame} from '../src/current-uic-institution-source.mjs';
import {isAuditOnlyIncompleteFo13FigureFrame,currentFo13Page4SourceOwnerMatches,currentFo13FigureBodyRepairs} from '../src/current-fo13-figure-source.mjs';
import {splitCurrentRitInstalledWholeOwner} from '../src/current-rit-approved-owner-split.mjs';
import {currentFo07Step27Revision,currentFo07Step27SourceOwnerMatches,retiredFo07Step27VisualFrame} from '../src/current-fo07-step27-semantic-revision.mjs';
import {hasExactAuthoredTailVariant,readExactAuthoredTailVariant,exactAuthoredTailPages} from '../src/exact-authored-tail-variant.mjs';
import {projectCurrentSourceScreenToolbar} from '../src/current-source-screen-toolbar.mjs';
import {readRetainedGraphicSearchRows} from '../src/retained-graphic-search.mjs';
import {readRetainedSearchablePage,retainedSearchableFrameMatches,readRetainedSearchableFrameProof} from '../src/retained-searchable-archive.mjs';
import {readRetainedOxsCombinedPage,retainedOxsCombinedFrameMatches,readRetainedOxsCombinedFrameProof} from '../src/retained-oxs-combined-archive.mjs';
import {readOrdinaryArchiveProjectedGroups,ordinaryArchiveFrameRowMatches,cloneCurrentOrdinaryArchiveProjection,cloneCurrentOrdinaryArchiveProjectionWithSingletonEdits} from '../src/ordinary-archive-body.mjs';
import {equalReviewedFixedBytes} from '../src/native-reviewed-fixed-bytes.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {deflateSync} from 'node:zlib';
import {createHash,randomBytes} from 'node:crypto';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import frames from '../src/public-draft-first-preview.mjs';
import manifest from '../src/public-manual-source-manifest.json' with {type:'json'};
import {createBundledCompletedVisualFrameRecord,captureInstalledCompletedVisualFrame,readBundledCompletedVisualFrame,readEarlyBundledDraft,completedVisualFrameReadingStamp,validateCompletedVisualFrameRecord,validateInstalledImageReadingCorrections,validateInstalledBodyReadingAmendments,validateInstalledVisualSourceReview,validateInstalledPartialVisualSourceReview,validateInstalledWordmarkCaptionReview} from '../src/reviewed-results-pack.mjs';
import {projectRetainedDraftAlignment} from '../src/retained-reading-alignment.mjs';
import {readReceipt,exportImageReceipt} from '../src/workspace.mjs';
import {matchesCanonicalPublicRawOrigin} from '../src/reviewed-figure-scope.mjs';
import {verifiedCanonicalPublicSourceOrigin} from '../src/verified-public-query.mjs';
import {bindCoreDraftRecipe} from '../scripts/core-draft-catalog-pack.mjs';
const H=x=>createHash('sha256').update(x).digest('hex');
const packageSHA='1'.repeat(64),p=packs.find(p=>p.id==='foamtec-08'),page=2,geometry=p.nativeSkeleton[page-1].view;
const body=projectRetainedDraftAlignment({edition:p.rawSHA,body:readReceipt(p.body)})[page-1],image=readReceipt(p.images)[page-1];
// Tiny test-only synthetic PNGs, never claimed as an actual capture or
// published in the installed archive. The runtime implementation must
// independently verify PNG structure/hash and exact source/target custody.
function png(color,w=17,h=22){
 const table=Uint32Array.from({length:256},(_,i)=>{for(let j=0;j<8;j++)i=i&1?0xedb88320^(i>>>1):i>>>1;return i>>>0;});
 function chunk(kind,bytes){const n=Buffer.alloc(4),type=Buffer.from(kind),b=Buffer.concat([type,bytes]),end=Buffer.alloc(4);let c=0xffffffff;for(const x of b)c=table[(c^x)&255]^(c>>>8);n.writeUInt32BE(bytes.length);end.writeUInt32BE((c^0xffffffff)>>>0);return Buffer.concat([n,b,end]);}
 const head=Buffer.alloc(13);head.writeUInt32BE(w,0);head.writeUInt32BE(h,4);head[8]=8;head[9]=2;
 const pixels=color===null?randomBytes(h*(w*3+1)):Buffer.alloc(h*(w*3+1),color);for(let i=0;i<h;i++)pixels[i*(w*3+1)]=0;
 return new Uint8Array(Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',head),chunk('IDAT',deflateSync(pixels)),chunk('IEND',Buffer.alloc(0))]));
}
const args={pack:p,page,body,image,geometry,before:png(255),after:png(200),width:17,height:22,captureRecipe:p.recipe,packageSHA};
const record=await createBundledCompletedVisualFrameRecord(args);
assert.ok(record);
// The production edition now has complete real pages, including p2. The
// synthetic scenario deliberately models a historical, sparse installation
// in memory only. Do not remove or substitute a real published frame.
const actualEditionFrames=frames.filter(f=>f.edition===p.rawSHA);
const fixtureFrames=actualEditionFrames.filter(f=>f.schema==='public-draft-first-preview-v1');
assert.equal(fixtureFrames.length,1);
const fixturePacks=[p],fixtureManifest={...manifest,rows:manifest.rows.filter(r=>r.id===p.id)};
const bindFixture=(list,recipe=record.recipe)=>bindCoreDraftRecipe({packs:fixturePacks,frames:list,manifest:fixtureManifest,recipe});
test('complete lossless photos are admitted by source and PNG integrity, not an arbitrary encoded file-size limit',async()=>{
 const width=1024,height=1324,before=png(null,width,height),after=png(null,width,height);
 assert.ok(before.length+after.length>3750000);
 const f=await createBundledCompletedVisualFrameRecord({...args,before,after,width,height});
 assert.ok(f,'valid larger lossless frame');
 const decoded=validateCompletedVisualFrameRecord(f,p);
 assert.ok(decoded);assert.equal(H(decoded.before),H(before));assert.equal(H(decoded.after),H(after));
 const bound=bindFixture([...fixtureFrames,f],'a'.repeat(64));
 assert.equal(bound.frames.at(-1).afterSHA,f.afterSHA);
 const wrong={...f,after:f.after.slice(0,-4)+'AAAA'};
 assert.equal(validateCompletedVisualFrameRecord(wrong,p),null);
});
test('valid high-resolution snapshot is not rejected by a fixed pixel count',async()=>{
 const width=3100,height=4011,before=png(255,width,height),after=png(200,width,height);
 assert.ok(width*height>12e6);
 const f=await createBundledCompletedVisualFrameRecord({...args,before,after,width,height});
 assert.ok(f);assert.equal(H(validateCompletedVisualFrameRecord(f,p).after),H(after));
 assert.equal(validateCompletedVisualFrameRecord({...f,width:width+1},p),null);
});
test('sparse legacy fixture remains reading only; unique v2 source/target/geometry and PNG record validates in formal recipe pack',async()=>{
 const prior=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe});
 assert.ok(prior);const installed=actualEditionFrames.filter(f=>f.complete===true&&validateCompletedVisualFrameRecord(f,p)).map(f=>f.page).sort((a,b)=>a-b);assert.deepEqual(prior.completedFramePages??[],installed);
 assert.deepEqual(installed,Array.from({length:p.pages},(_,i)=>i+1),'all independently accepted Fo08 pages remain present');
 const actual=actualEditionFrames.find(f=>f.complete===true&&f.page===page);
 const real=await readBundledCompletedVisualFrame(prior,page,{current:()=>true});
 assert.ok(real?.current(),'actual Fo08 p2 remains independently readable');assert.equal(H(real.before),actual.beforeSHA);assert.equal(H(real.after),actual.afterSHA);assert.notEqual(real.afterSHA,record.afterSHA);
 assert.equal(real.paintAuthority,false);assert.equal(real.saveAuthority,false);
 assert.throws(()=>bindFixture([...fixtureFrames,actual,record]),/unique source frame edition\/page\/role/u,'a synthetic duplicate cannot replace a real accepted page');
 const bound=bindFixture([...fixtureFrames,record],'a'.repeat(64));
 assert.deepEqual(bound.frames.slice(0,-1),fixtureFrames.map(f=>({...f,recipe:'a'.repeat(64)})));
 assert.deepEqual(bound.frames.at(-1),{...record,recipe:'a'.repeat(64)});
 const decoded=validateCompletedVisualFrameRecord(record,p);assert.ok(decoded);
 assert.equal(H(decoded.bodyStamp),record.bodySHA);assert.equal(H(decoded.imageStamp),record.imageSHA);
 assert.equal(H(decoded.before),record.beforeSHA);assert.equal(H(decoded.after),record.afterSHA);
 for(const mutate of [f=>f.edition='0'.repeat(64),f=>f.bodySHA='0'.repeat(64),f=>f.imageSHA='0'.repeat(64),f=>f.beforeSHA='0'.repeat(64),f=>f.geometry.rotation=90,f=>f.width++,f=>f.complete=false,f=>f.placementIncomplete=true,f=>f.saveAuthority=true,f=>f.nativeSaveAuthority=true,f=>f.before=f.before.slice(0,-4)+'AAAA',f=>f.overflow=[{}],f=>f.layout=[{page,state:'image-caption-unplaced'}],f=>f.rows=[{rowId:0,source:'wrong',translation:'錯',memberOrdinals:[0],boxes:[[0,0,1,1]]}]]){
  const f=structuredClone(record);mutate(f);assert.throws(()=>bindFixture([...fixtureFrames,f]));
 }
 assert.throws(()=>bindFixture([...fixtureFrames,record,record]));
});
test('current target, uncertain reading, PNG mutation, missing selectable rows and wrong geometry refuse completed archive builder',async()=>{
 const wrong=structuredClone(body);wrong.result[0]+='變更';
 const uncertain=structuredClone(image);uncertain.imageReview.uncertain=1;
 const unresolved=structuredClone(body);unresolved.unresolved=body.lines.map((_,i)=>i===0);
 assert.equal(await createBundledCompletedVisualFrameRecord({...args,body:wrong}),null);
 assert.equal(await createBundledCompletedVisualFrameRecord({...args,image:uncertain}),null);
 assert.equal(await createBundledCompletedVisualFrameRecord({...args,body:unresolved}),null);
 assert.equal(completedVisualFrameReadingStamp(uncertain,{image:true}),null);
 assert.equal(await createBundledCompletedVisualFrameRecord({...args,geometry:{...geometry,rotation:90}}),null);
 const wrongPng=args.after.slice();wrongPng[wrongPng.length-5]^=1;
 assert.equal(await createBundledCompletedVisualFrameRecord({...args,after:wrongPng}),null);
 assert.equal(await createBundledCompletedVisualFrameRecord({...args,after:args.before}),null,'unchanged actual pixels do not qualify translated page');
 const partial=await createBundledCompletedVisualFrameRecord({...args,rows:[]});assert.ok(partial);assert.equal(validateCompletedVisualFrameRecord(partial,p).rows,null);
 const rows=body.lines.map((source,i)=>({rowId:i,source,translation:body.result[i],memberOrdinals:[i],boxes:[[1,1,3,3]]}));
 const rowRecord=await createBundledCompletedVisualFrameRecord({...args,rows});assert.ok(rowRecord);assert.deepEqual(validateCompletedVisualFrameRecord(rowRecord,p).rows,rows);
 const incomplete=await createBundledCompletedVisualFrameRecord({...args,rows:rows.slice(1)});assert.ok(incomplete);assert.equal(validateCompletedVisualFrameRecord(incomplete,p).rows,null);
 const literal=rows.find(r=>r.translation===r.source);
 if(literal){delete literal.memberOrdinals;const r=await createBundledCompletedVisualFrameRecord({...args,rows});assert.ok(r);assert.deepEqual(r.rows.find(x=>x.rowId===literal.rowId).memberOrdinals,[literal.rowId]);}
 rows[0].boxes[0][2]=99;assert.equal(await createBundledCompletedVisualFrameRecord({...args,rows}),null);
});
async function fixtureReader(installedFrames){
 // Execute the unchanged actual private module implementation against a
 // test-only installed module binding. Nothing is added to the product JSON.
 const source=await readFile(new URL('../src/reviewed-results-pack.mjs',import.meta.url),'utf8');
 const installed=source.slice(source.indexOf('const retainedImageEvidence='),source.indexOf('export function retainedInstalledBodySource')).replace(/\bexport (?=(?:async )?function)/gu,'');
 const code=source.slice(source.indexOf('const installedFrameLists='),source.indexOf("import {verifiedCanonicalPublicSourceOrigin}")).replace(/\bexport (?=(?:async )?function)/gu,'')+'\n'+source.slice(source.indexOf("const completedSchema=")).replace(/\bexport (?=(?:async )?function)/gu,'');
 return new Function('installedDraftPacks','installedDraftFrames','readReceipt','exportImageReceipt','projectRetainedDraftAlignment','matchesCanonicalPublicRawOrigin','verifiedCanonicalPublicSourceOrigin','publishedReviewedResults','digest','equalReviewedFixedBytes','validateInstalledImageReadingCorrections','validateInstalledBodyReadingAmendments','validateInstalledVisualSourceReview','validateInstalledPartialVisualSourceReview','validateInstalledWordmarkCaptionReview','readRetainedOxsCombinedPage','retainedOxsCombinedFrameMatches','readRetainedSearchablePage','retainedSearchableFrameMatches','readRetainedSearchableFrameProof','readRetainedOxsCombinedFrameProof','readOrdinaryArchiveProjectedGroups','ordinaryArchiveFrameRowMatches','cloneCurrentOrdinaryArchiveProjection','readRetainedGraphicSearchRows','hasExactAuthoredTailVariant','readExactAuthoredTailVariant','exactAuthoredTailPages','projectCurrentSourceScreenToolbar','isAuditOnlyIncompleteUICInstitutionFrame','isAuditOnlyIncompleteFo13FigureFrame','readCurrentUICInstitutionEditionPage','currentRitExitRevision','currentRitExitSourceOwnerMatches','retiredRitExitVisualFrame','cloneCurrentOrdinaryArchiveProjectionWithSingletonEdits','readCurrentRaisedMarkSourceVariant','currentAuthoredInlineFrameRevisions','currentAuthoredInlineSourceScope','retiredAuthoredInlineVisualFrame','currentFo13Page4SourceOwnerMatches','currentFo13FigureBodyRepairs','splitCurrentRitInstalledWholeOwner','currentFo07Step27Revision','currentFo07Step27SourceOwnerMatches','retiredFo07Step27VisualFrame',installed+'\n'+code+'\nreturn {readEarlyBundledDraft,readBundledCompletedVisualFrame,captureInstalledCompletedVisualFrame};')(fixturePacks,installedFrames,readReceipt,exportImageReceipt,projectRetainedDraftAlignment,matchesCanonicalPublicRawOrigin,verifiedCanonicalPublicSourceOrigin,[],/^[a-f0-9]{64}$/u,equalReviewedFixedBytes,validateInstalledImageReadingCorrections,validateInstalledBodyReadingAmendments,validateInstalledVisualSourceReview,validateInstalledPartialVisualSourceReview,validateInstalledWordmarkCaptionReview,readRetainedOxsCombinedPage,retainedOxsCombinedFrameMatches,readRetainedSearchablePage,retainedSearchableFrameMatches,readRetainedSearchableFrameProof,readRetainedOxsCombinedFrameProof,readOrdinaryArchiveProjectedGroups,ordinaryArchiveFrameRowMatches,cloneCurrentOrdinaryArchiveProjection,readRetainedGraphicSearchRows,hasExactAuthoredTailVariant,readExactAuthoredTailVariant,exactAuthoredTailPages,projectCurrentSourceScreenToolbar,isAuditOnlyIncompleteUICInstitutionFrame,isAuditOnlyIncompleteFo13FigureFrame,readCurrentUICInstitutionEditionPage,currentRitExitRevision,currentRitExitSourceOwnerMatches,retiredRitExitVisualFrame,cloneCurrentOrdinaryArchiveProjectionWithSingletonEdits,readCurrentRaisedMarkSourceVariant,currentAuthoredInlineFrameRevisions,currentAuthoredInlineSourceScope,retiredAuthoredInlineVisualFrame,currentFo13Page4SourceOwnerMatches,currentFo13FigureBodyRepairs,splitCurrentRitInstalledWholeOwner,currentFo07Step27Revision,currentFo07Step27SourceOwnerMatches,retiredFo07Step27VisualFrame);
}
test('private installed reader refuses forged prior/caller supplied frames; exact current runtime decoded receipt invalidates on modified inputs',async()=>{
 assert.equal(await readBundledCompletedVisualFrame({completedFramePages:[page]},page,{current:()=>true}),null);
 const untrusted=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe,frames:[...frames,record]});
 assert.equal(await readBundledCompletedVisualFrame(untrusted,page,{current:()=>true}),null);
 const reader=await fixtureReader([...fixtureFrames,record]);
 const prior=reader.readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe});assert.deepEqual(prior.completedFramePages,[page]);
 let active=true;const r=await reader.readBundledCompletedVisualFrame(prior,page,{current:()=>active});assert.ok(r?.current());assert.equal(r.paintAuthority,false);assert.equal(r.saveAuthority,false);assert.equal(H(r.after),record.afterSHA);assert.equal(r.rows,null);
 const liveBody=structuredClone(body),liveImage=structuredClone(image);const other=await reader.readBundledCompletedVisualFrame(prior,page,{current:()=>true,body:liveBody,image:liveImage,geometry});assert.ok(other?.current());
 liveBody.result[0]+='變更';assert.equal(other.current(),false);
 liveBody.result[0]=body.result[0];assert.equal(other.current(),false,'ABA does not revive rejected frame');
 r.after[10]^=1;assert.equal(r.current(),false);
 active=false;assert.equal(await reader.readBundledCompletedVisualFrame(prior,page,{current:()=>active}),null);
 assert.equal(await reader.readBundledCompletedVisualFrame({...prior},page,{current:()=>true}),null);
 assert.equal(await reader.readBundledCompletedVisualFrame(prior,1,{current:()=>true}),null);
 const local=await reader.captureInstalledCompletedVisualFrame(prior,{...args,pack:{rawSHA:'forged ignored'},packageSHA:null,localCapture:true,current:()=>true});
 assert.ok(local);assert.equal(local.edition,p.rawSHA);assert.equal(local.packageSHA,null);assert.equal(local.localCapture,true);
 assert.equal(validateCompletedVisualFrameRecord(local,p),null);assert.ok(validateCompletedVisualFrameRecord(local,p,{allowLocalCapture:true}));
 assert.throws(()=>bindFixture([...fixtureFrames,local],p.recipe));
 assert.equal(await reader.captureInstalledCompletedVisualFrame({...prior},{...args,current:()=>true}),null);
 assert.equal(await captureInstalledCompletedVisualFrame(untrusted,{...args,current:()=>true}),null);
 const sparseReader=await fixtureReader(fixtureFrames),sparsePrior=sparseReader.readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe});
 assert.ok(sparsePrior);assert.equal(sparsePrior.completedFramePages,undefined);assert.equal(await sparseReader.readBundledCompletedVisualFrame(sparsePrior,1,{current:()=>true}),null,'legacy v1 is never promoted to complete visual authority');
 assert.ok(await sparseReader.captureInstalledCompletedVisualFrame(sparsePrior,{...args,packageSHA:null,localCapture:true,current:()=>true}),'installed prior also archives first locally captured complete page before any v2 exists');
});

test('normal Save can reuse one exact installed completed page without granting native authority or rendering missing pages',async()=>{
 const scopeSource=await readFile(new URL('../src/pdf-preview-scope.mjs',import.meta.url),'utf8');
 const start=scopeSource.indexOf('export async function captureBundledVisualDraftFrameForSave('),end=scopeSource.indexOf('export async function capturePdfVisualDraftFrameForSave(',start);
 assert.ok(start>=0&&end>start,'normal Save has a dedicated current installed completed-frame lease');
 const rows=body.lines.map((source,i)=>({rowId:i,source,translation:body.result[i],memberOrdinals:[i],boxes:[[1,1,3,3]]}));
 const complete=await createBundledCompletedVisualFrameRecord({...args,rows});assert.ok(complete);
 const reader=await fixtureReader([...fixtureFrames,complete]);
 const prior=reader.readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe});
 const doc={fileDigest:p.rawSHA,sections:structuredClone(p.nativeSkeleton)},job={doc,file:{size:p.rawBytes},sections:structuredClone(prior.body),imageSections:structuredClone(prior.images),bundledDraftPrior:prior,bundledDraftRevision:prior.revision,reviewedPackCheck:'draft',repairs:[],glossary:'terms'};
 const reservation={},guard={},leases=new WeakMap(),activePreviewExports=new Set();let live=true,drained=true,reads=0;
 leases.set(reservation,{job,doc,reservation:guard,current:()=>live,drained:()=>drained});
 const {capturePdfPageRenderGeneration}=await import('../src/pdf-preview-scope.mjs');
 const get=new Function('draftSaveLeases','savePreviewReservation','activePreviewExports','capturePdfPageRenderGeneration','readBundledCompletedVisualFrame','sealCapturedVisualDraftFrame',scopeSource.slice(start,end).replace(/^export /u,'')+'return captureBundledVisualDraftFrameForSave;')(leases,guard,activePreviewExports,capturePdfPageRenderGeneration,(...x)=>{reads++;return reader.readBundledCompletedVisualFrame(...x);},Object.freeze);
 const opts={job,page,reservation,figureRevision:()=>['terms'],workCurrent:()=>live,protectedSourcePages:[]};
 assert.equal(await get({...opts,page:1}),null);assert.equal(reads,0);
 assert.equal(await get({...opts,protectedSourcePages:[page]}),null);assert.equal(reads,0);
 drained=false;assert.equal(await get(opts),null);drained=true;assert.equal(reads,0);
 const f=await get(opts);assert.ok(f?.current());assert.equal(f.sourceSHA,p.rawSHA);assert.equal(f.saveVerified,false);assert.equal(f.sourceOnly,true);assert.equal(f.reusedCurrentPreview,true);assert.equal(f.reusedArchive,true);assert.equal(f.paintAuthority,false);assert.equal(f.saveAuthority,false);
 assert.equal(H(f.png),complete.afterSHA);assert.equal(H(f.originalPNG),complete.beforeSHA);assert.deepEqual(f.rows,rows);
 live=false;assert.equal(f.current(),false);live=true;assert.equal(f.current(),false);
 const oldSize=job.file.size;job.file.size++;assert.equal(await get(opts),null);job.file.size=oldSize;
 const box=doc.sections[page-1].view.viewBox;box[2]++;assert.equal(await get(opts),null);box[2]--;
 const wrong=job.sections[page-1].result[0];job.sections[page-1].result[0]+='變更';assert.equal(await get(opts),null);job.sections[page-1].result[0]=wrong;
 const second=await get(opts);assert.ok(second?.current());second.png[10]^=1;assert.equal(second.current(),false);
});

test('Fo13 five current visual-only pages retain actual source readings, exact stale figure page refuses active reuse',async()=>{
 const pack=packs.find(p=>p.id==='foamtec-13'),prior=readEarlyBundledDraft({sha:pack.rawSHA,bytes:pack.rawBytes,recipe:pack.recipe});
 assert.deepEqual([...prior.completedFramePages].sort((a,b)=>a-b),[1,2,5,6]);
 assert.equal(await readBundledCompletedVisualFrame(prior,3,{current:()=>true}),null);const retired=frames.find(f=>f.edition===pack.rawSHA&&f.page===3&&isAuditOnlyIncompleteFo13FigureFrame(f));assert.ok(retired);assert.ok(isAuditOnlyIncompleteFo13FigureFrame(retired,H(JSON.stringify(retired))));assert.equal(isAuditOnlyIncompleteFo13FigureFrame({...retired,page:4},H(JSON.stringify(retired))),false);
 const page=5,frame=frames.find(f=>f.schema==='public-draft-page-frame-v1'&&f.edition===pack.rawSHA&&f.page===page);
 assert.ok(frame);const v=validateCompletedVisualFrameRecord(frame,pack);
 assert.equal(v.rows.length,22);assert.equal(v.rows[8].translation,'最後使用 N2 氮氣槍對 RPS 單元的入口與出口吹氣約 3-5 分鐘，確保徹底乾燥。');
 assert.equal(v.rows[20].source,'RPS');assert.equal(v.rows[20].translation,'RPS');assert.deepEqual(v.rows[20].boxes,[[263,551,288,568]]);
 const record=JSON.parse(frame.layout.find(x=>x.kind==='actual-output-readback-local-repair').reason);
 assert.equal(record.nativeGeometryRecovered,false);assert.equal(record.changedOutsideOwnedUnion,0);assert.equal(record.literalInkPixelsUnchanged,159);assert.equal(record.searchRows,22);
 assert.equal(record.correctedAfterSHA,H(v.after));assert.equal(record.originalBeforeSHA,H(v.before));assert.equal(record.originalSourceSHA,pack.rawSHA);
 for(const page of [1,2,5,6]){const f=await readBundledCompletedVisualFrame(prior,page,{current:()=>true});assert.ok(f?.current());assert.ok(f.rows.every(r=>r.translation.trim()));assert.equal(f.paintAuthority,false);assert.equal(f.saveAuthority,false);}
});

test('six installed real Fo08 page snapshots compose once per current page, preserving all PDF page bytes and searchable text',async()=>{
 const {captureBundledVisualDraftFrameForSave,reservePdfPreviewForSave,isCapturedVisualDraftFrame}=await import('../src/pdf-preview-scope.mjs');
 const {captureDocumentRenderGeneration}=await import('../src/current-render-generation.mjs');
 const {composeCurrentVisualDraftPdf}=await import('../src/visual-draft-pdf.mjs');
 const {PDFDocument,PDFName}=await import('pdf-lib');
 const {getDocument,VerbosityLevel}=await import('pdfjs-dist/legacy/build/pdf.mjs');
 const pack=packs.find(p=>p.id==='foamtec-08'),prior=readEarlyBundledDraft({sha:pack.rawSHA,bytes:pack.rawBytes,recipe:pack.recipe});
 const doc={fileDigest:pack.rawSHA,renderComparison(){throw Error('completed snapshots must not render');},sections:structuredClone(pack.nativeSkeleton)},job={doc,file:{size:pack.rawBytes},sections:structuredClone(prior.body),imageSections:structuredClone(prior.images),bundledDraftPrior:prior,bundledDraftRevision:prior.revision,reviewedPackCheck:'draft',repairs:[],glossary:'terms'};
 const generation=captureDocumentRenderGeneration(job,()=>['terms']);assert.ok(generation);let checks=0,active=true;const workCurrent=()=>{checks++;return active&&generation.current();};
 const reservation=reservePdfPreviewForSave(job,{current:workCurrent},workCurrent);assert.ok(reservation);assert.equal(await reservation.ready(),true);
 try{
  const all=[];for(let page=1;page<=6;page++){const f=await captureBundledVisualDraftFrameForSave({job,page,reservation,workCurrent,figureRevision:()=>['terms'],protectedSourcePages:[]});assert.ok(f?.current(),`real installed page ${page}`);assert.equal(isCapturedVisualDraftFrame(f),true);all.push(f);}
  const args={sourceSHA:pack.rawSHA,current:workCurrent};
  const run=async f=>{checks=0;const start=performance.now();const result=await composeCurrentVisualDraftPdf({...args,frames:f});return {result,checks,ms:performance.now()-start};};
  // A plain copy has no private capture authority; it must still run the
  // legacy all-frame boundary guard. Existing actual frame bytes only.
  const generic=all.map(f=>({...f}));assert.equal(generic.some(isCapturedVisualDraftFrame),false);
  const a=await run(generic),b=await run(all);assert.ok(a.result&&b.result);assert.ok(b.checks<a.checks*.6,`${a.checks}→${b.checks}`);assert.equal(a.result.selectableRows,b.result.selectableRows);assert.equal(b.result.pageCount,6);
  const graph=async result=>{const pdf=await PDFDocument.load(result.bytes,{updateMetadata:false});const task=getDocument({data:new Uint8Array(result.bytes),verbosity:VerbosityLevel.ERRORS}),text=await task.promise;try{const out=[];for(let i=0;i<6;i++){const p=pdf.getPage(i),images=p.node.Resources().lookup(PDFName.of('XObject'));const image=images.entries().map(([,ref])=>pdf.context.lookup(ref));out.push({size:p.getSize(),rotation:p.getRotation().angle,images:image.map(x=>H(x.getContents())),text:(await(await text.getPage(i+1)).getTextContent()).items.map(x=>x.str).join('')});}return out;}finally{await task.destroy();}};
  assert.deepEqual(await graph(a.result),await graph(b.result));
  console.log(`actual six captured frames: legacy ${a.ms.toFixed(1)}ms/${a.checks} guard calls, scoped ${b.ms.toFixed(1)}ms/${b.checks}; all six embedded image streams and text exact`);
  // A changed previously completed page must still refuse publication at
  // final all-frame check, even while a different frame is being embedded.
  all[0].png[10]^=1;assert.equal(await composeCurrentVisualDraftPdf({...args,frames:all}),null);all[0].png[10]^=1;assert.equal(all[0].current(),false);
 }finally{reservation.release();}
});

test('complete visual archive keeps source-owner metadata from the captured frame, not native Save authority',async()=>{
 const label={page,state:'ocr-image-text-replaced',source:'Accept',translation:'確認',sourceFragmentOnly:true,sourceRowOrdinal:1,fragmentIndex:0,sourceControlRole:'enabled-toolbar-control',sourceBox:[1,1,3,2],anchor:[0,0,10,8],box:[1,1,5,2],tightMask:true,previewDraft:true,sourceMaskPixels:3,semanticApproved:false,saveVerified:false};
 const local=await createBundledCompletedVisualFrameRecord({...args,layout:[label]});assert.ok(local,'the source-only layout snapshot may be retained');assert.deepEqual(validateCompletedVisualFrameRecord(local,p).layout,[label]);assert.equal(local.paintAuthority,false);assert.equal(local.saveAuthority,false);
 for(const bad of [{...label,saveVerified:true},{...label,semanticApproved:true},{...label,anchor:[1,2,3]},{...label,sourceRowOrdinal:-1},{...label,sourceMaskPixels:0},{...label,state:'image-caption-unplaced'}])assert.equal(await createBundledCompletedVisualFrameRecord({...args,layout:[bad]}),null);
});

test('source-owned frame metadata admits real geometry above old member-box and metadata limits, rejects foreign coordinates and Save grants',async()=>{
 const boxes=Array.from({length:65},(_,i)=>[i/5,0,i/5+.1,1]),rows=[{rowId:0,source:body.lines[0],translation:body.result[0],memberOrdinals:[0],boxes}],layout=Array.from({length:8001},(_,i)=>({page,state:'adjusted',fragmentIndex:i,source:'x'.repeat(i===0?100001:1)}));
 const f=await createBundledCompletedVisualFrameRecord({...args,rows,layout});assert.ok(f);assert.equal(validateCompletedVisualFrameRecord(f,p).layout.length,8001);
 const wrong=structuredClone(f);wrong.rows[0].boxes[64][2]=f.width+1;assert.equal(validateCompletedVisualFrameRecord(wrong,p),null);
 const forged=structuredClone(f);forged.layout[8000].saveVerified=true;assert.equal(validateCompletedVisualFrameRecord(forged,p),null);
});

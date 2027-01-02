import {readReviewedOriginalRasterPartitionLabel} from '../src/reviewed-original-raster-partition-source.mjs';
import {currentReviewedPublicGraphicTarget} from '../src/current-public-graphic-target.mjs';
import {sealImmediateGraphicReading,readImmediateGraphicReading} from '../src/upload-coverage.mjs';
import {clearNativeDecorationOnlyImageReview,noConfirmedImageText} from '../src/image-review.mjs';
import {readRetrospectiveReviewedPhotoDisposition} from '../src/retrospective-photo-reading.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {takeHeldConfirmationRecord,takeOwnerContinuationRecord} from '../src/ocr-coverage.mjs';
import {readPublicImageOcrObservations} from '../src/public-image-ocr-observations.mjs';
import {publicImageReadingCatalog,publicImageReadingGroups,publicGraphicHeldRegions,publicImageProtectedContexts,publicGraphicSourceUnknown} from '../src/public-technical-image-reading-catalog.mjs';
import {bulkImageClaimsAt,graphicSourceUnknownAt,recoverBulkPublicImageReadings,bulkPublicImageReading,revalidateBulkImageSection,verifiedBulkSavedReadings,protectUnverifiedBulkImageLabels} from '../src/public-technical-image-bulk.mjs';
import {reviewedImageOwnerClaims,publicTechnicalControlPaintBlocked,publicTechnicalImageClaim,publicTechnicalImageClaims} from '../src/public-technical-image-claim.mjs';
import {reviewedCompositedSourceClaims,verifiedCompositedWitness,exactAlphaCompositedRegion} from '../src/public-composited-source-reader.mjs';
import {publicCompositedSourceGroups} from '../src/public-composited-source-claims.mjs';
import {nativeImageReadingRegionClear,exactReviewedImageOwnerClaim} from '../src/reviewed-image-owner-canonical.mjs';
import {holdPublicTechnicalImageSection} from '../src/public-technical-image.mjs';
import {readReceipt,makeWorkspace,readWorkspace} from '../src/workspace.mjs';
const H=x=>createHash('sha256').update(x).digest('hex');
test('exact independent 75 selected readings, thirteen complete groups, three unknown only and no bulk paint admission',()=>{
 assert.equal(publicImageReadingCatalog.length,75);assert.equal(new Set(publicImageReadingCatalog.map(c=>c.document)).size,13);
 assert.deepEqual(publicImageReadingGroups,{'uic-form-fields':4,'yale-stylus-safety-diagram':5,'fo22-package':1,'p3-status-and-selector':9,'p1-monitor':14,'fo33-concentration':1,'pecvd-control-status':6,'pecvd-atomic-table':5,'pecvd-full-menu':6,'yale-scan-composited':2,'oxs-lockout-composited':1,'oxs-package-composited':2,'teos-hotbox-strips':1});
 assert.equal(publicGraphicSourceUnknown.reduce((n,x)=>n+x[2],0),3);assert.equal(publicGraphicHeldRegions.length,2);
 for(const c of publicImageReadingCatalog){
  assert.equal(H(c.source),c.sourceSHA);assert.equal(H(c.target),c.targetSHA);
  assert.equal(Object.isFrozen(c),true);assert.equal(Object.isFrozen(c.sourceReadingBox),true);
  assert.equal(c.compactPaint,undefined);assert.ok((c.proofKind?reviewedCompositedSourceClaims(c.edition):reviewedImageOwnerClaims(c.edition)).some(x=>x.sourceGeometrySHA===c.sourceGeometrySHA&&x.regionRGBAsha===c.regionRGBAsha));if(c.proofKind)assert.ok(!reviewedImageOwnerClaims(c.edition).some(x=>x.regionRGBAsha===c.regionRGBAsha));
  assert.ok(publicTechnicalControlPaintBlocked(c.edition,c.page,c.rotation,c.sourceReadingBox));
  assert.equal(publicTechnicalControlPaintBlocked('0'.repeat(64),c.page,c.rotation,c.sourceReadingBox),false);
 }
 for(const [e,p,b] of [...publicGraphicHeldRegions,...publicImageProtectedContexts])assert.ok(publicTechnicalControlPaintBlocked(e,p,0,b));
});
test('generic caller cannot mint source-only readings: both missing and forged group proof hold all members',()=>{
 for(const group of Object.keys(publicImageReadingGroups)){
  const claims=publicImageReadingCatalog.filter(c=>c.group===group),{edition,page,rotation}=claims[0];
  const pageClaims=bulkImageClaimsAt(edition,page,rotation);assert.equal(pageClaims.filter(c=>c.group===group).length,claims.length);
  const originals=claims.map(c=>({text:c.source,box:c.sourceReadingBox.slice(),figure:c.anchor.slice(),confidence:99,kind:'label'}));
  const other={text:'Other',box:[10,10,20,20],figure:[0,0,30,30],confidence:99,kind:'label'};
  for(const fake of [null,{},new Map(claims.map(c=>[c,c])),{proofs:claims}]){
   const r=recoverBulkPublicImageReadings(fake,[...originals,other],edition,page,rotation);
   assert.equal(r.entries.length,0);assert.equal(r.held,pageClaims.length);
   assert.equal(r.labels.at(-1),other);assert.ok(r.labels.slice(0,-1).every(x=>x.confidence===0&&x.readingOnly));
   assert.equal(bulkPublicImageReading(fake,{text:claims[0].source,readingOnly:true,publicBulkImageSource:true}),null);
  }
  assert.ok(originals.every(x=>x.confidence===99),'never mutate original OCR records');
  const ambiguous={text:claims[0].source,confidence:99,kind:'label'};const protectedRow=protectUnverifiedBulkImageLabels([ambiguous],edition,page,rotation)[0];assert.ok(protectedRow.bulkImageSourceHeld&&protectedRow.readingOnly&&protectedRow.confidence===0);
 }
});
test('unverified saved group invalidates all source markers, preserves disjoint placement and reports unknown without minting authority',async()=>{
 const c=publicImageReadingCatalog.find(c=>c.group==='uic-form-fields'),claims=bulkImageClaimsAt(c.edition,c.page,c.rotation);
 const section={label:'PDF 第 '+c.page+' 頁 · 圖片辨識待校（5 段）',lines:[...claims.map(c=>c.source),'Other'],result:[...claims.map(c=>c.target),'其他'],review:true,caution:false,
 publicImageSourceReadings:claims.map((c,i)=>({i,owner:c.rgbaSHA,box:c.sourceReadingBox.slice()})),labelBoxes:[{i:4,box:[10,10,20,20],figure:[0,0,30,30]}],imageReview:{images:1,labels:5,uncertain:0,untranslated:0,unplaced:4}};
 const r=revalidateBulkImageSection({},section,c.edition,c.page,c.rotation);
 assert.deepEqual(r.result,[...claims.map(c=>c.source),'其他']);assert.deepEqual(r.publicImageSourceReadings,[]);assert.deepEqual(r.labelBoxes,section.labelBoxes);
 assert.equal(r.imageReview.graphicSourceUnknown,claims.length+graphicSourceUnknownAt(c.edition,c.page));
 assert.equal(r.imageReview.untranslated,4);assert.equal(r.imageReview.unplaced,0);assert.deepEqual(r.unresolved,[true,true,true,true,false]);
 assert.deepEqual(revalidateBulkImageSection({},r,c.edition,c.page,c.rotation).imageReview,r.imageReview,'repeat failure must not double count');
 assert.equal(verifiedBulkSavedReadings({},section,c.edition,c.page,c.rotation).length,0);
 assert.deepEqual(section.result,[...claims.map(c=>c.target),'其他']);
 assert.equal(readReceipt([r])[0].imageReview.graphicSourceUnknown,r.imageReview.graphicSourceUnknown);
 const file=new File(['invented original bytes'],'invented.pdf',{type:'application/pdf'});
 const snapshot=await makeWorkspace([{file,sections:[],glossary:'',imageSections:[r],imageGlossary:'',repairs:[]}],'','auto');
 assert.equal((await readWorkspace(snapshot)).jobs[0].imageSections[0].imageReview.graphicSourceUnknown,r.imageReview.graphicSourceUnknown);
});

test('foreign saved source marker in an affected native group cannot leave an unapproved target or resolved flag',()=>{
 const c=publicImageReadingCatalog.find(c=>c.group==='uic-form-fields');
 const section={label:'PDF 第 '+c.page+' 頁 · 圖片辨識待校（2 段）',lines:['Different printed source','Other'],result:['不明譯文','其他'],unresolved:[false,false],review:true,caution:false,
 publicImageSourceReadings:[{i:0,owner:'a'.repeat(64),box:c.sourceReadingBox.slice()}],labelBoxes:[{i:1,box:[10,10,20,20],figure:[0,0,30,30]}],imageReview:{images:1,labels:2,uncertain:0,untranslated:0,unplaced:1}};
 const r=revalidateBulkImageSection({},section,c.edition,c.page,c.rotation);
 assert.deepEqual(r.result,['Different printed source','其他']);assert.deepEqual(r.unresolved,[true,false]);assert.deepEqual(r.publicImageSourceReadings,[]);
 assert.deepEqual(r.labelBoxes,section.labelBoxes);assert.equal(r.imageReview.untranslated,1);assert.equal(r.imageReview.unplaced,0);
 assert.equal(section.result[0],'不明譯文','historical input stays unmodified');
});

test('actual fresh held OCR loop exits as source-only unresolved before generic model, lookup, placement or learning',async()=>{
 const raw=await (await import('node:fs/promises')).readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
 const start=raw.indexOf('for(const x of data.labels){',raw.indexOf('async function translateImages(')),end=raw.indexOf('          const learned=canonicalMiraWipeReading',start);
 const guardStart=raw.indexOf('const confirmationRecord=data,confirmationCurrent=takeHeldConfirmationRecord(data),',raw.indexOf('async function translateImages('));
 const guardEnd=raw.indexOf('if(confirmationCurrent&&(data.savedSection',guardStart);
 assert.ok(guardStart>0&&guardEnd>guardStart&&start>guardEnd&&end>start);
 const actual=raw.slice(guardStart,guardEnd)+raw.slice(start,end)+'throw Error("held source reached generic fallback"); }';
 const lines=[],result=[],unresolved=[],hints=[],labelBoxes=[],publicImageSourceReadings=[],publicImageOcrObservations=[],observations=[];
 const none=()=>null,fail=()=>{throw Error('held source reached ordinary provider or source authority');};
 const run=new (Object.getPrototypeOf(async function(){}).constructor)('data','stopped','bulkPublicImageReading','bulkToken','bulkLive','publicTechnicalImageTarget','publicImageToken','publicImageLive','lines','result','unresolved','publicImageSourceReadings','publicImageOcrObservations','hints','labelBoxes','observations','takeHeldConfirmationRecord','takeOwnerContinuationRecord','sealImmediateGraphicReading','readImmediateGraphicReading','readReviewedOriginalRasterPartitionLabel',
  'const bulkRecovery={},publicImageRecovery=null,fragmentIntake=null,focus=false,syntheticPublic=false,index=1,coverageDoc=null,coverageContext=null,ocrContext=null;'+raw.slice(raw.indexOf('const figureCompared=new Map();'),raw.indexOf('const figurePrepared=new Map();',raw.indexOf('const figureCompared=new Map();')))+'let untranslated=0, unplaced=0, sourceObservationUncertain=0;'+actual+';return {untranslated,unplaced,sourceObservationUncertain};');
 assert.deepEqual(await run({labels:[{text:'uncertain printed source',bulkImageSourceHeld:true}]},()=>false,none,null,()=>false,fail,null,fail,lines,result,unresolved,publicImageSourceReadings,publicImageOcrObservations,hints,labelBoxes,observations,takeHeldConfirmationRecord,takeOwnerContinuationRecord,sealImmediateGraphicReading,readImmediateGraphicReading,readReviewedOriginalRasterPartitionLabel),{untranslated:1,unplaced:0,sourceObservationUncertain:0});
 assert.deepEqual(lines,['uncertain printed source']);assert.deepEqual(result,lines);assert.deepEqual(unresolved,[true]);assert.deepEqual(hints,[]);assert.deepEqual(labelBoxes,[]);assert.deepEqual(publicImageSourceReadings,[]);assert.deepEqual(observations,[{ordinal:0,source:'uncertain printed source',target:'uncertain printed source',ownerBound:false,placement:'reading-only',unresolved:true}]);
 assert.deepEqual(await run({labels:[{text:'Susten Control Screen',bulkImageSourceHeld:true,bulkImageObservationHeld:true}]},()=>false,none,null,()=>false,fail,null,fail,lines,result,unresolved,publicImageSourceReadings,publicImageOcrObservations,hints,labelBoxes,observations,takeHeldConfirmationRecord,takeOwnerContinuationRecord,sealImmediateGraphicReading,readImmediateGraphicReading,readReviewedOriginalRasterPartitionLabel),{untranslated:0,unplaced:0,sourceObservationUncertain:1});
 assert.deepEqual(publicImageOcrObservations,[1]);assert.deepEqual(lines,['uncertain printed source','Susten Control Screen']);assert.deepEqual(result,lines);assert.deepEqual(unresolved,[true,true]);assert.deepEqual(hints,[]);assert.deepEqual(labelBoxes,[]);assert.deepEqual(publicImageSourceReadings,[]);
 await assert.rejects(run({labels:[{text:'uncertain printed source',bulkImageSourceHeld:true}],labelConfirmation:{state:'confirmed'}},()=>false,none,null,()=>false,fail,null,fail,lines,result,unresolved,publicImageSourceReadings,publicImageOcrObservations,hints,labelBoxes,observations,takeHeldConfirmationRecord,takeOwnerContinuationRecord,sealImmediateGraphicReading,readImmediateGraphicReading,readReviewedOriginalRasterPartitionLabel),/原始圖字辨識範圍或用語已變動/u);
 await assert.rejects(run({labels:[{text:'uncertain printed source',bulkImageSourceHeld:true}],sourceCoverage:{ownerContinuation:{completed:1}}},()=>false,none,null,()=>false,fail,null,fail,lines,result,unresolved,publicImageSourceReadings,publicImageOcrObservations,hints,labelBoxes,observations,takeHeldConfirmationRecord,takeOwnerContinuationRecord,sealImmediateGraphicReading,readImmediateGraphicReading,readReviewedOriginalRasterPartitionLabel),/原始圖字辨識範圍或用語已變動/u);
 assert.equal(lines.length,2,'unbound claimed confirmation must not append a held or generic reading');
 assert.match(raw,/const uncertainRows=\(counts\.lowConfidence\?\?0\)\+retainedVectorLowConfidence\+\(counts\.unverified\?\?0\)\+sourceObservationUncertain/);
});

test('actual saved mixed Yale page revalidates single FOCUS and bulk ELEV independently with one original worker proof',async()=>{
 const raw=await (await import('node:fs/promises')).readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
 const start=raw.indexOf('async function revalidatePublicImageSaved('),end=raw.indexOf('async function scanImageRange(',start);
 const calls=[],token={},job={file:new File(['synthetic'],'fixture.pdf'),doc:{preparePublicTechnicalImageSource:async()=>{calls.push('worker');return token;}}};
 let current=true,singleApproved=true,override=false;
 const bindings={clearNativeDecorationOnlyImageReview,noConfirmedImageText,readRetrospectiveReviewedPhotoDisposition,bulkClaimAt:()=>[{source:'ELEV'}],isPublicTechnicalImagePage:()=>true,graphicSourceUnknownAt:()=>0,
  bulkSourceFence:()=>({current:()=>current,document:job.doc,edition:'edition',rotation:0,overridden:()=>false}),
  publicTechnicalImageOverridden:()=>override,publicTechnicalImageClaimAt:()=>publicTechnicalImageClaims.find(c=>c.source==='FOCUS'),holdPublicTechnicalImageSection,
  revalidateBulkImageSection:(proof,section)=>{calls.push(['bulk',proof===token]);return {...section,bulk:proof===token};},
  revalidatePublicTechnicalImageSection:(proof,section)=>{calls.push(['single',proof===token]);return singleApproved?{...section,single:proof===token}:null;}};
 const actual=new Function(...Object.keys(bindings),raw.slice(start,end)+'return revalidatePublicImageSaved;')(...Object.values(bindings));
 assert.deepEqual(await actual(job,5,{},new Map()),{bulk:true,single:true});assert.deepEqual(calls,['worker',['bulk',true],['single',true]]);
 calls.length=0;singleApproved=false;
 assert.deepEqual(await actual(job,5,{},new Map()),{bulk:true});assert.equal(job.publicTechnicalImagePending.has(5),true);assert.deepEqual(calls,['worker',['bulk',true],['single',true]]);
 calls.length=0;current=false;
 assert.deepEqual(await actual(job,5,{},new Map()),{bulk:false});assert.equal(job.publicTechnicalImagePending.has(5),true);assert.deepEqual(calls,[['bulk',false]]);
});

test('actual legacy LEVEL saved override and failed source fence remove only affected reading and paint authority',async()=>{
 const raw=await (await import('node:fs/promises')).readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
 const start=raw.indexOf('async function revalidatePublicImageSaved('),end=raw.indexOf('async function scanImageRange(',start);
 const c=publicTechnicalImageClaims.find(c=>c.source==='LEVEL'),section={label:'PDF 第 6 頁 · 圖片辨識待校（2 段）',lines:[c.source,'Other'],result:[c.target,'其他'],unresolved:[false,false],review:true,caution:false,
  labelBoxes:[{i:1,box:[10,10,20,20],figure:[0,0,30,30]}],publicImageSourceReadings:[{i:0,owner:c.rgbaSHA,box:c.sourceReadingBox.slice()}],imageReview:{images:1,labels:2,uncertain:0,untranslated:0,unplaced:1}};
 const job={file:new File(['synthetic'],'fixture.pdf'),doc:{preparePublicTechnicalImageSource:async()=>{throw Error('no current proof');}}};
 let overridden=true,current=true;
 const bindings={clearNativeDecorationOnlyImageReview,noConfirmedImageText,readRetrospectiveReviewedPhotoDisposition,bulkClaimAt:()=>[],isPublicTechnicalImagePage:()=>true,graphicSourceUnknownAt:()=>0,
  bulkSourceFence:()=>({current:()=>current,document:job.doc,edition:c.edition,rotation:c.rotation,overridden:()=>overridden}),
  publicTechnicalImageOverridden:()=>overridden,publicTechnicalImageClaimAt:()=>c,holdPublicTechnicalImageSection,
  revalidateBulkImageSection:()=>{throw Error('not bulk');},revalidatePublicTechnicalImageSection:()=>null};
 const run=new Function(...Object.keys(bindings),raw.slice(start,end)+'return revalidatePublicImageSaved;')(...Object.values(bindings));
 for(const failed of [false,true]){
  overridden=!failed;current=!failed;
  const r=await run(job,c.page,section,new Map());
  assert.deepEqual(r.result,[c.source,'其他']);assert.deepEqual(r.unresolved,[true,false]);assert.deepEqual(r.publicImageSourceReadings,[]);
  assert.deepEqual(r.labelBoxes,section.labelBoxes);assert.equal(r.imageReview.untranslated,1);assert.equal(r.imageReview.unplaced,0);
  assert.equal(job.publicTechnicalImagePending.has(c.page),failed);
  assert.deepEqual(holdPublicTechnicalImageSection(r,c),r);
 }
 assert.equal(section.result[0],c.target);assert.equal(section.publicImageSourceReadings.length,1);
});

test('actual fresh single FOCUS can append after independent disjoint ELEV source proof, but not foreign or overridden saved markers',async()=>{
 const fs=await import('node:fs/promises'),claim=publicTechnicalImageClaims.find(c=>c.source==='FOCUS'),other=publicImageReadingCatalog.find(c=>c.source==='ELEV'&&c.edition===claim.edition&&c.page===claim.page),token={};
 assert.ok(other);
 // Exact production helper bodies in an isolated unit fixture with two
 // predetermined successful native proof witnesses; no application token mint.
 const readProof=(t,c)=>t===token&&(c===claim||c===other);
 const bulk=(await fs.readFile(new URL('../src/public-technical-image-bulk.mjs',import.meta.url),'utf8')).replace(/^import .*;$/gmu,'').replace(/export /gu,'');
 const revalidated=new Function('currentReviewedPublicGraphicTarget','catalog','groupSizes','publicGraphicSourceUnknown','publicGraphicHeldRegions','publicImageProtectedContexts','readVerifiedPublicImageOwner','readPublicImageOcrObservations',bulk+';return verifiedBulkSavedMarkers;')(currentReviewedPublicGraphicTarget,publicImageReadingCatalog,publicImageReadingGroups,publicGraphicSourceUnknown,publicGraphicHeldRegions,publicImageProtectedContexts,readProof,readPublicImageOcrObservations);
 const single=(await fs.readFile(new URL('../src/public-technical-image.mjs',import.meta.url),'utf8')).replace(/^import .*;$/gmu,'').replace(/^export \{.*\} from .*;$/gmu,'').replace(/export /gu,'');
 const api=new Function('currentReviewedPublicGraphicTarget','publicTechnicalImageClaim','publicTechnicalImageClaims','readVerifiedPublicImageOwner','verifiedBulkSavedMarkers','readPublicImageOcrObservations',single+';return {recoverPublicTechnicalImageLabel,reconcilePublicTechnicalImageAfterFresh};')(currentReviewedPublicGraphicTarget,publicTechnicalImageClaim,publicTechnicalImageClaims,readProof,revalidated,readPublicImageOcrObservations);
 const recovery=api.recoverPublicTechnicalImageLabel(token,[{text:claim.source,box:claim.sourceReadingBox,figure:claim.anchor}],claim);
 assert.ok(recovery.matchedOriginal);
 const old={label:'PDF 第 5 頁 · 圖片辨識待校（1 段）',lines:[other.source],result:[other.target],unresolved:[false],review:true,caution:false,publicImageSourceReadings:[{i:0,owner:other.rgbaSHA,box:other.sourceReadingBox.slice()}],imageReview:{images:1,labels:1,uncertain:0,untranslated:0,unplaced:1}};
 const result=api.reconcilePublicTechnicalImageAfterFresh(token,recovery,old,claim,()=>false);
 assert.deepEqual(result.lines,[other.source,claim.source]);assert.deepEqual(result.result,[other.target,claim.target]);assert.deepEqual(result.publicImageSourceReadings[0],old.publicImageSourceReadings[0]);assert.equal(result.publicImageSourceReadings.length,2);
 assert.equal(result.imageReview.unplaced,2);
 for(const bad of [{...old,publicImageSourceReadings:[{...old.publicImageSourceReadings[0],owner:'a'.repeat(64)}]},{...old,publicImageSourceReadings:[{...old.publicImageSourceReadings[0],box:claim.sourceReadingBox.slice()}]},{...old,result:['其他譯文']}]){
  assert.equal(api.reconcilePublicTechnicalImageAfterFresh(token,recovery,bad,claim,()=>false),null);
 }
 assert.equal(api.reconcilePublicTechnicalImageAfterFresh(token,recovery,old,claim,()=>true),null);
 assert.equal(api.reconcilePublicTechnicalImageAfterFresh({},recovery,old,claim,()=>false),null);
 assert.equal(old.lines.length,1);
});

test('actual overlapping reviewed PECVD groups remain all-or-none across fresh OCR and saved markers',async()=>{
 const fs=await import('node:fs/promises'),token={};let active=[];
 const code=(await fs.readFile(new URL('../src/public-technical-image-bulk.mjs',import.meta.url),'utf8')).replace(/^import .*;$/gmu,'').replace(/export /gu,'');
 const api=new Function('currentReviewedPublicGraphicTarget','catalog','groupSizes','publicGraphicSourceUnknown','publicGraphicHeldRegions','publicImageProtectedContexts','readVerifiedPublicImageOwner','readPublicImageOcrObservations',code+';return {recoverBulkPublicImageReadings,bulkPublicImageReading,revalidateBulkImageSection,verifiedBulkSavedReadings};')(currentReviewedPublicGraphicTarget,publicImageReadingCatalog,publicImageReadingGroups,publicGraphicSourceUnknown,publicGraphicHeldRegions,publicImageProtectedContexts,(t,c)=>t===token&&active.includes(c),readPublicImageOcrObservations);
 for(const [name,count] of [['p1-monitor',14],['p3-status-and-selector',9]]){
  const group=publicImageReadingCatalog.filter(c=>c.group===name),{edition,page,rotation}=group[0];
  assert.equal(group.length,count);active=group;
  const labels=group.map(c=>({text:c.source,box:c.sourceReadingBox.slice(),figure:c.anchor.slice(),kind:'label',confidence:99}));
  const r=api.recoverBulkPublicImageReadings(token,labels,edition,page,rotation);
  assert.equal(r.held,publicImageReadingCatalog.filter(c=>c.edition===edition&&c.page===page).length-count);assert.equal(r.entries.length,count);
  const reads=r.entries.map(e=>api.bulkPublicImageReading(token,e));
  assert.ok(reads.every(Boolean));assert.deepEqual(reads.map(x=>x.target),group.map(currentReviewedPublicGraphicTarget));
  const old={label:'PDF 第 '+page+' 頁 · 圖片辨識待校（'+count+' 段）',lines:group.map(c=>c.source),result:group.map(c=>c.target),unresolved:group.map(()=>false),review:true,caution:false,
   labelBoxes:[],publicImageSourceReadings:reads.map((x,i)=>({i,...x.marker})),imageReview:{images:1,labels:count,uncertain:0,untranslated:0,unplaced:count}};
  const restored=api.revalidateBulkImageSection(token,old,edition,page,rotation);
  assert.deepEqual(restored.result,group.map(currentReviewedPublicGraphicTarget));assert.equal(restored.publicImageSourceReadings.length,count);assert.equal(restored.imageReview.unplaced,count);
  assert.equal(api.verifiedBulkSavedReadings(token,restored,edition,page,rotation).length,count);
  const physical={...old,publicImageSourceReadings:[],labelBoxes:group.map((c,i)=>({i,box:c.sourceReadingBox.slice(),figure:c.anchor.slice()})),imageReview:{...old.imageReview,unplaced:0}};
  const converted=api.revalidateBulkImageSection(token,physical,edition,page,rotation);
  assert.equal(converted.publicImageSourceReadings.length,count);assert.equal(converted.labelBoxes.length,0);assert.equal(converted.imageReview.unplaced,count);
  for(const bad of [[...labels,{...labels[0]}],[...labels,{...labels[0],text:'Foreign glyph'}],[...labels,{text:labels[0].text,kind:'label'}]]){
   const resolved=api.recoverBulkPublicImageReadings(token,bad,edition,page,rotation);assert.equal(resolved.entries.length,count);
   const noisy=resolved.labels.filter(x=>x.bulkImageObservationHeld);assert.ok(noisy.length>0);for(const x of noisy){assert.ok(x.bulkImageSourceHeld&&x.readingOnly&&x.confidence===0);assert.equal(api.bulkPublicImageReading(token,x),null);}
  }
  assert.equal(api.recoverBulkPublicImageReadings(token,labels,edition,page,rotation,c=>c===group[0]).entries.length,0);
  const bad={...old,publicImageSourceReadings:old.publicImageSourceReadings.map((m,i)=>i===0?{...m,owner:'a'.repeat(64)}:m)};
  const rejected=api.revalidateBulkImageSection(token,bad,edition,page,rotation);
  assert.deepEqual(rejected.result,old.lines);assert.equal(rejected.publicImageSourceReadings.length,0);assert.deepEqual(rejected.unresolved,group.map(()=>true));
  assert.equal(api.verifiedBulkSavedReadings(token,rejected,edition,page,rotation).length,0);
  // Both saved consumers reject a foreign extra overlapping marker, even
  // when all original exact markers still pass their individual checks.
  const extraMarker={...old,lines:[...old.lines,'Foreign'],result:[...old.result,'外來'],unresolved:[...old.unresolved,false],publicImageSourceReadings:[...old.publicImageSourceReadings,{i:count,owner:'a'.repeat(64),box:group[0].sourceReadingBox.slice()}],imageReview:{...old.imageReview,labels:count+1,unplaced:count+1}};
  assert.equal(api.verifiedBulkSavedReadings(token,extraMarker,edition,page,rotation).length,0);
  const rejectedExtra=api.revalidateBulkImageSection(token,extraMarker,edition,page,rotation);
  assert.equal(rejectedExtra.publicImageSourceReadings.length,0);assert.equal(rejectedExtra.result[count],'Foreign');assert.equal(rejectedExtra.unresolved[count],true);
  // A same-source but unplaced duplicate remains ambiguous; if its own
  // physical placement is valid and entirely disjoint, preserve it.
  const extraText={...old,lines:[...old.lines,group[0].source],result:[...old.result,group[0].source],unresolved:[...old.unresolved,true],imageReview:{...old.imageReview,labels:count+1,untranslated:1}};
  assert.equal(api.verifiedBulkSavedReadings(token,extraText,edition,page,rotation).length,0);
  assert.equal(api.revalidateBulkImageSection(token,extraText,edition,page,rotation).publicImageSourceReadings.length,0);
  const extraWrong={...extraText,result:[...old.result,'外來錯誤譯文'],unresolved:[...old.unresolved,false],imageReview:{...old.imageReview,labels:count+1}};
  const badDuplicate=api.revalidateBulkImageSection(token,extraWrong,edition,page,rotation);
  assert.equal(badDuplicate.publicImageSourceReadings.length,0);assert.equal(badDuplicate.result[count],group[0].source);assert.equal(badDuplicate.unresolved[count],true);
  const disjointBox={i:count,box:[10,10,20,20],figure:[0,0,30,30]},disjoint={...extraText,result:[...restored.result,group[0].source],labelBoxes:[disjointBox]};
  assert.equal(api.verifiedBulkSavedReadings(token,disjoint,edition,page,rotation).length,count);
  const preserved=api.revalidateBulkImageSection(token,disjoint,edition,page,rotation);
  assert.equal(preserved.publicImageSourceReadings.length,count);assert.deepEqual(preserved.labelBoxes,[disjointBox]);assert.equal(preserved.result[count],group[0].source);assert.equal(preserved.unresolved[count],true);
 }
});

test('all exact PECVD 41 source readings including full status alias, menu and protected table context are atomic and reading-only',async()=>{
 const fs=await import('node:fs/promises'),token={};let excluded=null;
 const code=(await fs.readFile(new URL('../src/public-technical-image-bulk.mjs',import.meta.url),'utf8')).replace(/^import .*;$/gmu,'').replace(/export /gu,'');
 const api=new Function('currentReviewedPublicGraphicTarget','catalog','groupSizes','publicGraphicSourceUnknown','publicGraphicHeldRegions','publicImageProtectedContexts','readVerifiedPublicImageOwner','readPublicImageOcrObservations',code+';return {recoverBulkPublicImageReadings,bulkPublicImageReading,revalidateBulkImageSection,verifiedBulkSavedReadings};')(currentReviewedPublicGraphicTarget,publicImageReadingCatalog,publicImageReadingGroups,publicGraphicSourceUnknown,publicGraphicHeldRegions,publicImageProtectedContexts,(t,c)=>t===token&&publicImageReadingCatalog.includes(c)&&c!==excluded,readPublicImageOcrObservations);
 const edition='817bba0448a2bbb7a20093f96de575a743fc02c0f862f9fad0420417475dbbbc';
 assert.equal(reviewedImageOwnerClaims(edition).length,41);
 for(const page of [1,2,3]){
  const group=publicImageReadingCatalog.filter(c=>c.edition===edition&&c.page===page),labels=group.map(c=>({text:c.sourceAliases?.[0]?.source??c.source,box:(c.sourceAliases?.[0]?.box??c.sourceReadingBox).slice(),figure:c.anchor.slice(),kind:'label',confidence:99}));
  const recovery=api.recoverBulkPublicImageReadings(token,labels,edition,page,0);assert.equal(recovery.held,0);assert.equal(recovery.entries.length,group.length);
  const read=recovery.entries.map(e=>api.bulkPublicImageReading(token,e));assert.deepEqual(read.map(r=>r.target),group.map(currentReviewedPublicGraphicTarget));assert.ok(recovery.entries.every(e=>e.readingOnly&&!e.box&&!e.figure));
  const physical={label:'PDF 第 '+page+' 頁 · 圖片辨識待校（'+group.length+' 段）',lines:labels.map(x=>x.text),result:labels.map(x=>x.text),unresolved:labels.map(()=>true),labelBoxes:labels.map((x,i)=>({i,box:x.box,figure:x.figure})),publicImageSourceReadings:[],imageReview:{images:1,labels:group.length,uncertain:0,untranslated:group.length,unplaced:0}};
  const restored=api.revalidateBulkImageSection(token,physical,edition,page,0);assert.deepEqual(restored.lines,group.map(c=>c.source));assert.deepEqual(restored.result,group.map(currentReviewedPublicGraphicTarget));assert.equal(restored.labelBoxes.length,0);assert.equal(api.verifiedBulkSavedReadings(token,restored,edition,page,0).length,group.length);
  for(const c of group.filter(x=>x.contextProof)){
   excluded=c;const failed=api.recoverBulkPublicImageReadings(token,labels,edition,page,0);assert.equal(failed.entries.length,group.length-group.filter(x=>x.group===c.group).length);excluded=null;
   assert.ok(publicTechnicalControlPaintBlocked(edition,page,0,c.contextProof.box));
  }
 }
});

 test('composited source receipts are separately typed, require matching pixel witnesses and cannot authorize compact paint',()=>{
  for(const c of publicImageReadingCatalog.filter(c=>c.proofKind)){
   const n=(c.regionPixels[2]-c.regionPixels[0])*(c.regionPixels[3]-c.regionPixels[1]),h='a'.repeat(64);
   const witness={...c,compositeWitness:{renderedSHA:h,composedSHA:h,pixelCount:n,exact:true}};
   assert.ok(verifiedCompositedWitness(witness,c));
   for(const bad of [{...witness,proofKind:'opaque'},{...witness,sourceSHA:'0'.repeat(64)},{...witness,sourceReadingBox:c.sourceReadingBox.map(v=>v+.1)},{...witness,compactPaint:{}},{...witness,compositeWitness:{...witness.compositeWitness,exact:false}},{...witness,compositeWitness:{...witness.compositeWitness,pixelCount:n+1}},{...witness,compositeWitness:{...witness.compositeWitness,composedSHA:'b'.repeat(64)}},{...witness,compositeWitness:{...witness.compositeWitness,unknown:'extra'}},{...witness,compositeWitness:{...witness.compositeWitness,[Symbol('raw')]:1}},{...witness,compositeWitness:{get renderedSHA(){throw Error('getter must not run');},composedSHA:h,pixelCount:n,exact:true}},{...c,get compositeWitness(){throw Error('outer getter must not run');}}])assert.equal(verifiedCompositedWitness(bad,c),false);
  }
 });

test('every alpha claim must bind its own region and complete owner identity to the actual verified native group region',()=>{
 for(const g of publicCompositedSourceGroups.filter(g=>g.kind==='alpha-inclusive'))for(const [i,c] of g.claims.entries()){
  assert.ok(exactAlphaCompositedRegion(c,g,i,c.sourceReadingBox));
  for(const changed of [{...c,regionPixels:c.regionPixels.map((v,n)=>n===0?v+1:v)},{...c,regionRGBAsha:'0'.repeat(64)},{...c,rgbaSHA:'0'.repeat(64)},{...c,anchor:c.anchor.map(v=>v+.1)},{...c,operatorIndex:c.operatorIndex+1},{...c,width:c.width+1},{...c,height:c.height+1},{...c,sourceGeometrySHA:'0'.repeat(64)},{...c,compositeRegion:i+1},{...c,proofKind:'opaque'}])assert.equal(exactAlphaCompositedRegion(changed,g,i,c.sourceReadingBox),false);
  assert.equal(exactAlphaCompositedRegion(c,g,i,c.sourceReadingBox.map(v=>v+.1)),false);
 }
});

test('actual independently proven PECVD header source survives uniquely contained OCR spelling noise without learning or masking that observation',async()=>{
 const fs=await import('node:fs/promises'),token={};
 const code=(await fs.readFile(new URL('../src/public-technical-image-bulk.mjs',import.meta.url),'utf8')).replace(/^import .*;$/gmu,'').replace(/export /gu,'');
 const api=new Function('currentReviewedPublicGraphicTarget','catalog','groupSizes','publicGraphicSourceUnknown','publicGraphicHeldRegions','publicImageProtectedContexts','readVerifiedPublicImageOwner','readPublicImageOcrObservations',code+';return {recoverBulkPublicImageReadings,bulkPublicImageReading,revalidateBulkImageSection,verifiedBulkSavedReadings};')(currentReviewedPublicGraphicTarget,publicImageReadingCatalog,publicImageReadingGroups,publicGraphicSourceUnknown,publicGraphicHeldRegions,publicImageProtectedContexts,(t,c)=>t===token&&publicImageReadingCatalog.includes(c),readPublicImageOcrObservations);
 const edition='817bba0448a2bbb7a20093f96de575a743fc02c0f862f9fad0420417475dbbbc',page=3,group=publicImageReadingCatalog.filter(c=>c.edition===edition&&c.page===page&&c.group==='p3-status-and-selector'),claims=publicImageReadingCatalog.filter(c=>c.edition===edition&&c.page===page);
 // Exact actual original unchanged #226 OCR observation (ordinary, page3).
 const noise={text:'Susten Control Screen',box:[124.8,724,199.2,731.6],figure:[56.7,555.35,376.4,735.35],kind:'label',confidence:91};
 const serial={text:'Serial Sequence selection :',box:[109.6,651.6,167.6,656.4],figure:[56.7,555.35,376.4,735.35],kind:'label',confidence:93};
 const r=api.recoverBulkPublicImageReadings(token,[noise,serial],edition,page,0);
 assert.equal(r.entries.length,claims.length);assert.equal(r.held,0);
 const entry=r.entries.find(e=>e.text==='System Control Screen');assert.equal(api.bulkPublicImageReading(token,entry)?.target,group.find(c=>c.source===entry.text).target);
 const original=r.labels.find(e=>e.text===noise.text);assert.ok(original?.bulkImageSourceHeld&&original.bulkImageObservationHeld&&original.readingOnly&&original.confidence===0);assert.deepEqual(original.box,noise.box);assert.deepEqual(original.figure,noise.figure);assert.equal(api.bulkPublicImageReading(token,original),null);assert.equal(noise.confidence,91);
 const observed=labels=>{const v=api.recoverBulkPublicImageReadings(token,labels,edition,page,0);assert.equal(v.entries.filter(e=>group.some(c=>c.source===e.text)).length,9);const rows=v.labels.filter(e=>e.bulkImageObservationHeld);assert.ok(rows.length>0);for(const e of rows){assert.equal(api.bulkPublicImageReading(token,e),null);assert.ok(e.bulkImageSourceHeld&&e.readingOnly);}return rows;};
 for(const wrong of [{...noise,figure:[0,0,200,800]},{...noise,box:[120,724,199.2,731.6]},{...noise,box:[124.8,695,199.2,731.6]},{...noise,text:'System State :'},{...noise,kind:'reference'}])assert.ok(observed([wrong,serial]).some(x=>x.text===wrong.text));
 assert.equal(observed([noise,noise,serial]).filter(x=>x.text===noise.text).length,2);assert.ok(observed([noise,serial,{text:'System Control Screen',kind:'label'}]).some(x=>x.text==='System Control Screen'));
 assert.ok(observed([noise,serial,{...noise,text:'System Control Screen'}]).some(x=>x.text==='System Control Screen'));
 const denied=api.recoverBulkPublicImageReadings({},[noise,serial],edition,page,0);assert.equal(denied.entries.length,0);
});

test('complete independent original source group produces reading-only canonical rows even when OCR observations conflict; missing native proof still holds',async()=>{
 const fs=await import('node:fs/promises'),token={};let excluded=null;
 const code=(await fs.readFile(new URL('../src/public-technical-image-bulk.mjs',import.meta.url),'utf8')).replace(/^import .*;$/gmu,'').replace(/export /gu,'');
 const api=new Function('currentReviewedPublicGraphicTarget','catalog','groupSizes','publicGraphicSourceUnknown','publicGraphicHeldRegions','publicImageProtectedContexts','readVerifiedPublicImageOwner',code+';return {recoverBulkPublicImageReadings,bulkPublicImageReading};')(currentReviewedPublicGraphicTarget,publicImageReadingCatalog,publicImageReadingGroups,publicGraphicSourceUnknown,publicGraphicHeldRegions,publicImageProtectedContexts,(t,c)=>t===token&&publicImageReadingCatalog.includes(c)&&c!==excluded);
 // These are exact original group claims from the two latest hosted red
 // documents, with deliberately conflicting OCR geometry as a regression
 // fixture (not a claim to reproduce unavailable hosted OCR box bytes).
 for(const name of ['yale-stylus-safety-diagram','p1-monitor']){
  const group=publicImageReadingCatalog.filter(c=>c.group===name),c=group[0],all=publicImageReadingCatalog.filter(x=>x.edition===c.edition&&x.page===c.page);
  const foreign={text:c.source,box:c.sourceReadingBox.slice(),figure:[0,0,600,780],kind:'label',confidence:99};
  const duplicate={text:c.source,kind:'label',confidence:99};
  const ambiguous={text:'OCR mixed neighbouring glyphs',box:[Math.min(...group.slice(0,2).map(y=>y.sourceReadingBox[0])),Math.min(...group.slice(0,2).map(y=>y.sourceReadingBox[1])),Math.max(...group.slice(0,2).map(y=>y.sourceReadingBox[2])),Math.max(...group.slice(0,2).map(y=>y.sourceReadingBox[3]))],figure:c.anchor.slice(),kind:'label',confidence:99};
  const input=[foreign,duplicate,ambiguous],r=api.recoverBulkPublicImageReadings(token,input,c.edition,c.page,c.rotation);
  assert.equal(r.entries.length,all.length);assert.equal(r.held,0);
  for(const x of group){const e=r.entries.filter(y=>y.text===x.source);assert.equal(e.length,1);assert.equal(api.bulkPublicImageReading(token,e[0])?.target,currentReviewedPublicGraphicTarget(x));assert.ok(e[0].readingOnly&&!e[0].box&&!e[0].figure);}
  assert.equal(r.labels.filter(x=>x.bulkImageObservationHeld).length,3);
  for(let i=0;i<input.length;i++){const x=r.labels[i];assert.equal(x.text,input[i].text);assert.deepEqual(x.box,input[i].box);assert.deepEqual(x.figure,input[i].figure);assert.ok(x.bulkImageSourceHeld&&x.bulkImageObservationHeld&&x.readingOnly&&x.confidence===0);assert.equal(api.bulkPublicImageReading(token,x),null);}
  excluded=c;const held=api.recoverBulkPublicImageReadings(token,input,c.edition,c.page,c.rotation);assert.equal(held.entries.filter(e=>group.some(x=>x.source===e.text)).length,0);assert.equal(held.labels.filter(x=>x.bulkImageObservationHeld).length,0);excluded=null;
 }
});

test('actual bounded #226 public OCR collisions remain unresolved while independently proven Utah Arizona UIC and Foam22 reads are emitted exactly once',async()=>{
 const fs=await import('node:fs/promises'),token={};let excluded=null;
 const code=(await fs.readFile(new URL('../src/public-technical-image-bulk.mjs',import.meta.url),'utf8')).replace(/^import .*;$/gmu,'').replace(/export /gu,'');
 const api=new Function('currentReviewedPublicGraphicTarget','catalog','groupSizes','publicGraphicSourceUnknown','publicGraphicHeldRegions','publicImageProtectedContexts','readVerifiedPublicImageOwner',code+';return {recoverBulkPublicImageReadings,bulkPublicImageReading};')(currentReviewedPublicGraphicTarget,publicImageReadingCatalog,publicImageReadingGroups,publicGraphicSourceUnknown,publicGraphicHeldRegions,publicImageProtectedContexts,(t,c)=>t===token&&publicImageReadingCatalog.includes(c)&&c!==excluded);
 // Actual affected-page observations from the fixed public originals, with
 // the native source proof independently verified and no manual override.
 const cases=[
  ['kla-tencor-utah',7,[{text:'bie Trac - e image Scan Pan Debug Help',box:[196.88,684.3716666666667,324.2625,691.4833333333332],figure:[178.6199951,472.5599976,476.0999908,710.5200043],kind:'label'}]],
  ['kla-arizona-p15',6,[{text:'KLA Tencor Teach Scan Length',box:[211.6325,602.705,340.9725,609.2091666666668],figure:[184.8,417.34,448.83,615.4],kind:'label'}]],
  ['uic-kla-p7',3,[{text:'Stylus Radius (um):',box:[423.2,638.9333333333333,464.8,644.4],figure:[419.17,609.8,529.41,661.5],kind:'label'},{text:'Vertical Ranging: 5',box:[422.8,625.8666666666667,482.5333333333333,631.7333333333332],figure:[419.17,609.8,529.41,661.5],kind:'label'}]],
  ['foamtec-22',1,[{text:'Desc 4”, Flexible Medium Tig',box:[394.4,104.53333333333329,466.2666666666667,108.13333333333328],figure:[352.8,57.48,512.28,124.62],kind:'label'}]]
 ];
 for(const [document,page,rows] of cases){const group=publicImageReadingCatalog.filter(c=>c.document===document&&c.page===page),{edition,rotation}=group[0],r=api.recoverBulkPublicImageReadings(token,rows,edition,page,rotation);
  assert.equal(r.entries.length,group.length);assert.equal(r.held,0);assert.ok(r.diagnostics.every(d=>d.state==='source-proof'&&d.native===d.expected&&d.canonical===d.expected&&d.overrides===0));
  assert.deepEqual(r.entries.map(e=>api.bulkPublicImageReading(token,e)?.target),group.map(currentReviewedPublicGraphicTarget));
  for(const [i,row] of rows.entries()){const x=r.labels[i];assert.equal(x.text,row.text);assert.deepEqual(x.box,row.box);assert.deepEqual(x.figure,row.figure);assert.ok(x.readingOnly&&x.bulkImageObservationHeld&&x.bulkImageSourceHeld&&x.confidence===0);assert.equal(api.bulkPublicImageReading(token,x),null);}
  excluded=group.at(-1);const denied=api.recoverBulkPublicImageReadings(token,rows,edition,page,rotation);assert.ok(denied.diagnostics.some(d=>d.state==='held-native'&&d.canonical===0));assert.ok(denied.held>0);excluded=null;
 }
});

test('actual bounded Yale diagram and PECVD monitor OCR inputs retain every non-canonical observation and exact original group',async()=>{
 const code=(await (await import('node:fs/promises')).readFile(new URL('../src/public-technical-image-bulk.mjs',import.meta.url),'utf8')).replace(/^import .*;$/gmu,'').replace(/export /gu,'');const token={};
 const api=new Function('currentReviewedPublicGraphicTarget','catalog','groupSizes','publicGraphicSourceUnknown','publicGraphicHeldRegions','publicImageProtectedContexts','readVerifiedPublicImageOwner',code+';return {recoverBulkPublicImageReadings,bulkPublicImageReading};')(currentReviewedPublicGraphicTarget,publicImageReadingCatalog,publicImageReadingGroups,publicGraphicSourceUnknown,publicGraphicHeldRegions,publicImageProtectedContexts,(t,c)=>t===token&&publicImageReadingCatalog.includes(c));
 const yaleFigure=[199.5,378.7637489,482.1999891,533.0137329],pecvdFigure=[56.7,176,376.4,356];
 const cases=[['yale-kla-p7',2,yaleFigure,[
  ['Figure 2.16 Contact Scan Stylus Tip',[223.6,524,350.8,531.2]],['Scan Direction —_—',[217.6,507.0857142857143,312.5714285714286,513.6]],[') higher than the',[233.2,454.4,470.8,462]],['Bevel Height bevel height',[204,444.8,463.6,460]],['Bevel Height is',[205.6,436,250.4,443.2]],['440 pm (17 mil for |',[205.2,424.8,272.8,433.6]],['~— Damage can',[401.6,474,464.8,481.6]],['4 occur with steps',[248.8,453.2,475.2,475.2]]]],
 ['amat-p5000-arizona-pecvd',1,pecvdFigure,[['Loadlock Chamber',[180,271.37142857142857,219.2,275.6]],['Pressure: 42 mTorr',[177.48571428571427,265.31428571428563,225.94285714285718,270.91428571428565]]]]];
 for(const [document,page,figure,rows] of cases){const group=publicImageReadingCatalog.filter(c=>c.document===document&&c.page===page),{edition,rotation}=group[0],input=rows.map(([text,box])=>({text,box,figure,kind:'label'})),r=api.recoverBulkPublicImageReadings(token,input,edition,page,rotation);
  assert.equal(r.entries.length,group.length);assert.equal(r.held,0);assert.deepEqual(r.entries.map(e=>api.bulkPublicImageReading(token,e)?.target),group.map(currentReviewedPublicGraphicTarget));
  const retained=r.labels.filter(x=>x.bulkImageObservationHeld);assert.equal(retained.length,document==='yale-kla-p7'?7:0);
  for(const x of retained){const original=input.find(y=>y.text===x.text);assert.ok(original);assert.deepEqual(x.box,original.box);assert.deepEqual(x.figure,original.figure);assert.ok(x.bulkImageSourceHeld&&x.readingOnly);assert.equal(api.bulkPublicImageReading(token,x),null);}
  if(document==='yale-kla-p7'){assert.ok(retained.some(x=>x.text==='440 pm (17 mil for |'));assert.ok(r.entries.some(x=>x.text.includes('440 µm (17 mil)')));}
 }
});

test('exact PECVD p2 Lot is one owner-bound reading with existing menu context, never generic paint or learned text',async()=>{
 const {exactReviewedImageOwnerClaim}=await import('../src/reviewed-image-owner-canonical.mjs');
 const {reviewedImageOwnerClaimLimit}=await import('../src/public-technical-image-claim.mjs');
 const edition='817bba0448a2bbb7a20093f96de575a743fc02c0f862f9fad0420417475dbbbc',page=2,rotation=0;
 const claims=bulkImageClaimsAt(edition,page,rotation),lot=claims.find(c=>c.source==='Lot'),menu=claims.filter(c=>c.group==='pecvd-full-menu');
 assert.ok(lot,'exact visible Lot source claim');assert.equal(menu.length,6);assert.equal(claims.length,7);
 assert.equal(lot.target,'批次（Lot）');assert.equal(lot.sourceSHA,'23ea1b1beb5529f4f4cbe47df67ef01587f29229a112e020eff530d5033fbcff');
 assert.equal(lot.targetSHA,'8159b9a46aa45f7671256af36b11e32223ebfb8e6222261b06c1691fbd7ec836');
 assert.equal(lot.operatorIndex,11);assert.equal(lot.rgbaSHA,'b4cf24b10937c5ef6e297ff5b91fa9862cd83c40599e71e8cda407b06865c4a5');
 assert.deepEqual(lot.regionPixels,[25,1012,104,1049]);assert.equal(lot.regionRGBAsha,'9ef490a233edf3a5b6293220e2f044b24be77e144ce6156df4c41c659024c4da');
 assert.deepEqual(lot.contextProof,menu[0].contextProof);assert.ok(menu.every(c=>c.rgbaSHA===lot.rgbaSHA&&c.operatorIndex===lot.operatorIndex&&(Math.min(c.sourceReadingBox[2],lot.sourceReadingBox[2])<=Math.max(c.sourceReadingBox[0],lot.sourceReadingBox[0])||Math.min(c.sourceReadingBox[3],lot.sourceReadingBox[3])<=Math.max(c.sourceReadingBox[1],lot.sourceReadingBox[1]))));
 assert.equal(lot.group,null);assert.equal(lot.compactPaint,undefined);assert.equal(reviewedImageOwnerClaimLimit(edition),41);assert.equal(reviewedImageOwnerClaimLimit('0'.repeat(64)),16);
 assert.ok(publicTechnicalControlPaintBlocked(edition,page,rotation,lot.sourceReadingBox));
 const exact=reviewedImageOwnerClaims(edition).find(c=>c.sourceSHA===lot.sourceSHA);assert.ok(exactReviewedImageOwnerClaim(exact,lot));
 for(const wrong of [{...lot,operatorIndex:12},{...lot,regionRGBAsha:'0'.repeat(64)},{...lot,rgbaSHA:'0'.repeat(64)},{...lot,sourceSHA:'0'.repeat(64)},{...lot,targetSHA:'0'.repeat(64)},{...lot,sourceReadingBox:lot.sourceReadingBox.map(v=>v+.1)},{...lot,contextProof:{...lot.contextProof,rgbaSHA:'0'.repeat(64)}}])assert.equal(exactReviewedImageOwnerClaim(exact,wrong),false);
 const fs=await import('node:fs/promises'),token={};let deny=false;
 const code=(await fs.readFile(new URL('../src/public-technical-image-bulk.mjs',import.meta.url),'utf8')).replace(/^import .*;$/gmu,'').replace(/export /gu,'');
 const api=new Function('currentReviewedPublicGraphicTarget','catalog','groupSizes','publicGraphicSourceUnknown','publicGraphicHeldRegions','publicImageProtectedContexts','readVerifiedPublicImageOwner',code+';return {recoverBulkPublicImageReadings,bulkPublicImageReading};')(currentReviewedPublicGraphicTarget,publicImageReadingCatalog,publicImageReadingGroups,publicGraphicSourceUnknown,publicGraphicHeldRegions,publicImageProtectedContexts,(t,c)=>t===token&&publicImageReadingCatalog.includes(c)&&!(deny&&c===lot));
 const input={text:'Lot',box:lot.sourceReadingBox.slice(),figure:lot.anchor.slice(),kind:'label',confidence:99};
 const good=api.recoverBulkPublicImageReadings(token,[input],edition,page,rotation);
 const entry=good.entries.find(e=>e.text==='Lot');assert.equal(good.entries.length,7);assert.equal(good.held,0);assert.equal(api.bulkPublicImageReading(token,entry)?.target,lot.target);assert.equal(entry.box,undefined);assert.equal(entry.figure,undefined);assert.equal(entry.readingOnly,true);assert.equal(input.confidence,99);
 for(const rows of [[input,input],[{...input,figure:[0,0,5,5]}],[{text:'Lot',kind:'label'}]]){
  const result=api.recoverBulkPublicImageReadings(token,rows,edition,page,rotation);assert.equal(result.entries.filter(e=>e.text==='Lot').length,1);
  const retained=result.labels.filter(e=>e.bulkImageObservationHeld);assert.equal(retained.length,rows.length);
  for(const noisy of retained){assert.equal(noisy.text,'Lot');assert.equal(noisy.readingOnly,true);assert.equal(noisy.confidence,0);assert.equal(api.bulkPublicImageReading(token,noisy),null);}
 }
 const overridden=api.recoverBulkPublicImageReadings(token,[input],edition,page,rotation,c=>c===lot);assert.equal(overridden.held,1);assert.equal(overridden.entries.length,6);assert.ok(overridden.labels.some(x=>x.text==='Lot'&&x.bulkImageSourceHeld&&!x.bulkImageObservationHeld));
 deny=true;const held=api.recoverBulkPublicImageReadings(token,[input],edition,page,rotation);assert.equal(held.held,1);assert.equal(held.entries.length,6);assert.equal(held.entries.find(e=>e.text==='Lot'),undefined);
 assert.equal(api.recoverBulkPublicImageReadings({},[input],edition,page,rotation).entries.length,0);
 assert.equal(api.recoverBulkPublicImageReadings(token,[input],edition,page,90).entries.length,0);
 assert.equal(api.recoverBulkPublicImageReadings(token,[input],'0'.repeat(64),page,rotation).entries.length,0);
});

test('new independent owner labels are reading-only and require actual native-region clearance',async()=>{
 const token={},fs=await import('node:fs/promises');let witness=null;
 const code=(await fs.readFile(new URL('../src/public-technical-image-bulk.mjs',import.meta.url),'utf8')).replace(/^import .*;$/gmu,'').replace(/export /gu,'');
 const api=new Function('currentReviewedPublicGraphicTarget','catalog','groupSizes','publicGraphicSourceUnknown','publicGraphicHeldRegions','publicImageProtectedContexts','readVerifiedPublicImageOwner','readPublicImageOcrObservations',code+';return {recoverBulkPublicImageReadings,bulkPublicImageReading};')(currentReviewedPublicGraphicTarget,publicImageReadingCatalog,publicImageReadingGroups,publicGraphicSourceUnknown,publicGraphicHeldRegions,publicImageProtectedContexts,(t,c)=>t===token&&witness!==null&&exactReviewedImageOwnerClaim(witness,c),readPublicImageOcrObservations);
 const claims=publicImageReadingCatalog.filter(c=>c.nativeRegionClear===true);
 assert.equal(claims.length,4);assert.equal(claims.filter(c=>c.sourceReadRotation===180).length,1);
 for(const c of claims){
  const wire=reviewedImageOwnerClaims(c.edition).find(q=>exactReviewedImageOwnerClaim(q,c));
  assert.ok(wire);assert.equal(wire.nativeRegionClear,true);assert.equal(wire.sourceReadRotation,c.sourceReadRotation);
  assert.equal(wire.compactPaint,undefined);assert.equal(c.compactPaint,undefined);
  for(const changed of [{...c,nativeRegionClear:false},{...c,sourceReadRotation:90},{...c,regionRGBAsha:'0'.repeat(64)},{...c,rgbaSHA:'0'.repeat(64)},{...c,sourceGeometrySHA:'0'.repeat(64)}])
   assert.equal(exactReviewedImageOwnerClaim(wire,changed),false);
  const box=c.sourceReadingBox,[l,b,r,t]=box;
  const disjoint={str:'synthetic-other-owner',width:5,height:3,transform:[3,0,0,3,r+10,t+10]};
  const overlapping={...disjoint,transform:[3,0,0,3,l,b]};
  assert.equal(nativeImageReadingRegionClear([disjoint],box),true);
  assert.equal(nativeImageReadingRegionClear([overlapping],box),false);
  assert.equal(nativeImageReadingRegionClear([{...overlapping,str:c.source}],box),false);
  assert.equal(nativeImageReadingRegionClear([{...overlapping,str:'',height:0}],box),false);
  assert.equal(nativeImageReadingRegionClear([{...disjoint,height:NaN}],box),false);
  assert.equal(nativeImageReadingRegionClear([],box),false);
  let called=0;const getter={...disjoint};Object.defineProperty(getter,'transform',{enumerable:true,get(){called++;return disjoint.transform;}});
  assert.equal(nativeImageReadingRegionClear([getter],box),false);assert.equal(called,0);
  const label={text:c.source,box:box.slice(),figure:c.anchor.slice(),confidence:99,kind:'label'},elsewhere={...label,box:[c.anchor[2]+10,c.anchor[3]+10,c.anchor[2]+12,c.anchor[3]+12],figure:[c.anchor[2]+5,c.anchor[3]+5,c.anchor[2]+20,c.anchor[3]+20]};
  if(c.sourceReadRotation===180)assert.equal(graphicSourceUnknownAt(c.edition,c.page),1);
  const held=recoverBulkPublicImageReadings({},[label,elsewhere],c.edition,c.page,c.rotation);
  assert.equal(held.entries.length,0);assert.equal(held.labels[0].readingOnly,true);assert.equal(held.labels[1],elsewhere);
  // Controlled proof adapter tests the actual shared reading route; not a
  // real worker token. A same-string separate owner is never consumed.
  witness=wire;const fresh=api.recoverBulkPublicImageReadings(token,[label,elsewhere],c.edition,c.page,c.rotation);
  assert.equal(fresh.entries.length,1);assert.equal(fresh.labels[0],elsewhere);
  const e=fresh.entries[0];assert.equal(e.readingOnly,true);assert.equal(e.box,undefined);assert.equal(e.figure,undefined);
  assert.equal(api.bulkPublicImageReading(token,e)?.target,currentReviewedPublicGraphicTarget(c));
  assert.equal(api.bulkPublicImageReading({},e),null);
  witness={...wire,regionRGBAsha:'0'.repeat(64)};assert.equal(api.bulkPublicImageReading(token,e),null);
  assert.equal(api.recoverBulkPublicImageReadings(token,[label,elsewhere],c.edition,c.page,c.rotation).entries.length,0);

 }
});

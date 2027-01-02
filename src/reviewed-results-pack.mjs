import {readAcceptedPageAssociation,exactCurrentApprovedNativeBodyAuthority} from './reviewed-accepted-page-associations.mjs';
import {currentReviewedPublicGraphicTarget} from './current-public-graphic-target.mjs';
import {splitCurrentRitInstalledWholeOwner} from './current-rit-approved-owner-split.mjs';
import {currentAuthoredInlineFrameRevisions,currentAuthoredInlineSourceScope,retiredAuthoredInlineVisualFrame} from './current-authored-inline-frame-revision.mjs';
import {isAuditOnlyIncompleteFo13FigureFrame,currentFo13Page4SourceOwnerMatches,currentFo13FigureBodyRepairs} from './current-fo13-figure-source.mjs';
import {currentRitExitRevision,currentRitExitSourceOwnerMatches,retiredRitExitVisualFrame} from './current-rit-exit-semantic-revision.mjs';
import {currentFo07Step27Revision,currentFo07Step27SourceOwnerMatches,retiredFo07Step27VisualFrame} from './current-fo07-step27-semantic-revision.mjs';
import {readCurrentUICInstitutionEditionPage,isAuditOnlyIncompleteUICInstitutionFrame} from './current-uic-institution-source.mjs';
import {readCurrentRaisedMarkSourceVariant} from './current-raised-mark-source-variant.mjs';
import {projectCurrentSourceScreenToolbar} from './current-source-screen-toolbar.mjs';
import {hasExactAuthoredTailVariant,readExactAuthoredTailVariant,exactAuthoredTailPages} from './exact-authored-tail-variant.mjs';
import {readRetainedGraphicSearchRows} from './retained-graphic-search.mjs';
import {readRetainedSearchablePage,readRetainedSearchableFrameProof} from './retained-searchable-archive.mjs';
import {readRetainedOxsCombinedPage,readRetainedOxsCombinedFrameProof} from './retained-oxs-combined-archive.mjs';
import {publicImageReadingCatalog as currentImageClaims} from './public-technical-image-reading-catalog.mjs';
import {publicTechnicalImageClaims} from './public-technical-image-claim.mjs';
import {publicCompositedSourceGroups} from './public-composited-source-claims.mjs';
import currentPhotoSources from './current-photo-source-reading-a1-third.json' with {type:'json'};

import {readOrdinaryArchiveProjectedGroups,ordinaryArchiveFrameRowMatches,cloneCurrentOrdinaryArchiveProjection,cloneCurrentOrdinaryArchiveProjectionWithSingletonEdits} from './ordinary-archive-body.mjs';
import {equalReviewedFixedBytes} from './native-reviewed-fixed-bytes.mjs';
import {boundedSourceSHA256} from './bounded-source-sha.mjs';
import {projectRetainedDraftAlignment} from './retained-reading-alignment.mjs';
import {projectRequiredTerminology,currentExactRetainedTerminologySource} from './required-chamber-terminology.mjs';
// Build-time, source-authorized translations only. Never load a pack from an
// uploaded document, query parameter, remote search result or browser storage.
import {repairNotes} from './region-repair.mjs';
import {denseOwnDataArray} from './source-graphic-inventory.mjs';
import {selectReviewedPageCandidate} from './reviewed-selective-proof.mjs';
import {reviewedUnitDigest as reviewedResultUnitKey} from './reviewed-pdf-reuse.mjs';
export {reviewedResultUnitKey};
export const publishedReviewedResults=Object.freeze([]);
const digest=/^[a-f0-9]{64}$/u;
function inspectCoverage(sections,illustratedPages){
 if(!denseOwnDataArray(illustratedPages))return null;
 const figures=new Set(illustratedPages);
 return figures.size===illustratedPages.length&&illustratedPages.every(p=>Number.isInteger(p)&&p>=1&&p<=sections.length)?figures:null;
}
const noCatalogConflict=()=>null;
const catalogCode=/^[A-Z][A-Z0-9_-]{2,30}$/u;
async function reuseOnePage(pack,index,section,figures,catalogConflictFor){
 const page=pack.pages[index],p=index+1,captions=[];
 if(!digest.test(page?.visual)||section.label!=='PDF 第 '+p+' 頁'||!section.units?.length||page.units?.length!==section.units.length)return null;
 if(pack.schema===2){
  const illustrated=figures.has(p);
  if(page.figureCoverage!==(illustrated?'reviewed':'none')||(!illustrated&&page.captions?.length)||
     (illustrated&&!Array.isArray(page.captions)))return null;
  if(illustrated)for(const caption of page.captions){
   if(typeof caption?.translation!=='string'||!/[\p{Script=Han}]/u.test(caption.translation))return null;
   captions.push({page:p,box:caption.box,source:'原圖標記（原頁可對照）',translation:caption.translation});
  }
 }
 const lines=section.units.map(u=>u.text),result=[],retainedCatalogConflicts=lines.map(()=>null);
 if(lines.some(l=>typeof l!=='string'||!l.trim()))return null;
 const keys=await Promise.all(lines.map(reviewedResultUnitKey));
 for(const [i,[key,zh,flag]] of page.units.entries()){
  if(!digest.test(key)||key!==keys[i]||typeof zh!=='string'||!zh.trim())return null;
  const liveConflict=catalogConflictFor(section.units[i]);
  if(flag==='keep-catalog-conflict'){
   if(!catalogCode.test(zh)||liveConflict!==zh)return null;
   result.push(lines[i]);retainedCatalogConflicts[i]=zh;
   continue;
  }
  if(liveConflict)return null;
  if(flag!==undefined&&(flag!=='keep-website-label'||zh!==lines[i]))return null;
  if(zh===lines[i]&&(flag!=='keep-website-label'||!/^www\.(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,24}$/iu.test(zh)||zh.length>120))return null;
  result.push(zh);
 }
 const unresolved=retainedCatalogConflicts.map(Boolean),review=unresolved.some(Boolean);
 return {body:{label:section.label,lines,result,review,...(review?{retainedCatalogConflicts,unresolved}:{})},captions};
}
function reviewedEdition(p,n){
 return (p?.schema===1||p?.schema===2)&&p.distribution==='approved'&&digest.test(p.edition)&&p.revision&&p.pages?.length===n;
}
export async function applyReviewedResult({source,sections,packs=publishedReviewedResults,illustratedPages=[],sourceUnknownPages=[],prove,catalogConflictFor=noCatalogConflict}){
 if(!source||!Array.isArray(sections)||!sections.length||typeof prove!=='function')return null;
 const candidates=packs.filter(p=>(p?.schema===1||p?.schema===2)&&p.distribution==='approved'&&p.id===source.id&&p.edition===source.key);
 if(candidates.length!==1)return null;
 const pack=candidates[0],figures=inspectCoverage(sections,illustratedPages),unknown=inspectCoverage(sections,sourceUnknownPages);
 if(!reviewedEdition(pack,sections.length)||!figures||!unknown||unknown.size||(figures.size&&pack.schema===1))return null;
 try{
  const pages=[];
  for(const [i,section] of sections.entries()){
   const value=await reuseOnePage(pack,i,section,figures,catalogConflictFor);
   if(!value)return null;
   pages.push(value);
  }
  const repairs=repairNotes(pages.flatMap(p=>p.captions),sections.length);
  const visual=await prove();
  if(!Array.isArray(visual)||visual.length!==sections.length||visual.some((v,i)=>v!==pack.pages[i].visual))return null;
  return {revision:pack.revision,body:pages.map(p=>p.body),repairs};
 }catch{return null;}
}
// A publisher can explicitly mark layout/illustration-only pages independent
// of the procedure. A different page still takes the regular local pipeline;
// only exact, position-matched pages can contribute an approved result.
export const hasPartialReviewedEdition=(count,packs=publishedReviewedResults)=>packs.some(p=>
  reviewedEdition(p,count)&&p.schema===2&&Array.isArray(p.isolatedPages)&&p.isolatedPages.some(i=>Number.isInteger(i)&&i>1&&i<=count));
export async function applyPartialReviewedResult({sections,packs=publishedReviewedResults,illustratedPages=[],sourceUnknownPages=[],prove,isIndependent,catalogConflictFor=noCatalogConflict}){
 if(!sections?.length||typeof prove!=='function'||typeof isIndependent!=='function'||!hasPartialReviewedEdition(sections.length,packs))return null;
 const figures=inspectCoverage(sections,illustratedPages),unknown=inspectCoverage(sections,sourceUnknownPages);
 if(!figures||!unknown)return null;
 try{
  const eligible=packs.filter(p=>reviewedEdition(p,sections.length)&&p.schema===2);
  const match=selectReviewedPageCandidate(await prove(),eligible);
  if(!match||!isIndependent(sections[match.changed-1]))return null;
  const body=sections.map(()=>null),captions=[];
  for(const p of match.reused){
   if(unknown.has(p))return null;
   const value=await reuseOnePage(match.pack,p-1,sections[p-1],figures,catalogConflictFor);
   if(!value)return null;
   body[p-1]=value.body;captions.push(...value.captions);
  }
  return {revision:match.pack.revision,body,reused:match.reused,changed:match.changed,repairs:repairNotes(captions,sections.length)};
 }catch{return null;}
}

// Existing public result distribution has two authority classes. A draft
// is the actual prior product reading, never a reviewed association or
// source/paint/Save token. Only a matching current exact raw edition and
// the same semantic recipe can avoid repeating generation/OCR.
import installedDraftPacks from './public-draft-result-pack.json' with {type:'json'};
import {readReceipt,exportBodyReceipt,exportImageReceipt} from './workspace.mjs';
import {matchesCanonicalPublicRawOrigin} from './reviewed-figure-scope.mjs';
// Exact installed visual source-reading correction dataset pins. These are
// immutable evidence digests, not page-specific rendering rules or authority.
// The old capture remains intact; a correction is an independently pinned
// replacement of the reading receipt, never a completed source/paint token.
const sourceImageCorrectionPins=Object.freeze({
 '4f74d88ed8030adbb936d67c044069529dcc050c03f96acb92bef320d00b4e5f':Object.freeze({page:7,sourceCaptureSHA:'ba8da9a97d9f9cc30484d0a88aaf22b349e2af5744d4d0fe96d9c2d6eacf4ab5',correctionSHA:'7a8d700eda4516c3a4771b71519c987fa91df62db6a1d8ac808fadfdf5150208',readingSHA:'1f50b7f8711a4366fe2e730762829d49e5ea847636693ed3eafd97d2ffbf6f2f',originalReceiptSHA:'a834b9fb76f0e3d0592c8f4d1dbb7c01f5d2496c3be6665bc0509d80a2811814',oldRows:31})
});
// Exact local caption amendment layered on an already source-bound full
// body archive. The base package did not generate the new caption: retain
// its real identity separately from the local source/evidence/after digest.
const localWordmarkCaptionPins=Object.freeze({'fb13fa4bc3db01823fa9c11b8425efb7b217bf77f2fb5c4f4c368acbede93899':'25034fee453c8f28a4d9a1654fee444e6379b95d1b206b2a0032c5ed72716ebc'});
export function validateInstalledWordmarkCaptionReview(pack){
 try{
  const r=pack?.sourceWordmarkCaptionReview,pin=localWordmarkCaptionPins[pack?.rawSHA],hash=v=>boundedSourceSHA256(JSON.stringify(v));
  if(!pin)return r===undefined;
  if(!r||r.schema!=='exact-local-source-wordmark-caption-amendment-v1'||hash(r)!==pin||r.edition!==pack.rawSHA||r.page!==1||r.sourceCaptureSHA!==pack.captureSHA||r.sourceOnly!==true||r.semanticApproved!==false||r.automaticStore!==false||r.paintAuthority!==false||r.saveAuthority!==false||r.sourceRenders!==0||r.outsidePixels!==0||r.originalLogoChangedPixels!==0||!Number.isSafeInteger(r.changedPixels)||r.changedPixels<=0||hash(r.oldImageReceipt)!==r.oldImageReceiptSHA||hash(pack.images?.[0])!==r.newImageReceiptSHA)return false;
  if(![r.sourceCaptureSHA,r.basePackageSHA,r.baseCaptureRecipe,r.baseIndependentReadbackPackageSHA,r.captionEvidenceSHA,r.beforeSHA,r.priorAfterSHA,r.afterSHA,r.oldImageReceiptSHA,r.newImageReceiptSHA,r.sourceAsset?.rawSHA,r.sourceAsset?.maskSHA,r.sourceAsset?.paletteSHA,r.sourceAsset?.rgbaSHA].every(v=>digest.test(v??''))||!/^[a-f0-9]{40}$/u.test(r.captionSourceCommit)||r.priorAfterSHA===r.afterSHA)return false;
  const item=pack.figureReadingReview?.pages?.[0]?.items?.find(x=>x.operatorIndex===r.sourceAsset.operatorIndex),image=pack.images[0],q=r.targetPixelBox;
  return !!item&&item.disposition==='printed-brand-logo-preserve'&&item.rgbaSHA===r.sourceAsset.rgbaSHA&&JSON.stringify(item.box)===JSON.stringify(r.sourceAsset.sourceBox)&&r.sourceAsset.width===703&&r.sourceAsset.height===347&&Array.isArray(q)&&q.length===4&&q.every(Number.isSafeInteger)&&q[0]<q[2]&&q[1]<q[3]&&image.lines.length===3&&image.result.length===3&&image.unresolved.every(v=>v===false)&&image.imageReview?.labels===3&&image.imageReview?.unplaced===0&&image.imageReview?.untranslated===0;
 }catch{return false;}
}
export function validateInstalledImageReadingCorrections(pack){
 try{
  const pin=sourceImageCorrectionPins[pack?.rawSHA],records=pack?.sourceImageReadingCorrections;
  if(!pin)return records===undefined;
  if(!Array.isArray(records)||records.length!==1)return false;
  const r=records[0],image=pack.images?.[pin.page-1],sha=boundedSourceSHA256;
  if(!r||r.schema!=='exact-source-image-reading-correction-v1'||r.edition!==pack.rawSHA||r.page!==pin.page||r.sourceCaptureSHA!==pack.captureSHA||pack.captureSHA!==pin.sourceCaptureSHA||r.oldImageReceiptSHA!==pin.originalReceiptSHA||sha(JSON.stringify(r))!==pin.correctionSHA||sha(JSON.stringify(image))!==pin.readingSHA||!image||image.labelBoxes?.length||image.publicImageSourceReadings?.length||r.sourceOnly!==true||r.semanticApproved!==false||r.automaticStore!==false||r.paintAuthority!==false||r.saveAuthority!==false||r.exhaustive!==false||!Array.isArray(r.rows)||r.rows.length!==pin.oldRows)return false;
  if(![r.sourceEvidenceSHA,r.oldImageReceiptSHA,r.imageRGBAsha,r.imagePNGsha].every(v=>digest.test(v??''))||!Number.isSafeInteger(r.operatorIndex)||r.operatorIndex<0||![r.imageWidth,r.imageHeight].every(v=>Number.isSafeInteger(v)&&v>0))return false;
  const active=new Set();let nativeDuplicate=0,partial=0,full=0;
  for(const [i,row] of r.rows.entries()){
   if(row.oldOrdinal!==i||!digest.test(row.oldSourceSHA??'')||!digest.test(row.oldTargetSHA??'')||typeof row.oldUnresolved!=='boolean')return false;
   if(row.state==='source-visual-confirmed'||row.state==='partial-reading'){
    const n=row.newOrdinal,rect=row.crop,uncertain=row.state==='partial-reading';
    if(!Number.isSafeInteger(n)||n<0||n>=image.lines.length||active.has(n)||sha(image.lines[n])!==row.sourceSHA||sha(image.result[n])!==row.targetSHA||image.unresolved[n]!==uncertain||!digest.test(row.cropRGBAsha??'')||!Array.isArray(rect)||rect.length!==4||!rect.every(Number.isSafeInteger)||rect[0]<0||rect[1]<0||rect[2]>r.imageWidth||rect[3]>r.imageHeight||rect[2]<=rect[0]||rect[3]<=rect[1])return false;
    active.add(n);if(uncertain)partial++;else full++;
   }else if(row.state==='native-duplicate-retired'){
    const n=row.nativeBodyOrdinal,body=pack.body?.[pin.page-1];
    if(!Number.isSafeInteger(n)||n<0||sha(body?.lines?.[n])!==row.nativeSourceSHA||sha(body?.result?.[n])!==row.nativeTargetSHA)return false;
    nativeDuplicate++;
   }else if(!['ocr-noise-retired','superseded-status-retired'].includes(row.state))return false;
  }
  const review=image.imageReview;
  return active.size===image.lines.length&&image.lines.length===image.result.length&&active.size===review.labels&&review.uncertain===partial&&review.untranslated===partial&&review.unplaced===full&&review.nativeDuplicate===nativeDuplicate&&review.graphicSourceUnknown>0&&!image.publicImageOcrObservations?.length;
 }catch{return false;}
}

// Exact independent visual source inspection may retire corrupted legacy
// OCR observations and expose confirmed image words as unplaced reading.
// The record is pinned to installed public source and capture bytes. It is
// never an image mask, native proof, approved translation, or Save token.
const visualSourceReviewPins=Object.freeze({
 '80a9dbd7c3b4c7e74c3508572c1fb9231078e355896fdf477b501792a64c307e':'c7bf03cd7517834c3ed01c503ad246cf76723dcf9f30df48549075ae04cf7d27',
 '2c5cfee880bb2c691e77d03e55d062bce1391722c6c12be2965cd72047dc94d8':'087c29b1c16f77857435289d88ce4b340d6a688be7032f2274329e061b03979e',
 "1e08aa896827a0c5a06e2613b4bb6e219e44bd714dcf86987429a4cc84d64122":"023c26f076186372a4488c48fa6efbb0a256d0bfd2b8de21c0851c915e350cce",
 '055856c92056b76851d49f2ca0d54e52104967bdfb3f41f4062098bb4cd91e39':'0f3c0a1d46756d8081564ad6392892811464678b24afb90b0065ca277abf994a',
 '9cc7212b1dedfa326e8af25b61a2944b3e675587e27ac4bf5da8cdf9694a41ac':'1d424fc62234b3ffa50ca3f128661d85688a87449ebd2eba11eb9d408a6cc40f',
 'bff1e8332c9d8b8d0adb7d3edeb743a56c362498d70a094d9d7c8c846f9b6b67':'af2de5dcb72b35901cb001dac5b5698cd651446f7053d3264d131ddfe4314465'
});
export function validateInstalledVisualSourceReview(pack){
 try{
  const r=pack?.sourceVisualReviewAmendment,pin=visualSourceReviewPins[pack?.rawSHA],sha=boundedSourceSHA256,hash=v=>sha(JSON.stringify(v));
  if(!pin)return r===undefined;
  if(!r||!['exact-reviewed-source-visual-reading-v2','exact-reviewed-source-visual-reading-v3'].includes(r.schema)||r.edition!==pack.rawSHA||r.sourceCaptureSHA!==pack.captureSHA||hash(r)!==pin||!digest.test(r.sourceEvidenceSHA)||r.sourceOnly!==true||r.semanticApproved!==false||r.automaticStore!==false||r.paintAuthority!==false||r.saveAuthority!==false||r.exhaustive!==false||pack.automaticStore!==false||pack.paintAuthority!==false||!Array.isArray(r.pages)||!r.pages.length||r.pages.length>pack.pages||r.schema==='exact-reviewed-source-visual-reading-v2'&&r.pages.length!==pack.pages||r.pages.some((p,i)=>!Number.isSafeInteger(p.page)||p.page<1||p.page>pack.pages||i>0&&p.page<=r.pages[i-1].page))return false;
  const seen=new Set();
  for(const b of r.bodyChanges){
   const {page,ordinal,sourceSHA,oldTarget,oldTargetSHA,targetSHA}=b,key=page+':'+ordinal,body=pack.body[page-1],native=pack.nativeSkeleton[page-1]?.units[ordinal];
   if(seen.has(key)||!native||native.text!==native.orig||body.lines[ordinal]!==native.text||sha(native.text)!==sourceSHA||sha(oldTarget)!==oldTargetSHA||sha(body.result[ordinal])!==targetSHA||oldTargetSHA===targetSHA)return false;seen.add(key);
  }
  for(const p of r.pages){
   const i=p.page-1,current=pack.images[i],old=p.oldImageReceipt,review=current?.imageReview,objects=p.sourceXObjects,unknown=p.remainingUncertain,active=p.sourceVisualReadings;
   if(p.page!==i+1||!current||!review||hash(current)!==p.readingSHA||hash(old)!==p.oldImageReceiptSHA||p.rows.length!==old.lines.length||current.labelBoxes?.length||current.publicImageSourceReadings?.length||current.publicImageOcrObservations?.length||current.imageAnchor||review.images!==objects.length||review.graphicSourceUnknown!==unknown.length||review.labels!==active.length||review.unplaced!==active.length||review.uncertain!==0||review.untranslated!==0)return false;
   if(new Set(objects.map(o=>o.xref)).size!==objects.length||objects.some(o=>!Number.isSafeInteger(o.xref)||!digest.test(o.rgbaSHA)||o.size?.length!==2||o.size.some(v=>!Number.isSafeInteger(v)||v<1)||!o.topBasedPageRects?.length||o.topBasedPageRects.some(b=>b.length!==4||!b.every(Number.isFinite)||b[2]<=b[0]||b[3]<=b[1])))return false;
   if(unknown.some(a=>!objects.some(o=>o.xref===a.xref)||typeof a.reason!=='string'||!a.reason))return false;
   let duplicates=0;
   for(const [k,row] of p.rows.entries()){
    if(row.oldOrdinal!==k||sha(old.lines[k])!==row.oldSourceSHA||sha(old.result[k])!==row.oldTargetSHA||old.unresolved[k]!==row.oldUnresolved)return false;
    if(row.state==='native-reference-ocr-retired'){
     if(!row.native?.length||row.native.some(n=>sha(pack.body[i].lines[n.ordinal])!==n.sourceSHA||pack.nativeSkeleton[i].units[n.ordinal].text!==pack.body[i].lines[n.ordinal]))return false;duplicates++;
    }else if(!['ocr-source-unmatched-retired','superseded-status-retired','logo-reading-consolidated'].includes(row.state))return false;
   }
   if(review.nativeDuplicate!==duplicates)return false;
   if(active.length===0){if(current.lines.length!==1||current.lines[0]!=='本頁無可確認的圖中文字。'||current.unresolved?.[0]!==false)return false;}
   else if(current.lines.length!==active.length||active.some((a,n)=>{
    const o=objects.find(x=>x.xref===a.xref),b=a.pixelBox,s=a.sourcePageBox;
    return !o||o.rgbaSHA!==a.imageRGBA_SHA||!Array.isArray(b)||b.length!==4||!b.every(Number.isFinite)||b[0]<0||b[1]<0||b[2]>o.size[0]||b[3]>o.size[1]||b[2]<=b[0]||b[3]<=b[1]||!Array.isArray(s)||s.length!==4||!s.every(Number.isFinite)||s[2]<=s[0]||s[3]<=s[1]||a.placement!=='reading-only'||current.lines[n]!==a.source||current.result[n]!==a.target||current.unresolved[n]!==false;
   }))return false;
  }
  return true;
 }catch{return false;}
}

// Partial source-review of a real embedded screenshot leaves other
// reading/recognition and placement obligations outstanding. Its exact
// installed manifest never turns manually read source text into a mask.
const partialImageReviewPins=Object.freeze({
 '4f74d88ed8030adbb936d67c044069529dcc050c03f96acb92bef320d00b4e5f':'6d094b7fe83c9c4870af5a741c47d285092204bf69e084936e5b8f9541ee1b57'
});
export function validateInstalledPartialVisualSourceReview(pack){
 try{
  const r=pack?.sourceVisualPartialReadingAmendment,pin=partialImageReviewPins[pack?.rawSHA],sha=boundedSourceSHA256,hash=v=>sha(JSON.stringify(v));
  if(!pin)return r===undefined;
  if(!r||r.schema!=='exact-source-reviewed-partial-image-reading-v1'||r.rawSHA!==pack.rawSHA||r.captureSHA!==pack.captureSHA||!Array.isArray(r.pages)||r.pages.length>pack.pages||r.pages.some(p=>!hash(p))||hash({...r,pages:r.pages.map(hash)})!==pin||!digest.test(r.proposalSHA)||r.sourceOnly!==true||r.semanticApproved!==false||r.automaticStore!==false||r.paintAuthority!==false||r.saveAuthority!==false||r.exhaustive!==false||pack.automaticStore!==false||pack.paintAuthority!==false)return false;
  const pages=new Set();
  for(const p of r.pages){
   const page=p.page,old=p.oldReceipt,current=pack.images[page-1],selected=new Set();
   if(pages.has(page)||!Number.isSafeInteger(page)||page<1||page>pack.pages||!current||hash(old)!==p.oldReceiptSHA||hash(current)!==p.newReceiptSHA||!p.rows?.length||current.labelBoxes?.length||current.publicImageSourceReadings?.length||current.imageAnchor||current.lines.length!==old.lines.length||current.imageReview.labels!==old.imageReview.labels)return false;pages.add(page);
   for(const row of p.rows){
    const i=row.oldOrdinal,o=row.sourceOwner;
    if(row.page!==page||selected.has(i)||!Number.isSafeInteger(i)||i<0||i>=old.imageReview.labels||old.lines[i]!==row.oldSource||sha(row.oldSource)!==row.oldSourceSHA||old.result[i]!==row.oldTarget||sha(row.oldTarget)!==row.oldTargetSHA||old.unresolved[i]!==row.oldUnresolved||current.lines[i]!==row.source||sha(row.source)!==row.sourceSHA||current.result[i]!==row.target||sha(row.target)!==row.targetSHA||current.unresolved[i]!==false||row.sourceVisualReading!==true||row.placement!=='reading-only'||!o||!Number.isSafeInteger(o.xref)||!digest.test(o.rgbaSHA)||o.size?.length!==2||o.size.some(n=>!Number.isSafeInteger(n)||n<1)||o.bbox?.length!==4||!o.bbox.every(Number.isFinite)||o.bbox[2]<=o.bbox[0]||o.bbox[3]<=o.bbox[1])return false;selected.add(i);
   }
   for(let i=0;i<old.imageReview.labels;i++)if(!selected.has(i)&&(current.lines[i]!==old.lines[i]||current.result[i]!==old.result[i]||current.unresolved[i]!==old.unresolved[i]))return false;
   const observations=(old.publicImageOcrObservations??[]).filter(i=>!selected.has(i)),remain=current.unresolved.slice(0,current.imageReview.labels).filter(Boolean).length;
   if(JSON.stringify(current.publicImageOcrObservations??[])!==JSON.stringify(observations)||current.imageReview.untranslated!==remain-observations.length||current.imageReview.unplaced!==current.imageReview.labels-remain||current.imageReview.uncertain!==Math.max(observations.length,old.imageReview.uncertain-((old.publicImageOcrObservations??[]).length-observations.length),0))return false;
  }
  return true;
 }catch{return false;}
}

// Current source-only deterministic terminology receipts extend (never
// rewrite) prior historical draft amendment provenance. They may change
// a displayed reading, not the native skeleton, original capture, review,
// source/physical placement/Save, or automatic memory authority.
export function validateInstalledBodyReadingAmendments(pack){
 try{
  const r=pack?.draftAmendmentProvenance;if(r===undefined)return true;
  const sha=boundedSourceSHA256;
  if(!r||r.schema!=='current-exact-retained-terminology-v1'||r.edition!==pack.rawSHA||r.previousDraftAmendmentSHA!==null&&!digest.test(r.previousDraftAmendmentSHA??'')||!digest.test(r.previousRowsSHA??'')||r.sourceOnly!==true||r.semanticApproved!==false||r.automaticStore!==false||r.paintAuthority!==false||r.saveAuthority!==false||pack.automaticStore!==false||pack.paintAuthority!==false||!Array.isArray(r.rows)||!r.rows.length||r.rows.length>64||!Array.isArray(pack.draftAmendments)||pack.draftAmendments.length<r.rows.length||sha(JSON.stringify(r))!==pack.draftAmendmentSHA)return false;
  const n=pack.draftAmendments.length-r.rows.length;
  if(sha(JSON.stringify(pack.draftAmendments.slice(0,n)))!==r.previousRowsSHA)return false;
  const seen=new Set();
  for(const [i,row] of r.rows.entries()){
   const {page,ordinal,sourceSHA,oldTargetSHA,targetSHA,oldTarget}=row??{},key=page+':'+ordinal;
   if(!Number.isSafeInteger(page)||page<1||page>pack.pages||!Number.isSafeInteger(ordinal)||ordinal<0||seen.has(key)||![sourceSHA,oldTargetSHA,targetSHA].every(x=>digest.test(x??''))||oldTargetSHA===targetSHA||typeof oldTarget!=='string'||sha(oldTarget)!==oldTargetSHA)return false;seen.add(key);
   const body=pack.body?.[page-1],native=pack.nativeSkeleton?.[page-1]?.units?.[ordinal],source=body?.lines?.[ordinal],target=body?.result?.[ordinal];
   if(typeof source!=='string'||typeof target!=='string'||native?.text!==source||native.orig!==source||!Array.isArray(native.boxes)||!native.boxes.length||sha(source)!==sourceSHA||sha(target)!==targetSHA||!currentExactRetainedTerminologySource(source)||projectRequiredTerminology(source,oldTarget)!==target||JSON.stringify(pack.draftAmendments[n+i])!==JSON.stringify([page,ordinal,sourceSHA,targetSHA]))return false;
  }
  return true;
 }catch{return false;}
}

// Only the installed, canonical raw-edition reader may attest saved
// source-only rows. An uploaded history/workspace or mutable caller-provided
// pack cannot mint this capability. It is not physical image authority.
const retainedImageEvidence=new WeakMap(),retainedBodyEvidence=new WeakMap();
const installedPackCopies=new WeakMap(),privateInstalledPacks=new WeakSet();
function privateInstalledPack(pack,packs){
 if(packs!==installedDraftPacks)return pack;
 let copy=installedPackCopies.get(pack);
 if(!copy){copy=frozenTree(structuredClone(pack));installedPackCopies.set(pack,copy);privateInstalledPacks.add(copy);}
 return copy;
}
// readReceipt intentionally preserves several input arrays; editable priors
// must never share even a frozen canonical metadata/flag array.
const installedAuthoredTailVariants=new WeakMap();
function installedTailVariants(pack){
 if(!privateInstalledPacks.has(pack))return [];
 if(!installedAuthoredTailVariants.has(pack)){
  const variants=exactAuthoredTailPages(pack.rawSHA).map(page=>{
   const variant=readExactAuthoredTailVariant(pack,page);if(!variant)throw Error('exact-authored-tail-source-held');
   return frozenTree(variant);
  });
  installedAuthoredTailVariants.set(pack,Object.freeze(variants));
 }
 return installedAuthoredTailVariants.get(pack);
}
const editableInstalledReceipt=(pack,kind)=>{
 const rows=readReceipt(kind==='images'&&privateInstalledPacks.has(pack)?projectCurrentSourceScreenToolbar(pack):pack[kind]);if(kind==='body')for(const variant of installedTailVariants(pack))rows[variant.page-1]=readReceipt([variant.body])[0];
 return privateInstalledPacks.has(pack)?structuredClone(rows):rows;
};

function installedReadingResult(value,pack,packs,frames,currentSourceVariants=[]){
 if(packs===installedDraftPacks){
  const captureImageRows=()=>value.images.map(row=>({lines:[...row.lines],result:[...row.result],flags:row.unresolved?.slice()??row.lines.map(()=>false)}));
  const historicalImageRows=captureImageRows();
  const variants=new Map([...installedTailVariants(pack),...currentSourceVariants].map(v=>[v.page,v])),effectiveBody=pack.body.map((r,i)=>variants.get(i+1)?.body??r);
  retainedBodyEvidence.set(value,{edition:pack.rawSHA,recipe:pack.recipe,lines:effectiveBody.map(row=>Object.freeze([...row.lines])),targets:effectiveBody.map(row=>Object.freeze([...row.result])),flags:effectiveBody.map(row=>Object.freeze(row.unresolved?.slice()??row.lines.map(()=>false)))});
  const installed=readInstalledDraftFrames(pack.rawSHA);
  if(frames===undefined||frames===installed){
   for(const f of installed){
    if(variants.get(f.page)?.requiresFreshVisual||f.edition!==pack.rawSHA||(f.retainedCombinedProofSHA===undefined&&f.retainedSearchableProofSHA===undefined)||!completedFrameHeader(f,pack))continue;
    const q=readSourceDerivedPage(pack,f.page,f);if(!q||variants.has(f.page)&&!q.effectiveSourceVariant)continue;
    const body=cloneCurrentOrdinaryArchiveProjection(q.body);if(!body)continue;value.body[f.page-1]=body;value.images[f.page-1]=structuredClone(q.images);
    // The validated source-derived archive may carry a newer exact
    // reading than the installed legacy draft. Its private reading witness
    // must be bound atomically to that actual projection (not stale target
    // data), but never to a different native source roster. No paint, Save
    // or semantic approval is granted by this receipt.
    const proof=retainedBodyEvidence.get(value),source=proof.lines[f.page-1],flags=body.unresolved??body.lines.map(()=>false);
    if(exactArray(body.lines,source)&&exactArray(body.lines,q.body.lines)&&exactArray(body.result,q.body.result)&&body.result.length===source.length&&flags.length===source.length&&flags.every(v=>typeof v==='boolean')){
     const targets=[...proof.targets[f.page-1]],unresolved=[...proof.flags[f.page-1]];
     for(const [i,s] of source.entries()){
      // Historical damaged extraction still needs the independent native
      // damaged-source/whole-group proof. A retained frame alone is not
      // that authority. An intact singleton may instead use its current
      // exact positive source reading, not a guessed equivalent variant.
      if(!variants.has(f.page)){
       if(targets[i]===body.result[i]&&unresolved[i]===flags[i])continue;
       if(s.includes('\ufffd')||flags[i]!==false)continue;
       const approved=readAcceptedPageAssociation({edition:pack.rawSHA,page:f.page,kind:'body',source:s});
       if(approved?.translation!==body.result[i]||!exactCurrentApprovedNativeBodyAuthority(approved,{edition:pack.rawSHA,page:f.page,source:s}))continue;
      }
      targets[i]=body.result[i];unresolved[i]=flags[i];
     }
     proof.targets[f.page-1]=Object.freeze(targets);proof.flags[f.page-1]=Object.freeze(unresolved);
    }
   }
   // The exact older incomplete institution frames are audit-only, but their
   // independently approved body/UI readings need not be retranslated.
   for(let page=1;page<=pack.pages;page++){
    const scope=readCurrentUICInstitutionEditionPage(pack.rawSHA,page);
    if(!scope||variants.has(page))continue;
    const q=readRetainedSearchablePage(pack,page),body=q&&cloneCurrentOrdinaryArchiveProjection(q.body);
    if(!body||!q.images||q.images.lines.includes(scope.row.source))continue;
    const image=structuredClone(q.images);image.lines.push(scope.row.source);image.result.push(scope.row.target);image.unresolved=[...(image.unresolved??q.images.lines.map(()=>false)),false];image.imageReview={...image.imageReview,images:scope.completeRoster?image.imageReview.images:image.imageReview.images+1,labels:image.lines.length,unplaced:image.lines.filter((s,i)=>s!==image.result[i]).length,graphicSourceUnknown:scope.completeRoster?0:1};image.review=true;
    value.body[page-1]=body;value.images[page-1]=image;
    const proof=retainedBodyEvidence.get(value);proof.targets[page-1]=Object.freeze([...body.result]);proof.flags[page-1]=Object.freeze(body.unresolved?.slice()??body.lines.map(()=>false));
   }
   // The exact old RIT instruction omitted the Exit action. Preserve
   // other already-proved reading members, replace only its singleton
   // semantic target and deny the old bitmap current preview/Save authority.
   const revision=currentRitExitRevision;
   if(currentRitExitSourceOwnerMatches(pack)){
    const q=readRetainedSearchablePage(pack,revision.page),withoutExit=q?.proofSHA===revision.retainedProofSHA&&q.record.beforeSHA===revision.beforeSHA&&q.record.afterSHA===revision.afterSHA?cloneCurrentOrdinaryArchiveProjectionWithSingletonEdits(q.body,[{ordinal:revision.ordinal,source:revision.source,oldTarget:revision.oldTarget,target:revision.translation}]):null;
    if(!withoutExit)throw Error('exact-rit-exit-source-correction-held');
    const body=splitCurrentRitInstalledWholeOwner(withoutExit,{edition:pack.rawSHA,page:revision.page});if(!body)throw Error('exact-rit-current-motion-source-correction-held');
    value.body[revision.page-1]=body;value.images[revision.page-1]=structuredClone(q.images);
    const proof=retainedBodyEvidence.get(value);proof.targets[revision.page-1]=Object.freeze([...body.result]);proof.flags[revision.page-1]=Object.freeze(body.unresolved.slice());
   }
   // Fo07 Step27 retained source has a second genuine trademark. Keep
   // the other current readings and retire only the exact older bitmap.
   const fo07=currentFo07Step27Revision;
   if(currentFo07Step27SourceOwnerMatches(pack)){
    const q=readRetainedSearchablePage(pack,fo07.page),s=q?.body?.lines?.[fo07.ordinal],old=q?.body?.result?.[fo07.ordinal];
    const exact=q?.proofSHA===fo07.currentRetainedProofSHA&&q.record.beforeSHA===fo07.beforeSHA&&q.record.afterSHA===fo07.afterSHA&&boundedSourceSHA256(s)===fo07.sourceSHA&&boundedSourceSHA256(old)===fo07.priorTargetSHA;
    const groups=exact?readOrdinaryArchiveProjectedGroups(q.body):null;
    const body=!exact?null:groups?.length?cloneCurrentOrdinaryArchiveProjectionWithSingletonEdits(q.body,[{ordinal:fo07.ordinal,source:s,oldTarget:old,target:fo07.translation}]):cloneCurrentOrdinaryArchiveProjection(q.body);
    if(!body)throw Error('exact-fo07-step27-source-correction-held');
    if(!groups?.length)body.result[fo07.ordinal]=fo07.translation;
    value.body[fo07.page-1]=body;value.images[fo07.page-1]=structuredClone(q.images);
    const proof=retainedBodyEvidence.get(value);proof.targets[fo07.page-1]=Object.freeze([...body.result]);proof.flags[fo07.page-1]=Object.freeze(body.unresolved.slice());
   }
   // Exact installed Fo13 ordinal 11 correction preserves all other source
   // readings. Its old frame is audit-only and no paint authority is granted.
   if(currentFo13Page4SourceOwnerMatches(pack)){
    const body=value.body[3],repairs=currentFo13FigureBodyRepairs({edition:pack.rawSHA,page:4,lines:body.lines,targets:body.result});
    if(repairs.length!==1||repairs[0].ordinals[0]!==11)throw Error('exact-fo13-step-reference-source-held');
    body.result[11]=repairs[0].targets[0];
    const proof=retainedBodyEvidence.get(value);proof.targets[3]=Object.freeze([...body.result]);proof.flags[3]=Object.freeze(body.unresolved?.slice()??body.lines.map(()=>false));
   }
   // Exact retired physical frames carry source-only approved reading, not
   // current bitmap authority. Preserve the independent retained projection
   // even if the compiler omits the obsolete frame transport.
   for(const candidate of currentAuthoredInlineFrameRevisions){
    const scope=currentAuthoredInlineSourceScope(pack,candidate.page);if(!scope)continue;
    const q=readRetainedSearchablePage(pack,scope.page),body=q?.proofSHA===scope.proofSHA&&q.record.beforeSHA===scope.beforeSHA&&q.record.afterSHA===scope.afterSHA?cloneCurrentOrdinaryArchiveProjection(q.body):null;
    if(!body)throw Error('exact-reviewed-physical-retained-reading-held');
    value.body[scope.page-1]=body;value.images[scope.page-1]=structuredClone(q.images);
    const proof=retainedBodyEvidence.get(value);proof.targets[scope.page-1]=Object.freeze([...body.result]);proof.flags[scope.page-1]=Object.freeze(body.unresolved?.slice()??body.lines.map(()=>false));
   }
   const active=installed.filter(f=>!retiredRitExitVisualFrame(f,pack)&&!retiredFo07Step27VisualFrame(f,pack)&&!retiredAuthoredInlineVisualFrame(f,pack));
   registerCompletedVisualFrames(value,pack,variants.size?active.filter(f=>!variants.has(f.page)||!variants.get(f.page)?.requiresFreshVisual&&completedFrameHeader(f,pack)&&readSourceDerivedPage(pack,f.page,f)?.effectiveSourceVariant):active);
  }
  // Source-derived installed graphic readings can intentionally refine the
  // old OCR target. Bind the exact active immutable projection for future
  // physical original-owner revalidation; the prior reading/history remains.
  retainedImageEvidence.set(value,{edition:pack.rawSHA,recipe:pack.recipe,rows:captureImageRows(),historicalRows:historicalImageRows});
 }
 return value;
}
// Ordinary reading classification only: exact immutable uploaded edition
// and every current raster placement must match the already visually
// inspected published source. Never changes native physical/Save gates.
export function readBundledFigureReadingDisposition(doc,page,{bytes,inventory=doc?.graphicInventoryAt?.(page)}={}){
 try{
  const edition=doc?.fileDigest,p=installedDraftPacks.find(x=>x.rawSHA===edition&&x.rawBytes===bytes),review=p?.figureReadingReview,entry=review?.pages?.[page-1];
  if(!p||!entry||entry.page!==page||review.sourceSHA!==edition||review.approved!==false||review.paintAuthority!==false||!matchesCanonicalPublicRawOrigin(p,verifiedCanonicalPublicSourceOrigin(edition,bytes,p.pages),p.pages)||inventory?.unboundRaster!==false||inventory.rasterCount!==entry.items.length)return null;
  const rects=doc.rasterAt?.(page);if(!Array.isArray(rects)||rects.length!==entry.items.length)return null;
  const used=new Set();for(const item of entry.items){const at=rects.findIndex((v,i)=>!used.has(i)&&Array.isArray(v)&&v.length===4&&v.every((x,k)=>Number.isFinite(x)&&Math.abs(x-item.box[k])<=.0001));if(at<0)return null;used.add(at);}
  return Object.freeze({page,sourceOnly:true,paintAuthority:false,saveAuthority:false,reviewedCount:entry.items.length,ambiguousOriginal:p.images[page-1].publicImageOcrObservations?.length??0});
 }catch{return null;}
}
// Exact installed source custody only; neither archived targets nor
// archive coordinates give native source/group/paint/Save authority.
export function retainedInstalledBodySource(prior,edition,page,ordinal,source){
 const proof=retainedBodyEvidence.get(prior);
 return !!proof&&proof.edition===edition&&prior.revision===proof.recipe&&Number.isSafeInteger(page)&&page>=1&&Number.isSafeInteger(ordinal)&&ordinal>=0&&proof.lines[page-1]?.[ordinal]===source&&prior.body[page-1]?.lines[ordinal]===source;
}
// Exact installed target and unresolved disposition are a reading-only
// witness. No caller-provided pack, edited draft, or target change can mint it.
export function retainedInstalledBodyDraft(prior,edition,page,ordinal,source){
 try{const proof=retainedBodyEvidence.get(prior),row=prior?.body?.[page-1];if(!retainedInstalledBodySource(prior,edition,page,ordinal,source))return null;
  const target=proof.targets[page-1]?.[ordinal],flag=proof.flags[page-1]?.[ordinal];
  if(typeof target!=='string'||!target||typeof flag!=='boolean'||row.result?.[ordinal]!==target||(row.unresolved===undefined?false:row.unresolved?.[ordinal])!==flag)return null;
  return Object.freeze({source,target,unresolved:flag,sourceOnly:true,semanticApproved:false,automaticStore:false,paintAuthority:false,saveAuthority:false});
 }catch{return null;}
}
export function retainedInstalledImageReading(prior,edition,page){
 const proof=retainedImageEvidence.get(prior),row=proof?.rows[page-1];
 if(!row||proof.edition!==edition||prior.revision!==proof.recipe)return null;
 return (claim,i,source,target,unresolved)=>claim?.edition===edition&&claim.page===page&&(i===null?!row.lines.includes(claim.source):Number.isSafeInteger(i)&&row.lines[i]===source&&row.result[i]===target&&row.flags[i]===Boolean(unresolved)&&source===claim.source);
}
// Source reading only: the independent current graphic-fragment catalogue
// will separately authenticate the exact original owner, source and target
// digest. Do not register any archived bitmap or approved Save authority.
export function readInstalledFragmentSourceSection(doc,page,bytes){
 try{
  const edition=doc?.fileDigest,origin=verifiedCanonicalPublicSourceOrigin(edition,bytes,doc?.sections?.length);
  if(!origin||!Number.isSafeInteger(page)||doc.sections[page-1]?.p!==page)return null;
  const matches=installedDraftPacks.filter(p=>p.rawSHA===edition&&p.rawBytes===bytes&&matchesCanonicalPublicRawOrigin(p,origin,p.pages)&&p.automaticStore===false&&p.paintAuthority===false);
  if(matches.length!==1)return null;
  const pack=privateInstalledPack(matches[0],installedDraftPacks);
  if(!validateInstalledImageReadingCorrections(pack)||!validateInstalledPartialVisualSourceReview(pack))return null;
  const section=projectCurrentSourceScreenToolbar(pack)[page-1];
  return section?structuredClone(readReceipt([section])[0]):null;
 }catch{return null;}
}
export function readBundledDraftResult({source,origin,sections,recipe,packs=installedDraftPacks}={}){
 if(!origin||!Array.isArray(sections)||!digest.test(recipe??''))return null;
 const rows=packs.filter(p=>p.schema==='public-draft-reading-v1'&&p.distribution==='draft'&&(!source||p.id===source.id&&p.edition===source.key)&&matchesCanonicalPublicRawOrigin(p,origin,p.pages)&&p.recipe===recipe&&p.pages===sections.length&&p.automaticStore===false&&p.paintAuthority===false);
 if(rows.length!==1)return null;
 const pack=privateInstalledPack(rows[0],packs);
 if(!validateInstalledWordmarkCaptionReview(pack)||!validateInstalledImageReadingCorrections(pack)||!validateInstalledBodyReadingAmendments(pack)||!validateInstalledVisualSourceReview(pack)||!validateInstalledPartialVisualSourceReview(pack))return null;
 try{
  const body=editableInstalledReceipt(pack,'body'),images=editableInstalledReceipt(pack,'images');
  const variants=privateInstalledPacks.has(pack)?sections.map(section=>readCurrentRaisedMarkSourceVariant(pack,section)).filter(Boolean):[];
  for(const variant of variants)body[variant.page-1]=readReceipt([variant.body])[0];
  if(body.length!==sections.length||images.length!==sections.length||
   body.some((r,i)=>r.label!==sections[i]?.label||r.lines.length!==sections[i].units.length||r.lines.some((x,k)=>x!==sections[i].units[k].text||x!==sections[i].units[k].orig))||
   images.some((r,i)=>!r.label.startsWith('PDF 第 '+(i+1)+' 頁 · 圖片辨識待校（')))return null;
  return installedReadingResult({body,images,revision:pack.recipe,distribution:'draft',automaticStore:false,paintAuthority:false},pack,packs,undefined,variants);
 }catch{return null;}
}

import installedDraftFrames from './public-draft-first-preview.mjs';
// Direct source tests import the original JSON array; the product build
// supplies one memoized independent decoder per exact original edition.
const installedFrameLists=new Map(),privateInstalledFrames=new WeakSet();
// A request is never derived from an upload name, a query URL or a user
// supplied digest: the local file bytes and canonical public identity agree.
export async function preloadCanonicalInstalledDraftFrames({sha,bytes,recipe}={}){
 if(typeof installedDraftFrames?.preload!=='function')return false;
 const candidates=installedDraftPacks.filter(p=>p.rawSHA===sha&&p.rawBytes===bytes&&p.recipe===recipe&&matchesCanonicalPublicRawOrigin(p,verifiedCanonicalPublicSourceOrigin(sha,bytes,p.pages),p.pages));
 if(candidates.length!==1)return false;
 const ok=await installedDraftFrames.preload(sha);if(ok&&installedFrameLists.get(sha)?.length===0)installedFrameLists.delete(sha);return ok;
}
function readInstalledDraftFrames(edition){
 if(!installedFrameLists.has(edition)){
  const raw=typeof installedDraftFrames==='function'?installedDraftFrames(edition):installedDraftFrames;
  const frames=(Array.isArray(raw)?raw:[]).filter(f=>f.edition===edition&&!isAuditOnlyIncompleteUICInstitutionFrame(f)&&!isAuditOnlyIncompleteFo13FigureFrame(f)).map(f=>{const copy=frozenTree(Object.fromEntries(Object.entries(f).map(([k,v])=>[k,v&&typeof v==='object'?structuredClone(v):v])));privateInstalledFrames.add(copy);return copy;});
  installedFrameLists.set(edition,Object.freeze(frames));
 }
 return installedFrameLists.get(edition);
}

import {verifiedCanonicalPublicSourceOrigin} from './verified-public-query.mjs';
// v2 is a sparse archive of actual complete visual drafts, not a
// reviewed/native placement ledger. A v1 image remains the old reading-only
// preview; it cannot be promoted by supplying matching text or geometry.
const completedSchema='public-draft-page-frame-v1',completedVisualFrames=new WeakMap(),installedFramePacks=new WeakMap();
const installedVisualArchiveReceipts=new WeakMap();
const hashBytes=async bytes=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),v=>v.toString(16).padStart(2,'0')).join('');
const asBytes=s=>new TextEncoder().encode(s);
const installedSkeletonDigests=new WeakMap();
function nativeSkeletonDigest(pack){
 const prove=()=>hashBytes(asBytes(JSON.stringify(pack.nativeSkeleton)));
 if(!privateInstalledPacks.has(pack))return prove();
 if(!installedSkeletonDigests.has(pack))installedSkeletonDigests.set(pack,prove());
 return installedSkeletonDigests.get(pack);
}

const sameBytes=(a,b)=>equalReviewedFixedBytes(a,b);
const pngCrcTable=Uint32Array.from({length:256},(_,i)=>{for(let k=0;k<8;k++)i=(i&1)?0xedb88320^(i>>>1):i>>>1;return i>>>0;});
const exactArray=(a,b)=>Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&a.every((v,i)=>v===b[i]);
const finiteNumber=n=>typeof n==='number'&&Number.isFinite(n);
const frozenTree=x=>{if(x&&typeof x==='object'&&!Object.isFrozen(x)){for(const v of Object.values(x))frozenTree(v);Object.freeze(x);}return x;};
export function completedVisualFrameGeometry(view){
 try{const {viewBox,rotation=0,userUnit=1}=view??{};
  return Array.isArray(viewBox)&&viewBox.length===4&&viewBox.every(finiteNumber)&&Number.isFinite(viewBox[2]-viewBox[0])&&Number.isFinite(viewBox[3]-viewBox[1])&&viewBox[2]>viewBox[0]&&viewBox[3]>viewBox[1]&&[0,90,180,270].includes(rotation)&&finiteNumber(userUnit)&&userUnit>0?{viewBox:viewBox.slice(),rotation,userUnit}:null;
 }catch{return null;}
}
// The normalized receipt is shared by publisher and installed reader. A
// review badge may be reintroduced on restore, but source/target, unresolved
// states and every retained reading/geometry field remain exact.
export function completedVisualFrameReadingStamp(row,{image=false}={}){
 try{
  const q=(image?exportImageReceipt:readReceipt)([row])[0],flags=q.unresolved??q.lines.map(()=>false);
  const groups=image?null:readOrdinaryArchiveProjectedGroups(row),continuations=new Set(groups?.flatMap(g=>g.ordinals.slice(1))??[]);
  if(q.lines.some((v,i)=>!v.trim()||(continuations.has(i)?q.result[i]!=='' :!q.result[i]?.trim()))||q.nativeLabelReadings?.length||q.nativeStepReadings?.length)return null;
  // Exact ambiguous original bitmap fragments remain explicitly preserved
  // observations, not untranslated readable text. They cannot deny the
  // rest of a fully placed page; any unclassified/missing source still does.
  if(image){
   const r=q.imageReview,observations=q.publicImageOcrObservations??[],marked=new Set(observations);
   if(!r||r.uncertain!==observations.length||r.untranslated||r.unplaced||r.deferred||r.graphicSourceUnknown||flags.some((v,i)=>v!==marked.has(i)))return null;
  }else if(flags.some(Boolean))return null;
  const {review,caution,unresolved,...rest}=q;
  return JSON.stringify({...rest,unresolved:flags,...(groups?{ordinaryExactWholeProjection:groups}:{})});
 }catch{return null;}
}
const completedFrameKeys=new Set(['schema','edition','rawBytes','recipe','page','complete','sourceOnly','automaticStore','paintAuthority','saveAuthority','placementIncomplete','geometry','width','height','bodySHA','imageSHA','beforeSHA','afterSHA','before','after','captureRecipe','packageSHA','beforeCaptureSHA','afterCaptureSHA','rows','layout','overflow','localCapture','retainedCombinedProofSHA','retainedSearchableProofSHA','retainedSearchProofSHA']);
const privateFrameChecks=new WeakMap(),privateCompletedSnapshots=new WeakMap();
function immutableSourceDerivedProof(q){
 if(!q)return null;
 // Freeze the private genuine body itself, retaining its WeakMap marker;
 // independently snapshot record/rows so no public JSON import aliases it.
 return frozenTree({...structuredClone({...q,body:null}),body:q.body});
}
function readSourceDerivedPage(pack,page,f){
 const saved=privateFrameChecks.get(f);
 if(saved?.pack===pack&&f.page===page)return saved.proof;
 return f?.retainedSearchableProofSHA!==undefined?readRetainedSearchablePage(pack,page):f?.retainedCombinedProofSHA!==undefined?readRetainedOxsCombinedPage(pack,page):null;
}

function completedFrameHeader(f,p,{allowLocalCapture=false}={}){
 const installed=privateInstalledPacks.has(p)&&privateInstalledFrames.has(f)&&allowLocalCapture!==true,previous=installed?privateFrameChecks.get(f):null;
 if(previous?.pack===p)return previous.valid;
 const combined=f?.retainedCombinedProofSHA!==undefined,searchable=f?.retainedSearchableProofSHA!==undefined;
 let proof=null;
 if(searchable){proof=readRetainedSearchableFrameProof(f,p);if(!proof)return false;}
 if(f?.retainedSearchProofSHA!==undefined&&!combined)return false;
 if(combined){proof=readRetainedOxsCombinedFrameProof(f,p);if(!proof)return false;}
 if(hasExactAuthoredTailVariant(p?.rawSHA,f?.page)&&(!searchable||combined||f.localCapture===true||!proof?.effectiveSourceVariant||!['exact-current-authored-outline-local-archive-v1','exact-current-authored-tail-local-archive-v1','exact-current-authored-tail-accepted-local-archive-v1','actual-current-authored-source-callback-archive-v1'].includes(proof.record?.effectiveTailArchive?.kind)))return false;
 const valid=!!f&&!!p&&digest.test(p.rawSHA??'')&&digest.test(p.recipe??'')&&Number.isSafeInteger(p.rawBytes)&&p.rawBytes>0&&Reflect.ownKeys(f).every(k=>completedFrameKeys.has(k))&&f.schema===completedSchema&&f.edition===p.rawSHA&&f.rawBytes===p.rawBytes&&f.recipe===p.recipe&&Number.isSafeInteger(f.page)&&f.page>=1&&f.page<=p.pages&&f.complete===true&&f.sourceOnly===true&&f.paintAuthority===false&&f.saveAuthority===false&&f.automaticStore===false&&(f.placementIncomplete===undefined||f.placementIncomplete===false)&&[f.bodySHA,f.imageSHA,f.beforeSHA,f.afterSHA,f.captureRecipe,f.beforeCaptureSHA,f.afterCaptureSHA].every(x=>digest.test(x??''))&&(f.localCapture===true?allowLocalCapture===true&&f.packageSHA===null:(f.localCapture===undefined||f.localCapture===false)&&digest.test(f.packageSHA??''))&&Number.isSafeInteger(f.width)&&Number.isSafeInteger(f.height)&&f.width>0&&f.height>0&&f.width<=0x7fffffff&&f.height<=0x7fffffff&&Number.isSafeInteger(f.width*f.height*4)&&typeof f.before==='string'&&typeof f.after==='string';
 if(installed)privateFrameChecks.set(f,{pack:p,valid,proof:valid?immutableSourceDerivedProof(proof):null});
 return valid;
}
function decodeCompletedPng(s,w,h){
 try{
  if(typeof s!=='string'||s.length<44||s.length%4!==0)return null;
  const binary=atob(s);if(btoa(binary)!==s)return null;
  const bytes=new Uint8Array(binary.length);for(let i=0;i<bytes.length;i++)bytes[i]=binary.charCodeAt(i);const v=new DataView(bytes.buffer);
  if(bytes.length<33||![137,80,78,71,13,10,26,10].every((n,i)=>bytes[i]===n)||v.getUint32(8)!==13||[73,72,68,82].some((n,i)=>bytes[i+12]!==n)||v.getUint32(16)!==w||v.getUint32(20)!==h)return null;
  let offset=8,idat=false,end=false;
  while(offset+12<=bytes.length){
   const size=v.getUint32(offset),type=String.fromCharCode(...bytes.subarray(offset+4,offset+8));
   if(size>bytes.length-offset-12||!/^[A-Za-z]{4}$/u.test(type)||offset===8&&type!=='IHDR'||offset!==8&&type==='IHDR')return null;
   let sum=0xffffffff;for(let k=offset+4;k<offset+8+size;k++)sum=pngCrcTable[(sum^bytes[k])&255]^(sum>>>8);
   if(((sum^0xffffffff)>>>0)!==v.getUint32(offset+8+size))return null;
   if(type==='IDAT'&&size>0)idat=true;
   offset+=12+size;
   if(type==='IEND'){if(size!==0||offset!==bytes.length)return null;end=true;break;}
  }
  return idat&&end?bytes:null;
 }catch{return null;}
}
function completedFrameRows(f,body,concealedOrdinals=[]){
 const groups=readOrdinaryArchiveProjectedGroups(body);
 if(f.rows===undefined)return groups?false:null;
 if(!Array.isArray(f.rows))return false;
 const seen=new Set(),members=new Set(),out=[];
 for(const r of f.rows){
  if(!r||Reflect.ownKeys(r).length!==5||!['rowId','source','translation','memberOrdinals','boxes'].every(k=>Object.hasOwn(r,k))||!Number.isSafeInteger(r.rowId)||seen.has(r.rowId)||typeof r.source!=='string'||typeof r.translation!=='string'||!r.translation.trim()||!Array.isArray(r.memberOrdinals)||!r.memberOrdinals.length||!r.memberOrdinals.includes(r.rowId)||r.memberOrdinals.some((i,k)=>!Number.isSafeInteger(i)||i<0||i>=body.lines.length||members.has(i)||k>0&&i!==r.memberOrdinals[k-1]+1)||!Array.isArray(r.boxes)||!r.boxes.length)return false;
  const sources=r.memberOrdinals.map(i=>body.lines[i]);
  if(r.source!==sources.join(' ')||!ordinaryArchiveFrameRowMatches(body,r)||r.boxes.some(b=>!Array.isArray(b)||b.length!==4||!b.every(finiteNumber)||b[0]<0||b[1]<0||b[2]>f.width||b[3]>f.height||b[2]<=b[0]||b[3]<=b[1]))return false;
  seen.add(r.rowId);r.memberOrdinals.forEach(i=>members.add(i));
  out.push({rowId:r.rowId,source:r.source,translation:r.translation,memberOrdinals:r.memberOrdinals.slice(),boxes:r.boxes.map(b=>b.slice())});
 }
 if(groups?.some(g=>!out.some(r=>r.rowId===g.ordinals[0]&&ordinaryArchiveFrameRowMatches(body,r)&&exactArray(r.memberOrdinals,g.ordinals))))return false;
 // Actual partial selectable metadata can remain with a valid image
 // for preview, but never supplies cold direct export row custody.
 return body.lines.every((_,i)=>members.has(i)||concealedOrdinals.includes(i))&&!concealedOrdinals.some(i=>members.has(i))?out:null;
}
// One metadata contract for live snapshots, archive storage and readback.
// It preserves proved source ownership, not Save or paint authorization.
const layoutScalarKeys=['page','kind','state','source','translation','reason','previewOnly','saveVerified','blocker','sourceFragmentOnly','sourceTargetOnlyNote','sourceRowOrdinal','sourceOperatorIndex','fragmentIndex','sourceControlRole','tightMask','previewDraft','sourceMaskPixels','semanticApproved'];
const layoutGeometryKeys=['sourceBox','box','anchor'],linkedVisualScalarKeys=['sourceLinkId','sourceLinkUrl'],linkedVisualGeometryKeys=['sourceLinkBox','targetLinkBox','targetUnderlineBox'],metadataKeys=new Set([...layoutScalarKeys,...layoutGeometryKeys,...linkedVisualScalarKeys,...linkedVisualGeometryKeys]);
const layoutRect=r=>Array.isArray(r)&&r.length===4&&r.every(Number.isFinite);
export function captureVisualDraftLayoutMetadata(xs){
 return Object.freeze((Array.isArray(xs)?xs:[]).map(x=>Object.freeze(Object.fromEntries(layoutScalarKeys.filter(k=>['string','number','boolean'].includes(typeof x?.[k])&&(typeof x[k]!=='number'||Number.isFinite(x[k]))).map(k=>[k,x[k]]).concat(layoutGeometryKeys.flatMap(k=>layoutRect(x?.[k])?[[k,Object.freeze(x[k].slice())]]:[]),x?.kind==='ordinary-linked-inline-product'?linkedVisualScalarKeys.flatMap(k=>typeof x[k]==='string'?[[k,x[k]]]:[]).concat(linkedVisualGeometryKeys.flatMap(k=>layoutRect(x[k])?[[k,Object.freeze(x[k].slice())]]:[])):[])))));
}
export function validateCompletedVisualLayoutMetadata(layout,page){
 if(!Array.isArray(layout))return null;
 for(const r of layout){
  if(!r||typeof r!=='object'||Array.isArray(r)||Reflect.ownKeys(r).some(k=>!metadataKeys.has(k)||!Object.hasOwn(Object.getOwnPropertyDescriptor(r,k)??{},'value')||([...layoutGeometryKeys,...linkedVisualGeometryKeys].includes(k)?!layoutRect(r[k]):!['string','number','boolean'].includes(typeof r[k])||typeof r[k]==='number'&&!Number.isFinite(r[k])))||r.page!==undefined&&r.page!==page||r.saveVerified===true||typeof r.state==='string'&&/(?:held|unplaced|overflow|untranslated|not-run)/iu.test(r.state))return null;
  if(['sourceRowOrdinal','sourceOperatorIndex','fragmentIndex','sourceMaskPixels'].some(k=>r[k]!==undefined&&(!Number.isSafeInteger(r[k])||r[k]<0)))return null;
  if(r.sourceOperatorIndex!==undefined||['reviewed-ui-source-cell','reviewed-ui-adjacent-source-cell','reviewed-ui-inner-source-cell'].includes(r.kind)){
   const direct=r.kind==='reviewed-ui-source-cell'&&r.state==='ocr-image-text-replaced',adjacent=r.kind==='reviewed-ui-adjacent-source-cell'&&r.state==='image-caption',inner=r.kind==='reviewed-ui-inner-source-cell'&&r.state==='image-caption';
   if(!direct&&!adjacent&&!inner||r.previewOnly!==true||r.saveVerified!==false||!Number.isSafeInteger(r.sourceRowOrdinal)||!Number.isSafeInteger(r.sourceOperatorIndex)||!layoutGeometryKeys.every(k=>layoutRect(r[k])&&r[k][0]<r[k][2]&&r[k][1]<r[k][3]))return null;
   if(r.sourceTargetOnlyNote!==undefined&&(!adjacent||r.sourceTargetOnlyNote!==true))return null;
   if(adjacent&&r.box[0]<r.anchor[2]&&r.anchor[0]<r.box[2]&&r.box[1]<r.anchor[3]&&r.anchor[1]<r.box[3])return null;
   if(inner&&(r.box[0]<r.anchor[0]||r.box[1]<r.anchor[1]||r.box[2]>r.anchor[2]||r.box[3]>r.anchor[3]||r.box[0]<r.sourceBox[2]&&r.sourceBox[0]<r.box[2]&&r.box[1]<r.sourceBox[3]&&r.sourceBox[1]<r.box[3]))return null;
  }
  const links=[...linkedVisualScalarKeys,...linkedVisualGeometryKeys];if(links.some(k=>r[k]!==undefined)&&(r.kind!=='ordinary-linked-inline-product'||r.state!=='decoration-aligned'||r.previewOnly!==true||r.saveVerified!==false||r.source!==r.translation||!/^\d+R\d*$/u.test(r.sourceLinkId)||!/^https?:\/\//iu.test(r.sourceLinkUrl)||!linkedVisualGeometryKeys.every(k=>layoutRect(r[k])&&r[k][0]<r[k][2]&&r[k][1]<r[k][3])))return null;
  if(r.sourceFragmentOnly===true&&(r.state!=='ocr-image-text-replaced'||r.tightMask!==true||r.previewDraft!==true||r.semanticApproved!==false||r.saveVerified!==false||!Number.isSafeInteger(r.sourceRowOrdinal)||!Number.isSafeInteger(r.fragmentIndex)||!Number.isSafeInteger(r.sourceMaskPixels)||r.sourceMaskPixels<=0||!layoutGeometryKeys.every(k=>layoutRect(r[k])&&r[k][0]<r[k][2]&&r[k][1]<r[k][3])||r.blocker!==undefined))return null;
 }
 return captureVisualDraftLayoutMetadata(layout);
}
function completedFrameMetadata(f){
 if(f.overflow!==undefined&&(!Array.isArray(f.overflow)||f.overflow.length>0))return null;
 const layout=validateCompletedVisualLayoutMetadata(f.layout??[],f.page);
 return layout?{layout,overflow:[]}:null;
}
// Shared source-only validator. It may inspect caller fixtures for unit
// tests/publishing, but only the private installed reader can mint a receipt.
export function validateCompletedVisualFrameRecord(f,p,{body,image,geometry,allowLocalCapture=false}={}){
 try{
  if(!completedFrameHeader(f,p,{allowLocalCapture}))return null;
  const caption=p.sourceWordmarkCaptionReview;
  if(caption?.page===f.page&&f.localCapture!==true){
   if(!validateInstalledWordmarkCaptionReview(p))return null;
   const historical=f.beforeSHA===caption.beforeSHA&&f.afterSHA===caption.afterSHA&&f.afterCaptureSHA===caption.afterSHA&&f.packageSHA===caption.basePackageSHA&&f.captureRecipe===caption.baseCaptureRecipe;
   if(!historical){
    // An independently captured later complete frame can preserve the exact
    // already approved source wordmark and all three readable translations.
    // The original historical caption pin is still required; never force
    // its obsolete capture/layout bytes on a later independently bound frame.
    const current=readRetainedSearchableFrameProof(f,p),q=current?.record,review=q?.existingGraphicReview,image=p.images?.[f.page-1];
    if(!review||review.schema!=='actual-existing-complete-adjacent-graphic-source-v1'||q.graphics?.length!==3||q.graphics.some(x=>x.ownerRGBA!==caption.sourceAsset.rgbaSHA)||JSON.stringify(current.images.lines)!==JSON.stringify(image.lines)||JSON.stringify(current.images.result)!==JSON.stringify(image.result))return null;
   }
  }

  const retained=readSourceDerivedPage(p,f.page,f),sourceSection=retained?.effectiveSourceVariant??p.nativeSkeleton?.[f.page-1];
  const sourceGeometry=completedVisualFrameGeometry(sourceSection?.view),storedGeometry=completedVisualFrameGeometry(f.geometry),currentGeometry=completedVisualFrameGeometry(geometry??sourceGeometry);
  if(!sourceGeometry||!storedGeometry||!currentGeometry||!exactArray(sourceGeometry.viewBox,storedGeometry.viewBox)||sourceGeometry.rotation!==storedGeometry.rotation||sourceGeometry.userUnit!==storedGeometry.userUnit||!exactArray(currentGeometry.viewBox,storedGeometry.viewBox)||currentGeometry.rotation!==storedGeometry.rotation||currentGeometry.userUnit!==storedGeometry.userUnit)return null;
  const [x,y,r,t]=sourceGeometry.viewBox,rotated=sourceGeometry.rotation%180!==0,w=rotated?t-y:r-x,h=rotated?r-x:t-y;
  if(Math.abs(f.height-f.width*h/w)>1.5&&Math.abs(f.width-f.height*w/h)>1.5)return null;
  const savedBody=body??retained?.body??projectRetainedDraftAlignment({edition:p.rawSHA,body:readReceipt(p.body)})[f.page-1],savedImage=image??retained?.images??readReceipt(p.images)[f.page-1];
  if(readOrdinaryArchiveProjectedGroups(savedBody)&&f.localCapture!==true&&!(f.retainedSearchableProofSHA!==undefined&&retained))return null;
  if(sourceSection?.units?.length!==savedBody?.lines?.length||sourceSection.units.some((u,i)=>u.orig!==savedBody.lines[i]||u.text!==savedBody.lines[i]))return null;
  const bodyStamp=completedVisualFrameReadingStamp(savedBody),imageStamp=completedVisualFrameReadingStamp(savedImage,{image:true});
  if(!bodyStamp||!imageStamp||retained&&(completedVisualFrameReadingStamp(retained.body)!==bodyStamp||completedVisualFrameReadingStamp(retained.images,{image:true})!==imageStamp))return null;
  const before=decodeCompletedPng(f.before,f.width,f.height),after=decodeCompletedPng(f.after,f.width,f.height),rows=completedFrameRows(f,savedBody,retained?.concealedOrdinals),metadata=completedFrameMetadata(f);
  if(!before||!after||rows===false||!metadata||(savedBody.lines.some((source,i)=>source!==savedBody.result[i])||savedImage.lines.some((source,i)=>source!==savedImage.result[i]))&&sameBytes(before,after))return null;
  return {bodyStamp,imageStamp,before,after,rows,geometry:storedGeometry,concealedOrdinals:retained?.concealedOrdinals?.slice()??[],sourcePhotoOnly:retained?.record?.photoOnly===true,sourceNontextRasterOnly:retained?.record?.graphics?.kind==='native-raster-nontext-pattern'&&retained?.record?.photoOnly===false,sourceVectorOnly:['native-vector-table','native-vector-text'].includes(retained?.record?.graphics?.kind)&&retained?.record?.photoOnly===false,inlineCoveredImageOrdinals:retained?.inlineCoveredImageOrdinals?.slice()??[],unreadableImageOrdinals:retained?.unreadableImageOrdinals?.slice()??[],...metadata};
 }catch{return null;}
}
// Publisher helper: exact current complete capture records use one schema
// and shared digest algorithm. This is not a runtime or native authority.
export async function createBundledCompletedVisualFrameRecord({pack,page,body,image,geometry,before,after,width,height,rows,layout,overflow,captureRecipe,packageSHA,beforeCaptureSHA,afterCaptureSHA,localCapture=false,retainedCombinedProofSHA,retainedSearchableProofSHA,retainedSearchProofSHA}={}){
 try{
  if(!(before instanceof Uint8Array)||!(after instanceof Uint8Array)||!pack||!Number.isSafeInteger(page)||page<1||page>pack.pages)return null;
  if(!digest.test(pack.nativeSkeletonSHA??'')||await nativeSkeletonDigest(pack)!==pack.nativeSkeletonSHA)return null;
  const b=before.slice(),a=after.slice(),encode=x=>{let s='';for(let i=0;i<x.length;i+=0x4000)s+=String.fromCharCode(...x.subarray(i,i+0x4000));return btoa(s);};
  const groupBody=localCapture===true&&readOrdinaryArchiveProjectedGroups(pack.body?.[page-1])?pack.body[page-1]:null;
  const retained=readSourceDerivedPage(pack,page,{retainedCombinedProofSHA,retainedSearchableProofSHA}),saved=groupBody??retained?.body??projectRetainedDraftAlignment({edition:pack.rawSHA,body:readReceipt(pack.body)})[page-1],savedImage=retained?.images??readReceipt(pack.images)[page-1];
  const bodyStamp=completedVisualFrameReadingStamp(body??saved),imageStamp=completedVisualFrameReadingStamp(image??savedImage,{image:true});
  if(!bodyStamp||!imageStamp||bodyStamp!==completedVisualFrameReadingStamp(saved)||imageStamp!==completedVisualFrameReadingStamp(savedImage,{image:true}))return null;
  const [bodySHA,imageSHA,beforeSHA,afterSHA]=await Promise.all([asBytes(bodyStamp),asBytes(imageStamp),b,a].map(hashBytes));
  const normalizedRows=rows===undefined?undefined:structuredClone(rows);
  // Existing current visual collector's unchanged source row intentionally
  // has no memberOrdinals. Admit the exact unchanged literal only; no
  // inferred grouping or target text is manufactured.
  if(Array.isArray(normalizedRows))for(const r of normalizedRows)if(r&&r.memberOrdinals===undefined&&Number.isSafeInteger(r.rowId)&&r.rowId>=0&&r.source===r.translation&&saved.lines[r.rowId]===r.source&&saved.result[r.rowId]===r.translation)r.memberOrdinals=[r.rowId];
  const f={schema:completedSchema,edition:pack.rawSHA,rawBytes:pack.rawBytes,recipe:pack.recipe,page,complete:true,sourceOnly:true,automaticStore:false,paintAuthority:false,saveAuthority:false,geometry:completedVisualFrameGeometry(geometry??pack.nativeSkeleton?.[page-1]?.view),width,height,bodySHA,imageSHA,beforeSHA,afterSHA,before:encode(b),after:encode(a),captureRecipe,packageSHA,beforeCaptureSHA:beforeCaptureSHA??beforeSHA,afterCaptureSHA:afterCaptureSHA??afterSHA,...(localCapture?{localCapture:true}:{}),...(retainedCombinedProofSHA!==undefined?{retainedCombinedProofSHA}:{}),...(retainedSearchableProofSHA!==undefined?{retainedSearchableProofSHA}:{}),...(retainedSearchProofSHA?{retainedSearchProofSHA}:{}),...(normalizedRows!==undefined?{rows:normalizedRows}:{}),...(layout!==undefined?{layout:structuredClone(layout)}:{}),...(overflow!==undefined?{overflow:structuredClone(overflow)}:{})};
  return validateCompletedVisualFrameRecord(f,pack,{allowLocalCapture:localCapture===true,...(groupBody?{body:body??saved,image:image??savedImage}:{})})&&sameBytes(before,b)&&sameBytes(after,a)?f:null;
 }catch{return null;}
}
// Actual current-page capture can archive under an installed prior even
// before a v2 page exists. The private pack custody never comes from a
// caller field, and local captures are explicitly not publishable.
export async function captureInstalledCompletedVisualFrame(prior,{current,...capture}={}){
 try{
  const issued=installedFramePacks.get(prior),page=capture.page;
  if(!issued||prior.revision!==issued.recipe||typeof current!=='function'||current()!==true||!Number.isSafeInteger(page)||page<1||page>issued.pack.pages)return null;
  const body=prior.body[page-1],image=prior.images[page-1],bodyStamp=completedVisualFrameReadingStamp(body),imageStamp=completedVisualFrameReadingStamp(image,{image:true});
  if(!bodyStamp||!imageStamp||completedVisualFrameReadingStamp(capture.body??body)!==bodyStamp||completedVisualFrameReadingStamp(capture.image??image,{image:true})!==imageStamp)return null;
  const live=()=>installedFramePacks.get(prior)===issued&&prior.revision===issued.recipe&&prior.body[page-1]===body&&prior.images[page-1]===image&&completedVisualFrameReadingStamp(body)===bodyStamp&&completedVisualFrameReadingStamp(image,{image:true})===imageStamp&&current()===true;
  if(!live())return null;
  const record=await createBundledCompletedVisualFrameRecord({...capture,pack:issued.pack,body:capture.body??body,image:capture.image??image});
  return record&&live()?record:null;
 }catch{return null;}
}
function registerCompletedVisualFrames(prior,p,frames){
 installedFramePacks.set(prior,{pack:p,recipe:p.recipe});
 const candidates=frames.filter(f=>completedFrameHeader(f,p)),pages=candidates.map(f=>f.page);
 const unique=candidates.filter(f=>pages.filter(page=>page===f.page).length===1);
 if(!unique.length)return;
 const records=new Map(unique.map(f=>[f.page,privateInstalledFrames.has(f)?f:frozenTree(structuredClone(f))]));
 completedVisualFrames.set(prior,{pack:p,records,edition:p.rawSHA,recipe:p.recipe});
 prior.completedFramePages=Object.freeze([...records.keys()].sort((a,b)=>a-b));
}
// A source-derived bitmap can contain two independently verified image
// readings in one visible local caption. The catalogue claims remain
// separate for terminology, but the exact current source and identical
// physical owner do not require a second duplicate visible reading.
const retainedClaimEquivalent=(c,target)=>target===currentReviewedPublicGraphicTarget(c);
// An originally cropped, composited strip claim can be superseded by a later
// independently approved whole-photo owner carrying the very same source.
// The exact local original crop was verified against both owner and claim
// RGBA hashes; this is source-reading coverage, never native paint/Save.
const retainedCompositeClaimPins=Object.freeze([Object.freeze({
 claimSHA:'714c046acf1a4b9df11ef6f562ad7f1905e054d50004e5a52c2e948effc1c3f6',
 groupSHA:'df4db827db9061b1ab4cc13e4926cf98cbf02edb3359c07cafaf2939ccc74fb1',
 sourceReviewSHA:'4381e1aa9e170d4270426c5863fba1d94b35dbf6cda6baa3f4685f4652518ca9',
 ownerInventorySHA:'099abb089685887695913f7f372c4a7733398d90d83a3fd3fa8c7425e4cac549',
 ownerId:'stripes:6032d2a4cfa15539e63c725a70503198fbf487742b991bb3efdcf65a4a6f9436',
 ownerRGBA:'a976e677f35ad96f384ccada1df618a7e59635a81acdefb0843d5c9113270043',
 oldCrop:Object.freeze([170,117,246,174]),oldCropRGBA:'98dec33a05817be0db659a1d96766922a26df39b29d18e75a4915046b0fee8bd',
 currentCrop:Object.freeze([170,117,242,176]),currentCropRGBA:'b40e53ad857717b001395add8223613bd454bcd59be1fd5a096bd2bd2b66012d',
 graphicSHA:'0e878c907885c60ea281bb687e922f6275b6f50447c472c7361230b7801489d7',
 graphicReviewSHA:'bf0c5202035b76794118e01ddc5d2a366b54f6e127c3a0c64ec5ac7057636d33',
 currentTargetSHA:'3c51de0b346e3bd96b11fa762a9859fc9cd8051208670f92eec6e19de8a06be9'
})]);
function retainedCompositeOwnerCoversClaim(retained,claim){
 try{
  if(!currentImageClaims.includes(claim)||claim.proofKind!=='ordered-strip-composited-reading-only')return false;
  const h=x=>boundedSourceSHA256(JSON.stringify(x)),pin=retainedCompositeClaimPins.find(p=>p.claimSHA===h(claim)),record=retained?.record,review=record?.localGraphicReview;
  if(!pin||record?.edition!==claim.edition||record.page!==claim.page||record.geometry?.rotation!==claim.rotation||record.sourceReviewSHA!==pin.sourceReviewSHA||
   review?.schema!=='actual-current-source-owned-graphic-notes-v1'||review.sourceOnly!==true||review.automaticStore!==false||review.paintAuthority!==false||review.saveAuthority!==false||h(review)!==pin.graphicReviewSHA)return false;
  const group=publicCompositedSourceGroups.find(g=>g.id===claim.group&&g.edition===claim.edition&&g.page===claim.page&&g.rotation===claim.rotation&&g.sourceGeometrySHA===claim.sourceGeometrySHA&&g.kind==='strip-all'&&g.claims.includes(claim));
  const source=currentPhotoSources.entries.find(s=>s.edition===claim.edition&&s.page===claim.page&&h(s)===pin.sourceReviewSHA),proof=source?.compositeRasterProof;
  if(!group||h(group)!==pin.groupSHA||proof?.schema!=='exact-contiguous-original-raster-strips-v1'||proof.ownersSHA!==pin.ownerInventorySHA||h(source.objects)!==pin.ownerInventorySHA||review.sourceInventorySHA!==pin.ownerInventorySHA)return false;
  const owners=source.objects.filter(o=>o.ownerId===pin.ownerId&&o.rgbaSHA===pin.ownerRGBA&&o.ownerType==='contiguous-inline-raster-strips');
  if(owners.length!==1)return false;const owner=owners[0],b=owner.box,a=claim.anchor,crop=pin.oldCrop;
  const near=(x,y)=>Number.isFinite(x)&&Number.isFinite(y)&&Math.abs(x-y)<=1e-6;
  const sx=(b[2]-b[0])/owner.width,sy=(b[3]-b[1])/owner.height;
  if(!Array.isArray(owner.parts)||owner.parts.length!==owner.height||!exactArray(claim.regionPixels,[0,0,claim.width,claim.height])||
   ![(a[0]-b[0])/sx,(b[3]-a[3])/sy,(a[2]-b[0])/sx,(b[3]-a[1])/sy].every((x,i)=>near(x,crop[i]))||
   crop[2]-crop[0]!==claim.width||crop[3]-crop[1]!==claim.height||claim.rgbaSHA!==pin.oldCropRGBA||claim.regionRGBAsha!==pin.oldCropRGBA||group.owners.length!==claim.height)return false;
  // Exact contiguous original strips and physical subregion; no OCR or
  // approximate coordinate/word matching may create this supersession.
  if(!group.owners.every((g,i)=>{const part=owner.parts[crop[1]+i];return Array.isArray(part)&&part[0]===g.operatorIndex&&part[4]===g.rgbaSHA&&exactArray(g.dimensions,[owner.width,1])&&near(g.anchor[0],b[0])&&near(g.anchor[2],b[2])&&near(g.anchor[1],part[2])&&near(g.anchor[3],part[3])&&g.opaque===true&&g.regions?.length===1&&exactArray(g.regions[0].rawPixelBox,[crop[0],0,crop[2],1])&&g.regions[0].subRegionOpaque===true;}))return false;
  const preserved=review.preservedOwners?.filter(o=>o.ownerId===owner.ownerId&&o.assetSHA===owner.rgbaSHA&&o.rawAssetSHA===owner.rawAssetSHA&&o.sourcePhotoRGBASHA===o.afterPhotoRGBASHA);
  const graphics=record.graphics?.filter(g=>h(g)===pin.graphicSHA&&g.ownerId===owner.ownerId&&g.ownerRGBA===owner.rgbaSHA&&g.source===claim.source&&exactArray(g.sourceAssetBox,pin.currentCrop)&&g.sourceAssetCropSHA===pin.currentCropRGBA&&boundedSourceSHA256(g.target)===pin.currentTargetSHA);
  if(preserved?.length!==1||graphics?.length!==1)return false;const target=graphics[0].target,images=retained.images;
  // Only the redundant exact original parenthetical is omitted, never a
  // changed technical term or arbitrary older source claim.
  return currentReviewedPublicGraphicTarget(claim)===target&&images.lines.filter((x,i)=>x===claim.source&&images.result[i]===target&&images.unresolved?.[i]!==true).length===1;
 }catch{return false;}
}
// Different exact representations of the same original DCT image, not a
// new translation: the local original PDF xref6 raw stream and decoded
// RGB(A) image plus subregion were independently matched to the current
// reviewed archive and the historical catalogue. The latter carried the
// redundant alternate rendering 裝有下電極; current retained label 含下電極.
// Source coverage only: never a native paint or Save authority.
function retainedRawStreamOwnerCoversClaim(retained,claim){
 try{
  if(!currentImageClaims.includes(claim)||boundedSourceSHA256(JSON.stringify(claim))!=='33ba6349af21fd26eb9b380fdc0652552cf85ec1ae5fd7bc118627704c2682c5')return false;
  const q=retained?.record,h=x=>boundedSourceSHA256(JSON.stringify(x));
  if(retained.proofSHA!=='953af653952fe41e406c9d82e3b396ee608634638cc6115fc8b35b000c373b8c'||h(q)!==retained.proofSHA||q.protectedDelta!==0||q.exteriorDelta!==0||q.page!==claim.page)return false;
  const owners=q.photos.filter(o=>o.xref===6&&o.assetSHA==='2b4ed15afb2c87c31b3054841a84ee70654566fd4d2dfc3ba4711e16c951e0ab'&&h(o)==='f4eb364031b9f7b65f9cf76ac86a892fc79ad268c013152b3c2cef44ca21484b');
  const graphics=q.graphics.filter(g=>h(g)==='cfbc05b4303457dba21185c45d8a67eabed6c2b01096c20877724ae8ee6451ca'&&g.source===claim.source&&g.target==='含下電極');
  if(owners.length!==1||graphics.length!==1||claim.operatorIndex!==134||claim.width!==571||claim.height!==379||claim.rgbaSHA!=='e9ea4bbe81acfa5da180c09f247b773369b9d67c9904356a4468f44b6f300e87'||claim.regionRGBAsha!=='3876cdbd6b69007fb627c667ac97ee14ea63b86d45821e3a7fdd90cb909f6778'||claim.target!=='裝有下電極')return false;
  const owner=owners[0],g=graphics[0];
  if(owner.protectedChangedPixels!==0||owner.role!=='preserved-photo-tile-with-reviewed-local-graphic'||owner.localGraphicRects.filter(x=>x.positionEvidenceSHA===g.positionEvidenceSHA&&exactArray(x.rect,g.region)).length!==1)return false;
  return retained.images.lines.filter((x,i)=>x===claim.source&&retained.images.result[i]===g.target&&retained.images.unresolved?.[i]!==true).length===1;
 }catch{return false;}
}
function retainedOwnerCoversClaim(retained,claim){
 if(retainedCompositeOwnerCoversClaim(retained,claim)||retainedRawStreamOwnerCoversClaim(retained,claim))return true;
 const rows=retained?.record?.imageRows;if(!Array.isArray(rows)||!currentImageClaims.includes(claim))return false;
 const key='rgba:'+claim.width+'x'+claim.height+':'+claim.rgbaSHA;
 const exact=rows.filter(r=>{
  if(r.ownerKey!==key||!Array.isArray(r.box)||r.box.length!==4)return false;
  if(r.source===claim.source)return retainedClaimEquivalent(claim,r.target);
  const source=r.source.split(' | '),target=r.target.split('｜');if(source.length<2||source.length!==target.length||source.filter(v=>v===claim.source).length!==1)return false;
  return retainedClaimEquivalent(claim,target[source.indexOf(claim.source)]);
 });
 return exact.length===1;
}
export function hasCurrentSourceDerivedImageClaim(prior,edition,page,claim){
 try{
  const issued=completedVisualFrames.get(prior),f=issued?.records.get(page);
  if(!f||issued.edition!==edition||prior.revision!==issued.recipe||claim.edition!==edition||claim.page!==page||claim.rotation!==f.geometry?.rotation||!currentImageClaims.includes(claim))return false;
  const retained=readSourceDerivedPage(issued.pack,page,f),image=prior.images[page-1],stamp=completedVisualFrameReadingStamp(image,{image:true});
  return !!retained&&!!stamp&&stamp===completedVisualFrameReadingStamp(retained.images,{image:true})&&boundedSourceSHA256(stamp)===f.imageSHA&&retainedOwnerCoversClaim(retained,claim);
 }catch{return false;}
}
// An adjacent source label may already be fully positioned in an independently
// accepted ordinary archive. Verify the actual protected photo and exact
// source marker, not just the serialized marker or a native intent. The
// strict native/SOP paths are not granted Save authority by this receipt.
export function hasCurrentVerifiedAdjacentArchiveImageReadings(prior,page,image){
 try{
  const issued=completedVisualFrames.get(prior),f=issued?.records.get(page),markers=image?.publicImageSourceReadings;
  if(!f||prior.revision!==issued.recipe||!Array.isArray(markers)||!markers.length)return false;
  const retained=readSourceDerivedPage(issued.pack,page,f),r=retained?.record,stamp=completedVisualFrameReadingStamp(image,{image:true});
  if(!r||r.sourcePhotoKind!=='current-adjacent-graphic-source-review'||r.sourceOnly!==true||r.automaticStore!==false||r.paintAuthority!==false||r.saveAuthority!==false||r.protectedDelta!==0||r.exteriorDelta!==0||
     !stamp||stamp!==completedVisualFrameReadingStamp(prior.images[page-1],{image:true})||stamp!==completedVisualFrameReadingStamp(retained.images,{image:true})||boundedSourceSHA256(stamp)!==f.imageSHA||
     r.sourceReview?.edition!==issued.edition||r.sourceReview?.page!==page||r.sourceReview?.rawBytes!==issued.pack.rawBytes||r.sourceReview?.pageCount!==issued.pack.pages||r.sourceReview.inventory?.annotationUnknown!==false||r.sourceReview.inventory?.unboundRaster!==false||
     !Array.isArray(r.sourceReview.objects)||!Array.isArray(r.photos)||!Array.isArray(r.graphics)||r.photos.length!==r.sourceReview.objects.length)return false;
  const photoProof=(o)=>r.photos.filter(p=>p.xref===o.xref&&p.assetSHA===o.rgbaSHA&&exactArray(p.sourceBox,o.box)&&p.changedPixels===0&&digest.test(p.sourceCropRGBASHA??'')&&p.sourceCropRGBASHA===p.afterCropRGBASHA);
  if(r.sourceReview.objects.some(o=>photoProof(o).length!==1))return false;
  const seen=new Set();
  for(const m of markers){
   const i=m?.i;if(!Number.isSafeInteger(i)||i<0||i>=image.lines.length||seen.has(i)||image.unresolved?.[i]===true)return false;seen.add(i);
   const claims=currentImageClaims.filter(c=>c.edition===issued.edition&&c.page===page&&c.rotation===f.geometry.rotation&&c.photoAdjacentReading===true&&c.rgbaSHA===m.owner&&exactArray(c.sourceReadingBox,m.box)&&c.source===image.lines[i]&&currentReviewedPublicGraphicTarget(c)===image.result[i]);
   if(claims.length!==1)return false;const c=claims[0],o=r.sourceReview.objects.filter(o=>o.operatorIndex===c.operatorIndex&&o.rgbaSHA===c.rgbaSHA&&o.width===c.width&&o.height===c.height&&exactArray(o.box,c.anchor));
   if(o.length!==1||photoProof(o[0]).length!==1)return false;
   const g=r.graphics.filter(g=>g.ordinal===i&&g.sourceOwner===m.owner&&exactArray(g.sourceBox,m.box)&&g.source===c.source&&g.target===currentReviewedPublicGraphicTarget(c)&&g.priorWhite===true&&Array.isArray(g.boxes)&&g.boxes.length>0&&Array.isArray(g.changedInkPixels)&&g.changedInkPixels.length===g.boxes.length&&g.changedInkPixels.every(x=>Number.isSafeInteger(x)&&x>0)&&Array.isArray(g.afterCropRGBASHA)&&g.afterCropRGBASHA.length===g.boxes.length&&g.afterCropRGBASHA.every(x=>digest.test(x)));
   if(g.length!==1)return false;
  }
  return true;
 }catch{return false;}
}
// A complete independently reviewed current graphic owner supersedes its old
// provisional OCR rows. This is archive reading custody, not approval of the
// older target, a new source label, or a paint/Store/Save receipt.
function reviewedOwnerCoversClaim(retained,claim){
 const q=retained?.record,g=q?.localGraphicReview;
 if(!q||!g||q.edition!==claim.edition||q.page!==claim.page||q.geometry?.rotation!==claim.rotation||
  !['actual-current-source-owned-graphic-notes-v1','actual-current-source-ui-localization-v1'].includes(g.schema)||
  g.sourceOnly!==true||g.automaticStore!==false||g.paintAuthority!==false||g.saveAuthority!==false)return false;
 const source=currentPhotoSources.entries.find(s=>s.edition===q.edition&&s.page===q.page&&boundedSourceSHA256(JSON.stringify(s))===q.sourceReviewSHA);
 const close=(a,b)=>Array.isArray(a)&&Array.isArray(b)&&a.length===4&&b.length===4&&a.every((v,i)=>Number.isFinite(v)&&Number.isFinite(b[i])&&Math.abs(v-b[i])<=1e-6);
 const owners=source?.objects?.filter(o=>o.rgbaSHA===claim.rgbaSHA&&o.operatorIndex===claim.operatorIndex&&o.width===claim.width&&o.height===claim.height&&close(o.box,claim.anchor));
 if(owners?.length!==1)return false;
 const owner=owners[0],b=claim.sourceReadingBox,a=owner.box;
 if(!Array.isArray(b)||b.length!==4||!b.every(Number.isFinite)||b[2]<=b[0]||b[3]<=b[1]||b[0]<a[0]-1e-6||b[1]<a[1]-1e-6||b[2]>a[2]+1e-6||b[3]>a[3]+1e-6)return false;
 const proof=g.schema==='actual-current-source-ui-localization-v1'?g.screenOwners:g.preservedOwners;
 return Array.isArray(proof)&&proof.filter(o=>(o.ownerXref??o.xref)===owner.xref&&o.assetSHA===owner.rgbaSHA&&o.rawAssetSHA===owner.rawAssetSHA&&o.noVisiblePaint!==true&&(o.ownerOperatorIndex===undefined||o.ownerOperatorIndex===owner.operatorIndex)).length===1;
}
export function hasCurrentSourceDerivedImageOwnerReview(prior,edition,page,claim){
 try{
  const issued=completedVisualFrames.get(prior),f=issued?.records.get(page);
  if(!f||issued.edition!==edition||prior.revision!==issued.recipe||claim.edition!==edition||claim.page!==page||claim.rotation!==f.geometry?.rotation||(!currentImageClaims.includes(claim)&&!publicTechnicalImageClaims.includes(claim)))return false;
  const retained=readSourceDerivedPage(issued.pack,page,f),image=prior.images[page-1],stamp=completedVisualFrameReadingStamp(image,{image:true});
  return !!retained&&!!stamp&&stamp===completedVisualFrameReadingStamp(retained.images,{image:true})&&boundedSourceSHA256(stamp)===f.imageSHA&&reviewedOwnerCoversClaim(retained,claim);
 }catch{return false;}
}
// Preserve a current installed source-derived frame through lazy source
// hydration. This is reading/bitmap custody, not native paint or Save.
// The private issued registry, exact section text and geometry, and active
// local override plan must all agree; an arbitrary caller row is not enough.
// A private source-current archive page can also retire an older alternate
// reading of the identical complete source. This is only reading display,
// never native/paint/Save/store authority, and does not hide unmatched text.
const currentArchiveCoveredReadings=new WeakMap();
export function readCurrentArchiveCoveredReadings({prior,documentSHA,section,body,image}={}){
 try{
  const binding=currentArchiveCoveredReadings.get(body);
  if(!binding||binding.prior!==prior||binding.documentSHA!==documentSHA||binding.section!==section||binding.image!==image||!binding.current())return null;
  return binding;
 }catch{return null;}
}
export function readCurrentSourceDerivedArchiveRestorePage({prior,documentSHA,section,bodyOverrides,imageOverrides,blocked,current,registerReadingCoverage=true}={}){
 try{
  const issued=completedVisualFrames.get(prior),page=section?.p,f=issued?.records.get(page),pack=issued?.pack;
  if(!f||!current?.()||typeof blocked!=='function'||issued.edition!==documentSHA||prior.revision!==issued.recipe||f.retainedSearchableProofSHA===undefined&&f.retainedCombinedProofSHA===undefined)return null;
  const retained=readSourceDerivedPage(pack,page,f),body=prior.body[page-1],image=prior.images[page-1],source=retained?.effectiveSourceVariant??pack.nativeSkeleton[page-1],geometry=completedVisualFrameGeometry(section.view);
  const variantGeometryCurrent=()=>!retained?.effectiveSourceVariant&&!retained?.record?.localSupplierCorrection||section.units.length===source.units.length&&section.units.every((u,i)=>Array.isArray(u.boxes)&&u.boxes.length===source.units[i].boxes.length&&u.boxes.every((b,j)=>{const a=source.units[i].boxes[j];return ['x','y','w','h'].every(k=>finiteNumber(b[k])&&Math.abs(b[k]-a[k])<1e-7)&&b.text===a.text&&b.orig===a.orig&&!!b.noOverlay===!!a.noOverlay;}));
  if(!body||!image||!geometry||JSON.stringify(geometry)!==JSON.stringify(completedVisualFrameGeometry(f.geometry))||!source||!Array.isArray(section.units)||section.units.length!==source.units.length||body.lines.length!==source.units.length||section.units.some((u,i)=>u.orig!==source.units[i].orig||u.text!==source.units[i].text||body.lines[i]!==u.orig)||!Array.isArray(bodyOverrides)||bodyOverrides.length!==body.lines.length||bodyOverrides.some(Boolean)||!Array.isArray(imageOverrides)||imageOverrides.length!==image.lines.length||imageOverrides.some(Boolean)||[...body.lines,...image.lines].some(blocked))return null;
  if(!retained||!retained.searchRows&&!retained.rows||!variantGeometryCurrent())return null;
  if([...currentImageClaims,...publicTechnicalImageClaims].some(c=>c.edition===documentSHA&&c.page===page&&(retainedOwnerCoversClaim(retained,c)||reviewedOwnerCoversClaim(retained,c))&&blocked(c.source)))return null;
  const bodyStamp=completedVisualFrameReadingStamp(body),imageStamp=completedVisualFrameReadingStamp(image,{image:true});
  if(!bodyStamp||!imageStamp||bodyStamp!==completedVisualFrameReadingStamp(retained.body)||imageStamp!==completedVisualFrameReadingStamp(retained.images,{image:true})||boundedSourceSHA256(bodyStamp)!==f.bodySHA||boundedSourceSHA256(imageStamp)!==f.imageSHA)return null;
  const groups=readOrdinaryArchiveProjectedGroups(body)??[];if(groups.some(g=>blocked(g.ordinals.map(i=>body.lines[i]).join(' '))))return null;
  const live=()=>{try{return current()===true&&completedVisualFrames.get(prior)===issued&&prior.body[page-1]===body&&prior.images[page-1]===image&&completedVisualFrameReadingStamp(body)===bodyStamp&&completedVisualFrameReadingStamp(image,{image:true})===imageStamp&&JSON.stringify(completedVisualFrameGeometry(section.view))===JSON.stringify(geometry)&&section.units.every((u,i)=>u.orig===source.units[i].orig&&u.text===source.units[i].text)&&variantGeometryCurrent();}catch{return false;}};
  if(!live())return null;
  const rows=registerReadingCoverage?completedFrameRows(f,body,retained.concealedOrdinals??[]):null;
  if(Array.isArray(rows)){
   const covered=new Map();for(const r of rows)if(r.memberOrdinals.every(i=>body.unresolved?.[i]!==true)){
    const previous=covered.get(r.source);if(previous===undefined)covered.set(r.source,r.translation);else if(previous!==r.translation)covered.set(r.source,null);
   }
   let active=true;const currentReading=()=>{try{return active=active&&live();}catch{return active=false;}};
   currentArchiveCoveredReadings.set(body,Object.freeze({prior,documentSHA,section,image,current:currentReading,covers:(source,alternateTarget)=>{
    const target=covered.get(source);return typeof target==='string'&&(target!==source||alternateTarget===source)&&!blocked(source)&&currentReading();
   },sourceOnly:true,paintAuthority:false,saveAuthority:false,automaticStore:false}));
  }
  return Object.freeze({body,image,current:live});
 }catch{return null;}
}
// A scoped text/figure edit invalidates the old full frame but does not
// invalidate unrelated, independently verified reading owners. Issue a
// reading-only witness for the unchanged native singleton; never reuse an
// old painted frame or mint native/store authority for a modified page.
export function readCurrentSourceDerivedArchiveUnchangedRows({prior,documentSHA,section,bodyOverrides,imageOverrides,blocked,current}={}){
 try{
  const stored=prior?.body?.[section?.p-1],images=prior?.images?.[section?.p-1];
  if(!stored||!images||typeof blocked!=='function'||!Array.isArray(bodyOverrides)||bodyOverrides.length!==stored.lines.length||!Array.isArray(imageOverrides)||imageOverrides.length!==images.lines.length)return null;
  if(!bodyOverrides.some(Boolean)&&!imageOverrides.some(Boolean)&&![...stored.lines,...images.lines].some(blocked))return null;
  const proof=readCurrentSourceDerivedArchiveRestorePage({prior,documentSHA,section,bodyOverrides:stored.lines.map(()=>null),imageOverrides:images.lines.map(()=>null),blocked:()=>false,current,registerReadingCoverage:false});
  if(!proof?.current())return null;const members=new Set((readOrdinaryArchiveProjectedGroups(proof.body)??[]).flatMap(g=>g.ordinals));
  const live=()=>proof.current()===true&&current()===true;
  const read=(ordinal,source,target)=>{try{
   if(!live()||!Number.isSafeInteger(ordinal)||ordinal<0||members.has(ordinal)||bodyOverrides[ordinal]||blocked(source)||proof.body.lines[ordinal]!==source||proof.body.result[ordinal]!==target||proof.body.unresolved?.[ordinal]===true||typeof target!=='string'||!target.trim())return null;
   return Object.freeze({ordinal,source,target,sourceOnly:true,paintAuthority:false,saveAuthority:false,automaticStore:false});
  }catch{return null;}};
  return Object.freeze({current:live,read});
 }catch{return null;}
}

// A portable workspace cannot serialize private archive projection markers.
 // Reissue the current exact installed reading only when every stored page
 // matches its independently authenticated current source-derived archive.
 // Any custom edit, missing row, changed scope or partial archive takes the
 // ordinary workspace validation path. Never trust the incoming receipt as
 // paint, approval or native Save authority.
const currentWorkspaceArchiveBindings=new WeakMap();
// Read-only identity of a privately issued complete installed archive.
export function readCurrentSourceArchiveOrigin(prior,documentSHA,rawBytes){
 try{
  const issued=completedVisualFrames.get(prior),pack=issued?.pack;
  return !!pack&&issued.edition===documentSHA&&issued.recipe===prior.revision&&pack.rawSHA===documentSHA&&pack.rawBytes===rawBytes&&matchesCanonicalPublicRawOrigin(pack,verifiedCanonicalPublicSourceOrigin(documentSHA,rawBytes,pack.pages),pack.pages);
 }catch{return false;}
}
// Early reading and later current-parser restoration legitimately issue
// distinct editable prior objects. Compare their privately registered
// exact selected canonical archive record, not the wrapper identity and
// not caller supplied source hashes. No different sibling gains authority.
export function sameCurrentInstalledArchivePageOrigin(early,restored,documentSHA,rawBytes,page){
 try{
  if(!Number.isSafeInteger(page)||page<1||!readCurrentSourceArchiveOrigin(early,documentSHA,rawBytes)||!readCurrentSourceArchiveOrigin(restored,documentSHA,rawBytes))return false;
  const a=completedVisualFrames.get(early),b=completedVisualFrames.get(restored),record=a.records.get(page);
  return !!record&&a.pack===b.pack&&a.recipe===b.recipe&&a.edition===b.edition&&early.completedFramePages?.includes(page)&&restored.completedFramePages?.includes(page)&&record===b.records.get(page);
 }catch{return false;}
}
// Exact private archive membership, not caller-controlled public page
// numbers. A partial source-current archive can preserve its independently
// registered frames without implying that the missing page is translated.
export function readCurrentSourceArchivePageSet(prior,documentSHA,rawBytes){
 try{
  if(!readCurrentSourceArchiveOrigin(prior,documentSHA,rawBytes))return null;
  const issued=completedVisualFrames.get(prior),pages=[...issued.records.keys()].sort((a,b)=>a-b);
  if(!Array.isArray(prior.completedFramePages)||pages.length!==prior.completedFramePages.length||!pages.every((p,i)=>p===prior.completedFramePages[i]))return null;
  return Object.freeze(pages);
 }catch{return null;}
}
export function readCurrentSourceDerivedArchiveWorkspace({prior,documentSHA,sections,storedBody,storedImages,overrides,blocked,current}={}){
 try{
  if(!current?.()||!Array.isArray(sections)||!sections.length||sections.length!==prior?.body?.length||sections.length!==storedBody?.length||sections.length!==storedImages?.length||prior.completedFramePages?.length!==sections.length||typeof blocked!=='function')return null;
  const pages=sections.map((section,i)=>readCurrentSourceDerivedArchiveRestorePage({prior,documentSHA,section,bodyOverrides:overrides?.body?.[i],imageOverrides:overrides?.images?.[i],blocked,current}));
  if(pages.some(p=>!p?.current()))return null;
  const portable=(row,image)=>{const q=(image?exportImageReceipt:exportBodyReceipt)([row])[0];const {review,caution,...rest}=q;return JSON.stringify({...rest,unresolved:rest.unresolved??rest.lines.map(()=>false)});};
  const body=pages.map(p=>p.body),images=pages.map(p=>p.image),bodyStamps=body.map(r=>portable(r,false)),imageStamps=images.map(r=>portable(r,true));
  if(storedBody.some((r,i)=>portable(r,false)!==bodyStamps[i])||storedImages.some((r,i)=>portable(r,true)!==imageStamps[i]))return null;
  const sectionRefs=sections.slice();let live=true;const valid=()=>{try{return live=live&&current()===true&&sections.length===sectionRefs.length&&pages.every((p,i)=>p.current()&&sections[i]===sectionRefs[i]&&sections[i]?.p===i+1&&portable(storedBody[i],false)===bodyStamps[i]&&portable(storedImages[i],true)===imageStamps[i]);}catch{return live=false;}};
  if(!valid())return null;const receipt=Object.freeze({body,images,current:valid,sourceOnly:true,paintAuthority:false,saveAuthority:false});
  currentWorkspaceArchiveBindings.set(receipt,{prior,documentSHA,sections,body,images});return receipt;
 }catch{return null;}
}
// A complete exact portable workspace may use the already authenticated
// canonical source archive before the eager PDF parser. The skeleton is
// source metadata only; every stored body/image and current local scope
// still has to match the independently issued current installed archive.
// No native geometry, approval, paint, Save or Store token is returned.
export async function readCompleteCurrentArchiveWorkspaceEarly({prior,sha,bytes,recipe,storedBody,storedImages,prepareScope,current}={}){
 try{
  if(typeof current!=='function'||current()!==true||typeof prepareScope!=='function'||!prior?.lazySource||prior.revision!==recipe||prior.completedFramePages?.length!==prior.body?.length)return null;
  const source=await readBundledNativeSkeleton(prior.lazySource,{sha,bytes,recipe});
  if(!source||source.sha!==sha||current()!==true)return null;
  const scope=prepareScope(source.sections);
  if(!scope||typeof scope.current!=='function'||scope.current()!==true||typeof scope.blocked!=='function')return null;
  const receipt=readCurrentSourceDerivedArchiveWorkspace({prior,documentSHA:sha,sections:source.sections,storedBody,storedImages,overrides:scope.overrides,blocked:scope.blocked,current});
  let live=true;const valid=()=>{try{return live=live&&current()===true&&scope.current()===true&&receipt?.current()===true&&scope.current()===true;}catch{return live=false;}};
  if(!valid())return null;
  return Object.freeze({body:receipt.body,images:receipt.images,current:valid,sourceOnly:true,paintAuthority:false,saveAuthority:false,automaticStore:false});
 }catch{return null;}
}
// This is only stale OCR-reading readiness retirement. The exact issued
// workspace, source sections, published body/image identities and independently
// reviewed original graphical owner must all remain current; no pixels, native
// paint, semantic approval, Save or Store authority are returned.
export function currentSourceDerivedWorkspaceImageOwner({workspace,prior,documentSHA,sections,page,body,image,claim}={}){
 try{
  const p=currentWorkspaceArchiveBindings.get(workspace);
  if(!p||p.prior!==prior||p.documentSHA!==documentSHA||p.sections!==sections||!Number.isSafeInteger(page)||page<1||p.body[page-1]!==body||p.images[page-1]!==image||
     prior.body[page-1]!==body||prior.images[page-1]!==image||claim?.edition!==documentSHA||claim.page!==page||!workspace.current())return false;
  return hasCurrentSourceDerivedImageOwnerReview(prior,documentSHA,page,claim)&&workspace.current();
 }catch{return false;}
}
// Partial portable workspace restores only independently exact archived pages.
// Nonarchived or edited pages retain their normal stored-receipt validation;
// no whole-document reading or native/paint permission is inferred.
export function readCurrentPartialSourceDerivedArchiveWorkspace({prior,documentSHA,sections,storedBody,storedImages,overrides,blocked,current}={}){
 try{
  const issued=completedVisualFrames.get(prior);
  if(!current?.()||!issued||issued.edition!==documentSHA||!Array.isArray(sections)||!sections.length||sections.length!==prior.body.length||sections.length!==storedBody?.length||sections.length!==storedImages?.length||typeof blocked!=='function')return null;
  const portable=(row,image)=>{const q=(image?exportImageReceipt:exportBodyReceipt)([row])[0],{review,caution,...rest}=q;return JSON.stringify({...rest,unresolved:rest.unresolved??rest.lines.map(()=>false)});};
  const exact=new Map();let live=true;
  const valid=()=>{try{return live=live&&current()===true&&completedVisualFrames.get(prior)===issued;}catch{return live=false;}};
  for(const page of prior.completedFramePages??[]){
   const i=page-1,section=sections[i],b=storedBody[i],x=storedImages[i];
   if(!section||section.p!==page)continue;
   const candidate=readCurrentSourceDerivedArchiveRestorePage({prior,documentSHA,section,bodyOverrides:overrides?.body?.[i],imageOverrides:overrides?.images?.[i],blocked,current:valid});
   if(!candidate?.current())continue;
   const bodyStamp=portable(candidate.body,false),imageStamp=portable(candidate.image,true);
   if(portable(b,false)!==bodyStamp||portable(x,true)!==imageStamp)continue;
   let pageLive=true;
   const pageCurrent=()=>{try{return pageLive=pageLive&&valid()&&sections[i]===section&&storedBody[i]===b&&storedImages[i]===x&&candidate.current()&&portable(b,false)===bodyStamp&&portable(x,true)===imageStamp;}catch{return pageLive=false;}};
   exact.set(page,Object.freeze({body:candidate.body,image:candidate.image,current:pageCurrent}));
  }
  if(!exact.size||!valid())return null;
  return Object.freeze({pages:Object.freeze([...exact.keys()]),current:valid,read:page=>{const r=exact.get(page);return r?.current()?r:null;},sourceOnly:true,paintAuthority:false,saveAuthority:false});
 }catch{return null;}
}
// Verify the immutable installed f/pack once, independently of any current
// caller receipt. Decoded PNGs stay private and are never issued directly.
// A separate Promise per canonical page coalesces concurrent first reads;
// mutable local records/caller fixtures cannot populate this cache.
function privateCompletedFrameSnapshot(f,pack){
 if(!privateInstalledFrames.has(f)||!privateInstalledPacks.has(pack))return null;
 const old=privateCompletedSnapshots.get(f);
 if(old)return old.pack===pack?old.promise:null;
 const promise=(async()=>{try{
  if(!digest.test(pack.nativeSkeletonSHA??'')||await nativeSkeletonDigest(pack)!==pack.nativeSkeletonSHA)return null;
  const parsed=validateCompletedVisualFrameRecord(f,pack);
  if(!parsed)return null;
  const {bodyStamp,imageStamp,before,after}=parsed;
  const hashes=await Promise.all([asBytes(bodyStamp),asBytes(imageStamp),before,after].map(hashBytes));
  if(!exactArray(hashes,[f.bodySHA,f.imageSHA,f.beforeSHA,f.afterSHA]))return null;
  const rows=parsed.rows===null?null:frozenTree(parsed.rows),page=f.page;
  const sourceProof=f.retainedSearchableProofSHA??f.retainedCombinedProofSHA??(pack.sourceWordmarkCaptionReview?.page===page?pack.sourceWordmarkCaptionReview.captionEvidenceSHA:undefined);
  // Only after full canonical PNG/reading proof may the exact installed
  // source-derived graphic search receipt append its selectable rows.
  const image=readSourceDerivedPage(pack,page,f)?.images??readReceipt(pack.images)[page-1];
  const graphicRows=frozenTree(rows===null?[]:readRetainedGraphicSearchRows({pack,frame:f,image,bodyRows:rows,sourceDerivedProofSHA:sourceProof}));
  return Object.freeze({bodyStamp,imageStamp,before,after,geometry:frozenTree(parsed.geometry),geometryStamp:JSON.stringify(parsed.geometry),bodyRows:rows,rows:rows===null?null:frozenTree([...rows,...graphicRows]),graphicRows,layout:frozenTree(parsed.layout),overflow:frozenTree(parsed.overflow),sourceProof,concealedOrdinals:frozenTree(parsed.concealedOrdinals??[]),sourcePhotoOnly:parsed.sourcePhotoOnly===true,sourceNontextRasterOnly:parsed.sourceNontextRasterOnly===true,sourceVectorOnly:parsed.sourceVectorOnly===true,inlineCoveredImageOrdinals:frozenTree(parsed.inlineCoveredImageOrdinals??[])});
 }catch{return null;}})();
 privateCompletedSnapshots.set(f,{pack,promise});
 return promise;
}
export async function readBundledCompletedVisualFrame(prior,page,{current,body,image,geometry}={}){
 try{
  const issued=completedVisualFrames.get(prior),f=issued?.records.get(page);
  if(!f||typeof current!=='function'||prior.revision!==issued.recipe)return null;
  const {pack,edition,recipe}=issued,expectedBody=prior.body[page-1],expectedImage=prior.images[page-1];
  body=body??expectedBody;image=image??expectedImage;geometry=geometry??pack.nativeSkeleton?.[page-1]?.view;
  if(!current())return null;
  const parsed=await privateCompletedFrameSnapshot(f,pack);
  if(!parsed||!current())return null;
  const {bodyStamp,imageStamp,geometryStamp}=parsed;
  // Mutable active receipt inputs are checked against the immutable
  // verified snapshot, not re-proved against every source/PNG row. The
  // normal renderer remains available for genuinely changed layouts.
  let valid=true;const live=()=>{try{return valid=valid&&current()===true&&completedVisualFrames.get(prior)===issued&&prior.revision===recipe&&prior.body[page-1]===expectedBody&&prior.images[page-1]===expectedImage&&completedVisualFrameReadingStamp(body)===bodyStamp&&completedVisualFrameReadingStamp(image,{image:true})===imageStamp&&(body===expectedBody||completedVisualFrameReadingStamp(expectedBody)===bodyStamp)&&(image===expectedImage||completedVisualFrameReadingStamp(expectedImage,{image:true})===imageStamp)&&JSON.stringify(completedVisualFrameGeometry(geometry))===geometryStamp;}catch{return valid=false;}};
  if(!live())return null;
  const before=parsed.before.slice(),after=parsed.after.slice();
  // Each lease owns its own exposed bytes. Compare them to the private
  // canonical snapshot (anti-tamper only, not an original-vs-target quality
  // gate); observed mutation or stale input cannot revive this lease.
  const byteCurrent=()=>{try{return valid=valid&&live()&&sameBytes(before,parsed.before)&&sameBytes(after,parsed.after);}catch{return valid=false;}};
  const {rows,bodyRows,graphicRows,layout,overflow,sourceProof}=parsed;
  const receipt=Object.freeze({page,edition,recipe,rawBytes:pack.rawBytes,width:f.width,height:f.height,geometry:parsed.geometry,before,after,beforeSHA:f.beforeSHA,afterSHA:f.afterSHA,rows,bodyRows,graphicRows,layout,overflow,current:byteCurrent,...(f.retainedCombinedProofSHA!==undefined?{visualOnly:rows===null,searchable:rows!==null}:{}),sourceOnly:true,automaticStore:false,paintAuthority:false,saveAuthority:false,saveVerified:false});
  if(rows!==null&&(f.retainedSearchableProofSHA!==undefined||f.retainedCombinedProofSHA!==undefined))installedVisualArchiveReceipts.set(receipt,{body,image,page,edition,sourceProof,concealedOrdinals:parsed.concealedOrdinals,sourcePhotoOnly:parsed.sourcePhotoOnly,sourceNontextRasterOnly:parsed.sourceNontextRasterOnly,sourceVectorOnly:parsed.sourceVectorOnly,inlineCoveredImageOrdinals:parsed.inlineCoveredImageOrdinals,current:byteCurrent});
  return receipt;
 }catch{return null;}
}
// Exact already-mounted original/target archive scope, never new paint or
// native Save authority. A generic row/stamp check cannot create or revoke
// this independent source-backed complete-page evidence.
export function readVerifiedInstalledVisualArchive(receipt,{page,body,image}={}){
 try{
  const p=installedVisualArchiveReceipts.get(receipt);
  if(!p||p.page!==page||p.body!==body||p.image!==image||receipt.current!==p.current||!p.current()||!Array.isArray(receipt.bodyRows)||!Array.isArray(receipt.graphicRows)||!Array.isArray(body?.lines)||!Array.isArray(image?.lines))return null;
  if(image.unresolved?.some(Boolean)||image.imageReview?.untranslated>0||image.imageReview?.unplaced>0||image.imageReview?.graphicSourceUnknown>0)return null;
  const bodyMembers=receipt.bodyRows.flatMap(r=>r.memberOrdinals??[r.rowId]),allBody=body.lines.map((_,i)=>i);
  const concealed=p.concealedOrdinals??[],covered=[...bodyMembers,...concealed];if(new Set(covered).size!==covered.length||!exactArray(covered.slice().sort((a,b)=>a-b),allBody))return null;
  const noReadableGraphics=(p.sourcePhotoOnly===true||p.sourceNontextRasterOnly===true||p.sourceVectorOnly===true&&image.imageReview?.images===0)&&image.imageReview?.labels===0&&receipt.graphicRows.length===0;
  const wanted=noReadableGraphics?[]:image.lines.flatMap((source,i)=>source!==image.result[i]&&!p.inlineCoveredImageOrdinals?.includes(i)?[JSON.stringify([source,image.result[i]])]:[]),actual=receipt.graphicRows.map(r=>JSON.stringify([r.source,r.translation]));
  if(!exactArray(wanted.sort(),actual.sort()))return null;
  const placed=receipt.bodyRows.filter(r=>r.source!==r.translation&&/\p{Script=Han}/u.test(r.translation)).flatMap(r=>r.memberOrdinals??[r.rowId]),search=bodyMembers.slice().sort((a,b)=>a-b);
  const evidence=frozenTree({page,rendered:true,partial:false,pngSHA:receipt.afterSHA,originalPNGSHA:receipt.beforeSHA,width:receipt.width,height:receipt.height,bodyTranslationMissing:[],retainedReadingComplete:[],retainedReadingNeedsReview:[],retainedPrintedLiteral:[],retainedPlacementPending:[],bodyUnresolved:[],imageUnresolved:[],bodyPlaced:placed,bodySearchCovered:search,concealedBodyOrdinals:concealed,bodyPlacementMissing:[],bodyReadingHeld:[],imageReadingHeld:[],imagePlacementMissing:[],imageReviewHeld:false,counts:{bodyUnresolved:0,imageUnresolved:0,bodyPlaced:placed.length,bodySearchCovered:search.length,holds:0},holds:[],stages:[{stage:'archive-reused',elapsedMs:0}],archiveCurrent:true});
  return Object.freeze({page,edition:p.edition,bodyMembers:Object.freeze(bodyMembers),concealedOrdinals:Object.freeze(concealed.slice()),bodyPlaced:Object.freeze(placed),graphicRows:receipt.graphicRows.length,evidence,current:p.current,sourceOnly:true,paintAuthority:false,saveAuthority:false});
 }catch{return null;}
}
// An authenticated exact raw edition can read its prior draft without a PDF
// parser. This is a reading/bitmap preview only; never a live native frame.
const bundledNativeSkeletons=new WeakMap();
export function readEarlyBundledDraft({sha,bytes,recipe,packs=installedDraftPacks,frames}={}){
 const matches=packs.filter(p=>p.schema==='public-draft-reading-v1'&&p.distribution==='draft'&&p.rawSHA===sha&&p.rawBytes===bytes&&p.recipe===recipe&&p.automaticStore===false&&p.paintAuthority===false&&matchesCanonicalPublicRawOrigin(p,verifiedCanonicalPublicSourceOrigin(sha,bytes,p.pages),p.pages));
 if(matches.length!==1)return null;
 const p=privateInstalledPack(matches[0],packs);if(!validateInstalledWordmarkCaptionReview(p)||!validateInstalledImageReadingCorrections(p)||!validateInstalledBodyReadingAmendments(p)||!validateInstalledVisualSourceReview(p)||!validateInstalledPartialVisualSourceReview(p))return null;if(publishedReviewedResults.some(r=>r.id===p.id&&r.edition===p.edition&&r.distribution==='approved'))return null;
 // A legacy first-page bitmap has no current body-target digest. A
 // changed source-only reading must not relabel that historical image as
 // current; preserve the old artifact and start current reading-only.
 const firstReadingChanged=p.draftAmendmentProvenance?.rows.some(r=>r.page===1)===true||p.sourceVisualReviewAmendment?.pages?.some(r=>r.page===1)===true||p.sourceVisualPartialReadingAmendment?.pages?.some(r=>r.page===1)===true||p.sourceWordmarkCaptionReview?.page===1;
 if(frames===undefined)frames=readInstalledDraftFrames(sha);
 const candidates=firstReadingChanged?[]:frames.filter(f=>f.schema==='public-draft-first-preview-v1'&&f.edition===sha&&f.recipe===recipe&&f.paintAuthority===false&&f.saveAuthority===false&&Number.isSafeInteger(f.width)&&Number.isSafeInteger(f.height)&&f.width>0&&f.height>0&&f.width<=0x7fffffff&&f.height<=0x7fffffff&&Number.isSafeInteger(f.width*f.height*4)&&digest.test(f.beforeSHA)&&digest.test(f.afterSHA)&&typeof f.before==='string'&&typeof f.after==='string');
 if(candidates.length>1||candidates.length===0&&!frames.some(f=>completedFrameHeader(f,p)&&f.page===1)&&!(p.allowReadingOnly===true&&p.nativeSkeletonRole==='source-metadata-only-no-native-ownership'&&digest.test(p.nativeSkeletonSHA)&&p.nativeSkeleton?.length===p.pages))return null;
 try{const body=editableInstalledReceipt(p,'body'),images=editableInstalledReceipt(p,'images');if(body.length!==p.pages||images.length!==p.pages)return null;const lazySource=Object.freeze({});bundledNativeSkeletons.set(lazySource,p);return installedReadingResult({body:projectRetainedDraftAlignment({edition:sha,body}),images,revision:p.recipe,frame:candidates[0]?structuredClone(candidates[0]):null,lazySource,distribution:'draft',automaticStore:false,paintAuthority:false},p,packs,frames);}catch{return null;}
}

export async function readBundledNativeSkeleton(token,{sha,bytes,recipe}={}){
 const p=bundledNativeSkeletons.get(token);
 if(!p||p.rawSHA!==sha||p.rawBytes!==bytes||p.recipe!==recipe||p.nativeSkeletonRole!=='source-metadata-only-no-native-ownership'||!Array.isArray(p.nativeSkeleton)||p.nativeSkeleton.length!==p.pages||!digest.test(p.nativeSkeletonSHA))return null;
 try{const installed=privateInstalledPacks.has(p),json=installed?null:JSON.stringify(p.nativeSkeleton),hash=installed?await nativeSkeletonDigest(p):await hashBytes(asBytes(json));if(hash!==p.nativeSkeletonSHA)return null;
  const sections=installed?structuredClone(p.nativeSkeleton):JSON.parse(json);if(sections.some((s,i)=>s.p!==i+1||s.label!==p.body[i].label||s.units.length!==p.body[i].lines.length||s.units.some((u,k)=>u.text!==p.body[i].lines[k]||u.orig!==u.text||!Array.isArray(u.boxes))))return null;
  for(const variant of installedTailVariants(p))sections[variant.page-1]=structuredClone(variant.section);
  return {sections,source:{id:p.id,key:p.edition},illustrated:p.images.flatMap((r,i)=>r.imageReview?.images>0?[i+1]:[]),sha};
 }catch{return null;}
}

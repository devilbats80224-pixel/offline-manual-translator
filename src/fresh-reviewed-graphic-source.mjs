import compactOriginalCatalogueProof from './compact-original-source-catalogue-proof.json' with {type:'json'};
import {hasCompactReviewedOriginalGraphicRoster,readCompactReviewedOriginalGraphicRoster} from './compact-reviewed-original-graphic-rosters.mjs';
import compactVectorRoles from './compact-reviewed-vector-wordmark-source.json' with {type:'json'};
import {readAcceptedPageAssociation,readPositiveApprovedSense} from './reviewed-accepted-page-associations.mjs';
import {readVerifiedPublicImageOwner} from './reviewed-image-owner-worker-client.mjs';
import {hasCompactTiledOrPhotoSource,readCompactTiledOrPhotoSource} from './compact-reviewed-tiled-and-photo-source.mjs';
import {readCompactPECVDOriginalAdjacentSource} from './compact-pecvd-original-adjacent-source.mjs';
import {readCompactReviewedUIOriginalSource} from './compact-reviewed-ui-original-source.mjs';
import {readCurrentUICCompactUIReview,readCurrentUICInstitutionSource,readCurrentUICOriginalInstitutionRoster,readCurrentUICReflectedSourceClosure,currentUICReviewedCellVariant,exactCurrentUICFormCellGroup} from './current-uic-institution-source.mjs';
import {readAZP3OriginalUISourceRoster} from './az-pecvd-p3-original-ui-source-roster.mjs';
import {readAZP2ToolbarSourceRoster,readAZP2LowerSourceRoster} from './az-pecvd-p2-toolbar-source-roster.mjs';
import {hasReviewedZeroRasterVectorSourcePage,readReviewedZeroRasterVectorDisposition} from './current-zero-raster-vector-reading.mjs';
import {readOrdinaryGraphicLinkSource} from './source-graphic-inventory.mjs';
// Reviewed original owner readings, never an archived target frame. An exact
// current canonical original, complete independent source census and live
// current scope can eliminate redundant OCR. Fresh physical placement remains
// the ordinary renderer's responsibility; unknown or edited input is held.
import catalogue from './public-embedded-image-draft-catalog.json' with {type:'json'};
import partialPhotoSource from './fo13-partial-original-photo-source.json' with {type:'json'};
import {readCompactFo13PartialPhotoSource} from './current-fo13-photo-source-custody.mjs';
import coverSources from './current-reviewed-cover-graphic-source.json' with {type:'json'};
import {projectReviewedCoverGraphicSource,hasCompactReviewedWordmarkSourcePage,readCompactReviewedWordmarkOriginalSource} from './public-embedded-image-draft-reading.mjs';
import a1 from './current-photo-source-reading-a1.json' with {type:'json'};
import a2 from './current-photo-source-reading-a1-second.json' with {type:'json'};
import a3 from './current-photo-source-reading-a1-third.json' with {type:'json'};
import {verifiedCanonicalPublicSourceOrigin} from './verified-public-query.mjs';
import {adjacentWordmarkRows,adjacentWordmarkDimensions} from './reviewed-adjacent-wordmark.mjs';
import {currentPhotoSourceDisposition,hasCurrentPhotoSourceDispositionPage,correctReviewedCameraLiteralReading} from './retrospective-photo-reading.mjs';
import {printedNumericInvariant} from './printed-literal-policy.mjs';
import labelPins from './reviewed-adjacent-graphic-label-pins.json' with {type:'json'};
import {boundedSourceSHA256 as sourceHash} from './bounded-source-sha.mjs';
import packs from './public-draft-result-pack.json' with {type:'json'};
import {readRetainedOxsCombinedPage} from './retained-oxs-combined-archive.mjs';
import {readRetainedSearchablePage} from './retained-searchable-archive.mjs';
import {hasReviewedVectorWordmark} from './reviewed-vector-wordmark-caption.mjs';
import {reviewedInvisibleSourceRaster} from './reviewed-adjacent-graphic-label.mjs';
import {readReviewedVisiblePhotoGraphicSource} from './reviewed-visible-photo-caption.mjs';
import {readRecoveredReviewedPreviewPage} from './recovered-reviewed-preview.mjs';
import recoveredSourceRecords from './recovered-reviewed-preview-data.mjs';
import {projectRequiredTerminology} from './required-chamber-terminology.mjs';
import {hasAnyPublicImageReadingPage,hasPublicTechnicalImagePage,publicBulkImageClaims} from './public-technical-image-claim.mjs';
import {hasReviewedNativeOcrPage} from './reviewed-native-ocr-reading.mjs';
const sha=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const near=(a,b)=>Array.isArray(a)&&Array.isArray(b)&&a.length===4&&b.length===4&&a.every((v,i)=>Number.isFinite(v)&&Number.isFinite(b[i])&&Math.abs(v-b[i])<=.0001);
const sourceEntries=[...a1.entries,...a2.entries,...a3.entries],legacyEntries=catalogue.legacyWordmarkFullSourceReviews??[];
const sourceNoteKeys=new Set([...coverSources.entries,...legacyEntries,...sourceEntries.filter(e=>Array.isArray(e.sourceReviewEvidence?.sourceGraphicRows))].map(e=>e.edition+':'+e.page));
const wordmarkRows=[['Foamtec International','豐美國際'],['Wilshire Contamination Control Division','Wilshire 污染管制部']];
function retainedVectorSource(edition,page){
 if(!hasReviewedVectorWordmark(edition,page))return null;
 const pack=packs.find(p=>p.rawSHA===edition),c=catalogue.pages.find(p=>p.edition===edition&&p.page===page);
 if(!pack||!c||c.sourceOnly!==true||c.rotation!==0||c.unmatched!==0||c.unknown!==1||c.observedCount!==c.sourceOwners?.length||!Number.isSafeInteger(c.negativeObserved))return null;
 const proof=readRetainedOxsCombinedPage(pack,page)??readRetainedSearchablePage(pack,page),r=proof?.record,im=proof?.images,photos=r?.photos,graphics=r?.imageRows??r?.graphics;
 const caption=readReviewedVisiblePhotoGraphicSource(edition,page),observed=c.sourceOwners.filter(o=>o.state==='observed-text'),overlapOwners=c.sourceOwners.filter(o=>o.state==='actual-overlap-reading'),rows=caption?[...wordmarkRows,[caption.source,caption.target]]:wordmarkRows;
 if(c.negativeObserved!==c.sourceOwners.length-observed.length||observed.length!==(caption?1:0)||caption&&(!sha(caption.anchorSHA)||!near(observed[0].box,caption.raster)))return null;
 const overlap=(a,b)=>a[0]<b[2]&&b[0]<a[2]&&a[1]<b[3]&&b[1]<a[3],unitBox=b=>[b.x,b.y-b.h*.22,b.x+b.w,b.y+b.h*.88],native=pack.nativeSkeleton?.[page-1],overlapClaims=[];
 // An overlapped reading is not a second photographed label: exact original
 // roster and independent full archive must bind one unique native text owner.
 for(const o of overlapOwners){
  const candidates=native?.units?.flatMap((u,i)=>u.boxes?.some(b=>overlap(unitBox(b),o.box))?[{u,i}]:[])??[];
  if(candidates.length!==1)return null;
  const {u,i}=candidates[0],linked=proof?.rows?.filter(r=>r.memberOrdinals?.includes(i)&&r.source===u.orig);
  if(!linked||linked.length!==1||typeof linked[0].translation!=='string'||!linked[0].translation.trim()||overlapClaims.some(x=>x.ordinal===i))return null;
  overlapClaims.push({ordinal:i,source:u.orig,boxes:u.boxes.map(unitBox)});
 }
 const nativeOverlapCurrent=section=>overlapClaims.every(x=>{const u=section?.units?.[x.ordinal];return u?.orig===x.source&&u.text===x.source&&same(u.boxes?.map(unitBox),x.boxes);});
 if(!Array.isArray(photos)||photos.length!==c.sourceOwners.length||!photos.length||!same(graphics?.map(v=>[v.source,v.target]),rows)||!same(im?.lines,rows.map(v=>v[0]))||!same(im?.result,rows.map(v=>v[1]))||im.unresolved.some(Boolean)||im.imageReview?.images!==photos.length||im.imageReview.graphicSourceUnknown!==0||im.imageReview.uncertain!==0||im.imageReview.untranslated!==0)return null;
 // Source photo geometry is independently preserved in the pinned archive;
 // the old frame itself is not used. Exact edition plus a one-to-one source
 // roster must agree with every current original raster owner.
 const view=pack.nativeSkeleton?.[page-1]?.view,used=new Set();
 if(!Array.isArray(view?.viewBox)||view.viewBox.length!==4||view.viewBox[0]!==0||view.viewBox[1]!==0||!Number.isFinite(view.height)||view.height<=0||!Number.isFinite(view.width)||view.width<=0||!same(view.viewBox,[0,0,view.width,view.height])||view.rotation!==0)return null;
 for(const o of c.sourceOwners){
  if(!['negative-unverified','actual-overlap-reading','observed-text'].includes(o.state)||!/^rgba:\d+x\d+:[a-f0-9]{64}$/u.test(o.key)||!Array.isArray(o.box)||!o.box.every(Number.isFinite))return null;
  const expected=[o.box[0],view.height-o.box[3],o.box[2],view.height-o.box[1]];
  const matches=photos.map((p,i)=>({p,i})).filter(({p,i})=>!used.has(i)&&(
   Array.isArray(p.sourceBox)?near(p.sourceBox,expected):
   p.role==='preserved-photo-tile'&&p.changedPixels===0&&sha(p.sourceCropRGBASHA)&&p.sourceCropRGBASHA===p.afterCropRGBASHA&&Array.isArray(p.interiorPixelBox)&&p.interiorPixelBox.every(Number.isSafeInteger)&&Number.isSafeInteger(r.height)&&r.height>0&&p.interiorPixelBox[0]>=expected[0]*r.height/view.height&&p.interiorPixelBox[1]>=expected[1]*r.height/view.height&&p.interiorPixelBox[2]<=expected[2]*r.height/view.height&&p.interiorPixelBox[3]<=expected[3]*r.height/view.height
  ));
  if(matches.length!==1)return null;used.add(matches[0].i);
 }
 return {c,pack,rows,nativeOverlapCurrent,overlapClaims,proof,record:r,photos};
}
// Build-time source extraction only. This consumes the already independently
// verified original source role, never includes a previous source/target
// page image or old text draft. Only approved short current image rows,
// exact original resource identities and one-way evidence hashes survive.
export function compileCurrentRetainedVectorGraphicSource(edition,page){
 try{
  const x=retainedVectorSource(edition,page);if(!x)return null;
  const rows=x.rows.map(([source,target])=>{const a=readAcceptedPageAssociation({edition,page,kind:'image',source}),p=readPositiveApprovedSense(source,{edition,page,kind:'image'});return a?.translation===target&&p?.scope==='exact-source-origin'&&p.targetSHA===a.targetSHA&&sha(a.sourceSHA)&&sha(a.targetSHA)&&sha(a.evidenceSHA)?{source,target,sourceSHA:a.sourceSHA,targetSHA:a.targetSHA,evidenceSHA:a.evidenceSHA}:null;});
  if(rows.some(r=>!r)||!sha(x.record.beforeSHA)||!sha(x.proof.proofSHA))return null;
  const sourceOwners=x.c.sourceOwners.map(o=>({key:o.key,operatorIndex:o.operatorIndex,box:o.box,state:o.state,...(Array.isArray(o.matrix)?{matrix:o.matrix}:{})})),nativeOverlap=x.overlapClaims.map(o=>({ordinal:o.ordinal,sourceSHA:sourceHash(o.source),boxes:o.boxes}));
  return {edition,page,sourceBytes:x.pack.rawBytes,pageCount:x.pack.pages,rotation:0,viewBox:x.pack.nativeSkeleton[page-1].view.viewBox,sourceFrameSHA:x.record.beforeSHA,sourceEvidenceSHA:sourceHash(JSON.stringify([sourceOwners,nativeOverlap,x.photos])),independentSourceReviewSHA:x.proof.proofSHA,sourceOwners,nativeOverlap,rows,sourceOnly:true,semanticApproved:false,automaticStore:false,paintAuthority:false,saveAuthority:false};
 }catch{return null;}
}
function compactVectorSource(edition,page){
 try{
  if(compactVectorRoles.schema!=='compact-approved-vector-wordmark-original-role-v1'||compactVectorRoles.sourceOnly!==true||compactVectorRoles.semanticApproved!==false||compactVectorRoles.automaticStore!==false||compactVectorRoles.paintAuthority!==false||compactVectorRoles.saveAuthority!==false||!hasReviewedVectorWordmark(edition,page))return null;
  const matches=compactVectorRoles.entries.filter(e=>e.edition===edition&&e.page===page);if(matches.length!==1)return null;const e=matches[0];
  if(e.sourceOnly!==true||e.semanticApproved!==false||e.automaticStore!==false||e.paintAuthority!==false||e.saveAuthority!==false||!sha(e.sourceFrameSHA)||!sha(e.sourceEvidenceSHA)||!sha(e.independentSourceReviewSHA)||e.rotation!==0||!Array.isArray(e.sourceOwners)||!e.sourceOwners.length||new Set(e.sourceOwners.map(o=>o.operatorIndex)).size!==e.sourceOwners.length||e.sourceOwners.some(o=>!Number.isSafeInteger(o.operatorIndex)||!/^rgba:\d+x\d+:[a-f0-9]{64}$/u.test(o.key)||!Array.isArray(o.box)||o.box.length!==4||!o.box.every(Number.isFinite)||!['negative-unverified','actual-overlap-reading','observed-text'].includes(o.state)))return null;
  const approvedCurrent=()=>e.rows.every(r=>{const a=readAcceptedPageAssociation({edition,page,kind:'image',source:r.source}),p=readPositiveApprovedSense(r.source,{edition,page,kind:'image'});return a?.sourceSHA===r.sourceSHA&&a.targetSHA===r.targetSHA&&a.evidenceSHA===r.evidenceSHA&&a.translation===r.target&&r.sourceSHA===sourceHash(r.source)&&r.targetSHA===sourceHash(r.target)&&p?.scope==='exact-source-origin'&&p.targetSHA===r.targetSHA;});
  if(!approvedCurrent())return null;
  const nativeOverlapCurrent=section=>same(section?.view?.viewBox,e.viewBox)&&section.view.rotation===e.rotation&&e.nativeOverlap.every(x=>{const u=section?.units?.[x.ordinal];return typeof u?.orig==='string'&&u.text===u.orig&&sourceHash(u.orig)===x.sourceSHA&&same(u.boxes?.map(b=>[b.x,b.y-b.h*.22,b.x+b.w,b.y+b.h*.88]),x.boxes);});
  return {c:{sourceOwners:e.sourceOwners},pack:{rawBytes:e.sourceBytes,pages:e.pageCount},rows:e.rows.map(r=>[r.source,r.target]),nativeOverlapCurrent,approvedCurrent};
 }catch{return null;}
}
const exactPartialPhotoPage=(edition,page)=>edition===partialPhotoSource.edition&&page===partialPhotoSource.page;
export const hasFreshReviewedGraphicSourcePage=(edition,page)=>!!readCurrentUICOriginalInstitutionRoster(edition,page)||hasCompactReviewedOriginalGraphicRoster(edition,page)||hasCompactTiledOrPhotoSource(edition,page)||exactPartialPhotoPage(edition,page)||hasCompactReviewedWordmarkSourcePage(edition,page)||hasReviewedZeroRasterVectorSourcePage(edition,page)||sourceNoteKeys.has(edition+':'+page)||hasCurrentPhotoSourceDispositionPage(edition,page)||!!compactVectorSource(edition,page);
const sourceNotes=new WeakMap();
const az2Toolbar=readAZP2ToolbarSourceRoster(),az2Lower=readAZP2LowerSourceRoster(),isAZP2Toolbar=(edition,page)=>!!az2Toolbar&&az2Toolbar.edition===edition&&az2Toolbar.page===page;
const reconciledAZP3=readAZP3OriginalUISourceRoster(),isReconciledAZP3=(edition,page)=>!!reconciledAZP3&&reconciledAZP3.edition===edition&&reconciledAZP3.page===page;
const legacyRole='exact-existing-wordmark-reading',newRole='original-visible-graphic-reading-adjacent-target';
const protectedRoles=new Set(['source-photo-preserve-original','original-camera-date-literal-preserve','verified-no-independent-readable-text','equipment-photo-printed-identifiers-and-distant-unreadable-marks-preserve','equipment-photo-printed-model-or-distant-unreadable-mark-preserve','equipment-photo-no-independent-readable-text']);
// Independently inspected complete original wordmark variants. The exact
// retained decoded source identity is separate from the compressed source
// proof checked again by the physical wordmark renderer. Never use size or
// an English word alone to consume a source observation.
const reviewedFragmentWordmarks=Object.freeze([
 Object.freeze({width:333,height:162,rgbaSHA:'0822a18cd1b123014e99f9cbd1e28e4f0ab3950977872b08178d6066e78d9086',originalRGBSHA:'6d1a362a20c677441690da1b8414bb51cab94e982022c854c05041edcffb25b9',rawAssetSHA:'81e477733f90c2cb6ed4cd941642bf7c306744b650e8c7ba957011c1845115fb',prior:Object.freeze([Object.freeze(['International','國際']),Object.freeze(['Wilshire Contamination Control Division','Wilshire 污染管制部']),Object.freeze(['cleaning critical surfaces','清潔關鍵表面'])])})
]);
function canonicalizeReviewedWordmarkFragments(readings,owners){
 const replaced=new Map();
 for(const {o} of owners){
  const pin=reviewedFragmentWordmarks.find(v=>v.width===o.width&&v.height===o.height&&v.rgbaSHA===o.rgbaSHA&&v.originalRGBSHA===o.originalRGBSHA&&v.rawAssetSHA===o.rawAssetSHA);
  if(!pin)continue;
  const own=readings.filter(r=>r.owner===o);
  if(!same(own.map(r=>[r.source,r.target]),pin.prior))continue;
  replaced.set(o,Object.freeze(adjacentWordmarkRows.map(r=>({source:r.source,target:r.translation,owner:o}))));
 }
 if(!replaced.size)return readings;
 const emitted=new Set();
 return readings.flatMap(r=>{const rows=replaced.get(r.owner);if(!rows)return [r];if(emitted.has(r.owner))return [];emitted.add(r.owner);return rows;});
}
// Exact prior independently preserved source-photo metadata: no clipped
// date fragment is promoted into an OCR label or a guessed complete date.
const exactReviewedPreservedCameraPhoto=(e,o)=>sourceHash(JSON.stringify(e))==='b03f64588651311a87a8dd7dad29deb59b940a12284e58bbb5622e841016a453'&&e.sourceReviewEvidence.preservedCameraTimeSHA==='93fb0fa7e25b2668a4b0148ee9426e8b7cd64de74961b4920652d71e637138f4'&&e.sourceReviewEvidence.preservedPhotoOwnersSHA==='a77250f0b5c763b146907ab5a013017b7100b21ae1b579e4e46892f8aa7fd779'&&o.disposition==='equipment-photo-camera-literal-and-clipped-mark-preserve';
const noAuthority=e=>e?.sourceOnly===true&&e.semanticApproved===false&&e.automaticStore===false&&e.paintAuthority===false&&e.saveAuthority===false;
// Independently inspected original indexed wordmark with transparent source
// pixels. This is a reading-only disposition; the existing adjacent painter
// separately rechecks exact raw palette/soft-mask/stream and never replaces it.
function exactPreservedWordmarkSource(e,o){
 return e.id==='foamtec-13'&&e.edition==='fb13fa4bc3db01823fa9c11b8425efb7b217bf77f2fb5c4f4c368acbede93899'&&e.page===1&&o.disposition==='original-visible-wordmark-existing-adjacent-approved-caption'&&o.xref===651&&o.operatorIndex===932&&o.width===703&&o.height===347&&o.opaque===false&&o.nonOpaquePixels===191902&&o.rgbaSHA==='1bf4e22dc28a2aab8bafe81f462bd18a3dcec68496740fd9c7ad197b11c6152d'&&o.originalRGBSHA==='4ba301d39085da24af2e1d100e79f627f0e0d5de2b34f0fd80934fe66803bb67'&&o.rawAssetSHA==='39cd3c71b71581d375c4a07c6a20616ad3f229cda3d712dbdea6120cec9e5724'&&same(e.sourceReviewEvidence.sourceGraphicRows.map(r=>[r.source,r.target,r.ownerRGBA,r.ownerXref]),adjacentWordmarkRows.map(r=>[r.source,r.translation,o.rgbaSHA,o.xref]));
}
function exactPreservedEquipmentBrand(e,o){
 return e.id==='foamtec-13'&&e.edition==='fb13fa4bc3db01823fa9c11b8425efb7b217bf77f2fb5c4f4c368acbede93899'&&e.page===1&&o.disposition==='equipment-photo-applied-materials-original-brand-preserved'&&o.xref===653&&o.operatorIndex===947&&o.width===324&&o.height===421&&o.rgbaSHA==='efe1daa6cdeeaea137c0a02bc2632067863d8140007be3d0e0c5c20616d58e47'&&o.originalRGBSHA==='45e405ce7cf8a7717d2babc60bdff109f5ca243b9d6a132b564e5b82a952405f'&&o.rawAssetSHA==='e760f86a62765b4c35e3ac4eb70304a5961938e81f256f0dee42cf8032d9e303';
}
// Historical bulk rows describe source coverage, not another target choice.
// Only the exact independently pinned current original source roster may
// supersede their historical target wording. Every old source cell still
// requires the same original role, owner and region. Protected/native or
// unproved source members remain held.
export function coveredOlderBulkUICells(claims,owners,graphics,{sourceAuthority=null}={}){
 if(!Array.isArray(claims)||!Array.isArray(owners)||!Array.isArray(graphics))return false;
 const current=sourceAuthority&&readCompactReviewedUIOriginalSource(sourceAuthority);
 if(sourceAuthority&&(!current||!same(current.graphics,graphics)||!same(sourceAuthority.objects,owners)))return false;
 const installed=current&&publicBulkImageClaims(sourceAuthority.edition,sourceAuthority.page,sourceAuthority.rotation),knownClaim=c=>current&&installed.some(x=>same(x,c)),micro=s=>s.replace(/µ(?=m\b|s\b|A\b|L\b|g\b|V\b)/gu,'μ');
 const sameUnitSource=(a,b)=>typeof a==='string'&&typeof b==='string'&&micro(a)===micro(b);
 const currentWholeGroup=c=>current&&c.group!==null&&typeof c.group==='string'&&c.group.length>0&&installed.filter(x=>x.group===c.group).every(x=>claims.some(y=>same(x,y)))&&installed.filter(x=>x.group===c.group).length===claims.filter(x=>x.group===c.group).length;
 const used=new Set(),rect=b=>Array.isArray(b)&&b.length===4&&b.every(Number.isSafeInteger)&&b[0]<b[2]&&b[1]<b[3];
 return claims.every(c=>{
  if(c.group!==null&&!exactCurrentUICFormCellGroup(claims)&&!currentWholeGroup(c)||c.proofKind&&!(c.proofKind==='alpha-composited-reading-only'&&currentWholeGroup(c))||c.contextProof||c.nativeRegionClear||!rect(c.regionPixels)||current&&!knownClaim(c))return false;
  const own=owners.filter(o=>o.disposition==='exact-source-ui-control-graphic-localized-not-physical-photo'&&o.operatorIndex===c.operatorIndex&&o.width===c.width&&o.height===c.height&&o.rgbaSHA===c.rgbaSHA&&near(o.box,c.anchor));
  if(own.length!==1)return false;
  const owner=own[0],matches=graphics.filter(r=>r.ownerRGBA===owner.rgbaSHA&&r.ownerXref===owner.xref&&(r.source===c.source||currentUICReviewedCellVariant(c,r)||current&&sameUnitSource(r.source,c.source))&&rect(r.sourceAssetBox)&&sha(r.sourceAssetCropSHA));
  if(matches.length!==1||used.has(matches[0]))return false;const r=matches[0],b=r.sourceAssetBox,a=c.regionPixels;
  // Each cell center lies within the independently observed original
  // reading region; likewise its region center remains inside the cell.
  const inside=(p,q)=>(p[0]+p[2])/2>=q[0]&&(p[0]+p[2])/2<=q[2]&&(p[1]+p[3])/2>=q[1]&&(p[1]+p[3])/2<=q[3];
  if(!inside(a,b)||!inside(b,a)||!(current||c.target===r.target||c.target===r.target+'（'+r.source+'）'||currentUICReviewedCellVariant(c,r)))return false;
  used.add(r);return true;
 });
}
// Admit complete known source groups independently. A distinct originally
// preserved raster with an older native claim remains explicit pending source
// work; it is not a translated row or a reason to discard genuine siblings.
function partialCurrentUIOriginalClaims(e,claims,owners,graphics){
 try{
  if(!readCompactReviewedUIOriginalSource(e)||!claims.length)return null;
  const groups=new Map();for(const c of claims){const k=c.group??c;groups.set(k,[...(groups.get(k)??[]),c]);}
  const covered=[],pending=[];
  for(const group of groups.values()){
   if(coveredOlderBulkUICells(group,owners,graphics,{sourceAuthority:e})){covered.push(...group);continue;}
   if(!group.every(c=>!c.contextProof&&!c.nativeRegionClear&&!c.proofKind&&owners.filter(o=>o.disposition==='exact-source-protected-raster-preserved-without-localization'&&o.operatorIndex===c.operatorIndex&&o.width===c.width&&o.height===c.height&&o.rgbaSHA===c.rgbaSHA&&near(o.box,c.anchor)).length===1&&!graphics.some(r=>r.ownerRGBA===c.rgbaSHA||r.source===c.source)))return null;
   pending.push(...group);
  }
  return covered.length&&pending.length?{covered:Object.freeze(covered),pending:Object.freeze(pending)}:null;
 }catch{return null;}
}
// A complete original source review already covers this exact independently
// reviewed adjacent label. Admission does not confer placement or Save authority.
const adjacentBulkSourcePins=new Map([['0d7e0f7457be9f6977bc54a1001ef592be375fe9d0ff32e7406731b6b7c6654a',['1680a78a2069317dba82ebd060f6169f1e896ad159c90220e45060801406de57']]]);
export function coveredReviewedAdjacentBulkSource(e,claims){
 try{
  const pins=adjacentBulkSourcePins.get(sourceHash(JSON.stringify(e)));
  if(!pins||!Array.isArray(claims)||claims.length!==pins.length||e.sourceMatches!==true||e.inventory.annotation!==false||e.inventory.annotationUnknown!==false)return false;
  const rows=e.sourceReviewEvidence.sourceGraphicRows,seen=new Set();
  return claims.every(c=>{
   const h=sourceHash(JSON.stringify(c));if(!pins.includes(h)||seen.has(h)||c.edition!==e.edition||c.page!==e.page||c.rotation!==e.rotation||c.photoAdjacentReading!==true||c.group!==null||c.proofKind||!sha(c.regionRGBAsha)||c.sourceGeometrySHA!==sourceHash(JSON.stringify([e.view,e.rotation]))||c.sourceSHA!==sourceHash(c.source)||c.targetSHA!==sourceHash(c.target))return false;
   const owners=e.objects.filter(o=>o.operatorIndex===c.operatorIndex&&o.rgbaSHA===c.rgbaSHA&&o.width===c.width&&o.height===c.height&&near(o.box,c.anchor));
   if(owners.length!==1||rows.filter(r=>String(r.ownerXref)===String(owners[0].xref)&&r.ownerRGBA===c.rgbaSHA&&r.source===c.source&&r.target===c.target).length!==1)return false;
   const [l,t,r,d]=c.regionPixels,[x0,y0,x1,y1]=c.anchor;
   if(![l,t,r,d].every(Number.isSafeInteger)||l<0||t<0||r<=l||d<=t||r>c.width||d>c.height||!near(c.sourceReadingBox,[x0+l/c.width*(x1-x0),y1-d/c.height*(y1-y0),x0+r/c.width*(x1-x0),y1-t/c.height*(y1-y0)]))return false;
   seen.add(h);return true;
  });
 }catch{return false;}
}
// Exact independently reviewed whole original-photo roster, but the target
// crop is still a native bulk claim. This proof only removes the needless
// broad OCR on all protected source photos. The native worker must separately
// verify the real decoded source region before committing the Reset reading.
export function coveredReviewedNativeBulkSource(e,claims){
 try{
  if(sourceHash(JSON.stringify(e))!=='764fc2107c80e88c49dd02469490cdc81fed5c81f09963dd1c551b2375175f2a'||!Array.isArray(claims)||claims.length!==1||sourceHash(JSON.stringify(claims[0]))!=='1b51e37fbcaafef8b90f3dfe616c904f3ea0cf9330c60d222ddd33f5cd2d1b8c'||!noAuthority(e)||!e.sourceMatches)return false;
  const c=claims[0],rows=e.sourceReviewEvidence?.sourceGraphicRows,owner=e.objects.filter(o=>o.operatorIndex===c.operatorIndex&&o.rgbaSHA===c.rgbaSHA&&o.width===c.width&&o.height===c.height&&near(o.box,c.anchor));
  return owner.length===1&&e.objects.length===3&&e.objects.filter(o=>o.disposition==='equipment-photo-printed-model-or-distant-unreadable-mark-preserve').length===2&&owner[0].disposition===newRole&&rows.length===1&&rows[0].ownerRGBA===c.rgbaSHA&&rows[0].ownerXref===owner[0].xref&&rows[0].source===c.source&&rows[0].target===c.target&&c.sourceReadRotation===180&&c.nativeRegionClear===true;
 }catch{return false;}
}
export function hasFreshReviewedAdjacentBulkSourcePage(edition,page){return sourceEntries.some(e=>e.edition===edition&&e.page===page&&(coveredReviewedAdjacentBulkSource(e,publicBulkImageClaims(edition,page,e.rotation))||coveredReviewedNativeBulkSource(e,publicBulkImageClaims(edition,page,e.rotation))||!!readCompactPECVDOriginalAdjacentSource(e,publicBulkImageClaims(edition,page,e.rotation))||!!compactOriginalCatalogue(e,publicBulkImageClaims(edition,page,e.rotation))&&publicBulkImageClaims(edition,page,e.rotation).length>0));}
const noteSection=(page,count,rows)=>({label:`PDF 第 ${page} 頁 · 圖片辨識`,lines:rows.length?rows.map(r=>r.source):['本頁無可確認的圖中文字。'],result:rows.length?rows.map(r=>r.target):['已核對原照片可辨內容，保留原圖。'],unresolved:(rows.length?rows:[{}]).map(()=>false),review:false,caution:false,imageReview:{images:count,labels:rows.length,uncertain:0,untranslated:0,unplaced:rows.filter(r=>r.source!==r.target).length,graphicSourceUnknown:0}});
function compactOriginalCatalogue(e,claims=null){
 try{
  const c=compactOriginalCatalogueProof,v=e?.sourceReviewEvidence,rows=v?.sourceGraphicRows;
  if(c.schema!=='compact-exact-original-source-catalogue-proof-v1'||c.sourceOnly!==true||c.paintAuthority!==false||c.saveAuthority!==false||c.automaticStore!==false||e?.sourceMatches!==undefined||!noAuthority(e)||!Array.isArray(rows)||!rows.length)return null;
  const rs=c.entries.filter(r=>r.edition===e.edition&&r.page===e.page);if(rs.length!==1)return null;const r=rs[0];
  if(r.sourceMetadataSHA!==sourceHash(JSON.stringify(e))||r.sourceCatalogPageSHA!==v.sourceCatalogPageSHA||r.originalOwnerRosterSHA!==sourceHash(JSON.stringify(e.objects))||r.approvedRowsSHA!==sourceHash(JSON.stringify(rows))||rows.some(q=>{const a=readAcceptedPageAssociation({edition:e.edition,page:e.page,kind:'image',source:q.source}),p=readPositiveApprovedSense(q.source,{edition:e.edition,page:e.page,kind:'image'});return a?.translation!==q.target||p?.scope!=='exact-source-origin'||p.targetSHA!==a.targetSHA;}))return null;
  if(claims!==null&&(!Array.isArray(claims)||claims.length!==r.bulkClaimSHAs.length||new Set(claims.map(x=>sourceHash(JSON.stringify(x)))).size!==claims.length||claims.some(x=>!r.bulkClaimSHAs.includes(sourceHash(JSON.stringify(x))))))return null;
  return r;
 }catch{return null;}
}
function exactOriginalSourceCatalog(e){
 try{
  if(e.sourceMatches!==undefined)return false;
  if(compactOriginalCatalogue(e))return true;
  const c=catalogue.pages.filter(x=>x.edition===e.edition&&x.page===e.page);
  return c.length===1&&c[0].sourceOnly===true&&sourceHash(JSON.stringify(c[0]))===e.sourceReviewEvidence?.sourceCatalogPageSHA&&
   c[0].sourceOwners.length===e.objects.length&&e.objects.every(o=>c[0].sourceOwners.filter(v=>v.operatorIndex===o.operatorIndex&&v.key===`rgba:${o.width}x${o.height}:${o.rgbaSHA}`&&near(v.box,o.box)).length===1);
 }catch{return false;}
}
// The exact original indexed logo owns a hard-mask and palette resource.
// The existing source record binds all three literal original streams;
// arbitrary semi-transparent pictures remain outside this source route.
function exactIndexedGraphicSourceOwner(o){
 const p=o.sourceResourceProof;
 return o.disposition===newRole&&o.opaque===false&&Number.isSafeInteger(o.nonOpaquePixels)&&o.nonOpaquePixels>0&&o.nonOpaquePixels<=o.width*o.height&&p&&p.operatorIndex===o.operatorIndex&&p.originalXRef===o.xref&&String(o.ref)===String(o.xref)+'R'&&/^[A-Za-z][A-Za-z0-9_]*$/u.test(p.resourceName)&&[p.originalXRef,p.maskXRef,p.paletteXRef].every(n=>Number.isSafeInteger(n)&&n>0)&&new Set([p.originalXRef,p.maskXRef,p.paletteXRef]).size===3&&[p.originalIndexedSHA,p.maskSHA,p.paletteSHA].every(sha);
}
// A visible partial source is admissible only when the exact independent
// original crop/owner and current native instruction already bind that
// clipped reading. This is not a generic permission to guess hidden text.
function exactPartialSourceReading(e,r,native){
 try{
  const candidates=labelPins.filter(p=>p.edition===e.edition&&p.page===e.page&&String(p.ownerXref)===String(r.owner.xref)&&p.assetSHA===r.owner.rgbaSHA&&p.rawAssetSHA===r.owner.rawAssetSHA);
  if(candidates.length!==1)return false;const p=candidates[0],v=p.rows.filter(x=>x.source===r.source&&x.target===r.target&&x.partial===true);
  return v.length===1&&sha(v[0].sourceAssetCropSHA)&&Array.isArray(v[0].sourceAssetBox)&&v[0].sourceAssetBox.length===4&&v[0].sourceAssetBox.every(Number.isSafeInteger)&&v[0].sourceAssetBox[0]>=0&&v[0].sourceAssetBox[1]>=0&&v[0].sourceAssetBox[2]>v[0].sourceAssetBox[0]&&v[0].sourceAssetBox[3]>v[0].sourceAssetBox[1]&&v[0].sourceAssetBox[2]<=r.owner.width&&v[0].sourceAssetBox[3]<=r.owner.height&&Array.isArray(p.nativeMeaning)&&p.nativeMeaning.length>0&&p.nativeMeaning.every(q=>native.units[q.ordinal]?.orig===native.units[q.ordinal]?.text&&sourceHash(native.units[q.ordinal].orig)===q.sourceSHA);
 }catch{return false;}
}
// Explicit empty independently reviewed original roster, not a missing
// OCR result. In the older sealed source record an empty rows array was
// omitted in JSON; its actual review digest still authenticates rows:[],
// every preserved owner and every independently classified clipped mark.
export function reviewedExplicitEmptyGraphicRoster(e,records=recoveredSourceRecords){
 try{
  const v=e?.sourceReviewEvidence,owners=e?.objects;
  if(!noAuthority(e)||e.sourceMatches!==true||!Array.isArray(v?.sourceGraphicRows)||v.sourceGraphicRows.length!==0||!Array.isArray(owners)||!owners.length||owners.some(o=>o.disposition!=='source-photo-preserve-original'||o.opaque!==true||o.nonOpaquePixels!==0||!sha(o.rgbaSHA)||!sha(o.rawAssetSHA))||e.vectorReview?.disposition!=='original-source-graphics-and-native-decorations-retained')return false;
  const matched=records.filter(q=>q.edition===e.edition&&q.page===e.page&&q.sourceReviewSHA===sourceHash(JSON.stringify(e)));if(matched.length!==1)return false;
  const q=matched[0],g=q.localGraphicReview,prior=q.image,markers=g?.partialOriginalMarks,preserved=g?.preservedOwners;
  if(q.rawBytes!==e.sourceBytes||q.documentPageCount!==e.pageCount||q.photoOnly!==true||q.sourceOnly!==true||q.automaticStore!==false||q.paintAuthority!==false||q.saveAuthority!==false||q.actualCaptureSHA!==v.actualCaptureSHA||
   !g||g.schema!=='actual-current-source-owned-graphic-notes-v1'||g.sourceOnly!==true||g.automaticStore!==false||g.paintAuthority!==false||g.saveAuthority!==false||sourceHash(JSON.stringify(g))!==v.currentOwnedGraphicReviewSHA||g.originalFullPageSHA!==v.originalFullPageSHA||g.actualCaptureSHA!==v.actualCaptureSHA||g.sourceInventorySHA!==sourceHash(JSON.stringify(owners))||g.priorImageReadingSHA!==v.priorImageReadingSHA||g.rows!==undefined&&(!Array.isArray(g.rows)||g.rows.length!==0)||
   !Array.isArray(q.graphics)||q.graphics.length||!Array.isArray(prior?.lines)||prior.lines.length||!Array.isArray(prior.result)||prior.result.length||!Array.isArray(prior.unresolved)||prior.unresolved.length||prior.imageReview?.images!==owners.length||['labels','uncertain','untranslated','unplaced','graphicSourceUnknown'].some(k=>prior.imageReview[k]!==0)||
   !Array.isArray(preserved)||preserved.length!==owners.length||!Array.isArray(markers)||sourceHash(JSON.stringify({rows:[],preservedOwners:preserved,partialOriginalMarks:markers}))!==g.inkReviewSHA)return false;
  if(!owners.every((o,i)=>{const p=preserved[i];return p.xref===o.xref&&p.assetSHA===o.rgbaSHA&&p.rawAssetSHA===o.rawAssetSHA&&sha(p.sourcePhotoRGBASHA)&&p.sourcePhotoRGBASHA===p.afterPhotoRGBASHA;}))return false;
  const seen=new Set();
  return markers.every(m=>{const matches=owners.filter(o=>o.xref===m.xref&&o.rgbaSHA===m.assetSHA&&o.rawAssetSHA===m.rawAssetSHA),b=m.sourceAssetBox,k=JSON.stringify([m.xref,b]);if(matches.length!==1||seen.has(k)||m.disposition!=='clipped-original-brand-or-identifier-preserved-not-learned'||m.automaticStore!==false||typeof m.visibleFragment!=='string'||!m.visibleFragment.includes('…')||!sha(m.sourceAssetCropSHA)||!Array.isArray(b)||b.length!==4||!b.every(Number.isSafeInteger)||b[0]<0||b[1]<0||b[2]<=b[0]||b[3]<=b[1]||b[2]>matches[0].width||b[3]>matches[0].height)return false;seen.add(k);return true;});
 }catch{return false;}
}
export function readFreshReviewedGraphicSource({doc,page,bytes,current,overridden,revision=null}={}){
 try{
  if(!doc||typeof current!=='function'||typeof overridden!=='function'||current()!==true||!Number.isSafeInteger(page)||page<1||!sha(doc.fileDigest)||!Number.isSafeInteger(bytes)||bytes<1)return null;
  const revisionPin=Array.isArray(revision)?Object.freeze(revision.slice()):null;
  if(revision!==null&&!revisionPin)return null;
  const edition=doc.fileDigest,sections=doc.sections,native=sections?.[page-1],inventory=doc.graphicInventoryAt?.(page),origin=verifiedCanonicalPublicSourceOrigin(edition,bytes,sections?.length);
  const zero=readReviewedZeroRasterVectorDisposition(doc,page,{bytes,inventory});
  if(origin&&zero?.current()){
   // The independently classified original decoration role and the native
   // diagram role both have no separate image text, but the approved
   // decoration note is narrower. Only the genuine current proof decides.
   const section=noteSection(page,0,[]);section.result[0]=zero.currentReticleDiagramSourceOnly===true?'本頁只有原生文字及已核對原生圖形，沒有獨立圖中文字。':'本頁只有原生文字及表格／裝飾線條，沒有獨立圖中文字。';
   const stamp=JSON.stringify(section);let valid=true;const live=()=>{try{return valid=valid&&current()===true&&zero.current()&&JSON.stringify(section)===stamp;}catch{return valid=false;}};
   if(!live())return null;
   sourceNotes.set(section,{doc,page,edition,revisionPin,groups:Object.freeze([]),rows:Object.freeze([]),reviewedCount:0,live});
   return Object.freeze({section,current:live,sourceOnly:true,paintAuthority:false,saveAuthority:false,automaticStore:false});
  }
  // Only the already independently reviewed image occurrences may skip
  // redundant OCR. Both unreadable original warning photos remain explicit
  // unresolved source evidence; neither annotation nor image/Save authority
  // is inferred by this partial source roster.
  if(exactPartialPhotoPage(edition,page)&&origin&&native?.p===page&&native.view?.rotation===0&&inventory?.unboundRaster===false&&inventory.rasterCount===partialPhotoSource.owners.length){
   const partial=readCompactFo13PartialPhotoSource({doc,page,bytes,inventory,current});
   if(!partial?.current())return null;
   const owners=partial.owners,section=noteSection(page,owners.length,[]);
   const unreadable=owners.filter(o=>o.role==='original-warning-text-unreadable-preserve'),reviewed=owners.filter(o=>o.role==='no-independent-readable-text-preserve');
   if(!unreadable.length||unreadable.length+reviewed.length!==owners.length)return null;
   section.imageReview.sourceUnreadable=unreadable.length;
   section.result[0]='已核對 '+reviewed.length+' 個原圖位置，無可辨識的待翻圖字；另有 '+unreadable.length+' 張設備照片的警示文字因原圖解析度不足而無法辨讀，保留原圖，不推測內容。';
   const stamp=JSON.stringify(section);let valid=true;
   const live=()=>{try{return valid=valid&&partial.current()&&current()===true&&JSON.stringify(section)===stamp;}catch{return valid=false;}};
   if(!live())return null;
   sourceNotes.set(section,{doc,page,edition,revisionPin,groups:Object.freeze([]),rows:Object.freeze([]),reviewedCount:reviewed.length,complete:false,readableComplete:true,sourceUnreadable:unreadable.length,preservedUnreadable:Object.freeze(unreadable.slice()),live});
   return Object.freeze({section,current:live,sourceOnly:true,partialOriginalSource:partial,paintAuthority:false,saveAuthority:false,automaticStore:false});
  }
  if(hasCompactTiledOrPhotoSource(edition,page)){
   const proof=readCompactTiledOrPhotoSource({doc,page,bytes,current,overridden});
   if(!proof?.current())return null;
   const section=noteSection(page,proof.images,proof.rows),stamp=JSON.stringify(section);let valid=true;
   const live=()=>{try{return valid=valid&&proof.current()&&JSON.stringify(section)===stamp;}catch{return valid=false;}};
   sourceNotes.set(section,{doc,page,edition,revisionPin,groups:Object.freeze([]),rows:proof.rows,reviewedCount:proof.reviewedCount,localPhotoClaim:proof.claim,tiledSource:proof.tiledSource,live});
   return Object.freeze({section,current:live,sourceOnly:true,paintAuthority:false,saveAuthority:false,automaticStore:false});
  }
  // Source geometry is invariant under genuine orthogonal display
  // rotation. Admit only the exact reviewed original owner roster before
  // the upright-only families; the actual rotated wordmark renderer later
  // still owns its distinct visual placement/protection proof.
  if(origin&&native?.p===page&&native.view?.rotation!==0&&hasCompactReviewedWordmarkSourcePage(edition,page)){
   const compact=readCompactReviewedWordmarkOriginalSource({doc,page,bytes,current,overridden});
   if(!compact?.current())return null;
   const {section,rows,reviewedCount,current:live}=compact;
   sourceNotes.set(section,{doc,page,edition,revisionPin,groups:Object.freeze([]),rows,reviewedCount,live});
   return Object.freeze({section,current:live,sourceOnly:true,paintAuthority:false,saveAuthority:false,automaticStore:false});
  }
  const sourceLinks=inventory?.annotation===true?readOrdinaryGraphicLinkSource(inventory,edition,page):null;
  // An exact source-only reviewed photo roster can independently carry
  // its original passive header link. It does not need a stale target frame
  // or an unrelated catalogue row to establish annotation custody.
  const linkedPhoto=sourceLinks?.current()===true?currentPhotoSourceDisposition(doc,page,bytes,inventory):null;
  const stable=()=>current()===true&&(!sourceLinks||sourceLinks.current())&&doc.fileDigest===edition&&doc.sections===sections&&sections[page-1]===native&&doc.graphicInventoryAt(page)===inventory;
  const specializedOriginal=sourceEntries.some(e=>e.edition===edition&&e.page===page&&(Array.isArray(e.sourceReviewEvidence?.sourceGraphicRows)||sha(e.sourceReviewEvidence?.currentUILocalizationSHA)))||hasCompactReviewedWordmarkSourcePage(edition,page)||hasCompactTiledOrPhotoSource(edition,page)||!!compactVectorSource(edition,page);
  const reviewedOriginal=!specializedOriginal&&hasCompactReviewedOriginalGraphicRoster(edition,page)&&(inventory?.annotation===false||sourceLinks?.current()===true)?readCompactReviewedOriginalGraphicRoster({doc,page,bytes,current:stable,overridden}):null;
  const reviewedLinks=sourceLinks?.current()===true&&(sourceEntries.some(e=>e.edition===edition&&e.page===page&&e.sourceMatches===true&&e.inventory?.annotation===true&&e.inventory.annotationCount===sourceLinks.linkCount)||linkedPhoto?.current()===true&&linkedPhoto.sourcePhotoPassiveLinkCount===sourceLinks.linkCount||reviewedOriginal?.current()===true);
  if(!origin||native?.p!==page||native.view?.rotation!==0||!inventory||inventory.annotation!==false&&!reviewedLinks||inventory.annotationUnknown!==false||inventory.unboundRaster!==false)return null;
  const institutionOriginal=readCurrentUICOriginalInstitutionRoster(edition,page);
  if(institutionOriginal){
   const {source:e,row,group}=institutionOriginal,raster=doc.rasterAt?.(page),named=doc.namedRasterOwnersAt?.(page),o=e.objects[0];
   if(e.sourceBytes!==bytes||e.pageCount!==sections.length||!same(native.view.viewBox,e.view)||Object.entries(e.inventory).some(([k,v])=>inventory[k]!==v)||!Array.isArray(raster)||raster.length!==1||!Array.isArray(named)||named.length!==1||!near(raster[0],o.box)||named[0].operatorIndex!==o.operatorIndex||named[0].width!==o.width||named[0].height!==o.height||!near(named[0].anchor,o.box)||overridden(row.source))return null;
   const section=noteSection(page,1,[row]),stamp=JSON.stringify(section),ownerStamp=JSON.stringify([raster,named,inventory]);let valid=true;
   const live=()=>{try{return valid=valid&&stable()&&doc.rasterAt(page)===raster&&doc.namedRasterOwnersAt(page)===named&&JSON.stringify([raster,named,inventory])===ownerStamp&&JSON.stringify(section)===stamp&&!!readCurrentUICOriginalInstitutionRoster(edition,page)&&!overridden(row.source);}catch{return valid=false;}};
   if(!live())return null;
   sourceNotes.set(section,{doc,page,edition,revisionPin,groups:Object.freeze([group]),rows:Object.freeze([row]),reviewedCount:1,live});
   return Object.freeze({section,current:live,sourceOnly:true,paintAuthority:false,saveAuthority:false,automaticStore:false});
  }
  const compact=readCompactReviewedWordmarkOriginalSource({doc,page,bytes,current:stable,overridden});
  if(compact?.current()){
   const {section,rows,reviewedCount,current:live}=compact;
   sourceNotes.set(section,{doc,page,edition,revisionPin,groups:Object.freeze([]),rows,reviewedCount,live});
   return Object.freeze({section,current:live,sourceOnly:true,paintAuthority:false,saveAuthority:false,automaticStore:false});
  }
  // Fresh original cover uses the same independently reviewed complete
  // logo/product/other-photo source roster as the existing archive
  // migration. The expected reading is constructed from source review,
  // never imported OCR or prior target PNG. The specialized adjacent
  // physical renderer must still freshly place every applicable label.
  const cover=coverSources.entries.find(e=>e.edition===edition&&e.page===page);
  if(cover&&cover.expectedLabels?.length){
   const rows=cover.expectedLabels.map(([source,target])=>({source,target,literal:false}));
   if(rows.some(r=>overridden(r.source)))return null;
   const prior=noteSection(page,cover.owners.length,rows);prior.imageReview.graphicSourceUnknown=1;
   const section=projectReviewedCoverGraphicSource({doc,page,bytes,section:prior,current:stable});
   if(section!==prior&&section.imageReview.graphicSourceUnknown===0&&stable()){
    const raster=doc.rasterAt(page),named=doc.namedRasterOwnersAt(page),ownerStamp=JSON.stringify([raster,named,inventory]),stamp=JSON.stringify(section);let valid=true;
    const live=()=>{try{return valid=valid&&stable()&&doc.rasterAt(page)===raster&&doc.namedRasterOwnersAt(page)===named&&JSON.stringify([raster,named,inventory])===ownerStamp&&JSON.stringify(section)===stamp&&rows.every(r=>!overridden(r.source));}catch{return valid=false;}};
    if(!live())return null;
    sourceNotes.set(section,{doc,page,edition,revisionPin,groups:Object.freeze([]),rows:Object.freeze(rows.map(Object.freeze)),reviewedCount:cover.owners.length,live});
    return Object.freeze({section,current:live,sourceOnly:true,paintAuthority:false,saveAuthority:false,automaticStore:false});
   }
  }
  // A true independent source-only photo disposition, not a previously
  // completed/painted page, is sufficient for source-only date/no-text reads.
  const photo=sourceLinks?linkedPhoto:currentPhotoSourceDisposition(doc,page,bytes,inventory);
  if(photo?.currentPhotoSourceOnly&&photo.current()){
   const rows=(photo.printedLiteralRows??[]).map(source=>({source,target:source}));
   if(rows.some(r=>overridden(r.source)))return null;
   let section=noteSection(page,photo.reviewedCount,rows);
   if(photo.sourcePhotoRedCallouts&&!rows.length){section.lines[0]='本頁無可確認的獨立待譯圖字。';section.result[0]='原始設備照片、紅框和箭頭完整保留。';}
   if(photo.sourcePhotoIdentifiersAndDistantBackground&&!rows.length){section.lines[0]='本頁無可確認的獨立待譯圖字。';section.result[0]='原設備照片中的機型、品牌及無法可靠讀取的遠處標籤原樣保留。';}
   if(photo.sourcePhotoDistantBackgroundOnly&&!rows.length)section.result[0]='已沿用既有辨識，未確認的圖形來源保留原圖。';
   if(photo.sourceNativeTextAndEquipmentPhotosOnly&&!rows.length)section.result[0]='本頁僅有原生文字與設備照片，無須另行翻譯的圖中文字。';
   section=correctReviewedCameraLiteralReading(section,photo)??section;
   const stamp=JSON.stringify(section);let valid=true;const live=()=>{try{return valid=valid&&stable()&&photo.current()&&JSON.stringify(section)===stamp&&rows.every(r=>!overridden(r.source));}catch{return valid=false;}};
   if(!live())return null;sourceNotes.set(section,{doc,page,edition,revisionPin,groups:Object.freeze([]),rows:Object.freeze(rows.map(r=>Object.freeze({...r,literal:true}))),reviewedCount:photo.reviewedCount,live});
   return Object.freeze({section,current:live,sourceOnly:true,paintAuthority:false,saveAuthority:false,automaticStore:false});
  }
  // Independently reviewed original source metadata survives clean derived distribution.
  // Its source-only graph is authoritative for recognition, never paint or Save.
  if(reviewedOriginal?.current()){
   const {owners,unreadable,rows}=reviewedOriginal,section=noteSection(page,owners.length,rows);
   if(unreadable.length){
    section.imageReview.sourceUnreadable=unreadable.length;
    section.imageReview.sourceUnreadableNote='有 '+unreadable.length+' 個原圖位置的細小／遮蔽文字無法可靠辨讀，保留原圖，不推測內容。';
    section.label+=' · '+section.imageReview.sourceUnreadableNote;
    if(!rows.length)section.result[0]=section.imageReview.sourceUnreadableNote;
   }
   const stamp=JSON.stringify(section);let valid=true;
   const live=()=>{try{return valid=valid&&reviewedOriginal.current()&&JSON.stringify(section)===stamp;}catch{return valid=false;}};
   if(!live())return null;
   sourceNotes.set(section,{doc,page,edition,revisionPin,groups:Object.freeze([]),rows,reviewedCount:owners.length-unreadable.length,...(unreadable.length?{complete:false,readableComplete:true,sourceUnreadable:unreadable.length,preservedUnreadable:unreadable}:{}),live});
   return Object.freeze({section,current:live,sourceOnly:true,paintAuthority:false,saveAuthority:false,automaticStore:false});
  }
  const vector=compactVectorSource(edition,page);
  if(vector){
   const owners=vector.c.sourceOwners,raster=doc.rasterAt?.(page),named=doc.namedRasterOwnersAt?.(page),rows=vector.rows.map(([source,target])=>({source,target,literal:false}));
   if(!vector.approvedCurrent()||!vector.nativeOverlapCurrent(native)||vector.pack.rawBytes!==bytes||vector.pack.pages!==sections.length||inventory.rasterCount!==owners.length||!Array.isArray(raster)||!Array.isArray(named)||raster.length!==owners.length||named.length!==owners.length||rows.some(r=>overridden(r.source)))return null;
   const used=new Set(),boxes=new Set();
   for(const o of owners){
    const [,w,h]=o.key.match(/^rgba:(\d+)x(\d+):/u),i=named.findIndex((n,i)=>!used.has(i)&&n.operatorIndex===o.operatorIndex&&n.width===+w&&n.height===+h&&near(n.anchor,o.box)),b=raster.findIndex((q,i)=>!boxes.has(i)&&near(q,o.box));
    if(i<0||b<0)return null;used.add(i);boxes.add(b);
   }
   const section=noteSection(page,owners.length,rows),ownerStamp=JSON.stringify([raster,named,inventory]),stamp=JSON.stringify(section);let valid=true;
   const live=()=>{try{return valid=valid&&stable()&&vector.approvedCurrent()&&vector.nativeOverlapCurrent(native)&&doc.rasterAt(page)===raster&&doc.namedRasterOwnersAt(page)===named&&JSON.stringify([raster,named,inventory])===ownerStamp&&JSON.stringify(section)===stamp&&rows.every(r=>!overridden(r.source));}catch{return valid=false;}};
   if(!live())return null;
   sourceNotes.set(section,{doc,page,edition,revisionPin,groups:Object.freeze([]),rows:Object.freeze(rows.map(Object.freeze)),reviewedCount:owners.length,live});
   return Object.freeze({section,current:live,sourceOnly:true,paintAuthority:false,saveAuthority:false,automaticStore:false});
  }
  // Exact independently reconciled original photographed controls. Every
  // previous bulk/current reading has a source-member disposition, but
  // one OEM meaning remains unresolved. The physical route must independently
  // verify the original decoded asset/crop and preserve the interface.
  if(isReconciledAZP3(edition,page)){
   const r=reconciledAZP3,e=sourceEntries.find(x=>x.edition===edition&&x.page===page),o=r.owner;
   const raster=doc.rasterAt?.(page),named=doc.namedRasterOwnersAt?.(page);
   if(!e||!noAuthority(e)||e.sourceMatches!==true||r.sourceBytes!==bytes||r.pageCount!==sections.length||r.rotation!==native.view.rotation||!same(e.view,native.view.viewBox)||Object.entries(e.inventory).some(([k,v])=>inventory[k]!==v)||inventory.rasterCount!==1||hasPublicTechnicalImagePage(edition,page,native.view.rotation)||hasReviewedNativeOcrPage(edition,page,native.view.rotation)||!Array.isArray(raster)||raster.length!==1||!Array.isArray(named)||named.length!==1||!near(raster[0],o.box)||named[0].operatorIndex!==o.operatorIndex||named[0].width!==o.width||named[0].height!==o.height||!near(named[0].anchor,o.box))return null;
   const observed=r.rows.filter(x=>x.source!==null),rows=observed.map(x=>Object.freeze({source:x.source,target:x.target??x.source,literal:x.target===x.source,unresolved:x.target===null}));
   const readingsCurrent=()=>rows.every(x=>!overridden(x.source)&&(!x.unresolved&&(x.literal||printedNumericInvariant(x.source,x.target).exact&&projectRequiredTerminology(x.source,x.target)===x.target)||x.unresolved&&x.target===x.source));
   if(!readingsCurrent())return null;
   const section=noteSection(page,1,rows);
   section.unresolved=rows.map(x=>x.unresolved);section.review=true;section.imageReview.uncertain=1;section.imageReview.untranslated=1;section.imageReview.graphicSourceUnknown=1;
   const cells=Object.freeze(observed.flatMap((x,ordinal)=>x.target!==null&&x.target!==x.source?[Object.freeze({ordinal,source:x.source,target:x.target,assetBox:Object.freeze(x.sourceRegion.slice()),assetCropSHA:x.sourceCropSHA})]:[]));
   const uiOwners=Object.freeze([Object.freeze({operatorIndex:o.operatorIndex,ref:String(o.xref)+'R',width:o.width,height:o.height,anchor:Object.freeze(o.box.slice()),rgbaSHA:o.rgbaSHA,originalRGBSHA:o.originalRGBSHA,cells})]);
   const ownerStamp=JSON.stringify([raster,named,inventory]),stamp=JSON.stringify(section);let valid=true;
   const live=()=>{try{return valid=valid&&stable()&&doc.rasterAt(page)===raster&&doc.namedRasterOwnersAt(page)===named&&JSON.stringify([raster,named,inventory])===ownerStamp&&JSON.stringify(section)===stamp&&readingsCurrent();}catch{return valid=false;}};
   if(!live())return null;
   sourceNotes.set(section,{doc,page,edition,revisionPin,groups:Object.freeze([]),uiOwners,invisibleOwners:Object.freeze([]),cameraControlAdjacent:true,rows:Object.freeze(rows),reviewedCount:1,complete:false,live});
   return Object.freeze({section,current:live,sourceOnly:true,paintAuthority:false,saveAuthority:false,automaticStore:false});
  }
  // Reviewed UI cells are a different role from adjacent product notes.
  // Reprove the independently sealed source/reading/owner metadata, bind the
  // whole current original roster, and retain repeated true cells separately.
  // Prior target frame pixels and placement boxes are never used for painting.
  const uiSources=sourceEntries.filter(e=>e.edition===edition&&e.page===page&&sha(e.sourceReviewEvidence?.currentUILocalizationSHA));
  if(uiSources.length){
   if(uiSources.length!==1||hasPublicTechnicalImagePage(edition,page,native.view.rotation)||hasReviewedNativeOcrPage(edition,page,native.view.rotation))return null;
   const e=uiSources[0],ordinaryCompactRecord=readCompactReviewedUIOriginalSource(e),compactRecord=readCurrentUICCompactUIReview(e)??ordinaryCompactRecord,pack=packs.find(p=>p.rawSHA===edition),baseOwners=e.objects,raster=doc.rasterAt?.(page),named=doc.namedRasterOwnersAt?.(page);
   if(!pack&&!compactRecord||!noAuthority(e)||e.sourceMatches!==true||e.sourceBytes!==bytes||e.pageCount!==sections.length||e.rotation!==native.view.rotation||!same(e.view,native.view.viewBox)||!Array.isArray(baseOwners)||!baseOwners.length||!e.inventory||Object.entries(e.inventory).some(([k,v])=>inventory[k]!==v)||!Array.isArray(raster)||!Array.isArray(named)||named.length!==baseOwners.length)return null;
   const prior=!compactRecord&&pack?readRecoveredReviewedPreviewPage(pack,page):null,record=compactRecord??prior?.record,g=record?.localGraphicReview,observed=e.sourceReviewEvidence.sourceGraphicRows;
   const reflected=inventory.rasterCount===baseOwners.length?null:doc.protectedReflectedRasterOwnersAt?.(page),reflectedClosure=reflected&&readCurrentUICReflectedSourceClosure({source:e,record,reflected,native,current:()=>stable()&&doc.protectedReflectedRasterOwnersAt(page)===reflected});
   const owners=reflectedClosure?[...baseOwners,reflectedClosure.owner]:baseOwners;
   if(inventory.rasterCount!==owners.length||raster.length!==owners.length)return null;
   const roster=(used=new Set(),boxes=new Set())=>owners.every(o=>{
    if(!sha(o.rgbaSHA)||!sha(o.originalRGBSHA)||!sha(o.rawAssetSHA)||!Number.isSafeInteger(o.operatorIndex)||!Number.isSafeInteger(o.width)||o.width<=0||!Number.isSafeInteger(o.height)||o.height<=0)return false;
    const b=raster.findIndex((q,i)=>!boxes.has(i)&&near(q,o.box));if(b<0)return false;
    if(o===reflectedClosure?.owner){if(!reflectedClosure.current())return false;boxes.add(b);return true;}
    const i=named.findIndex((n,i)=>!used.has(i)&&n.operatorIndex===o.operatorIndex&&n.width===o.width&&n.height===o.height&&near(n.anchor,o.box));if(i<0)return false;used.add(i);boxes.add(b);return true;
   });
   if(!roster())return null;
   if(g?.schema!=='actual-current-source-ui-localization-v1'||!Array.isArray(observed)||!observed.length||!Array.isArray(record.graphics)||!same(record.graphics.map(r=>({source:r.source,target:r.target,ownerRGBA:r.ownerRGBA,ownerXref:r.ownerXref})),observed)||!same(record.geometry.viewBox,native.view.viewBox)||record.geometry.rotation!==native.view.rotation||record.image.imageReview.images!==baseOwners.length)return null;
   const institution=readCurrentUICInstitutionSource(e,record),institutionComplete=institution?.completeRoster===true||reflectedClosure?.completeRoster===true;
   const bulkClaims=publicBulkImageClaims(edition,page,native.view.rotation);
   const sourceAuthority=ordinaryCompactRecord===compactRecord&&ordinaryCompactRecord&&owners===baseOwners?e:null;
   const fullyCovered=(institutionComplete||!!compactRecord||e.id==='kla-arizona-p15'&&page===8&&e.sourceReviewEvidence.currentUILocalizationSHA==='10cc49dec0c1a4e802cc2b1f365c6d3c5db05e6d4d601b3ccfd589950c4b0f70')&&coveredOlderBulkUICells(bulkClaims,owners,record.graphics,{sourceAuthority});
   const partial=!fullyCovered&&sourceAuthority&&partialCurrentUIOriginalClaims(e,bulkClaims,owners,record.graphics);
   if(hasAnyPublicImageReadingPage(edition,page,native.view.rotation)&&!fullyCovered&&!partial)return null;
   const coveredBulkClaims=partial?.covered??Object.freeze(bulkClaims.slice());
   const rows=[...observed.map(r=>Object.freeze({source:r.source,target:r.target,literal:false})),...(reflectedClosure?.rows??[]),...(institutionComplete?[institution.row]:[])];
   const readingsCurrent=()=>rows.every(r=>typeof r.source==='string'&&r.source.trim()&&typeof r.target==='string'&&r.target.trim()&&r.source!==r.target&&printedNumericInvariant(r.source,r.target).exact&&projectRequiredTerminology(r.source,r.target)===r.target&&!overridden(r.source))&&coveredBulkClaims.every(c=>!overridden(c.source));
   if(!readingsCurrent())return null;
   const section=noteSection(page,owners.length,rows);if(partial){section.review=true;section.imageReview.graphicSourceUnknown=partial.pending.length;section.imageReview.uncertain=partial.pending.length;section.imageReview.untranslated=partial.pending.length;}
   const ownerStamp=JSON.stringify([raster,named,inventory,reflected]),stamp=JSON.stringify(section);let valid=true;
   const live=()=>{try{return valid=valid&&stable()&&doc.rasterAt(page)===raster&&doc.namedRasterOwnersAt(page)===named&&(!reflectedClosure||reflectedClosure.current())&&JSON.stringify([raster,named,inventory,reflected])===ownerStamp&&JSON.stringify(section)===stamp&&readingsCurrent();}catch{return valid=false;}};
   if(!live())return null;
   // Retain only source asset geometry/custody, not historical target pixels
   // or translated frame boxes. One cell ordinal identifies each actual
   // repeated source label on a distinct owned subregion.
   const uiOwners=owners.filter(o=>o.disposition==='exact-source-ui-control-graphic-localized-not-physical-photo').map(o=>Object.freeze({
    operatorIndex:o.operatorIndex,ref:String(o.xref)+'R',width:o.width,height:o.height,anchor:Object.freeze(o.box.slice()),rgbaSHA:o.rgbaSHA,originalRGBSHA:o.originalRGBSHA,
    cells:Object.freeze(record.graphics.flatMap((r,ordinal)=>r.ownerXref===o.xref&&r.ownerRGBA===o.rgbaSHA?[Object.freeze({ordinal,source:r.source,target:r.target,assetBox:Object.freeze(r.sourceAssetBox.slice()),assetCropSHA:r.sourceAssetCropSHA})]:[]))
   }));
   const invisibleOwners=owners.filter(o=>reviewedInvisibleSourceRaster(e,o)).map(o=>{
    const pin=e.sourceReviewEvidence.invisibleSourceRasterOwners.find(r=>r.operatorIndex===o.operatorIndex);
    return Object.freeze({operatorIndex:o.operatorIndex,ref:String(o.xref)+'R',width:o.width,height:o.height,anchor:Object.freeze(o.box.slice()),rgbaSHA:o.rgbaSHA,rawAssetSHA:o.rawAssetSHA,alphaPlaneSHA:pin.alphaPlaneSHA});
   });
   const cameraControlAdjacent=e.id==='kla-arizona-p15'&&page===8&&e.sourceReviewEvidence.currentUILocalizationSHA==='10cc49dec0c1a4e802cc2b1f365c6d3c5db05e6d4d601b3ccfd589950c4b0f70';
   const exactRetainedRevision=reflectedClosure?Object.freeze({lines:Object.freeze([...observed.map(r=>r.source),institution.row.source]),result:Object.freeze([...observed.map(r=>r.target),institution.row.target]),unresolved:Object.freeze([...observed.map(()=>false),false]),current:reflectedClosure.current}):null;
   sourceNotes.set(section,{doc,page,edition,revisionPin,exactRetainedRevision,groups:Object.freeze([...(institutionComplete?[institution.group]:[]),...(reflectedClosure?[reflectedClosure.group]:[])]),uiOwners:Object.freeze(uiOwners),invisibleOwners:Object.freeze(invisibleOwners),cameraControlAdjacent,coveredBulkClaims,rows:Object.freeze(rows),reviewedCount:owners.length,...(partial?{complete:false,pendingBulkClaims:partial.pending,overridden}:{}),live});
   return Object.freeze({section,current:live,...(partial?{pendingOriginalUIReading:true}:{}),sourceOnly:true,paintAuthority:false,saveAuthority:false,automaticStore:false});
  }
  // Independently inspected original visible rows. The source evidence
  // records their text and original owner, without output coordinates or
  // target PNGs. The older raw OCR section is deliberately not read.
  const candidates=[...legacyEntries.filter(e=>e.edition===edition&&e.page===page&&e.schema==='exact-original-wordmark-and-photo-source-review-v1'),...sourceEntries.filter(e=>e.edition===edition&&e.page===page&&Array.isArray(e.sourceReviewEvidence?.sourceGraphicRows))];
  if(candidates.length!==1)return null;
  const e=candidates[0],legacy=e.schema==='exact-original-wordmark-and-photo-source-review-v1',owners=legacy?e.owners:e.objects,role=o=>exactReviewedPreservedCameraPhoto(e,o)?'source-photo-preserve-original':legacy?o.role:exactPreservedWordmarkSource(e,o)?newRole:exactPreservedEquipmentBrand(e,o)?'source-photo-preserve-original':o.disposition;
  if(!noAuthority(e)||!legacy&&e.sourceMatches!==true&&!exactOriginalSourceCatalog(e)||e.sourceBytes!==bytes||e.pageCount!==sections.length||!e.inventory||Object.entries(e.inventory).some(([k,v])=>inventory[k]!==v)||!Array.isArray(owners)||!owners.length||inventory.rasterCount!==owners.length||!sha(e.vectorReview?.sourcePathSHA)||!Number.isSafeInteger(e.vectorReview.count)||e.vectorReview.count<1)return null;
  const raster=doc.rasterAt?.(page),named=doc.namedRasterOwnersAt?.(page);
  if(!Array.isArray(raster)||!Array.isArray(named)||raster.length!==owners.length||named.length!==owners.length)return null;
  const used=new Set(),boxes=new Set();
  const actual=owners.map(o=>{
   if(!sha(o.rgbaSHA)||!sha(o.originalRGBSHA)||!(o.opaque===true&&o.nonOpaquePixels===0||exactIndexedGraphicSourceOwner(o)||exactPreservedWordmarkSource(e,o))||![o.operatorIndex,o.width,o.height].every(Number.isSafeInteger)||o.width<=0||o.height<=0||![legacyRole,newRole].includes(role(o))&&!protectedRoles.has(role(o)))return null;
   const index=named.findIndex((n,i)=>!used.has(i)&&n.operatorIndex===o.operatorIndex&&n.width===o.width&&n.height===o.height&&near(n.anchor,o.box)),b=raster.findIndex((q,i)=>!boxes.has(i)&&near(q,o.box));
   if(index<0||b<0)return null;used.add(index);boxes.add(b);return {o,n:named[index]};
  });
  if(actual.some(a=>!a))return null;
  const claims=publicBulkImageClaims(edition,page,native.view.rotation);
  if(adjacentBulkSourcePins.has(sourceHash(JSON.stringify(e)))&&!coveredReviewedAdjacentBulkSource(e,claims))return null;
  const visible=actual.filter(a=>[legacyRole,newRole].includes(role(a.o)));
  const compactPECVD=readCompactPECVDOriginalAdjacentSource(e,claims),catalogueBulk=claims.length&&compactOriginalCatalogue(e,claims);
  const observedRows=legacy?visible.length===1?adjacentWordmarkRows.map(r=>({source:r.source,target:r.translation,owner:visible[0].o})):null:e.sourceReviewEvidence.sourceGraphicRows.map(r=>{
   const matching=visible.filter(a=>String(a.o.xref)===String(r.ownerXref)&&a.o.rgbaSHA===r.ownerRGBA);
   return matching.length===1?{source:r.source,target:r.target,owner:matching[0].o}:null;
  });
  if(!Array.isArray(observedRows)||!observedRows.length&&(visible.length!==0||!reviewedExplicitEmptyGraphicRoster(e))||observedRows.some(r=>!r||typeof r.source!=='string'||typeof r.target!=='string'||!r.source.trim()||!/\p{Script=Han}/u.test(r.target)||r.source===r.target||r.source.includes('…')&&!exactPartialSourceReading(e,r,native)||r.source.includes('\ufffd')||!printedNumericInvariant(r.source,r.target).exact&&!(compactPECVD?.rows.some(q=>q.source===r.source&&q.target===r.target&&q.owner===r.owner)&&r.target.endsWith('（'+r.source+'）')&&printedNumericInvariant(r.source,r.target.slice(0,-r.source.length-2).trim()).exact)||overridden(r.source))||new Set(observedRows.map(r=>JSON.stringify([r.owner.operatorIndex,r.source]))).size!==observedRows.length||visible.some(a=>!observedRows.some(r=>r.owner===a.o)))return null;
  const rows=canonicalizeReviewedWordmarkFragments(observedRows,visible);
  // Preserve the original 19 independently reviewed photo readings. The
  // newly verified toolbar cells are an adjacent camera source role, never
  // a replacement photo or permission to bless still-unreviewed controls.
  const toolbar=isAZP2Toolbar(edition,page)?az2Toolbar:null,toolbarOwner=toolbar&&visible.find(({o})=>Object.entries(toolbar.owner).every(([k,v])=>same(o[k],v)))?.o;
  if(toolbar&&!toolbarOwner)return null;
  const toolbarRows=toolbar?toolbar.rows.map(r=>({source:r.source,target:r.target,owner:toolbarOwner,cell:r})):[],lower=toolbar?az2Lower:null;
  if(toolbar&&!lower)return null;
  const lowerRows=lower?lower.rows.map(r=>({source:r.source,target:r.target,owner:visible.find(({o})=>o.xref===r.ownerXref&&lower.owners.some(p=>Object.entries(p).every(([k,v])=>same(o[k],v))))?.o,cell:r})):[];
  if(lowerRows.some(r=>!r.owner))return null;
  const supplemental=[...toolbarRows,...lowerRows],allRows=[...rows,...supplemental];
  const requiredReadings=rows===observedRows?allRows:[...observedRows,...allRows];
  const currentReadings=()=>requiredReadings.every(r=>!overridden(r.source)&&(!r.source.includes('…')||exactPartialSourceReading(e,r,native)))&&(!compactPECVD||compactPECVD.claims.every(c=>!overridden(c.source)))&&(!catalogueBulk||!!compactOriginalCatalogue(e,claims)&&claims.every(c=>!overridden(c.source)));
  if(!currentReadings())return null;
  const section=noteSection(page,owners.length,allRows);
  if(toolbar){section.review=true;section.imageReview.graphicSourceUnknown=1;}
  const toolbarUI=toolbar?Object.freeze(visible.flatMap(({o})=>{const cells=supplemental.flatMap((r,i)=>r.owner===o?[Object.freeze({ordinal:rows.length+i,source:r.source,target:r.target,assetBox:Object.freeze(r.cell.sourceAssetBox.slice()),assetCropSHA:r.cell.sourceAssetCropSHA})]:[]);return cells.length?[Object.freeze({operatorIndex:o.operatorIndex,ref:o.ref,width:o.width,height:o.height,anchor:Object.freeze(o.box.slice()),rgbaSHA:o.rgbaSHA,originalRGBSHA:o.originalRGBSHA,cells:Object.freeze(cells)})]:[];})):null;
  const ownerStamp=JSON.stringify([raster,named,inventory]),stamp=JSON.stringify(section);let valid=true;
  const live=()=>{try{return valid=valid&&stable()&&doc.rasterAt(page)===raster&&doc.namedRasterOwnersAt(page)===named&&JSON.stringify([raster,named,inventory])===ownerStamp&&JSON.stringify(section)===stamp&&currentReadings();}catch{return valid=false;}};
  if(!live())return null;
  // These source-owner notes can be rendered afresh only by an independent
  // current original-artwork verifier. The wordmark stays in its existing
  // independently verified wordmark renderer.
  const groups=visible.map(({o})=>Object.freeze({operatorIndex:o.operatorIndex,width:o.width,height:o.height,anchor:Object.freeze(o.box.slice()),ref:o.ref,assetSHA:o.rgbaSHA,rawAssetSHA:o.rawAssetSHA??o.rawSHA,...(o.opaque===true&&o.nonOpaquePixels===0?{rgbaSHA:o.rgbaSHA,originalRGBSHA:o.originalRGBSHA,decodedOpaque:true}:{}),...(exactIndexedGraphicSourceOwner(o)?{indexedProof:Object.freeze({...o.sourceResourceProof})}:{}),rows:Object.freeze(rows.filter(r=>r.owner===o&&(!adjacentWordmarkDimensions(o.width,o.height)||!adjacentWordmarkRows.some(w=>w.source===r.source&&w.translation===r.target))).map(r=>Object.freeze({source:r.source,translation:r.target,ink:'#141414'})))})).filter(g=>g.rows.length);
  sourceNotes.set(section,{doc,page,edition,revisionPin,groups:Object.freeze(groups),rows:Object.freeze(allRows.map(r=>Object.freeze({source:r.source,target:r.target,literal:false}))),reviewedCount:owners.length,...(compactPECVD?{coveredBulkClaims:compactPECVD.claims,coveredAdjacentSource:true}:catalogueBulk?{coveredBulkClaims:Object.freeze(claims.slice()),coveredAdjacentSource:true}:{}),...(toolbarUI?{uiOwners:toolbarUI,invisibleOwners:Object.freeze([]),cameraControlAdjacent:true,complete:false}:{}),live});
  return Object.freeze({section,current:live,sourceOnly:true,paintAuthority:false,saveAuthority:false,automaticStore:false,...(coveredReviewedNativeBulkSource(e,claims)?{nativeBulkSourceOnly:true}:{})});
 }catch{return null;}
}
export function readFreshReviewedGraphicNotes(section,{doc,page}={}){
 try{const r=sourceNotes.get(section);return r&&r.doc===doc&&r.page===page&&r.live()?Object.freeze({edition:r.edition,groups:r.groups,...(r.localPhotoClaim?{localPhotoClaim:r.localPhotoClaim}:{}),...(r.tiledSource?{tiledSource:r.tiledSource}:{}),current:r.live,sourceOnly:true,paintAuthority:false,saveAuthority:false}):null;}catch{return null;}
}

// Same software decode policy as the independently captured source RGBA/RGB.
// Only exact reviewed UI-source documents select it, before the first parser.
export function reviewedUISourceDecoderOptions(edition){return (isReconciledAZP3(edition,3)||sourceEntries.some(e=>e.edition===edition&&sha(e.sourceReviewEvidence?.currentUILocalizationSHA)))?{isOffscreenCanvasSupported:false,isImageDecoderSupported:false}:{};}
export function hasFreshReviewedUISourcePage(edition,page){return isAZP2Toolbar(edition,page)||isReconciledAZP3(edition,page)||sourceEntries.some(e=>e.edition===edition&&e.page===page&&sha(e.sourceReviewEvidence?.currentUILocalizationSHA));}
export function readFreshReviewedUISourceCells(section,{doc,page}={}){
 try{const r=sourceNotes.get(section);return r?.uiOwners?.length&&r.doc===doc&&r.page===page&&r.live()?Object.freeze({edition:r.edition,page:r.page,owners:r.uiOwners,invisibleOwners:r.invisibleOwners,cameraControlAdjacent:r.cameraControlAdjacent===true,current:r.live,sourceOnly:true,paintAuthority:false,saveAuthority:false}):null;}catch{return null;}
}

// An ordinary exact cached draft restores plain serialized readings, not
// the source-only WeakMap lease used by the physical graphic renderer. Reissue
// that lease only from the current hydrated original owner graph, when
// every retained source/target/uncertainty row is exactly the same.
export function rebindRetainedReviewedUISource({doc,page,bytes,retained,revision,current,overridden}={}){
 try{
  if(!Array.isArray(retained?.lines)||!Array.isArray(retained.result)||!Array.isArray(retained.unresolved)||!Array.isArray(revision)||typeof current!=='function'||!current()||typeof overridden!=='function'||!hasFreshReviewedGraphicSourcePage(doc?.fileDigest,page))return null;
  const result=readFreshReviewedGraphicSource({doc,page,bytes,revision,current,overridden});
  if(!result?.current()||!(readFreshReviewedUISourceCells(result.section,{doc,page})?.current()||readFreshReviewedGraphicNotes(result.section,{doc,page})?.groups.length||sourceNotes.get(result.section)?.localPhotoClaim||sourceNotes.get(result.section)?.tiledSource))return null;
  const sameRows=['lines','result','unresolved'].every(k=>JSON.stringify(retained[k])===JSON.stringify(result.section[k]));
  const revisionProof=sourceNotes.get(result.section)?.exactRetainedRevision;
  // A source-bound complete reflected roster adds the actual missing
  // vacuum labels only to its exact historical unchanged FOCUS/logo rows.
  // Unrelated/edited/uncertain retained readings never receive this upgrade.
  const exactUpgrade=revisionProof?.current()===true&&['lines','result','unresolved'].every(k=>JSON.stringify(retained[k])===JSON.stringify(revisionProof[k]));
  if(!(sameRows||exactUpgrade)||!readFreshReviewedGraphicSourceCoverage(result.section,{doc,page,revision})?.current())return null;
  return result.section;
 }catch{return null;}
}

export function readFreshReviewedUISourceCoveredClaims(section,{doc,page,revision}={}){
 try{
  const r=sourceNotes.get(section),proof=readFreshReviewedGraphicSourceCoverage(section,{doc,page,revision});
  return r?.coveredBulkClaims?.length&&proof?.current()&&(readFreshReviewedUISourceCells(section,{doc,page})?.current()||r.coveredAdjacentSource===true&&r.groups?.length)?Object.freeze({claims:r.coveredBulkClaims,current:proof.current,sourceOnly:true,paintAuthority:false,saveAuthority:false}):null;
 }catch{return null;}
}
// Unknown source roles are read only after the existing native owner worker
// authenticates the exact original region. A current uniquely approved
// source sense can then be displayed; this does not authorize physical paint.
export function resolvePendingReviewedOriginalUIReading(section,{doc,page,revision,token}={}){
 try{
  const prior=sourceNotes.get(section),proof=readFreshReviewedGraphicSourceCoverage(section,{doc,page,revision});
  if(!prior?.pendingBulkClaims?.length||!proof?.current())return null;
  const acquired=[],remaining=[];
  for(const c of prior.pendingBulkClaims){
   const a=readAcceptedPageAssociation({edition:prior.edition,page,kind:'image',source:c.source}),p=readPositiveApprovedSense(c.source,{edition:prior.edition,page,kind:'image'}),target=a?.translation??p?.translation;
   if(!readVerifiedPublicImageOwner(token,c)||prior.overridden(c.source)||!p||p.translation!==target||a&&p.targetSHA!==a.targetSHA||!['exact-source-origin','unique-approved-technical-sense'].includes(p.scope)||typeof target!=='string'||!target.trim()||!printedNumericInvariant(c.source,target).exact){remaining.push(c);continue;}
   acquired.push(Object.freeze({source:c.source,target,literal:false}));
  }
  if(!acquired.length||!proof.current())return null;
  const rows=Object.freeze([...prior.rows,...acquired]),next=noteSection(page,prior.reviewedCount,rows);next.review=true;next.imageReview.graphicSourceUnknown=remaining.length;next.imageReview.uncertain=remaining.length;next.imageReview.untranslated=remaining.length;
  const stamp=JSON.stringify(next),live=()=>proof.current()&&JSON.stringify(next)===stamp&&acquired.every(r=>!prior.overridden(r.source));
  if(!live())return null;
  sourceNotes.set(next,{...prior,rows,pendingBulkClaims:Object.freeze(remaining),complete:remaining.length===0,live});
  return Object.freeze({section:next,acquired:Object.freeze(acquired),current:live,sourceOnly:true,paintAuthority:false,saveAuthority:false});
 }catch{return null;}
}
export function readFreshReviewedGraphicSourceCoverage(section,{doc,page,revision}={}){
 try{const r=sourceNotes.get(section);return r&&r.doc===doc&&r.page===page&&r.revisionPin&&Array.isArray(revision)&&r.revisionPin.length===revision.length&&r.revisionPin.every((v,i)=>Object.is(v,revision[i]))&&r.live()?Object.freeze({page,reviewedCount:r.reviewedCount,rows:r.rows,complete:r.complete!==false,...(r.readableComplete===true?{readableComplete:true,sourceUnreadable:r.sourceUnreadable}:{}),current:r.live,sourceOnly:true,paintAuthority:false,saveAuthority:false,automaticStore:false}):null;}catch{return null;}
}

// Printed current original UI identifiers are retained, never painted.
export function hasCurrentFreshReviewedGraphicLiteral(section,{doc,page,index,source,target}={}){
 try{const r=sourceNotes.get(section),row=r?.rows[index];return !!row&&r.complete===false&&r.doc===doc&&r.page===page&&row.literal===true&&row.unresolved!==true&&row.source===source&&source===target&&section.lines[index]===source&&section.result[index]===target&&section.unresolved[index]===false&&r.live();}catch{return false;}
}


// Source-resolution exception is tied to current private exact original
// roster and unchanged source-only note, never a caller-provided count.
export function readCurrentPreservedUnreadableGraphicSource(section,{doc,page}={}){
 try{const r=sourceNotes.get(section);return r?.doc===doc&&r.page===page&&r.readableComplete===true&&r.complete===false&&r.sourceUnreadable===section.imageReview?.sourceUnreadable&&r.live()?Object.freeze({owners:r.preservedUnreadable,current:r.live,sourceOnly:true,paintAuthority:false,saveAuthority:false,automaticStore:false}):null;}catch{return null;}
}

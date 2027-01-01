// Reviewed original owner readings, never an archived target frame. An exact
// current canonical original, complete independent source census and live
// current scope can eliminate redundant OCR. Fresh physical placement remains
// the ordinary renderer's responsibility; unknown or edited input is held.
import catalogue from './public-embedded-image-draft-catalog.json' with {type:'json'};
import coverSources from './current-reviewed-cover-graphic-source.json' with {type:'json'};
import {projectReviewedCoverGraphicSource} from './public-embedded-image-draft-reading.mjs';
import a1 from './current-photo-source-reading-a1.json' with {type:'json'};
import a2 from './current-photo-source-reading-a1-second.json' with {type:'json'};
import a3 from './current-photo-source-reading-a1-third.json' with {type:'json'};
import {verifiedCanonicalPublicSourceOrigin} from './verified-public-query.mjs';
import {adjacentWordmarkRows,adjacentWordmarkDimensions} from './reviewed-adjacent-wordmark.mjs';
import {currentPhotoSourceDisposition,hasCurrentPhotoSourceDispositionPage,correctReviewedCameraLiteralReading} from './retrospective-photo-reading.mjs';
import {printedNumericInvariant} from './printed-literal-policy.mjs';
import labelPins from './reviewed-adjacent-graphic-label-pins.json' with {type:'json'};
import {boundedSourceSHA256 as sourceHash} from './bounded-source-sha.mjs';
const sha=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const near=(a,b)=>Array.isArray(a)&&Array.isArray(b)&&a.length===4&&b.length===4&&a.every((v,i)=>Number.isFinite(v)&&Number.isFinite(b[i])&&Math.abs(v-b[i])<=.0001);
const sourceEntries=[...a1.entries,...a2.entries,...a3.entries],legacyEntries=catalogue.legacyWordmarkFullSourceReviews??[];
const sourceNoteKeys=new Set([...coverSources.entries,...legacyEntries,...sourceEntries.filter(e=>Array.isArray(e.sourceReviewEvidence?.sourceGraphicRows))].map(e=>e.edition+':'+e.page));
export const hasFreshReviewedGraphicSourcePage=(edition,page)=>sourceNoteKeys.has(edition+':'+page)||hasCurrentPhotoSourceDispositionPage(edition,page);
const sourceNotes=new WeakMap();
const legacyRole='exact-existing-wordmark-reading',newRole='original-visible-graphic-reading-adjacent-target';
const protectedRoles=new Set(['source-photo-preserve-original','original-camera-date-literal-preserve','verified-no-independent-readable-text','equipment-photo-printed-identifiers-and-distant-unreadable-marks-preserve','equipment-photo-printed-model-or-distant-unreadable-mark-preserve','equipment-photo-no-independent-readable-text']);
const noAuthority=e=>e?.sourceOnly===true&&e.semanticApproved===false&&e.automaticStore===false&&e.paintAuthority===false&&e.saveAuthority===false;
const noteSection=(page,count,rows)=>({label:`PDF 第 ${page} 頁 · 圖片辨識`,lines:rows.length?rows.map(r=>r.source):['本頁無可確認的圖中文字。'],result:rows.length?rows.map(r=>r.target):['已核對原照片可辨內容，保留原圖。'],unresolved:(rows.length?rows:[{}]).map(()=>false),review:false,caution:false,imageReview:{images:count,labels:rows.length,uncertain:0,untranslated:0,unplaced:rows.filter(r=>r.source!==r.target).length,graphicSourceUnknown:0}});
function exactOriginalSourceCatalog(e){
 try{
  if(e.sourceMatches!==undefined)return false;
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
export function readFreshReviewedGraphicSource({doc,page,bytes,current,overridden,revision=null}={}){
 try{
  if(!doc||typeof current!=='function'||typeof overridden!=='function'||current()!==true||!Number.isSafeInteger(page)||page<1||!sha(doc.fileDigest)||!Number.isSafeInteger(bytes)||bytes<1)return null;
  const revisionPin=Array.isArray(revision)?Object.freeze(revision.slice()):null;
  if(revision!==null&&!revisionPin)return null;
  const edition=doc.fileDigest,sections=doc.sections,native=sections?.[page-1],inventory=doc.graphicInventoryAt?.(page),origin=verifiedCanonicalPublicSourceOrigin(edition,bytes,sections?.length);
  if(!origin||native?.p!==page||native.view?.rotation!==0||!inventory||inventory.annotation!==false||inventory.annotationUnknown!==false||inventory.unboundRaster!==false)return null;
  const stable=()=>current()===true&&doc.fileDigest===edition&&doc.sections===sections&&sections[page-1]===native&&doc.graphicInventoryAt(page)===inventory;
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
  const photo=currentPhotoSourceDisposition(doc,page,bytes,inventory);
  if(photo?.currentPhotoSourceOnly&&photo.current()){
   const rows=(photo.printedLiteralRows??[]).map(source=>({source,target:source}));
   if(rows.some(r=>overridden(r.source)))return null;
   let section=noteSection(page,photo.reviewedCount,rows);
   section=correctReviewedCameraLiteralReading(section,photo)??section;
   const stamp=JSON.stringify(section);let valid=true;const live=()=>{try{return valid=valid&&stable()&&photo.current()&&JSON.stringify(section)===stamp&&rows.every(r=>!overridden(r.source));}catch{return valid=false;}};
   if(!live())return null;sourceNotes.set(section,{doc,page,edition,revisionPin,groups:Object.freeze([]),rows:Object.freeze(rows.map(r=>Object.freeze({...r,literal:true}))),reviewedCount:photo.reviewedCount,live});
   return Object.freeze({section,current:live,sourceOnly:true,paintAuthority:false,saveAuthority:false,automaticStore:false});
  }
  // Independently inspected original visible rows. The source evidence
  // records their text and original owner, without output coordinates or
  // target PNGs. The older raw OCR section is deliberately not read.
  const candidates=[...legacyEntries.filter(e=>e.edition===edition&&e.page===page&&e.schema==='exact-original-wordmark-and-photo-source-review-v1'),...sourceEntries.filter(e=>e.edition===edition&&e.page===page&&Array.isArray(e.sourceReviewEvidence?.sourceGraphicRows))];
  if(candidates.length!==1)return null;
  const e=candidates[0],legacy=e.schema==='exact-original-wordmark-and-photo-source-review-v1',owners=legacy?e.owners:e.objects,role=o=>legacy?o.role:o.disposition;
  if(!noAuthority(e)||!legacy&&e.sourceMatches!==true&&!exactOriginalSourceCatalog(e)||e.sourceBytes!==bytes||e.pageCount!==sections.length||!e.inventory||Object.entries(e.inventory).some(([k,v])=>inventory[k]!==v)||!Array.isArray(owners)||!owners.length||inventory.rasterCount!==owners.length||!sha(e.vectorReview?.sourcePathSHA)||!Number.isSafeInteger(e.vectorReview.count)||e.vectorReview.count<1)return null;
  const raster=doc.rasterAt?.(page),named=doc.namedRasterOwnersAt?.(page);
  if(!Array.isArray(raster)||!Array.isArray(named)||raster.length!==owners.length||named.length!==owners.length)return null;
  const used=new Set(),boxes=new Set();
  const actual=owners.map(o=>{
   if(!sha(o.rgbaSHA)||!sha(o.originalRGBSHA)||!(o.opaque===true&&o.nonOpaquePixels===0||exactIndexedGraphicSourceOwner(o))||![o.operatorIndex,o.width,o.height].every(Number.isSafeInteger)||o.width<=0||o.height<=0||![legacyRole,newRole].includes(role(o))&&!protectedRoles.has(role(o)))return null;
   const index=named.findIndex((n,i)=>!used.has(i)&&n.operatorIndex===o.operatorIndex&&n.width===o.width&&n.height===o.height&&near(n.anchor,o.box)),b=raster.findIndex((q,i)=>!boxes.has(i)&&near(q,o.box));
   if(index<0||b<0)return null;used.add(index);boxes.add(b);return {o,n:named[index]};
  });
  if(actual.some(a=>!a))return null;
  const visible=actual.filter(a=>[legacyRole,newRole].includes(role(a.o)));
  const rows=legacy?visible.length===1?adjacentWordmarkRows.map(r=>({source:r.source,target:r.translation,owner:visible[0].o})):null:e.sourceReviewEvidence.sourceGraphicRows.map(r=>{
   const matching=visible.filter(a=>String(a.o.xref)===String(r.ownerXref)&&a.o.rgbaSHA===r.ownerRGBA);
   return matching.length===1?{source:r.source,target:r.target,owner:matching[0].o}:null;
  });
  if(!rows?.length||rows.some(r=>!r||typeof r.source!=='string'||typeof r.target!=='string'||!r.source.trim()||!/\p{Script=Han}/u.test(r.target)||r.source===r.target||r.source.includes('…')&&!exactPartialSourceReading(e,r,native)||r.source.includes('\ufffd')||!printedNumericInvariant(r.source,r.target).exact||overridden(r.source))||new Set(rows.map(r=>JSON.stringify([r.owner.operatorIndex,r.source]))).size!==rows.length||visible.some(a=>!rows.some(r=>r.owner===a.o)))return null;
  const section=noteSection(page,owners.length,rows),ownerStamp=JSON.stringify([raster,named,inventory]),stamp=JSON.stringify(section);let valid=true;
  const live=()=>{try{return valid=valid&&stable()&&doc.rasterAt(page)===raster&&doc.namedRasterOwnersAt(page)===named&&JSON.stringify([raster,named,inventory])===ownerStamp&&JSON.stringify(section)===stamp&&rows.every(r=>!overridden(r.source)&&(!r.source.includes('…')||exactPartialSourceReading(e,r,native)));}catch{return valid=false;}};
  if(!live())return null;
  // These source-owner notes can be rendered afresh only by an independent
  // current original-artwork verifier. The wordmark stays in its existing
  // independently verified wordmark renderer.
  const groups=visible.map(({o})=>Object.freeze({operatorIndex:o.operatorIndex,width:o.width,height:o.height,anchor:Object.freeze(o.box.slice()),ref:o.ref,assetSHA:o.rgbaSHA,rawAssetSHA:o.rawAssetSHA??o.rawSHA,...(exactIndexedGraphicSourceOwner(o)?{indexedProof:Object.freeze({...o.sourceResourceProof})}:{}),rows:Object.freeze(rows.filter(r=>r.owner===o&&(!adjacentWordmarkDimensions(o.width,o.height)||!adjacentWordmarkRows.some(w=>w.source===r.source&&w.translation===r.target))).map(r=>Object.freeze({source:r.source,translation:r.target,ink:'#141414'})))})).filter(g=>g.rows.length);
  sourceNotes.set(section,{doc,page,edition,revisionPin,groups:Object.freeze(groups),rows:Object.freeze(rows.map(r=>Object.freeze({source:r.source,target:r.target,literal:false}))),reviewedCount:owners.length,live});
  return Object.freeze({section,current:live,sourceOnly:true,paintAuthority:false,saveAuthority:false,automaticStore:false});
 }catch{return null;}
}
export function readFreshReviewedGraphicNotes(section,{doc,page}={}){
 try{const r=sourceNotes.get(section);return r&&r.doc===doc&&r.page===page&&r.live()?Object.freeze({edition:r.edition,groups:r.groups,current:r.live,sourceOnly:true,paintAuthority:false,saveAuthority:false}):null;}catch{return null;}
}

export function readFreshReviewedGraphicSourceCoverage(section,{doc,page,revision}={}){
 try{const r=sourceNotes.get(section);return r&&r.doc===doc&&r.page===page&&r.revisionPin&&Array.isArray(revision)&&r.revisionPin.length===revision.length&&r.revisionPin.every((v,i)=>Object.is(v,revision[i]))&&r.live()?Object.freeze({page,reviewedCount:r.reviewedCount,rows:r.rows,current:r.live,sourceOnly:true,paintAuthority:false,saveAuthority:false,automaticStore:false}):null;}catch{return null;}
}

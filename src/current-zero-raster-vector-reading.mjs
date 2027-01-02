import {captureCurrentAuthoredOutlineSource} from './exact-authored-tail-variant.mjs';
import reviewed from './current-zero-raster-vector-reading.json' with {type:'json'};
import {boundedSourceSHA256} from './bounded-source-sha.mjs';
import {readZeroRasterVectorFingerprint} from './source-graphic-inventory.mjs';
import {verifiedCanonicalPublicSourceOrigin} from './verified-public-query.mjs';
import {matchesCanonicalPublicRawOrigin} from './reviewed-figure-scope.mjs';
import {noConfirmedImageText} from './image-review.mjs';
const emptyResults=new Set([noConfirmedImageText,'已沿用既有辨識，未確認的圖形來源保留原圖。','本頁無可辨識的點陣圖片。','本頁只有原生文字及表格／裝飾線條，沒有獨立圖中文字。']);
export const hasReviewedZeroRasterVectorSourcePage=(edition,page)=>reviewed.entries.some(e=>e.edition===edition&&e.page===page);
const proofs=new WeakSet(),sha=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x);
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
// This sole typed original diagram is a different source role from plain
// decoration: its readable labels are independently owned by the current
// native body. Its exact reviewed source path and original native roster
// must both match; source-only classification never waives body placement.
export function matchesReviewedReticleDiagramSource(e,stamp){
 try{const d=e?.diagramReview;return e?.disposition==='native-reticle-diagram-archive-only'&&e.sourceMatches===true&&e.vectorRoles?.originalReticleFrameAndAlignmentMarkers===true&&e.vectorRoles.allReadableDiagramLabelsNative===true&&e.vectorRoles.schoolIdentifierRetained===true&&d?.sourceOnly===true&&d.paintAuthority===false&&d.saveAuthority===false&&d.automaticStore===false&&sha(d.sourceCropSHA)&&d.sourceCropSHA===d.afterCropSHA&&Number.isSafeInteger(d.nativeDiagramIdentifierCount)&&d.nativeDiagramIdentifierCount>0&&Number.isSafeInteger(d.translatableNativeLabelCount)&&d.translatableNativeLabelCount>0&&Array.isArray(d.rect)&&d.rect.length===4&&d.rect.every(Number.isSafeInteger)&&sha(e.pathSHA)&&e.pathSHA===stamp?.pathSHA&&e.pathCount===stamp.pathCount&&sha(stamp.rawSourceSHA);}catch{return false;}
}
// Independent source-only review of actual known decoration. This is not a
// body, OCR, preview, native PDF Save, semantic or durable acceptance proof.
export function readReviewedZeroRasterVectorDisposition(doc,page,{bytes,inventory=doc?.graphicInventoryAt?.(page)}={}){
 try{
  if(reviewed.schema!=='exact-current-zero-raster-vector-reading-v1'||!Number.isSafeInteger(page))return null;
  const e=reviewed.entries.find(q=>q.edition===doc?.fileDigest&&q.sourceBytes===bytes&&q.page===page);
  const reticle=e?.disposition==='native-reticle-diagram-archive-only';
  if(!e||e.sourceOnly!==true||e.semanticApproved!==false||e.paintAuthority!==false||e.saveAuthority!==false||e.automaticStore!==false||e.rotation!==0||!reticle&&e.disposition!=='native-underline-rule-frame-clip-only'||!sha(e.pathSHA)||!reticle&&!sha(e.rawSourceSHA)||!sha(e.nativeSourceRowsSHA)||!Number.isSafeInteger(e.pathCount)||e.pathCount<1||!Number.isSafeInteger(e.nativeRowsCount)||e.nativeRowsCount<1)return null;
  if(!matchesCanonicalPublicRawOrigin({id:e.id,rawSHA:e.edition,rawBytes:e.sourceBytes},verifiedCanonicalPublicSourceOrigin(e.edition,bytes,e.pageCount),e.pageCount))return null;
  const sections=doc.sections,section=sections?.[page-1],units=section?.units;
  if(sections?.length!==e.pageCount||section?.p!==page||section.view?.rotation!==0||!same(section.view.viewBox,e.view)||!Array.isArray(units)||units.length!==e.nativeRowsCount)return null;
  const stamp=readZeroRasterVectorFingerprint(inventory);
  if(!stamp||inventory?.rasterCount!==0||inventory.annotationUnknown!==false||inventory.unboundRaster!==false||(stamp.pathSHA?stamp.pathSHA!==e.pathSHA:!sha(e.pathChunkSHA)||stamp.pathChunkSHA!==e.pathChunkSHA)||stamp.pathCount!==e.pathCount||(reticle?!matchesReviewedReticleDiagramSource(e,stamp):stamp.rawSourceSHA!==e.rawSourceSHA))return null;
  if(e.annotationLinks){if(!sha(e.annotationLinks.linkSHA)||!Number.isSafeInteger(e.annotationLinks.linkCount)||e.annotationLinks.linkCount<1||inventory.annotation!==true||inventory.annotationCount!==e.annotationLinks.linkCount||stamp.links?.linkCount!==e.annotationLinks.linkCount||stamp.links.linkSHA!==e.annotationLinks.linkSHA||!stamp.links.current())return null;}
  else if(inventory.annotation!==false||inventory.annotationCount!==0||stamp.links)return null;
  const outline=e.recoveredOutlineSourceSHA?captureCurrentAuthoredOutlineSource({edition:e.edition,page,section}):null;
  if(e.recoveredOutlineSourceSHA&&(!sha(e.recoveredOutlineSourceSHA)||!outline?.current()||outline.oldSourceSHA!==e.nativeSourceRowsSHA||outline.currentSourceSHA!==e.recoveredOutlineSourceSHA))return null;
  const refs=units.slice(),sourceRows=()=>units.every((u,i)=>u===refs[i]&&typeof u.orig==='string'&&u.orig===u.text)&&boundedSourceSHA256(JSON.stringify(units.map(u=>u.orig)))===(outline?.currentSourceSHA??e.nativeSourceRowsSHA)&&(!outline||outline.current());
  let valid=true;const current=()=>{try{return valid=valid&&doc.fileDigest===e.edition&&doc.sections===sections&&sections.length===e.pageCount&&sections[page-1]===section&&section.p===page&&section.units===units&&section.view.rotation===0&&same(section.view.viewBox,e.view)&&doc.graphicInventoryAt?.(page)===inventory&&readZeroRasterVectorFingerprint(inventory)===stamp&&sourceRows();}catch{return valid=false;}};
  if(!current())return null;
  const proof=Object.freeze({page,sourceOnly:true,semanticApproved:false,paintAuthority:false,saveAuthority:false,automaticStore:false,currentVectorSourceOnly:true,...(reticle?{currentReticleDiagramSourceOnly:true}:{}),reviewedCount:0,ambiguousOriginal:0,current});proofs.add(proof);return proof;
 }catch{return null;}
}
export function clearReviewedZeroRasterVectorImageReview(section,proof){
 try{
  const r=section?.imageReview,lines=section?.lines,results=section?.result,oldUnknown=Array.isArray(lines)&&lines.length===2&&lines[0]===noConfirmedImageText&&lines[1]==='圖像或向量來源範圍尚未完整核對。'&&results?.[1]==='仍待核對來源範圍；不能視為全部翻譯完成。'&&r?.uncertain===1;
  if(!proofs.has(proof)||!proof.current()||Number(section?.label?.match(/^PDF 第 (\d+) 頁/u)?.[1])!==proof.page||!emptyResults.has(results?.[0])||!r||r.images!==0||r.labels!==0||r.untranslated!==0||(r.unplaced??0)!==0||(r.deferred??0)!==0||(r.nativeDuplicate??0)!==0||!Array.isArray(lines)||!Array.isArray(results)||lines.length!==results.length||(!oldUnknown&&(lines.length!==1||(r.uncertain??0)!==0))||lines[0]!==noConfirmedImageText||!Array.isArray(section.unresolved)||section.unresolved.length!==lines.length||section.unresolved.some(Boolean)||section.labelBoxes?.length||section.publicImageOcrObservations?.length||section.publicImageSourceReadings?.length||section.imageAnchor)return null;
  return {...section,lines:[noConfirmedImageText],result:['本頁只有原生文字及表格／裝飾線條，沒有獨立圖中文字。'],unresolved:[false],imageReview:{...r,uncertain:0,graphicSourceUnknown:0}};
 }catch{return null;}
}

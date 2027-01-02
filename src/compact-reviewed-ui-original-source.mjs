// Exact derived original source cell custody; no prior target frames, body
// drafts, OCR streams, or historical target coordinates are installed.
import catalogue from './compact-reviewed-ui-original-source.json' with {type:'json'};
import {boundedSourceSHA256 as sha} from './bounded-source-sha.mjs';
import {readAcceptedPageAssociation,readPositiveApprovedSense} from './reviewed-accepted-page-associations.mjs';
const H=x=>sha(JSON.stringify(x)),hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x);
export function readCompactReviewedUIOriginalSource(source){
 try{
  if(catalogue.schema!=='compact-reviewed-ui-original-source-v1'||catalogue.sourceOnly!==true||catalogue.automaticStore!==false||catalogue.paintAuthority!==false||catalogue.saveAuthority!==false||source?.sourceMatches!==true||source.sourceOnly!==true||source.semanticApproved!==false||source.automaticStore!==false||source.paintAuthority!==false||source.saveAuthority!==false)return null;
  const matches=catalogue.entries.filter(e=>e.edition===source.edition&&e.page===source.page);if(matches.length!==1)return null;
  const pin=matches[0],observed=source.sourceReviewEvidence?.sourceGraphicRows;
  if(H(source)!==pin.sourceMetadataSHA||source.sourceReviewEvidence.currentUILocalizationSHA!==pin.currentUILocalizationSHA||!hex(pin.reviewEvidenceSHA)||!Array.isArray(observed)||!observed.length||pin.cells.length!==observed.length)return null;
  const seen=new Set(),graphics=pin.cells.map((cell,i)=>{
   const r=observed[i],owners=source.objects.filter(o=>o.xref===cell.ownerXref&&o.rgbaSHA===cell.ownerRGBA&&o.disposition==='exact-source-ui-control-graphic-localized-not-physical-photo'),owner=owners[0],box=cell.sourceAssetBox;
   if(cell.ordinal!==i||r.ownerXref!==cell.ownerXref||r.ownerRGBA!==cell.ownerRGBA||owners.length!==1||!hex(cell.sourceAssetCropSHA)||!Array.isArray(box)||box.length!==4||!box.every(Number.isSafeInteger)||box[0]<0||box[1]<0||box[2]>owner.width||box[3]>owner.height||box[0]>=box[2]||box[1]>=box[3])return null;
   const k=JSON.stringify([cell.ownerXref,box]);if(seen.has(k))return null;seen.add(k);
   const a=readAcceptedPageAssociation({edition:source.edition,page:source.page,kind:'image',source:r.source}),v=readPositiveApprovedSense(r.source,{edition:source.edition,page:source.page,kind:'image'});
   if(a?.sourceSHA!==cell.sourceSHA||a.targetSHA!==cell.targetSHA||a.evidenceSHA!==cell.evidenceSHA||a.translation!==r.target||v?.scope!=='exact-source-origin'||v.targetSHA!==cell.targetSHA)return null;
   return Object.freeze({...r,sourceAssetBox:Object.freeze(box.slice()),sourceAssetCropSHA:cell.sourceAssetCropSHA});
  });
  if(graphics.some(r=>!r))return null;
  return Object.freeze({geometry:Object.freeze({viewBox:Object.freeze(source.view.slice()),rotation:source.rotation}),image:Object.freeze({lines:Object.freeze(graphics.map(r=>r.source)),imageReview:Object.freeze({images:source.objects.length})}),localGraphicReview:Object.freeze({schema:'actual-current-source-ui-localization-v1'}),graphics:Object.freeze(graphics),sourceOnly:true,paintAuthority:false,saveAuthority:false});
 }catch{return null;}
}

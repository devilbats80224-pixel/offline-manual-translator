import pin from './compact-pecvd-original-adjacent-source.json' with {type:'json'};
import {boundedSourceSHA256 as sha} from './bounded-source-sha.mjs';
import {readAcceptedPageAssociation,readPositiveApprovedSense} from './reviewed-accepted-page-associations.mjs';
const H=x=>sha(JSON.stringify(x)),hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x);
const rect=b=>Array.isArray(b)&&b.length===4&&b.every(Number.isSafeInteger)&&b[0]>=0&&b[1]>=0&&b[0]<b[2]&&b[1]<b[3];
const centerWithin=(a,b)=>b[0]<(a[0]+a[2])/2&&(a[0]+a[2])/2<b[2]&&b[1]<(a[1]+a[3])/2&&(a[1]+a[3])/2<b[3];
export function readCompactPECVDOriginalAdjacentSource(e,claims){
 try{
  if(pin.schema!=='exact-compact-original-adjacent-source-v1'||pin.sourceOnly!==true||pin.paintAuthority!==false||pin.saveAuthority!==false||pin.automaticStore!==false||e?.edition!==pin.edition||e.page!==pin.page||H(e)!==pin.sourceMetadataSHA||H(claims)!==pin.bulkClaimsSHA||!hex(pin.reviewEvidenceSHA))return null;
  const observed=e.sourceReviewEvidence.sourceGraphicRows;if(pin.rows.length!==observed.length)return null;
  const rows=pin.rows.map((p,i)=>{
   const r=observed[i],own=e.objects.filter(o=>o.xref===p.ownerXref&&o.rgbaSHA===p.ownerRGBA),o=own[0],b=p.sourceAssetBox,a=readAcceptedPageAssociation({edition:e.edition,page:e.page,kind:'image',source:r.source}),v=readPositiveApprovedSense(r.source,{edition:e.edition,page:e.page,kind:'image'});
   if(p.ordinal!==i||own.length!==1||r.ownerXref!==p.ownerXref||r.ownerRGBA!==p.ownerRGBA||!rect(b)||b[2]>o.width||b[3]>o.height||!hex(p.sourceAssetCropSHA)||a?.sourceSHA!==p.sourceSHA||a.targetSHA!==p.targetSHA||a.evidenceSHA!==p.evidenceSHA||a.translation!==r.target||v?.scope!=='exact-source-origin'||v.targetSHA!==p.targetSHA)return null;
   return Object.freeze({...r,sourceAssetBox:Object.freeze(b.slice()),sourceAssetCropSHA:p.sourceAssetCropSHA,owner:o});
  });if(rows.some(r=>!r))return null;
  // Every previous monitor claim is a uniquely observed source member of
  // an independently approved current complete note from the same photo.
  // A joined original label covers only its explicitly printed members.
  const used=new Set(),covered=claims.every(c=>{
   const matching=rows.filter(r=>r.owner.operatorIndex===c.operatorIndex&&r.owner.rgbaSHA===c.rgbaSHA&&r.source.split(' / ').includes(c.source)&&rect(c.regionPixels)&&centerWithin(c.regionPixels,r.sourceAssetBox));if(matching.length!==1)return false;
   const k=JSON.stringify([c.operatorIndex,c.source]);if(used.has(k))return false;used.add(k);return true;
  });if(!covered)return null;
  return Object.freeze({rows:Object.freeze(rows),claims:Object.freeze(claims.slice()),sourceOnly:true,paintAuthority:false,saveAuthority:false});
 }catch{return null;}
}

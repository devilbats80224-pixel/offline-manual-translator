// Independently source-qualified redundant raised Celsius mark. Source-only
// original typography; the old letter fragment is not a separate instruction.
import {readNativeRaisedCelsiusRawRole} from './native-raised-degree-groups.mjs';
import {boundedSourceSHA256 as sha} from './bounded-source-sha.mjs';
const H=x=>sha(JSON.stringify(x)),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),hex=x=>typeof x==='string'&&/^[0-9a-f]{64}$/u.test(x),near=(a,b)=>Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a-b)<1e-6;
const overlap=(a,b)=>a[0]<b[2]&&b[0]<a[2]&&a[1]<b[3]&&b[1]<a[3];
export function readRetainedRedundantCelsiusSource({q,source,pack}){
 try{
  const proof=q.redundantRaisedCelsiusClosure,raw=pack.body[q.page-1],units=pack.nativeSkeleton[q.page-1].units,p=q.localCorrection.proof,e=source.sourceReviewEvidence,ids=proof.memberOrdinals;
  if(proof.edition!==q.edition||proof.page!==q.page||proof.role!=='redundant-raised-celsius-mark'||proof.sourceOnly!==true||proof.semanticApproved!==false||proof.automaticStore!==false||proof.paintAuthority!==false||proof.saveAuthority!==false||e.redundantRaisedCelsiusClosureSHA!==H(proof)||!hex(proof.rawSHA)||!same(proof.view,q.geometry.viewBox)||proof.nativeSourceSHA!==H(units.map(u=>u.orig))||!same(units.map(u=>u.orig),raw.lines)||!Array.isArray(ids)||ids.length!==2||ids[1]!==ids[0]+1||proof.raisedOrdinal!==ids[1]||!same(proof.sourceRows,ids.map(i=>units[i].orig))||proof.sourceRows[1]!=='o'||!Array.isArray(proof.rawRuns)||proof.rawRuns.length!==2||!Array.isArray(proof.rawOrdinals)||proof.rawOrdinals.length!==2||proof.rawOrdinals[1]!==proof.rawOrdinals[0]+1)return null;
  const role=readNativeRaisedCelsiusRawRole(...proof.rawRuns,proof.nextRawRun);if(role?.role!==proof.role||role.temperature!==proof.temperature)return null;
  for(const [i,n]of ids.entries()){const u=units[n],r=proof.rawRuns[i],o=proof.sourceOwners[i],b=u.boxes[0],runs=b.styleRuns;
   if(u.orig!==r.str||u.text!==u.orig||u.boxes.length!==1||b.noOverlay!==false||!Array.isArray(runs)||runs.length!==1||runs[0].text!==r.str||!near(b.x,r.transform[4])||!near(b.y,r.transform[5])||!near(b.w,r.width)||!near(b.h,r.height)||o.ordinal!==n||o.sourceSHA!==sha(u.orig)||!same(o.indices,[proof.rawOrdinals[i]])||o.role!=='native-extraction-source-items-only'||!hex(o.geometrySHA)||!o.lineItemSHAs.every(hex))return null;
  }
  if(units[ids[0]].boxes[0].styleRuns[0].fontName!==units[ids[1]].boxes[0].styleRuns[0].fontName)return null;
  const sourceText=proof.sourceRows[0].replace(/ degrees C$/u,' °C'),g=q.retainedPhotoOcrDispositions;
  if(!g||e.retainedPhotoOcrDispositionsSHA!==H(g)||g.oldImageSHA!==H(pack.images[q.page-1])||!same(g.dispositions.map(x=>x.source),pack.images[q.page-1].lines)||g.dispositions.length!==3||g.dispositions[0].source!=='→'||g.dispositions[0].reason!=='original-graphic-arrow-not-text'||g.dispositions[1].source!=='IPA'||g.dispositions[1].reason!=='original-printed-IPA-kept-verbatim'||g.dispositions[2].source!=='Tyvek logo'||g.dispositions[2].reason!=='unreadable-mark-not-qualified-as-word'||g.dispositions.some(x=>x.automaticStore!==false)||q.image.imageReview.labels!==0||q.image.imageReview.graphicSourceUnknown!==0||q.graphics.length!==0)return null;
  const [l,b,r,t]=q.geometry.viewBox,sx=q.width/(r-l),sy=q.height/(t-b);
  if(g.preservedOwners.length!==source.objects.length)return null;
  for(const [i,x]of g.preservedOwners.entries()){const o=source.objects[i],box=[Math.floor((o.box[0]-l)*sx),Math.floor((t-o.box[3])*sy),Math.ceil((o.box[2]-l)*sx),Math.ceil((t-o.box[1])*sy)];if(x.xref!==o.xref||x.assetSHA!==o.rgbaSHA||x.rawAssetSHA!==o.rawAssetSHA||!hex(x.sourcePhotoRGBASHA)||x.sourcePhotoRGBASHA!==x.afterPhotoRGBASHA||!same(x.framePhotoBox,box)||p.changes.some(c=>overlap(c.region,box)))return null;}
  if(!g.dispositions.slice(1).every((x,i)=>{const o=source.objects[i];return x.ownerXref===o.xref&&x.assetSHA===o.rgbaSHA&&x.rawAssetSHA===o.rawAssetSHA&&hex(x.sourceAssetCropSHA)&&Array.isArray(x.sourceAssetBox)&&x.sourceAssetBox.length===4&&x.sourceAssetBox.every(Number.isFinite)&&x.sourceAssetBox[0]>=0&&x.sourceAssetBox[1]>=0&&x.sourceAssetBox[2]<=o.width&&x.sourceAssetBox[3]<=o.height&&x.sourceAssetBox[0]<x.sourceAssetBox[2]&&x.sourceAssetBox[1]<x.sourceAssetBox[3];}))return null;
  return {ids,sourceText,raw};
 }catch{return null;}
}

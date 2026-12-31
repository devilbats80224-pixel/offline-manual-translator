// Exact source-owned institution wordmark relation, independent of layout.
// Original artwork stays intact; only a separately verified blank adjacent
// region may carry the translated searchable reading.
import {boundedSourceSHA256 as sha} from './bounded-source-sha.mjs';
const relations=new Map([['bcc1c63b7c4497dc292b912afcfc8ce9a11ff3f413e671d82d96510459865bfa',Object.freeze({lines:Object.freeze(['UIC Nanotechnology','UNIVERSITY OF ILLINOIS','AT CHICAGO','Core Facility','COLLEGE OF ENGINEERING']),target:'伊利諾大學芝加哥分校（UIC） 工程學院奈米科技核心設施'})]]);
const h=x=>sha(JSON.stringify(x)),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x);
const inside=(b,r)=>Array.isArray(b)&&b.length===4&&b.every(Number.isSafeInteger)&&b[0]>=r[0]&&b[1]>=r[1]&&b[2]<=r[2]&&b[3]<=r[3]&&b[0]<b[2]&&b[1]<b[3];
const overlap=(a,b)=>a[0]<b[2]&&b[0]<a[2]&&a[1]<b[3]&&b[1]<a[3];
export function readInstitutionWordmarkRelation(ownerRGBA,lines){const r=relations.get(ownerRGBA);return r&&same(lines,r.lines)?r:null;}
export function validateRecoveredInstitutionWordmark({q,source,cat}={}){
 try{const p=q?.localInstitutionWordmark,r=q?.graphics?.[0],w=q?.width,v=q?.height,scope=[0,0,w,v],owner=source?.objects?.[0],rel=owner&&readInstitutionWordmarkRelation(owner.rgbaSHA,cat?.section?.lines);
  if(!rel||!p||q.photoOnly!==false||q.graphics.length!==1||p.schema!=='exact-source-owned-adjacent-institution-wordmark-v1'||p.sourceOnly!==true||p.automaticStore!==false||p.paintAuthority!==false||p.saveAuthority!==false||source.objects.length!==1||source.inventory.rasterCount!==1||source.inventory.annotationUnknown!==false||source.inventory.unboundRaster!==false||source.sourceReviewEvidence?.institutionWordmarkProofSHA!==h(p)||cat.edition!==q.edition||cat.page!==q.page||cat.sourceOwners.length!==1||h(cat)!==p.catalogPageSHA||p.ownerXref!==owner.xref||p.ownerRGBA!==owner.rgbaSHA||cat.sourceOwners[0].key!==`rgba:${owner.width}x${owner.height}:${owner.rgbaSHA}`||cat.sourceOwners[0].operatorIndex!==owner.operatorIndex||!same(cat.sourceOwners[0].box,owner.box))return false;
  const [l,b,rr,t]=q.geometry.viewBox,sx=w/(rr-l),sy=v/(t-b),expectedOwner=[Math.floor((owner.box[0]-l)*sx),Math.floor((t-owner.box[3])*sy),Math.ceil((owner.box[2]-l)*sx),Math.ceil((t-owner.box[1])*sy)];
  if(!same(expectedOwner,p.ownerRect)||!inside(p.ownerRect,scope)||!inside(p.region,scope)||overlap(p.ownerRect,p.region)||p.beforeSHA!==q.beforeSHA||p.afterSHA!==q.afterSHA||![p.priorAfterSHA,p.ownerBeforeSHA,p.ownerPriorSHA,p.ownerAfterSHA,p.originalBlankSHA,p.priorBlankSHA,p.afterCropSHA].every(hex)||p.ownerBeforeSHA!==p.ownerPriorSHA||p.ownerPriorSHA!==p.ownerAfterSHA||p.originalBlankSHA!==p.priorBlankSHA||p.priorBlankSHA===p.afterCropSHA||p.exteriorChanged!==0||!Number.isSafeInteger(p.changedPixels)||p.changedPixels<=0||p.changedPixels>(p.region[2]-p.region[0])*(p.region[3]-p.region[1]))return false;
  if(r.source!==rel.lines.join(' ')||r.target!==rel.target||r.ownerXref!==owner.xref||r.ownerRGBA!==owner.rgbaSHA||!same(r.boxes,p.boxes)||!Array.isArray(r.boxes)||r.boxes.length===0||r.boxes.some(x=>!inside(x,p.region)||q.rows.some(b=>b.boxes.some(y=>overlap(x,y))))||q.image.imageReview.images!==1||q.image.imageReview.labels!==1||q.image.imageReview.graphicSourceUnknown!==0||!same(q.image.lines,[r.source])||!same(q.image.result,[r.target])||q.image.unresolved?.some(Boolean))return false;
  return true;
 }catch{return false;}
}

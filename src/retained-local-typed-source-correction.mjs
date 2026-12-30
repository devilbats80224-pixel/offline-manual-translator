// Retain only a genuine accepted prior visual callback whose observed typed
// translation has been corrected in actual owned local regions. No fresh
// product acceptance, learning, native paint or Save authority.
import catalog from './public-embedded-image-draft-catalog.json' with {type:'json'};
import {publicImageReadingCatalog} from './public-technical-image-reading-catalog.mjs';
import {adjacentWordmarkRows} from './reviewed-adjacent-wordmark.mjs';
import {projectRequiredTerminology} from './required-chamber-terminology.mjs';
import {readApprovedDomainRelation} from './approved-domain-relations.mjs';
import {boundedSourceSHA256 as sha} from './bounded-source-sha.mjs';
const h=x=>sha(JSON.stringify(x)),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x);
export function validateRetainedLocalTypedSourceCorrection({q,p,raw,native,oldImage}){
 try{
  const c=q.localTypedCorrection,l=c?.localProof,legacy=c?.sourceReviewKind==='legacy-wordmark-full-source';
  if(c?.kind!=='exact-reviewed-actual-typed-body-local-correction-v1'||c.priorAccepted!==true||c.priorComplete!==true||c.productMountedAfterCorrection!==false||c.sourceOnly!==true||c.automaticStore!==false||c.paintAuthority!==false||c.saveAuthority!==false||![c.actualCaptureSHA,c.receiptSHA,c.localProofSHA].every(hex)||![c.actualCaptureSHA,c.receiptSHA,c.localProofSHA].every(x=>q.receiptChainSHA.includes(x))||l?.schema!=='retained-current-typed-source-local-correction-v1'||l.priorAccepted!==true||l.priorComplete!==true||l.productMountedAfterCorrection!==false||l.localCandidateOnly!==true||l.sourceOnly!==true||l.automaticStore!==false||l.paintAuthority!==false||l.saveAuthority!==false||l.edition!==p.edition||l.page!==q.page||l.priorAuditSHA!==c.actualCaptureSHA||l.beforeSHA!==q.beforeSHA||l.afterSHA!==q.afterSHA||!hex(l.oldAfterSHA)||l.oldAfterSHA===q.afterSHA||l.exteriorChanged!==0||!Number.isSafeInteger(l.changedPixels)||l.changedPixels<=0||!Array.isArray(l.rows)||!l.rows.length||!Array.isArray(c.actualPriorTargets)||c.actualPriorTargets.length!==raw.lines.length||c.actualBodySourceSHA!==h(raw.lines)||c.actualPriorBodyTargetSHA!==h(c.actualPriorTargets))return false;
  const seen=new Set();
  for(const r of l.rows){const g=q.groups.find(g=>same(g.ordinals,r.ordinals)),s=r.ordinals.map(i=>raw.lines[i]).join(' '),old=c.actualPriorTargets[r.ordinal];
   if(!g||seen.has(r.ordinal)||r.ordinal!==r.ordinals[0]||r.source!==s||r.sourceSHA!==sha(s)||r.oldTarget!==old||r.oldTargetSHA!==sha(old)||r.target!==g.target||r.targetSHA!==sha(g.target)||g.positionEvidenceSHA!==c.localProofSHA||g.positionProof!=='actual-prior-visible-local-target-ink'||!same(r.newBoxes,g.boxes)||r.newInkPixels<20||r.oldInkPixels<20||!(projectRequiredTerminology(s,old)===r.target||readApprovedDomainRelation(s,raw.lines)===r.target)||old===r.target)return false;seen.add(r.ordinal);
  }
  if(q.groups.some(g=>!seen.has(g.ordinals[0])&&(g.target!==c.actualPriorTargets[g.ordinals[0]]||g.positionEvidenceSHA!==c.actualCaptureSHA))||!same(native.view.viewBox,[0,0,612,792])||native.view.rotation!==0||native.view.userUnit!==1)return false;
  const source=(legacy?catalog.legacyWordmarkFullSourceReviews:catalog.pages).find(x=>x.edition===p.edition&&x.page===q.page);
  if(!source||c.sourceReviewSHA!==h(source)||source.sourceOnly!==true||!Array.isArray(c.sourceObjects)||c.sourceObjects.length!==q.photos.length)return false;
  if(legacy){if(source.schema!=='exact-original-wordmark-and-photo-source-review-v1'||source.sourceBytes!==p.rawBytes||source.pageCount!==p.documentPageCount||source.automaticStore!==false||source.paintAuthority!==false||source.saveAuthority!==false||!same(source.oldSection,oldImage)||!same(source.nativeSource,raw.lines)||source.oldRowDisposition.length!==oldImage.lines.length||source.oldRowDisposition.some(x=>!['wordmark','ocr-noise','native-duplicate','wordmark-noise','status-only'].includes(x))||!same(c.sourceObjects,source.owners.map(o=>({operatorIndex:o.operatorIndex,rgbaSHA:o.rgbaSHA,box:o.box,role:o.role}))))return false;}
  else{if(c.sourceReviewKind!=='embedded-wordmark-and-exact-package-label'||source.sourceOwners.length!==c.sourceObjects.length||source.sourceOwners.some((x,i)=>{const o=c.sourceObjects[i];return x.operatorIndex!==o.operatorIndex||x.key.split(':').at(-1)!==o.rgbaSHA||!same(x.box,o.box)||!['exact-existing-wordmark-reading','exact-reviewed-package-label','independently-visible-no-other-reliable-readable-text'].includes(o.role);}))return false;}
  const scale=q.height/792;if(c.sourceObjects.filter(o=>o.role==='exact-existing-wordmark-reading').length!==1||q.photos.some((f,i)=>{const o=c.sourceObjects[i],b=o.box;return f.operatorIndex!==o.operatorIndex||f.assetSHA!==o.rgbaSHA||f.role!=='preserved-photo-tile'||f.changedPixels!==0||!same(f.rect,[Math.ceil(b[0]*scale),Math.ceil((792-b[3])*scale),Math.floor(b[2]*scale),Math.floor((792-b[1])*scale)]);}))return false;
  const originalLogo=adjacentWordmarkRows.map(r=>({source:r.source,target:r.translation})),labels=publicImageReadingCatalog.filter(r=>r.edition===p.edition&&r.page===q.page&&r.photoAdjacentReading===true&&c.sourceObjects.some(o=>o.operatorIndex===r.operatorIndex&&o.rgbaSHA===r.rgbaSHA&&o.role==='exact-reviewed-package-label'&&same(o.box,r.anchor)));
  if(labels.length!==(legacy?0:1))return false;
  const expected=[...labels.map(x=>({source:x.source,target:x.target})),...originalLogo],layout=c.actualGraphicLayout;
  if(!same(q.graphics.map(g=>({source:g.source,target:g.target})),expected)||c.actualImageSourceSHA!==h(expected.map(g=>g.source))||c.actualImageTargetSHA!==h(expected.map(g=>g.target))||!Array.isArray(layout)||layout.length!==expected.length||!Array.isArray(c.priorWhiteRegions)||c.priorWhiteRegions.length!==(legacy?1:2))return false;
  return q.graphics.every(g=>{
   const a=layout.filter(x=>x.source===g.source&&x.translation===g.target&&x.state==='image-caption'&&x.previewOnly===true&&x.saveVerified===false),w=c.priorWhiteRegions.filter(x=>same(x.region,g.region)&&hex(x.sourceCropSHA));if(a.length!==1||w.length!==1||g.positionEvidenceSHA!==c.actualCaptureSHA)return false;
   const x=a[0],b=x.box;return w[0].kind===x.kind&&same(g.region,[Math.floor(b[0]*scale),Math.floor((792-b[3])*scale),Math.ceil(b[2]*scale),Math.ceil((792-b[1])*scale)]);
  });
 }catch{return false;}
}

// Private source-proof compiler: only exact original UI owner/crop geometry
// and current positive approved pair identities. Never carries an old page
// image, old target frame coordinates, body or unchecked historical target.
import fs from 'node:fs';import {pathToFileURL}from 'node:url';
import prior from '../src/compact-reviewed-ui-original-source.json' with{type:'json'};
import uic from '../src/compact-uic-current-ui-source.json' with{type:'json'};
import a1 from '../src/current-photo-source-reading-a1.json' with{type:'json'};
import a2 from '../src/current-photo-source-reading-a1-second.json' with{type:'json'};
import a3 from '../src/current-photo-source-reading-a1-third.json' with{type:'json'};
import recovered from '../src/recovered-reviewed-preview-data.mjs';
import {boundedSourceSHA256 as sha}from '../src/bounded-source-sha.mjs';
import{readAcceptedPageAssociation,readPositiveApprovedSense}from '../src/reviewed-accepted-page-associations.mjs';
const H=x=>sha(JSON.stringify(x)),hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export function compileCompactReviewedUIOriginalSource(){
 const entries=prior.entries.slice(),added=[],held=[];
 for(const source of [...a1.entries,...a2.entries,...a3.entries]){
  const v=source.sourceReviewEvidence,observed=v?.sourceGraphicRows;
  if(!v?.currentUILocalizationSHA||[...entries,...uic.entries].some(e=>e.edition===source.edition&&e.page===source.page))continue;
  const fail=(reason,ordinals=[])=>held.push({edition:source.edition,page:source.page,reason,ordinals});
  const found=recovered.filter(q=>q.edition===source.edition&&q.page===source.page&&q.sourceReviewSHA===H(source));if(found.length!==1){fail('original-owner-review-missing');continue;}const q=found[0],g=q.localGraphicReview;
  if(source.sourceMatches!==true||source.sourceOnly!==true||source.semanticApproved!==false||source.automaticStore!==false||source.paintAuthority!==false||source.saveAuthority!==false||q.sourceOnly!==true||q.automaticStore!==false||q.paintAuthority!==false||q.saveAuthority!==false||q.actualCaptureSHA!==source.captureSHA||q.beforeSHA!==v.originalFullPageSHA||!hex(q.independentReviewSHA)||g?.schema!=='actual-current-source-ui-localization-v1'||H(g)!==v.currentUILocalizationSHA||g.originalFullPageSHA!==v.originalFullPageSHA||g.actualCaptureSHA!==q.actualCaptureSHA||g.sourceInventorySHA!==H(source.objects)||g.sourceOnly!==true||g.automaticStore!==false||g.paintAuthority!==false||g.saveAuthority!==false||!Array.isArray(observed)||!observed.length||!Array.isArray(q.graphics)||q.graphics.length!==observed.length||!same(q.image?.lines,observed.map(r=>r.source))||!same(q.image?.result,observed.map(r=>r.target))){fail('exact-original-source-role-proof-mismatch');continue;}
  const seen=new Set(),invalid=[],missing=[];
  const cells=q.graphics.map((r,i)=>{
   const x=observed[i],o=source.objects.filter(o=>o.xref===r.ownerXref&&o.rgbaSHA===r.ownerRGBA&&(r.ownerOperatorIndex===undefined||o.operatorIndex===r.ownerOperatorIndex)&&o.disposition==='exact-source-ui-control-graphic-localized-not-physical-photo'),b=r.sourceAssetBox,key=JSON.stringify([r.ownerXref,b]);
   if(o.length!==1||x.ownerXref!==r.ownerXref||x.ownerRGBA!==r.ownerRGBA||x.source!==r.source||x.target!==r.target||!hex(r.sourceAssetCropSHA)||!Array.isArray(b)||b.length!==4||!b.every(Number.isSafeInteger)||b[0]<0||b[1]<0||b[0]>=b[2]||b[1]>=b[3]||b[2]>o[0].width||b[3]>o[0].height||seen.has(key)){invalid.push(i);return null;}seen.add(key);
   const a=readAcceptedPageAssociation({edition:source.edition,page:source.page,kind:'image',source:r.source}),p=readPositiveApprovedSense(r.source,{edition:source.edition,page:source.page,kind:'image'});
   if(a?.translation!==r.target||a.sourceSHA!==sha(r.source)||a.targetSHA!==sha(r.target)||a.evidenceSHA!==q.independentReviewSHA||p?.scope!=='exact-source-origin'||p.targetSHA!==a.targetSHA){missing.push(i);return null;}
   return {ordinal:i,ownerXref:r.ownerXref,ownerRGBA:r.ownerRGBA,sourceSHA:a.sourceSHA,targetSHA:a.targetSHA,evidenceSHA:a.evidenceSHA,sourceAssetBox:b,sourceAssetCropSHA:r.sourceAssetCropSHA};
  });
  if(invalid.length){fail('original-cell-proof-mismatch',invalid);continue;}if(missing.length){fail('current-positive-exact-owner-not-admitted',missing);continue;}
  if(cells.some(x=>!x))continue;
  entries.push({edition:source.edition,page:source.page,sourceMetadataSHA:H(source),reviewEvidenceSHA:q.independentReviewSHA,currentUILocalizationSHA:v.currentUILocalizationSHA,cells});added.push({edition:source.edition,page:source.page,count:cells.length});
 }
 return {data:{...prior,entries},added,held};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){const {data,added,held}=compileCompactReviewedUIOriginalSource();fs.writeFileSync(new URL('../src/compact-reviewed-ui-original-source.json',import.meta.url),JSON.stringify(data)+'\n');console.log(JSON.stringify({added,held},null,2));}

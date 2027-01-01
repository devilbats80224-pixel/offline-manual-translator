// A new independently validated archive frame may replace precisely its
// former active proof. Old records remain historical, not a second live frame.
import {boundedSourceSHA256 as sha}from './bounded-source-sha.mjs';
const h=x=>sha(JSON.stringify(x)),hex=x=>typeof x==='string'&&/^[0-9a-f]{64}$/u.test(x);
// This generic proposal validator can only authenticate a generic callback,
// never a source-derived/photo-custody/typed local correction. Holding an
// independently reviewed new frame does not authorize dropping that prior
// evidence. A future typed successor needs its own complete source validator.
export function preservesGenericFrameCustody(prior,next){
 const a=prior?.record,b=next?.record;
 if(a?.schema!=='reviewed-existing-complete-preview-v1'||b?.schema!==a.schema)return false;
 const typed=['photos','groups','sourceReview','sourcePhotoKind','sourcePhotoReviewSHA','sourceSearchSupport','sourcePhotoEvidenceFileSHA','sourcePhotoEvidenceRecordSHA','priorPhotoSource','priorImage','photoSource','retrospectiveProofSHA','localCorrection','localTerminologyCorrection','priorArchiveProofSHA','tiledCoverReview','receiptChainSHA','sourceRegionAcceptance','localWholeSource','localTypedCorrection','localAdjacentPhoto','actualPriorSourceClosure'];
 if(typed.some(k=>Object.hasOwn(a,k)||Object.hasOwn(b,k)))return false;
 return Object.keys(a).every(k=>Object.hasOwn(b,k));
}
export function resolveQualifiedFrameSupersession({pack,page,prior,registry,validate}={}){
 try{
  if(!prior||registry?.schema!=='exact-qualified-frame-supersession-registry-v1'||registry.sourceOnly!==true||registry.automaticStore!==false||registry.paintAuthority!==false||registry.saveAuthority!==false||!Array.isArray(registry.entries)||typeof validate!=='function')return prior;
  const matches=registry.entries.filter(x=>x.proof?.edition===pack?.rawSHA&&x.proof?.page===page);
  if(matches.length!==1)return prior;const q=matches[0];
  if(!hex(q.priorActiveProofSHA)||q.priorActiveProofSHA!==prior.proofSHA||q.priorBeforeSHA!==prior.record?.beforeSHA||q.priorAfterSHA!==prior.record?.afterSHA||!hex(q.proposalSHA)||q.proposalSHA!==h(q.proof)||q.proof.sourceOnly!==true||q.proof.automaticStore!==false||q.proof.paintAuthority!==false||q.proof.saveAuthority!==false)return prior;
  const next=validate(pack,page,q.proof);
  return preservesGenericFrameCustody(prior,next)&&next?.proofSHA===q.proposalSHA&&next.record?.beforeSHA===q.proof.beforeSHA&&next.record?.afterSHA===q.proof.afterSHA?next:prior;
 }catch{return prior;}
}

// Local publisher-side per-page delta; never grants runtime publication.
// Each replacement is one frame for one exact previous active owner. The
// existing source-shard writer remains the only installer.
import {sha} from './qualified-frame-incremental-proposal.mjs';
import {preservesGenericFrameCustody} from '../src/qualified-frame-supersession.mjs';
const h=x=>sha(JSON.stringify(x)),hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x);
export function createQualifiedFrameReplacementDelta({priorFrame,proposal,validatedProof,activeProofSHA,priorArchiveProof,replacementFrame}={}){
 try{
  if(!priorFrame||!proposal||!validatedProof||!replacementFrame||priorArchiveProof?.proofSHA!==activeProofSHA||!preservesGenericFrameCustody(priorArchiveProof,validatedProof)||!hex(activeProofSHA)||
   activeProofSHA!==proposal.priorActiveProofSHA||validatedProof.proofSHA!==h(proposal.proof)||validatedProof.proofSHA!==proposal.proposalSHA||
   proposal.proof.edition!==priorFrame.edition||proposal.proof.page!==priorFrame.page||
   replacementFrame.edition!==priorFrame.edition||replacementFrame.page!==priorFrame.page||replacementFrame.rawBytes!==priorFrame.rawBytes||
   replacementFrame.schema!=='public-draft-page-frame-v1'||replacementFrame.complete!==true||replacementFrame.sourceOnly!==true||replacementFrame.automaticStore!==false||replacementFrame.paintAuthority!==false||replacementFrame.saveAuthority!==false||replacementFrame.localCapture===true||
   replacementFrame.retainedSearchableProofSHA!==validatedProof.proofSHA||replacementFrame.captureRecipe!==validatedProof.proofSHA||
   replacementFrame.packageSHA!==validatedProof.basePackageSHA||replacementFrame.beforeSHA!==proposal.proof.beforeSHA||replacementFrame.afterSHA!==proposal.proof.afterSHA||
   replacementFrame.beforeCaptureSHA!==replacementFrame.beforeSHA||replacementFrame.afterCaptureSHA!==replacementFrame.afterSHA||
   replacementFrame.width!==proposal.proof.width||replacementFrame.height!==proposal.proof.height||h(replacementFrame.geometry)!==h(proposal.proof.geometry)||h(replacementFrame.rows)!==h(validatedProof.rows)||
   !hex(priorFrame.beforeSHA)||!hex(priorFrame.afterSHA)||priorFrame.beforeSHA===replacementFrame.beforeSHA&&priorFrame.afterSHA===replacementFrame.afterSHA||
   sha(Buffer.from(replacementFrame.before,'base64'))!==replacementFrame.beforeSHA||sha(Buffer.from(replacementFrame.after,'base64'))!==replacementFrame.afterSHA)return null;
  return Object.freeze({schema:'one-exact-qualified-frame-replacement-delta-v1',custodyKind:'generic-complete-callback-same-custody-v1',sourceOnly:true,automaticStore:false,paintAuthority:false,saveAuthority:false,installedArchiveAuthority:false,edition:priorFrame.edition,page:priorFrame.page,oldFrameSHA:h(priorFrame),priorActiveProofSHA:activeProofSHA,newFrameSHA:h(replacementFrame),newProofSHA:validatedProof.proofSHA,beforeSHA:replacementFrame.beforeSHA,afterSHA:replacementFrame.afterSHA,replacementFrame:structuredClone(replacementFrame)});
 }catch{return null;}
}
// Do not append duplicates. Caller supplies the exact affected edition shard
// only; unchanged rows keep their original identity and order.
export function applyQualifiedFrameEditionDeltas(rows,deltas){
 try{
  if(!Array.isArray(rows)||!Array.isArray(deltas)||!deltas.length)return null;
  const keys=new Set(),next=rows.slice();
  for(const d of deltas){
   const key=d.edition+':'+d.page;
   if(d.schema!=='one-exact-qualified-frame-replacement-delta-v1'||d.custodyKind!=='generic-complete-callback-same-custody-v1'||d.sourceOnly!==true||d.automaticStore!==false||d.paintAuthority!==false||d.saveAuthority!==false||d.installedArchiveAuthority!==false||keys.has(key)||!hex(d.oldFrameSHA)||!hex(d.newFrameSHA)||h(d.replacementFrame)!==d.newFrameSHA||d.replacementFrame.edition!==d.edition||d.replacementFrame.page!==d.page||d.replacementFrame.retainedSearchableProofSHA!==d.newProofSHA)return null;
   const candidates=next.map((r,i)=>({r,i})).filter(({r})=>r.schema==='public-draft-page-frame-v1'&&r.edition===d.edition&&r.page===d.page);
   if(candidates.length!==1||h(candidates[0].r)!==d.oldFrameSHA)return null;
   keys.add(key);next[candidates[0].i]=structuredClone(d.replacementFrame);
  }
  return next;
 }catch{return null;}
}

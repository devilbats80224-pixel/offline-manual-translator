import {currentReviewedPublicGraphicTarget} from './current-public-graphic-target.mjs';
// A reading-readiness fence, not a native image source or paint receipt.
// A verified original source worker still supplies all changed claim rows.
import {publicTechnicalImageClaims} from './public-technical-image-claim.mjs';
import {publicImageReadingCatalog} from './public-technical-image-reading-catalog.mjs';
import {hasCurrentSourceDerivedImageClaim,hasCurrentSourceDerivedImageOwnerReview,currentSourceDerivedWorkspaceImageOwner} from './reviewed-results-pack.mjs';
import {exactPublicTechnicalImageClaim} from './public-technical-image.mjs';
import {hasReviewedNativeOcrPage} from './reviewed-native-ocr-reading.mjs';
import {readFreshReviewedUISourceCoveredClaims} from './fresh-reviewed-graphic-source.mjs';
const claimsByEdition=new Map();
for(const claim of [...publicTechnicalImageClaims,...publicImageReadingCatalog]){
 let pages=claimsByEdition.get(claim.edition);if(!pages)claimsByEdition.set(claim.edition,pages=new Map());
 let claims=pages.get(claim.page);if(!claims)pages.set(claim.page,claims=[]);claims.push(claim);
}
const pair=(section,c)=>{
 if(!Array.isArray(section?.lines)||!Array.isArray(section.result)||section.lines.length!==section.result.length)return null;
 const found=section.lines.flatMap((s,i)=>s===c.source&&section.result[i]===currentReviewedPublicGraphicTarget(c)&&section.unresolved?.[i]!==true?[i]:[]);
 return found.length===1?found[0]:null;
};
const boundMarker=(section,c)=>{
 const i=pair(section,c),m=section?.publicImageSourceReadings?.filter(x=>x.i===i)??[];
 return i!==null&&m.length===1&&m[0].owner===c.rgbaSHA&&Array.isArray(m[0].box)&&m[0].box.length===4&&m[0].box.every((x,n)=>Number.isFinite(x)&&Math.abs(x-c.sourceReadingBox[n])<=1e-6);
};
const stamp=section=>JSON.stringify(section);
export function createOrdinaryExactPublicFigureReadiness({edition,prior,current}={}){
 const known=claimsByEdition.get(edition),images=prior?.images,required=new Map(),pending=new Set(),recorded=new Map();
 const active=p=>{try{return p===prior&&typeof current==='function'&&current()===true&&prior.images===images;}catch{return false;}};
 if(!known||!Array.isArray(images)||!active(prior))return null;
 for(const [page,claims] of known){const stale=claims.filter(c=>!(currentReviewedPublicGraphicTarget(c)===c.target&&pair(images[page-1],c)!==null)&&!boundMarker(images[page-1],c)&&!hasCurrentSourceDerivedImageClaim(prior,edition,page,c)&&(!hasCurrentSourceDerivedImageOwnerReview(prior,edition,page,c)||currentReviewedPublicGraphicTarget(c)!==c.target&&images[page-1]?.lines?.some((s,i)=>s===c.source&&images[page-1].result[i]===c.target)));if(stale.length){required.set(page,{claims,stale});pending.add(page);}}
 if(!pending.size)return null;
 const needs=page=>active(prior)&&pending.has(page);
 const retained=(page,section)=>{
  if(!active(prior))return null;
  const r=recorded.get(page);if(!r)return null;
  try{if(section!==r.section)return null;if(stamp(section)===r.stamp&&(!r.current||r.current()))return r.section;}catch{}
  recorded.delete(page);pending.add(page);return null;
 };
 const sourceReview=(page,section,{doc,revision}={})=>{
  try{
   const q=required.get(page),proof=readFreshReviewedUISourceCoveredClaims(section,{doc,page,revision});
   // Same original claim objects, each shown by the exact source-reviewed
   // UI cell admission. Not a relaxed match on text or a placement token.
   if(!active(prior)||!q||doc?.fileDigest!==edition||!proof?.current()||!q.claims.every(c=>proof.claims.includes(c)))return null;
   return proof;
  }catch{return null;}
 };
 return Object.freeze({active,has:page=>active(prior)&&required.has(page),needs,retained,
  canRememberSourceReview:(page,section,context)=>!!sourceReview(page,section,context),
  rememberSourceReview:(page,section,context)=>{
   const proof=sourceReview(page,section,context);if(!proof)return false;
   recorded.set(page,{section,stamp:stamp(section),current:proof.current});pending.delete(page);return true;
  },
  // The caller executes the actual source-bound revalidator before this
  // observation. Marker equality is read-only accounting—not a worker token.
  remember:(page,section)=>{
   try{const q=required.get(page);if(!active(prior)||!q||!q.claims.every(c=>pair(section,c)!==null)||!q.stale.every(c=>boundMarker(section,c)))return false;
    recorded.set(page,{section,stamp:stamp(section)});pending.delete(page);return true;
   }catch{return false;}
  },
  blocked:rows=>{
   if(!active(prior))return false;
   for(const [page,r] of recorded)if(rows?.[page-1]!==r.section||!retained(page,rows[page-1])){recorded.delete(page);pending.add(page);}
   return pending.size>0;
  }
 });
}

// An exact portable workspace already contains the independently reviewed
// source-derived figure reading. Do not leave its superseded single OCR
// pending marker hostage to optional later canvas decoding/mounting.
export function retireCurrentWorkspaceArchiveImagePending({job,prior,workspace,current}={}){
 try{
  const doc=job?.doc,pending=job?.publicTechnicalImagePending;
  if(!(pending instanceof Set)||!pending.size||job.bundledDraftPrior&&job.bundledDraftPrior!==prior||!workspace?.current()||typeof current!=='function'||!current())return 0;
  let retired=0;
  for(const page of pending){
   if(!Number.isSafeInteger(page)||page<1||doc.sections[page-1]?.p!==page)continue;
   const rotation=doc.sections[page-1].view?.rotation??0,claim=exactPublicTechnicalImageClaim(doc.fileDigest,page,rotation);
   if(!claim||hasReviewedNativeOcrPage(doc.fileDigest,page,rotation))continue;
   const body=job.sections[page-1],image=job.imageSections[page-1];
   if(!currentSourceDerivedWorkspaceImageOwner({workspace,prior,documentSHA:doc.fileDigest,sections:doc.sections,page,body,image,claim}))continue;
   if(current()&&job.doc===doc&&job.publicTechnicalImagePending===pending&&job.sections[page-1]===body&&job.imageSections[page-1]===image&&currentSourceDerivedWorkspaceImageOwner({workspace,prior,documentSHA:doc.fileDigest,sections:doc.sections,page,body,image,claim})&&pending.delete(page))retired++;
  }return retired;
 }catch{return 0;}
}

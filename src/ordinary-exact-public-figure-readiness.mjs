// A reading-readiness fence, not a native image source or paint receipt.
// A verified original source worker still supplies all changed claim rows.
import {publicTechnicalImageClaims} from './public-technical-image-claim.mjs';
import {publicImageReadingCatalog} from './public-technical-image-reading-catalog.mjs';
import {hasCurrentSourceDerivedImageClaim,hasCurrentSourceDerivedImageOwnerReview} from './reviewed-results-pack.mjs';
const claimsByEdition=new Map();
for(const claim of [...publicTechnicalImageClaims,...publicImageReadingCatalog]){
 let pages=claimsByEdition.get(claim.edition);if(!pages)claimsByEdition.set(claim.edition,pages=new Map());
 let claims=pages.get(claim.page);if(!claims)pages.set(claim.page,claims=[]);claims.push(claim);
}
const pair=(section,c)=>{
 if(!Array.isArray(section?.lines)||!Array.isArray(section.result)||section.lines.length!==section.result.length)return null;
 const found=section.lines.flatMap((s,i)=>s===c.source&&section.result[i]===c.target&&section.unresolved?.[i]!==true?[i]:[]);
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
 for(const [page,claims] of known){const stale=claims.filter(c=>pair(images[page-1],c)===null&&!hasCurrentSourceDerivedImageClaim(prior,edition,page,c)&&!hasCurrentSourceDerivedImageOwnerReview(prior,edition,page,c));if(stale.length){required.set(page,{claims,stale});pending.add(page);}}
 if(!pending.size)return null;
 const needs=page=>active(prior)&&pending.has(page);
 const retained=(page,section)=>{
  if(!active(prior))return null;
  const r=recorded.get(page);if(!r)return null;
  try{if(section!==r.section)return null;if(stamp(section)===r.stamp)return r.section;}catch{}
  recorded.delete(page);pending.add(page);return null;
 };
 return Object.freeze({active,has:page=>active(prior)&&required.has(page),needs,retained,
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

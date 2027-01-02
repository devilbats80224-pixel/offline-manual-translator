// Historical native claim geometry/hash is original source custody, not a
// competing target. Decide the exact current scoped target before emitting
// or restoring a semantic reading; do not mutate historical source proof.
import {publicTechnicalImageClaims} from './public-technical-image-claim.mjs';
import {publicImageReadingCatalog} from './public-technical-image-reading-catalog.mjs';
import {readAcceptedPageAssociation,readPositiveApprovedSense} from './reviewed-accepted-page-associations.mjs';
import {boundedSourceSHA256 as sha} from './bounded-source-sha.mjs';
const known=new Set([...publicTechnicalImageClaims,...publicImageReadingCatalog]);
export function currentReviewedPublicGraphicTarget(claim){
 if(!known.has(claim))return null;
 const scope={edition:claim.edition,page:claim.page,kind:'image'},a=readAcceptedPageAssociation({...scope,source:claim.source}),p=readPositiveApprovedSense(claim.source,scope);
 if(a&&p?.scope==='exact-source-origin'&&a.sourceSHA===sha(claim.source)&&a.targetSHA===sha(a.translation)&&p.targetSHA===a.targetSHA&&p.translation===a.translation)return a.translation;
 // A genuinely reviewed historic claim without a newer exact scope retains
 // its own source-qualified reading. It never becomes a cross-scope option.
 return claim.target;
}

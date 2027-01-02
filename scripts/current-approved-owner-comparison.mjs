// Actual per-owner QA/CI comparison. A current, independently bound positive
// source meaning may use the product's deterministic current terminology
// projection; no arbitrary synonym, stale historic target, or unknown source
// qualifies. This is semantic evidence only, not physical/Save authority.
import {readAcceptedPageAssociation,readPositiveApprovedSense} from '../src/reviewed-accepted-page-associations.mjs';
import {canonicalMiraWipeReading} from '../src/approved-domain-relations.mjs';
import {projectRequiredTerminology} from '../src/required-chamber-terminology.mjs';
import {printedNumericInvariant} from '../src/printed-literal-policy.mjs';
import {conditionScreen} from '../src/whole-source-operational-screen.mjs';
import {parseGlossary} from '../src/core.mjs';
import {defaultTerms} from '../src/glossary.mjs';
import {boundedSourceSHA256 as sha} from '../src/bounded-source-sha.mjs';
import reviewed from './current-reviewed-owner-semantic-equivalence.json' with {type:'json'};
const normalization=s=>s.normalize('NFC').replace(/\s+/gu,' ').trim();
const positiveStates=new Set(['reading-screen-clear','exact-printed-literal','whole-reading-screened','verified-current-relation']);
const termsByProfile=new Map();
export function compareCurrentApprovedOwnerProjection({edition,page,kind,source,target,profile,ownerBound,state,unresolved,evidenceSHA}={}){
 if(ownerBound!==true||unresolved!==false||!positiveStates.has(state)||!['fab','litho'].includes(profile)||!['body','body-group','image'].includes(kind)||typeof source!=='string'||typeof target!=='string'||!source||!target)return null;
 const current=readAcceptedPageAssociation({edition,page,kind,source}),positive=readPositiveApprovedSense(source,{edition,page,kind});
 if(!current||current.sourceSHA!==sha(source)||current.evidenceSHA!==evidenceSHA||positive?.scope!=='exact-source-origin'||positive.targetSHA!==current.targetSHA)return null;
 let terms=termsByProfile.get(profile);if(!terms){terms=parseGlossary(defaultTerms(profile));termsByProfile.set(profile,terms);}
 const canonical=canonicalMiraWipeReading(source,current.translation);
 const projected=projectRequiredTerminology(source,canonical,terms);
 const accepted=[current.translation,canonical,projectRequiredTerminology(source,current.translation,terms),projected];
 const sameRaw=normalization(current.translation)===normalization(target),deterministic=accepted.some(x=>normalization(x)===normalization(target));
 const exactObservedReview=reviewed.some(r=>r.edition===edition&&r.page===page&&r.kind===kind&&r.sourceSHA===sha(normalization(source))&&r.observedTargetSHA===sha(normalization(target))&&r.approvedTargetSHA===current.targetSHA&&r.approvedEvidenceSHA===current.evidenceSHA&&r.semanticOnly===true&&r.paintAuthority===false&&r.saveAuthority===false);
 if((!deterministic&&!exactObservedReview)||!printedNumericInvariant(source,target).exact||!conditionScreen(source,target))return null;
 return Object.freeze({state:sameRaw?'same-current-approved-reading':deterministic?'same-current-approved-terminology-projection':'same-current-source-reviewed-equivalent-reading',sourceSHA:current.sourceSHA,targetSHA:sha(target),approvedTargetSHA:current.targetSHA,approvedEvidenceSHA:current.evidenceSHA,semanticOnly:true,paintAuthority:false,saveAuthority:false});
}

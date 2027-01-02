import {captureLocalNativeActionInventory,currentLocalNativeActionInventory} from './local-native-action-source.mjs';
import {localNativeActionKey} from './local-native-action-format.mjs';
import {captureVerifiedPublicNativeTerms} from './trained-mozilla-public-term-actions.mjs';
import {defaultTerms} from './glossary.mjs';
import {readAcceptedPageAssociation,readTrainedNativeCanonicalTarget,readTrainedNativeCanonicalOrigin} from './reviewed-accepted-page-associations.mjs';
import {boundedSourceSHA256,exactSourceSHA256} from './bounded-source-sha.mjs';
import {readNativeRecoveredTranslationAuthority} from './native-recovered-translation-authority.mjs';
import {nativePositiveRelationWitness} from './trained-mozilla-positive-relation-ir.mjs';
const scopes=new Set(['fab','litho']);
// Only current exact source ownership or an existing authenticated document
// scope can select a technical meaning. A guessed/default UI profile is not
// authority; the model receives no unrelated choice in its option set.
export function trainedMozillaNativeScope(source,provenance){
 const c=provenance?.context;if(!c)return null;const recovered=readNativeRecoveredTranslationAuthority(c,source);if(recovered)return recovered;const profile=typeof c.documentScope==='string'?c.documentScope.split(':')[0]:null;
 const actual=provenance?.source;const exact=actual&&actual.text===source&&actual.orig===source;
 // Only host-confirmed exact source and existing current source relation may
 // pass a minimal neighbor witness to the local native worker; no target is
 // transported and no independently unverified sense is admitted.
 const relation=exact&&['body','body-conflict'].includes(provenance.area)?nativePositiveRelationWitness(source,c.nativePageLines,c):null;
 const publicTerms=exact&&['body','body-conflict'].includes(provenance.area)?captureVerifiedPublicNativeTerms(source,c,actual):null;
 const witness={...(relation?{protectedRelationWitness:relation}:{}),...(publicTerms?{publicNativeTermWitness:publicTerms}:{})};
 if(exact&&c.documentDigest&&Number.isSafeInteger(c.sourcePage)){const role=provenance.area?.startsWith('figure')?'image':provenance.area==='body-group'?'body-group':'body';const p=readAcceptedPageAssociation({edition:c.documentDigest,page:c.sourcePage,kind:role,source});if(p)return {kind:'verified-source-origin',profile:scopes.has(profile)?profile:publicTerms?'fab':null,edition:p.edition,page:p.page,role:p.kind,evidenceSHA:p.evidenceSHA,...witness};}
 if(scopes.has(profile)&&c.documentScope.includes(':'))return {kind:'verified-semiconductor-profile',profile,...witness};
 // A closed source role verified by the existing relation parser does not
 // invent a device profile. It can own only this exact positive relationship.
 if(publicTerms)return {kind:'verified-semiconductor-profile',profile:'fab',...witness};
 if(relation)return {kind:'verified-source-positive-relation',profile:null,...witness};
 return null;
}
export function resolveTrainedMozillaResult(source,result,scope){
 if(result?.exactNativeAction!==true){if(typeof result?.text!=='string'||!result.text.trim())throw Error('trained native result unavailable');return result.text;}
 const ref=result.targetRef;if(!ref||(ref.kind==='local-approved-native'?exactSourceSHA256(source):boundedSourceSHA256(source))!==ref.sourceSHA||!result.nativeSteps||result.targetSHA!==ref.targetSHA)throw Error('trained native source reference mismatch');
 let canonical=null;if(ref.kind==='local-approved-native'){
  const inventory=captureLocalNativeActionInventory(),request=scope?.localNativeAction,key=localNativeActionKey(request?.owner);
  if(!request||!currentLocalNativeActionInventory(inventory)||request.revision!==inventory.revision||ref.revision!==inventory.revision||ref.ownerKey!==key)throw Error('local native approval revision mismatch');
  const row=inventory.rows.find(r=>localNativeActionKey(r.owner)===key);
  if(!row||row.blocked||row.targetSHA!==ref.targetSHA)throw Error('local native approval target mismatch');canonical=row.target;
 }else if(ref.kind==='pair'){if(ref.scopeRequired||scope?.kind==='verified-source-origin'){if(scope?.kind!=='verified-source-origin')throw Error('trained native scoped owner missing');const owner=readAcceptedPageAssociation({edition:scope.edition,page:scope.page,kind:scope.role,source});if(!owner||owner.evidenceSHA!==scope.evidenceSHA||owner.targetSHA!==ref.targetSHA)throw Error('trained native scoped owner mismatch');}canonical=readTrainedNativeCanonicalTarget(ref);}
 else if(ref.kind==='recovered-pair'){if(scope?.kind!=='verified-recovered-source-origin'||scope.logicalSourceSHA!==ref.sourceSHA||scope.originalSourceSHA!==ref.originalSourceSHA||boundedSourceSHA256(JSON.stringify(['native-recovered-source-scope-v1',scope.edition,scope.page,scope.role,scope.originalSourceSHA,scope.logicalSourceSHA,scope.evidenceSHA]))!==scope.sourceProofSHA)throw Error('trained native recovered source owner mismatch');canonical=readTrainedNativeCanonicalOrigin({...ref,...scope,sourceSHA:ref.originalSourceSHA});}
 else if(ref.kind==='glossary' &&scopes.has(ref.profile)&&(scope?.profile===ref.profile||ref.profiles?.includes(scope?.profile))){const row=defaultTerms(ref.profile).split('\n')[ref.line];if(typeof row==='string'){const i=row.indexOf(' = ');if(i>=0&&row.slice(0,i).trim()===source)canonical=row.slice(i+3).trim();}}
 if(!canonical||(ref.kind==='local-approved-native'?exactSourceSHA256(canonical):boundedSourceSHA256(canonical))!==ref.targetSHA||canonical.normalize('NFKC').replace(/\s+/gu,' ').trim()!==result.text.normalize('NFKC').replace(/\s+/gu,' ').trim())throw Error('trained native canonical action mismatch');return canonical;
}

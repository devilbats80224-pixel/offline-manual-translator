import {readProtectedOperationalRelationIR} from './protected-operational-relations.mjs';
import {readApprovedDomainRelation,readApprovedPublisherRelationIR} from './approved-domain-relations.mjs';
import {exactSourceSHA256} from './bounded-source-sha.mjs';

// One positive source decision follows existing current application authority.
// The entire already verified relation is a single native action: it carries
// every action/argument/condition in that reading, not individually guessed
// words. The publisher family is typed even where the existing parser has no
// explicitly decomposed graph. No additional source meaning is inferred.
export function readNativePositiveRelationIR(source,lines,context={}){
 const protectedRole=readProtectedOperationalRelationIR(source,lines,context);if(protectedRole&&protectedRole.target===readApprovedDomainRelation(source,lines,context))return protectedRole;return readApprovedPublisherRelationIR(source,lines,context);
}
function sourceContext(context){
 const out={};if(typeof context?.documentDigest==='string')out.documentDigest=context.documentDigest;if(Number.isSafeInteger(context?.sourcePage))out.sourcePage=context.sourcePage;
 const adjacent=context?.nativeAdjacentPageLines;if(adjacent&&typeof adjacent==='object'){const a={};for(const side of ['prev','next']){const x=adjacent[side];if(x&&Number.isSafeInteger(x.page)&&Array.isArray(x.lines)&&x.lines.every(s=>typeof s==='string'))a[side]={page:x.page,lines:x.lines.slice()};}if(Object.keys(a).length)out.nativeAdjacentPageLines=a;}
 return out;
}
const witnessSHA=(lines,context)=>exactSourceSHA256(JSON.stringify([lines,context]));
const same=(a,b)=>a?.schema===b?.schema&&a?.kind===b?.kind&&a?.target===b?.target;
export function nativePositiveRelationWitness(source,lines,context={}){
 if(typeof source!=='string'||!Array.isArray(lines)||!lines.every(x=>typeof x==='string')||lines.filter(x=>x===source).length!==1)return null;
 const ctx=sourceContext(context),r=readNativePositiveRelationIR(source,lines,ctx);if(!r)return null;
 // Existing publisher row context reads at most four neighboring rows. Try
 // that exact witnessed neighborhood, but if a scoped relation requires a
 // whole page or its adjacent native page, preserve the entire existing
 // source evidence. This is an equivalence optimization, never a size gate.
 const i=lines.indexOf(source),near=lines.slice(Math.max(0,i-4),i+5);
 const shortContext={...ctx};delete shortContext.nativeAdjacentPageLines;
 const short=readNativePositiveRelationIR(source,near,shortContext);
 const full= !same(r,short);
 const witnessedLines=full?lines.slice():near,witnessedContext=full?ctx:shortContext;
 return {schema:r.schema,kind:r.kind,sourceSHA:exactSourceSHA256(source),targetSHA:exactSourceSHA256(r.target),contextSHA:witnessSHA(witnessedLines,witnessedContext),lines:witnessedLines,context:witnessedContext};
}
export function readNativePositiveRelationWitness(source,witness,scope){
 if(!witness||witness.sourceSHA!==exactSourceSHA256(source)||!['verified-source-origin','verified-semiconductor-profile','verified-source-positive-relation'].includes(scope?.kind)||!(scope.profile===null||['fab','litho'].includes(scope.profile)))return null;
 if(scope.kind==='verified-source-origin'&&witness.context?.documentDigest&&witness.context.documentDigest!==scope.edition)return null;
 if(scope.kind==='verified-source-positive-relation'&&scope.profile!==null)return null;
 if(scope.kind==='verified-semiconductor-profile'&&!['fab','litho'].includes(scope.profile))return null;
 if(witness.contextSHA!==witnessSHA(witness.lines,witness.context))return null;
 const r=readNativePositiveRelationIR(source,witness.lines,witness.context);return r&&r.schema===witness.schema&&r.kind===witness.kind&&witness.targetSHA===exactSourceSHA256(r.target)?r:null;
}

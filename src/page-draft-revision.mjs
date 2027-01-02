// Page-ahead model output is not committed across a glossary/catalog revision.
// A bounded same-page retry may produce current evidence; repeated churn pauses.
export const pageRevisionFields=Object.freeze(['glossary','catalogue','reviewed-terms','corrections','memory-scope','chamber-scope']);
export async function verifiedPageDraft(draft,readRevision,recompute,observeMismatch=()=>{}){
 const match=d=>{
  const current=readRevision();
  if(!Array.isArray(d?.revision)||!Array.isArray(current)||d.revision.length!==current.length){observeMismatch(['revision-shape']);return false;}
  const fields=d.revision.flatMap((value,i)=>value!==current[i]?[pageRevisionFields[i]??'revision-shape']:[]);
  if(fields.length)observeMismatch(fields);
  return !fields.length;
 };
 if(match(draft))return draft;
 const changed=await recompute();
 return match(changed)?changed:null;
}

// A newly verified external catalogue is already durable. Adopt it before
// planning the next source batch, not between publication of owners whose
// complete current evidence was captured together. Explicit source/term/user
// revision changes are still checked by verifiedPageDraft at each commit.
export function refreshCatalogAtDraftBoundary(ahead,refresh){
 if(!(ahead instanceof Map)||typeof refresh!=='function')throw TypeError('Invalid draft boundary');
 if(ahead.size)return false;
 refresh();return true;
}

// The native vector can refuse the whole stale ownership window *before*
// returning a draft. The usual commit-time verifiedPageDraft cannot see
// that case. Only a confirmed explicit memory revision, while the same
// original source generation is still current, may take the normal single
// current-page retry. A real cancel, unchanged failure or further churn
// remains held. The failed vector's owner is already closed by its caller.
export async function runCurrentRevokedNativeDraft({firstAttempt,retry,readRevocation,revocationCurrent,awaitRevocation,signal}){
 const prior=readRevocation();
 try{return await firstAttempt();}catch(error){
  const next=readRevocation();
  if(error?.name!=='AbortError'||signal?.aborted||!prior||!next||next.epoch<=prior.epoch||next.corrections===prior.corrections||next.bootstrap===prior.bootstrap||!revocationCurrent())throw error;
  if(!await awaitRevocation(next)||signal?.aborted||!revocationCurrent())throw error;
  const stable=readRevocation();if(stable.epoch!==next.epoch||stable.corrections!==next.corrections||stable.bootstrap!==next.bootstrap)throw error;
  // Intentionally not recursive: a second invalidation stays held.
  return retry();
 }
}

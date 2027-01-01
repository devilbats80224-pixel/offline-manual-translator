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

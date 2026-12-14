// Page-ahead model output is not committed across a glossary/catalog revision.
// A bounded same-page retry may produce current evidence; repeated churn pauses.
export async function verifiedPageDraft(draft,readRevision,recompute){
 const match=d=>{
  const current=readRevision();
  return d.revision.length===current.length&&d.revision.every((value,i)=>value===current[i]);
 };
 if(match(draft))return draft;
 const changed=await recompute();
 return match(changed)?changed:null;
}

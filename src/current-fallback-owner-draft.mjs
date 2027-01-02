// Revoke only the obsolete output authority. A held native source is still
// present in its actual original owner; it has no target or learning grant.
// Independent current owner drafts continue to their normal commit.
const stale=d=>{try{return typeof d?.fallbackCurrent==='function'&&d.fallbackCurrent()!==true||d?.autoHit!==null&&d?.autoHit!==undefined&&(typeof d.automaticCurrent!=='function'||d.automaticCurrent()!==true);}catch{return true;}};
const group=d=>d?.fullRawDraft??d?.logicalOwner??d?.nativeParagraph??null;
export function holdStaleFallbackOwner(draft){
 return {u:draft.u,a:{text:draft.u.text,caution:true,review:true,untranslated:true,issue:'current-source-owner-held',sourceOnlyCandidate:true},remembered:null,builtinText:null,autoHit:null,fallbackCurrent:null};
}
export function revokeStaleFallbackOwnerDrafts(drafts,observe=()=>{}){
 const staleDrafts=drafts.filter(stale),invalid=new Set(staleDrafts),tokens=new Set(staleDrafts.map(group).filter(Boolean)),leases=new Set(staleDrafts.flatMap(d=>[d.fallbackCurrent,d.automaticCurrent]).filter(f=>typeof f==='function'));
 return drafts.map((d,i)=>{if(!invalid.has(d)&&!tokens.has(group(d))&&!leases.has(d.fallbackCurrent)&&!leases.has(d.automaticCurrent))return d;try{observe(i,d.fullRawDraft?.approvedCurrentGroup===true?'approved-native-whole':'fallback-owner');}catch{}return holdStaleFallbackOwner(d);});
}
export function staleFallbackOwnerDraft(draft){return stale(draft);}

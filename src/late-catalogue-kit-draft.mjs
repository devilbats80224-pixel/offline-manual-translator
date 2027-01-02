import {verifiedCatalogReadingRecords} from './public-catalog.mjs';
import {readScopedVerifiedCatalogueLabel} from './scoped-lexical-resolution.mjs';
import {localObservedDraftRecordCurrent} from './online-draft-memory.mjs';
import {printedNumericInvariant} from './printed-literal-policy.mjs';
const generic=/^(HT\d[A-Z0-9]*(?:-[A-Z0-9]+)*)[ \t]+Maintenance Kit$/iu;
const skuOf=s=>typeof s==='string'&&s.trim().match(generic)?.[1];
const untypedTarget=(s,sku)=>typeof s==='string'&&[sku+' 維護套件',sku+' 保養套件',sku+' 維護套組',sku+' 保養套組','維護套件（'+sku+'）','保養套件（'+sku+'）','維護套組（'+sku+'）','保養套組（'+sku+'）'].includes(s.trim());
function newlyVerifiedKits(before,after){
 const admitted=verifiedCatalogReadingRecords(after);
 return new Map([...admitted].filter(([key,row])=>row.kind==='KIT'&&after.get(key)!==before.get(key)&&!after.conflicts?.has(key)));
}
// Only an exact previously observed unapproved local model relation can
// upgrade a resolved generic draft. Never override a user-edited or approved
// relation, or apply to a different edition/occurrence/context.
export async function lateVerifiedKitDraftPlan({sections,before,after,terms,records,edition,scope,profile,blocked=()=>false,current=()=>true}){
 if(!scope||!current())return [];
 const fresh=newlyVerifiedKits(before,after),plan=[];
 for(const [section,entry] of sections.entries())for(const [unit,source] of (entry.lines??[]).entries()){
  const sku=skuOf(source),oldTarget=entry.result?.[unit],key=sku&&sku.toLowerCase(),fact=fresh.get(key);
  if(!fact||entry.unresolved?.[unit]!==false||!untypedTarget(oldTarget,sku)||blocked({section,unit,source}))continue;
  const target=readScopedVerifiedCatalogueLabel(source,terms);
  if(!target||target===oldTarget||!printedNumericInvariant(source,target).exact)continue;
  const candidates=records.filter(r=>r.kind==='local-observed-v1'&&r.status==='draft'&&r.origin==='model'&&r.area==='body'&&r.sourceOnly===true&&r.edition===edition&&r.scope===scope&&r.profile===profile&&r.occurrence?.page===section+1&&r.occurrence?.ordinal===unit&&r.occurrence?.outputOrdinal===unit&&r.source===source&&r.target===oldTarget);
  if(candidates.length!==1||!await localObservedDraftRecordCurrent(candidates[0])||!current())continue;
  plan.push({section,unit,source,oldTarget,target,entry,record:candidates[0],sourceRecordSHA:fact.sourceRecordSHA});
 }
 return current()?plan:[];
}
// The existing history/repeat guard remains closed unless all changes are
// these newly verified kit identities and every affected printed owner is
// already canonical. Unknown prose, other figures, previous conflicts, or
// any unresolved source retains mixed status.
export function kitCatalogueCurrentForHistory({sections,images=[],before,after,terms}){
 const fresh=newlyVerifiedKits(before,after);
 if(!fresh.size||[...before].some(([k,v])=>after.get(k)!==v)||[...after].some(([k,v])=>v!==before.get(k)&&!fresh.has(k))||
   JSON.stringify([...(before.conflicts??[])].sort())!==JSON.stringify([...(after.conflicts??[])].sort()))return false;
 const contains=(text,key)=>typeof text==='string'&&new RegExp('(?<![A-Z0-9-])'+key+'(?![A-Z0-9-])','iu').test(text);
 for(const key of fresh.keys()){
  let seen=false;
  for(const entry of sections)for(const [unit,source] of (entry.lines??[]).entries()){
   if(!contains(source,key))continue;
   const sku=skuOf(source),target=entry.result?.[unit];
   if(entry.unresolved?.[unit]!==false)return false;
   if(sku?.toLowerCase()===key){if(readScopedVerifiedCatalogueLabel(source,terms)!==target)return false;seen=true;continue;}
   const part=source.trim().match(/^(?:Part (?:Number|No\.?)|P\/N)\s*[:：]\s*([A-Z][A-Z0-9-]{1,24})$/iu);
   if(part?.[1].toLowerCase()!==key||target!=='料號：'+part[1])return false;
  }
  if(!seen||images.some(entry=>entry.lines?.some(source=>contains(source,key))))return false;
 }
 return true;
}

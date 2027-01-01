// Current exact source reproof from a changed neighboring logical grouping.
// The historical role/target stays immutable; this is not a general fuzzy
// heading lookup or new paint authority. Only recorded public-source owners.
import pack from './reviewed-current-closed-label-aliases.json' with {type:'json'};
import {nativeItemOwnershipForPage} from './native-item-ownership.mjs';
import {boundedSourceSHA256} from './bounded-source-sha.mjs';
const key=(r,context)=>[r.edition,r.page,r.ordinal,r.contextSHA,context].join(':');
const memberSHA=o=>o&&boundedSourceSHA256(JSON.stringify([o.ordinal,o.sourceSHA,o.indices]));
const aliases=new Map(pack.aliases.map(a=>[key({...a,contextSHA:a.priorContextSHA},a.contextSHA),Object.freeze(a)]));
export function proveCurrentClosedLabelAlias(record,doc,unit,contextSHA){
 try{
  const explicit=['typed-role-verified','context-verified-relation','page-local-context-verified','verified-relation','named-header-verified','typed-label-verified'].includes(record?.state);
  if(!explicit||doc?.fileDigest!==record.edition)return null;
  const alias=aliases.get(key(record,contextSHA));
  // A non-label role requires its exact persisted state, role and physical
  // member geometry; old closed labels retain their original narrower proof.
  // The actual lookup still runs the deterministic source/context relation
  // before admitting a target, even when the context alias is current.
  const strict=alias?.state!==undefined;
  if(!alias||alias.role!==undefined&&alias.role!==record.role||strict&&(alias.state!==record.state||alias.role!==record.role||typeof alias.ownerGeometrySHA!=='string')||!strict&&record.state!=='typed-label-verified'||!['sourceSHA','targetSHA','sourceNativeSHA','sourceGeometrySHA','nativeAnchorSHA'].every(k=>alias[k]===record[k]))return null;
  const section=doc.sections[record.page-1],owner=nativeItemOwnershipForPage(section)?.rows[record.ordinal-1];
  if(!owner||owner.role!=='native-extraction-source-items-only'||owner.sourceSHA!==record.sourceSHA||memberSHA(owner)!==alias.ownerMemberSHA||alias.ownerGeometrySHA!==undefined&&owner.geometrySHA!==alias.ownerGeometrySHA)return null;
  let live=true;const current=()=>{try{return live=live&&doc.fileDigest===record.edition&&doc.sections[record.page-1]===section&&section.units[record.ordinal-1]===unit&&unit.orig===unit.text&&boundedSourceSHA256(unit.orig)===record.sourceSHA&&memberSHA(nativeItemOwnershipForPage(section)?.rows[record.ordinal-1])===alias.ownerMemberSHA&&(alias.ownerGeometrySHA===undefined||nativeItemOwnershipForPage(section)?.rows[record.ordinal-1]?.geometrySHA===alias.ownerGeometrySHA);}catch{return live=false;}};
  return current()?Object.freeze({contextSHA,reviewEvidenceSHA:boundedSourceSHA256(JSON.stringify([record.reviewEvidenceSHA,alias])),current,automaticStore:false,paintAuthority:false}):null;
 }catch{return null;}
}

import {readPublisherSplitCaptionRole} from './publisher-figure-caption-relations.mjs';
import {readApprovedDomainRelation} from './approved-domain-relations.mjs';
import {reviewedNativeCompleteGroupTarget,nativeSemanticGroupCurrent,captureReviewedNoteUserKeyPolicy} from './source-semantic-group.mjs';
import {nativeItemOwnershipForDocument} from './native-item-ownership.mjs';
import {nativeRaisedDegreeGroups, nativeRaisedDegreeGroupsForDocument} from './native-raised-degree-groups.mjs';
import {boundedSourceSHA256 as sha} from './bounded-source-sha.mjs';
import {printedNumericInvariant} from './printed-literal-policy.mjs';
import {translationIssues} from './translation-quality.mjs';
import {admitsDomainSentence} from './domain-candidate-admission.mjs';
// Existing publisher split caption fragments have context-bound meanings;
// they are not independently complete and must not veto the exact current
// approved whole caption. No arbitrary established member may use this role.
const genuineCaptionGroups=new WeakSet(),fragmentMembers=new WeakMap();
import {renderText} from './core.mjs';
export function hasClosedPublisherCaptionSource(section){try{const lines=section.units.map(u=>u.text);return nativeRaisedDegreeGroups(section).length>0||lines.some((_,i)=>!!readPublisherSplitCaptionRole(lines,i))||sha(lines.slice(9,14).join(' '))==='22623f38ad925d8f019cd76221c054e1f577ed335683721c3be3b1c3bb5a814b'||sha(lines.slice(17,20).join(' '))==='db98199da8c2c3117e3ae156af27980001427025a3bfc19294775dede7a03ce6';}catch{return false;}}
export function prepareClosedPublisherCaptionGroup({doc,group,context,current}={}){
 try{
  if(typeof current!=='function'||current()!==true||group?.role!=='native-reviewed-complete-reading'||group.members?.length!==3)return null;
  const prior=reviewedNativeCompleteGroupTarget(group,doc),page=group.members[0].page,first=group.members[0].ordinal,section=doc.sections[page-1],units=section.units,lines=units.map(u=>u.text);
  if(!prior?.legacyCompleteRole||!prior.current()||context.nativeDocumentRef!==doc||context.nativeSectionRef!==section||context.nativePageUnits!==units||context.documentDigest!==doc.fileDigest||!Array.isArray(context.nativePageLines)||context.nativePageLines.length!==lines.length||context.nativePageLines.some((v,i)=>v!==lines[i])||!group.members.every((m,i)=>m.page===page&&m.ordinal===first+i))return null;
  const role=readPublisherSplitCaptionRole(lines,first);
  if(!role||role.source!==group.source||prior.source!==group.source||sha(prior.text)!==prior.reading.targetSHA||!printedNumericInvariant(group.source,prior.text).exact||translationIssues(group.source,prior.text,true).length||!admitsDomainSentence(group.source,prior.text))return null;
  const ordinals=[...role.members,role.following],refs=ordinals.map(i=>units[i]),owner=()=>nativeItemOwnershipForDocument(doc,page);
  const own=owner(),rows=ordinals.map(i=>own?.rows[i]);if(rows.some((r,i)=>r?.role!=='native-extraction-source-items-only'||r.sourceSHA!==sha(lines[ordinals[i]]))||new Set(rows.flatMap(r=>r.indices)).size!==rows.flatMap(r=>r.indices).length)return null;
  const ownerStamp=JSON.stringify(rows),stamp=JSON.stringify(lines),matches=()=>role.members.every((i,k)=>readApprovedDomainRelation(units[i].text,lines,context)===role.targets[k]);
  let valid=true;const live=()=>{if(!valid)return false;try{
   const own=owner();return valid=current()===true&&prior.current()&&doc.sections[page-1]===section&&section.units===units&&ordinals.every((i,k)=>units[i]===refs[k])&&JSON.stringify(units.map(u=>u.text))===stamp&&JSON.stringify(ordinals.map(i=>own?.rows[i]))===ownerStamp&&matches();
  }catch{return valid=false;}};
  if(!live())return null;const proof=Object.freeze({group,units:Object.freeze(role.members.map(i=>units[i])),targets:role.targets,current:live});genuineCaptionGroups.add(proof);return proof;
 }catch{return null;}
}
export function closedPublisherCaptionMember(proof,unit){
 try{return genuineCaptionGroups.has(proof)&&proof.current()&&(fragmentMembers.get(proof)??proof.units).includes(unit);}catch{return false;}
}

// The verified degree mark, unit suffix and dependent consequent are the
// exact already-established fragments, not separate complete sentences.
// The whole role is independently bound by the reviewed source registry;
// no arbitrary source/target, provider or old saved target can mint it.
export async function prepareReviewedClosedFragmentGroup({doc,group,context,terms,current}={}){
 try{
  const prior=reviewedNativeCompleteGroupTarget(group,doc);
  // Exact informational NOTE has a separately rendered dependent label.
  // It may participate only when its genuine current canonical target is
  // identical to the complete reviewed target prefix. No user override,
  // historical placed label or other established row is displaced.
  if(prior?.reading?.sourceSHA==='eb8f567aa74c10ca53110a6b925e5489d3fed4b345d1353e3c2f1a15a9e0abba'){
   if(prior.reading.targetSHA!=='931bfa4a1e6435f67b5b4e3d9e194ec14c48d53db16c67ae402f06c795985cf0'||!prior.text.startsWith('備註：')||!prior.current()||typeof current!=='function'||!current()||!(terms instanceof Map)||group.members.length!==3)return null;
   const section=doc.sections[group.members[0].page-1],units=group.members.map(m=>section.units[m.ordinal]),label=units[0],stamp=JSON.stringify([...terms]),noteUserCurrent=captureReviewedNoteUserKeyPolicy(terms,prior.source);if(!noteUserCurrent)return null;
   if(label?.text!=='NOTE:'||context?.nativeDocumentRef!==doc||context.nativeSectionRef!==section||context.nativePageUnits!==section.units||context.documentDigest!==doc.fileDigest||!Array.isArray(context.nativePageLines)||context.nativePageLines.length!==section.units.length||context.nativePageLines.some((x,i)=>x!==section.units[i].text))return null;
   let valid=true;const live=()=>{if(!valid)return false;try{return valid=current()&&prior.current()&&nativeSemanticGroupCurrent(group,doc)&&JSON.stringify([...terms])===stamp&&noteUserCurrent()&&group.members.every((m,i)=>doc.sections[m.page-1]===section&&section.units[m.ordinal]===units[i])&&label.text==='NOTE:';}catch{return valid=false;}};
   if(!live())return null;
   const draft=await renderText(label.text,terms,()=>{throw Error('Dependent NOTE label cannot infer');},{...context,sourceOrdinal:group.members[0].ordinal,verifiedFailedAnchorRetry:null,contextualRetry:null});
   if(!live()||draft?.text!=='備註：'||draft.review||draft.untranslated||draft.caution||draft.issue||!prior.text.startsWith(draft.text))return null;
   const proof=Object.freeze({group,units:Object.freeze([label]),targets:Object.freeze([draft.text]),current:live});genuineCaptionGroups.add(proof);return proof;
  }
  // The newly authorized fragment readings must not split the original
  // compound duration + publisher technique into three separate meanings.
  // Bind only the independently authenticated complete source and current
  // exact dependent targets; a different source or user choice stays out.
  if(prior?.closedFragmentRole==='duration-label-v1'){
   if(typeof current!=='function'||!current()||!prior.current()||!(terms instanceof Map)||group.members.length!==3)return null;
   const page=group.members[0].page,section=doc.sections[page-1],units=group.members.map(m=>section.units[m.ordinal]),sources=units.map(u=>u.text),stamp=JSON.stringify([...terms]),userKeys=terms.userKeys,conflicts=terms.conflicts;
   const activeKeys=()=>JSON.stringify([...(userKeys??[]),...(conflicts??[])]),keyStamp=activeKeys();
   if([...(userKeys??[]),...(conflicts??[])].some(k=>typeof k!=='string'||prior.source.toLowerCase().includes(k.toLowerCase())))return null;
   if(context?.nativeDocumentRef!==doc||context.nativeSectionRef!==section||context.nativePageUnits!==section.units||context.documentDigest!==doc.fileDigest||!Array.isArray(context.nativePageLines)||context.nativePageLines.length!==section.units.length||context.nativePageLines.some((x,i)=>x!==section.units[i].text))return null;
   let valid=true;const live=()=>{if(!valid)return false;try{return valid=current()&&prior.current()&&nativeSemanticGroupCurrent(group,doc)&&JSON.stringify([...terms])===stamp&&terms.userKeys===userKeys&&terms.conflicts===conflicts&&activeKeys()===keyStamp&&group.members.every((m,i)=>doc.sections[m.page-1]===section&&section.units[m.ordinal]===units[i]&&units[i].text===sources[i]);}catch{return valid=false;}};
   const hashes=['75c1e5a1bab12caf5657cba676df2ea329d0a2b1f30f37fd7b47b75a4df8589d','b1c27820fec23edbd70cecde2f968ad3f392c5be332a7606c7ea8d9fa75c846f','03839c129b51e66b0e801bb3b5af0710c58fcc5600dbdabb1b8f43857b15ab36'],targets=[];
   for(const [i,unit] of units.entries()){
    if(!live())return null;
    const draft=await renderText(unit.text,terms,()=>{throw Error('Dependent duration fragment cannot infer');},{...context,sourceOrdinal:group.members[i].ordinal,verifiedFailedAnchorRetry:null,contextualRetry:null});
    if(!live()||draft?.sourceOnlyCandidate!==true||!['unique-approved-technical-sense','exact-source-origin'].includes(draft.positiveApprovedSense)||draft.untranslated||draft.issue||sha(draft.text)!==hashes[i])return null;
    targets.push(draft.text);
   }
   const proof=Object.freeze({group,units:Object.freeze(units),targets:Object.freeze(targets),closedFragmentRole:prior.closedFragmentRole,current:live});genuineCaptionGroups.add(proof);fragmentMembers.set(proof,Object.freeze(units));return proof;
  }
  if(prior?.closedFragmentRole==='raised-celsius-native-v1'){
   if(prior.joinedNativeAliasRole!=='raised-celsius-native-v1'||typeof current!=='function'||current()!==true||!prior.current()||!(terms instanceof Map)||![3,4].includes(group.members.length))return null;
   const page=group.members[0].page,section=doc.sections[page-1],units=group.members.map(m=>section.units[m.ordinal]),lines=section.units.map(u=>u.text),stamp=JSON.stringify([...terms]);
   if(context?.nativeDocumentRef!==doc||context.nativeSectionRef!==section||context.nativePageUnits!==section.units||context.documentDigest!==doc.fileDigest||!Array.isArray(context.nativePageLines)||context.nativePageLines.length!==lines.length||context.nativePageLines.some((x,i)=>x!==lines[i]))return null;
   const candidates=nativeRaisedDegreeGroupsForDocument(doc,page-1).filter(x=>x.role==='raised-celsius-unit'&&x.raisedOrdinal===group.members[1].ordinal&&x.memberOrdinals.length===3&&x.memberOrdinals.every((n,k)=>n===group.members[k].ordinal));
   if(candidates.length!==1||units[1]?.text!=='o')return null;
   const role=candidates[0],targets=[],hashes=prior.dependentFragmentTargetSHAs;
   if(!Array.isArray(hashes)||!Object.isFrozen(hashes)||hashes.length!==units.length||hashes.some(h=>typeof h!=='string'||!/^[a-f0-9]{64}$/u.test(h))||hashes[1]!==sha('°'))return null;
   let valid=true;const live=()=>{if(!valid)return false;try{return valid=current()&&prior.current()&&nativeSemanticGroupCurrent(group,doc)&&JSON.stringify([...terms])===stamp&&nativeRaisedDegreeGroupsForDocument(doc,page-1).includes(role)&&group.members.every((m,i)=>doc.sections[m.page-1]===section&&section.units[m.ordinal]===units[i]&&units[i].text===lines[m.ordinal]);}catch{return valid=false;}};
   if(!live())return null;
   // This is the exact independently reviewed degree-dependent chain:
   // each currently established fragment is re-rendered without inference.
   // The approved whole target replaces only this exact chain, never an
   // arbitrary neighbouring sentence or independently corrected target.
   for(const [i,unit] of units.entries()){
    if(!live())return null;
    const draft=await renderText(unit.text,terms,()=>{throw Error('Dependent degree fragment cannot infer');},{...context,sourceOrdinal:group.members[i].ordinal,verifiedFailedAnchorRetry:null,contextualRetry:null});
    if(!live()||draft?.verifiedProcedure!==true||draft.untranslated||draft.review||draft.issue||typeof draft.text!=='string'||sha(draft.text)!==hashes[i])return null;
    targets.push(draft.text);
   }
   const proof=Object.freeze({group,units:Object.freeze(units),targets:Object.freeze(targets),closedFragmentRole:prior.closedFragmentRole,current:live});genuineCaptionGroups.add(proof);fragmentMembers.set(proof,Object.freeze(units));return proof;
  }
  if(prior?.closedFragmentRole!=='raised-degree-procedure-v1'||typeof current!=='function'||!current()||!prior.current()||!(terms instanceof Map)||group.members.length!==5)return null;
  const section=doc.sections[group.members[0].page-1],units=group.members.map(m=>section.units[m.ordinal]),sources=units.map(u=>u.text),targets=[null,null],stamp=JSON.stringify([...terms]);
  let valid=true;const live=()=>{if(!valid)return false;try{return valid=current()&&prior.current()&&JSON.stringify([...terms])===stamp&&group.members.every((m,i)=>doc.sections[m.page-1]===section&&section.units[m.ordinal]===units[i]&&units[i].text===sources[i]);}catch{return valid=false;}};
  const hashes=['1ee6c7edad9ee3b7ce8c5acfd82e52ab6afad2c5178539e7ce49760567494905','9e3b328837aaf2c45ddafdbca2d92ec5e847e34d9fde7885135fec729042bce1','7198cfde84762a6802e8ebdb46460f904eb036d5503548d3362f9a7b4506387f'];
  for(let i=2;i<5;i++){if(!live())return null;const draft=await renderText(sources[i],terms,()=>{throw Error('closed fragment cannot infer');},{...context,sourceOrdinal:group.members[i].ordinal,verifiedFailedAnchorRetry:null,contextualRetry:null});if(!live()||draft?.verifiedProcedure!==true||draft.untranslated||sha(draft.text)!==hashes[i-2])return null;targets.push(draft.text);}
  if(!live())return null;const proof=Object.freeze({group,units:Object.freeze(units),targets:Object.freeze(targets),closedFragmentRole:prior.closedFragmentRole,current:live});genuineCaptionGroups.add(proof);fragmentMembers.set(proof,Object.freeze(units.slice(2)));return proof;
 }catch{return null;}
}

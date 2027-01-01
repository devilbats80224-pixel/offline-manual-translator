// Current app body -> exact native damaged carrier. This first host lane
// accepts only the complete selected paint-owner set it independently
// proves. Competing artwork/owner groups are not overwritten or dropped.
import {readSplitClipNativeInput} from './native-split-clip-runtime.mjs';
import {reviewedLogicalRoleProjection} from './logical-role-source.mjs';
import {nativeItemOwnershipForDocument} from './native-item-ownership.mjs';
import {boundedSourceSHA256 as sha} from './bounded-source-sha.mjs';
import {readAcceptedPageAssociation,readPositiveApprovedSense} from './reviewed-accepted-page-associations.mjs';
import {readNativeMainBodyProjection} from './native-main-body-projection.mjs';
import {captureNativeReviewedDamagedPhysicalIntent,prepareNativeReviewedDamagedPhysicalSource,deriveNativeReviewedDamagedPhysicalSubset} from './native-reviewed-damaged-physical-source.mjs';
import {prepareReviewedLogicalRolePageOmission,prepareBoundedReviewedDamagedNeighbourVisibility,prepareReviewedDamagedOrdinaryCombinedOmission} from './native-logical-role-page-omission.mjs';
import {prepareReviewedDamagedLogicalRolePreview,readReviewedDamagedLogicalRolePreviewHost,prepareReviewedDamagedLogicalRoleCarrier,readReviewedDamagedLogicalRoleHost,verifyReviewedDamagedLogicalRoleCarrierPreview,verifyReviewedDamagedLogicalRoleVisiblePreview,verifyReviewedDamagedLogicalRoleCarrierReopen} from './native-logical-role-physical-candidate.mjs';
import {prepareReviewedSingletonHostRasterContext} from './pdf-native-display-replacement.mjs';
import {denseOwnDataArray} from './source-graphic-inventory.mjs';
import {reviewedFixedBytes,copyReviewedFixedBytes,equalReviewedFixedBytes} from './native-reviewed-fixed-bytes.mjs';
const registrations=new WeakMap(),preparedHosts=new WeakMap(),preparedPreviews=new WeakMap(),preparedCollections=new WeakMap(),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const own=(o,k,optional=false)=>{const d=Object.getOwnPropertyDescriptor(o,k);if(!d&&optional&&!Reflect.has(o,k))return undefined;if(!d||!Object.hasOwn(d,'value'))throw Error('host-own-data');return d.value;};
const exactArray=a=>Array.isArray(a)&&Object.getPrototypeOf(a)===Array.prototype&&denseOwnDataArray(a)&&Reflect.ownKeys(a).length===a.length+1;
const snapshotArray=a=>{if(!exactArray(a))throw Error('host-array');return Array.prototype.slice.call(a);};
const arrayCurrent=(a,b)=>exactArray(a)&&a.length===b.length&&b.every((v,i)=>a[i]===v);
function snapshotRegistration(doc,body,view){
 const sections=own(doc,'sections'),sectionRefs=snapshotArray(sections),label=own(body,'label'),matches=sectionRefs.filter(s=>own(s,'label')===label);
 if(matches.length!==1)return null;const section=matches[0],page=own(section,'p'),edition=own(doc,'fileDigest');
 if(!Number.isSafeInteger(page)||sections[page-1]!==section)return null;
 const units=own(section,'units'),unitRefs=snapshotArray(units),lines=own(body,'lines'),raw=own(body,'result'),unresolved=own(body,'unresolved'),lineCopy=snapshotArray(lines),rawCopy=snapshotArray(raw),unresolvedCopy=snapshotArray(unresolved);
 const groups=own(view,'splitGroups'),groupRefs=snapshotArray(groups),ordinaryGroups=own(view,'groups'),ordinaryRefs=snapshotArray(ordinaryGroups),target=own(view,'result'),targets=snapshotArray(target);
 if(ordinaryRefs.length||!groupRefs.length||unitRefs.length!==lineCopy.length||rawCopy.length!==lineCopy.length||unresolvedCopy.length!==lineCopy.length||targets.length!==lineCopy.length)return null;
 const records=groupRefs.map(g=>{const retained=own(g,'retainedReadingOnly',true)===true;const members=own(g,'members'),memberRefs=snapshotArray(members);if(memberRefs.length!==1)throw Error('host-member');const m=memberRefs[0],ordinal=own(m,'ordinal')-1;if(own(m,'page')!==page||!Number.isSafeInteger(ordinal)||ordinal<0||ordinal>=units.length)throw Error('host-member');
  const sourceSHA=own(g,'sourceSHA'),targetSHA=own(g,'targetSHA'),originalSHA=own(m,'originalSourceSHA'),logicalSHA=own(m,'logicalSourceSHA');
  // A retained reading stays reading-only. An independently exact current
  // source-qualified singleton may only enter the existing physical proof;
  // neither the association nor registration authorizes paint or Save.
  if(retained){
   const u=units[ordinal],source=own(u,'orig'),text=targets[ordinal],scope={edition,page,kind:'body'};
   if(readNativeMainBodyProjection(view,doc,body)!==view||typeof source!=='string'||!source.includes('�')||own(u,'text')!==source||own(u,'tr',true)||lineCopy[ordinal]!==source||rawCopy[ordinal]!==source||unresolvedCopy[ordinal]!==true||unitRefs.filter(x=>own(x,'orig')===source).length!==1||sha(source)!==originalSHA||sourceSHA!==logicalSHA||sha(text)!==targetSHA)throw Error('host-reading-only');
   const exact=readAcceptedPageAssociation({...scope,source}),positive=readPositiveApprovedSense(source,scope);
   if(!exact||positive?.scope!=='exact-source-origin'||exact.sourceSHA!==originalSHA||exact.targetSHA!==targetSHA||exact.translation!==text||positive.targetSHA!==targetSHA||positive.translation!==text)throw Error('host-reading-only');
  }
  return {g,members,memberRefs,m,ordinal,retained,sourceSHA,targetSHA,originalSHA,logicalSHA};});
 const ordinals=records.map(r=>r.ordinal).sort((a,b)=>a-b);if(new Set(ordinals).size!==ordinals.length)return null;
 const rowData=unitRefs.map(u=>{const boxes=own(u,'boxes'),boxRefs=snapshotArray(boxes),boxValues=boxRefs.map(b=>['x','y','w','h','noOverlay','text'].map(k=>own(b,k,true)));return {u,boxes,boxRefs,boxValues,orig:own(u,'orig'),text:own(u,'text'),tr:own(u,'tr',true)};});
 const structural=()=>{try{return own(doc,'sections')===sections&&own(doc,'fileDigest')===edition&&arrayCurrent(sections,sectionRefs)&&own(section,'p')===page&&own(section,'label')===label&&own(section,'units')===units&&arrayCurrent(units,unitRefs)&&own(body,'label')===label&&own(body,'lines')===lines&&own(body,'result')===raw&&own(body,'unresolved')===unresolved&&arrayCurrent(lines,lineCopy)&&arrayCurrent(raw,rawCopy)&&arrayCurrent(unresolved,unresolvedCopy)&&own(view,'groups')===ordinaryGroups&&arrayCurrent(ordinaryGroups,ordinaryRefs)&&own(view,'splitGroups')===groups&&arrayCurrent(groups,groupRefs)&&own(view,'result')===target&&arrayCurrent(target,targets)&&records.every(r=>(own(r.g,'retainedReadingOnly',true)===true)===r.retained&&own(r.g,'members')===r.members&&arrayCurrent(r.members,r.memberRefs)&&own(r.m,'page')===page&&own(r.m,'ordinal')===r.ordinal+1&&own(r.g,'sourceSHA')===r.sourceSHA&&own(r.g,'targetSHA')===r.targetSHA&&own(r.m,'originalSourceSHA')===r.originalSHA&&own(r.m,'logicalSourceSHA')===r.logicalSHA)&&rowData.every(r=>own(r.u,'orig')===r.orig&&own(r.u,'text')===r.text&&own(r.u,'tr',true)===r.tr&&own(r.u,'boxes')===r.boxes&&arrayCurrent(r.boxes,r.boxRefs)&&r.boxRefs.every((b,i)=>['x','y','w','h','noOverlay','text'].every((k,j)=>own(b,k,true)===r.boxValues[i][j])));}catch{return false;}};
 return {section,page,edition,ordinals,structural};
}

// Preview-only subset of the complete committed logical ledger. An existing
// separately reviewed bundled source group is retained, never promoted to paint.
// The selected main projection remains independently branded and the retained
// owner rows must also be current, disjoint native raw source members.
const previewSubsets=new WeakMap();
export function captureReviewedDamagedPreviewSubset({doc,body,view,records,current=()=>false}={}){
 try{
  if(typeof current!=='function'||!exactArray(records))return null;
  const snap=snapshotRegistration(doc,body,view);if(!snap||records.length<=snap.ordinals.length)return null;
  const refs=snapshotArray(records),selected=new Set(snap.ordinals),seen=new Set(),retained=new Set(),rows=[],ownerOrdinals=new Set();
  const structural=()=>snap.structural()&&arrayCurrent(records,refs)&&rows.every(r=>own(r.record,'page')===snap.page&&own(r.record,'ordinal')===r.ordinal&&own(r.record,'token')===r.token&&own(r.record,'source')===r.source&&own(r.record,'sourceSHA')===r.sourceSHA&&own(r.record,'logicalOwner',true)===r.logicalOwner&&(!r.reviewed||own(r.logicalOwner,'reviewed')===r.reviewed&&own(r.reviewed,'members')===r.members&&arrayCurrent(r.members,r.memberRefs)&&JSON.stringify(r.members)===r.memberStamp&&own(r.reviewed,'sourceSHA')===r.reviewedSourceSHA&&own(r.reviewed,'targetSHA')===r.reviewedTargetSHA&&own(r.reviewed,'text')===r.reviewedText&&own(r.logicalOwner,'current')===r.ownerCheck&&own(r.reviewed,'current')===r.reviewedCheck));
  const initialOwner=nativeItemOwnershipForDocument(doc,snap.page);if(!initialOwner||!structural())return null;
  const ownerStamps=new Map();
  for(const record of refs){
   const ordinal=own(record,'ordinal'),token=own(record,'token'),source=own(record,'source'),sourceSHA=own(record,'sourceSHA'),logicalOwner=own(record,'logicalOwner',true),u=snap.section.units[ordinal],owner=initialOwner.rows[ordinal];
   if(own(record,'page')!==snap.page||!Number.isSafeInteger(ordinal)||ordinal<0||seen.has(ordinal)||!u||!token||u.tr!==null||body.lines[ordinal]!==u.orig||body.result[ordinal]!==u.orig||body.unresolved[ordinal]!==true||owner?.role!=='native-extraction-source-items-only'||owner.sourceSHA!==sha(u.orig)||!owner.indices.length||owner.indices.some(n=>ownerOrdinals.has(n)))return null;
   for(const n of owner.indices)ownerOrdinals.add(n);seen.add(ordinal);ownerStamps.set(ordinal,JSON.stringify(owner));
   if(selected.has(ordinal)){if(logicalOwner)return null;rows.push({record,ordinal,token,source,sourceSHA,logicalOwner});}
   else {
    const reviewed=own(logicalOwner,'reviewed'),ownerCheck=own(logicalOwner,'current'),reviewedCheck=own(reviewed,'current');
    if(own(reviewed,'bundledReviewedReading')!==true||own(reviewed,'sourceOnly')!==true||own(reviewed,'paintAuthority')!==false||own(reviewed,'automaticStore')!==false||typeof ownerCheck!=='function'||typeof reviewedCheck!=='function')return null;
    const members=own(reviewed,'members'),memberRefs=snapshotArray(members);
    if(!memberRefs.length||memberRefs[0].page!==snap.page||memberRefs[0].ordinal!==ordinal||memberRefs[0].originalSourceSHA!==owner.sourceSHA||memberRefs[0].logicalSourceSHA!==sourceSHA)return null;
    rows.push({record,ordinal,token,source,sourceSHA,logicalOwner,reviewed,members,memberRefs,memberStamp:JSON.stringify(members),reviewedSourceSHA:own(reviewed,'sourceSHA'),reviewedTargetSHA:own(reviewed,'targetSHA'),reviewedText:own(reviewed,'text'),ownerCheck,reviewedCheck});
   }
  }
  // Retain every member of a separately approved logical group, not only
  // its first damaged row. An overlapping independent owner remains held.
  for(const r of rows.filter(v=>v.reviewed))for(const m of r.memberRefs){
   const i=m.ordinal,u=snap.section.units[i],o=initialOwner.rows[i];
   if(m.page!==snap.page||selected.has(i)||retained.has(i)||!u||u.orig!==u.text||sha(u.orig)!==m.originalSourceSHA||o?.role!=='native-extraction-source-items-only'||o.sourceSHA!==m.originalSourceSHA||!o.indices.length)return null;
   if(i!==r.ordinal&&(seen.has(i)||o.indices.some(n=>ownerOrdinals.has(n))))return null;
   for(const n of o.indices)ownerOrdinals.add(n);
   retained.add(i);ownerStamps.set(i,JSON.stringify(o));
  }
  if(snap.ordinals.some(i=>!seen.has(i))||!retained.size||!structural())return null;
  const ownerCurrent=()=>{const now=nativeItemOwnershipForDocument(doc,snap.page);return !!now&&[...ownerStamps].every(([i,stamp])=>JSON.stringify(now.rows[i])===stamp);};
  const sealed=()=>structural()&&ownerCurrent();let valid=true;
  const live=()=>{if(!valid)return false;try{
   if(!sealed()||current()!==true||!sealed()||readNativeMainBodyProjection(view,doc,body)!==view||!sealed())return valid=false;
   for(const r of rows){
    const unit=snap.section.units[r.ordinal],proof=readSplitClipNativeInput(r.token,doc,snap.page,unit);
    if(!proof||proof.kind!=='damaged-ligature'||proof.ordinal!==r.ordinal||proof.originalSourceSHA!==sha(unit.orig)||proof.source!==r.source||proof.sourceSHA!==r.sourceSHA||!sealed())return valid=false;
    if(!selected.has(r.ordinal)){
     const owner=r.logicalOwner,reviewed=owner.reviewed;
     if(owner.current()!==true||!sealed()||reviewed.current()!==true||!sealed())return valid=false;
     const exact=reviewedLogicalRoleProjection({doc,page:snap.page,unit,tokens:[{token:r.token,page:snap.page,unit}]});
     if(!exact||JSON.stringify(exact.members)!==r.memberStamp||exact.sourceSHA!==reviewed.sourceSHA||exact.targetSHA!==reviewed.targetSHA||exact.target!==reviewed.text||exact.role!==reviewed.reviewedLogicalRole||!sealed())return valid=false;
    }
   }
   return valid=sealed();
  }catch{return valid=false;}};
  if(!live())return null;
  const token=Object.freeze({page:snap.page,selected:Object.freeze(snap.ordinals.slice()),retained:Object.freeze([...retained].sort((a,b)=>a-b)),previewOnly:true,saveAuthority:false,current:live});
  previewSubsets.set(token,{doc,view,body,live});return token;
 }catch{return null;}
}
export function readReviewedDamagedPreviewSubset(token,doc,view){
 try{const r=previewSubsets.get(token);return r?.doc===doc&&r.view===view&&r.live()?token:null;}catch{return null;}
}

export function createReviewedDamagedHostCollection(){
 const pages=new Map();
 return Object.freeze({
  register(doc,body,view,readOrdinary){
   try{if(typeof readOrdinary!=='function')return false;
    const snap=snapshotRegistration(doc,body,view);if(!snap||!snap.structural()||readNativeMainBodyProjection(view,doc,body)!==view||!snap.structural())return false;
    const {section,page,ordinals}=snap,token=Object.freeze({});let valid=true;
    const current=()=>{try{return valid=valid&&pages.get(page)===token&&snap.structural()&&readNativeMainBodyProjection(view,doc,body)===view&&snap.structural();}catch{return valid=false;}};
    registrations.set(token,{doc,body,view,section,page,ordinals:Object.freeze(ordinals),readOrdinary,current});pages.set(page,token);return current();
   }catch{return false;}
  },
  currentView(doc,body,view){
   try{const section=snapshotArray(own(doc,'sections')).find(s=>own(s,'label')===own(body,'label')),token=pages.get(own(section,'p')),r=registrations.get(token);return r?.doc===doc&&r.body===body&&r.view===view&&r.current();}catch{return false;}
  },
  captureMany(doc,selection,cover,current){
   try{
    if(typeof current!=='function'||selection!==null&&(!Number.isSafeInteger(selection)||selection<1))return null;
    const sections=own(doc,'sections'),sectionRefs=snapshotArray(sections),selected=selection===null?sectionRefs.map((s,i)=>{if(own(s,'p')!==i+1)throw Error('host-page');return i+1;}):[selection];
    if(!selected.length||!sections[selected.at(-1)-1])return null;
    const coverSelection=own(cover,'selection'),coverPages=own(cover,'pages'),coverRefs=snapshotArray(coverPages),coverCurrent=own(cover,'current');
    if(coverSelection!==selection||typeof coverCurrent!=='function'||coverRefs.length<2)return null;
    const coverRows=coverRefs.map(v=>({entry:v,page:own(v,'page'),view:own(v,'view')}));
    if(coverRows.some((v,i)=>!selected.includes(v.page)||i&&coverRows[i-1].page>=v.page))return null;
    const registrationsForScope=()=>selected.map(p=>pages.get(p)).filter(t=>registrations.get(t)?.doc===doc);
    const tokens=registrationsForScope(),rows=tokens.map(t=>registrations.get(t));
    if(rows.length!==coverRows.length||rows.some((r,i)=>r.page!==coverRows[i].page||r.view!==coverRows[i].view))return null;
    const structural=()=>own(doc,'sections')===sections&&arrayCurrent(sections,sectionRefs)&&own(cover,'selection')===selection&&own(cover,'pages')===coverPages&&arrayCurrent(coverPages,coverRefs)&&own(cover,'current')===coverCurrent&&coverRows.every(r=>own(r.entry,'page')===r.page&&own(r.entry,'view')===r.view)&&same(registrationsForScope().map(t=>registrations.get(t).page),rows.map(r=>r.page))&&registrationsForScope().every((t,i)=>t===tokens[i]);
    let valid=true;const live=()=>{try{return valid=valid&&structural()&&rows.every(r=>r.current())&&current()===true&&coverCurrent()===true&&rows.every(r=>r.current())&&structural();}catch{return valid=false;}};
    if(!live())return null;
    // The selected page ledger is sealed here, before any candidate is made.
    // No caller subset or replay can become the complete collection.
    const scope=Object.freeze(rows.map(r=>Object.freeze({page:r.page,ordinals:r.ordinals})));let used=false;
    return Object.freeze({pages:scope,current:live,prepare:async options=>{
     if(used)return null;used=true;return prepareHostCollection(doc,rows,scope,live,options);
    }});
   }catch{return null;}
  },
  capture(doc,selected,current){
   try{if(typeof current!=='function')return null;const requested=snapshotArray(selected);if(requested.some(p=>!Number.isSafeInteger(p)||p<1)||new Set(requested).size!==requested.length)return null;
    const found=requested.map(p=>pages.get(p)).filter(t=>registrations.get(t)?.doc===doc);
    if(found.length!==1)return null;const token=found[0],r=registrations.get(token);let valid=true;
    const selectedCurrent=()=>arrayCurrent(selected,requested)&&requested.every(p=>p!==r.page||pages.get(p)===token);
    const live=()=>{try{return valid=valid&&selectedCurrent()&&r.current()&&current()===true&&r.current()&&selectedCurrent();}catch{return valid=false;}};
    const matchesCover=cover=>{try{const p=own(cover,'page'),v=own(cover,'view'),check=own(cover,'current');return p===r.page&&v===r.view&&typeof check==='function'&&live()&&check()===true&&own(cover,'page')===p&&own(cover,'view')===v&&own(cover,'current')===check&&live();}catch{return false;}};
    return live()?Object.freeze({page:r.page,ordinals:Object.freeze(r.ordinals.slice()),matchesCover,current:live,prepare:options=>prepareHost(r,live,options),preparePreview:options=>prepareRetainedHostPreview(r,live,options)}):null;
   }catch{return null;}
  }
 });
}
// A single independently verified visible cohort may exclude a precisely
// identified held owner, keeping that original owner as a protected region.
// Never retry an unknown/global/current failure, and never drop a member
// unless the already-current source/omission transaction named that owner.
// Exact private Preview source fence owned by its outer retained transaction.
// The inner host may reuse only this literal current/source/seal identity;
// its own ordinals/document checks still bracket the actual callback.
const retainedPreviewSourceLeases=new WeakMap();
function retainedPreviewSourceCurrent(source,seal,requested,sourceSha,signal,current){
 let valid=true;const live=()=>{try{return valid=valid&&!signal?.aborted&&arrayCurrent(requested,[])&&equalReviewedFixedBytes(source,seal)&&current()===true&&arrayCurrent(requested,[])&&equalReviewedFixedBytes(source,seal);}catch{return valid=false;}};
 retainedPreviewSourceLeases.set(live,{source,seal,sourceSha});return live;
}
function reviewedHostSourceCurrent({source,sourceSha,sourceSeal,doc,requested,selected,signal,current,previewOnly}){
 const lease=previewOnly===true?retainedPreviewSourceLeases.get(current):null;
 const shared=lease?.source===source&&lease.seal===sourceSeal&&lease.sourceSha===sourceSha;
 let valid=true;const structural=()=>arrayCurrent(requested,selected)&&(shared||equalReviewedFixedBytes(source,sourceSeal))&&own(doc,'fileDigest')===sourceSha;
 return ()=>{try{return valid=valid&&!signal?.aborted&&structural()&&current()===true&&structural();}catch{return valid=false;}};
}
async function prepareRetainedHostPreview(r,current,options={}){
 try{
  const {source,sourceSha,ordinaryOrdinals,signal}=options;
  if(!reviewedFixedBytes(source)||sourceSha!==own(r.doc,'fileDigest')||!exactArray(ordinaryOrdinals)||ordinaryOrdinals.length)return null;
  const all=r.ordinals,seal=copyReviewedFixedBytes(source),requested=ordinaryOrdinals;
  const live=retainedPreviewSourceCurrent(source,seal,requested,sourceSha,signal,current);
  let selected=all;
  while(selected.length&&live()){
   let hold=null;
   const onOwnerHold=(stage,ordinal)=>{
    if((stage==='source-geometry-protected-conflict'||stage==='omission-line-unique-show')&&Number.isSafeInteger(ordinal)&&selected.includes(ordinal)&&hold===null)hold={stage,ordinal};
    else hold=false;
   };
   const prepared=await prepareHost({...r,ordinals:selected},live,{...options,onOwnerHold},seal,true);
   if(prepared?.current()&&live()){
    const actual=prepared.host.binding.ordinals,internalHeld=prepared.heldOrdinals??[];
    if(!same([...actual,...internalHeld].sort((a,b)=>a-b),selected)||actual.some(n=>internalHeld.includes(n)))return null;
    const heldOrdinals=all.filter(i=>!actual.includes(i));
    if(!heldOrdinals.length)return prepared;
    const brand=preparedPreviews.get(prepared);if(!brand)return null;
    const result=Object.freeze({...prepared,heldOrdinals:Object.freeze(heldOrdinals)});preparedPreviews.set(result,brand);return result;
   }
   if(!hold||!live())return null;
   const next=Object.freeze(selected.filter(i=>i!==hold.ordinal));if(next.length!==selected.length-1)return null;
   try{options.onStage?.('host-owner-retained');}catch{}
   if(!live())return null;selected=next;
  }
  return null;
 }catch{return null;}
}
async function prepareHost(r,current,{source,sourceSha,ordinaryOrdinals,open,OPS,createCanvas,signal,onStage,onOwnerHold,displayScale=1}={},sharedSourceSeal=null,previewOnly=false){
 const note=(stage,detail)=>{if(previewOnly)try{onStage?.(stage,detail);}catch{}};
 const hold=(stage,ordinal)=>{if(previewOnly){try{onOwnerHold?.(stage,ordinal);}catch{}note(stage);}return null;};
 const report=(stage,ordinal)=>{if(previewOnly){try{onOwnerHold?.(stage,ordinal);}catch{}note(stage);}};
 try{
  if(!reviewedFixedBytes(source)||sourceSha!==own(r.doc,'fileDigest')||!exactArray(ordinaryOrdinals))return hold('host-input-held');
  const sourceSeal=sharedSourceSeal??copyReviewedFixedBytes(source),requested=ordinaryOrdinals,selected=Object.freeze(snapshotArray(requested));
  if(selected.some((i,n)=>!Number.isSafeInteger(i)||i<0||i>=r.section.units.length||n>0&&selected[n-1]>=i))return hold('host-input-held');
  const ordinary=selected.map(i=>r.section.units[i]);if(ordinary.some((u,i)=>!u||r.ordinals.includes(selected[i])||u.tr===null||typeof u.tr!=='string'||u.tr===u.orig||r.body.lines[selected[i]]!==u.orig||r.body.result[selected[i]]!==u.tr||r.body.unresolved?.[selected[i]]===true))return hold('host-input-held');
  const live=reviewedHostSourceCurrent({source,sourceSha,sourceSeal,doc:r.doc,requested,selected,signal,current,previewOnly});
  if(!live())return hold('host-current-held');ordinaryOrdinals=selected;
  note("host-intent-start");const intent=captureNativeReviewedDamagedPhysicalIntent({doc:r.doc,body:r.body,view:r.view,ordinals:r.ordinals,current:live,...(previewOnly?{onHold:report}:{})});
  note('host-intent-end');if(!intent){note('host-intent-held');return null;}note('host-source-start');const proof=await prepareNativeReviewedDamagedPhysicalSource({intent,source,open,OPS,current:live,...(previewOnly?{onHold:report,reuseOriginalInspection:true}:{})});note('host-source-end');if(!proof){note('host-source-held');return null;}if(!live())return hold('host-current-held');
  note('host-omission-start');let omission=await prepareReviewedLogicalRolePageOmission({source,sourceSha,pageNumber:r.page,ordinals:r.ordinals,open,OPS,current:live,reviewedDamagedSource:proof,reviewedDamagedIntent:intent,...(previewOnly?{onHold:report,onStage:note}:{})});note('host-omission-end');if(!omission){note('host-omission-held');return null;}if(!live())return hold('host-current-held');
  if(ordinary.length){
   // Each ordinary row has its own current source-qualified receipt.
   // Collect the exact complete cohort before one original/clean operator
   // proof and one combined omission; no owner-count gate or first-row-only.
   const ordinaryPairs=[],targets=[];
   for(const u of ordinary){
    const target=u.tr,pair=await r.readOrdinary(u,live);if(!pair||pair.target!==target||u.tr!==target||!live())return null;
    ordinaryPairs.push(Object.freeze({receipt:pair.receipt,unit:u,target,terms:pair.terms}));
    targets.push(...u.boxes.map(b=>({scope:[b.x,b.y-b.h*.22,b.x+b.w,b.y+b.h],original:u.boxes.length===1?u.orig:b.text})));
   }
   const args={damagedOmission:omission,original:source,pageNumber:r.page,targets,open,OPS,current:live};
   const neighbour=await prepareBoundedReviewedDamagedNeighbourVisibility({...args,source,sourceSha});if(!neighbour||!live())return null;
   const cleanNeighbour=await prepareBoundedReviewedDamagedNeighbourVisibility({...args,source:omission.bytes,sourceSha:omission.binding.sha});if(!cleanNeighbour||!live())return null;
   omission=await prepareReviewedDamagedOrdinaryCombinedOmission({damagedOmission:omission,original:source,neighbour,cleanNeighbour,ordinaryPairs:Object.freeze(ordinaryPairs),doc:r.doc,open,OPS,current:live});if(!omission||!live())return null;
  }
  let styleHeld=null,chosen=r.ordinals,heldOrdinals=[];
  const prepareCarrier=()=> (previewOnly?prepareReviewedDamagedLogicalRolePreview:prepareReviewedDamagedLogicalRoleCarrier)({source,omission,open,OPS,createCanvas,signal,onStage,...(previewOnly?{displayScale,onStyleHold:a=>{styleHeld=styleHeld===null?a:false;}}:{})});
  note('host-carrier-start');let carrier=await prepareCarrier();note('host-carrier-end');
  // A proved style-only refusal names exact original owners. Reuse the
  // already-authenticated current source proof, but independently make
  // a subset omission so those owner glyphs stay untouched.
  if(!carrier&&previewOnly&&!ordinary.length&&Array.isArray(styleHeld)&&styleHeld.length>0&&styleHeld.every(n=>chosen.includes(n))&&styleHeld.length<chosen.length&&live()){
   const next=deriveNativeReviewedDamagedPhysicalSubset({proof,intent,source,ordinals:chosen.filter(n=>!styleHeld.includes(n))});
   if(next&&live()){
    chosen=next.intent.ordinals;heldOrdinals=next.heldOrdinals;note('host-style-owner-retained');note('host-omission-start');
    omission=await prepareReviewedLogicalRolePageOmission({source,sourceSha,pageNumber:r.page,ordinals:chosen,open,OPS,current:live,reviewedDamagedSource:next.proof,reviewedDamagedIntent:next.intent,onHold:report});note('host-omission-end');
    if(!omission||!live())return hold('host-omission-held');styleHeld=false;note('host-carrier-start');carrier=await prepareCarrier();note('host-carrier-end');
   }
  }
  if(!carrier){note('host-carrier-held');return null;}if(!live())return hold('host-current-held');
  const host=(previewOnly?readReviewedDamagedLogicalRolePreviewHost:readReviewedDamagedLogicalRoleHost)(carrier,source),expected=[...chosen,...ordinaryOrdinals].sort((a,b)=>a-b);
  if(!host?.current()||!same(host.binding.ordinals,expected)||!live())return hold('host-binding-held');
  const prepared=Object.freeze({host,carrier,source,page:r.page,current:()=>live()&&host.current(),section:r.section,...(heldOrdinals.length?{heldOrdinals}: {})});(previewOnly?preparedPreviews:preparedHosts).set(prepared,{doc:r.doc,source,carrier,omission});return prepared;
 }catch{return hold('host-exception-held');}
}
async function prepareHostCollection(doc,rows,scope,current,{source,sourceSha,ordinaryByPage,open,OPS,createCanvas,signal,onStage}={}){
 try{
  if(!reviewedFixedBytes(source)||sourceSha!==own(doc,'fileDigest')||!exactArray(ordinaryByPage)||ordinaryByPage.length!==rows.length)return null;
  const originalRows=snapshotArray(ordinaryByPage),plans=originalRows.map((entry,i)=>{const page=own(entry,'page'),ordinals=own(entry,'ordinals'),selected=snapshotArray(ordinals);if(page!==rows[i].page||selected.some((n,i)=>!Number.isSafeInteger(n)||n<0||i>0&&selected[i-1]>=n))throw Error('host-plan');return {entry,page,ordinals,selected};});
  const seal=copyReviewedFixedBytes(source),structural=()=>equalReviewedFixedBytes(source,seal)&&own(doc,'fileDigest')===sourceSha&&arrayCurrent(ordinaryByPage,originalRows)&&plans.every(p=>own(p.entry,'page')===p.page&&own(p.entry,'ordinals')===p.ordinals&&arrayCurrent(p.ordinals,p.selected));
  let valid=true;const live=()=>{try{return valid=valid&&!signal?.aborted&&structural()&&current()===true&&structural();}catch{return valid=false;}};
  if(!live())return null;const parts=[];
  for(const [i,row] of rows.entries()){
   if(!live())return null;
   const prepared=await prepareHost(row,live,{source,sourceSha,ordinaryOrdinals:plans[i].ordinals,open,OPS,createCanvas,signal,onStage},seal);
   if(!prepared||!live()||preparedHosts.get(prepared)?.doc!==doc||prepared.page!==scope[i].page)return null;
   parts.push(prepared);
  }
  const frozen=Object.freeze(parts.slice()),terminal=()=>{try{return valid=valid&&live()&&frozen.every(p=>p.current())&&live();}catch{return valid=false;}};
  if(!terminal())return null;
  const collection=Object.freeze({pages:Object.freeze(scope.map(r=>r.page)),current:terminal});
  const carriers=Object.freeze(frozen.map(p=>preparedHosts.get(p).carrier));preparedCollections.set(collection,{doc,source,parts:frozen,carriers});return collection;
 }catch{return null;}
}
// Exact selected damaged page's source omission only; a neighboring
// page must independently prove its own glyphs/graphics against original.
export function readReviewedDamagedHostBoundOmission(host,doc,source,page){
 try{
  if(!Number.isSafeInteger(page)||page<1)return null;
  const collection=preparedCollections.get(host);
  if(collection){if(collection.doc!==doc||collection.source!==source||!host.current())return null;const part=collection.parts.find(p=>p.page===page);return part&&host.current()?readReviewedDamagedHostBoundOmission(part,doc,source,page):null;}
  const r=preparedHosts.get(host);return r?.doc===doc&&r.source===source&&host.page===page&&host.current()?r.omission:null;
 }catch{return null;}
}
export function readReviewedDamagedHostBoundCarriers(collection,doc,source){
 try{const r=preparedCollections.get(collection);if(!r||r.doc!==doc||r.source!==source||!collection.current())return null;
  return r.parts.every((p,i)=>readReviewedDamagedHostBoundCarrier(p,doc,source)===r.carriers[i])&&collection.current()?r.carriers:null;
 }catch{return null;}
}
// Composition may consume only this exact independently proved wrapper,
// bound to the original live extraction document, not a bare raw carrier.
export function readReviewedDamagedHostBoundCarrier(prepared,doc,source){
 try{const r=preparedHosts.get(prepared);return r?.doc===doc&&r.source===source&&prepared.current()?r.carrier:null;}catch{return null;}
}
export async function renderReviewedDamagedHostPreview({prepared,canvases,open,createCanvas,signal,current=()=>false}={}){
 try{if(!preparedHosts.has(prepared)&&!preparedPreviews.has(prepared)||!exactArray(canvases)||canvases.length!==2||!canvases[0]||!canvases[1]||canvases[0]===canvases[1])return null;const frames=snapshotArray(canvases);let valid=true;const live=()=>{try{return valid=valid&&arrayCurrent(canvases,frames)&&!signal?.aborted&&prepared.current()&&current()===true&&arrayCurrent(canvases,frames)&&prepared.current();}catch{return valid=false;}};if(!live())return null;
  // Direct Preview owns a sealed actual Canvas frame, not carrier PDF
  // bytes. In this no-competing-owner route render the original once,
  // establish an exact original baseline plate, and reuse the existing
  // independent merge/region/current witness. The byte route is unchanged.
  if(prepared.host.binding.directCanvas===true){
   if(!preparedPreviews.has(prepared)||typeof createCanvas!=='function')return null;
   const scale=prepared.host.binding.displayScale;if(!Number.isFinite(scale)||scale<=0)return null;
   const [before,after]=frames;let task,page,viewport;
   try{
    task=open(copyReviewedFixedBytes(prepared.source),{disableFontFace:false,fontExtraProperties:true});const pdf=await task.promise;if(!live())return null;page=await pdf.getPage(prepared.page);if(!live())return null;
    viewport=page.getViewport({scale});if(page.rotate!==0||!Number.isSafeInteger(Math.ceil(viewport.width)*Math.ceil(viewport.height)*4)||viewport.width<=0||viewport.height<=0)return null;
    before.width=Math.ceil(viewport.width);before.height=Math.ceil(viewport.height);if(before.width!==Math.ceil(viewport.width)||before.height!==Math.ceil(viewport.height)||!prepareReviewedSingletonHostRasterContext(before)||!live())return null;
    await page.render({canvas:before,viewport,background:'white'}).promise;
   }finally{page?.cleanup();await task?.destroy();}
   if(!arrayCurrent(canvases,frames)||signal?.aborted||before.width!==Math.ceil(viewport.width)||before.height!==Math.ceil(viewport.height))return null;
   const width=before.width,height=before.height,read=c=>{const q=c.getContext('2d',{willReadFrequently:true})?.getImageData(0,0,width,height)?.data;return reviewedFixedBytes(q,true)?copyReviewedFixedBytes(q,true):null;},original=read(before);
   if(!original||original.length!==width*height*4)return null;
   after.width=width;after.height=height;if(after.width!==width||after.height!==height||!prepareReviewedSingletonHostRasterContext(after))return null;
   const ctx=after.getContext('2d'),data=ctx.createImageData(width,height);data.data.set(original);ctx.putImageData(data,0,0);
   if(!arrayCurrent(canvases,frames)||!equalReviewedFixedBytes(read(before),original)||!equalReviewedFixedBytes(read(after),original))return null;
   const merged=await mergeReviewedDamagedHostPreview({prepared,before,after,viewport,protectedBoxes:[],open,createCanvas,signal,current:()=>arrayCurrent(canvases,frames)&&current()===true&&arrayCurrent(canvases,frames)});
   return merged?.current()?Object.freeze({viewport,current:merged.current}):null;
  }
  const bytes=prepared.host.read();if(!bytes)return null;let viewport=null;
  for(const [i,data] of [prepared.source,bytes].entries()){
   let task,page;try{if(!live())return null;task=open(copyReviewedFixedBytes(data),{disableFontFace:false,fontExtraProperties:true});const pdf=await task.promise;page=await pdf.getPage(prepared.page);const v=page.getViewport({scale:1});if(page.rotate!==0||!Number.isSafeInteger(Math.ceil(v.width)*Math.ceil(v.height)*4)||v.width<=0||v.height<=0||viewport&&!same(viewport.transform,v.transform))return null;viewport=v;
    const canvas=canvases[i];canvas.width=Math.ceil(v.width);canvas.height=Math.ceil(v.height);if(canvas.width!==Math.ceil(v.width)||canvas.height!==Math.ceil(v.height)||!prepareReviewedSingletonHostRasterContext(canvas))return null;await page.render({canvas,viewport:v,background:'white'}).promise;
   }finally{page?.cleanup();await task?.destroy();}
  }
  if(!live()||!await (preparedPreviews.has(prepared)?verifyReviewedDamagedLogicalRoleVisiblePreview:verifyReviewedDamagedLogicalRoleCarrierPreview)({token:prepared.carrier,source:prepared.source,before:frames[0],after:frames[1]})||!live())return null;
  return Object.freeze({viewport,current:live});
 }catch{return null;}
}
// Pixel-only composition: preserve every prior owner and every pixel other
// than the independently proved new damaged delta. Never a PDF Save token.
export function mergeReviewedDamagedPreviewPixels(original,base,visible,width,height,protectedBoxes,onRefusal,{allowIdenticalPrior=false,identicalSourceClean=null,sourceDeletionAt=null}={}){
 const hold=reason=>{try{onRefusal?.(reason);}catch{}return null;};try{
  if(!Number.isSafeInteger(width)||!Number.isSafeInteger(height)||width<1||height<1||!Number.isSafeInteger(width*height*4)||
   ![original,base,visible].every(x=>reviewedFixedBytes(x)&&x.length===width*height*4)||original===base||original===visible||base===visible||original.buffer===base.buffer||original.buffer===visible.buffer||base.buffer===visible.buffer||
   !exactArray(protectedBoxes)||protectedBoxes.length>2048||identicalSourceClean!==null&&(!reviewedFixedBytes(identicalSourceClean)||identicalSourceClean.length!==original.length||typeof sourceDeletionAt!=='function'))return hold("input");
  const boxes=snapshotArray(protectedBoxes).map(q=>{const copy=snapshotArray(q);if(copy.length!==4||!copy.every(Number.isFinite)||copy[0]>=copy[2]||copy[1]>=copy[3])throw Error('protected-box');return copy;});
  const merged=copyReviewedFixedBytes(base);let changed=0;
  const pixelEqual=(a,b,i)=>a[i]===b[i]&&a[i+1]===b[i+1]&&a[i+2]===b[i+2]&&a[i+3]===b[i+3];
  for(let i=0;i<merged.length;i+=4){if(pixelEqual(original,visible,i))continue;const x=i/4%width,y=Math.floor(i/4/width);
   if(!pixelEqual(original,base,i)){
    // For exact independently verified adaptive target frames only, an
    // already identical prior pixel is not a new write/ownership claim.
    // A different prior pixel remains an absolute conflict.
    if(allowIdenticalPrior===true&&pixelEqual(base,visible,i))continue;
    if(identicalSourceClean&&sourceDeletionAt(x,y)===true&&pixelEqual(base,visible,i)&&pixelEqual(base,identicalSourceClean,i))continue;
    return hold('base-delta');
   }if(boxes.some(q=>x+1>q[0]&&x<q[2]&&y+1>q[1]&&y<q[3]))return hold('protected-delta');
   merged[i]=visible[i];merged[i+1]=visible[i+1];merged[i+2]=visible[i+2];merged[i+3]=visible[i+3];changed++;
  }
  return changed?Object.freeze({merged,changed}):hold('empty-delta');
 }catch{return hold('exception');}
}
// A partial web preview may preserve other unresolved work. It may never
// re-place an already committed selected owner; the independent exact pixel
// merge still has to prove the new delta and preserve every prior cell.
export function retainedDamagedPreviewEligible({partial,selected,placements,ordinaryComplete,unrelatedOverflow}={}){
 return Array.isArray(selected)&&selected.length>0&&Array.isArray(placements)&&selected.every(i=>Number.isSafeInteger(i)&&!placements.some(p=>p.rowId===i))&&
  (partial===true||ordinaryComplete===true&&unrelatedOverflow===false);
}
const damagedPreviewFrames=new WeakMap();
const regionHash=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),n=>n.toString(16).padStart(2,'0')).join('');
// Exact disjoint rectangle union, never a bounding-box enlargement.
export function unionReviewedDamagedRegions(rects){
 if(!Array.isArray(rects)||!rects.length||rects.some(q=>!Array.isArray(q)||q.length!==4||!q.every(Number.isSafeInteger)||q[0]>=q[2]||q[1]>=q[3]))return null;
 const ys=[...new Set(rects.flatMap(q=>[q[1],q[3]]))].sort((a,b)=>a-b),out=[];
 for(let i=1;i<ys.length;i++){const y0=ys[i-1],y1=ys[i],xs=rects.filter(q=>q[1]<=y0&&q[3]>=y1).map(q=>[q[0],q[2]]).sort((a,b)=>a[0]-b[0]);const merged=[];
 for(const x of xs){const last=merged.at(-1);if(last&&x[0]<=last[1])last[1]=Math.max(last[1],x[1]);else merged.push(x);}
 for(const [x0,x1] of merged){const prev=out.find(q=>q[0]===x0&&q[2]===x1&&q[3]===y0);if(prev)prev[3]=y1;else out.push([x0,y0,x1,y1]);}
 }return out;
}
export async function projectReviewedDamagedMergedRegions({original,base,merged,width,height,groups,changed,onRefusal}={}){
 const hold=reason=>{try{onRefusal?.(reason);}catch{}return null;};try{
  if(![original,base,merged].every(p=>reviewedFixedBytes(p)&&p.length===width*height*4)||!Array.isArray(groups)||!groups.length||!Number.isSafeInteger(width)||!Number.isSafeInteger(height)||width<1||height<1||!Number.isSafeInteger(width*height*4))return hold("region-shape");
  const seen=new Set(),rects=[],out=[];let sum=0;
  for(const g of groups){
   if(!Number.isSafeInteger(g.ordinal)||g.ordinal<0||seen.has(g.ordinal)||![g.sourceSHA,g.targetSHA].every(h=>typeof h==='string'&&/^[a-f0-9]{64}$/u.test(h))||!Array.isArray(g.rects)||!g.rects.length)return hold('region-shape');
   seen.add(g.ordinal);let count=0;const before=[],after=[];
   const ownRects=[];
   const intersection=(a,b)=>{const r=[Math.max(a[0],b[0]),Math.max(a[1],b[1]),Math.min(a[2],b[2]),Math.min(a[3],b[3])];return r[0]<r[2]&&r[1]<r[3]?r:null;};
   const subtract=(a,b)=>{const r=intersection(a,b);return !r?[a]:[[a[0],a[1],a[2],r[1]],[a[0],r[3],a[2],a[3]],[a[0],r[1],r[0],r[3]],[r[2],r[1],a[2],r[3]]].filter(x=>x[0]<x[2]&&x[1]<x[3]);};
   for(const raw of g.rects){
    if(!Array.isArray(raw)||raw.length!==4||!raw.every(Number.isSafeInteger)||raw[0]<0||raw[1]<0||raw[2]>width||raw[3]>height||raw[0]>=raw[2]||raw[1]>=raw[3])return hold('region-shape');
    let pieces=[raw];for(const prior of [...rects,...ownRects]){const common=intersection(raw,prior);if(!common)continue;
     // Adjacent true owner scopes may share conservatively rounded blank
     // pixels; never duplicate or assign a *changed* shared pixel.
     for(let y=common[1];y<common[3];y++)for(let x=common[0];x<common[2];x++){const k=(y*width+x)*4;if([0,1,2,3].some(j=>original[k+j]!==base[k+j]||original[k+j]!==merged[k+j]))return hold('region-overlap-ink');}
     pieces=pieces.flatMap(q=>subtract(q,prior));
    }ownRects.push(...pieces);
   }
   if(!ownRects.length)return hold('region-shape');
   for(const q of ownRects){
    rects.push(q);const a=new Uint8Array((q[2]-q[0])*(q[3]-q[1])*3),b=new Uint8Array(a.length);let k=0;
    for(let y=q[1];y<q[3];y++)for(let x=q[0];x<q[2];x++){const i=(y*width+x)*4;if(original[i+3]!==255||base[i+3]!==255||merged[i+3]!==255)return hold('region-shape');
     if(original[i]!==base[i]||original[i+1]!==base[i+1]||original[i+2]!==base[i+2])return hold('region-prior');
     if(original[i]!==merged[i]||original[i+1]!==merged[i+1]||original[i+2]!==merged[i+2])count++;
     for(let j=0;j<3;j++){a[k]=original[i+j];b[k++]=merged[i+j];}
    }
    before.push([q,await regionHash(a)]);after.push([q,await regionHash(b)]);
   }
   if(!count)return hold('region-shape');sum+=count;
   out.push(Object.freeze({ordinal:g.ordinal,sourceSHA:g.sourceSHA,targetSHA:g.targetSHA,rects:Object.freeze(ownRects.map(q=>Object.freeze(q.slice()))),beforeRegionSha:sha(JSON.stringify(before)),afterRegionSha:sha(JSON.stringify(after)),changedPixels:count,previewOnly:true,saveVerified:false}));
  }
  let actual=0;
  for(let i=0;i<base.length;i+=4){
   if(base[i]===merged[i]&&base[i+1]===merged[i+1]&&base[i+2]===merged[i+2]&&base[i+3]===merged[i+3])continue;
   const n=i/4,x=n%width,y=Math.floor(n/width);if(!rects.some(q=>x>=q[0]&&x<q[2]&&y>=q[1]&&y<q[3]))return hold('region-exterior');actual++;
  }
  return sum===actual&&actual===changed?Object.freeze(out):hold('region-exterior');
 }catch{return hold('exception');}
}
export function readReviewedDamagedPlacementObservation({before,after,edition,page}={}){
 try{const r=damagedPreviewFrames.get(after);return r?.before===before&&r.edition===edition&&r.page===page&&r.current()===true?Object.freeze({schema:'reviewed-damaged-preview-placement-v1',edition,page,groups:r.groups}):null;}catch{return null;}
}
// Reuse only the genuine privately prepared body proof behind a still
// current committed body-only Canvas. New figure plate composition still
// uses all ordinary merge/protected/actual original pixel gates.
export function readReusableReviewedDamagedBodyPreview({doc,before,after,edition,page,ordinals,displayScale}={}){
 try{
  const r=damagedPreviewFrames.get(after),p=r?.prepared,b=preparedPreviews.get(p);
  if(!r||r.before!==before||r.edition!==edition||r.page!==page||!p||!b||b.doc!==doc||own(doc,'fileDigest')!==edition||p.page!==page||p.host.binding.sourceSha!==edition||p.host.binding.directCanvas!==true||p.host.binding.displayScale!==displayScale||!exactArray(ordinals))return null;
  const wanted=snapshotArray(ordinals),selected=p.host.binding.ordinals,held=p.heldOrdinals??[];
  if(!same([...selected,...held].sort((a,b)=>a-b),wanted)||!same(p.host.groups.map(g=>g.ordinal),selected)||!same(r.groups.map(g=>g.ordinal),selected))return null;
  // Re-read each independent current lease and the exact request after
  // callbacks. No new source interpretation or output grant is minted.
  if(r.current()!==true||!arrayCurrent(ordinals,wanted)||p.current()!==true||!arrayCurrent(ordinals,wanted)||damagedPreviewFrames.get(after)!==r||preparedPreviews.get(p)!==b||r.current()!==true||!arrayCurrent(ordinals,wanted))return null;
  return p;
 }catch{return null;}
}
// Shared retained Preview footprint collector. Every existing owned or
// protected role contributes to the same exact pixel guard in both routes.
export function collectReviewedPreviewHardFootprints({stampedRegions,placements,protectedPaint,displayRows,compositeProtected,directProtectedHalos,fo13PageRasters,mixedScopes,scoped,scopedRanges,bands,physical}){
 return [...stampedRegions.map(q=>physical(q)),...placements.flatMap(p=>p.boxes??[]),...protectedPaint,
 ...displayRows.map(r=>physical(r.protectedScope??r.scope)),...compositeProtected.map(q=>physical(q)),...directProtectedHalos.map(q=>physical(q,1)),
 ...fo13PageRasters.map(q=>physical(q)),...mixedScopes.map(q=>physical(q)),...scoped.map(r=>physical(r.scope)),...scopedRanges,...bands.map(q=>physical(q))];
}
export async function mergeReviewedDamagedHostPreview({prepared,before,after,viewport,protectedBoxes,open,createCanvas,signal,current=()=>false,postCommit=()=>true,onRefusal}={}){
 let scratch=null,task=null,page=null,rollback=null,checkFrame=null,hardDrift=false,reason=null;const held=r=>{reason=r;return null;};
 try{
  // Capture the actual existing ordinary plate BEFORE any owner/current
  // callback. A callback cannot substitute a different baseline.
  if(!preparedPreviews.has(prepared)||before===after||signal?.aborted||typeof current!=='function'||typeof postCommit!=='function'||!exactArray(protectedBoxes)||before.width!==after.width||before.height!==after.height)return held("input");
  const width=before.width,height=before.height,boxRefs=snapshotArray(protectedBoxes),boxes=boxRefs.map(snapshotArray),scale=viewport.scale,transform=snapshotArray(viewport.transform);
  if(!Number.isSafeInteger(width)||!Number.isSafeInteger(height)||width<1||height<1||!Number.isSafeInteger(width*height*4))return held("scope");
  const read=c=>{const data=c.getContext('2d',{willReadFrequently:true})?.getImageData(0,0,width,height)?.data;
   if(!reviewedFixedBytes(data,true))throw Error('fixed-preview-pixels');return new Uint8Array(data.buffer,data.byteOffset,data.byteLength);};
  const original=copyReviewedFixedBytes(read(before)),base=copyReviewedFixedBytes(read(after));let expectedAfter=base,valid=true;
  const structural=()=>before.width===width&&before.height===height&&after.width===width&&after.height===height&&viewport.scale===scale&&arrayCurrent(viewport.transform,transform)&&arrayCurrent(protectedBoxes,boxRefs)&&boxRefs.every((q,i)=>arrayCurrent(q,boxes[i]));
  const frameCurrent=checkFrame=()=>{try{const ok=structural()&&equalReviewedFixedBytes(read(before),original)&&equalReviewedFixedBytes(read(after),expectedAfter);if(!ok)hardDrift=true;return ok;}catch{hardDrift=true;return false;}};
  const live=()=>{if(!valid||signal?.aborted)return valid=false;try{
   // Check after EACH distinct callback, not only once after both;
   // otherwise one could alter C and the next restore it (observed ABA).
   if(!frameCurrent())return valid=false;
   const owner=prepared.current();if(!frameCurrent()||owner!==true)return valid=false;
   const caller=current();if(!frameCurrent()||caller!==true)return valid=false;
   return true;
  }catch{frameCurrent();return valid=false;}};
  if(!live())return held("current");
  const direct=prepared.host.binding.directCanvas===true,bytes=direct?null:prepared.host.read();if(!direct&&!bytes||!live())return held("current");
  scratch=createCanvas(width,height);if(!live()||scratch===before||scratch===after||!scratch||scratch.width!==width||scratch.height!==height||!prepareReviewedSingletonHostRasterContext(scratch))return held("frame");
  let v;
  if(direct){
   const proof=prepared.host.readFrame?.();if(!proof||proof.w!==width||proof.h!==height||!same(proof.transform,transform)||!reviewedFixedBytes(proof.pixels)||proof.pixels.length!==width*height*4||scale!==prepared.host.binding.displayScale||!live())return held("frame");
   v=viewport;const g=scratch.getContext('2d',{willReadFrequently:true}),image=g.createImageData(width,height);image.data.set(proof.pixels);g.putImageData(image,0,0);if(!live()||!equalReviewedFixedBytes(read(scratch),proof.pixels))return held("frame");
  }else{
   task=open(copyReviewedFixedBytes(bytes),{disableFontFace:false,fontExtraProperties:true});const pdf=await task.promise;if(!live())return held("current");page=await pdf.getPage(prepared.page);v=page.getViewport({scale:prepared.host.binding.displayScale});
   if(scale!==prepared.host.binding.displayScale||page.rotate!==0||Math.ceil(v.width)!==width||Math.ceil(v.height)!==height||!same(v.transform,transform)||!live())return held("frame");
   await page.render({canvas:scratch,viewport:v,background:'white'}).promise;
  }
  if(!live()||!await verifyReviewedDamagedLogicalRoleVisiblePreview({token:prepared.carrier,source:prepared.source,before,after:scratch})||!live())return held("original-proof");
  const delta=mergeReviewedDamagedPreviewPixels(original,base,read(scratch),width,height,boxes,r=>reason=r);if(!delta||!live())return held(reason??"current");
  const project=q=>{const points=[[q[0],q[1]],[q[0],q[3]],[q[2],q[1]],[q[2],q[3]]].map(p=>direct?[transform[0]*p[0]+transform[2]*p[1]+transform[4],transform[1]*p[0]+transform[3]*p[1]+transform[5]]:v.convertToViewportPoint(...p));return [Math.floor(Math.min(...points.map(p=>p[0]))),Math.floor(Math.min(...points.map(p=>p[1]))),Math.ceil(Math.max(...points.map(p=>p[0]))),Math.ceil(Math.max(...points.map(p=>p[1])))];};
  const groups=prepared.host.groups.map(g=>({ordinal:g.ordinal,sourceSHA:sha(prepared.section.units[g.ordinal].orig),targetSHA:g.targetSHA,rects:g.sourceScopes&&g.targetScopes?unionReviewedDamagedRegions([...g.sourceScopes,...g.targetScopes].map(project)):prepared.host.rows.filter(r=>r.ordinal===g.ordinal).map(r=>project(r.scope))}));
  if(prepared.host.groups.some(g=>sha(g.target)!==g.targetSHA)||!live())return held("region-current");
  const observed=await projectReviewedDamagedMergedRegions({original,base,merged:delta.merged,width,height,groups,changed:delta.changed,onRefusal:r=>reason=r});
  if(direct&&!observed||!live())return held(reason??"region-current");if(!direct&&!observed)reason=null;
  const ctx=after.getContext('2d'),write=p=>ctx.putImageData(new ImageData(new Uint8ClampedArray(p),width,height),0,0);
  rollback=()=>{write(base);expectedAfter=base;if(!equalReviewedFixedBytes(read(after),base))throw Error('damaged-preview-rollback');};
  write(delta.merged);expectedAfter=delta.merged;
  if(!live()){rollback();rollback=null;return held("current");}
  // Reuse the existing prior-owner verifier on the actual merged plate.
  // Its failure rolls back the whole new visible delta, never the old owners.
  const priorProtected=postCommit();if(!frameCurrent()||priorProtected!==true){rollback();rollback=null;return held("post-commit");}
  // Release temporary resources before the terminal exact readback.
  if(page){page.cleanup();page=null;}if(task){await task.destroy();task=null;}scratch.width=scratch.height=1;scratch=null;
  if(!live()){rollback();rollback=null;return held("terminal");}
  rollback=null;const committed=()=>live();
  if(observed)damagedPreviewFrames.set(after,{before,edition:prepared.host.binding.sourceSha,page:prepared.page,groups:observed,prepared,current:committed});
  return Object.freeze({current:committed,changed:delta.changed,previewOnly:true,observed:!!observed});
 }catch(e){checkFrame?.();if(rollback){rollback();rollback=null;}if(hardDrift)throw Error('damaged-preview-prior-frame-drift');return held('exception');}
 finally{page?.cleanup();await task?.destroy();if(scratch)scratch.width=scratch.height=1;if(reason){try{onRefusal?.('merge-'+reason+'-held');}catch{}checkFrame?.();}if(hardDrift)throw Error('damaged-preview-prior-frame-drift');}
}
export async function saveReviewedDamagedHost({prepared,open,createCanvas,signal,current=()=>false}={}){
 try{if(!preparedHosts.has(prepared)||!prepared.current()||current()!==true||signal?.aborted)return null;const output=prepared.host.read();
  if(!output||!await verifyReviewedDamagedLogicalRoleCarrierReopen({token:prepared.carrier,source:prepared.source,output,open,createCanvas,signal})||!prepared.current()||!current()||signal?.aborted||!prepared.current()||!reviewedFixedBytes(output))return null;return output;
 }catch{return null;}
}

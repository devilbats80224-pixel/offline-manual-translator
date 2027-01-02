// Public-source technical phrase readings, independently reviewed against the
// exact publicly obtainable PDF editions. The pack contains only source
// fingerprints and Chinese technical readings; no private correction record,
// native placement grant, or user data. Keep geometry and group proof intact.
import pack from './public-technical-phrase-pack.json' with {type:'json'};
import {admitsDomainSentence} from './domain-candidate-admission.mjs';
import {readSplitClipNativeInput,readSplitClipLogicalIdentity} from './native-split-clip-runtime.mjs';
import {reviewedReconstructedSingleTargetCompatible} from './reviewed-reconstructed-reading.mjs';
import {nativeItemOwnershipForPage} from './native-item-ownership.mjs';
import {readPublicReconstructedPrimaryGroups} from './public-reconstructed-body-reading.mjs';
import {readNativeSeedLegacyOwnerMap} from './native-page-text.mjs';
import {contextualPageDigest} from './private-contextual-reviewed-batch.mjs';
import {translationIssues} from './translation-quality.mjs';
import {exactBrandOrder} from './whole-source-operational-screen.mjs';
import {printedNumericInvariant} from './printed-literal-policy.mjs';
import {acceptsApprovedEtchText} from './etch-equipment-terms.mjs';
import {boundedSourceSHA256} from './bounded-source-sha.mjs';
import {captureAutomaticSourceGraph,detectAutomaticMemoryScopeForDocument} from './automatic-translation-memory.mjs';
import {detectDocumentProfile} from './document-profile.mjs';
import {acceptsApprovedBrandText} from './approved-consumable-brands.mjs';
import {readAcceptedPageAssociation,readPositiveApprovedSense} from './reviewed-accepted-page-associations.mjs';
const freeze=x=>{if(x&&typeof x==='object'){for(const v of Object.values(x))freeze(v);Object.freeze(x);}return x;};
freeze(pack);
const digest=async x=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(x))),v=>v.toString(16).padStart(2,'0')).join('');
const hex=s=>typeof s==='string'&&/^[a-f0-9]{64}$/.test(s);
const own=(x,k)=>{const d=Object.getOwnPropertyDescriptor(x,k);return !!d&&Object.hasOwn(d,'value');};
function dense(a){if(!Array.isArray(a)||Reflect.ownKeys(a).length!==a.length+1)return false;for(let i=0;i<a.length;i++)if(!own(a,String(i)))return false;return true;}
// Only the independently source-bound raised-degree group may contain these
// literal glyphs. The regular row validator/quality gate still applies.
function exactRaisedDegree(g){
 const r=g.rows;
 if(g.raisedDegree!==true||![3,5].includes(r.length)||!r.every((v,i)=>i===0||v.index===r[i-1].index+1))return false;
 if(r.length===3)return r[0].target==='6.4.1 確認熱箱溫度為 55'&&r[1].target==='°'&&r[2].target==='C。';
 return r[0].target==='將蝕刻腔室加熱器設定降至 35'&&r[1].target==='°'&&r[2].target==='C 至 40'&&r[3].target==='°'&&r[4].target==='C。';
}
// Reviewed complete clauses may use a printed part descriptor, but cannot
// inherit unprinted grit or repeat a magnitude already present in the source.
// This extra invariant does not authorize any source outside its exact group.
export function completePublicProcedureCandidate(source,target){
 if(typeof source!=='string'||typeof target!=='string'||!/\p{Script=Han}/u.test(target))return false;
 // A conservative supplemental screen for the explicit negative end
 // conditions and pressure limit in these reviewed clauses. It only
 // rejects missing qualifiers; exact source and reviewed target digests
 // remain mandatory and this is not a general semantic approval test.
 if(/\buntil\s+no\b|\buntil\b[^.;]{0,180}\bno longer\b/iu.test(source)&&
    !/直到[^。；]{0,100}(?:不再|不見|不看|看不見|無法|沒有|再也不|再也看不見)/u.test(target))return false;
 if(/\bmay not\b/iu.test(source)&&!/(?:可能[^。；]{0,50}(?:不|無法)|不一定能|未必能)/u.test(target))return false;
 if(/\bwithout damaging\b/iu.test(source)&&!/不損傷/u.test(target))return false;
 if(/\bonly light pressure\b/iu.test(source)&&!/(?:僅|只)(?:[^。；]{0,30}輕微壓力|需輕壓)/u.test(target))return false;
 return printedNumericInvariant(source,target).exact&&!translationIssues(source,target,true).length&&
  acceptsApprovedEtchText(source,target)&&acceptsApprovedBrandText(source,target);
}
// Optional strict original-item witness for reviewed body/action captions.
function ownerPin(o){return o&&Object.keys(o).length===3&&hex(o.geometrySHA)&&dense(o.indices)&&o.indices.length>0&&o.indices.every((n,i)=>Number.isSafeInteger(n)&&n>=0&&(!i||n>o.indices[i-1]))&&dense(o.terms)&&o.terms.every(v=>dense(v)&&v.length===2&&typeof v[0]==='string'&&v[0]===v[0].toLowerCase()&&typeof v[1]==='string'&&v[1].length>0)&&new Set(o.terms.map(v=>v[0])).size===o.terms.length;}
const normalizedWords=s=>typeof s==='string'?s.toLowerCase().replace(/[^a-z0-9]+/gu,' ').trim():'';
function ownerTermStamp(source,pin,terms){
 if(terms===null)return '[]';
 if(!(terms instanceof Map)||terms.userKeys!==undefined&&!(terms.userKeys instanceof Set))return null;
 const normalized=' '+normalizedWords(source)+' ',relevant=key=>{const k=normalizedWords(key);return !!k&&normalized.includes(' '+k+' ');};
 if([...terms.userKeys??[]].some(relevant))return null;
 const active=[];
 for(const [key,value] of terms){
  if(!relevant(key))continue;
  if(!pin.terms.some(([k,v])=>key===k&&value===v))return null;
  active.push([key,value]);
 }
 return JSON.stringify(active.sort((a,b)=>a[0].localeCompare(b[0])));
}
function ownerCurrent(section,r,terms){
 if(!r.nativeOwner)return true;
 const row=nativeItemOwnershipForPage(section)?.rows[r.index],source=section.units[r.index]?.text;
 return row?.role==='native-extraction-source-items-only'&&row.sourceSHA===r.sourceSHA&&row.geometrySHA===r.nativeOwner.geometrySHA&&
    row.indices.length===r.nativeOwner.indices.length&&row.indices.every((n,i)=>n===r.nativeOwner.indices[i])&&
    section.units.filter(u=>u.text===source).length===1&&ownerTermStamp(source,r.nativeOwner,terms)!==null;
}
// Bind relevant term membership and values at extraction, not arbitrary
// source terms or unrelated memory. Any observed drift revokes this group
// permanently; a fresh original-source token is needed after restoration.
function captureOwnerGuard(state,group,members,terms,overridden){
 const pins=group.rows.filter(r=>r.nativeOwner);if(!pins.length)return null;
 let valid=true;
 const stamps=pins.map(r=>ownerTermStamp(state.rows[r.index].text,r.nativeOwner,terms));
 return (otherTerms=terms)=>{
  if(!valid)return false;
  try{return valid=stamps.every(v=>v!==null)&&live(state)&&!members.some(overridden)&&pins.every((r,i)=>ownerCurrent(state.section,r,terms)&&
   ownerTermStamp(state.rows[r.index].text,r.nativeOwner,terms)===stamps[i]&&ownerTermStamp(state.rows[r.index].text,r.nativeOwner,otherTerms)!==null)&&live(state);}
  catch{return valid=false;}
 };
}
// No caller-supplied glossary baseline: only the source-pinned approved
// current relevant lexical key/value hashes can activate a legacy body row.
function legacyGlossaryCurrent(source,pin,terms){
 try{
  if(!(terms instanceof Map)||Object.getPrototypeOf(terms)!==Map.prototype)return false;
  const normalized=' '+normalizedWords(source)+' ',relevant=k=>{const t=normalizedWords(k);return !!t&&normalized.includes(' '+t+' ');};
  const d=Object.getOwnPropertyDescriptor(terms,'userKeys'),keys=d?.value;
  if(d&&!Object.hasOwn(d,'value')||keys!==undefined&&(!(keys instanceof Set)||Object.getPrototypeOf(keys)!==Set.prototype)||keys&&[...Set.prototype.values.call(keys)].some(k=>typeof k!=='string'||relevant(k)))return false;
  const active=[];
  for(const [key,value] of Map.prototype.entries.call(terms)){
   if(typeof key!=='string'||typeof value!=='string')return false;
   if(relevant(key))active.push([boundedSourceSHA256(key),boundedSourceSHA256(value)]);
  }
  return JSON.stringify(active.sort((a,b)=>a[0].localeCompare(b[0])))===JSON.stringify(pin.glossary);
 }catch{return false;}
}
const byEdition=new Map();
for(const group of pack){
 if(!hex(group.edition)||!hex(group.pageSHA)||group.rotation!==0||!Number.isSafeInteger(group.pageCount)||!Number.isSafeInteger(group.page)||group.page<1||group.page>group.pageCount||typeof group.group!=='string'||!dense(group.rows)||!group.rows.length||group.rows.some(r=>!Number.isSafeInteger(r.index)||r.index<0||!hex(r.sourceSHA)||!hex(r.targetSHA)||typeof r.target!=='string'||Object.hasOwn(r,'nativeOwner')&&!ownerPin(r.nativeOwner)))throw Error('invalid public technical phrase pack');
 const edition=byEdition.get(group.edition)??new Map(),groups=edition.get(group.page)??[];
 if(groups.some(g=>g.pageCount!==group.pageCount||g.pageSHA!==group.pageSHA||g.group===group.group||g.rows.some(r=>group.rows.some(s=>s.index===r.index))))throw Error('ambiguous public technical phrase group');
 if(new Set(group.rows.map(r=>r.index)).size!==group.rows.length)throw Error('duplicate source member');
 if(Object.hasOwn(group,'completeProcedure')&&(group.completeProcedure!==true||Object.hasOwn(group,'raisedDegree')||group.rows.some((r,i)=>i&&r.index!==group.rows[i-1].index+1)))throw Error('invalid complete procedure group');
 if(Object.hasOwn(group,'raisedDegree')?!exactRaisedDegree(group):group.rows.some(r=>!(/\p{Script=Han}/u.test(r.target))))throw Error('invalid technical reading glyph group');
 groups.push(group);edition.set(group.page,groups);byEdition.set(group.edition,edition);
}
export const publicTechnicalPhraseStats=Object.freeze({editions:byEdition.size,groups:pack.length,positions:pack.reduce((n,g)=>n+g.rows.length,0)});
export function hasPublicTechnicalPhrasePage(edition,page){return byEdition.get(edition)?.has(page)===true;}
function pageSnapshot(doc,section){
 if(!doc||!own(doc,'fileDigest')||!own(doc,'sections')||!hex(doc.fileDigest)||!dense(doc.sections)||!section||!own(section,'p')||!own(section,'view')||!own(section,'units')||!Number.isSafeInteger(section.p)||!section.view||!own(section.view,'rotation')||section.view.rotation!==0||doc.sections[section.p-1]!==section||!dense(section.units)||!section.units.length)return null;
 const units=section.units,rows=units.slice(),boxes=[];
 const snapshot=[];
 for(const u of rows){
  if(!u||!['text','orig','boxes'].every(k=>own(u,k))||typeof u.text!=='string'||u.orig!==u.text||!dense(u.boxes)||!u.boxes.length)return null;
  boxes.push(u.boxes);const b=[];
  for(const v of u.boxes){
   if(!v||!['x','y','w','h'].every(k=>own(v,k)&&typeof v[k]==='number'&&Number.isFinite(v[k]))||v.w<=0||v.h<=0||Object.hasOwn(v,'noOverlay')&&(!own(v,'noOverlay')||typeof v.noOverlay!=='boolean'))return null;
   b.push(Object.freeze({x:v.x,y:v.y,w:v.w,h:v.h,noOverlay:v.noOverlay===true}));
  }
  snapshot.push(Object.freeze({text:u.text,orig:u.orig,boxes:Object.freeze(b)}));
 }
 return {doc,section,edition:doc.fileDigest,sections:doc.sections,pageCount:doc.sections.length,p:section.p,rotation:section.view.rotation,view:section.view,units,rows,boxes,boxRefs:boxes.map(b=>b.slice()),snapshot:Object.freeze(snapshot),shape:JSON.stringify(snapshot)};
}
function live(state){
 // Same exact source checks as pageSnapshot; compare against the private
 // captured values and references in place. Every read rechecks the whole
 // page, but no duplicate source arrays, detached boxes or JSON strings
 // are allocated for each current technical owner.
 try{
  const {doc,section}=state;
  if(!doc||!own(doc,'fileDigest')||!own(doc,'sections')||!hex(doc.fileDigest)||doc.fileDigest!==state.edition||
    doc.sections!==state.sections||!dense(doc.sections)||doc.sections.length!==state.pageCount||
    !section||!own(section,'p')||!own(section,'view')||!own(section,'units')||!Number.isSafeInteger(section.p)||section.p!==state.p||
    !section.view||!own(section.view,'rotation')||section.view.rotation!==0||section.view!==state.view||doc.sections[section.p-1]!==section||
    section.units!==state.units||!dense(section.units)||!section.units.length||section.units.length!==state.rows.length)return false;
  for(let i=0;i<section.units.length;i++){
   const u=section.units[i],prior=state.snapshot[i];
   if(u!==state.rows[i]||!u||!['text','orig','boxes'].every(k=>own(u,k))||typeof u.text!=='string'||u.orig!==u.text||
     u.text!==prior.text||u.orig!==prior.orig||u.boxes!==state.boxes[i]||!dense(u.boxes)||!u.boxes.length||u.boxes.length!==prior.boxes.length)return false;
   for(let j=0;j<u.boxes.length;j++){
    const v=u.boxes[j],b=prior.boxes[j];
    if(v!==state.boxRefs[i][j]||!v||!['x','y','w','h'].every(k=>own(v,k)&&typeof v[k]==='number'&&Number.isFinite(v[k]))||
      v.w<=0||v.h<=0||Object.hasOwn(v,'noOverlay')&&(!own(v,'noOverlay')||typeof v.noOverlay!=='boolean')||
      v.x!==b.x||v.y!==b.y||v.w!==b.w||v.h!==b.h||(v.noOverlay===true)!==b.noOverlay)return false;
   }
  }
  return true;
 }catch{return false;}
}
// Revalidate the complete earlier technical page against the parser-private
// legacy projection. A newly joined owner must still match the complete
// original source and exact geometry; neither an unrelated owner nor a
// detached/caller-supplied old page receives a technical reading.
export async function rebindLegacyPublicTechnicalGroups(groups,doc,section){
 try{
  const state=pageSnapshot(doc,section);if(!state)return [];
  const mapping=readNativeSeedLegacyOwnerMap(state.section);if(!mapping?.current()||!live(state))return [];
  const legacyDoc={fileDigest:state.edition,sections:state.sections.map((s,i)=>i===state.p-1?mapping.legacy:s)};
  const prior=pageSnapshot(legacyDoc,mapping.legacy);if(!prior||!live(prior))return [];
  const pageSHA=await contextualPageDigest({p:prior.p,view:{rotation:prior.rotation},units:prior.snapshot});
  if(!pageSHA||!mapping.current()||!live(prior)||!live(state))return [];
  const out=[];
  for(const g of groups){
   if(g.edition!==state.edition||g.page!==state.p||g.pageSHA!==pageSHA||g.pageCount!==prior.pageCount)continue;
   const indices=g.rows.map(r=>r.index),mapped=mapping.map(indices);
   if(!mapped||mapped.length!==indices.length)continue;
   const same=indices.every((k,i)=>{
    const old=prior.snapshot[k],now=state.snapshot[mapped[i]];
    return old&&now&&JSON.stringify(old)===JSON.stringify(now)&&boundedSourceSHA256(old.text)===g.rows[i].sourceSHA;
   });
   if(!same)continue;
   let valid=true;const current=()=>{if(!valid)return false;try{return valid=live(state)&&live(prior)&&mapping.current()&&live(state);}catch{return valid=false;}};
   if(current())out.push({group:{...g,rows:g.rows.map((r,i)=>({...r,index:mapped[i]}))},current});
  }
  return live(state)&&mapping.current()?out:[];
 }catch{return [];}
}
// The older technical phrase catalogue supplies a source group, not an
// independent competing choice for an already approved exact native origin.
function publicTechnicalUserOverride(source,terms){
  const relevant=k=>typeof k!=='string'||!k.trim()||new RegExp('(?<![A-Za-z0-9])'+k.replace(/[.*+?^${}()|[\]\\]/gu,'\\$&')+'(?![A-Za-z0-9])','iu').test(source);
  return [...(terms?.userKeys??[]),...(terms?.conflicts??[])].some(relevant);
}
export function currentPublicTechnicalNativeAuthority(source,{edition,page,sourceSHA,terms=null}={}){
 try{
  if(typeof source!=='string'||boundedSourceSHA256(source)!==sourceSHA)return null;
  if(publicTechnicalUserOverride(source,terms))return null;
  const a=readAcceptedPageAssociation({edition,page,kind:'body',source}),p=readPositiveApprovedSense(source,{edition,page,kind:'body'});
  return a&&p?.scope==='exact-source-origin'&&p.targetSHA===a.targetSHA&&a.sourceSHA===sourceSHA&&a.translation===p.translation&&printedNumericInvariant(source,a.translation).exact&&!translationIssues(source,a.translation,true).length&&exactBrandOrder(source,a.translation)?a:null;
 }catch{return null;}
}
const tokens=new WeakMap();
// No work for unrelated editions/pages. Digest the detached complete native
// page exactly once, then verify each whole source group before furnishing
// any member, including the retained companions of atomic groups.
export async function preparePublicTechnicalPhrasePage(doc,section,{overridden=()=>false,terms=null,legacyBlocked=()=>true,legacyEstablished=()=>true}={}){
 try{
  const groups=byEdition.get(doc?.fileDigest)?.get(section?.p)??[];
  const readPrimary=()=>readPublicReconstructedPrimaryGroups(doc?.publicReconstructedBodyReadingAt?.(section?.p),{edition:doc?.fileDigest,section,sections:doc?.sections});
  const primary=readPrimary(),primaryCurrent=()=>readPrimary()===primary;
  if((!groups.length&&!primary?.length)||!globalThis.crypto?.subtle||typeof overridden!=='function')return null;
  const state=pageSnapshot(doc,section);
  if(!state||groups.some(g=>g.pageCount!==state.pageCount))return null;
  const pageSHA=await contextualPageDigest({p:state.p,view:{rotation:state.rotation},units:state.snapshot});
  if(!live(state))return null;
  const direct=!!pageSHA&&groups.every(g=>g.pageSHA===pageSHA);
  const admitted=direct?groups.map(group=>({group,current:null})):await rebindLegacyPublicTechnicalGroups(groups,doc,section);
  if(!direct&&!admitted.length||!live(state))return null;
  const readings=new Map(),groupsByUnit=new Map(),primaryUnits=new Set(),ownerPins=new Map();
  for(const {group:g,current:legacyCurrent} of admitted){
   const members=g.rows.map(r=>state.rows[r.index]);if(members.some(u=>!u||overridden(u)))continue;
   const pinned=captureOwnerGuard(state,g,members,terms,overridden);
   const ownerGuard=legacyCurrent?(otherTerms=terms)=>legacyCurrent()&&(!pinned||pinned(otherTerms))&&legacyCurrent():pinned;
   if(ownerGuard&&!ownerGuard())continue;
   const collected=[];
   for(const r of g.rows){
    const unit=state.snapshot[r.index];
    if(!unit||!ownerCurrent(section,r,terms)||unit.boxes.some(b=>b.noOverlay)||await digest(unit.text)!==r.sourceSHA||!live(state)||ownerGuard&&!ownerGuard()||await digest(r.target)!==r.targetSHA||!live(state)||ownerGuard&&!ownerGuard()){collected.length=0;break;}
    if(publicTechnicalUserOverride(unit.text,terms)){collected.length=0;break;}
    const approved=currentPublicTechnicalNativeAuthority(unit.text,{edition:state.edition,page:state.p,sourceSHA:r.sourceSHA,terms}),target=approved?.translation??r.target,targetSHA=approved?.targetSHA??r.targetSHA;
    if(translationIssues(unit.text,target,true).length||!acceptsApprovedEtchText(unit.text,target)||!acceptsApprovedBrandText(unit.text,target)||g.completeProcedure===true&&!completePublicProcedureCandidate(unit.text,target)){collected.length=0;break;}
    collected.push([state.rows[r.index],Object.freeze({text:target,group:g.group,sourceSHA:r.sourceSHA,targetSHA,sourceOnly:true,review:true,paintAuthority:false,ownerApproved:false,...(approved?{currentNativeApprovedSource:true}:{})})]);
   }
   if(collected.length===g.rows.length&&!members.some(overridden)&&live(state)&&(!ownerGuard||ownerGuard()))for(const [u,r] of collected){readings.set(u,r);groupsByUnit.set(u,members);if(ownerGuard)ownerPins.set(u,ownerGuard);}
  }
  for(const g of direct?primary??[]:[]){
   const members=g.rows.map(r=>state.rows[r.index]);
   if(members.some(u=>!u||readings.has(u)||overridden(u)))continue;
   let legacyGuard=null;
   if(g.legacyCompletePrimary){
    const pin=g.legacyCompletePrimary,u=members[0],scans=doc.scannedPages,graph=captureAutomaticSourceGraph(doc,pin.scope);let valid=true;
    if(members.length!==1||!graph||!Array.isArray(scans)||scans.length||typeof doc.renderComparison!=='function'||typeof legacyBlocked!=='function'||typeof legacyEstablished!=='function')continue;
    legacyGuard=(otherTerms=terms)=>{if(!valid)return false;try{return valid=doc.scannedPages===scans&&!scans.length&&detectDocumentProfile(doc.sections)===pin.profile&&detectAutomaticMemoryScopeForDocument(doc,pin.profile)===pin.scope&&live(state)&&primaryCurrent()&&g.legacyPrimaryCurrent()&&graph()&&legacyBlocked(u)===false&&!overridden(u)&&legacyGlossaryCurrent(u.text,pin,terms)&&legacyGlossaryCurrent(u.text,pin,otherTerms)&&g.legacyPrimaryCurrent()&&graph()&&primaryCurrent();}catch{return valid=false;}};
    if(!legacyGuard()||await legacyEstablished(u,g.rows[0].target)!==false||!legacyGuard())continue;
   }
   const collected=[];
   for(const r of g.rows){
    const u=state.snapshot[r.index];
    if(!u||u.boxes.some(b=>b.noOverlay)||await digest(u.text)!==r.sourceSHA||!live(state)||await digest(r.target)!==r.targetSHA||!live(state)||translationIssues(u.text,r.target,true).length||!acceptsApprovedEtchText(u.text,r.target)||!acceptsApprovedBrandText(u.text,r.target))break;
    collected.push([state.rows[r.index],Object.freeze({text:r.target,group:g.group,sourceSHA:r.sourceSHA,targetSHA:r.targetSHA,sourceOnly:true,review:true,paintAuthority:false,ownerApproved:false,primaryOnly:true,literal:r.literal,...(g.nativeOnly===true?{nativeOnly:true}:{})})]);
   }
   if(collected.length===g.rows.length&&primaryCurrent()&&!members.some(overridden)&&live(state)&&(!legacyGuard||legacyGuard()))for(const [u,r] of collected){readings.set(u,r);groupsByUnit.set(u,members);primaryUnits.add(u);if(legacyGuard)ownerPins.set(u,legacyGuard);}
  }
  if(!readings.size||!live(state))return null;
  const token=Object.freeze({});tokens.set(token,{state,readings,groupsByUnit,overridden,primaryUnits,primaryCurrent,ownerPins,terms});return token;
 }catch{return null;}
}
// A complete reviewed technical group can precede the physical split-clip
// hold only as a primary reading, never as drawable text. Require every
// member's independently reconstructed original source and exact target.
export function bindPublicSplitClipPrimaryReadings(token,{doc,section,byUnit,blocked,current}={}){
 try{
  const t=tokens.get(token);
  if(!t||t.state.doc!==doc||t.state.section!==section||!(byUnit instanceof Map)||typeof blocked!=='function'||typeof current!=='function'||!current()||!live(t.state))return;
  const seen=new Set();
  for(const [unit,members] of t.groupsByUnit){
   if(seen.has(unit))continue;for(const u of members)seen.add(u);
   const rows=members.map(u=>({u,claim:byUnit.get(u),reading:publicTechnicalPhraseReading(token,u),prior:t.ownerPins.get(u)}));
   if(rows.some(r=>!r.claim||r.reading?.primaryOnly!==true))continue;
   let valid=true;
   const guard=()=>{if(!valid)return false;try{
    return valid=current()&&live(t.state)&&rows.every(({u,claim,reading,prior})=>{
     const proof=readSplitClipNativeInput(claim,doc,section.p,u),identity=readSplitClipLogicalIdentity(claim,doc,section.p,u);
     // An independently bundled reconstructed whole relation is a
     // separate canonical authority. A differing exact target is not a
     // permission to choose the older public-primary wording.
     const compatible=proof?.kind==='damaged-ligature'&&reviewedReconstructedSingleTargetCompatible({edition:doc.fileDigest,page:section.p,ordinal:proof.ordinal,originalSourceSHA:proof.originalSourceSHA,source:proof.source,targetSHA:reading.targetSHA});
     return compatible&&(!prior||prior())&&proof?.kind==='damaged-ligature'&&identity?.originalSourceSHA===reading.sourceSHA&&identity.logicalSourceSHA===proof.sourceSHA&&
      byUnit.get(u)===claim&&!blocked(u,proof.source)&&completePublicProcedureCandidate(proof.source,reading.text)&&
      printedNumericInvariant(proof.source,reading.text).rawOrderMatch&&admitsDomainSentence(proof.source,reading.text);
    })&&current()&&live(t.state);
   }catch{return valid=false;}};
   if(!guard())continue;
   for(const {u,reading} of rows){
    t.readings.set(u,Object.freeze({...reading,primaryOnly:true,nativeOnly:true,splitClipPrimary:true}));
    t.ownerPins.set(u,guard);
   }
  }
 }catch{}
}
export function publicTechnicalPhraseReading(token,unit){
 try{const t=tokens.get(token);if(t?.ownerPins.has(unit)&&!t.ownerPins.get(unit)())return null;return t&&live(t.state)&&t.groupsByUnit.has(unit)&&(!t.primaryUnits.has(unit)||t.primaryCurrent())&&!t.groupsByUnit.get(unit).some(t.overridden)&&(!t.ownerPins.has(unit)||t.ownerPins.get(unit)())&&live(t.state)?t.readings.get(unit)??null:null;}catch{return null;}
}
// A live public technical/primary source token with the SAME current
// independently approved per-owner reading is not a competing authority.
// Its placement/primary group remains separate; this check only permits
// the exact current semantic roster receipt to supply the reading.
export function sameCurrentPublicTechnicalApprovedOwner(token,unit,approved){
 try{
  const t=tokens.get(token),r=publicTechnicalPhraseReading(token,unit),state=t?.state;
  if(!r||!state||r.sourceOnly!==true||r.paintAuthority!==false||r.ownerApproved!==false||!approved||
     approved.edition!==state.edition||approved.page!==state.p||approved.kind!=='body'||approved.sourceSHA!==r.sourceSHA||approved.targetSHA!==r.targetSHA||approved.translation!==r.text||
     state.doc.sections?.[state.p-1]!==state.section||!state.units.includes(unit)||unit.orig!==unit.text)return false;
  const scope={edition:state.edition,page:state.p,kind:'body'},a=readAcceptedPageAssociation({...scope,source:unit.text}),positive=readPositiveApprovedSense(unit.text,scope);
  return a?.sourceSHA===r.sourceSHA&&a.targetSHA===r.targetSHA&&a.translation===r.text&&a.evidenceSHA===approved.evidenceSHA&&positive?.scope==='exact-source-origin'&&positive.targetSHA===r.targetSHA&&publicTechnicalPhraseReading(token,unit)===r;
 }catch{return false;}
}
// Current source-bound language selection, not physical placement/save
// permission. A complete source row reaches exactly the native model action
// even when its renderer has not yet established independent ownership.
export async function dispatchCurrentPublicTechnicalNativeAction(token,unit,{terms,context,current,translate}={}){
 const t=tokens.get(token),reading=publicTechnicalPhraseReading(token,unit);
 if(!t||reading?.currentNativeApprovedSource!==true||typeof current!=='function'||typeof translate!=='function'||context?.nativeDocumentRef!==t.state.doc||context.nativeSectionRef!==t.state.section||context.nativePageUnits!==t.state.units||context.documentDigest!==t.state.edition||context.sourcePage!==t.state.p)return null;
 const source=unit.text,ordinal=t.state.rows.indexOf(unit),lines=context.nativePageLines;
 const live=()=>current()===true&&context.nativeDocumentRef===t.state.doc&&context.nativeSectionRef===t.state.section&&context.nativePageUnits===t.state.units&&context.documentDigest===t.state.edition&&context.sourcePage===t.state.p&&context.nativePageLines===lines&&Array.isArray(lines)&&lines.length===t.state.rows.length&&lines.every((v,i)=>v===t.state.rows[i].text)&&t.state.rows[ordinal]===unit&&t.state.units[ordinal]===unit&&unit.orig===source&&unit.text===source&&publicTechnicalPhraseReading(token,unit)===reading&&!publicTechnicalUserOverride(source,terms);
 if(!live())return null;
 const canonical=currentPublicTechnicalNativeAuthority(source,{edition:t.state.edition,page:t.state.p,sourceSHA:reading.sourceSHA,terms});
 if(!canonical||canonical.targetSHA!==reading.targetSHA)return null;
 const target=await translate(source,'primary');
 if(!live()||target!==canonical.translation)throw Error('目前原始句義或用語已變更，請重新翻譯此頁。');
 return Object.freeze({text:target,current:live,sourceOnly:true,paintAuthority:false,saveAuthority:false,automaticStore:false});
}
export function publicTechnicalPhraseForSource(token,source,context={},terms=null){
 try{
  const t=tokens.get(token);if(t&&!live(t.state)){for(const guard of t.ownerPins.values())guard();return null;}if(!t||typeof source!=='string'||context.documentDigest!==t.state.edition||context.sourcePage!==t.state.p||!dense(context.nativePageLines)||context.nativePageLines.length!==t.state.rows.length||context.nativePageLines.some((s,i)=>s!==t.state.rows[i].text))return null;
  const units=t.state.rows.filter(u=>u.text===source);if(units.length!==1)return null;
  if(t.ownerPins.has(units[0])&&!t.ownerPins.get(units[0])(terms))return null;
  const reading=publicTechnicalPhraseReading(token,units[0]);
  return reading?.nativeOnly===true?null:reading;
 }catch{return null;}
}

// This marker certifies canonical reading only, never native paint or learning.
const primaryMarks=new WeakMap();
// Passive presence only: no validation callback or translation authority.
export function publicPrimaryBodyReadingMarkPresent(unit){return primaryMarks.has(unit);}
export function clearPublicPrimaryBodyReading(unit){
 const group=primaryMarks.get(unit);
 if(group)for(const member of group.members)if(primaryMarks.get(member)===group)primaryMarks.delete(member);
}
export function readPublicPrimaryBodyReading(unit){
 try{const m=primaryMarks.get(unit);return m&&m.members.every((u,i)=>primaryMarks.get(u)===m&&!u.tr&&publicTechnicalPhraseReading(m.token,u)===m.readings[i])?m.readings[m.members.indexOf(unit)]??null:null;}catch{return null;}
}
// A synchronous native marker-plan lease: the real private committed marker
// groups and complete source token are captured once per plan, not once per
// each requested row/member. Revalidate exact page/primary source around each
// distinct group's own-marker/override checks on every call; never cache validity
// across calls, browser turns, or awaited work. Owner-pinned readings retain
// their existing stricter per-owner callbacks.
export function capturePublicPrimaryBodyReadingSet(entries){
 try{
  if(!Array.isArray(entries)||!entries.length||new Set(entries.map(e=>e?.unit)).size!==entries.length)return null;
  const byToken=new Map();
  for(const {unit,reading} of entries){
   const mark=primaryMarks.get(unit),i=mark?.members.indexOf(unit)??-1,t=mark&&tokens.get(mark.token);
   if(!t||i<0||mark.readings[i]!==reading)return null;
   let record=byToken.get(mark.token);if(!record){record={token:mark.token,t,groups:new Set()};byToken.set(mark.token,record);}
   record.groups.add(mark);
  }
  const groupShape=(m,t)=>m.members.every((u,i)=>primaryMarks.get(u)===m&&!u.tr&&t.primaryUnits.has(u)&&
    t.readings.get(u)===m.readings[i]&&t.groupsByUnit.get(u)?.length===m.members.length&&t.groupsByUnit.get(u).every((v,j)=>v===m.members[j]));
  let valid=true;
  const current=()=>{if(!valid)return false;try{
   for(const {token,t,groups} of byToken.values()){
    if(tokens.get(token)!==t||!live(t.state)||!t.primaryCurrent())return valid=false;
    for(const group of groups){
     if(!groupShape(group,t))return valid=false;
     if(group.members.some(u=>t.ownerPins.has(u))){
      if(readPublicPrimaryBodyReading(group.members[0])!==group.readings[0])return valid=false;
     }else if(group.members.some(t.overridden))return valid=false;
     // Check the actual marker identities again after callbacks; a changed
     // group cannot obtain a new lease or revive an observed invalid plan.
     if(!t.primaryCurrent()||!live(t.state)||[...groups].some(m=>!groupShape(m,t)))return valid=false;
    }
   }
   return true;
  }catch{return valid=false;}};
  return current()?Object.freeze({current}):null;
 }catch{return null;}
}
export function commitPublicPrimaryBodyReadings(token,entries){
 try{
  const t=tokens.get(token);if(!t||!dense(entries)||entries.length!==t.primaryUnits.size||!entries.length||new Set(entries.map(e=>e.u)).size!==entries.length||entries.some(({u,reading})=>!t.primaryUnits.has(u)||publicTechnicalPhraseReading(token,u)!==reading||typeof u.put!=='function'))return false;
  for(const {u} of entries){clearPublicPrimaryBodyReading(u);u.put(null);}
  if(entries.some(({u,reading})=>!!u.tr||publicTechnicalPhraseReading(token,u)!==reading))return false;
  const marked=new Set(),staged=[];
  for(const {u} of entries){
   if(marked.has(u))continue;
   const members=Object.freeze(t.groupsByUnit.get(u).slice()),readings=Object.freeze(members.map(v=>publicTechnicalPhraseReading(token,v)));
   if(readings.some(r=>!r?.primaryOnly)||members.some(v=>!t.primaryUnits.has(v)))return false;
   const group=Object.freeze({token,members,readings});
   staged.push(group);for(const member of members)marked.add(member);
  }
  for(const group of staged)for(const member of group.members)primaryMarks.set(member,group);
  return true;
 }catch{return false;}
}

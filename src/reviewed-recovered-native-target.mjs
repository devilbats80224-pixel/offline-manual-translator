// Prior verified target-only data. Reprove the complete actual source
// recovery role and exact prior owner/context; never grant physical paint.
import pack from './reviewed-recovered-native-target.json' with {type:'json'};
import {nativeRunInCelsiusSourceGroups} from './native-run-in-celsius-source.mjs';
import {boundedSourceSHA256 as sha} from './bounded-source-sha.mjs';
import {captureReviewedFallbackGlossary} from './reviewed-pair-app-bridge.mjs';
import {detectDocumentProfile} from './document-profile.mjs';
import {verifiedPublicSource} from './verified-public-query.mjs';
import {pageSourceContextCurrent} from './upload-coverage.mjs';
import {parseGlossary,renderText} from './core.mjs';
import {defaultTerms} from './glossary.mjs';
import {translationIssues,maintenanceContext} from './translation-quality.mjs';
import {printedNumericInvariant} from './printed-literal-policy.mjs';
import {admitsDomainSentence} from './domain-candidate-admission.mjs';
import {acceptsApprovedBrandText} from './approved-consumable-brands.mjs';
import {acceptsApprovedEtchText} from './etch-equipment-terms.mjs';
import {conditionScreen,exactBrandOrder} from './whole-source-operational-screen.mjs';
const hex=s=>typeof s==='string'&&/^[a-f0-9]{64}$/u.test(s),own=(o,k)=>{const d=o&&Object.getOwnPropertyDescriptor(o,k);return d&&Object.hasOwn(d,'value')?d.value:undefined;};
const index=new Map(),proofs=new WeakMap(),role='native-run-in-celsius-complete-source';
if(pack?.schema==='reviewed-recovered-native-target-v1'&&Array.isArray(pack.rows)&&pack.rows.length<=100){
 const seen=new Set();let valid=true;
 for(const r of pack.rows){
  const k=r.edition+':'+r.page+':'+r.sourceSHA;
  if(Object.keys(r).length!==10||r.role!==role||![r.edition,r.sourceSHA,r.targetSHA,r.rawOwnerSHA,r.geometrySHA,r.reviewSha].every(hex)||!Array.isArray(r.neighborSHAs)||r.neighborSHAs.length!==2||!r.neighborSHAs.every(hex)||!Number.isSafeInteger(r.page)||r.page<1||r.page>400||typeof r.target!=='string'||r.target.length>760||!/\p{Script=Han}/u.test(r.target)||sha(r.target)!==r.targetSHA||seen.has(k)){valid=false;break;}
  seen.add(k);index.set(k,Object.freeze({...r,neighborSHAs:Object.freeze(r.neighborSHAs.slice())}));
 }
 if(!valid)index.clear();
}
const dense=a=>Array.isArray(a)&&Object.getPrototypeOf(a)===Array.prototype&&Reflect.ownKeys(a).length===a.length+1&&Array.from({length:a.length},(_,i)=>Object.getOwnPropertyDescriptor(a,String(i))).every(d=>d&&Object.hasOwn(d,'value'));
const sameStrings=(a,b)=>dense(a)&&a.length===b.length&&b.every((v,i)=>typeof v==='string'&&own(a,String(i))===v);
function contextSourceStamp(context){
 try{
  const fields=['documentScope','automaticMemoryScope','chamberScope','cassetteFeedContext'],refs=fields.map(k=>Object.getOwnPropertyDescriptor(context,k));
  if(refs.some(d=>d&&!Object.hasOwn(d,'value')))return null;
  const v=refs.map(d=>d?.value),third=v[3],keys=third===null||third===undefined?[]:Reflect.ownKeys(third);
  if(v.slice(0,3).some(x=>x!==null&&x!==undefined&&typeof x!=='string'))return null;
  if(third!==null&&third!==undefined&&(Object.getPrototypeOf(third)!==Object.prototype||keys.some(k=>typeof k!=='string'||typeof own(third,k)!=='boolean')))return null;
  const values=new Map(keys.map(k=>[k,own(third,k)]));
  return {current:()=>fields.every((k,i)=>{const d=Object.getOwnPropertyDescriptor(context,k);return Boolean(d)===Boolean(refs[i])&&(!d||Object.hasOwn(d,'value')&&Object.is(d.value,v[i]));})&&
   (third===null||third===undefined||Object.getPrototypeOf(third)===Object.prototype&&Reflect.ownKeys(third).length===keys.length&&keys.every(k=>Object.getOwnPropertyDescriptor(third,k)?.value===values.get(k)))};
 }catch{return null;}
}
function exactContext(doc,section,context){
 const page=section.p,lines=section.units.map(u=>own(u,'orig')),first=doc.sections.slice(0,2).flatMap(s=>s.units.map(u=>own(u,'orig')));
 const adjacent=own(context,'nativeAdjacentPageLines'),near=n=>{const s=doc.sections[page-1+n],q=own(adjacent,n<0?'prev':'next');return s?own(q,'page')===s.p&&sameStrings(own(q,'lines'),s.units.map(u=>own(u,'orig'))):q===null;};
 return own(context,'nativeDocumentRef')===doc&&own(context,'nativeSectionRef')===section&&own(context,'nativePageUnits')===section.units&&own(context,'nativePageView')===section.view&&own(context,'nativePageRotation')===section.view.rotation&&own(context,'documentDigest')===doc.fileDigest&&own(context,'sourcePage')===page&&
  sameStrings(own(context,'nativePageLines'),lines)&&sameStrings(own(context,'nativeDocumentLines'),first)&&near(-1)&&near(1)&&own(context,'maintenanceContext')===maintenanceContext(lines)&&own(context,'documentMaintenanceContext')===maintenanceContext(first);
}
const geometry=unit=>sha(JSON.stringify(unit.boxes.map(b=>['x','y','w','h'].map(k=>Math.round(own(b,k)*1000)))));
const screen=(source,target)=>admitsDomainSentence(source,target)&&printedNumericInvariant(source,target).exact&&!translationIssues(source,target,true).length&&acceptsApprovedBrandText(source,target)&&acceptsApprovedEtchText(source,target)&&conditionScreen(source,target)&&exactBrandOrder(source,target);
// The current genuine recovery source is an independent semantic owner,
// even if a previously reviewed target has since become obsolete. It is
// never native paint custody and never turns a model draft into approval.
export function captureNativeRecoveredCurrentOwner({doc,page,unit,context}={}){
 try{
  const boxes=own(unit,'boxes'),box=own(boxes,'0');if(!box||own(box,'recoveredRunInCelsiusSource')!==true||own(box,'noOverlay')!==true)return null;
  const edition=doc?.fileDigest,section=doc?.sections?.[page-1],units=section?.units,source=own(unit,'orig'),sourceSHA=typeof source==='string'?sha(source):null;
  if(!hex(edition)||!doc.renderComparison||doc.scannedPages?.includes(page)||!Array.isArray(units)||own(unit,'text')!==source||!sourceSHA||!exactContext(doc,section,context))return null;
  const matches=units.flatMap((u,i)=>own(u,'orig')===source&&own(u,'text')===source?[i]:[]);if(matches.length!==1||units[matches[0]]!==unit)return null;
  const ordinal=matches[0],groups=nativeRunInCelsiusSourceGroups(section),claims=groups.flatMap(g=>g.memberOrdinals.flatMap((n,k)=>n===ordinal?[{g,k}]:[]));
  if(claims.length!==1||claims[0].g.role!==role||claims[0].g.sourceOnly!==true||claims[0].g.paintAuthority!==false)return null;
  const {g,k}=claims[0],raw=g.rawOrdinals[k],rawOwnerSHA=sha(JSON.stringify(raw)),geometrySHA=geometry(unit),sections=doc.sections,contextStamp=contextSourceStamp(context);
  if(boxes.length!==1||!raw?.length||!rawOwnerSHA||!geometrySHA||!contextStamp||!contextStamp.current())return null;
  let valid=true;const current=()=>{if(!valid)return false;try{return valid=doc.sections===sections&&doc.fileDigest===edition&&sections[page-1]===section&&section.units===units&&units[ordinal]===unit&&own(unit,'orig')===source&&own(unit,'text')===source&&nativeRunInCelsiusSourceGroups(section)===groups&&
   own(unit,'boxes')===boxes&&boxes.length===1&&own(boxes,'0')===box&&g.rawOrdinals[k]===raw&&geometry(unit)===geometrySHA&&exactContext(doc,section,context)&&contextStamp.current()&&nativeRunInCelsiusSourceGroups(section)===groups;}catch{return valid=false;}};
  return current()?Object.freeze({role,sourceSHA,rawOwnerSHA,geometrySHA,ordinal,current,sourceOnly:true,paintAuthority:false,automaticStore:false}):null;
 }catch{return null;}
}
export function captureReviewedRecoveredNativeTarget({doc,page,unit,profile,terms,context}={}){
 if(!index.size)return null;
 try{
  const source=own(unit,'orig'),edition=doc?.fileDigest,sourceSHA=typeof source==='string'?sha(source):null,seed=index.get(edition+':'+page+':'+sourceSHA);
  if(!seed||!verifiedPublicSource(edition)||detectDocumentProfile(doc.sections)!==profile)return null;
  const owner=captureNativeRecoveredCurrentOwner({doc,page,unit,context});if(!owner||owner.sourceSHA!==seed.sourceSHA||owner.rawOwnerSHA!==seed.rawOwnerSHA||owner.geometrySHA!==seed.geometrySHA)return null;
  const units=doc.sections[page-1].units,ordinal=owner.ordinal,neighbors=[units[ordinal-1]?.orig,units[ordinal+1]?.orig];
  if(neighbors.some((n,i)=>typeof n!=='string'||sha(n)!==seed.neighborSHAs[i])||!screen(source,seed.target))return null;
  const termCurrent=captureReviewedFallbackGlossary(source,terms,profile);if(!termCurrent)return null;
  let valid=true;const current=()=>{if(!valid)return false;try{return valid=owner.current()&&termCurrent()&&owner.current();}catch{return valid=false;}};
  const result=Object.freeze({text:seed.target,sourceSHA,role,rawOwnerSHA:seed.rawOwnerSHA,geometrySHA:seed.geometrySHA,reviewSha:seed.reviewSha,current,sourceOnly:true,paintAuthority:false,automaticStore:false});
  if(!current())return null;proofs.set(result,{source,terms,profile,context,ordinal,seed});return result;
 }catch{return null;}
}
export async function proveReviewedRecoveredNativeTarget(proof,guard=()=>true){
 try{
  const p=proofs.get(proof),live=()=>proof.current()&&guard()===true&&proof.current();if(!p||!live())return false;
  for(const terms of [p.terms,parseGlossary(defaultTerms(p.profile))]){
   let canonical=null;try{canonical=await renderText(p.source,terms,()=>{throw Error('Verified prior target cannot invoke inference');},{...p.context,sourceOrdinal:p.ordinal,allowSentenceRetry:false,allowInstructionRetry:false,verifiedFailedAnchorRetry:null,contextualRetry:null});}catch{}
   if(!live()||['source-context-conflict','inconsistent-procedure-source'].includes(canonical?.issue)||canonical&&typeof canonical.text==='string'&&!canonical.review&&!canonical.untranslated&&canonical.text!==proof.text)return false;
  }
  return live();
 }catch{return false;}
}
export async function prepareReviewedRecoveredNativeTargetPage({doc,section,profile,terms,context,sourceProof,readRevision,current,blocked}={}){
 const out=new Map();if(!index.size)return out;try{
  const groups=section&&nativeRunInCelsiusSourceGroups(section);
  if(!groups?.length||typeof current!=='function'||typeof blocked!=='function'||typeof readRevision!=='function')return out;
  const records=[];
  // Capture every real candidate target before any term/current callback.
  for(const ordinal of new Set(groups.flatMap(g=>g.memberOrdinals))){
   const unit=section.units[ordinal],initial=Object.getOwnPropertyDescriptor(unit,'tr');
   if(initial&&Object.hasOwn(initial,'value'))records.push({unit,initial,valid:true});
  }
  const targetCurrent=r=>{if(!r.valid)return false;const d=Object.getOwnPropertyDescriptor(r.unit,'tr');return r.valid=!!d&&Object.hasOwn(d,'value')&&Object.is(d.value,r.initial.value);};
  const observe=()=>{for(const r of records)targetCurrent(r);};
  let preparing=true;
  for(const record of records){
   const {unit}=record;observe();if(!targetCurrent(record))continue;
   const proof=captureReviewedRecoveredNativeTarget({doc,page:section.p,unit,profile,terms,context});observe();
   if(!proof||!targetCurrent(record))continue;
   let valid=true;const fixed=()=>{if(preparing)observe();if(!targetCurrent(record))return false;const ok=proof.current();if(preparing)observe();return ok&&targetCurrent(record);};
   const live=()=>{if(!valid)return false;try{if(!fixed()||!current()||!fixed()||blocked(unit)||!fixed())return valid=false;const revision=readRevision();return valid=fixed()&&pageSourceContextCurrent(sourceProof,doc,section.p,revision)&&fixed();}catch{return valid=false;}};
   if(!live()||!await proveReviewedRecoveredNativeTarget(proof,live)||!live())continue;
   out.set(unit,Object.freeze({text:proof.text,current:live,sourceOnly:true,paintAuthority:false,automaticStore:false,recoveredTarget:true}));
  }
  observe();const ok=current();observe();
  if(!ok)return new Map();
  for(const [unit,receipt] of out)if(!receipt.current())out.delete(unit);
  observe();for(const record of records)if(!targetCurrent(record))out.delete(record.unit);
  preparing=false;return out;
 }catch{return new Map();}
}

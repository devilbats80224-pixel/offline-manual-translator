// Reviewed strict-native group admission may consume the actual complete
// source graph. An ordinary page's source-derived reading/visual archive
// does not require that native graph. This planner never hydrates anything:
// unknown/partial whole-source groups are deferred without blocking other
// page work, and only a genuine explicit all-native request revisits them.
export function planOrdinaryReviewedGroupSource({doc,knownPages,prepared,deferred,explicitNativeAll=false}={}){
 try{
  const sections=doc?.sections;if(!Array.isArray(sections)||!(knownPages instanceof Set)||!(deferred instanceof Set))return null;
  const lazy=doc.lazyNativeGeometry===true,hydrated=p=>!lazy||doc.nativePageHydrated?.(p)===true;
  const wholeReady=sections.every(s=>s?.p&&hydrated(s.p));
  const validPage=p=>Number.isSafeInteger(p)&&p>=1&&p<=sections.length&&sections[p-1]?.p===p&&knownPages.has(p);
  const canPrepareNativeGroup=p=>validPage(p)&&wholeReady&&hydrated(p);
  const deferWholeSource=p=>validPage(p)&&hydrated(p)&&!wholeReady;
  const retry=explicitNativeAll&&wholeReady&&prepared instanceof Set?[...deferred].filter(p=>prepared.has(p)&&canPrepareNativeGroup(p)):[];
  const next=retry.length?new Set([...prepared].filter(p=>!retry.includes(p))):prepared;
  return Object.freeze({wholeReady,canPrepareNativeGroup,deferWholeSource,prepared:next});
 }catch{return null;}
}

// Planning only. An exact installed source row with a historical alternate
// target cannot be presented as the current reviewed primary reading before
// the existing native source proof has actually been assembled. Completed
// source-derived archive pages independently retain their current reading.
import catalogue from './public-reconstructed-body-catalog.json' with {type:'json'};
import {retainedInstalledBodySource,retainedInstalledBodyDraft} from './reviewed-results-pack.mjs';
import {readAcceptedPageAssociation,exactCurrentApprovedNativeBodyAuthority} from './reviewed-accepted-page-associations.mjs';
import {boundedSourceSHA256 as sha} from './bounded-source-sha.mjs';
import {readPublicReconstructedPrimaryGroups,currentPublicReconstructedSupplementalReading} from './public-reconstructed-body-reading.mjs';
import {projectRequiredTerminology} from './required-chamber-terminology.mjs';
import {captureReviewedReconstructedTermIntent} from './reconstructed-history-reading.mjs';
import {printedNumericInvariant} from './printed-literal-policy.mjs';
import {conditionScreen,exactBrandOrder} from './whole-source-operational-screen.mjs';
import {translationIssues} from './translation-quality.mjs';
const primaryByEdition=new Map();
for(const g of catalogue){
 const rows=[...(g.primaryGroups??[]).flatMap(x=>x.rows??[]),...(g.legacyCompletePrimary??[]).flatMap(x=>{const member=g.members?.[x.member];return member?.sourceSHA===x.sourceSHA&&member.targetSHA===x.targetSHA?[{...member,conditional:true}]:[];})];
 if(rows.length){let pages=primaryByEdition.get(g.edition);if(!pages)primaryByEdition.set(g.edition,pages=[]);pages.push({page:g.page,pageCount:g.pageCount,rows});}
}
// Reading authority is independent of retired/active physical frames.
// A unique current exact original source approval can be a different natural
// wording than the older conditional reconstructed primary. The immutable
// installed reading and positive approval must agree, and a live edited,
// unresolved or altered source/target is never admitted by this route.
function currentApprovedInstalledPrimaryReading({prior,edition,page,ordinal,source,target,unresolved}){
 try{
  const installed=retainedInstalledBodyDraft(prior,edition,page,ordinal,source),approved=readAcceptedPageAssociation({edition,page,kind:'body',source});
  return installed?.unresolved===false&&unresolved===false&&installed.target===target&&approved?.translation===target&&exactCurrentApprovedNativeBodyAuthority(approved,{edition,page,source})&&printedNumericInvariant(source,target).exact&&conditionScreen(source,target)&&exactBrandOrder(source,target)&&!translationIssues(source,target,true).length;
 }catch{return false;}
}
export function pendingOrdinaryReconstructedPrimaryPages({doc,prior,archiveCurrent=()=>false,blocked=()=>false}={}){
 try{
  if(!doc||doc.lazyNativeGeometry!==true||!Array.isArray(doc.sections)||typeof archiveCurrent!=='function'||typeof blocked!=='function')return [];
  return (primaryByEdition.get(doc.fileDigest)??[]).filter(g=>{
   const s=doc.sections[g.page-1],body=prior?.body?.[g.page-1];if(g.pageCount!==doc.sections.length||s?.p!==g.page||!body||archiveCurrent(g.page)===true)return false;
   return g.rows.some(r=>{const u=s.units?.[r.index],source=u?.orig,target=body.result?.[r.index];return typeof source==='string'&&source===u.text&&retainedInstalledBodySource(prior,doc.fileDigest,g.page,r.index,source)&&sha(source)===r.sourceSHA&&typeof target==='string'&&sha(target)!==r.targetSHA&&!blocked(source)&&!currentApprovedInstalledPrimaryReading({prior,edition:doc.fileDigest,page:g.page,ordinal:r.index,source,target,unresolved:body.unresolved?.[r.index]??false});});
  }).map(g=>g.page).sort((a,b)=>a-b);
 }catch{return [];}
}

// Check the actual exact private source receipt and current body after the
// existing one-open hydration. An older alternate cannot release Save.
// A conditional role may remain source-only only when the body retains its
// original text and the independently proven supplemental reading exists.
export function ordinaryReconstructedPrimaryPagesCurrent({doc,prior,body,pages,ordinaryTerms=null}={}){
 try{
  if(!doc||!Array.isArray(body)||!(pages instanceof Set)||!pages.size)return false;
  const records=primaryByEdition.get(doc.fileDigest)??[];
  for(const page of pages){
   const g=records.find(x=>x.page===page),s=doc.sections[page-1],b=body[page-1],proof=doc.publicReconstructedBodyReadingAt?.(page);
   const primary=readPublicReconstructedPrimaryGroups(proof,{edition:doc.fileDigest,section:s,sections:doc.sections});
   if(!g||!s||!b)return false;
   for(const r of g.rows){
    const source=s.units[r.index]?.orig,target=b.result?.[r.index];
    if(!retainedInstalledBodySource(prior,doc.fileDigest,page,r.index,source)||b.lines?.[r.index]!==source||sha(source)!==r.sourceSHA)return false;
    if(currentApprovedInstalledPrimaryReading({prior,edition:doc.fileDigest,page,ordinal:r.index,source,target,unresolved:b.unresolved?.[r.index]??false}))continue;
    if(!proof)return false;
    const admitted=primary?.some(q=>q.rows.some(x=>x.index===r.index&&x.sourceSHA===r.sourceSHA&&x.targetSHA===r.targetSHA));
    if(admitted&&sha(target)===r.targetSHA)continue;
    // Ordinary current reading may differ only by the independently
    // required terminology projection of the exact private source target.
    // The old primary source token and native paint/Save gate stay strict.
    if(admitted&&ordinaryTerms instanceof Map&&typeof r.target==='string'&&sha(r.target)===r.targetSHA){
     const intent=captureReviewedReconstructedTermIntent(ordinaryTerms,source);
     const projected=intent&&projectRequiredTerminology(source,r.target,ordinaryTerms,{retainHeldReading:true});
     if(intent?.()&&typeof projected==='string'&&target===projected&&printedNumericInvariant(source,projected).exact&&conditionScreen(source,projected)&&exactBrandOrder(source,projected)&&!translationIssues(source,projected,true).length)continue;
    }
    if(!r.conditional||target!==source||!currentPublicReconstructedSupplementalReading(proof,{edition:doc.fileDigest,section:s,sections:doc.sections,sourceSHA:r.sourceSHA,targetSHA:r.targetSHA}))return false;
   }
  }
  return true;
 }catch{return false;}
}

// A retained targeted visual request must not hydrate or fail unrelated
// reconstructed native pages. Keep those pages pending for whole-document
// Save; this only restricts the initial selected preview source preflight.
export function selectedOrdinaryReconstructedPending(job){
 const pending=job?.ordinaryReconstructedReadingPending;
 if(!(pending instanceof Set)||!pending.size)return new Set();
 const plan=job.retainedPreviewPlan;
 if(!plan)return new Set(pending);
 return new Set([...pending].filter(p=>plan.pages.includes(p)));
}


// Keep independent selected pages usable if another real source-primary
// preflight remains held. No pending page is silently counted/rendered.
export const ordinarySelectedPrimaryHeld=(job,page)=>Boolean(job?.retainedPreviewPlan&&job.ordinaryReconstructedReadingPending?.has(page));
export function firstOrdinarySelectedSourcePage(job,fallback=1){
 if(!job?.retainedPreviewPlan)return fallback;
 return job.retainedPreviewPlan.pages.find(p=>!ordinarySelectedPrimaryHeld(job,p))??null;
}

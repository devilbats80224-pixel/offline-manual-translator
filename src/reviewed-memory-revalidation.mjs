import {canonicalMiraWipeReading} from './approved-domain-relations.mjs';
import {readAcceptedPageAssociation,readPositiveApprovedSense} from './reviewed-accepted-page-associations.mjs';
import {conditionScreen,exactBrandOrder} from './whole-source-operational-screen.mjs';
import {acceptsApprovedBrandText} from './approved-consumable-brands.mjs';
// A reviewed document-local TM record remains a reading candidate, not
// permanent authority over a newer exact independently verified relation.
// Recheck stale printed-identity readings, never repair with inference.
import {lookupReviewedPdfPage,hasReviewedPdfPage} from './reviewed-pdf-reuse.mjs';
import {renderText,parseGlossary,preserveInstruction} from './core.mjs';
import {defaultTerms} from './glossary.mjs';
import {translationIssues} from './translation-quality.mjs';
import {admitsDomainSentence} from './domain-candidate-admission.mjs';
import {printedNumericInvariant} from './printed-literal-policy.mjs';
import {captureImageCoverageContext,pageSourceContextCurrent} from './upload-coverage.mjs';
import {boundedSourceSHA256} from './bounded-source-sha.mjs';
import legacyProductSupersessions from './reviewed-legacy-product-role-supersessions.json' with {type:'json'};

const digest=/^[a-f0-9]{64}$/u;
// Exact current independently approved source origins supersede the stale
// product-role text in the older reviewed PDF table. This catalogue contains
// only source/target/proof digests, not a second translation memory.
const productSupersessions=new Map(legacyProductSupersessions.rows.map(r=>[r.edition+':'+r.page+':'+r.ordinal,r]));
function productSupersession(edition,page,ordinal,source,prior){
 const r=productSupersessions.get(edition+':'+page+':'+ordinal);
 return r&&boundedSourceSHA256(source)===r.sourceSHA&&boundedSourceSHA256(prior)===r.priorSHA?r:null;
}
const relevantProductOverride=(terms,source)=>[terms?.userKeys,terms?.conflicts].some(set=>set instanceof Set&&[...set].some(k=>typeof k==='string'&&k.trim()&&source.toLowerCase().includes(k.trim().toLowerCase())));
const holdProduct=(source,prior)=>Object.freeze({prior,draft:Object.freeze({text:prior,caution:preserveInstruction(source),review:true,untranslated:true,issue:'stale-reviewed-product-role',pageBoundRecovery:true,reviewedMemoryRefresh:true})});
// This one independently reviewed role uses natural Chinese material-before-
// chamber grammar. The proof is exact source/target and source-page scoped;
// the generic printed-brand order gate remains unchanged.
function exactApprovedMaterialBeforeChamber(r,source,target){
 const p=r?.brandRoleReorderProof;
 return p?.role==='natural-zh-wipe-material-before-chamber-object'&&
  boundedSourceSHA256(JSON.stringify(['exact-reviewed-legacy-brand-role-reorder-v1',r.edition,r.page,r.ordinal,r.sourceSHA,r.targetSHA,r.evidenceSHA,p.archiveProofSHA,p.role]))===p.proofSHA&&
  boundedSourceSHA256(source)===r.sourceSHA&&boundedSourceSHA256(target)===r.targetSHA&&
  source.includes('wiping the DPS® chamber with the dampened UltraSOLV® Sponge')&&
  target.includes('使用沾濕的 UltraSOLV® Sponge 無塵清潔海綿擦拭 DPS® 腔室');
}
function reproveLegacyProductSupersession(r,{source,prior,terms,profile,context,current}){
 if(!r||!current()||relevantProductOverride(terms,source)||(profile!=='fab'&&profile!=='litho')||context.nativePageLines?.[r.ordinal]!==source||context.nativePageLines.filter(s=>s===source).length!==1)return null;
 const accepted=readAcceptedPageAssociation({edition:r.edition,page:r.page,kind:'body',source}),positive=readPositiveApprovedSense(source,{edition:r.edition,page:r.page,kind:'body'}),t=accepted?.translation;
 if(accepted?.sourceSHA!==r.sourceSHA||accepted.targetSHA!==r.targetSHA||accepted.evidenceSHA!==r.evidenceSHA||positive?.scope!=='exact-source-origin'||positive.targetSHA!==r.targetSHA||
    canonicalMiraWipeReading(source,t)!==t||!acceptsApprovedBrandText(source,t)||!printedNumericInvariant(source,t).exact||!conditionScreen(source,t)||(!exactBrandOrder(source,t)&&!exactApprovedMaterialBeforeChamber(r,source,t))||!admitsDomainSentence(source,t)||translationIssues(source,t,true).length||!current())return null;
 return Object.freeze({prior,draft:Object.freeze({text:t,caution:preserveInstruction(source),review:false,verifiedProcedure:false,sourceOnlyCandidate:true,pageBoundRecovery:true,reviewedMemoryRefresh:true})});
}

// The legacy warning itself is a complete authored group but its accepted
// archive retains two printed native members. Verify both old owner slots
// and both current accepted source origins together; never accept a fragment
// or synthesize the missing peer. The joined reading is checked only as a
// whole, and the actual resulting source-bound members remain independently
// traceable to their approved page.
function legacyProductGroupActions({edition,page,rows,sources,priors,terms,profile,context,hasContext,overridden,current}){
 const out=new Map();
 for(const g of legacyProductSupersessions.groups??[]){
  if(g.edition!==edition||g.page!==page)continue;
  const matched=g.members.map(m=>({m,u:rows[m.ordinal],source:sources[m.ordinal],prior:priors.get(rows[m.ordinal])}));
  if(matched.some(x=>!x.u||boundedSourceSHA256(x.source)!==x.m.sourceSHA||boundedSourceSHA256(x.prior)!==x.m.priorSHA))continue;
  const source=matched.map(x=>x.source).join(' '),raw=matched.map(x=>readAcceptedPageAssociation({edition,page,kind:'body',source:x.source}));
  const complete=boundedSourceSHA256(JSON.stringify(['exact-reviewed-legacy-whole-warning-v1',g.edition,g.page,g.role,g.archiveProofSHA,g.wholeSourceSHA,g.wholeTargetSHA,g.members]))===g.proofSHA&&
   raw.every((a,i)=>a?.sourceSHA===matched[i].m.sourceSHA&&a.targetSHA===matched[i].m.targetSHA&&a.evidenceSHA===matched[i].m.evidenceSHA)&&new Set(raw.map(a=>a?.evidenceSHA)).size===1;
  const target=complete?raw.map(a=>a.translation.trim()).join(' '):null;
  const accepted=hasContext&&current()&&(profile==='fab'||profile==='litho')&&complete&&!relevantProductOverride(terms,source)&&
   matched.every(x=>!overridden(x.u)&&context.nativePageLines[x.m.ordinal]===x.source&&context.nativePageLines.filter(s=>s===x.source).length===1)&&
   boundedSourceSHA256(source)===g.wholeSourceSHA&&boundedSourceSHA256(target)===g.wholeTargetSHA&&
   canonicalMiraWipeReading(source,target)===target&&acceptsApprovedBrandText(source,target)&&printedNumericInvariant(source,target).exact&&conditionScreen(source,target)&&exactBrandOrder(source,target)&&admitsDomainSentence(source,target)&&!translationIssues(source,target,true).length&&current();
  for(const [i,x] of matched.entries())out.set(x.u,accepted?Object.freeze({prior:x.prior,draft:Object.freeze({text:raw[i].translation,caution:preserveInstruction(x.source),review:false,verifiedProcedure:false,sourceOnlyCandidate:true,pageBoundRecovery:true,reviewedMemoryRefresh:true})}):holdProduct(x.source,x.prior));
 }
 return out;
}
const same=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
const sourceOwn=u=>typeof u?.text==='string'&&u.orig===u.text;
const hold=(source,prior)=>Object.freeze({prior,draft:Object.freeze({text:prior,caution:preserveInstruction(source),
 review:true,untranslated:true,issue:'stale-reviewed-printed-identity',pageBoundRecovery:true,reviewedMemoryRefresh:true})});
// A restored/partial cache may contain a deterministic older result rather
// than the original archived TM bytes. Only the newly typed complete
// material-role defect admits the same independently re-proved action.
export function reviewedMemoryShouldRefresh(action,source,saved){
 return !!action&&typeof saved==='string'&&(saved===action.prior||staleMira(source,saved)||translationIssues(source,saved,true).includes('mirawipe-material-role'));
}
const staleMira=(source,target)=>typeof target==='string'&&canonicalMiraWipeReading(source,target)!==target;
const staleRole=(source,target)=>staleMira(source,target)||translationIssues(source,target,true).some(issue=>issue==='changed-trademark'||issue==='mirawipe-material-role');
const clean=(s,r)=>r?.verifiedProcedure===true&&!r.review&&!r.issue&&!r.untranslated&&!r.pageBoundRecovery&&
 typeof r.text==='string'&&/\p{Script=Han}/u.test(r.text)&&admitsDomainSentence(s,r.text)&&
 printedNumericInvariant(s,r.text).exact&&!translationIssues(s,r.text,true).length;

// Presence, not merely currently accepted lookup, prevents a page-local
// refresh from overriding a deliberate correction in either active scope.
// Use the same normalized source key as the existing correction store.
export function reviewedMemoryOverridePresent(items,scope,exactScope,source){
 const normalized=value=>typeof value==='string'?value.trim().replace(/\s+/gu,' '):null;
 const key=normalized(source);
 return !Array.isArray(items)||!key||items.some(item=>(item?.scope===scope||item?.scope===exactScope)&&normalized(item.source)===key);
}

// The source graph includes every native page, exact edition and page order,
 // selected row geometry and original text. Re-read effective vocabulary
 // from the live job, not from the captured Map alone.
export function captureReviewedMemorySource({doc,section,terms,profile,current,revision,readTerms,readProfile}){
 const page=section?.p,edition=doc?.fileDigest;
 // An impossible catalogue hit cannot use this guard. Do not capture the
 // entire document again in fresh, restored, partial or warm processing.
 if(!hasReviewedPdfPage(edition,page))return ()=>false;
 const stamp=map=>map instanceof Map?JSON.stringify([...map]):null;
 let expected,token,revoked=false;
 try{expected=stamp(terms);token=captureImageCoverageContext(doc,page,revision());}catch{}
 return ()=>{
  if(revoked)return false;
  try{
   const ok=!!token&&expected!==null&&current()&&doc.fileDigest===edition&&section.p===page&&
    doc.sections[page-1]===section&&readProfile()===profile&&expected===stamp(terms)&&expected===stamp(readTerms())&&
    pageSourceContextCurrent(token,doc,page,revision());
   if(!ok)revoked=true;return ok;
  }catch{revoked=true;return false;}
 };
}

// Pure reproof of a candidate already selected by exact TM source custody.
// This helper by itself grants no authority to store or apply any reading.
export async function revalidatePrintedIdentityCandidate({source,prior,terms,profile,context,current}={}){
 if(typeof source!=='string'||typeof prior!=='string'||!staleRole(source,prior))return null;
 if(typeof current!=='function'||!current())throw Error('Reviewed source context changed');
 // An older exact reviewed reading may have used the generic cloth
 // designation. The current exact approved source-origin pair is stronger
 // than that stale candidate, but not a verified procedure or paint grant.
 if(staleMira(source,prior)){
  const override=[terms?.userKeys,terms?.conflicts].some(set=>set instanceof Set&&[...set].some(k=>typeof k==='string'&&/\b(?:mirawipes?|wipers?|cloths?)\b/iu.test(k)));
  const edition=context?.documentDigest,page=context?.sourcePage,ordinal=context?.sourceOrdinal;
  if(override)return hold(source,prior);
  if((profile==='fab'||profile==='litho')&&Number.isSafeInteger(ordinal)&&context?.nativePageLines?.[ordinal]===source&&context.nativePageLines.filter(s=>s===source).length===1){
   const r=readAcceptedPageAssociation({edition,page,kind:'body',source}),positive=r&&readPositiveApprovedSense(source,{edition,page,kind:'body'}),t=r?.translation;
   if(r&&positive?.scope==='exact-source-origin'&&positive.targetSHA===r.targetSHA&&canonicalMiraWipeReading(source,t)===t&&acceptsApprovedBrandText(source,t)&&printedNumericInvariant(source,t).exact&&conditionScreen(source,t)&&exactBrandOrder(source,t)&&admitsDomainSentence(source,t)&&!translationIssues(source,t,true).length&&current())
    return Object.freeze({prior,draft:Object.freeze({text:t,caution:preserveInstruction(source),review:false,verifiedProcedure:false,sourceOnlyCandidate:true,pageBoundRecovery:true,reviewedMemoryRefresh:true})});
  }
  // An unrelated source has no exact pair authority. Keep the preexisting
  // deterministic current procedure reproof, never use the model.

 }
 const prove=async map=>{let invoked=false;try{
  const r=await renderText(source,map,()=>{invoked=true;throw Error('Reviewed memory cannot invoke inference');},context);
  return !invoked&&clean(source,r)?r:null;
 }catch{return null;}};
 const updated=await prove(terms);
 if(!current())throw Error('Reviewed source context changed');
 const independent=updated&&(profile==='fab'||profile==='litho')?await prove(parseGlossary(defaultTerms(profile))):null;
 if(!current())throw Error('Reviewed source context changed');
 const accepted=updated!==null&&independent?.text===updated.text;
 if(!accepted)return hold(source,prior);
 const draft={text:updated.text,caution:preserveInstruction(source),review:false,verifiedProcedure:true,pageBoundRecovery:true,reviewedMemoryRefresh:true};
 return Object.freeze({prior,draft:Object.freeze(draft)});
}

export async function revalidateReviewedPdfPage({edition,page,units,terms,profile,context,current=()=>true,sourceCurrent=()=>false,overridden=()=>false}={}){
 // Same table as lookup: absence grants no target or permission and the
 // original empty-result current() semantics are unchanged. Positive scopes
 // still take every prior source/override/current/review check.
 if(!hasReviewedPdfPage(edition,page))return Object.freeze({readings:new Map(),actions:new Map(),current:()=>true});
 const rows=Array.isArray(units)?units.slice():[],sources=rows.map(u=>u?.text),termStamp=terms instanceof Map?JSON.stringify([...terms]):null;
 const contextStamp=context&&[context.nativePageLines,context.maintenanceContext,context.documentMaintenanceContext,context.documentScope];
 const hasContext=digest.test(edition??'')&&Number.isSafeInteger(page)&&page>0&&rows.every(sourceOwn)&&
  context?.documentDigest===edition&&context?.sourcePage===page&&Array.isArray(context.nativePageLines)&&same(sources,context.nativePageLines)&&
  (profile==='fab'||profile==='litho')&&termStamp!==null;
 let revoked=false;
 const overrideStamp=rows.map(u=>Boolean(overridden(u)));
 const live=()=>{if(revoked)return false;try{
  const sourceBound=current()&&sourceCurrent()&&same(units,rows)&&rows.every((u,i)=>sourceOwn(u)&&u.text===sources[i]&&Boolean(overridden(u))===overrideStamp[i]);
  const ok=sourceBound&&(!hasContext||(JSON.stringify([...terms])===termStamp&&context.documentDigest===edition&&context.sourcePage===page&&same(sources,context.nativePageLines)&&
   same(contextStamp,[context.nativePageLines,context.maintenanceContext,context.documentMaintenanceContext,context.documentScope])));
  if(!ok)revoked=true;return ok;
 }catch{revoked=true;return false;} };
 const priors=await lookupReviewedPdfPage(edition,page,units);
 const actions=new Map(),readings=new Map(priors);
 const groupActions=legacyProductGroupActions({edition,page,rows,sources,priors,terms,profile,context,hasContext,overridden,current:live});
 // Existing exact grouped readings are unchanged absent a specifically
 // detected printed-identity discrepancy; do not blanket-reject fragments.
 for(const [u,prior] of priors){
  const i=rows.indexOf(u),source=sources[i],supersession=productSupersession(edition,page,i,source,prior);
  if(groupActions.has(u)){
   readings.delete(u);
   if(!live())throw Error('Reviewed source context changed');
   const action=groupActions.get(u);actions.set(u,action);
   if(!action.draft.untranslated)readings.set(u,action.draft.text);
   continue;
  }
  if(supersession){
   readings.delete(u);
   if(!live())throw Error('Reviewed source context changed');
   const action=hasContext&&!overridden(u)?reproveLegacyProductSupersession(supersession,{source,prior,terms,profile,context,current:live}):null;
   if(!live())throw Error('Reviewed source context changed');
   actions.set(u,action??holdProduct(source,prior));
   if(action)readings.set(u,action.draft.text);
   continue;
  }
  if(typeof source!=='string'||!staleRole(source,prior))continue;
  readings.delete(u);
  if(!live())throw Error('Reviewed source context changed');
  if(overridden(u)){actions.set(u,hold(source,prior));continue;}
  if(!hasContext){actions.set(u,hold(source,prior));continue;}
  const ctx={documentDigest:edition,sourcePage:page,sourceOrdinal:i,nativePageLines:[...sources],
   maintenanceContext:context.maintenanceContext===true,documentMaintenanceContext:context.documentMaintenanceContext===true,
   documentScope:context.documentScope,allowSentenceRetry:false,allowInstructionRetry:false};
  const action=await revalidatePrintedIdentityCandidate({source,prior,terms,profile,context:ctx,current:live});
  if(!action||!live())throw Error('Reviewed source context changed');
  actions.set(u,action);
  if(!action.draft.untranslated)readings.set(u,action.draft.text);
 }
 const actionSnapshot=[...actions],readingSnapshot=[...readings];
 const currentResult=()=>{
  if(!actionSnapshot.length)return true;
  if(!live())return false;
  const exact=(map,snapshot)=>map.size===snapshot.length&&[...map].every(([k,v],i)=>k===snapshot[i][0]&&v===snapshot[i][1]);
  if(!exact(actions,actionSnapshot)||!exact(readings,readingSnapshot)){revoked=true;return false;}
  return true;
 };
 return Object.freeze({readings,actions,current:currentResult});
}

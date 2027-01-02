import {compileCurrentApprovedDomainSource} from './reviewed-accepted-page-associations.mjs';
import {approvedCompleteContextAlias} from './reviewed-approved-native-context-alias.mjs';
import {currentReviewedLexicalTargetSHA} from './reviewed-current-lexical-target.mjs';
import {proveCurrentClosedLabelAlias} from './reviewed-current-closed-label-alias.mjs';
// Exact-context translation associations. The bundled/reviewer provenance
// adapter is intentionally separate from the index: typed QA observations,
// imports, fuzzy matches and source-only readings never certify themselves.
import {captureAutomaticSourceGraph,detectAutomaticMemoryScope} from './automatic-translation-memory.mjs';
import {detectDocumentProfile} from './document-profile.mjs';
import {admitsDomainSentence} from './domain-candidate-admission.mjs';
import {printedNumericInvariant,printedSafeLabelRole} from './printed-literal-policy.mjs';
import {translationIssues} from './translation-quality.mjs';
import {safeLabels} from './core.mjs';
import {exactReviewedContextualLabel,reviewedContextualLabelRoles} from './reviewed-contextual-labels.mjs';
import {exactReviewedEquipmentNoun,exactReviewedNavigationLabel} from './reviewed-pair-role-reproof.mjs';
import {captureDocumentSourceContext,captureImageCoverageContext,pageSourceContextCurrent,ownPageSourceContextCurrent,sealedOwnPageSourceContextCurrent} from './upload-coverage.mjs';
import {proveCurrentReviewedLexicalTarget} from './reviewed-current-lexical-target.mjs';
import {recordReviewedPairEligibility,reviewedPairEligibilityObservationEnabled} from './local-model-request-observation.mjs';

const hex=s=>typeof s==='string'&&/^[a-f0-9]{64}$/u.test(s);
const own=(o,k)=>{const d=o&&Object.getOwnPropertyDescriptor(o,k);return d&&Object.hasOwn(d,'value')?d.value:undefined;};
const dense=(a,n)=>Array.isArray(a)&&Object.getPrototypeOf(a)===Array.prototype&&a.length<=n&&Reflect.ownKeys(a).length===a.length+1&&Array.from({length:a.length},(_,i)=>Object.getOwnPropertyDescriptor(a,String(i))).every(d=>d&&Object.hasOwn(d,'value'));
const closed=(o,keys)=>o&&Object.getPrototypeOf(o)===Object.prototype&&Reflect.ownKeys(o).length===keys.length&&keys.every(k=>Object.hasOwn(o,k)&&Object.hasOwn(Object.getOwnPropertyDescriptor(o,k),'value'));
const hash=async s=>Array.from(new Uint8Array(await globalThis.crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))),b=>b.toString(16).padStart(2,'0')).join('');
const keys=['edition','page','ordinal','sourceSHA','targetSHA','target','sourceNativeSHA','sourceGeometrySHA','nativeAnchorSHA','contextSHA','profile','scope','role','state','reviewEvidenceSHA'];
const states=new Set(['approved-complete','verified-relation','context-verified-relation','page-local-context-verified','typed-role-verified','typed-label-verified','named-header-verified','structural-role-verified','source-only','candidate']);
const typedRoles=new Set(['short-label','native-caption','figure-caption','profilometer-ui','structural-heading','preparation-label','short-complete-action','equipment-ui','pm-summary-label','counted-bom','material-caption','residue-tool-label','maintenance-stage-heading','known-institution-heading','revision-column-heading','signed-revision-record','document-section-heading']);
const namedHeaderRoles=new Set(['named-maintenance-procedure-header','named-equipment-procedure-title','named-equipment-module-heading']);
const closedLabelRoles=new Set(['document-reference-disclaimer','note-heading','objective-heading','procedure-comparison-heading','instructions-heading','revision-date-heading','vacuum-residue-heading','vacuum-maintenance-method-heading','process-residue-heading','asml-stepper-title','vacuum-components-heading','recovery-time-label','vacuum-chamber-noun','wafer-workpiece-noun','navigation-control-label','navigation-equipment-heading','navigation-printed-revision','navigation-numbered-section','navigation-figure-caption',...reviewedContextualLabelRoles]);
const roles=new Set(['complete-native-prose','source-context-fragment','protected-literal','unbound','printed-step-heading',...typedRoles,...namedHeaderRoles,...closedLabelRoles]);
const local=r=>['page-local-context-verified','typed-role-verified','typed-label-verified'].includes(r.state);
const structural=r=>r.state==='structural-role-verified';
const stepSource=s=>/^Step [0-9]{1,3}[a-z]?:$/u.test(s);
const sensitive=/\b(?:password|passcode|api[- ]?key|secret token|private key|username|login credentials)\b|(?:https?:\/\/|www\.)/iu;
const cleanText=(s,max)=>typeof s==='string'&&s.length<=max&&Boolean(s.trim())&&!/[\u0000-\u001f\u007f]/u.test(s)&&!sensitive.test(s);
const role='complete-native-prose';
const deterministic=r=>['verified-relation','context-verified-relation','page-local-context-verified','typed-role-verified','typed-label-verified','named-header-verified','structural-role-verified'].includes(r.state);
const approved=r=>structural(r)?r.role==='printed-step-heading':r.state==='typed-role-verified'?typedRoles.has(r.role):r.state==='typed-label-verified'?closedLabelRoles.has(r.role):r.state==='named-header-verified'?namedHeaderRoles.has(r.role):r.role===role&&(r.state==='approved-complete'||deterministic(r));
const profileValid=r=>structural(r)?r.profile===null&&r.scope===null:
 local(r)&&r.profile===null?r.scope===null:
 ['fab','litho'].includes(r.profile)&&(r.scope===null||typeof r.scope==='string'&&/^(?:fab|litho):[a-z0-9-]{1,100}$/u.test(r.scope));
// This index is explicitly for English → Traditional Chinese (Taiwan).
// The physical occurrence evidence key is never the semantic lookup key.
const contextKey=r=>JSON.stringify(['en','zh-Hant-TW',r.sourceSHA,r.contextSHA,r.profile,r.scope,r.role]);
const occurrenceKey=r=>JSON.stringify([r.edition,r.page,r.ordinal,r.sourceNativeSHA,r.sourceGeometrySHA,r.nativeAnchorSHA]);
const indexes=new WeakMap(),documents=new WeakMap(),pairReceipts=new WeakMap(),committedReviewedAssociations=new WeakMap();
const reviewedSourceSnapshots=new WeakMap();
function snapshotList(list,fields){
 const refs=list.slice(),values=refs.map(r=>closed(r,fields)?Object.freeze(Object.fromEntries(fields.map(k=>[k,own(r,k)]))):null);
 return {values,current:()=>dense(list,20000)&&list.length===refs.length&&refs.every((r,i)=>list[i]===r&&
  (values[i]===null?!closed(r,fields):closed(r,fields)&&fields.every(k=>Object.is(own(r,k),values[i][k]))))};
}


async function checkedRecord(input,verifyReview){
 if(!closed(input,keys))return null;
 const r=Object.freeze(Object.fromEntries(keys.map(k=>[k,own(input,k)])));
 if(![r.edition,r.sourceSHA,r.targetSHA,r.sourceNativeSHA,r.sourceGeometrySHA,r.nativeAnchorSHA,r.contextSHA,r.reviewEvidenceSHA].every(hex)||
    !Number.isSafeInteger(r.page)||r.page<1||r.page>400||!Number.isSafeInteger(r.ordinal)||r.ordinal<1||r.ordinal>1500||
    !profileValid(r)||
    !roles.has(r.role)||!states.has(r.state)||(deterministic(r)||r.state==='approved-complete')&&!approved(r)||
    (r.state==='approved-complete'?(!cleanText(r.target,2200)||await hash(r.target)!==r.targetSHA):r.target!==null))return null;
 // Approval comes from the independent trusted registry, not input.state.
 // Only that adapter can say a record has the exact review disposition.
 if(await verifyReview(r)!==r.state)return null;
 return r;
}
export async function buildReviewedPairIndex(records,{verifyReview,verifyApprovedOccurrence,verifyApprovedFallback,verifyCurrentLexicalTarget,verifyClosedLabelAlias,verifyApprovedContextAlias}={}){
 try{
  if(!dense(records,20000)||typeof verifyReview!=='function')return null;
  const byContext=new Map(),bySource=new Map(),byOccurrence=new Map();
  const snapshot=snapshotList(records,keys),snapshots=snapshot.values,seen=new Set();
  let admitted=0,held=0;
  // Bounded batches, not one asynchronous browser/worker operation per page.
  for(let i=0;i<snapshots.length;i+=128){
   const checked=await Promise.all(snapshots.slice(i,i+128).map(r=>checkedRecord(r,verifyReview).catch(()=>null)));
   if(!snapshot.current())return null;
   for(const r of checked){
    if(!r){held++;continue;}const signature=JSON.stringify(r);if(seen.has(signature))continue;seen.add(signature);admitted++;
    const c=contextKey(r),o=occurrenceKey(r);
    for(const [map,key] of [[byContext,c],[bySource,r.sourceSHA],[byOccurrence,o]]){const rows=map.get(key)??[];rows.push(r);map.set(key,rows);}
   }
  }
  const rank=r=>r.state==='approved-complete'?0:r.state==='verified-relation'?1:r.state==='context-verified-relation'?2:local(r)||structural(r)?3:r.state==='source-only'?4:5;
  const order=(a,b)=>rank(a)-rank(b)||a.reviewEvidenceSHA.localeCompare(b.reviewEvidenceSHA)||a.edition.localeCompare(b.edition)||a.page-b.page||a.ordinal-b.ordinal;
  for(const rows of [...byContext.values(),...bySource.values()])rows.sort(order);
  const conflicts=new Set();
  for(const [k,rows] of byContext)if(new Set(rows.map(r=>r.targetSHA)).size>1)conflicts.add(k);
  // A physical source witness cannot furnish two distinct contexts/targets.
  for(const rows of byOccurrence.values())if(new Set(rows.map(r=>JSON.stringify([contextKey(r),r.targetSHA]))).size>1)for(const r of rows)conflicts.add(contextKey(r));
  const token=Object.freeze({records:admitted,held,sourceKeys:bySource.size,contextKeys:byContext.size,conflicts:conflicts.size,automaticStore:false,paintAuthority:false});
  if(!snapshot.current())return null;indexes.set(token,{byContext,bySource,conflicts,verifyReview,verifyApprovedOccurrence,verifyApprovedFallback,verifyCurrentLexicalTarget:verifyCurrentLexicalTarget===proveCurrentReviewedLexicalTarget?verifyCurrentLexicalTarget:null,verifyClosedLabelAlias:verifyClosedLabelAlias===proveCurrentClosedLabelAlias?verifyClosedLabelAlias:null,verifyApprovedContextAlias:verifyApprovedContextAlias===approvedCompleteContextAlias?verifyApprovedContextAlias:null});return token;
 }catch{return null;}
}

// Hashes refer to full raw original neighboring units, never translated
// output, typed ordinal inference or a normalized/fuzzy match. Explicit edge
// sentinels distinguish true document edges from unavailable neighbors.
export async function reviewedPairContextSHA({profile,scope,previousSHA,sourceSHA,nextSHA,role:sourceRole=role}={}){
 if(!['fab','litho'].includes(profile)||!(scope===null||typeof scope==='string'&&/^(?:fab|litho):[a-z0-9-]{1,100}$/u.test(scope))||
    !hex(sourceSHA)||!(hex(previousSHA)||previousSHA==='document-start')||!(hex(nextSHA)||nextSHA==='document-end')||!(sourceRole===role||namedHeaderRoles.has(sourceRole)))return null;
 return hash(JSON.stringify(['reviewed-native-context-v1',profile,scope,sourceRole,previousSHA,sourceSHA,nextSHA]));
}

export async function reviewedPageLocalContextSHA({role:sourceRole,sourceSHA,pageLinesSHA,previousSHA,nextSHA,profile,scope}={}){
 if(!(sourceRole===role||typedRoles.has(sourceRole)||closedLabelRoles.has(sourceRole))||![sourceSHA,pageLinesSHA].every(hex)||
    !(hex(previousSHA)||previousSHA==='document-start')||!(hex(nextSHA)||nextSHA==='document-end')||
    !profileValid({state:'page-local-context-verified',profile,scope}))return null;
 return hash(JSON.stringify(['reviewed-page-local-context-v1',sourceRole,sourceSHA,pageLinesSHA,previousSHA,nextSHA,profile,scope]));
}
export async function reviewedStructuralRoleSHA({role:sourceRole,sourceSHA}={}){
 if(sourceRole!=='printed-step-heading'||!hex(sourceSHA))return null;
 return hash(JSON.stringify(['reviewed-structural-role-v1',sourceRole,sourceSHA]));
}

// One source graph per batch. Callers provide an exact live policy closure
// over active glossary/corrections/cancel/revision. No candidate is minted
// when the original PDF graph is unavailable or already inconsistent.
// One exact private source-context artifact per immutable native document.
// Per-lookup policy and actual mutable target rows remain separate.
function reviewedPairSourceSnapshot(document){
 try{
  const prior=reviewedSourceSnapshots.get(document);
  if(prior){
   if(prior.sourceLive())return prior;
   // Revoked receipts remain permanently revoked. A fresh receipt is
   // permitted only after the *entire original sealed graph* (same exact
   // objects, fields, order and geometry) matches again. No new snapshot of
   // changed content is admitted, and no source hashes are recomputed.
   if(!prior.originalSourceCurrent())return null;
   let valid=true;const sourceLive=()=>valid=valid&&prior.originalSourceCurrent();
   const renewed={...prior,sourceLive};reviewedSourceSnapshots.set(document,renewed);return renewed;
  }
  const sections=document.sections,renderer=document.renderComparison,edition=document.fileDigest,scope=detectAutomaticMemoryScope(sections),sourceCurrent=captureAutomaticSourceGraph(document,scope);
  if(!sourceCurrent?.()||!dense(sections,400)||!sections.length||sections.some((s,i)=>s?.p!==i+1||!dense(s.units,1500)))return null;
  const geometry=captureImageCoverageContext(document,1,[],captureDocumentSourceContext(document));if(!geometry)return null;
  ownPageSourceContextCurrent(geometry,document,1,[]);
  const ownRenderer=()=>{const d=Object.getOwnPropertyDescriptor(document,'renderComparison');return !!d&&Object.hasOwn(d,'value')&&d.value===renderer;};
  // The previously independently admitted exact own-data graph seals
  // original source text, page/unit order and geometry. The named/null
  // scope/profile are deterministic functions of that same source graph.
  const shared=ownRenderer()&&sealedOwnPageSourceContextCurrent(geometry,document,1,[]);
  const originalSourceCurrent=()=>{try{
   return shared?ownRenderer()&&sealedOwnPageSourceContextCurrent(geometry,document,1,[]):Boolean(sourceCurrent()&&pageSourceContextCurrent(geometry,document,1,[]));
  }catch{return false;}};
  let valid=true;const sourceLive=()=>valid=valid&&originalSourceCurrent();
  const profile=detectDocumentProfile(sections),sourceRows=[],byUnit=new Map();
  for(const s of sections)for(const [i,u] of s.units.entries()){
   if(byUnit.has(u)||typeof u.orig!=='string'||u.orig!==u.text)return null;
   const entry=Object.freeze({unit:u,page:s.p,ordinal:i+1,source:u.orig});byUnit.set(u,sourceRows.length);sourceRows.push(entry);
  }
  if(sourceRows.length>30000)return null;
  const result={document,edition,profile,scope,sourceRows:Object.freeze(sourceRows),byUnit,hashes:new Map(),pageHashes:new Map(),pageLines:Object.freeze(sections.map(s=>Object.freeze(s.units.map(u=>u.orig)))),pageCount:sections.length,sourceLive,originalSourceCurrent};if(!sourceLive())return null;
  if(shared)reviewedSourceSnapshots.set(document,result);return result;
 }catch{return null;}
}
export function captureReviewedPairDocument(document,{current}={}){
 try{
  if(typeof current!=='function'||!current()||typeof document?.renderComparison!=='function'||!hex(document.fileDigest))return null;
  const source=reviewedPairSourceSnapshot(document);if(!source)return null;
  const flat=source.sourceRows.map(entry=>({...entry,target:entry.unit.tr}));
  let valid=true;const live=()=>{if(!valid)return false;try{return valid=Boolean(current()&&source.sourceLive());}catch{return valid=false;}};
  const token=Object.freeze({edition:source.edition,profile:source.profile,scope:source.scope,current:live});if(!live())return null;
  documents.set(token,{document,flat,byUnit:source.byUnit,hashes:source.hashes,pageHashes:source.pageHashes,pageLines:source.pageLines,live,sourceLive:source.sourceLive,profile:source.profile,scope:source.scope,pageCount:source.pageCount});return token;
 }catch{return null;}
}
function sourceSafe(source,target,r={role,state:'approved-complete'}){
 if(!cleanText(source,1400)||!cleanText(target,2200)||source===target||!/[\p{Script=Han}]/u.test(target)||
    (structural(r)?!stepSource(source):['typed-role-verified','typed-label-verified','named-header-verified'].includes(r.state)?false:(source.match(/[A-Za-z]+/gu)??[]).length<4)||printedSafeLabelRole(source,{maintenanceContext:true}))return false;
 if(structural(r)||r.state==='typed-label-verified'){
  const equipment=r.state==='typed-label-verified'&&['vacuum-chamber-noun','wafer-workpiece-noun'].includes(r.role);
  const navigation=r.state==='typed-label-verified'&&['navigation-control-label','navigation-equipment-heading','navigation-printed-revision','navigation-numbered-section','navigation-figure-caption'].includes(r.role);
  const contextual=r.state==='typed-label-verified'&&reviewedContextualLabelRoles.includes(r.role);
  if(equipment?!exactReviewedEquipmentNoun(source,target,r.role):navigation?!exactReviewedNavigationLabel(source,target,r.role):contextual?!exactReviewedContextualLabel(source,target,r.role):safeLabels(source)!==target)return false;
 }
 const n=printedNumericInvariant(source,target);
 return n.exact&&n.rawOrderMatch&&admitsDomainSentence(source,target)&&!translationIssues(source,target,true).length;
}
const hashSource=(d,i)=>{
 const entry=d.flat[i];if(!entry)return Promise.resolve(i<0?'document-start':'document-end');
 if(typeof entry.source!=='string'||entry.source.length>1400||!entry.source.trim()||/[\u0000-\u001f\u007f]/u.test(entry.source))return Promise.resolve(null);
 let p=d.hashes.get(i);if(!p){p=hash(entry.source);d.hashes.set(i,p);}return p;
};
async function contextFor(d,i,sourceSHA,r={role,profile:d.profile,scope:d.scope,state:'approved-complete'}){
 const entry=d.flat[i];
 if(structural(r))return stepSource(entry.source)?reviewedStructuralRoleSHA({role:r.role,sourceSHA}):null;
 if(r.profile!==d.profile||r.scope!==d.scope){if(!local(r)||r.profile!==null||r.scope!==null)return null;}
 const previous=d.flat[i-1],next=d.flat[i+1];
 if(previous?previous.page<entry.page-1:entry.page!==1)return null;
 if(next?next.page>entry.page+1:entry.page!==d.pageCount)return null;
 const [previousSHA,nextSHA]=await Promise.all([hashSource(d,i-1),hashSource(d,i+1)]);
 if(!previousSHA||!nextSHA)return null;
 if(local(r)){
  let page=d.pageHashes.get(entry.page);if(!page){page=hash(JSON.stringify(d.pageLines[entry.page-1]));d.pageHashes.set(entry.page,page);}
  return reviewedPageLocalContextSHA({role:r.role,sourceSHA,pageLinesSHA:await page,previousSHA,nextSHA,profile:r.profile,scope:r.scope});
 }
 return reviewedPairContextSHA({role:r.role,profile:d.profile,scope:d.scope,previousSHA,sourceSHA,nextSHA});
}
// Derive review records in one pass from the actual original graph, not
// hand-written per-sentence semantic patterns. The review adapter must
// independently validate the physical/source/target evidence and disposition.
const intakeKeys=keys.filter(k=>!['contextSHA','profile','scope'].includes(k)).concat('unit');
export async function compileReviewedPairRecords(document,entries,{verifySourceReview}={}){
 try{
  const d=documents.get(document);
  if(!d||!dense(entries,20000)||typeof verifySourceReview!=='function'||!d.live())return null;
  const records=[],accepted=[];let held=0;
  const snapshot=snapshotList(entries,intakeKeys),snapshots=snapshot.values;
  for(const input of snapshots){
   if(!input||!roles.has(own(input,'role'))){held++;continue;}
   const unit=own(input,'unit'),i=d.byUnit.get(unit),entry=d.flat[i];
   if(!entry||entry.page!==own(input,'page')||entry.ordinal!==own(input,'ordinal')||document.edition!==own(input,'edition')){held++;continue;}
   const state=own(input,'state'),sourceRole=own(input,'role'),profile=state==='structural-role-verified'?null:d.profile,scope=state==='structural-role-verified'?null:d.scope;
   const sourceSHA=await hashSource(d,i),contextSHA=sourceSHA===own(input,'sourceSHA')?await contextFor(d,i,sourceSHA,{state,role:sourceRole,profile,scope}):null;
   if(!snapshot.current()||!d.live())return null;
   if(!contextSHA){held++;continue;}
   const r=Object.freeze(Object.fromEntries(keys.map(k=>[k,k==='contextSHA'?contextSHA:k==='profile'?profile:k==='scope'?scope:own(input,k)])));
   if(unit.tr!==entry.target||r.state==='approved-complete'&&!sourceSafe(entry.source,r.target,r)){held++;continue;}
   const checked=await checkedRecord(r,async record=>{
    const proof=await verifySourceReview(record,entry.source,unit);
    if(!deterministic(record))return proof;
    if(!closed(proof,['state','text'])||own(proof,'state')!==record.state||!sourceSafe(entry.source,own(proof,'text'),record)||await hash(own(proof,'text'))!==record.targetSHA)return null;
    return record.state;
   });
   if(!snapshot.current()||!d.live())return null;
   if(!checked||unit.tr!==entry.target){held++;continue;}
   records.push(checked);accepted.push(entry);
  }
  if(!snapshot.current()||!d.live()||accepted.some(entry=>entry.unit.tr!==entry.target))return null;
  return Object.freeze({records:Object.freeze(records),held,automaticStore:false,paintAuthority:false});
 }catch{return null;}
}
// Physical reuse needs the actual current relevant lexical snapshot, not
// a generic hash-only relation or a prior same-value explicit override.
function physicalPairTermsCurrent(terms,source){
 try{if(!(terms instanceof Map)||Object.getPrototypeOf(terms)!==Map.prototype)return null;
  const lower=source.toLowerCase(),relevant=k=>typeof k==='string'&&k.trim()!==''&&lower.includes(k.toLowerCase());
  const desc=Object.getOwnPropertyDescriptor(terms,'userKeys'),keys=desc?.value;
  if(desc&&!Object.hasOwn(desc,'value')||keys!==undefined&&(!(keys instanceof Set)||Object.getPrototypeOf(keys)!==Set.prototype))return null;
  const stamp=()=>{const now=Object.getOwnPropertyDescriptor(terms,'userKeys');if(!!now!==!!desc||now&&(!Object.hasOwn(now,'value')||now.value!==keys))return null;
   if(keys&&[...Set.prototype.values.call(keys)].some(k=>typeof k!=='string'||!k.trim()||relevant(k)))return null;
   const rows=[];for(const [k,v] of Map.prototype.entries.call(terms)){if(typeof k!=='string'||typeof v!=='string'||!k.trim())return null;if(relevant(k))rows.push([k,v]);}return JSON.stringify(rows);
  };
  const initial=stamp();if(initial===null)return null;let valid=true;return ()=>{try{return valid=valid&&stamp()===initial;}catch{return valid=false;}};
 }catch{return null;}
}
export function currentReviewedPairTargetAvailable({edition,page,source,target,freshBaseline=false}={}){
 const compiled=compileCurrentApprovedDomainSource(source,{edition,page,kind:'body'});
 if(!compiled)return true;
 return compiled.state==='approved-current-scope'&&(freshBaseline===true&&target===null||typeof target==='string'&&target.normalize('NFC').replace(/\s/gu,'')===compiled.target.normalize('NFC').replace(/\s/gu,''));
}
export async function lookupReviewedPairs(index,document,units,{verifyRelation,terms,verifyFallbackPolicy,observeContext=null}={}){
 try{
  const ix=indexes.get(index),d=documents.get(document);
  if(!ix||!d||!dense(units,1500)||new Set(units).size!==units.length||!d.live())return null;
  const outputs=[],eligibility=observeContext&&reviewedPairEligibilityObservationEnabled()?[]:null,note=(entry,kind)=>{if(eligibility)eligibility.push([entry,kind]);},requested=units.slice(),requestCurrent=()=>dense(units,1500)&&units.length===requested.length&&requested.every((u,i)=>units[i]===u);
  for(const unit of requested){
   const i=d.byUnit.get(unit);if(!Number.isInteger(i))return null;
   const entry=d.flat[i];if(entry.unit.tr!==entry.target)continue;
   // The active current source selects its only target *before* any historic
   // proof index is consulted. Old physical custody may reprove this current
   // target, not offer a competing legacy reading.
   if(!currentReviewedPairTargetAvailable({edition:document.edition,page:entry.page,source:entry.source,target:entry.target,freshBaseline:true})){note(entry,'current-approved-source-target-mismatch');continue;}
   const sourceSHA=await hashSource(d,i);if(!requestCurrent())return null;if(!sourceSHA||!ix.bySource.has(sourceSHA)){note(entry,sourceSHA?'no-catalogue':'source-ineligible');continue;}
   const alternatives=ix.bySource.get(sourceSHA),matched=[],keysSeen=new Set(),contexts=new Map(),currentAliases=new Map();let conflict=false,contextMatched=false,occurrenceConsidered=false;
   const physical=r=>r.state==='approved-complete'&&ix.verifyApprovedOccurrence?r.edition===document.edition&&r.page===entry.page&&r.ordinal===entry.ordinal:!reviewedContextualLabelRoles.includes(r.role)||r.scope!==null||r.edition===document.edition&&r.page===entry.page&&r.ordinal===entry.ordinal;
   for(const r of alternatives){
    if(!physical(r))continue;occurrenceConsidered=true;
    // Pending candidates contribute to an exact-context conflict but cannot
    // activate a role. Reject multiple otherwise eligible different targets.
    const signature=JSON.stringify([r.profile,r.scope,r.role,local(r),structural(r)]);
    let contextSHA=contexts.get(signature);
    if(contextSHA===undefined){contextSHA=await contextFor(d,i,sourceSHA,r);if(!requestCurrent()||!d.live())return null;contexts.set(signature,contextSHA);}
    if(contextSHA!==r.contextSHA){
     const exactOccurrence=r.edition===document.edition&&r.page===entry.page&&r.ordinal===entry.ordinal;
     const alias=exactOccurrence&&approved(r)&&(r.state==='approved-complete'?await ix.verifyApprovedContextAlias?.(r,d.document,unit,contextSHA):deterministic(r)&&!structural(r)&&ix.verifyClosedLabelAlias?.(r,d.document,unit,contextSHA));
     if(!requestCurrent()||!d.live())return null;
     if(alias&&alias.current()&&alias.contextSHA===contextSHA&&!ix.conflicts.has(contextKey(r))){contextMatched=true;matched.push(r);currentAliases.set(r,alias);}
     continue;
    }contextMatched=true;
    const k=contextKey(r);if(keysSeen.has(k))continue;keysSeen.add(k);
    if(ix.conflicts.has(k)){conflict=true;break;}matched.push(...(ix.byContext.get(k)??[]).filter(r=>physical(r)&&approved(r)));
   }
   if(conflict||new Set(matched.map(r=>r.targetSHA)).size>1){note(entry,'exact-conflict');continue;}
   const r=matched[0];if(!r){note(entry,!occurrenceConsidered?'occurrence-held':contextMatched?'review-held':'context-mismatch');continue;}let selected=r;const verified=await ix.verifyReview(r);if(!requestCurrent()||!d.live())return null;if(verified!==r.state){note(entry,'review-held');continue;}
   const selectedAlias=currentAliases.get(r);let occurrenceCurrent=selectedAlias?.current??null,occurrenceSourceCurrent=selectedAlias?.current??null;
   if(r.state==='approved-complete'&&ix.verifyApprovedOccurrence){
    const ownerCurrent=await ix.verifyApprovedOccurrence(r,d.document,unit,{terms});
    occurrenceCurrent=typeof ownerCurrent==='function'?()=>ownerCurrent()&&(!selectedAlias||selectedAlias.current()):null;
    if(!requestCurrent()||!d.live())return null;
    if(typeof occurrenceCurrent!=='function'||!occurrenceCurrent()){note(entry,'reproof-held');continue;}occurrenceSourceCurrent=occurrenceCurrent;
   }
   let target=deterministic(r)?(typeof verifyRelation==='function'?await verifyRelation(entry.source,r.targetSHA,unit,r):null):r.target;
   if(!requestCurrent()||!d.live())return null;
   let disposition=r.state;
   // Do not replace a successful deterministic relation (including equivalent
   // contexts in other manuals). Only a missing deterministic reading may use
   // the separately confirmed exact occurrence; never relabel it as a procedure.
   if(target===null&&deterministic(r)&&r.role===role&&typeof verifyRelation==='function'&&typeof ix.verifyApprovedFallback==='function'){
    const fallback=matched.find(candidate=>deterministic(candidate)&&candidate.role===role&&candidate.edition===document.edition&&candidate.page===entry.page&&candidate.ordinal===entry.ordinal&&candidate.targetSHA===r.targetSHA);
    if(fallback&&await ix.verifyReview(fallback)===fallback.state){
     if(!requestCurrent()||!d.live())return null;
     const proof=await ix.verifyApprovedFallback(fallback,d.document,unit);
     if(!requestCurrent()||!d.live())return null;
     if(proof&&typeof proof.text==='string'&&typeof proof.current==='function'&&proof.current()){
      const policy=typeof verifyFallbackPolicy==='function'?verifyFallbackPolicy(entry.source,unit,fallback):()=>true;
      if(typeof policy==='function'&&policy()===true){
       target=proof.text;occurrenceCurrent=()=>proof.current()&&policy()===true;
       const sourceCurrent=typeof proof.sourceCurrent==='function'?proof.sourceCurrent:proof.current;
       occurrenceSourceCurrent=()=>sourceCurrent()&&policy()===true;disposition='approved-complete';selected=fallback;
      }
     }
    }
   }
   if(!sourceSafe(entry.source,target,disposition==='approved-complete'?{...selected,state:disposition}:selected)){note(entry,'reproof-held');continue;}let targetSHA=await hash(target);if(!requestCurrent()||!d.live())return null;
   let successor=null;
   if(targetSHA!==selected.targetSHA||selectedAlias&&currentReviewedLexicalTargetSHA(selected)&&currentReviewedLexicalTargetSHA(selected)!==targetSHA){
    if(disposition!==selected.state||typeof ix.verifyCurrentLexicalTarget!=='function'){note(entry,'reproof-held');continue;}
    // This separately verified successor is scoped to the exact original
    // occurrence; the historical target/evidence is not rewritten.
    successor=await ix.verifyCurrentLexicalTarget(selected,d.document,unit,target,terms);
    if(!successor?.current()||successor.priorTargetSHA!==selected.targetSHA||successor.automaticStore!==false||successor.paintAuthority!==false||!hex(successor.targetSHA)||!hex(successor.reviewEvidenceSHA)||!sourceSafe(entry.source,successor.text,selected)||await hash(successor.text)!==successor.targetSHA||!successor.current()){note(entry,'reproof-held');continue;}
    if(!requestCurrent()||!d.live())return null;target=successor.text;targetSHA=successor.targetSHA;occurrenceCurrent=successor.current;occurrenceSourceCurrent=successor.current;
   }
   // A captured null translation is only a fresh baseline, never a target.
   // The independently re-proved final candidate still must match the active
   // exact approved source decision; historical alternatives stay rejected.
   if(!currentReviewedPairTargetAvailable({edition:document.edition,page:entry.page,source:entry.source,target})){note(entry,'current-approved-source-target-mismatch');continue;}
   let valid=true;
   const current=()=>{if(!valid)return false;try{return valid=Boolean(requestCurrent()&&d.live()&&unit.tr===entry.target&&(!occurrenceCurrent||occurrenceCurrent()));}catch{return valid=false;}};
   if(!current())continue;
   const receipt=Object.freeze({unit,text:target,sourceSHA,targetSHA,contextSHA:selectedAlias?.contextSHA??selected.contextSHA,reviewEvidenceSHA:successor?.reviewEvidenceSHA??selectedAlias?.reviewEvidenceSHA??selected.reviewEvidenceSHA,...(successor?{priorTargetSHA:successor.priorTargetSHA}:{}),state:disposition,...(disposition!==selected.state?{reviewedFallback:true}:{}),sourceOnly:false,automaticStore:false,paintAuthority:false,current});
   let explicitPhysicalPolicy=null;if(disposition==='approved-complete'&&typeof verifyFallbackPolicy==='function')try{const policy=verifyFallbackPolicy(entry.source,unit,selected);if(typeof policy==='function'&&policy()===true)explicitPhysicalPolicy=policy;}catch{/* old lookup authority unchanged */}
   pairReceipts.set(receipt,{index,d,entry,target,requestCurrent,occurrenceSourceCurrent,physicalTermsRef:terms,explicitPhysicalPolicy,physicalTermsCurrent:disposition==='approved-complete'?physicalPairTermsCurrent(terms,entry.source):null,used:false});
   outputs.push(receipt);note(entry,'eligible-unfinalized');
  }
  if(!requestCurrent()||!d.live()||!outputs.every(x=>x.current()))return null;
  if(eligibility)for(const [entry,kind] of eligibility)recordReviewedPairEligibility(observeContext,entry.unit,kind,entry.source);return Object.freeze(outputs);
 }catch{return null;}
}

// Separate current physical candidate source read. A caller-supplied
// receipt/target or prior commit never grants paint or persistence.
export function readReviewedPairCandidateForExactIndex(receipt,{index,doc,unit,target,terms,policy}={}){
 try{
  const r=pairReceipts.get(receipt);if(!r||r.index!==index||r.physicalTermsRef!==terms||typeof policy!=='function'||typeof r.explicitPhysicalPolicy!=='function'||r.d.document!==doc||r.entry.unit!==unit||r.target!==target||receipt.state!=='approved-complete'||typeof r.occurrenceSourceCurrent!=='function'||typeof r.physicalTermsCurrent!=='function'||unit.tr!==target||unit.orig!==r.entry.source||unit.text!==r.entry.source)return null;
  let valid=true;const current=()=>{try{return valid=valid&&receipt.current()===true&&r.occurrenceSourceCurrent()===true&&r.explicitPhysicalPolicy()===true&&policy()===true&&r.d.sourceLive()===true&&r.physicalTermsCurrent()===true&&r.d.document===doc&&r.entry.unit===unit&&unit.tr===target&&unit.orig===r.entry.source&&unit.text===r.entry.source;}catch{return valid=false;}};
  if(!current())return null;return Object.freeze({doc,unit,page:r.entry.page,ordinal:r.entry.ordinal-1,sourceSHA:receipt.sourceSHA,targetSHA:receipt.targetSHA,contextSHA:receipt.contextSHA,target,current,sourceOnly:true,paintAuthority:false,automaticStore:false});
 }catch{return null;}
}

// A live exact reviewed lookup is already reusable bundled authority.
// The final row commit may place its exact target or retain original ink.
// Separately seal its observed association, without granting new memory or
// paint rights. Consume once around the synchronous ordinary commit only.
export function beginReviewedPairCommit(receipt,{doc,unit,target,current}={}){
 try{
  const r=pairReceipts.get(receipt);
  if(!r||r.used||r.d.document!==doc||r.entry.unit!==unit||r.target!==target||typeof current!=='function'||current()!==true||!receipt.current())return null;
  r.used=true;let finished=false;
  return ({placed}={})=>{
   if(finished)return null;finished=true;
   if(typeof placed!=='boolean')return null;
   const expected=placed?r.target:r.entry.target;let valid=true;
   const live=()=>{if(!valid)return false;try{return valid=Boolean(current()===true&&r.requestCurrent()&&(!r.occurrenceSourceCurrent||r.occurrenceSourceCurrent())&&r.d.sourceLive()&&unit.tr===expected);}catch{return valid=false;}};
   // Recheck the original pre-provider policy during the synchronous
   // handoff. The renderer's running flag may end after this instant.
   if(!r.d.live()||!live())return null;
   committedReviewedAssociations.set(live,{doc,unit,source:r.entry.source,target,page:r.entry.page,ordinal:r.entry.ordinal-1,entry:null,sourceSHA:receipt.sourceSHA,targetSHA:receipt.targetSHA,contextSHA:receipt.contextSHA,reviewEvidenceSHA:receipt.reviewEvidenceSHA});
   return Object.freeze({current:live,automaticStore:false,paintAuthority:false});
  };
 }catch{return null;}
}

// Only a genuine one-use post-draft commit can attach its existing reviewed
// context to the exact live page entry. Old/history or generic callbacks
// remain observations; this does not mint reusable generic TM authority.
export function readCommittedReviewedPairAssociation(proof,{doc,unit,source,target,entry,page,ordinal,sourceSHA,targetSHA}={}){
 try{
  const r=committedReviewedAssociations.get(proof);
  if(!r||r.doc!==doc||r.unit!==unit||r.source!==source||r.target!==target||r.page!==page||r.ordinal!==ordinal||
   r.sourceSHA!==sourceSHA||r.targetSHA!==targetSHA||!entry||typeof entry!=='object'||r.entry!==null&&r.entry!==entry||proof()!==true||r.entry!==null&&r.entry!==entry)return null;
  r.entry=entry;
  return Object.freeze({contextSHA:r.contextSHA,reviewEvidenceSHA:r.reviewEvidenceSHA});
 }catch{return null;}
}

// Suggestions expose only metadata/counts. They can be surfaced for review,
// never passed to the automatic lookup, provider or persistent memory.
export function reviewedPairSuggestions(index,sourceSHA){
 const ix=indexes.get(index);if(!ix||!hex(sourceSHA))return Object.freeze([]);
 return Object.freeze((ix.bySource.get(sourceSHA)??[]).map(r=>Object.freeze({sourceSHA:r.sourceSHA,targetSHA:r.targetSHA,contextSHA:r.contextSHA,state:r.state,role:r.role,conflict:ix.conflicts.has(contextKey(r)),automaticStore:false})));
}

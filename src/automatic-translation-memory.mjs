import retiredBundled from './retired-bundled-contextual-memory-keys.json' with {type:'json'};
import {boundedSourceSHA256} from './bounded-source-sha.mjs';
import {cleanLocalNativeActions,mergeLocalNativeActions,localNativeActionKey} from './local-native-action-format.mjs';
import {readNativeTypedOccurrence} from './native-typed-occurrence-memory.mjs';
import {readNativeTypedRole} from './native-typed-role-source.mjs';
import {readVerifiedContextualLearning} from './verified-contextual-memory.mjs';
// Only locally verified phrases may persist. This format never stores source
// sentences, paths, filenames or original PDF content, and has no network API.
import {translationIssues} from './translation-quality.mjs';
import {admitsDomainSentence} from './domain-candidate-admission.mjs';
import {equivalentVerifiedRinseOutcome} from './rinse-outcome.mjs';
import {isNamedCorrectionScope,namedCorrectionHeading} from './translation-memory.mjs';
import {nativeItemOwnershipForDocumentPages} from './native-item-ownership.mjs';
import {nativeSourceGraph,validNativeSource,denseOwnDataArray} from './source-graphic-inventory.mjs';
import {printedNumericInvariant} from './printed-literal-policy.mjs';
export const automaticMemoryKey='paperflow.verified-automatic-sentences.v1';
// Retain all verified rows; actual persistent storage reports quota failures.
const sha=/^[a-f0-9]{64}$/u;
const norm=s=>s.trim().replace(/\s+/gu,' ');
const quality=(source,target,scope)=>admitsDomainSentence(source,target)&&!translationIssues(source,target,true).length&&(!editionScope.test(scope??'')||printedNumericInvariant(source,target).exact);
const acceptable=t=>typeof t==='string'&&/\p{Script=Han}/u.test(t);
const sensitive=/\b(?:password|passcode|api[- ]?key|secret token|private key|username|login credentials)\b|(?:https?:\/\/|www\.)/iu;
const extraTitles=[
 ['fab:tel-g5-rie-pc',/^TFT-LCD G5 TEL RIE-PC CHAMBER(?: PLATE (?:&|AND) WALL CLEAN(?: PM PROCEDURE(?:\s*\(CONT[’']?D\))?)?)?[:.]?$/iu],
 ['litho:kla-tencor-p15',/^KLA Tencor P15 (?:Step|Stylus) Profilometer(?: (?:SOP|Operating Procedures?))?[:.]?$/iu],
 ['fab:amat-wxz-wxp',/^AMAT WxZ\s*\/\s*WxP(?: CHAMBER PM PROCEDURE(?:\s*\(CONT[’']?D\))?)?[:.]?$/iu],
 ['litho:asml-pas5500-300-stepper',/^ASML PAS\s*5500\s*\/\s*300 (?:Stepper|Wafer Stepper)(?: (?:SOP|Operating Procedures?))?[:.]?$/iu],
];
const similarTitle=[
 /^KLA Tencor P[- ]?\d+[a-z]? (?:Step |Stylus )?Profilometer(?: (?:SOP|Operating Procedures?))?[:.]?$/iu,
 /^ASML PAS\s*5500\s*\/\s*\d+[a-z]? (?:Stepper|Wafer Stepper)(?: (?:SOP|Operating Procedures?))?[:.]?$/iu,
 /^TFT-LCD G\d+ TEL RIE[- ]?[A-Z]{1,5} CHAMBER(?:\s+PLATE (?:&|AND) WALL CLEAN(?: PM PROCEDURE(?:\s*\(CONT[’']?D\))?)?)?[:.]?$/iu,
];
const recognized=s=>isNamedCorrectionScope(s)||extraTitles.some(([scope])=>scope===s);
const scopeOfTitle=title=>namedCorrectionHeading(title)??extraTitles.find(([,pattern])=>pattern.test(title))?.[0];
function scopeInspection(sections){
 if(!Array.isArray(sections)||!sections.length)return null;
 let front=null, seen=null;
 for(const [page,section] of sections.entries()){
  const units=section?.units;
  if(!Array.isArray(units))return null;
  for(const [unit,item] of units.entries()){
   // Do not silently certify a document if its scan could not finish.
   const text=item?.text;
   if(typeof text!=='string')return null;
   for(const chunk of text.split(/\r?\n/u)){
    if(chunk.length>180)continue;
    const title=norm(chunk.normalize('NFKC'));
    const scope=scopeOfTitle(title);
    if(!scope){if(similarTitle.some(pattern=>pattern.test(title)))return null;continue;}
    if(seen&&seen!==scope)return null;
    seen=scope;
    if(page<3&&unit<35)front=scope;
   }
  }
 }
 return {scope:front,unknown:seen===null};
}
export const detectAutomaticMemoryScope=sections=>scopeInspection(sections)?.scope??null;
const editionScope=/^(fab|litho):edition-local-([a-f0-9]{64})$/u;
const editionSourceGuards=new WeakMap();
function editionAllowed(scope,source,guard){
 if(!editionScope.test(scope??''))return true;
 const r=typeof guard==='function'?editionSourceGuards.get(guard):null;
 return !!r&&r.scope===scope&&r.sources.has(source)&&guard();
}
export const automaticRenderingScope=scope=>editionScope.test(scope??'')?null:scope;
const completeLocalSource=source=>typeof source==='string'&&/[.!?]$/u.test(source.trim())&&!/[\ufffd\u0000-\u0008]/u.test(source);
function exactEditionSource(document,scope){
 try{
  const m=editionScope.exec(scope??''),sections=document?.sections;
  if(!m||m[2]!==document.fileDigest||typeof document.renderComparison!=='function'||!Array.isArray(document.scannedPages)||document.scannedPages.length||
    !denseOwnDataArray(sections)||!sections.length||scopeInspection(sections)?.unknown!==true)return null;
  const graph=[],ownerships=nativeItemOwnershipForDocumentPages(document);if(!ownerships)return null;
  for(const [i,s] of sections.entries()){
   if(s.p!==i+1||!validNativeSource(s,true)||!s.units.length||s.units.some(u=>u.orig!==u.text||/[\ufffd\u0000-\u0008]/u.test(u.text)))return null;
   const ownership=ownerships[i];
   if(!ownership||ownership.rows.length!==s.units.length||ownership.unboundNonblankItemCount!==0||ownership.rows.some(r=>r?.role!=='native-extraction-source-items-only'))return null;
   graph.push([s,s.units,s.units.slice(),JSON.stringify(nativeSourceGraph(s)),JSON.stringify(ownership)]);
  }
  return graph;
 }catch{return null;}
}
// Unknown equipment gets only the exact original native edition, never an
// inferred family, filename-based scope, raster source or mixed/conflicting
// title. Named scopes retain their previous behavior.
export function detectAutomaticMemoryScopeForDocument(document,profile){
 if(document?.scannedPages?.length)return null;
 const inspected=scopeInspection(document?.sections);
 if(inspected?.scope)return inspected.scope;
 if(inspected?.unknown!==true||!['fab','litho'].includes(profile)||!sha.test(document?.fileDigest??''))return null;
 const scope=profile+':edition-local-'+document.fileDigest;
 return exactEditionSource(document,scope)?scope:null;
}
// Shared source custody fence for both durable promotion and reuse of a
// stored relation. Exact current ordered source graph and the recognized
// equipment scope are rechecked; a pre-existing discrepancy fails closed.
export function captureAutomaticSourceGraph(document,scope){
 try{
  const sections=document?.sections,renderer=document?.renderComparison,edition=document?.fileDigest,native=typeof renderer==='function';
  if(editionScope.test(scope??'')){
   const graph=exactEditionSource(document,scope);if(!graph)return null;let live=true;
   const sources=new Set(graph.flatMap(g=>g[2].map(u=>u.text)));
   // All source texts and order were independently classified at capture.
   // Recheck their exact graph and ownership on each call, but do not
   // recategorize unchanged titles or rebuild duplicate snapshot arrays.
   const guard=()=>{try{
    if(!live||document.fileDigest!==edition||document.sections!==sections||document.renderComparison!==renderer||!Array.isArray(document.scannedPages)||document.scannedPages.length||
      !denseOwnDataArray(sections)||sections.length!==graph.length)return live=false;
    const ownerships=nativeItemOwnershipForDocumentPages(document);if(!ownerships)return live=false;
    return live=graph.every(([s,units,refs,sourceBytes,ownerBytes],i)=>sections[i]===s&&s.p===i+1&&s.units===units&&validNativeSource(s,true)&&
     units.length===refs.length&&refs.every((u,n)=>units[n]===u)&&JSON.stringify(nativeSourceGraph(s))===sourceBytes&&JSON.stringify(ownerships[i])===ownerBytes);
   }catch{return live=false;}};
   editionSourceGuards.set(guard,{scope,sources});return guard;
  }
  if(!Array.isArray(sections)||!sections.length||(!native&&renderer!==undefined)||(native&&!/^[a-f0-9]{64}$/u.test(edition??'')))return null;
  const identity=u=>typeof u?.text==='string'&&(native?typeof u.orig==='string'&&u.orig===u.text:u.orig===undefined||u.orig===u.text);
  if(!sections.every(s=>Array.isArray(s?.units)&&s.units.every(identity))||detectAutomaticMemoryScope(sections)!==scope)return null;
  const graph=sections.map(s=>({s,p:s.p,units:s.units,rows:s.units.map(u=>({u,text:u.text,orig:u.orig}))}));
  return ()=>{try{return document.fileDigest===edition&&document.renderComparison===renderer&&document.sections===sections&&sections.length===graph.length&&
    graph.every(({s,p,units,rows},i)=>sections[i]===s&&s.p===p&&s.units===units&&units.length===rows.length&&rows.every(({u,text,orig},n)=>units[n]===u&&identity(u)&&u.text===text&&u.orig===orig))&&detectAutomaticMemoryScope(sections)===scope;}catch{return false;}};
 }catch{return null;}
}
// Identical button labels can trigger navigation or equipment motion even
// within one model. Require a complete role in the source, never a bare UI name.
function disambiguatedHome(source){
 const s=norm(source.normalize('NFKC'));
 if(!/\bhome\b/iu.test(s))return true;
 const navigation=/\b(?:open|go to|return to|navigate to) (?:the )?home (?:page|screen|tab)\b/iu.test(s)
   &&/\b(?:main menu|navigation|website|browser|toolbar)\b/iu.test(s);
 const motion=/\bhome (?:all )?(?:(?:the )?(?:robot|loader) axes|(?:the )?[XYZ] axis|the robot)\b/iu.test(s);
 if(navigation===motion)return false;
 return navigation?!/\b(?:axis|axes|robot|loader|motion|stage)\b/iu.test(s):
   !/\b(?:home (?:page|screen|tab)|website|browser)\b/iu.test(s);
}
const admissible=(scope,source)=>readNativeTypedRole(source)?.occurrenceOnly!==true&&(recognized(scope)||editionScope.test(scope??'')&&completeLocalSource(source))&&typeof source==='string'&&source.length<=420&&!sensitive.test(source)&&!scopeOfTitle(norm(source.normalize('NFKC')))&&disambiguatedHome(source)&&
 (source.match(/[A-Za-z]+/gu)??[]).length>=4;
export const automaticReuseSourceEligible=(scope,source)=>admissible(scope,source);
export const newAutomaticProposals=()=>({rows:[],seen:new Set()});
export const newAutomaticBatchProposals=newAutomaticProposals;
export function offerAutomaticProposal(queue,row){
 if(!admissible(row?.scope,row?.source)||!acceptable(row?.translation)||!quality(row.source,row.translation,row.scope))return;
 const signature=JSON.stringify([row.scope,norm(row.source),row.translation]);
 if(queue.seen.has(signature))return;
 queue.seen.add(signature);
 queue.rows.push(Object.freeze({...row}));
}
export function automaticMemoryStatus(memory){
 const blocked=memory.filter(x=>x.blocked).length;
 return {eligible:memory.length-blocked,blocked,remaining:null,full:false};
}
async function keyFor(scope,source){
 if(!admissible(scope,source)||!globalThis.crypto?.subtle)return null;
 const bytes=new TextEncoder().encode(JSON.stringify(['verified-automatic-phrase-v1',scope,norm(source)]));
 const hash=new Uint8Array(await globalThis.crypto.subtle.digest('SHA-256',bytes));
 return Array.from(hash,x=>x.toString(16).padStart(2,'0')).join('');
}
// Reuse the existing generic key for actual current page-confirmed
// relations; do not create another contextual row for that same relation.
export async function captureCurrentAutomaticSourceKey(doc,scope,source){
 try{const guard=captureAutomaticSourceGraph(doc,scope);if(!guard||!guard()||!editionAllowed(scope,source,guard))return null;
  const key=await keyFor(scope,source);if(!key||!guard()||!editionAllowed(scope,source,guard))return null;
  let valid=true;const current=()=>valid=valid&&guard()&&editionAllowed(scope,source,guard);return current()?Object.freeze({key,current}):null;
 }catch{return null;}
}
export async function captureCurrentAutomaticRelationKey(doc,scope,source,target){
 if(!acceptable(target)||!quality(source,target,scope)||!printedNumericInvariant(source,target).exact)return null;
 return captureCurrentAutomaticSourceKey(doc,scope,source);
}
// Capture just the durable keys relevant to this exact source scope. The
// caller separately checks native source and terms/correction revision.
export async function captureAutomaticMemberMemory(memory,scope,sources,{contextualParagraph=null}={}){
 if(!Array.isArray(memory)||!Array.isArray(sources)||!sources.length)return null;
 const keys=new Set();
 for(const source of sources){
  if(!admissible(scope,source))continue;
  const key=await keyFor(scope,source);if(key===null)return null;keys.add(key);
 }
 if(contextualParagraph){
  const {contextualParagraphRevisionKeys}=await import('./verified-contextual-memory.mjs');
  for(const key of await contextualParagraphRevisionKeys(contextualParagraph))keys.add(key);
 }
 const projection=rows=>JSON.stringify(rows.filter(r=>keys.has(r.key)).map(r=>({key:r.key,...(r.blocked===true?{blocked:true}:{translation:r.translation})})).sort((a,b)=>a.key.localeCompare(b.key)));
 const before=projection(memory);
 return rows=>{try{return Array.isArray(rows)&&projection(rows)===before;}catch{return false;}};
}
// The durable relation belongs to one exact key. Concurrent independent
// learning replaces the ledger array but does not revoke this unchanged
// relation. A missing, blocked, duplicate or changed same key is a sticky
// refusal, independent of source/term/override custody checked by callers.
export function captureAutomaticMemoryHit(memory,key,readMemory=()=>memory){
 try{
  if(!sha.test(key??'')||typeof readMemory!=='function')return null;
  const row=rows=>{
   if(!Array.isArray(rows))return null;
   const hits=rows.filter(r=>Object.getOwnPropertyDescriptor(r??{},'key')?.value===key);
   if(hits.length!==1)return null;
   const r=hits[0],text=Object.getOwnPropertyDescriptor(r,'translation')?.value;
   return !r.blocked&&!isRetiredBundledContextualRow(r)&&acceptable(text)?text:null;
  };
  const text=row(memory);if(text===null)return null;
  let valid=true;const current=()=>{try{return valid=valid&&row(readMemory())===text;}catch{return valid=false;}};
  return current()?Object.freeze({text,current}):null;
 }catch{return null;}
}
const retiredBundleKeys=new Set(retiredBundled.schema==='retired-bundled-contextual-memory-keys-v1'?retiredBundled.rows.map(r=>r.key+':'+r.targetSHA):[]);
const isRetiredBundledContextualRow=r=>!!r&&!r.blocked&&typeof r.translation==='string'&&retiredBundleKeys.has(r.key+':'+boundedSourceSHA256(r.translation));
// Remove only an exact previously bundled automatic key+obsolete target.
// User custom glossary/corrections are separate; differing local targets
// and explicit conflict blocks stay intact. Preserve independent local
// native-action metadata without retaining its obsolete display reading.
export function retireBundledHistoricalAutomaticRows(rows){
 let retired=0;const current=[];
 for(const r of rows){if(!isRetiredBundledContextualRow(r)){current.push(r);continue;}retired++;if(r.nativeActions||r.pendingNativeActions){const {translation,...metadata}=r;current.push({...metadata,blocked:true});}}
 return {rows:retired?current:rows,retired};
}
export function readAutomaticMemory(json,{auditHistoricalShape=false}={}){

 try{
  if(typeof json!=='string')return [];
  const {version,rows}=JSON.parse(json);
  if(version!==1||!Array.isArray(rows))return [];
  const entries=[],seen=new Set();
  for(const row of rows){
   if(!sha.test(row?.key??'')||seen.has(row.key))return [];seen.add(row.key);
   const nativeActions=row.nativeActions===undefined?null:cleanLocalNativeActions(row.nativeActions);
   if(row.nativeActions!==undefined&&!nativeActions)return [];
   const pendingNativeActions=row.pendingNativeActions===undefined?null:cleanLocalNativeActions(row.pendingNativeActions);
   if(row.pendingNativeActions!==undefined&&!pendingNativeActions)return [];
   const fields=2+Number(!!nativeActions)+Number(!!pendingNativeActions),metadata={...(nativeActions?{nativeActions}:{}),...(pendingNativeActions?{pendingNativeActions}:{})};
   if(row.blocked===true&&Object.keys(row).length===fields){entries.push({key:row.key,blocked:true,...metadata});continue;}
   if(Object.keys(row).length!==fields||!acceptable(row.translation))return [];
   entries.push({key:row.key,translation:row.translation,...metadata});
  }
  return auditHistoricalShape?entries:retireBundledHistoricalAutomaticRows(entries).rows;
 }catch{return [];}
}
export const serializeAutomaticMemory=rows=>JSON.stringify({version:1,rows});
export async function learnFinishedTranslations(base,proposals,{completed,verify,allowed=()=>true,completeBatch=false,onReport,sourceGuard,onVerifiedRow}){
 if(!completed||!allowed()||typeof verify!=='function'||!proposals?.length)return base;
 if(!Array.isArray(proposals))return base;
 let memory=base;
 const index=new Map(base.map((r,i)=>[r.key,i]));
 const queue=completeBatch?newAutomaticBatchProposals():newAutomaticProposals();
 const report={input:proposals.length,eligible:0,alreadyBound:0,duplicateOrHeld:0,reproofRejected:0,capacityHeld:0,newPairs:0,conflictBlocked:0};
 for(const row of proposals)offerAutomaticProposal(queue,row);
 report.eligible=queue.rows.length;report.duplicateOrHeld=report.input-report.eligible;
 for(const row of queue.rows){
  if(!acceptable(row.translation)||!editionAllowed(row.scope,row.source,sourceGuard))continue;
  const key=await keyFor(row.scope,row.source);
  if(!allowed())return base;
  if(key===null)continue;
  const position=index.get(key),old=position===undefined?undefined:memory[position];
  if(old?.blocked){report.duplicateOrHeld++;continue;}
  if(old?.translation===row.translation){report.alreadyBound++;continue;}
  const addition={key,translation:row.translation};
  let verified=false;try{verified=await verify(row.source,row.translation,row)===true;}catch{}
  if(!allowed()||!editionAllowed(row.scope,row.source,sourceGuard))return base;
  if(!verified){report.reproofRejected++;continue;}
  if(old&&equivalentVerifiedRinseOutcome(row.source,old.translation,row.translation)){report.alreadyBound++;continue;}
  if(old){const blocked={key,blocked:true,...(old.nativeActions?{nativeActions:old.nativeActions}:{})};if(memory===base)memory=base.slice();memory[position]=blocked;report.conflictBlocked++;onVerifiedRow?.(blocked,{nonAuthority:true});continue;}
  if(memory===base)memory=base.slice();index.set(key,memory.length);memory.push(addition);report.newPairs++;onVerifiedRow?.(addition);
 }
 if(completeBatch&&allowed()&&typeof onReport==='function'){const oldKeys=new Set(base.map(r=>r.key));report.newPairs=memory.filter(r=>!r.blocked&&!oldKeys.has(r.key)).length;onReport(Object.freeze(report));}
 return memory;
}
// Domain-separated occurrence keys share the existing validated local payload
// and single CAS writer. They can never match a generic phrase key.
export function learnNativeTypedOccurrenceTranslations(base,tokens,options={}){return learnExactOccurrenceTranslations(base,tokens,readNativeTypedOccurrence,options,false);}
export function learnVerifiedContextualTranslations(base,tokens,options={}){return learnExactOccurrenceTranslations(base,tokens,readVerifiedContextualLearning,options,true);}
export function verifiedContextualAssociationResolved(memory,token){
 const r=readVerifiedContextualLearning(token);if(!r||!Array.isArray(memory))return false;
 const old=memory.find(x=>x.key===r.key);
 // A changed/deleted canonical row retires this metadata-only intent;
 // it is not a pending translation that may restore an old choice.
 if(r.existingGenericOnly)return !old||old.blocked===true||old.translation!==r.text||!!old.nativeActions?.some(a=>localNativeActionKey(a)===localNativeActionKey(r.nativeAction));
 return !!old&&(old.blocked===true||old.translation===r.text||!!r.genericSource&&equivalentVerifiedRinseOutcome(r.genericSource,old.translation,r.text));
}
function learnExactOccurrenceTranslations(base,tokens,read,{allowed=()=>true,onReport,onVerifiedRow}={},contextual=false){
 const report={input:tokens?.length??0,eligible:0,alreadyBound:0,duplicateOrHeld:0,reproofRejected:0,capacityHeld:0,newPairs:0,conflictBlocked:0};
 if(!Array.isArray(tokens)||!allowed())return base;
 let memory=base;
 const index=new Map(base.map((r,i)=>[r.key,i])),seen=new Map(),seenNative=new Set(),records=[];
 for(const token of tokens){
  const r=read(token);if(!r||!acceptable(r.text))return base;
  const scoped=r.nativeAction?JSON.stringify([r.key,r.text,r.nativeAction,!!r.existingGenericOnly]):null;
  if(seen.has(r.key)&&(!contextual||seen.get(r.key)===r.text)&&(!scoped||seenNative.has(scoped))){report.duplicateOrHeld++;continue;}
  if(scoped)seenNative.add(scoped);seen.set(r.key,r.text);records.push(r);
 }
 const live=()=>allowed()&&records.every(r=>r.current());
 if(!live())return base;
 report.eligible=records.length;
 for(const r of records){
  if(!contextual&&!live())return base;
  const position=index.get(r.key),old=position===undefined?null:memory[position];
  // Metadata-only reproof can neither resurrect a revoked key nor alter
  // a concurrently changed/blocked meaning.
  if(contextual&&r.existingGenericOnly&&(!old||old.blocked||old.translation!==r.text)){report.duplicateOrHeld++;continue;}
  const nativeActions=mergeLocalNativeActions(old?.nativeActions??[],contextual&&r.nativeAction?[r.nativeAction]:[]);
  const pendingNativeActions=(old?.pendingNativeActions??[]).filter(a=>!nativeActions.some(b=>JSON.stringify(a)===JSON.stringify(b)));
  const metadata={...(nativeActions.length?{nativeActions}:{}),...(pendingNativeActions.length?{pendingNativeActions}:{})};
  const updatedOld=old?{key:r.key,...(old.blocked?{blocked:true}:{translation:old.translation}),...metadata}:null;
  const changedMetadata=JSON.stringify(nativeActions)!==JSON.stringify(old?.nativeActions??[]);
  if(old?.blocked){if(changedMetadata){if(memory===base)memory=base.slice();memory[position]=updatedOld;onVerifiedRow?.(updatedOld,{nonAuthority:true});}report.duplicateOrHeld++;continue;}
  if(old?.translation===r.text||old&&r.genericSource&&equivalentVerifiedRinseOutcome(r.genericSource,old.translation,r.text)){
   if(changedMetadata&&old.translation===r.text){if(memory===base)memory=base.slice();memory[position]=updatedOld;onVerifiedRow?.(updatedOld);}
   report.alreadyBound++;continue;
  }
  if(old){
   const blocked={key:r.key,blocked:true,...metadata};if(memory===base)memory=base.slice();memory[position]=blocked;report.conflictBlocked++;onVerifiedRow?.(blocked,{nonAuthority:true});continue;
  }
  const addition={key:r.key,translation:r.text,...metadata};
  if(memory===base)memory=base.slice();index.set(r.key,memory.length);memory.push(addition);report.newPairs++;onVerifiedRow?.(addition);
 }
 if(!live())return base;
 onReport?.(Object.freeze(report));return live()?memory:base;
}
// Current page commit consumes a live exact key receipt, not the immutable
// snapshot of the entire ledger. The original deterministic verification
// and exact edition guard are still required before and after every await.
export async function lookupCurrentAutomaticTranslation(memory,scope,source,verify,sourceGuard,readMemory=()=>memory){
 if(!memory.length||typeof verify!=='function'||!editionAllowed(scope,source,sourceGuard))return null;
 const key=await keyFor(scope,source);if(key===null)return null;
 const hit=captureAutomaticMemoryHit(memory,key,readMemory);
 if(!hit||!quality(source,hit.text,scope))return null;
 try{
  if(await verify(source,hit.text)!==true||!editionAllowed(scope,source,sourceGuard)||!hit.current())return null;
  return {text:hit.text,current:()=>editionAllowed(scope,source,sourceGuard)&&hit.current()&&editionAllowed(scope,source,sourceGuard)};
 }catch{return null;}
}
export async function getAutomaticTranslation(memory,scope,source,verify,sourceGuard){
 if(!memory.length||typeof verify!=='function'||!editionAllowed(scope,source,sourceGuard))return null;
 const key=await keyFor(scope,source);
 if(key===null)return null;
 const translation=memory.find(x=>x.key===key&&!x.blocked)?.translation;
 if(!acceptable(translation)||!quality(source,translation,scope))return null;
 try{return await verify(source,translation)===true&&editionAllowed(scope,source,sourceGuard)?translation:null;}catch{return null;}
}

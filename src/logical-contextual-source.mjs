// Owner-reviewed logical reading only. A recovered native row never becomes
// an ordinary source key, a physical replacement, or an automatic relation.
import {readSplitClipNativeInput} from './native-split-clip-runtime.mjs';
import {nativeItemOwnershipForPage} from './native-item-ownership.mjs';
import {nativeAssociationGraphOwn,captureDocumentSourceContext,captureImageCoverageContext,pageSourceContextCurrent} from './upload-coverage.mjs';
import {contextualPackSchema,contextualSlotBinding,createContextualReviewEntry} from './private-contextual-reviewed-batch.mjs';
import {boundedSourceSHA256 as sha} from './bounded-source-sha.mjs';
import {screenClosedSourceOnlyDraft} from './source-semantic-group.mjs';
import {admitsDomainSentence} from './domain-candidate-admission.mjs';
import {renderText} from './core.mjs';
import {reviewedLogicalRolePin,reviewedLogicalRoleProjection} from './logical-role-source.mjs';
import {printedNumericInvariant} from './printed-literal-policy.mjs';
import {screenReading} from './upload-coverage.mjs';
import {acceptsApprovedBrandText} from './approved-consumable-brands.mjs';
import {acceptsApprovedEtchText} from './etch-equipment-terms.mjs';
import {unrelatedDomainSenseIssues} from './domain-source-sense.mjs';

const domain='paperflow-proved-logical-page-v1';
const hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x);
const own=(o,k)=>{const d=o&&Object.getOwnPropertyDescriptor(o,k);return d&&Object.hasOwn(d,'value')?d.value:undefined;};
const plain=o=>o&&Object.getPrototypeOf(o)===Object.prototype;
const dense=(a,max)=>Array.isArray(a)&&Object.getPrototypeOf(a)===Array.prototype&&a.length<=max&&Reflect.ownKeys(a).length===a.length+1&&Array.from({length:a.length},(_,i)=>Object.hasOwn(Object.getOwnPropertyDescriptor(a,String(i))??{},'value')).every(Boolean);
const fields=(o,keys)=>plain(o)&&Reflect.ownKeys(o).length===keys.length&&keys.every(k=>Object.hasOwn(Object.getOwnPropertyDescriptor(o,k)??{},'value'));
const box=b=>[b.x,b.y,b.w,b.h];
const boxOK=b=>b.length===4&&b.every(x=>Number.isFinite(x)&&Math.abs(x)<=16384)&&b[2]>0&&b[3]>0;
const quant=b=>b.map(x=>Math.round(x*1000));
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const digest=async text=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text))),b=>b.toString(16).padStart(2,'0')).join('');
const rawText=u=>typeof u?.text==='string'&&u.orig===u.text&&u.text.length<=2000?u.text:null;
const bad=t=>typeof t!=='string'||!t.trim()||t.includes('\ufffd');
const integerArray=a=>dense(a,2000)&&a.length>0&&new Set(a).size===a.length&&a.every(n=>Number.isSafeInteger(n)&&n>=0);
const freezeRows=a=>Object.freeze(a.map(Object.freeze));
const wireKeys=['version','state','role','edition','page','rotation','unitSha','targetSha','pageSha','reviewSha','boxes','neighbors','batchSha','approvalSha'];
function wireEntry(e){
 if(!fields(e,['scope','source','translation','association']))return null;
 const a=own(e,'association'),boxes=own(a,'boxes'),neighbors=own(a,'neighbors');
 if(!fields(a,wireKeys)||!dense(boxes,8)||boxes.some(b=>!dense(b,4)||!boxOK(b))||!dense(neighbors,2)||
   !wireKeys.filter(k=>k!=='boxes'&&k!=='neighbors').every(k=>['string','number'].includes(typeof own(a,k)))||
   !neighbors.every(n=>n===null||hex(n))||!['scope','source','translation'].every(k=>typeof own(e,k)==='string'))return null;
 return JSON.stringify(e);
}
const policyKeys=['maintenanceContext','documentMaintenanceContext','chamberScope','cassetteFeedContext','documentScope','documentDigest','sourcePage'];
const safePolicy=(context,doc,page)=>{
 if(!plain(context))return null;
 const out={};
 for(const k of policyKeys){
  const d=Object.getOwnPropertyDescriptor(context,k);
  if(!d){if(k in context)return null;continue;}
  if(!Object.hasOwn(d,'value')||!(d.value==null||['string','boolean','number'].includes(typeof d.value)))return null;
  out[k]=d.value;
 }
 if(out.documentDigest!==doc.fileDigest||out.sourcePage!==page)return null;
 const raw=doc.sections[page-1].units.map(u=>u.text),lines=own(context,'nativePageLines');
 if(!dense(lines,1500)||!equal(lines,raw))return null;
 return out;
};
function termBytes(terms,role=false){
 if(Object.getPrototypeOf(terms)!==Map.prototype)return null;
 const keys=Reflect.ownKeys(terms),pairs=Array.from(Map.prototype.entries.call(terms));
 if(!pairs.every(e=>e.every(x=>typeof x==='string'))||!role&&keys.length)return null;
 const setStamp=v=>Object.getPrototypeOf(v??{})===Set.prototype&&Reflect.ownKeys(v).length===0&&[...v].every(x=>typeof x==='string')?[...v]:null;
 const meta=[];
 for(const k of keys){
  const d=Object.getOwnPropertyDescriptor(terms,k);
  if(!d||!Object.hasOwn(d,'value')||d.writable||d.configurable)return null;
  if(k==='userKeys'||k==='canonicalConsumableKeys'){
   const stamp=setStamp(d.value);if(!stamp)return null;meta.push([k,stamp]);
  }else if(typeof k==='symbol'&&k.description==='document-scoped-terms'){
   const r=d.value;if(!fields(r,['terms','conflicts','userKeys'])||r.terms!==terms)return null;
   const conflicts=setStamp(r.conflicts),userKeys=setStamp(r.userKeys);if(!conflicts||!userKeys)return null;
   meta.push(['document-scoped-terms',conflicts,userKeys]);
  }else return null;
 }
 return JSON.stringify([pairs,meta]);
}
function roleTermConflict(source,target,terms){
 const keys=own(terms,'userKeys');if(keys===undefined)return false;
 const norm=s=>s.normalize('NFKC').toLowerCase().replace(/\s+/gu,' ').trim(),hay=norm(source);
 for(const key of keys){
  const k=norm(key),escaped=k.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
  if(k&&new RegExp('(?<![A-Za-z0-9])'+escaped+'(?![A-Za-z0-9])','iu').test(hay)&&(!terms.has(key)||typeof terms.get(key)!=='string'||!terms.get(key).trim()||!norm(target).includes(norm(terms.get(key)))))return true;
 }
 return false;
}

// No token is minted here. The only replacements accepted are authenticated
// by the existing live native runtime WeakMap, not a caller's projection.
// The payload is deliberately separate from contextualPageDigest, whose
// undomained physical digest must never match a logical review.
function readProjection({doc,page,unit,tokens}){
 if(!hex(doc?.fileDigest)||!nativeAssociationGraphOwn(doc)||!Number.isSafeInteger(page)||!dense(tokens,160))return null;
 const section=doc.sections[page-1];if(!section||section.p!==page||section.view?.rotation!==0||!dense(section.units,1500))return null;
 const ordinal=section.units.indexOf(unit);if(ordinal<0)return null;
 const byUnit=new Map();
 for(const claim of tokens){
  if(!fields(claim,['token','page','unit']))return null;
  const p=own(claim,'page'),u=own(claim,'unit'),token=own(claim,'token');
  if(!Number.isSafeInteger(p)||!doc.sections[p-1]?.units?.includes(u)||byUnit.has(u))return null;
  const proof=readSplitClipNativeInput(token,doc,p,u);
  if(!proof||proof.kind!=='damaged-ligature'||proof.unit!==u||proof.ordinal!==doc.sections[p-1].units.indexOf(u)||
    proof.sourceOnly!==true||proof.paintAuthority!==false||proof.automaticStore!==false||proof.oldMemoryEligible!==false||
    bad(proof.source)||proof.source.length>1400||!hex(proof.sourceSHA)||sha(proof.source)!==proof.sourceSHA||
    !hex(proof.originalSourceSHA)||sha(rawText(u))!==proof.originalSourceSHA||proof.originalSourceSHA===proof.sourceSHA||
    !rawText(u)?.includes('\ufffd')||!integerArray(proof.operators)||!integerArray(proof.rawIndices))return null;
  byUnit.set(u,proof);
 }
 if(!byUnit.has(unit))return null;
 const ownerLists=new Map();
 const getOwner=(p,i)=>{if(!ownerLists.has(p))ownerLists.set(p,nativeItemOwnershipForPage(doc.sections[p-1]));return ownerLists.get(p)?.rows[i]??null;};
 function row(p,i){
  const s=doc.sections[p-1],u=s?.units[i];if(!u||s.view?.rotation!==0)return null;
  const raw=rawText(u),rawSHA=sha(raw),proof=byUnit.get(u),logical=proof?.source??raw;
  const owner=getOwner(p,i),boxes=dense(u.boxes,8)&&u.boxes.length?u.boxes.map(box):null;
  if(!rawSHA||bad(logical)||!boxes||!boxes.every(boxOK))return null;
  // Nonselected original rows may be explicitly unbound; the selected and
  // the immediate semantic neighbors must have independent native custody.
  const ownerData=owner&&owner.ordinal===i&&owner.sourceSHA===rawSHA&&hex(owner.geometrySHA)&&
   integerArray(owner.indices)&&dense(owner.lineItemSHAs,8)&&owner.lineItemSHAs.every(hex)?
   // Raw line hashes include ephemeral PDF.js font aliases. Live runtime
   // custody proves them, but the durable binding uses stable edition+raw
   // indices+source+geometry rather than transient realm identifiers.
   [owner.sourceSHA,owner.geometrySHA,owner.role,owner.indices]:null;
  if(proof&&(!ownerData||owner.role!=='native-extraction-source-items-only'||proof.rawIndices.some(n=>!owner.indices.includes(n))))return null;
  const logicalSHA=sha(logical);if(!logicalSHA)return null;
  const identity=[p,i,rawSHA,logicalSHA,boxes.map(quant),u.boxes.map(b=>b.noOverlay===true),ownerData,
   proof?[proof.kind,proof.operators,proof.rawIndices]:null];
  return {logical,logicalSHA,identity,boxes,owned:!!ownerData,proof};
 }
 const rows=section.units.map((_,i)=>row(page,i));if(rows.some(r=>!r))return null;
 const selected=rows[ordinal];if(!selected.owned||!selected.proof||unit.boxes.some(b=>b.noOverlay===true)||
   rows.filter(r=>r.logical===selected.logical).length!==1)return null;
 const boundary=(p,i)=>p<1||p>doc.sections.length?null:row(p,i);
 const before=ordinal?rows[ordinal-1]:boundary(page-1,doc.sections[page-2]?.units.length-1);
 const after=ordinal+1<rows.length?rows[ordinal+1]:boundary(page+1,0);
 if((ordinal>0||page>1)&&!before?.owned||(ordinal+1<rows.length||page<doc.sections.length)&&!after?.owned)return null;
 if(!before&&!after)return null;
 const view=section.view;
 const adjacent=Object.fromEntries([['prev',page-1],['next',page+1]].map(([key,n])=>[key,doc.sections[n-1]?{page:n,lines:doc.sections[n-1].units.map(u=>byUnit.get(u)?.source??u.text)}:null]));
 const firstLines=doc.sections.slice(0,2).flatMap(s=>s.units.map(u=>byUnit.get(u)?.source??u.text));
 const auxiliary=[['prev',adjacent.prev?.page??null,adjacent.prev?.lines.map(sha)??null],
  ['next',adjacent.next?.page??null,adjacent.next?.lines.map(sha)??null],
  ['first-two',doc.sections.slice(0,2).map(s=>[s.p,s.units.map(u=>sha(byUnit.get(u)?.source??u.text))])]];
 if(auxiliary[0][2]?.some(x=>!x)||auxiliary[1][2]?.some(x=>!x)||auxiliary[2][1].some(([,rows])=>rows.some(x=>!x)))return null;
 const payload=JSON.stringify([domain,doc.fileDigest,page,ordinal,[view.width,view.height,view.rotation,view.transform,view.viewBox],
   rows.map(r=>r.identity),before?.identity??null,after?.identity??null,auxiliary]);
 if(payload.length>2_000_000)return null;
 return {payload,source:selected.logical,sourceSHA:selected.logicalSHA,boxes:selected.boxes,neighbors:[before?.logicalSHA??null,after?.logicalSHA??null],
  lines:rows.map(r=>r.logical),ordinal,
  adjacent,firstLines};
}

// Every invocation independently opens a live source read. No durable token,
// projection supplied by an owner, synthetic page, or old damaged alias.
function startRead({doc,page,unit,tokens,current,revision,readRevision}){
 if(typeof current!=='function'||typeof readRevision!=='function'||!dense(revision,64))return null;
 if(!current()||!nativeAssociationGraphOwn(doc))return null;
 const claimRefs=dense(tokens,160)?tokens.map(r=>fields(r,['token','page','unit'])?[r,own(r,'token'),own(r,'page'),own(r,'unit')]:null):null;
 if(!claimRefs||claimRefs.some(x=>!x))return null;
 const claimsCurrent=()=>dense(tokens,160)&&tokens.length===claimRefs.length&&claimRefs.every(([r,t,p,u],i)=>tokens[i]===r&&fields(r,['token','page','unit'])&&own(r,'token')===t&&own(r,'page')===p&&own(r,'unit')===u);
 const expectedRevision=revision.slice(),whole=captureDocumentSourceContext(doc),proof=captureImageCoverageContext(doc,page,expectedRevision,whole);
 if(!proof)return null;
 let initial=null,valid=true;
 const live=()=>{
  if(!valid)return false;
  try{
   if(!current()||!claimsCurrent()||!nativeAssociationGraphOwn(doc)||!pageSourceContextCurrent(proof,doc,page,readRevision()))return valid=false;
   const next=reviewedLogicalRolePin(doc,page,unit)?reviewedLogicalRoleProjection({doc,page,unit,tokens}):readProjection({doc,page,unit,tokens});
   if(!next||!claimsCurrent()||!nativeAssociationGraphOwn(doc)||!pageSourceContextCurrent(proof,doc,page,expectedRevision)||initial&&next.payload!==initial.payload)return valid=false;
   if(!initial)initial=next;
   return true;
  }catch{return valid=false;}
 };
 return live()?{live,projection:initial}:null;
}

// Only source-review tooling may use this exact private binding to create a
// normal v2 transport. It is never a stored approval or a native marker.
export async function readReviewedLogicalContextBinding(input){
 try{
  const r=startRead(input);if(!r)return null;
  const {projection:p,live}=r,pageSha=await digest(p.payload);if(!live())return null;
  return Object.freeze({source:p.source,sourceSHA:p.sourceSHA,pageSha,boxes:freezeRows(p.boxes),neighbors:Object.freeze(p.neighbors.slice()),
   edition:input.doc.fileDigest,page:input.page,rotation:0,...(p.role?{role:p.role,targetSHA:p.targetSHA,members:Object.freeze(p.members)}:{}),sourceOnly:true,paintAuthority:false,automaticStore:false,oldMemoryEligible:false,current:live});
 }catch{return null;}
}

// Uses the same v2 owner approval seal, with domain-separated actual logical
// page hash. Does not call the physical resolver or markReviewedContextualNative.
export async function resolveReviewedLogicalSource(input){
 try{
  const {doc,page,unit,scope,entries,terms,context,current,overridden}=input??{};
  if(!dense(entries,500)||!(terms instanceof Map)||!plain(context)||typeof overridden!=='function'||typeof current!=='function')return null;
  const r=startRead(input);if(!r)return null;const {projection:p,live}=r;
  if(overridden(unit,p.source)||!live())return null;
  const policy=safePolicy(context,doc,page),termStamp=termBytes(terms,!!p.role),contextStamp=JSON.stringify(policy);
  if(!policy||!termStamp)return null;
  // Capture the matching exact wire record before the first async boundary.
  // Ordinary entries may be present, but must not masquerade as contextual
  // entries or be read through an accessor during matching.
  const find=()=>entries.filter(e=>fields(e,['scope','source','translation','association'])&&
   own(e,'scope')===scope&&own(e,'source')===p.source&&own(own(e,'association'),'page')===page);
  const ordinaryConflict=()=>entries.some(e=>own(e,'scope')===scope&&own(e,'source')===p.source&&!own(e,'association'));
  const matches=find();if(matches.length>1||ordinaryConflict()||!matches.length&&!p.role)return null;
  const entry=matches[0]??null,entryStamp=entry?wireEntry(entry):null;if(entry&&!entryStamp)return null;
  const association=entry?own(entry,'association'):null,target=entry?own(entry,'translation'):p.target;
  // A known exact private owner entry retains precedence. It cannot silently
  // fall back to the bundled review if it is invalid, stale or different.
  if(p.role&&(!['fab:document-','litho:document-'].some(prefix=>scope===prefix+doc.fileDigest)||sha(target)!==p.targetSHA||roleTermConflict(p.source,target,terms)))return null;
  let valid=true;
  const fresh=()=>{
   if(!valid)return false;
   try{if(!live()||overridden(unit,p.source)||!live()||termBytes(terms,!!p.role)!==termStamp||JSON.stringify(safePolicy(context,doc,page))!==contextStamp||!dense(entries,500)||ordinaryConflict())return valid=false;const found=find();if(found.length!==(entry?1:0)||entry&&(found[0]!==entry||wireEntry(entry)!==entryStamp))valid=false;}catch{valid=false;}
   return valid;
  };
  if(!fresh())return null;
  if(entry){
   const pageSha=await digest(p.payload);if(!fresh())return null;
   const b=contextualSlotBinding(association,scope);
   if(!b||b.edition!==doc.fileDigest||b.page!==page||b.unitSha!==p.sourceSHA||b.pageSha!==pageSha||
     !equal(b.boxes.map(quant),p.boxes.map(quant))||!equal(b.neighbors,p.neighbors)||sha(target)!==b.targetSha||!fresh())return null;
   const draft=await createContextualReviewEntry({scope,source:p.source,translation:target,association:{edition:b.edition,page:b.page,rotation:b.rotation,pageSha:b.pageSha,boxes:b.boxes,neighbors:b.neighbors}});
   if(!fresh()||draft?.association.reviewSha!==b.reviewSha)return null;
   const approval=await digest(JSON.stringify([contextualPackSchema,b.batchSha,b.reviewSha,scope,b.edition,b.page,b.rotation,b.unitSha,b.targetSha,b.pageSha,b.boxes.map(quant),b.neighbors]));
   if(!fresh()||approval!==b.approvalSha)return null;
  }
  // No inference. Keep current verified canonical domain precedence just as
  // the physical v2 resolver does, but use only the actual logical source.
  if(p.role){
   if(sha(target)!==p.targetSHA||!printedNumericInvariant(p.source,target).exact||unrelatedDomainSenseIssues(p.source,target).length||!acceptsApprovedBrandText(p.source,target)||!acceptsApprovedEtchText(p.source,target)||screenReading(p.source,target,{maintenance:policy.maintenanceContext===true,nativePageLines:p.lines}).state!=='reading-screen-clear')return null;
  }else if(!screenClosedSourceOnlyDraft(p.source,target,{maintenance:policy.maintenanceContext===true})||!admitsDomainSentence(p.source,target))return null;
  let canonical=null;
  try{canonical=await renderText(p.source,terms,()=>{throw Error('logical reviewed slot cannot invoke inference');},
   {...policy,sourceOrdinal:p.ordinal,nativePageLines:p.lines.slice(),nativeAdjacentPageLines:structuredClone(p.adjacent),nativeDocumentLines:p.firstLines.slice(),allowSentenceRetry:false,allowInstructionRetry:false,verifiedFailedAnchorRetry:null,contextualRetry:null});}catch{}
  if(!fresh()||['source-context-conflict','inconsistent-procedure-source'].includes(canonical?.issue)||canonical?.verifiedProcedure===true&&!canonical.review&&!canonical.untranslated&&canonical.text!==target)return null;
  if(!fresh())return null;
  return Object.freeze({text:target,sourceSHA:p.sourceSHA,targetSHA:sha(target),review:true,ownerReviewedContextualReading:!!entry,...(p.role?{reviewedLogicalRole:p.role,source:p.source,members:Object.freeze(p.members),bundledReviewedReading:!entry}:{}),
   sourceOnly:true,semanticAccepted:false,verifiedProcedure:false,paintAuthority:false,automaticStore:false,oldMemoryEligible:false,current:fresh});
 }catch{return null;}
}

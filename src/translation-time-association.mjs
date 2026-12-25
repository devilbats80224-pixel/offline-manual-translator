// Exact local translation-time observations, not a second translation memory
// or owner/paint grant. The actual renderer's final guarded rows are sealed
// before publishing that page; the history writer stores only hashes.
import {nativeSourceGraph,denseOwnDataArray} from './source-graphic-inventory.mjs';
import {pageSourceContextCurrent} from './upload-coverage.mjs';
import {admitsDomainSentence} from './domain-candidate-admission.mjs';
import {printedNumericInvariant} from './printed-literal-policy.mjs';
import {translationIssues} from './translation-quality.mjs';
const hash=async s=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))),b=>b.toString(16).padStart(2,'0')).join('');
const hex=s=>typeof s==='string'&&/^[a-f0-9]{64}$/u.test(s);
const receipts=new WeakMap();
const stateNames=new Set(['verified-current-relation','existing-reviewed-context','target-reproof-held','review-required','source-only','untranslated','not-verified']);
const snap=e=>JSON.stringify([e.lines,e.result,e.unresolved]);
export async function sealTranslationAssociationPage({doc,section,entry,rows,token,revision,readRevision,current,verify}={}){
 try{
  if(!hex(doc?.fileDigest)||!denseOwnDataArray(rows)||rows.length!==section?.units?.length||rows.length>1500||!denseOwnDataArray(entry?.lines)||!denseOwnDataArray(entry?.result)||entry.lines.length!==rows.length||entry.result.length!==rows.length||typeof verify!=='function')return false;
  const edition=doc.fileDigest,page=section.p,stamp=snap(entry),refs=rows.slice(),rowStamp=JSON.stringify(rows.map(r=>[r.source,r.target,r.disposition])),sourceGraph=JSON.stringify(nativeSourceGraph(section));
  const sourceCurrent=()=>doc.fileDigest===edition&&doc.sections[page-1]===section&&pageSourceContextCurrent(token,doc,page,readRevision())&&snap(entry)===stamp&&JSON.stringify(rows.map(r=>[r.source,r.target,r.disposition]))===rowStamp&&rows.every((r,i)=>r===refs[i]&&r.unit===section.units[i]&&r.source===entry.lines[i]&&r.source===r.unit.text&&r.target===entry.result[i]);
  const live=()=>current()===true&&sourceCurrent();
  if(!live())return false;
  const pageSHA=await hash(sourceGraph),out=[];
  if(!live())return false;
  // Hash-only rows are batched once. Only the existing exact procedure
  // reproof calls require a live check before/after each await.
  const identities=await Promise.all(rows.map(async r=>({sourceSHA:await hash(r.source),targetSHA:await hash(r.target)})));
  if(!live())return false;
  for(const [ordinal,r] of rows.entries()){
   if(typeof r.source!=='string'||typeof r.target!=='string')return false;
   let state=r.disposition;
   if(state==='verified-current-relation'){
    const clean=r.source!==r.target&&admitsDomainSentence(r.source,r.target)&&printedNumericInvariant(r.source,r.target).exact&&!translationIssues(r.source,r.target,true).length;
    let proof=false;if(clean){if(!live())return false;try{proof=await verify(r.source,r.target,ordinal)===true;}catch{}if(!live())return false;}
    if(!proof)state='target-reproof-held';
   }else if(state==='existing-reviewed-context'){
    if(typeof r.proofCurrent!=='function'||!r.proofCurrent())state='target-reproof-held';
   }
   if(!stateNames.has(state))return false;
   out.push(Object.freeze({ordinal,...identities[ordinal],state}));
  }
  if(!live()||rows.some((r,i)=>out[i].state==='existing-reviewed-context'&&!r.proofCurrent?.()))return false;
  const evidence=Object.freeze({edition,page,pageSHA,rows:Object.freeze(out),automaticStore:false,paintAuthority:false});
  const receiptCurrent=()=>sourceCurrent()&&rows.every((r,i)=>out[i].state!=='existing-reviewed-context'||r.proofCurrent?.()===true);
  if(!receiptCurrent())return false;receipts.set(entry,{doc,evidence,current:receiptCurrent,refs});return true;
 }catch{return false;}
}
export function readTranslationAssociationEvidence(doc,entries){
 try{
  if(!denseOwnDataArray(entries)||entries.length>400)return [];
  return entries.flatMap((entry,i)=>{const r=receipts.get(entry);return r?.doc===doc&&r.evidence.edition===doc.fileDigest&&r.evidence.page===i+1&&r.current()?[r.evidence]:[];});
 }catch{return [];}
}
// Only the original live observation may feed the existing verified generic
// proposal gate. The contextual reviewed record remains its separate source
// authority; a serialized/history receipt is deliberately not grantable.
export function translationAssociationProposalCurrent({doc,entry,page,ordinal,source,target}={}){
 try{
  const r=receipts.get(entry),row=r?.refs[ordinal],proof=r?.evidence.rows[ordinal];
  return !!r&&r.doc===doc&&r.evidence.edition===doc.fileDigest&&r.evidence.page===page&&Number.isSafeInteger(ordinal)&&ordinal>=0&&
   row?.unit===doc.sections[page-1]?.units[ordinal]&&row.source===source&&row.target===target&&entry.lines[ordinal]===source&&entry.result[ordinal]===target&&
   proof?.ordinal===ordinal&&proof.state==='verified-current-relation'&&r.current()===true;
 }catch{return false;}
}
// Durable history is only an observation. Restored or edited metadata never
// recreates the private live receipt and cannot approve or reuse a reading.
export function historyAssociationEvidence(value,edition,body){
 if(value===undefined)return undefined;
 if(!denseOwnDataArray(value)||value.length>400)return undefined;
 const seen=new Set(),out=[];let total=0;
 for(const p of value){
  if(!p||p.edition!==edition||!hex(p.pageSHA)||!Number.isSafeInteger(p.page)||p.page<1||p.page>body.length||seen.has(p.page)||p.automaticStore!==false||p.paintAuthority!==false||!denseOwnDataArray(p.rows)||p.rows.length!==body[p.page-1]?.result?.length||(total+=p.rows.length)>25000)return undefined;
  seen.add(p.page);const rows=[];
  for(const [i,r] of p.rows.entries()){if(!r||r.ordinal!==i||!hex(r.sourceSHA)||!hex(r.targetSHA)||!stateNames.has(r.state))return undefined;rows.push({ordinal:i,sourceSHA:r.sourceSHA,targetSHA:r.targetSHA,state:r.state});}
  out.push({edition,page:p.page,pageSHA:p.pageSHA,rows,automaticStore:false,paintAuthority:false});
 }
 return out;
}
export async function historyAssociationTargetsMatch(evidence,body){
 try{
  for(const p of evidence??[]){
   const targets=body[p.page-1].result;
   const digests=await Promise.all(targets.map(t=>hash(t)));
   if(p.rows.some((r,i)=>r.targetSHA!==digests[i]))return false;
  }
  return true;
 }catch{return false;}
}

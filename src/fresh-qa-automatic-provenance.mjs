import {readOwnAutomaticMemoryReadback} from './local-durable-memory.mjs';
import {readAutomaticMemory,serializeAutomaticMemory} from './automatic-translation-memory.mjs';
// Test-only authority for existing automatic-memory CAS outputs. Ordinary
// product readers never use this ledger unless the exact fresh canonical QA
// hook attests the selected job. No stored/imported proof can mint a row.
export function createFreshQaAutomaticProvenance({bundled,serialize}={}){
 let ledgerBytes=null,stamps=null;
 const diagnostic={stageAttempts:0,stageAccepted:0,observedPositive:0,observedBlocked:0,observedIgnored:0,ownReadbacks:0,committed:0,firstRefusal:null,lastRefusal:null};
 const failure=reason=>{if(!diagnostic.firstRefusal)diagnostic.firstRefusal=reason;diagnostic.lastRefusal=reason;return false;};
 const writerReasons=new Set(['writer-precondition-held','writer-cas-held','writer-own-proof-shape-held','writer-readback-not-own','writer-error']);
 const stamp=row=>JSON.stringify(row);
 const positive=row=>!!row&&typeof row.key==='string'&&/^[a-f0-9]{64}$/u.test(row.key)&&typeof row.translation==='string'&&row.translation.length>0&&row.blocked!==true&&!row.pendingNativeActions?.length;
 const nonAuthority=row=>!!row&&typeof row.key==='string'&&/^[a-f0-9]{64}$/u.test(row.key)&&row.blocked===true&&!Object.hasOwn(row,'translation')&&!row.pendingNativeActions?.length;
 const stampsFor=rows=>new Map(rows.map(r=>[r.key,stamp(r)]));
 const current=(rows,authorized)=>{
  try{
   if(authorized!==true||!Array.isArray(rows))return false;
   if(ledgerBytes===null){if(!bundled(rows))return false;const initial=stampsFor(rows);if(initial.size!==rows.length)return false;ledgerBytes=serialize(rows);stamps=initial;}
   return ledgerBytes===serialize(rows)&&stamps.size===rows.length&&rows.every(r=>stamps.get(r.key)===stamp(r));
  }catch{return false;}
 };
 const stage=(base,authorized,expectedBytes=serialize(base))=>{
  diagnostic.stageAttempts++;if(!current(base,authorized)){failure('stage-base-not-current');return null;}if(expectedBytes!==serialize(base)&&!(expectedBytes===''&&base.length===0)){failure('stage-expected-bytes-mismatch');return null;}diagnostic.stageAccepted++;
  const observed=new Map(),observedPositiveKeys=new Set();
  let closed=false;
  return Object.freeze({
   observe(row,{nonAuthority:conflict=false}={}){if(closed)return;if(positive(row)&&!conflict){observed.set(row,stamp(row));observedPositiveKeys.add(row.key);diagnostic.observedPositive++;}else if(conflict&&nonAuthority(row)){observed.set(row,stamp(row));diagnostic.observedBlocked++;}else diagnostic.observedIgnored++;},
   noteWriterRefusal(reason){if(!closed&&writerReasons.has(reason))failure(reason);},
   commitOwnReadback({next,receipt}={}){
    try{
     diagnostic.ownReadbacks++;if(closed)return failure('commit-duplicate');closed=true;
     const own=readOwnAutomaticMemoryReadback(receipt);
     if(!own)return failure('commit-receipt-missing');if(own.beforeAutomatic!==expectedBytes)return failure('commit-expected-base-mismatch');if(own.afterRevision!==own.beforeRevision+1)return failure('commit-revision-mismatch');if(!current(base,authorized))return failure('commit-base-no-longer-current');if(!Array.isArray(next)||serialize(next)!==own.proposedAutomatic)return failure('commit-readback-bytes-mismatch');
     const oldByKey=new Map(base.map(r=>[r.key,r])),nextByKey=new Map(next.map(r=>[r.key,r]));
     if(nextByKey.size!==next.length||base.some(r=>!nextByKey.has(r.key)))return failure('commit-duplicate-or-removed-key');
     for(const r of next){
      const old=oldByKey.get(r.key);
      if(old&&stamps.get(r.key)===stamp(r))continue;
      if(observed.get(r)!==stamp(r))return failure('commit-unobserved-row');
      if(nonAuthority(r)){if(!old&&!observedPositiveKeys.has(r.key))return failure('commit-unobserved-blocked-origin');continue;}
      if(!positive(r)||old&&(old.blocked||old.translation!==r.translation))return failure('commit-changed-or-unapproved-target');
     }
     if(!current(base,authorized))return failure('commit-base-no-longer-current');
     const durable=own.afterAutomatic===own.proposedAutomatic?next:readAutomaticMemory(own.proposedAutomatic);
     const durableStamps=stampsFor(durable);
     if(serialize(durable)!==own.afterAutomatic||base.some(r=>!durableStamps.has(r.key)))return failure('commit-readback-bytes-mismatch');
     // Only the actual canonical durable rows can be admitted to later
     // stages. Historical values retired during validation never become
     // positive QA authority; original source observations were checked above.
     ledgerBytes=own.afterAutomatic;stamps=durableStamps;diagnostic.committed++;return true;
    }catch{return failure('commit-error');}
   }
  });
 };
 return Object.freeze({current,stage,diagnostics:()=>Object.freeze({...diagnostic,knownRowCount:stamps?.size??0})});
}

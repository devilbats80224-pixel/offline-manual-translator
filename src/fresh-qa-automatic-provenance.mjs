import {readOwnAutomaticMemoryReadback} from './local-durable-memory.mjs';
// Test-only authority for existing automatic-memory CAS outputs. Ordinary
// product readers never use this ledger unless the exact fresh canonical QA
// hook attests the selected job. No stored/imported proof can mint a row.
export function createFreshQaAutomaticProvenance({bundled,serialize}={}){
 let ledgerBytes=null,stamps=null;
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
  if(!current(base,authorized)||expectedBytes!==serialize(base)&&!(expectedBytes===''&&base.length===0))return null;
  const observed=new Map(),observedPositiveKeys=new Set();
  let closed=false;
  return Object.freeze({
   observe(row,{nonAuthority:conflict=false}={}){if(closed)return;if(positive(row)&&!conflict){observed.set(row,stamp(row));observedPositiveKeys.add(row.key);}else if(conflict&&nonAuthority(row))observed.set(row,stamp(row));},
   commitOwnReadback({next,receipt}={}){
    try{
     if(closed)return false;closed=true;
     const own=readOwnAutomaticMemoryReadback(receipt);
     if(!own||own.beforeAutomatic!==expectedBytes||own.afterRevision!==own.beforeRevision+1||!current(base,authorized)||!Array.isArray(next)||serialize(next)!==own.afterAutomatic)return false;
     const oldByKey=new Map(base.map(r=>[r.key,r])),nextByKey=new Map(next.map(r=>[r.key,r]));
     if(nextByKey.size!==next.length||base.some(r=>!nextByKey.has(r.key)))return false;
     for(const r of next){
      const old=oldByKey.get(r.key);
      if(old&&stamps.get(r.key)===stamp(r))continue;
      if(observed.get(r)!==stamp(r))return false;
      if(nonAuthority(r)){if(!old&&!observedPositiveKeys.has(r.key))return false;continue;}
      if(!positive(r)||old&&(old.blocked||old.translation!==r.translation))return false;
     }
     if(!current(base,authorized))return false;
     ledgerBytes=own.afterAutomatic;stamps=stampsFor(next);return true;
    }catch{return false;}
   }
  });
 };
 return Object.freeze({current,stage});
}

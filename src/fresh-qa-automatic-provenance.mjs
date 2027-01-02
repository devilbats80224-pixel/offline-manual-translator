// Test-only authority for existing automatic-memory CAS outputs. Ordinary
// product readers never use this ledger unless the exact fresh canonical QA
// hook attests the selected job. No stored/imported proof can mint a row.
export function createFreshQaAutomaticProvenance({bundled,serialize}={}){
 let ledger=null,stamps=null;
 const stamp=row=>JSON.stringify(row);
 const positive=row=>!!row&&typeof row.key==='string'&&/^[a-f0-9]{64}$/u.test(row.key)&&typeof row.translation==='string'&&row.translation.length>0&&row.blocked!==true&&!row.pendingNativeActions?.length;
 const current=(rows,authorized)=>{
  try{
   if(authorized!==true||!Array.isArray(rows))return false;
   if(ledger===null){if(!bundled(rows))return false;ledger=rows;stamps=new Map(rows.map(r=>[r,stamp(r)]));}
   return ledger===rows&&stamps.size===rows.length&&rows.every(r=>stamps.get(r)===stamp(r));
  }catch{return false;}
 };
 const stage=(base,authorized)=>{
  if(!current(base,authorized))return null;
  const observed=new Map();
  let closed=false;
  return Object.freeze({
   observe(row){if(!closed&&positive(row))observed.set(row,stamp(row));},
   commit({next,observedBytes,ownWriteConfirmed,allowed}={}){
    try{
     if(closed)return false;closed=true;
     if(ownWriteConfirmed!==true||allowed?.()!==true||!current(base,authorized)||!Array.isArray(next)||serialize(next)!==observedBytes)return false;
     const oldByKey=new Map(base.map(r=>[r.key,r])),nextByKey=new Map(next.map(r=>[r.key,r]));
     if(nextByKey.size!==next.length||base.some(r=>!nextByKey.has(r.key)))return false;
     for(const r of next){
      const old=oldByKey.get(r.key);
      if(old===r&&stamps.get(r)===stamp(r))continue;
      if(!positive(r)||observed.get(r)!==stamp(r)||old&&(old.blocked||old.translation!==r.translation))return false;
     }
     if(allowed()!==true||!current(base,authorized))return false;
     ledger=next;stamps=new Map(next.map(r=>[r,stamp(r)]));return true;
    }catch{return false;}
   }
  });
 };
 return Object.freeze({current,stage});
}

// Private evidence from an actual successful compare-and-swap and readback.
// The app supplies only live source-bound learning tokens. Existing or
// contextual-only keys, failed writes and stale target rows never count.
const key=v=>typeof v==='string'&&/^[a-f0-9]{64}$/u.test(v);
const same=(row,r)=>!!row&&row.key===r.key&&row.blocked!==true&&row.translation===r.text;
function rowsByKey(rows){
 if(!Array.isArray(rows))return null;
 const index=new Map();for(const r of rows){if(!r||!key(r.key)||index.has(r.key))return null;index.set(r.key,r);}return index;
}
export function captureFreshGenericAssociationReceipts({base,next,tokens,read,active,serialize,beforeBytes,observedBytes,ownWriteConfirmed}={}){
 try{
  if(ownWriteConfirmed!==true||!Array.isArray(tokens)||typeof read!=='function'||typeof active!=='function'||typeof serialize!=='function'||typeof beforeBytes!=='string'||typeof observedBytes!=='string'||beforeBytes===observedBytes||!active())return [];
  const old=rowsByKey(base),newer=rowsByKey(next);if(!old||!newer||serialize(base)!==beforeBytes||serialize(next)!==observedBytes)return [];
  const out=new Map();
  for(const token of tokens){
   if(!active())return [];
   const r=read(token);if(!active())return [];
   if(!r||typeof r.genericSource!=='string'||!r.genericSource||!key(r.key)||typeof r.text!=='string'||old.has(r.key)||!same(newer.get(r.key),r))continue;
   if(!out.has(r.key))out.set(r.key,Object.freeze({token,key:r.key,text:r.text,genericSource:r.genericSource}));
  }
  return active()&&serialize(base)===beforeBytes&&serialize(next)===observedBytes?Object.freeze([...out.values()]):[];
 }catch{return [];}
}
export function freshGenericAssociationReceiptsCurrent(records,memory,read,active){
 try{
  if(!Array.isArray(records)||!records.length||typeof read!=='function'||typeof active!=='function'||!active())return false;
  const index=rowsByKey(memory),seen=new Set();if(!index)return false;
  for(const r of records){
   if(!r||seen.has(r.key)||!same(index.get(r.key),r)||!active())return false;seen.add(r.key);
   const p=read(r.token);
   if(!p||p.key!==r.key||p.text!==r.text||p.genericSource!==r.genericSource||!active()||!same(index.get(r.key),r))return false;
  }
  return active()&&records.every(r=>same(index.get(r.key),r)&&memory.includes(index.get(r.key)));
 }catch{return false;}
}

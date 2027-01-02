// Browser-local recovery intent only. Never a translation lookup or a
// review/paint grant. An exact fresh verified source token is mandatory to
// submit or clear any candidate; original source/paths are never retained.
import {readVerifiedContextualLearning} from './verified-contextual-memory.mjs';
import {verifiedContextualAssociationResolved} from './automatic-translation-memory.mjs';
const prefix='paperflow.verified-association-pending.v1:',hex=/^[a-f0-9]{64}$/u;
const validKey=k=>typeof k==='string'&&k.startsWith(prefix)&&/^[a-f0-9]{64}:[a-f0-9]{64}$/u.test(k.slice(prefix.length));
const digest=async text=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text))),x=>x.toString(16).padStart(2,'0')).join('');
export function pendingVerifiedAssociationCount(storage){
 try{let n=0;for(let i=0;i<storage.length;i++)if(validKey(storage.key(i)))n++;return n;}catch{return null;}
}
// Return only exact-key untrusted proposal bytes. A caller must independently
// re-establish current source/context, lexical and complete semantic approval.
export async function readPendingVerifiedAssociationCandidates(storage,key){
 try{if(!hex.test(key))return [];const records=[],start=prefix+key+':';
  for(let i=0;i<storage.length;i++){const k=storage.key(i);if(!validKey(k)||!k.startsWith(start))continue;
   const raw=storage.getItem(k),parsed=JSON.parse(raw);if(!parsed||Object.keys(parsed).length!==1||typeof parsed.target!=='string'||!parsed.target||await digest(parsed.target)!==k.slice(start.length)||storage.getItem(k)!==raw)continue;
   let live=true;const current=()=>{try{return live=live&&storage.getItem(k)===raw;}catch{return live=false;}};
   records.push(Object.freeze({text:parsed.target,current}));
  }return records;
 }catch{return [];}
}
export async function retainPendingVerifiedAssociation(storage,token){
 try{const r=readVerifiedContextualLearning(token);if(!r||!hex.test(r.key)||typeof r.text!=='string'||!r.text)return false;
  const targetSHA=await digest(r.text),key=prefix+r.key+':'+targetSHA,value=JSON.stringify({target:r.text});
  if(!r.current())return false;
  if(storage.getItem(key)===value)return r.current();
  // Exact storage write/readback is the limit; counting all unrelated
  // pending records per owner makes batch learning needlessly quadratic.
  storage.setItem(key,value);return storage.getItem(key)===value&&r.current();
 }catch{return false;}
}
export async function clearResolvedPendingVerifiedAssociation(storage,memory,token){
 try{const r=readVerifiedContextualLearning(token);if(!r||!verifiedContextualAssociationResolved(memory,token))return false;
  const key=prefix+r.key+':'+await digest(r.text);if(!r.current()||!verifiedContextualAssociationResolved(memory,token))return false;
  storage.removeItem(key);return storage.getItem(key)===null;
 }catch{return false;}
}
export function clearPendingVerifiedAssociations(storage){
 try{const keys=[];for(let i=0;i<storage.length;i++){const k=storage.key(i);if(validKey(k))keys.push(k);}for(const k of keys)storage.removeItem(k);return pendingVerifiedAssociationCount(storage)===0;}catch{return false;}
}

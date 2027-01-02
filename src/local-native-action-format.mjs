// Native action metadata is part of the same locally vetted canonical row.
// No source prose, raw PDF, additional persistent target pack or model weights.
import {exactSourceSHA256 as sha} from './bounded-source-sha.mjs';
const hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x);
export function localNativeActionIdentity(x){
 if(!x||x.schema!=='local-native-approved-owner-v1'||!hex(x.edition)||!hex(x.sourceSHA)||!hex(x.ownerSHA)||!hex(x.termsSHA)||!['fab','litho'].includes(x.profile)||!['body','body-group'].includes(x.role)||!Number.isSafeInteger(x.page)||x.page<1||!Array.isArray(x.ordinals)||!x.ordinals.length||x.ordinals.some((i,k)=>!Number.isSafeInteger(i)||i<0||k&&i!==x.ordinals[k-1]+1)||(x.role==='body')!==(x.ordinals.length===1))return null;
 if(Object.keys(x).sort().join(',')!=='edition,ordinals,ownerSHA,page,profile,role,schema,sourceSHA,termsSHA')return null;
 return {schema:x.schema,edition:x.edition,page:x.page,profile:x.profile,role:x.role,ordinals:x.ordinals.slice(),sourceSHA:x.sourceSHA,ownerSHA:x.ownerSHA,termsSHA:x.termsSHA};
}
export const localNativeActionKey=x=>{const a=localNativeActionIdentity(x);return a?sha(JSON.stringify(a)):null;};
export function cleanLocalNativeActions(rows){
 if(!Array.isArray(rows)||!rows.length)return null;
 const out=[];for(const x of rows){const a=localNativeActionIdentity(x);if(!a||out.some(y=>localNativeActionKey(y)===localNativeActionKey(a)))return null;out.push(a);}return out;
}
export function mergeLocalNativeActions(a=[],b=[]){
 const map=new Map();for(const x of [...a,...b]){const clean=localNativeActionIdentity(x);if(clean)map.set(localNativeActionKey(clean),clean);}return [...map.values()];
}
// One active canonical source/action choice per exact current owner. An
// unresolved automatic conflict remains a tombstone until explicit approval.
export function createLocalNativeActionSnapshot(automatic=[],corrections=[]){
 const rows=new Map(),add=(r,priority)=>{
  if(!Array.isArray(r?.nativeActions))return;
  for(const x of r.nativeActions){const owner=localNativeActionIdentity(x),key=localNativeActionKey(owner);if(!key)continue;
   if(priority&&sha(r.source)!==owner.sourceSHA)continue;
   const value=r.blocked===true?{owner,blocked:true}:{owner,target:r.translation,targetSHA:sha(r.translation)};
   if(!value.blocked&&(!hex(value.targetSHA)||typeof value.target!=='string'||!/\p{Script=Han}/u.test(value.target)))continue;
   const prior=rows.get(key);if(!prior||priority>prior.priority)rows.set(key,{priority,value});
   else if(priority===prior.priority&&(prior.value.blocked||value.blocked||prior.value.targetSHA!==value.targetSHA))rows.set(key,{priority,value:{owner,blocked:true}});
  }
 };
 for(const r of automatic){if(r.pendingNativeActions)add({blocked:true,nativeActions:r.pendingNativeActions},-1);add(r,0);}
 for(const r of corrections){if(r.pendingNativeActions)add({...r,blocked:true,nativeActions:r.pendingNativeActions},1);add(r,2);}
 const values=[...rows].sort(([a],[b])=>a.localeCompare(b)).map(([,r])=>r.value);
 const revision=sha(JSON.stringify(values));return {schema:'local-native-approved-action-inventory-v1',revision,rows:values};
}
export function readLocalNativeActionSnapshot(value){
 if(value?.schema!=='local-native-approved-action-inventory-v1'||!hex(value.revision)||!Array.isArray(value.rows)||sha(JSON.stringify(value.rows))!==value.revision)return null;
 const map=new Map();for(const row of value.rows){const owner=localNativeActionIdentity(row?.owner),key=localNativeActionKey(owner);if(!key||map.has(key))return null;
  if(row.blocked===true){if(Object.keys(row).length!==2)return null;map.set(key,{owner,blocked:true});continue;}
  if(Object.keys(row).length!==3||typeof row.target!=='string'||!/\p{Script=Han}/u.test(row.target)||sha(row.target)!==row.targetSHA)return null;
  map.set(key,{owner,target:row.target,targetSHA:row.targetSHA});
 }return map;
}

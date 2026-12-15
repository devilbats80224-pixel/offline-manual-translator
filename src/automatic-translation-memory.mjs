// Only locally verified phrases may persist. This format never stores source
// sentences, paths, filenames or original PDF content, and has no network API.
import {isNamedCorrectionScope} from './translation-memory.mjs';
export const automaticMemoryKey='paperflow.verified-automatic-sentences.v1';
const limit=240, sha=/^[a-f0-9]{64}$/u;
const norm=s=>s.trim().replace(/\s+/gu,' ');
const acceptable=t=>typeof t==='string'&&t.length<=760&&/\p{Script=Han}/u.test(t);
const sensitive=/\b(?:password|passcode|api[- ]?key|secret token|private key|username|login credentials)\b|(?:https?:\/\/|www\.)/iu;
async function keyFor(scope,source){
 if(!isNamedCorrectionScope(scope)||typeof source!=='string'||source.length>420||sensitive.test(source)||
   (source.match(/[A-Za-z]+/gu)??[]).length<4||!globalThis.crypto?.subtle)return null;
 const bytes=new TextEncoder().encode(JSON.stringify(['verified-automatic-phrase-v1',scope,norm(source)]));
 const hash=new Uint8Array(await globalThis.crypto.subtle.digest('SHA-256',bytes));
 return Array.from(hash,x=>x.toString(16).padStart(2,'0')).join('');
}
export function readAutomaticMemory(json){
 try{
  if(typeof json!=='string'||json.length>280000)return [];
  const {version,rows}=JSON.parse(json);
  if(version!==1||!Array.isArray(rows)||rows.length>limit)return [];
  const entries=[];
  for(const row of rows){
   if(!sha.test(row?.key??'')||entries.some(x=>x.key===row.key))return [];
   if(row.blocked===true&&Object.keys(row).length===2){entries.push({key:row.key,blocked:true});continue;}
   if(Object.keys(row).length!==2||!acceptable(row.translation))return [];
   entries.push({key:row.key,translation:row.translation});
  }
  return entries;
 }catch{return [];}
}
export const serializeAutomaticMemory=rows=>JSON.stringify({version:1,rows});
export async function learnFinishedTranslations(base,proposals,{completed,verify}){
 if(!completed||typeof verify!=='function'||!proposals?.length)return base;
 let memory=base;
 for(const row of proposals.slice(0,80)){
  if(!acceptable(row.translation))continue;
  const key=await keyFor(row.scope,row.source);
  if(key===null)continue;
  const old=memory.find(x=>x.key===key);
  if(old?.blocked||old?.translation===row.translation)continue;
  let verified=false;try{verified=await verify(row.source,row.translation,row)===true;}catch{}
  if(!verified)continue;
  if(old){memory=memory.map(r=>r.key===key?{key,blocked:true}:r);continue;}
  if(memory.length>=limit)continue;
  memory=[...memory,{key,translation:row.translation}];
 }
 return memory;
}
export async function getAutomaticTranslation(memory,scope,source,verify){
 if(!memory.length||typeof verify!=='function')return null;
 const key=await keyFor(scope,source);
 if(key===null)return null;
 const translation=memory.find(x=>x.key===key&&!x.blocked)?.translation;
 if(!acceptable(translation))return null;
 try{return await verify(source,translation)===true?translation:null;}catch{return null;}
}

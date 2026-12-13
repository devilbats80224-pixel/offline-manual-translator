import {readReceipt} from './workspace.mjs';
import {repairNotes} from './region-repair.mjs';
export const repeatKey='paperflow.private-repeat.v1';
const auditedEndura='bff1e8332c9d8b8d0adb7d3edeb743a56c362498d70a094d9d7c8c846f9b6b67';
export const legacyRepeatRevisions=Object.freeze([
 '396ff389ac766d8cd5e512bfec642d76adf22c230fc33254ef8bba7104cc6ce8',
 '136fdee43fc6e5a8eb266ab027fd4d54a31d3cd3a7bba2eb7bf558a0f5fc501f'
]);
export async function repeatKeyCandidates({recipe,fileDigest,scope,glossary,catalog,corrections,reviewed,sourceLayout,liteAgent},{legacyRecipe=''}={}){
 const digest=async key=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(key)))),x=>x.toString(16).padStart(2,'0')).join('');
 const legacyValues=[fileDigest,scope,glossary,catalog,corrections,liteAgent];
 const keys=[[recipe,'semantic-v2',...legacyValues,reviewed,sourceLayout]];
 if(!liteAgent&&recipe===legacyRecipe&&fileDigest===auditedEndura)
  keys.push(...legacyRepeatRevisions.map(revision=>[revision,...legacyValues]));
 return Promise.all(keys.map(digest));
}

const maxRows=3,maxChars=1_500_000;
const schema='paperflow-repeat-v1';
const validKey=k=>typeof k==='string'&&/^[a-f0-9]{64}$/u.test(k);
function rows(raw){
 if(typeof raw!=='string'||raw.length>maxChars)return [];
 try{const e=JSON.parse(raw);return e?.schema===schema&&Array.isArray(e.rows)?e.rows.slice(0,maxRows).filter(x=>validKey(x?.key)):[];}
 catch{return [];}
}
export function packRepeat(body,images,repairs=[]){
 return {body:readReceipt(body).map(({lines,...result})=>result),images:readReceipt(images),...(repairs.length?{repairs:repairNotes(repairs,Math.max(body.length,images.length))}:{})};
}
export function inflateRepeat(entry,sections){
 try{
  if(!Array.isArray(entry?.body)||entry.body.length!==sections.length&&entry.body.length!==0)return null;
  const body=readReceipt(entry.body.map((x,i)=>{
    const current=sections[i];
    if(!current||current.label!==x.label)throw Error('Page changed');
    return {...x,lines:current.units.map(u=>u.text)};
  }));
  const images=readReceipt(entry.images);
  const repairs=repairNotes(entry.repairs??[],sections.length);
  return {body,images,...(repairs.length?{repairs}:{})};
 }catch{return null;}
}
export function readRepeatCache(raw,key){return rows(raw).find(x=>x.key===key)?.value??null;}
export function writeRepeatCache(raw,key,value){
 if(!validKey(key))throw Error('Invalid receipt key');
 const entries=[{key,value},...rows(raw).filter(x=>x.key!==key)].slice(0,maxRows);
 while(entries.length){
   const out=JSON.stringify({schema,rows:entries});
   if(out.length<=maxChars)return out;
   entries.pop();
 }
 return raw;
}

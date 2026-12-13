import {readReceipt} from './workspace.mjs';
import {repairNotes} from './region-repair.mjs';
export const repeatKey='paperflow.private-repeat.v1';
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

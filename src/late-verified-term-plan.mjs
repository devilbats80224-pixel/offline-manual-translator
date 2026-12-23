// Plans only dependent unresolved units after new corroborated local
// evidence; the caller supplies the catalog diff read for this exact file.
import {tokens} from './core.mjs';

export function lateVerifiedTermPlan(sections,before,after){
 const changed=new Map([...after].filter(([key,value])=>
   value!==before.get(key)&&!after.conflicts?.has(key)&&
   typeof value==='string'&&/\p{Script=Han}/u.test(value)));
 if(!changed.size)return [];
 const plan=[];
 for(const [section,entry] of sections.entries()){
  for(const [unit,unresolved] of (entry.unresolved??[]).entries()){
   const source=entry.lines?.[unit];
   if(unresolved!==true||typeof source!=='string'||!source.trim())continue;
   if(!tokens(source,changed,{validated:true}).some(x=>changed.has(x.old.toLowerCase())))continue;
   plan.push({section,unit,source});
  }
 }
 return plan;
}

// The client verifies coverage and the original page revision at commit
// time. Never repaint a stale page or a cautionary draft.
export async function retryLateVerifiedTerms(sections,before,after,{resolve,commit,shouldStop=()=>false}){
 let repaired=0;
 for(const item of lateVerifiedTermPlan(sections,before,after)){
  if(shouldStop())break;
  const page=sections[item.section];
  const result=await resolve(item);
  if(shouldStop())break;
  if(sections[item.section]!==page||page.lines?.[item.unit]!==item.source||page.unresolved?.[item.unit]!==true)continue;
  if(!result||result.untranslated||result.caution&&!result.verifiedProcedure||!/[\p{Script=Han}]/u.test(result.text??''))continue;
  if(await commit(item,result)===true)repaired++;
 }
 return repaired;
}

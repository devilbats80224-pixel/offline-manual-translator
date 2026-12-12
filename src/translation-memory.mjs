import {translationIssues} from './translation-quality.mjs';
const schema='paperflow-corrections-v1', limit=500;
const normalize=s=>s.trim().replace(/\s+/gu,' ');
export const memoryKey='paperflow.private-corrections.v1';
function check(item){
 const {scope,source,translation}=item??{};
 if(!['fab','litho'].includes(scope)||typeof source!=='string'||source.length>1400||typeof translation!=='string'||translation.length>2200)
   throw Error('修正檔的文句或適用情境不符。');
 const original=normalize(source),zh=normalize(translation);
 if((original.match(/[A-Za-z]+/gu)??[]).length<4)throw Error('短詞請存術語詞庫；確切句子才收入修正記憶。');
 if(!/[\p{Script=Han}]/u.test(zh)||translationIssues(original,zh).length)throw Error('修正未通過數字、條件或動作核對，請先對照原文。');
 return {scope,source:original,translation:zh};
}
export function rememberCorrection(items,entry){
 const next=check(entry),at=items.findIndex(x=>x.scope===next.scope&&x.source===next.source);
 if(at<0&&items.length>=limit)throw Error('修正已達 500 筆，請先管理或另存修正檔。');
 if(at<0)return [...items,next];
 return items.map((x,i)=>i===at?next:x);
}
export function findCorrection(items,scope,source){
 const original=normalize(source);
 return items.find(x=>x.scope===scope&&x.source===original)?.translation??null;
}
export function mergeCorrections(local,incoming){
 let list=[...local];
 for(const entry of incoming){
   const item=check(entry);
   if(findCorrection(list,item.scope,item.source)===null)list=rememberCorrection(list,item);
 }
 return list;
}
export const serializeCorrections=items=>JSON.stringify({schema,items:items.map(check)},null,2);
export function readCorrections(json){
 if(typeof json!=='string'||json.length>2_000_000)throw Error('修正檔太大。');
 const m=JSON.parse(json);
 if(m.schema!==schema||!Array.isArray(m.items)||m.items.length>limit)throw Error('無法讀取修正檔。');
 return mergeCorrections([],m.items);
}

export function correctionsMarkdown(items){
 const safe=t=>t.replace(/[&<>]/gu,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[ch]));
 return '# 私有修正清單\n\n已確認 '+items.length+' 筆。此檔供查看；要讓另一台電腦套用，請匯入 JSON 修正檔。\n\n'+items.map((entry,i)=>{
  const q=check(entry);
  return '## '+(i+1)+' · '+(q.scope==='litho'?'黃光／量測':'共用設備／薄膜')+'\n\n原文：'+safe(q.source)+'\n\n繁中：'+safe(q.translation);
 }).join('\n\n');
}

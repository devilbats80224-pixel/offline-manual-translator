// This queue is evidence for review, never an input to the translator.
export const learningKey='paperflow.private-learning.v1';
const schema='paperflow-learning-v1';
const kinds=new Set(['identifier','translation']);
const text=v=>typeof v==='string'?v.trim().replace(/\s+/gu,' '):'';
function normalized(h){
 if(!h||!kinds.has(h.kind)||typeof h.scope!=='string'||typeof h.reason!=='string')return null;
 const source=text(h.source), term=text(h.term).toUpperCase();
 if(!source||h.kind==='identifier'&&!term)return null;
 return {scope:h.scope,kind:h.kind,reason:h.reason,source,...(term?{term}:{})};
}
const unique=h=>JSON.stringify([h.scope,h.kind,h.reason,h.term??h.source]);
function location(h){
 const file=text(h?.file), page=h?.page;
 return file&&(Number.isSafeInteger(page)&&page>0)?{file,page}:null;
}
export function addLearningHints(items,hints,provenance){
 const rows=new Map(items.map(i=>[unique(i),i]));
 const example=location(provenance);
 for(const h of hints){
   const row=normalized(h);
   if(!row)continue;
   const id=unique(row),prev=rows.get(id);
   const examples=prev?.examples??[];
   if(example&&!examples.some(e=>e.file===example.file&&e.page===example.page))
     rows.set(id,{...(prev??row),examples:[...examples,example]});
   else if(!prev)rows.set(id,{...row,examples:[]});
 }
 return [...rows.values()];
}
export function pendingTermHints(scope,source,known){
 const plain=text(source).replace(/(?:https?:\/\/|www\.)\S+/giu,' ');
 const ids=[...new Set(plain.match(/\b[A-Z]{2,8}[-_]?\d{3,6}[A-Z0-9]{0,4}\b/gu)??[])];
 return ids.filter(term=>!(/^(?:ISO|IEC|ASTM|SEMI|SOP|REV|FIG|PAGE|CAD|ANSI)[-_]?\d/u.test(term))&&!known.has(term.toLowerCase()))
   .map(term=>({scope,kind:'identifier',reason:'unknown-identifier',term,source}));
}
export const serializeLearningQueue=items=>JSON.stringify({schema,items},null,2);
export function readLearningQueue(blob){
 if(typeof blob!=='string')throw Error('待確認清單格式不符。');
 const raw=JSON.parse(blob);
 if(raw.schema!==schema||!Array.isArray(raw.items))throw Error('待確認清單格式不符。');
 const safe=new Map();
 for(const row of raw.items){
   const value=normalized(row);
   if(!value||!Array.isArray(row.examples))throw Error('待確認記錄格式不符。');
   const id=unique(value),prev=safe.get(id),examples=new Map((prev?.examples??[]).map(e=>[JSON.stringify([e.file,e.page]),e]));
   for(const e of row.examples){
     const locationValue=location(e);if(!locationValue)throw Error('待確認記錄來源格式不符。');
     const key=JSON.stringify([locationValue.file,locationValue.page]);if(!examples.has(key))examples.set(key,locationValue);
   }
   safe.set(id,{...(prev??value),examples:[...examples.values()]});
 }
 return [...safe.values()];
}

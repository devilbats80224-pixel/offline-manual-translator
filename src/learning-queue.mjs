// This queue is evidence for review, never an input to the translator.
export const learningKey='paperflow.private-learning.v1';
const maxRecords=400, maxSources=5;
const schema='paperflow-learning-v1';
const kinds=new Set(['identifier','translation']);
const text=v=>typeof v==='string'?v.trim().replace(/\s+/gu,' '):'';
function normalized(h){
 if(!h||!kinds.has(h.kind)||typeof h.scope!=='string'||typeof h.reason!=='string')return null;
 const source=text(h.source).slice(0,480), term=text(h.term).toUpperCase().slice(0,50);
 if(!source||h.kind==='identifier'&&!term)return null;
 return {scope:h.scope.slice(0,80),kind:h.kind,reason:h.reason.slice(0,120),source,...(term?{term}:{})};
}
const unique=h=>JSON.stringify([h.scope,h.kind,h.reason,h.term??h.source]);
function location(h){
 const file=text(h?.file).slice(0,180), page=h?.page;
 return file&&(Number.isSafeInteger(page)&&page>0&&page<100_000)?{file,page}:null;
}
export function addLearningHints(items,hints,provenance){
 const rows=new Map(items.map(i=>[unique(i),i]));
 const example=location(provenance);
 for(const h of hints){
   const row=normalized(h);
   if(!row)continue;
   const id=unique(row),prev=rows.get(id);
   if(!prev&&rows.size>=maxRecords)continue;
   const examples=prev?.examples??[];
   if(example&&!examples.some(e=>e.file===example.file&&e.page===example.page)&&examples.length<maxSources)
     rows.set(id,{...(prev??row),examples:[...examples,example]});
   else if(!prev)rows.set(id,{...row,examples:[]});
 }
 return [...rows.values()];
}
export function pendingTermHints(scope,source,known){
 const plain=text(source).replace(/(?:https?:\/\/|www\.)\S+/giu,' ');
 const ids=[...new Set(plain.match(/\b[A-Z]{2,8}[-_]?\d{3,6}[A-Z0-9]{0,4}\b/gu)??[])];
 return ids.filter(term=>!(/^(?:ISO|IEC|ASTM|SEMI|SOP|REV|FIG|PAGE|CAD|ANSI)[-_]?\d/u.test(term))&&!known.has(term.toLowerCase()))
   .slice(0,8).map(term=>({scope,kind:'identifier',reason:'unknown-identifier',term,source}));
}
export const serializeLearningQueue=items=>JSON.stringify({schema,items},null,2);
export function readLearningQueue(blob){
 if(typeof blob!=='string'||blob.length>1_200_000)throw Error('待確認清單過大。');
 const raw=JSON.parse(blob);
 if(raw.schema!==schema||!Array.isArray(raw.items)||raw.items.length>maxRecords)throw Error('待確認清單格式不符。');
 let safe=[];
 for(const row of raw.items){
   if(!normalized(row)||!Array.isArray(row.examples)||row.examples.length>maxSources)throw Error('待確認記錄格式不符。');
   if(!row.examples.length)safe=addLearningHints(safe,[row]);
   for(const e of row.examples){
     if(!location(e))throw Error('待確認記錄來源格式不符。');
     safe=addLearningHints(safe,[row],e);
   }
 }
 return safe;
}

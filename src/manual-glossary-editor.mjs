// Display/edit only the explicit local delta in the existing glossary store.
// No change to matching, approved terms, document scope or storage schema.
export function customGlossaryRows(raw,baseline,parse){
 const base=parse(baseline);
 return [...parse(raw)].filter(([source,target])=>base.get(source)!==target)
  .map(([source,target])=>({source,target,kind:'custom',context:'自訂譯法',editable:true,deletable:true}));
}
export function updateGlossaryText({raw,baseline,parse,action,source,target,originalSource,originalTarget}){
 if(typeof raw!=='string'||typeof source!=='string'||typeof target!=='string'||
    !source.trim()||!target.trim()||/[=\r\n]/u.test(source)||/[\r\n]/u.test(target))throw Error('術語格式不符');
 const key=source.trim().toLowerCase(),value=target.trim(),base=parse(baseline),current=parse(raw);
 const lines=raw.split(/\r?\n/u),lineKey=line=>line.trim().startsWith('#')?null:line.match(/^([^=]+)=.+$/u)?.[1].trim().toLowerCase();
 function set(k,v){
  const at=lines.findIndex(l=>lineKey(l)===k);
  if(v===undefined){if(at!==-1)lines.splice(at,1);return;}
  const old=at!==-1?lines[at].match(/^([^=]+)=/u)?.[1].trim():null;
  const row=(old??k)+' = '+v;
  if(at===-1)lines.push(row);else lines[at]=row;
 }
 function exactLocal(k,v){if(current.get(k)!==v||base.get(k)===v)throw Error('不是目前的本機自訂譯法');}
 if(action==='delete'){exactLocal(key,value);set(key,base.get(key));}
 else if(action==='edit'){
  const previous=String(originalSource??'').trim().toLowerCase();
  exactLocal(previous,originalTarget);
  if(previous!==key){if(current.has(key))throw Error('術語已存在');set(previous,base.get(previous));}
  set(key,value);
 }else if(action==='add'){
  if(current.has(key)&&current.get(key)!==base.get(key)&&current.get(key)!==value)throw Error('已有自訂譯法，請編輯原詞條');
  set(key,value);
 }else throw Error('未支援的操作');
 const next=lines.join('\n');
 if(next.length>100_000||parse(next).size>2000)throw Error('術語容量已滿');
 return next;
}

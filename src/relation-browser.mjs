const kinds=new Set(['glossary','equipment','local','custom','draft']);
const fold=s=>String(s??'').normalize('NFKC').toLowerCase();
const validPair=q=>q&&kinds.has(q.kind)&&(q.kind!=='draft'||q.entry?.kind==='local-observed-v1'&&q.entry.status==='draft'&&q.entry.sourceOnly===true&&q.entry.source===q.source&&q.entry.target===q.target)&&typeof q.source==='string'&&q.source.trim()&&typeof q.target==='string'&&q.target.trim()&&(q.kind==='custom'||/\p{Script=Han}/u.test(q.target))&&typeof q.context==='string'&&q.context.trim();
const labels={glossary:'內建術語',equipment:'設備與語境',local:'本機核准',custom:'自訂術語',draft:'本機草稿（未核）'};
const processes=['通用','黃光','薄膜','蝕刻','清洗','CMP','量測','電鍍','未分類'];
// Exact pre-existing metadata labels, not a keyword guess about the term.
const profileProcesses={
 '薄膜／電鍍／PM':['薄膜','電鍍'],
 '黃光／量測／維修':['黃光','量測'],
 '廠商名稱':['通用'],
 '通用':['通用'],
};
// A pair shared by every supplied established glossary profile can be
// filtered as 通用; divergent target meanings never receive that tag.
export function profileGlossaryRelationRows(profiles){
 const all=profiles.map(([context,terms])=>[context,new Map(terms)]);
 return all.flatMap(([context,terms])=>[...terms].map(([source,target])=>({
  source,target,kind:'glossary',context,processes:[
   ...(all.length>1&&all.every(([,other])=>other.get(source)===target)?['通用']:[]),
   ...(profileProcesses[context]??['未分類'])
  ]
 })));
}
export function relationProcesses(row){
 const explicit=Array.isArray(row?.processes)?processes.filter(p=>row.processes.includes(p)):[];
 if(explicit.length)return explicit;
 return [...(profileProcesses[row?.context]??['未分類'])];
}
const matches=(q,words,kind,process)=>
 (kind==='all'||q.kind===kind)&&(process==='all'||relationProcesses(q).includes(process))&&
 words.every(w=>fold([q.source,q.target,q.context,q.url??'',...relationProcesses(q)].join(' ')).includes(w));
// Legacy context rows remain available to the caller; the rendered list groups
// the actual displayed source+target only. Neither path modifies the data.
export function filterRelationRows(rows,{query='',kind='all',process='all'}={}){
 const words=fold(query).trim().split(/\s+/u).filter(Boolean),seen=new Set(),out=[];
 for(const q of rows??[]){
  if(!validPair(q)||!matches(q,words,kind,process))continue;
  const key=JSON.stringify([q.kind,q.source,q.target,q.context]);if(seen.has(key))continue;seen.add(key);
  out.push(q);
 }
 return out.sort((a,b)=>a.source.localeCompare(b.source,'en')||a.context.localeCompare(b.context,'zh-Hant'));
}
// Exact paired rows only (not normalization, synonym matching or semantic
// merging). Each original record, including separate URLs and pages, remains
// individually inspectable even if a filter matches just one of its scopes.
export function groupRelationRows(rows,{query='',kind='all',process='all'}={}){
 const words=fold(query).trim().split(/\s+/u).filter(Boolean),groups=new Map();
 for(const q of rows??[]){
  if(!validPair(q))continue;
  const key=JSON.stringify([q.source,q.target]);if(!groups.has(key))groups.set(key,{source:q.source,target:q.target,rows:[]});
  groups.get(key).rows.push(q);
 }
 const whole=fold(query).trim(),rank=g=>!whole?0:fold(g.source)===whole||fold(g.target)===whole?0:fold(g.source).startsWith(whole)||fold(g.target).startsWith(whole)?1:2;
 return [...groups.values()].map(g=>{
  const matchedRows=g.rows.filter(q=>matches(q,words,kind,process));
  const scopes=processes.filter(p=>g.rows.some(q=>relationProcesses(q).includes(p)));
  const shared=g.rows.filter(q=>q.kind==='glossary'&&relationProcesses(q).includes('通用'));
  // The exact shared terms are summarized once. Expanded provenance still
  // shows each original profile and equipment/local scope separately.
  const summary=[...new Set([...(shared.length?['通用']:[]),...[...matchedRows,...g.rows].filter(q=>!shared.includes(q)).map(q=>q.context)])];
  return {...g,matchedRows,processes:scopes,summary};
 }).filter(g=>g.matchedRows.length).sort((a,b)=>rank(a)-rank(b)||a.source.localeCompare(b.source,'en')||a.target.localeCompare(b.target,'zh-Hant'));
}
export function mountUtilityPanel({lookup:$,onOpen=()=>{}}){
 const panel=$('utility-panel');if(!panel)return null;
 const buttons=Array.from(document.querySelectorAll('[data-open-utility]')),panes=Array.from(panel.querySelectorAll('[data-utility]')),close=$('utility-close');let active=null,returnY=0;
 function open(kind){
  const previous=active;if(!previous)returnY=globalThis.scrollY??0;active=active===kind?null:kind;
  panel.hidden=active===null;if(close){close.hidden=false;close.setAttribute('aria-pressed',String(active===null));}
  for(const p of panes)p.hidden=p.dataset.utility!==active;
  for(const b of buttons){const selected=String(b.dataset.openUtility===active);b.setAttribute('aria-expanded',selected);b.setAttribute('aria-pressed',selected);}
  if(active)onOpen(active);else if(previous)globalThis.scrollTo?.({top:returnY,behavior:'instant'});
 }
 for(const b of buttons)b.addEventListener('click',()=>open(b.dataset.openUtility));
 close?.addEventListener('click',()=>{if(active)open(active);});
 return Object.freeze({open,current:()=>active});
}
const node=(tag,text)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;return e;};
const action=(text,onclick)=>{const b=node('button',text);b.type='button';b.addEventListener('click',onclick);return b;};
const isLocal=row=>row.kind==='custom'||row.kind==='local'||row.kind==='draft';
const isEditable=row=>row.editable===true&&isLocal(row);
const isDeletable=row=>isLocal(row)&&(row.deletable===true||(row.deletable!==false&&isEditable(row)));
export function mountRelationBrowser({lookup:$,readRows,readDraftPage,hasIndexedDrafts=()=>true,readHeld=()=>0,pageSize=12,onAdd,onEdit,onDelete,onRetain}){
 const list=$('relation-list'),search=$('relation-search'),kind=$('relation-type'),process=$('relation-process'),detail=$('relation-detail'),add=$('relation-add');if(!list||!search||!detail)return null;
 let page=0,expanded=null,editorOpen=false,pending=false,activeMessage='',revision=0;
 const closeDetail=()=>{detail.hidden=true;detail.replaceChildren();expanded=null;editorOpen=false;};
 function showEditor(row=null,{override=false}={}){
  const callback=row&&!override?onEdit:onAdd;if(typeof callback!=='function'||pending)return;
  editorOpen=true;detail.hidden=false;detail.replaceChildren();
  const form=node('form'),en=node('input'),zh=node('input'),enLabel=node('label','英文'),zhLabel=node('label','譯法');
  en.type=zh.type='text';en.id='relation-edit-source';zh.id='relation-edit-target';enLabel.htmlFor=en.id;zhLabel.htmlFor=zh.id;
  en.required=zh.required=true;en.value=row?.source??'';zh.value=row?.target??'';if((row?.kind==='local'||row?.kind==='draft')&&!override)en.readOnly=true;
  enLabel.append(en);zhLabel.append(zh);form.append(enLabel,zhLabel);
  const controls=node('div');controls.className='controls';const save=node('button','儲存');save.type='submit';controls.append(save,action('取消',()=>{editorOpen=false;render();}));form.append(controls);
  const msg=node('p');msg.setAttribute('role','status');form.append(msg);detail.append(form);
  form.addEventListener('submit',async event=>{
   event.preventDefault();if(pending)return;
   const source=en.value.trim(),target=zh.value.trim();if(!source||!target||(row?.kind==='local'||row?.kind==='draft')&&!override&&!(/\p{Script=Han}/u.test(target))){msg.textContent='請填英文與譯法。';return;}
   pending=true;save.disabled=true;msg.textContent='';
   try{const ok=await (row&&!override?callback(row,{source,target}):callback({source,target}));if(!ok){msg.textContent='未儲存，請再確認。';return;}editorOpen=false;activeMessage='已儲存。';}
   catch{msg.textContent='未儲存，請再確認。';}
   finally{pending=false;save.disabled=false;if(!editorOpen)render();}
  });en.focus();
 }
 async function rowAction(row,callback,message){
  if(pending||typeof callback!=='function')return;
  pending=true;
  try{const ok=await callback(row);activeMessage=ok?message:'未變更。';}
  catch{activeMessage='未變更。';}finally{pending=false;}
  render();
 }
 function showGroup(group,container,button){
  if(expanded===group){closeDetail();button.setAttribute('aria-expanded','false');return;}
  closeDetail();expanded=group;detail.hidden=false;container.append(detail);button.setAttribute('aria-expanded','true');
  for(const b of list.querySelectorAll('.relation-row'))if(b!==button)b.setAttribute('aria-expanded','false');
  const title=node('strong',group.source+' · '+group.target);detail.append(title);
  const provenance=node('ul');provenance.className='relation-provenance';
  for(const row of group.rows){
   const li=node('li'),line=node('span',labels[row.kind]+' · '+row.context+(Array.isArray(row.pages)&&row.pages.length?' · 頁 '+row.pages.join('、'):''));li.append(line);
   if(typeof row.url==='string'&&/^https:\/\//u.test(row.url)){const a=node('a','來源');a.href=row.url;a.target='_blank';a.rel='noopener noreferrer';li.append(' · ',a);}
   if(isLocal(row)){
    const ops=node('div');ops.className='controls relation-row-actions';
    if(isEditable(row)&&typeof onEdit==='function')ops.append(action('編輯',()=>showEditor(row)));
    if(isEditable(row)&&typeof onRetain==='function')ops.append(action('保留',()=>void rowAction(row,onRetain,'已保留。')));
    if(isDeletable(row)&&typeof onDelete==='function')ops.append(action('刪除',()=>{if(globalThis.confirm('刪除此筆本機詞語？已儲存的詞句會移到回收區，內建詞庫不受影響。'))void rowAction(row,onDelete,'已刪除。');}));
    if(ops.childElementCount)li.append(ops);
   }
   provenance.append(li);
  }
  detail.append(provenance);
  if(typeof onAdd==='function'&&group.rows.some(row=>row.kind==='glossary'||row.kind==='equipment'))detail.append(action('自訂譯法',()=>showEditor(group,{override:true})));
 }
 async function render(){
  // Preserve unsaved inline edits if an unrelated application refresh occurs.
  if(editorOpen||pending)return;
  const request=++revision,all=readRows(),current=process?.value||'all';
  if(process){const available=readDraftPage?processes:processes.filter(p=>all.some(r=>validPair(r)&&relationProcesses(r).includes(p)));const wanted=['all',...available];
   if(Array.from(process.options,o=>o.value).join('|')!==wanted.join('|')){process.replaceChildren(...wanted.map(v=>{const o=node('option',v==='all'?'全部製程':v);o.value=v;return o;}));process.value=wanted.includes(current)?current:'all';}}
  const query={query:search.value,kind:kind?.value||'all',process:process?.value||'all'},rows=groupRelationRows(all,query);
  let pages=Math.max(1,Math.ceil(rows.length/pageSize)),shown=rows.slice(page*pageSize,(page+1)*pageSize),total=rows.length,more=false;
  if(readDraftPage&&hasIndexedDrafts()&&['all','draft'].includes(query.kind)){
   closeDetail();if(list.contains(detail))list.after(detail);list.replaceChildren();$('relation-count').textContent='正在查詢本機草稿…';$('relation-prev').disabled=$('relation-next').disabled=true;
   try{const draftStart=Math.max(0,page*pageSize-rows.length),limit=pageSize-shown.length,allowed=()=>request===revision&&!editorOpen&&!pending;
    const draft=await readDraftPage({...query,offset:draftStart,limit:Math.max(1,limit),allowed});if(!allowed())return;
    if(draft){if(limit>0)shown.push(...draft.rows.map(row=>({source:row.source,target:row.target,rows:[row],matchedRows:[row],summary:[row.context]})));more=draft.more||limit===0&&draft.rows.length>0;total=draft.total===null?null:rows.length+draft.total;pages=total===null?page+2:Math.max(1,Math.ceil(total/pageSize));}
   }catch{if(request!==revision)return;$('relation-count').textContent='尚未讀回本機草稿，請重新查詢。';return;}
  }
  if(page>=pages){page=pages-1;return render();}
  if(request!==revision||editorOpen||pending)return;
  closeDetail();if(detail.parentElement===list||list.contains(detail))list.after(detail);
  list.replaceChildren(...shown.map(group=>{
   const item=node('div');item.className='relation-item';const button=action('',()=>showGroup(group,item,button));button.className='relation-row';button.setAttribute('aria-expanded','false');
   const en=node('span',group.source),zh=node('span',group.target),scopes=group.summary,ctx=node('span',scopes.slice(0,2).join(' · ')+(scopes.length>2?' +'+(scopes.length-2):''));ctx.className='relation-context';button.append(en,zh,ctx);item.append(button);return item;
  }));
  const count=$('relation-count');count.textContent=(total===null?`第 ${page+1} 頁 · 還有更多`:total?`${total} 筆 · ${page+1} / ${pages} 頁`:'找不到符合的詞語。')+(activeMessage?' · '+activeMessage:'');activeMessage='';
  $('relation-prev').disabled=page===0;$('relation-next').disabled=!more&&page+1>=pages;
  const held=readHeld(),heldNode=$('relation-held');if(heldNode)heldNode.textContent=held?`${held} 筆未具可顯示詞對或適用情境，不列入。`:'';
 }
 const filterChanged=()=>{editorOpen=false;page=0;render();};
 search.addEventListener('input',filterChanged);kind?.addEventListener('change',filterChanged);process?.addEventListener('change',filterChanged);
 $('relation-prev').onclick=()=>{editorOpen=false;page--;render();};$('relation-next').onclick=()=>{editorOpen=false;page++;render();};
 if(add){add.hidden=typeof onAdd!=='function';add.onclick=()=>{closeDetail();list.before(detail);showEditor();};}
 return Object.freeze({render});
}

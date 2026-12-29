const kinds=new Set(['glossary','equipment','local']);
const fold=s=>String(s??'').normalize('NFKC').toLowerCase();
const validPair=q=>q&&kinds.has(q.kind)&&typeof q.source==='string'&&q.source.trim()&&typeof q.target==='string'&&/\p{Script=Han}/u.test(q.target)&&typeof q.context==='string'&&q.context.trim();
const labels={glossary:'內建術語',equipment:'設備與語境',local:'本機核准譯句'};
// Only paired source text and actual target may enter this browser. Hashed
// automatic rows and source-only records are counted separately by the caller.
export function filterRelationRows(rows,{query='',kind='all'}={}){
 const words=fold(query).trim().split(/\s+/u).filter(Boolean),seen=new Set(),out=[];
 for(const q of rows??[]){
  if(!validPair(q)||kind!=='all'&&q.kind!==kind)continue;
  if(!words.every(w=>fold([q.source,q.target,q.context].join(' ')).includes(w)))continue;
  const key=JSON.stringify([q.kind,q.source,q.target,q.context]);if(seen.has(key))continue;seen.add(key);
  out.push(q);
 }
 return out.sort((a,b)=>a.source.localeCompare(b.source,'en')||a.context.localeCompare(b.context,'zh-Hant'));
}
export function mountUtilityPanel({lookup:$,onOpen=()=>{}}){
 const panel=$('utility-panel');if(!panel)return null;
 const buttons=Array.from(document.querySelectorAll('[data-open-utility]')),panes=Array.from(panel.querySelectorAll('[data-utility]'));let active=null;
 function open(kind){
  active=active===kind?null:kind;
  panel.hidden=active===null;
  for(const p of panes)p.hidden=p.dataset.utility!==active;
  for(const b of buttons)b.setAttribute('aria-expanded',String(b.dataset.openUtility===active));
  if(active)onOpen(active);
 }
 for(const b of buttons)b.addEventListener('click',()=>open(b.dataset.openUtility));
 return Object.freeze({open,current:()=>active});
}
export function mountRelationBrowser({lookup:$,readRows,readHeld=()=>0,pageSize=40}){
 const list=$('relation-list'),search=$('relation-search'),kind=$('relation-type'),detail=$('relation-detail');if(!list||!search||!kind||!detail)return null;
 let page=0;
 const render=()=>{
  const rows=filterRelationRows(readRows(),{query:search.value,kind:kind.value}),pages=Math.max(1,Math.ceil(rows.length/pageSize));page=Math.min(page,pages-1);
  detail.hidden=true;detail.replaceChildren();list.replaceChildren(...rows.slice(page*pageSize,(page+1)*pageSize).map(row=>{
   const button=document.createElement('button');button.className='relation-row';button.type='button';
   const en=document.createElement('span'),zh=document.createElement('span'),ctx=document.createElement('span');en.textContent=row.source;zh.textContent=row.target;ctx.className='relation-context';ctx.textContent=labels[row.kind]+' · '+row.context;button.append(en,zh,ctx);
   button.addEventListener('click',()=>{
    detail.hidden=false;detail.replaceChildren();for(const [label,value] of [['英文',row.source],['繁中',row.target],['適用情境',row.context],['類型',labels[row.kind]],['頁碼',Array.isArray(row.pages)&&row.pages.length?row.pages.join('、'):null]]){
     if(!value)continue;const p=document.createElement('p');p.textContent=label+'：'+value;detail.append(p);
    }
    if(typeof row.url==='string'&&/^https:\/\//u.test(row.url)){const a=document.createElement('a');a.href=row.url;a.target='_blank';a.rel='noopener noreferrer';a.textContent='查看已登錄的公開來源';detail.append(a);}
   });return button;
  }));
  $('relation-count').textContent=rows.length?'找到 '+rows.length+' 筆 · 第 '+(page+1)+' / '+pages+' 頁':'沒有符合的已配對資料。';
  $('relation-prev').disabled=page===0;$('relation-next').disabled=page+1>=pages;
  const held=readHeld();$('relation-held').textContent=held?'另有 '+held+' 筆舊版只保存校對指紋或未具完整適用情境的記憶，無法在這裡列出英文與中文配對。':'';
 };
 search.addEventListener('input',()=>{page=0;render();});kind.addEventListener('change',()=>{page=0;render();});$('relation-prev').onclick=()=>{page--;render();};$('relation-next').onclick=()=>{page++;render();};
 return Object.freeze({render});
}

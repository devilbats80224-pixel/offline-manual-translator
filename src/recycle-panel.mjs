// A single list in the existing data-management page. No settings tab,
// arbitrary storage access, or automatic purge.
const unavailableNotice='部分本機紀錄尚未讀取，未當成空白資料。',failureNotice='無法讀取本機回收區。';
export function refreshRecycleNotice(previous,unavailable){return unavailable?unavailableNotice:[unavailableNotice,failureNotice].includes(previous)?'':previous;}
export function mountRecyclePanel({lookup:$,list,listPage,restore,purge,busy=()=>false,confirmAction=message=>globalThis.confirm(message)}){
 const panel=$('recycle-panel'),items=$('recycle-list'),count=$('recycle-count'),message=$('recycle-status'),prev=$('recycle-prev'),next=$('recycle-next'),pageInfo=$('recycle-page');
 if(!panel||!items)return null;
 const limit=12;let rows=[],page=0,request=0,acting=false,shown=[],more=false,total=0;
 function draw(){
  if(!listPage)page=Math.max(0,Math.min(page,Math.ceil(rows.length/limit)-1));items.replaceChildren();
  for(const row of listPage?shown:rows.slice(page*limit,(page+1)*limit)){
   const li=document.createElement('li'),main=document.createElement('div'),title=document.createElement('strong'),meta=document.createElement('small'),actions=document.createElement('div');
   li.className='recycle-row';title.textContent=row.title;meta.textContent=row.subtitle;main.append(title,meta);actions.className='compact-actions';
   for(const [label,operation] of [['還原',restore],['永久刪除',purge]]){
    const button=document.createElement('button');button.type='button';button.textContent=label;button.disabled=acting||busy();
    button.onclick=async()=>{
     if(acting||busy())return;
     if(operation===purge&&!confirmAction('永久刪除此筆回收紀錄？此工具將無法再還原，不會刪除原始文件或你另外儲存的備份。'))return;
     acting=true;draw();try{message.textContent=(await operation(row))||(operation===purge?'已永久刪除。':'已還原。');}catch(e){message.textContent=/^[\p{Script=Han}]/u.test(String(e?.message??''))?e.message:'未能確認操作，請重新查看回收區。';}
     finally{acting=false;await refresh();}
    };actions.append(button);
   }
   li.append(main,actions);items.append(li);
  }
  const n=listPage?total:rows.length;count.textContent=n===null?'更多紀錄':n+' 筆';prev.hidden=next.hidden=pageInfo.hidden=!more&&n!==null&&n<=limit;
  prev.disabled=acting||page===0;next.disabled=acting||(!more&&n!==null&&(page+1)*limit>=n);pageInfo.textContent=n===null?'第 '+(page+1)+' 頁':(page+1)+' / '+Math.max(1,Math.ceil(n/limit));
 }
 async function refresh(){const id=++request;try{const result=await list();if(id!==request)return;rows=result.rows.sort((a,b)=>b.deletedAt-a.deletedAt);if(listPage){shown=rows.slice(page*limit,(page+1)*limit);const needed=limit-shown.length,draft=await listPage({offset:Math.max(0,page*limit-rows.length),limit:Math.max(1,needed),allowed:()=>id===request});if(id!==request)return;if(needed)shown.push(...draft.rows);more=draft.more||!needed&&draft.rows.length>0;total=draft.total===null?null:rows.length+draft.total;if(!shown.length&&page>0){page--;return refresh();}}draw();message.textContent=refreshRecycleNotice(message.textContent,result.unavailable);}catch{if(id===request)message.textContent=failureNotice;}}
 prev.onclick=()=>{page--;if(listPage)void refresh();else draw();};next.onclick=()=>{page++;if(listPage)void refresh();else draw();};
 return Object.freeze({refresh,draw});
}

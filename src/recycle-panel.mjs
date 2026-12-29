// A single list in the existing data-management page. No settings tab,
// arbitrary storage access, or automatic purge.
const unavailableNotice='部分本機紀錄尚未讀取，未當成空白資料。',failureNotice='無法讀取本機回收區。';
export function refreshRecycleNotice(previous,unavailable){return unavailable?unavailableNotice:[unavailableNotice,failureNotice].includes(previous)?'':previous;}
export function mountRecyclePanel({lookup:$,list,restore,purge,busy=()=>false,confirmAction=message=>globalThis.confirm(message)}){
 const panel=$('recycle-panel'),items=$('recycle-list'),count=$('recycle-count'),message=$('recycle-status'),prev=$('recycle-prev'),next=$('recycle-next'),pageInfo=$('recycle-page');
 if(!panel||!items)return null;
 const limit=12;let rows=[],page=0,request=0,acting=false;
 function draw(){
  page=Math.max(0,Math.min(page,Math.ceil(rows.length/limit)-1));items.replaceChildren();
  for(const row of rows.slice(page*limit,(page+1)*limit)){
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
  count.textContent=rows.length+' 筆';prev.hidden=next.hidden=pageInfo.hidden=rows.length<=limit;
  prev.disabled=acting||page===0;next.disabled=acting||((page+1)*limit>=rows.length);pageInfo.textContent=(page+1)+' / '+Math.max(1,Math.ceil(rows.length/limit));
 }
 async function refresh(){const id=++request;try{const result=await list();if(id!==request)return;rows=result.rows.sort((a,b)=>b.deletedAt-a.deletedAt);draw();message.textContent=refreshRecycleNotice(message.textContent,result.unavailable);}catch{if(id===request)message.textContent=failureNotice;}}
 prev.onclick=()=>{page--;draw();};next.onclick=()=>{page++;draw();};
 return Object.freeze({refresh,draw});
}

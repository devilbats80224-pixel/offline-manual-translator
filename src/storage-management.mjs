const bytesOf=value=>new TextEncoder().encode(value).byteLength;

// Do not enumerate or estimate other applications sharing this origin.
export function describeLocalStorage(getStorage,keys){
 try{
  const storage=getStorage();
  let bytes=0,items=0;const seen=new Set();
  for(const key of typeof keys==='function'?keys():keys){
   if(typeof key!=='string')return null;
   if(seen.has(key))continue;seen.add(key);
   const value=storage.getItem(key);
   if(value===null)continue;
   items++;bytes+=bytesOf(value);
  }
  return {bytes,items};
 }catch{return null;}
}

export function formatStorageSize(bytes){
 if(!Number.isFinite(bytes)||bytes<0)return '無法讀取';
 if(bytes<1024)return bytes+' B';
 for(const [scale,unit] of [[2**30,'GiB'],[2**20,'MiB'],[1024,'KiB']]){
  if(bytes>=scale)return new Intl.NumberFormat('zh-TW',{maximumFractionDigits:1}).format(bytes/scale)+' '+unit;
 }
}


// Only explicitly registered translator keys are measured. No origin-wide
// enumeration or deletion; values are UTF-8 serialized-content estimates.
export function selectStorageCategory(buttons){
 return Array.from(buttons??[]).find(x=>x.checked===true&&['cache','history','memory'].includes(x.value))?.value??null;
}
export async function clearStorageCategory(category,{actions,busy=()=>false,confirmAction}){
 if(!['cache','history','memory'].includes(category)||busy(category)||typeof actions?.[category]?.run!=='function')return '作業進行中或儲存尚未就緒，請稍後再試。';
 if(!confirmAction(actions[category].warning))return '已取消，未清除任何資料。';
 try{return await actions[category].run()||'未能確認清理結果。';}catch{return '未能確認清理結果；請重新讀取資料容量。';}
}
export function mountStorageManagement({lookup:$,getStorage,origin,groups,actions,busy=()=>false,estimate=async()=>null,usage=()=>({}),workingBytes=()=>null,confirmAction}){
 const panel=$('storage-management'),button=$('storage-clear-selected');
 if(!panel||!button)return null;
 let refreshing=0,acting=false,timer=null;
 const set=(id,value)=>{const el=$(id);if(el&&el.textContent!==value)el.textContent=value;};
 const add=(a,b)=>Number.isFinite(a)&&Number.isFinite(b)?a+b:null;
 const local=kind=>describeLocalStorage(getStorage,groups[kind]??[]);
 const text=(bytes)=>Number.isFinite(bytes)?formatStorageSize(bytes):'尚未取得';
 async function refresh({shared=false}={}){
  const request=++refreshing,cache=local('cache'),memory=local('memory'),prefs=local('settings'),db=usage()??{};
  const localBytes=add(add(cache?.bytes,memory?.bytes),prefs?.bytes);
  const publicBytes=Object.hasOwn(db,'appCacheBytes')?db.appCacheBytes:0,total=add(add(add(localBytes,db.historyBytes),db.memoryBytes),publicBytes);
  set('storage-compact','本機資料：'+(Number.isFinite(total)?formatStorageSize(total)+'（估算）':Number.isFinite(localBytes)?formatStorageSize(localBytes)+'＋紀錄／詞庫待讀':'尚未取得'));
  set('storage-cache-size',text(add(cache?.bytes,publicBytes)));
  set('storage-history-state',text(db.historyBytes));
  set('storage-memory-state',text(add(memory?.bytes,db.memoryBytes)));
  set('storage-summary','本翻譯工具：LocalStorage '+text(localBytes)+'；IndexedDB 譯文 '+text(db.historyBytes)+'、詞句 '+text(db.memoryBytes)+'；公共程式快取 '+text(publicBytes)+'（序列化／內容大小估算，不含瀏覽器索引開銷）。');
  const working=workingBytes();
  set('storage-working',Number.isFinite(working)?'目前選入檔案 '+formatStorageSize(working)+'（原檔大小，不是記憶體用量）。':'目前沒有選入檔案；瀏覽器不提供本工具實際記憶體用量。');
  set('storage-origin',origin==='null'?'本機檔案（由瀏覽器管理）':origin);
  if(!shared)return;
  let e=null;try{e=await estimate();}catch{}
  if(refreshing!==request)return;
  const sharedNode=$('storage-shared-estimate');sharedNode.hidden=!Number.isFinite(e?.usage);set('storage-shared-estimate',Number.isFinite(e?.usage)?'同網站總量 '+formatStorageSize(e.usage)+'（含其他工具）':'');
 }
 const schedule=()=>{if(timer!==null)return;timer=setTimeout(()=>{timer=null;void refresh({shared:!panel.hidden&&panel.closest('#utility-panel')?.hidden===false});},200);};
 button.addEventListener('click',async()=>{
  if(acting)return;acting=true;button.disabled=true;
  try{const selected=selectStorageCategory(panel.querySelectorAll('input[name="storage-category"]'));set('storage-result',await clearStorageCategory(selected,{actions,busy,confirmAction}));await refresh({shared:true});}
  finally{acting=false;button.disabled=false;}
 });
 const counters=['history-count','memory-count','repeat-note','learning-storage','learning-count','public-lookup-status','filename','history-status','memory-status','saved-results-note','engine-error-detail'].map($).filter(Boolean);
 if(globalThis.MutationObserver){const observe=new MutationObserver(schedule);for(const el of counters)observe.observe(el,{childList:true,characterData:true,subtree:true});}
 globalThis.addEventListener?.('storage',schedule);
 for(const id of ['folder-backup-drafts'])$(id)?.addEventListener('change',schedule);
 $('storage-open')?.addEventListener('click',()=>void refresh({shared:true}));
 $('storage-refresh')?.addEventListener('click',()=>void refresh({shared:true}));
 void refresh();
 return Object.freeze({refresh,schedule});
}


// Select individual user-created records without enumerating shared builtins.
// Rendering is paginated for UI responsiveness, not a storage or deletion cap.
export function mountLocalMemoryInventory({lookup:$,readRows,remove,confirmAction=()=>true,pageSize=20}){
 const list=$('local-memory-list'),search=$('local-memory-search'),count=$('local-memory-count'),previous=$('local-memory-prev'),next=$('local-memory-next'),status=$('local-memory-status');
 if(!list||!search||!count||!previous||!next||!status)return null;
 let page=0,busy=false;
 const render=()=>{
  const q=search.value.trim().toLocaleLowerCase(),all=readRows(),rows=all.filter(r=>[r.source,r.target,r.label].some(v=>String(v??'').toLocaleLowerCase().includes(q)));
  page=Math.max(0,Math.min(page,Math.ceil(rows.length/pageSize)-1));
  count.textContent='本機可清理 '+all.length+' 筆；目前搜尋 '+rows.length+' 筆。';
  previous.disabled=busy||page===0;next.disabled=busy||(page+1)*pageSize>=rows.length;
  list.replaceChildren(...rows.slice(page*pageSize,(page+1)*pageSize).map(row=>{
   const li=document.createElement('li'),text=document.createElement('div'),button=document.createElement('button');
   text.textContent=[row.label,row.source,row.target].filter(Boolean).join(' · ');button.type='button';button.textContent=row.disposable?'清除暫存':'移至回收區';button.disabled=busy;
   button.onclick=async()=>{
    if(busy||!confirmAction(row.disposable?'清除這筆未核補譯暫存？':'將這筆本機紀錄移至回收區？其他本機資料及內建共用詞庫不變。'))return;
    busy=true;render();try{await remove(row);status.textContent=row.disposable?'已清除這筆暫存。':'已移至回收區。';}
    catch{status.textContent='未確認變更，請重新讀取資料。';}finally{busy=false;render();}
   };
   li.append(text,button);return li;
  }));
 };
 search.addEventListener('input',()=>{page=0;render();});previous.onclick=()=>{page--;render();};next.onclick=()=>{page++;render();};
 return Object.freeze({render});
}

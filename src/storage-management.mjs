const bytesOf=value=>new TextEncoder().encode(value).byteLength;

// Do not enumerate or estimate other applications sharing this origin.
export function describeLocalStorage(getStorage,keys){
 try{
  const storage=getStorage();
  let bytes=0,items=0;
  for(const key of typeof keys==='function'?keys():keys){
   if(typeof key!=='string')return null;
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

export function mountStorageManagement({lookup:$,getStorage,origin,groups,actions,busy=()=>false,folderName=async()=>'',estimate=async()=>null,confirmAction}){
 const panel=$('storage-management');
 if(!panel)return;
 let refreshing=0,acting=false;
 const set=(id,value)=>{$(id).textContent=value;};
 const localText=keys=>{
  const result=describeLocalStorage(getStorage,keys);
  return result?(result.items?formatStorageSize(result.bytes)+'（內容估算）':'沒有已存項目'):'瀏覽器未提供此項儲存';
 };
 function openDetails(target){
  for(let el=target;el;el=el.parentElement)if(el.tagName==='DETAILS')el.open=true;
 }
 async function refresh(){
  const request=++refreshing;
  set('storage-origin',origin==='null'?'本機檔案（由瀏覽器管理）':origin);
  for(const [id,keys] of Object.entries(groups))set(id,localText(keys));
  for(const [id,source] of [['storage-history-state','history-count'],['storage-memory-state','memory-count']]){
   set(id,$(source)?.textContent?.trim()||'尚未取得紀錄數');
  }
  let estimateResult=null,name='';
  try{estimateResult=await estimate();}catch{}
  try{name=await folderName();}catch{}
  if(request!==refreshing)return;
  set('storage-folder-state',name?'資料夾名稱：'+name:'未選擇，或此瀏覽器未提供資料夾備份');
  set('storage-shared-estimate',Number.isFinite(estimateResult?.usage)?'同網域瀏覽器資料估算：'+formatStorageSize(estimateResult.usage)+'（包含其他同網域頁面）':'此瀏覽器未提供同網域容量估算');
 }
 panel.addEventListener('toggle',()=>{if(panel.open)void refresh();});
 $('storage-refresh').addEventListener('click',()=>void refresh());
 for(const button of panel.querySelectorAll('[data-storage-action]')){
  button.addEventListener('click',async()=>{
   const action=actions[button.dataset.storageAction];
   if(!action||acting)return;
   const target=$(action.target);
   if(action.navigate){
    if(!target||target.hidden||target.closest('[hidden]')){set('storage-result','此瀏覽器目前不支援這項設定。');return;}
    openDetails(target);target.scrollIntoView({block:'nearest'});target.focus();return;
   }
   if(busy()||!target||target.disabled||typeof target.onclick!=='function'){
    set('storage-result','作業進行中或儲存尚未就緒，請稍後再試。');return;
   }
   if(action.warning&&!confirmAction(action.warning))return;
   acting=true;button.disabled=true;
   const status=$(action.status);
   if(status)status.textContent='';
   try{
    await target.onclick();
    set('storage-result',status?.textContent?.trim()||'未執行清理。');
    await refresh();
   }catch{set('storage-result','未能確認清理結果。請重新整理儲存資訊再試。');}
   finally{acting=false;button.disabled=false;}
  });
 }
 const counters=['history-count','memory-count'].map($).filter(Boolean);
 if(globalThis.MutationObserver){
  const observe=new MutationObserver(()=>{
   if(!panel.open)return;
   for(const [id,source] of [['storage-history-state','history-count'],['storage-memory-state','memory-count']]){
    set(id,$(source)?.textContent?.trim()||'尚未取得紀錄數');
   }
  });
  for(const counter of counters)observe.observe(counter,{childList:true,characterData:true,subtree:true});
 }
}

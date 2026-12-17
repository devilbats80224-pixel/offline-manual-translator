// Synthetic-only accepted-memory assertions, separate from localStorage.
export async function readVetted(field){
 return await new Promise((ok,no)=>{
  const pending=indexedDB.open('paperflow-vetted-memory-v1',1);
  pending.onerror=()=>no(pending.error);pending.onsuccess=()=>{
   const db=pending.result;
   if(!db.objectStoreNames.contains('memory')){db.close();ok(null);return;}
   const tx=db.transaction('memory','readonly'),q=tx.objectStore('memory').get('vetted');
   tx.oncomplete=()=>{db.close();ok(field?q.result?.data?.[field]??null:q.result??null);};
   tx.onerror=()=>{db.close();no(tx.error);};
  };
 });
}
export async function replaceVettedAutomaticForCapacityTest(automatic){
 await new Promise((ok,no)=>{
  const pending=indexedDB.open('paperflow-vetted-memory-v1',1);
  pending.onerror=()=>no(pending.error);pending.onsuccess=()=>{
   const db=pending.result,tx=db.transaction('memory','readwrite'),store=tx.objectStore('memory'),q=store.get('vetted');
   q.onsuccess=()=>{const r=q.result;store.put({...r,revision:r.revision+1,data:{...r.data,automatic}},'vetted');};
   tx.oncomplete=()=>{db.close();ok();};
   tx.onerror=()=>{db.close();no(tx.error);};
  };
 });
}

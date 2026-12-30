// Application-facing adapter, selected only in full standalone mode. All
// ordinary draft reads remain source-only; approved memory continues using
// its original CAS, validation, contextual approvals and deletion fences.
import {openIndexedDraftStore,indexedDraftBatch} from './indexed-draft-store.mjs';
import {indexedMemoryIO} from './local-durable-memory.mjs';
import {approvedPortableMemoryOnly} from './local-portable-backup-v2.mjs';
import {reusableOnlineDraft,localObservedDraftProposalCurrent} from './online-draft-memory.mjs';
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),scopeOf=r=>({scope:r.scope,profile:r.profile,area:r.kind==='local-observed-v1'?r.area:'online'}),scopeId=s=>JSON.stringify([s.scope,s.profile,s.area]);
const stale=()=>new DOMException('本機草稿已變更，請重新讀取。','InvalidStateError');
const allowedNow=f=>{if(f()!==true)throw new DOMException('已取消。','AbortError');};
// Until explicit verified backup readback retires the migration text, the
// approved adapter MUST retain the untouched original legacy fields on each
// approved write. They are never visible as active draft or approved rows.
function preserveLegacyFields(old,next){
 const approved=approvedPortableMemoryOnly(next);if(!approved)return next;
 const local=(old?.recycle??[]).filter(r=>r.kind==='local-draft');
 return {...approved,data:{...approved.data,...(Object.hasOwn(old?.data??{},'drafts')?{drafts:old.data.drafts}:{})},...((approved.recycle?.length||local.length)?{recycle:[...(approved.recycle??[]),...local]}:{}),...(old?.draftsCleared===true?{draftsCleared:true}:{})};
}
export function createIndexedDraftApplication({factory=globalThis.indexedDB,keyRange=globalThis.IDBKeyRange,onChanged=()=>{}}={}){
 let store=null,opening=null,revision=0,localCount=0,onlineCount=0,usage=null,closed=false;const channel=typeof BroadcastChannel==='function'?new BroadcastChannel('paperflow-draft-index-v2'):null;
 const notify=()=>{revision++;usage=null;try{onChanged();}catch{}};
 channel?.addEventListener('message',e=>{if(e.data?.schema==='paperflow-draft-change-v2'){notify();void status().catch(()=>{});}});
 const changed=()=>{notify();try{channel?.postMessage({schema:'paperflow-draft-change-v2'});}catch{}};
 const start=async()=>{if(closed)throw stale();if(store)return store;if(!opening)opening=openIndexedDraftStore({factory,keyRange}).then(x=>store=x).finally(()=>opening=null);return await opening;};
 const approvedView=raw=>raw===undefined?undefined:approvedPortableMemoryOnly(raw);
 const approvedMoveBase=indexedMemoryIO(factory,{databaseVersion:2});
 async function approvedMove(update){await start();const raw=await approvedMoveBase(update?old=>{const next=update(approvedView(old));return next===undefined?undefined:preserveLegacyFields(old,next);}:undefined);return approvedView(raw);}
 async function status(){const db=await start(),s=await db.readStatus();let after=null,count=0;do{const list=await db.listScopes({after,token:s.token});for(const q of list.scopes){const [scope,profile,area]=JSON.parse(q.scopeKey);if(area!=='online')count+=await db.countScope({scope,profile,area},'active');}after=list.next;}while(after!==null);const final=await db.readStatus();if(final.token.revision!==s.token.revision||final.token.epoch!==s.token.epoch)throw stale();localCount=count;onlineCount=final.counts.active-count;return {...final,localCount,onlineCount};}
 async function exactRecord(scope,key){const db=await start(),at=revision,result=await db.get(scope,key);if(at!==revision)throw stale();return {...result,current:()=>revision===at};}
 async function online(context,terms){try{if(!context?.current())return null;const selection=await exactRecord({...context,area:'online'},context.key);const row=selection.row,live=()=>selection.current()&&context.current();const target=row?.state==='active'&&live()?reusableOnlineDraft([row.value],context,terms):null;return target&&live()?{target,current:live}:null;}catch{return null;}}
 async function observe(proposals,{allowed=()=>true}={}){
  allowedNow(allowed);const db=await start(),groups=new Map();for(const r of proposals){const scope=scopeOf(r),key=scopeId(scope),group=groups.get(key)??{scope,rows:new Map()};if(!group.rows.has(r.key))group.rows.set(r.key,r);groups.set(key,group);}
  let total=0,held=0;for(const {scope,rows} of groups.values()){
   const list=[...rows.values()];let token=(await db.readScope(scope,{limit:1})).token;
   for(let i=0;i<list.length;i+=indexedDraftBatch){allowedNow(allowed);const batch=list.slice(i,i+indexedDraftBatch).filter(r=>r.kind!=='local-observed-v1'||localObservedDraftProposalCurrent(r));if(!batch.length)continue;const out=await db.append(scope,batch,token,{allowed,retainExisting:true});token=out.token;total+=out.changed;held+=out.held;if(out.changed)changed();}
  }return {changed:total,held};
 }
 // Query a specific document's native rows, not the whole learned corpus.
 async function editionRows(scope,edition,{allowed=()=>true,filter=()=>true}={}){const db=await start(),out=[];let after=null,token=null;do{allowedNow(allowed);const p=await db.readScope(scope,{state:'active',edition,after,token});out.push(...p.rows.filter(r=>filter(r.value)));after=p.next;token=p.token;}while(after!==null);return {rows:out,token};}
 async function editBatch(scope,token,edits,{allowed=()=>true,terms,maintenance=false}={}){const db=await start(),result=await db.editBatch(scope,token,edits,{allowed,terms,maintenance});if(result.changed)changed();return result;}
 async function change(action,expected,{target,terms,maintenance=false,confirmed=false,allowed=()=>true}={}){
  const db=await start(),scope=scopeOf(expected.value),selection=await db.get(scope,expected.key);if(!same(selection.row,expected))throw stale();
  if(action==='purge'){const b=await db.migrationBackup();if(b.present&&!b.retired){const old=b.record,legacy=old?.data?.drafts?JSON.parse(old.data.drafts).rows:[];if(legacy.some(r=>r.key===expected.key&&r.status==='draft')||(old?.recycle??[]).some(r=>r.kind==='local-draft'&&r.value.key===expected.key))throw Error('舊版草稿仍有移轉備份。先匯出完整備份，再匯入該檔確認一次，即可永久刪除。');}}
  const result=await db.change(scope,selection.token,{action,key:expected.key,expected,target,terms,maintenance,confirmed},{allowed});if(result.changed)changed();return result;
 }
 // Return only a bounded requested page of actual draft records. Scope and
 // query filters remain live; no whole-corpus array or silent truncation.
 async function search({offset=0,limit=12,state='active',localOnly=true,scopeFilter=()=>true,filter=()=>true,allowed=()=>true}={}){
  if(!Number.isSafeInteger(offset)||offset<0||!Number.isSafeInteger(limit)||limit<1||limit>indexedDraftBatch)throw stale();const db=await start(),global=(await db.readStatus()).token,found=[];let seen=0,scopeAfter=null,more=false;
  outer:do{allowedNow(allowed);const list=await db.listScopes({after:scopeAfter,token:global});for(const item of list.scopes){const [scope,profile,area]=JSON.parse(item.scopeKey),identity={scope,profile,area};if(localOnly&&area==='online'||!scopeFilter(identity))continue;let after=null,token=null;do{allowedNow(allowed);const p=await db.readScope(identity,{after,token,state});if(p.token.revision!==item.revision||p.token.epoch!==global.epoch)throw stale();for(const r of p.rows){if(!filter(r))continue;if(seen++<offset)continue;if(found.length===limit){more=true;break outer;}found.push(r);}after=p.next;token=p.token;}while(after!==null);}
   scopeAfter=list.next;
  }while(scopeAfter!==null);const final=await db.readStatus();if(final.token.revision!==global.revision||final.token.epoch!==global.epoch)throw stale();allowedNow(allowed);return {rows:found,more,total:more?null:seen};
 }
 async function recycleAll({allowed=()=>true}={}){const db=await start(),status=await db.readStatus(),result=await db.recycleAll(status.token,{confirmed:true,allowed});if(result.changed)changed();return result;}
 async function importDrafts(decoded,{allowed=()=>true}={}){const db=await start(),before=await db.readStatus(),result=await db.importDrafts(decoded.drafts,before.token,{allowed});if(result.token.revision!==before.token.revision)changed();return result;}
 return Object.freeze({start,approvedMove,online,exactRecord,status,measureUsage:async()=>{const at=revision,n=await (await start()).measureUsage();if(revision===at)usage=n;return usage;},usage:()=>usage,registerExport:async(proof,approvedMemory,allowed=()=>true)=>(await start()).registerLegacyExport({sha256:proof.sha256,token:proof.token,approvedMemory,allowed}),retireReadback:async(decoded,result,allowed=()=>true)=>{const sha256=decoded.verifiedSHA?.();return sha256?(await start()).retireLegacyAfterReadback({sha256,token:result.token,allowed}):false;},localCount:()=>localCount,onlineCount:()=>onlineCount,revision:()=>revision,observe,editionRows,editBatch,change,search,recycleAll,importDrafts,close:()=>{closed=true;store?.close();channel?.close();}});
}

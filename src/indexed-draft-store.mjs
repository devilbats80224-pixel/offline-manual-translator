// Draft-only capacity lane. This module deliberately does not activate a
// schema upgrade in the existing app until its backup/UI integration calls it.
// Approved memory remains in the original `memory/vetted` record, unchanged.
import {durableMemoryName} from './local-durable-memory.mjs';
import {portableMemoryDTO} from './portable-memory.mjs';
import {readOnlineDraftMemory,serializeOnlineDraftMemory,localObservedDraftRecordCurrent,localObservedDraftProposalCurrent,changeLocalObservedDraft} from './online-draft-memory.mjs';
export const indexedDraftSchema=2;
export const indexedDraftBatch=128; // transaction/page granularity, NOT total capacity
const memory='memory',vetted='vetted',rows='draftRows',meta='draftMeta',globalKey='global',backupKey='legacy-v1-backup';
const invalid=message=>new DOMException(message,'DataError'),conflict=()=>new DOMException('本機草稿已在其他分頁變更，請重新讀取。','InvalidStateError'),abort=()=>new DOMException('本機草稿操作已取消。','AbortError');
const digest=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x),integer=x=>Number.isSafeInteger(x)&&x>=0;
const clone=x=>structuredClone(x),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),bytes=x=>new TextEncoder().encode(JSON.stringify(x)),hash=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),v=>v.toString(16).padStart(2,'0')).join('');
const stable=x=>Array.isArray(x)?x.map(stable):x&&typeof x==='object'?Object.fromEntries(Object.keys(x).sort().map(k=>[k,stable(x[k])])):x;
const exact=(a,b)=>same(stable(a),stable(b));
const validScope=x=>x&&typeof x.scope==='string'&&x.scope.length<=160&&/^[a-z0-9:_-]+$/u.test(x.scope)&&['fab','litho'].includes(x.profile)&&['body','figure','online'].includes(x.area);
const scopeKey=x=>{if(!validScope(x))throw invalid('草稿用語範圍不符。');return JSON.stringify([x.scope,x.profile,x.area]);};
const scopeOf=x=>({scope:x.scope,profile:x.profile,area:x.kind==='local-observed-v1'?x.area:'online'});
const localFence=x=>({kind:'local-observed-v1',key:x.key,context:x.context,scope:x.scope,profile:x.profile,area:x.area,sourceOnly:true,status:'removed'});
const fenceOf=x=>x.kind==='local-observed-v1'?localFence(x):({key:x.key,context:x.context,scope:x.scope,profile:x.profile,provider:'MyMemory',status:'removed',sourceOnly:true});
const isFence=(x,y)=>exact(fenceOf(x),y);
async function normalizeDraft(value,{allowRemoved=false}={}){
 const [r]=readOnlineDraftMemory(serializeOnlineDraftMemory([value]));
 if(!r||!exact(value,r)||!digest(r.key)||r.status!=='draft'&&(!allowRemoved||r.status!=='removed'))throw invalid('草稿格式不符。');
 if(r.kind==='local-observed-v1'){
  if(r.status==='draft'&&!await localObservedDraftRecordCurrent(r))throw invalid('草稿來源或譯文指紋不符。');
 }else if(await hash(bytes(['online-draft-slot-v1',r.context,r.source]))!==r.key)throw invalid('查譯草稿來源指紋不符。');
 return r;
}
async function wrap(value,state='active',trash=null){
 const scope=scopeOf(value),key=scopeKey(scope),r={key:value.key,scopeKey:key,state,draftOnly:true,value};
 if(state==='recycled')r.trash={id:trash.id,deletedAt:trash.deletedAt};
 if(state!=='tombstone')r.sourceSHA=value.sourceSHA??await hash(new TextEncoder().encode(value.source));
 return r;
}
const metaScope=key=>'scope:'+key;
const defaultScope=key=>({scopeKey:key,revision:0,clearBarrier:0});
function checkedGlobal(g){if(!g||g.schema!==indexedDraftSchema||!integer(g.revision)||!integer(g.epoch)||g.epoch>g.revision||!integer(g.clearBarrier)||g.clearBarrier>g.revision||typeof g.legacyCleared!=='boolean'||!digest(g.legacySHA)||!integer(g.legacyBytes))throw invalid('草稿儲存版本不符。');return g;}
function checkedScope(s,key){if(s===undefined)return defaultScope(key);if(s.scopeKey!==key||!integer(s.revision)||!integer(s.clearBarrier)||s.clearBarrier>s.revision)throw invalid('草稿用語範圍版本不符。');return s;}
function checkedEnvelope(r,key){if(!r||!digest(r.key)||r.scopeKey!==key||r.draftOnly!==true||!['active','recycled','tombstone'].includes(r.state)||r.value?.key!==r.key||!digest(r.value.context)||scopeKey(scopeOf(r.value))!==key||r.state==='tombstone'&&(r.value.status!=='removed'||r.sourceSHA!==undefined||r.trash!==undefined||!isFence(r.value,r.value))||r.state!=='tombstone'&&(r.value.status!=='draft'||!digest(r.sourceSHA))||r.state==='recycled'&&(!/^[a-f0-9-]{36}$/u.test(r.trash?.id??'')||!integer(r.trash?.deletedAt))||r.state==='active'&&r.trash!==undefined)throw invalid('草稿資料列不符。');return r;}
async function checkedRead(r,key){checkedEnvelope(r,key);if(r.state!=='tombstone'){await normalizeDraft(r.value);if((r.value.sourceSHA??await hash(new TextEncoder().encode(r.value.source)))!==r.sourceSHA)throw invalid('草稿資料列指紋不符。');}return r;}
const next=x=>{if(!integer(x)||!Number.isSafeInteger(x+1))throw invalid('草稿版本超出安全範圍。');return x+1;};
// Every migration remains within the original v1 array contract. No row is
// silently dropped, and its raw record remains available for rollback even
// after the approved record is subsequently updated by the future adapter.
async function migrationPlan(legacy){
 const present=legacy!==undefined,snapshot=present?clone(legacy):null,encoded=bytes(snapshot),legacySHA=await hash(encoded),out=[],scopes=new Set();
 if(present){
  portableMemoryDTO(snapshot); // full existing approved/legacy schema validation; never replace its bytes
  const old=readOnlineDraftMemory(snapshot.data.drafts??''),raw=snapshot.data.drafts?JSON.parse(snapshot.data.drafts).rows:[];
  if(raw.length!==old.length||!raw.every((v,i)=>exact(v,old[i])))throw invalid('原草稿資料格式不符；尚未移轉。');
  const recycle=(snapshot.recycle??[]).filter(x=>x.kind==='local-draft'),byKey=new Map();
  for(const r of recycle){const value=await normalizeDraft(r.value);if(value.kind!=='local-observed-v1'||byKey.has(value.key))throw invalid('原草稿回收區身分不符；尚未移轉。');byKey.set(value.key,{...r,value});}
  for(const raw of old){const value=await normalizeDraft(raw,{allowRemoved:true}),trash=byKey.get(value.key);let r;
   if(trash){if(value.status!=='removed'||!isFence(trash.value,value))throw invalid('原草稿回收區缺少完整標記；尚未移轉。');r=await wrap(trash.value,'recycled',trash);byKey.delete(value.key);}
   else r=await wrap(value,value.status==='removed'?'tombstone':'active');
   out.push(r);scopes.add(r.scopeKey);
  }
  if(byKey.size)throw invalid('原草稿回收區標記不存在；尚未移轉。');
 }
 const global={schema:indexedDraftSchema,revision:0,epoch:0,clearBarrier:0,legacySHA,legacyBytes:encoded.byteLength,legacyCleared:snapshot?.cleared===true||snapshot?.draftsCleared===true};
 return {snapshot,present,global,rows:out,scopes:[...scopes],backup:{present,record:snapshot,sha:legacySHA,bytes:encoded.byteLength}};
}
// A native transaction body may issue only IDB requests; no promises or
// external asynchronous work may suspend its auto-commit boundary.
function transaction(db,names,mode,body){
 return new Promise((ok,no)=>{let tx,problem,result;try{tx=db.transaction(names,mode);}catch(e){no(e);return;}
  const fail=e=>{problem=e;try{tx.abort();}catch{no(e);}};
  const guard=f=>()=>{try{f();}catch(e){fail(e);}};
  tx.oncomplete=()=>ok(result);tx.onabort=()=>no(problem??tx.error??abort());tx.onerror=()=>{if(!problem)problem=tx.error;};
  try{body({tx,os:n=>tx.objectStore(n),guard,fail,done:v=>{result=v;}});}catch(e){fail(e);}
 });
}
function one(os,key,guard,callback){const q=os.get(key);q.onsuccess=guard(()=>callback(q.result));}
function allGets(os,keys,guard,done){if(!keys.length){done([]);return;}const values=Array(keys.length);let left=keys.length;keys.forEach((key,i)=>one(os,key,guard,v=>{values[i]=v;if(!--left)done(values);}));}
function opening(factory,version=null,upgrade=null){return new Promise((ok,no)=>{let ended=false;const q=version===null?factory.open(durableMemoryName):factory.open(durableMemoryName,version);const finish=(e,db)=>{if(ended){db?.close();return;}ended=true;clearTimeout(timer);if(e)no(e);else ok(db);};const timer=setTimeout(()=>finish(new DOMException('草稿資料庫開啟逾時。','TimeoutError')),2500);
 q.onblocked=()=>finish(conflict());q.onerror=()=>finish(q.error??invalid('草稿資料庫無法開啟。'));q.onupgradeneeded=e=>{if(ended){q.transaction.abort();return;}try{upgrade?.(q.result,q.transaction,e.oldVersion);}catch(error){try{q.transaction.abort();}catch{}finish(error);}};q.onsuccess=()=>finish(null,q.result);
 });}
function migrateUpgrade(db,tx,old,plan){
 if(old!==1||!db.objectStoreNames.contains(memory)||db.objectStoreNames.contains(rows)||db.objectStoreNames.contains(meta))throw invalid('不支援的草稿資料庫版本。');
 const s=db.createObjectStore(rows,{keyPath:'key'});s.createIndex('byScopeKey',['scopeKey','key'],{unique:true});s.createIndex('byScopeState',['scopeKey','state','key'],{unique:true});s.createIndex('byScopeSource',['scopeKey','sourceSHA','key'],{unique:true});s.createIndex('byState','state');const m=db.createObjectStore(meta),legacy=tx.objectStore(memory).get(vetted);
 const guard=f=>()=>{try{f();}catch{try{tx.abort();}catch{}}};
 legacy.onsuccess=guard(()=>{
  if((legacy.result!==undefined)!==plan.present||!same(legacy.result??null,plan.snapshot))throw conflict();
  // Keep the exact original record in memory/vetted untouched; rollback
  // backup itself resides in the same atomic upgrade, not external storage.
  m.put(plan.backup,backupKey);m.put(plan.global,globalKey);for(const key of plan.scopes)m.put(defaultScope(key),metaScope(key));for(const r of plan.rows)s.add(r);
  allGets(s,plan.rows.map(r=>r.key),guard,values=>{if(!values.every((v,i)=>same(v,plan.rows[i])))throw invalid('草稿移轉讀回不符。');});
  allGets(m,[backupKey,globalKey,...plan.scopes.map(metaScope)],guard,values=>{if(!same(values[0],plan.backup)||!same(values[1],plan.global)||!plan.scopes.every((k,i)=>same(values[i+2],defaultScope(k))))throw invalid('草稿移轉備份讀回不符。');});
  const count=s.count();count.onsuccess=guard(()=>{if(count.result!==plan.rows.length)throw invalid('草稿移轉數量不符。');});
 });
}
async function openV2(factory){
 if(!factory)throw invalid('此裝置不支援草稿儲存。');
 let db=await opening(factory,null,(db,_tx,old)=>{if(old!==0)throw invalid('草稿資料庫版本不符。');db.createObjectStore(memory);});
 if(db.version===1){let old;try{old=await transaction(db,[memory],'readonly',({os,guard,done})=>one(os(memory),vetted,guard,done));}finally{db.close();}
  const plan=await migrationPlan(old);db=await opening(factory,indexedDraftSchema,(next,tx,version)=>migrateUpgrade(next,tx,version,plan));
 }
 if(db.version!==indexedDraftSchema||![memory,rows,meta].every(n=>db.objectStoreNames.contains(n))){db.close();throw invalid('草稿儲存版本不符。');}
 db.onversionchange=()=>db.close();
 try{const [g,b]=await transaction(db,[meta],'readonly',({os,guard,done})=>allGets(os(meta),[globalKey,backupKey],guard,done));checkedGlobal(g);if(!b||typeof b.present!=='boolean'||!same(b.record===null,!b.present)||b.sha!==g.legacySHA||b.bytes!==g.legacyBytes||bytes(b.record).byteLength!==b.bytes||await hash(bytes(b.record))!==b.sha)throw invalid('草稿移轉備份指紋不符。');return db;}catch(e){db.close();throw e;}
}
export async function openIndexedDraftStore({factory=globalThis.indexedDB,keyRange=globalThis.IDBKeyRange}={}){
 if(!keyRange)throw invalid('草稿索引無法使用。');const db=await openV2(factory),scopeTokens=new WeakMap(),globalTokens=new WeakMap();let closed=false;
 const active=()=>{if(closed)throw invalid('草稿資料庫已關閉。');};
 const scopeToken=(key,g,s)=>{const token=Object.freeze({scopeKey:key,epoch:g.epoch,revision:s.revision,clearBarrier:s.clearBarrier});scopeTokens.set(token,{key,epoch:g.epoch,revision:s.revision});return token;};
 const globalToken=g=>{const token=Object.freeze({epoch:g.epoch,revision:g.revision,clearBarrier:g.clearBarrier,legacyCleared:g.legacyCleared===true});globalTokens.set(token,{epoch:g.epoch,revision:g.revision});return token;};
 const assertAllowed=allowed=>{active();if(typeof allowed!=='function'||allowed()!==true)throw abort();};
 const checkToken=(token,key,g,s)=>{const t=scopeTokens.get(token);if(!t||t.key!==key||t.epoch!==g.epoch||t.revision!==s.revision)throw conflict();};
 const metadata=(os,key,guard,done)=>allGets(os(meta),[globalKey,metaScope(key)],guard,v=>done(checkedGlobal(v[0]),checkedScope(v[1],key)));
 async function readKeys(key,keys){active();return transaction(db,[meta,rows],'readonly',({os,guard,done})=>metadata(os,key,guard,(g,s)=>allGets(os(rows),keys,guard,values=>{for(const r of values)if(r!==undefined)checkedEnvelope(r,key);done({g,s,values});})));}
 async function readScope(scope,{after=null,limit=indexedDraftBatch,state=null,sourceSHA=null,token=null}={}){
  active();const key=scopeKey(scope);if(after!==null&&!digest(after)||!integer(limit)||limit<1||limit>indexedDraftBatch||state!==null&&!['active','recycled','tombstone'].includes(state)||sourceSHA!==null&&!digest(sourceSHA)||state!==null&&sourceSHA!==null||after!==null&&!token)throw invalid('草稿查詢分頁格式不符。');
  const result=await transaction(db,[meta,rows],'readonly',({os,guard,done})=>metadata(os,key,guard,(g,s)=>{
   // A continuation is bound to the same selected scope revision and global
   // clear epoch. No page of a concurrently changed list is called complete.
   if(token)checkToken(token,key,g,s);
   const prefix=state!==null?[key,state]:sourceSHA!==null?[key,sourceSHA]:[key],index=os(rows).index(state!==null?'byScopeState':sourceSHA!==null?'byScopeSource':'byScopeKey'),range=keyRange.bound([...prefix,after??''],[...prefix,'\uffff'],after!==null,false),items=[];
   const q=index.openCursor(range);q.onsuccess=guard(()=>{const cursor=q.result;if(!cursor||items.length===limit){done({g,s,items,more:!!cursor});return;}items.push(checkedEnvelope(cursor.value,key));cursor.continue();});
  }));
  await Promise.all(result.items.map(r=>checkedRead(r,key)));active();
  return {token:scopeToken(key,result.g,result.s),rows:result.items,next:result.more?result.items.at(-1).key:null};
 }
 async function listScopes({after=null,limit=indexedDraftBatch,token=null}={}){
  active();if(!integer(limit)||limit<1||limit>indexedDraftBatch||after!==null&&!token)throw invalid('草稿用語範圍分頁不符。');
  if(after!==null){let parts;try{parts=JSON.parse(after);}catch{throw invalid('草稿用語範圍分頁不符。');}if(!Array.isArray(parts)||parts.length!==3||scopeKey({scope:parts[0],profile:parts[1],area:parts[2]})!==after)throw invalid('草稿用語範圍分頁不符。');}
  const result=await transaction(db,[meta],'readonly',({os,guard,done})=>one(os(meta),globalKey,guard,g=>{
   checkedGlobal(g);if(token){const t=globalTokens.get(token);if(!t||t.epoch!==g.epoch||t.revision!==g.revision)throw conflict();}
   const items=[],range=keyRange.bound(metaScope(after??''),metaScope('\uffff'),after!==null,false),q=os(meta).openCursor(range);q.onsuccess=guard(()=>{const c=q.result;if(!c||items.length===limit){done({g,items,more:!!c});return;}const key=String(c.key).slice('scope:'.length);items.push(checkedScope(c.value,key));c.continue();});
  }));return {token:globalToken(result.g),scopes:result.items,next:result.more?result.items.at(-1).scopeKey:null};
 }
 async function readStatus(){active();const result=await transaction(db,[meta,rows],'readonly',({os,guard,done})=>one(os(meta),globalKey,guard,g=>{checkedGlobal(g);const index=os(rows).index('byState'),counts={},states=['active','recycled','tombstone'];let left=states.length;for(const state of states){const q=index.count(state);q.onsuccess=guard(()=>{counts[state]=q.result;if(!--left)done({g,counts});});}}));return {token:globalToken(result.g),counts:result.counts};}
 async function readback(key,result){
  const current=await readKeys(key,result.changed.map(x=>x.key));if(current.g.epoch!==result.g.epoch||current.s.revision!==result.s.revision||!current.values.every((v,i)=>same(v,result.changed[i])))throw conflict();
  await Promise.all(current.values.map(r=>checkedRead(r,key)));return {token:scopeToken(key,current.g,current.s),changed:result.changed.length};
 }
 async function commitScope(key,token,keys,mutate,allowed){
  assertAllowed(allowed);if(new Set(keys).size!==keys.length||keys.some(k=>!digest(k)))throw invalid('草稿資料列身分不符。');
  const outcome=await transaction(db,[meta,rows],'readwrite',({os,guard,done})=>metadata(os,key,guard,(g,s)=>{
   assertAllowed(allowed);checkToken(token,key,g,s);
   allGets(os(rows),keys,guard,previous=>{
    assertAllowed(allowed);const changed=[];
    for(const [i,r] of previous.entries()){
     if(r!==undefined)checkedEnvelope(r,key);const proposed=mutate(r,i);
     if(proposed!==undefined&&!same(proposed,r)){checkedEnvelope(proposed,key);if(proposed.key!==keys[i])throw invalid('草稿資料列身分不符。');changed.push(proposed);}
    }
    if(!changed.length){done({g,s,changed});return;}
    assertAllowed(allowed);const newScope={...s,revision:next(s.revision)},newGlobal={...g,revision:next(g.revision)};
    for(const r of changed)os(rows).put(r);os(meta).put(newScope,metaScope(key));os(meta).put(newGlobal,globalKey);
    allGets(os(rows),changed.map(x=>x.key),guard,values=>{assertAllowed(allowed);if(!values.every((v,i)=>same(v,changed[i])))throw invalid('草稿儲存讀回不符。');allGets(os(meta),[globalKey,metaScope(key)],guard,values=>{assertAllowed(allowed);if(!same(values[0],newGlobal)||!same(values[1],newScope))throw invalid('草稿版本讀回不符。');done({g:newGlobal,s:newScope,changed});});});
   });
  }));
  return readback(key,outcome);
 }
 async function append(scope,proposals,token,{allowed=()=>true}={}){
  const key=scopeKey(scope);assertAllowed(allowed);if(!Array.isArray(proposals)||!proposals.length||proposals.length>indexedDraftBatch)throw invalid('草稿單次儲存批次不符。');
  const originals=proposals.slice(),snapshots=originals.map(clone),current=()=>allowed()===true&&proposals.length===originals.length&&originals.every((r,i)=>proposals[i]===r&&exact(r,snapshots[i])&&(r.kind!=='local-observed-v1'||localObservedDraftProposalCurrent(r)));
  assertAllowed(current);const values=await Promise.all(snapshots.map(async r=>{const value=await normalizeDraft(r);if(scopeKey(scopeOf(value))!==key)throw invalid('不同用語範圍的草稿不可混入。');return wrap(value);}));assertAllowed(current);
  return commitScope(key,token,values.map(r=>r.key),(old,i)=>{
   if(old===undefined)return values[i];
   if(old.state==='active'&&same(old,values[i]))return undefined;
   // An old or conflicting slot, including an explicit delete fence, never
   // gets overwritten by a background observation or an old imported array.
   throw conflict();
  },current);
 }
 async function change(scope,token,{action,key:slot,expected,target,terms,maintenance=false,confirmed=false}={},{allowed=()=>true}={}){
  const key=scopeKey(scope);assertAllowed(allowed);if(!digest(slot)||expected?.key!==slot||expected.scopeKey!==key)throw invalid('草稿選取不符。');const snapshot=clone(expected),current=()=>allowed()===true&&exact(expected,snapshot);const before=await readKeys(key,[slot]);checkToken(token,key,before.g,before.s);const old=before.values[0];if(!same(old,snapshot))throw conflict();await checkedRead(old,key);let replacement;
  if(action==='edit'){
   if(old.state!=='active'||old.value.kind!=='local-observed-v1')throw invalid('此草稿不能編輯。');
   const edited=await changeLocalObservedDraft([old.value],{key:slot,expectedTarget:old.value.target,action:'edit',target,terms,maintenance});if(!edited?.length)throw invalid('新草稿譯文格式不符。');replacement=await wrap(await normalizeDraft(edited[0]));
  }else if(action==='recycle'){
   if(old.state!=='active')throw conflict();replacement=await wrap(old.value,'recycled',{id:crypto.randomUUID(),deletedAt:Date.now()});
  }else if(action==='restore'){
   if(old.state!=='recycled')throw conflict();replacement=await wrap(old.value);
  }else if(action==='purge'){
   if(old.state!=='recycled'||confirmed!==true)throw invalid('尚未確認永久刪除草稿。');replacement=await wrap(fenceOf(old.value),'tombstone');
  }else throw invalid('草稿操作不符。');
  assertAllowed(current);return commitScope(key,token,[slot],r=>{if(!same(r,old))throw conflict();return replacement;},current);
 }
 function tombstone(r){return {key:r.key,scopeKey:r.scopeKey,state:'tombstone',draftOnly:true,value:fenceOf(r.value)};}
 async function clearScope(scope,token,{confirmed=false,allowed=()=>true}={}){
  assertAllowed(allowed);const key=scopeKey(scope);if(confirmed!==true)throw invalid('尚未確認清除草稿用語範圍。');
  const result=await transaction(db,[meta,rows],'readwrite',({os,guard,done})=>metadata(os,key,guard,(g,s)=>{
   assertAllowed(allowed);checkToken(token,key,g,s);const revision=next(s.revision),newScope={...s,revision,clearBarrier:revision},newGlobal={...g,revision:next(g.revision)};let changed=0;
   const q=os(rows).index('byScopeKey').openCursor(keyRange.bound([key,''],[key,'\uffff']));q.onsuccess=guard(()=>{
    assertAllowed(allowed);const c=q.result;if(!c){os(meta).put(newScope,metaScope(key));os(meta).put(newGlobal,globalKey);allGets(os(meta),[globalKey,metaScope(key)],guard,values=>{assertAllowed(allowed);if(!same(values[0],newGlobal)||!same(values[1],newScope))throw invalid('草稿用語範圍清除讀回不符。');done({g:newGlobal,s:newScope,changed});});return;}
    const r=checkedEnvelope(c.value,key);if(r.state==='tombstone'){c.continue();return;}const fence=tombstone(r),save=c.update(fence);save.onsuccess=guard(()=>one(os(rows),r.key,guard,v=>{assertAllowed(allowed);if(!same(v,fence))throw invalid('草稿用語範圍清除讀回不符。');changed++;c.continue();}));
   });
  }));
  const current=await readKeys(key,[]);if(current.g.epoch!==result.g.epoch||current.s.revision!==result.s.revision||current.s.clearBarrier!==result.s.clearBarrier)throw conflict();
  const fresh=scopeToken(key,current.g,current.s),a=await readScope(scope,{state:'active',limit:1,token:fresh}),b=await readScope(scope,{state:'recycled',limit:1,token:fresh});if(a.rows.length||b.rows.length)throw conflict();return {token:fresh,changed:result.changed};
 }
 async function clearAll(token,{confirmed=false,allowed=()=>true}={}){
  assertAllowed(allowed);if(confirmed!==true||!globalTokens.has(token))throw invalid('尚未確認清除草稿。');
  const t=globalTokens.get(token),result=await transaction(db,[meta,rows],'readwrite',({os,guard,done})=>one(os(meta),globalKey,guard,g=>{
   assertAllowed(allowed);checkedGlobal(g);if(t.revision!==g.revision||t.epoch!==g.epoch)throw conflict();
   const revision=next(g.revision),newGlobal={...g,revision,epoch:next(g.epoch),clearBarrier:revision};let changed=0;const q=os(rows).openCursor();q.onsuccess=guard(()=>{
    assertAllowed(allowed);const c=q.result;if(!c){os(meta).put(newGlobal,globalKey);one(os(meta),globalKey,guard,v=>{assertAllowed(allowed);if(!same(v,newGlobal))throw invalid('草稿清除版本讀回不符。');done({g:newGlobal,changed});});return;}
    const r=checkedEnvelope(c.value,c.value.scopeKey);if(r.state==='tombstone'){c.continue();return;}
    const fence=tombstone(r),save=c.update(fence);save.onsuccess=guard(()=>one(os(rows),r.key,guard,v=>{assertAllowed(allowed);if(!same(v,fence))throw invalid('草稿清除讀回不符。');changed++;c.continue();}));
   });
  }));
  const status=await readStatus();if(status.token.epoch!==result.g.epoch||status.token.revision!==result.g.revision||status.counts.active||status.counts.recycled)throw conflict();return {...status,changed:result.changed};
 }
 async function migrationBackup(){active();const [g,b]=await transaction(db,[meta],'readonly',({os,guard,done})=>allGets(os(meta),[globalKey,backupKey],guard,done));checkedGlobal(g);if(!b||b.sha!==g.legacySHA||await hash(bytes(b.record))!==b.sha||bytes(b.record).byteLength!==b.bytes)throw invalid('草稿移轉備份指紋不符。');return clone(b);}
 return Object.freeze({readScope,listScopes,readStatus,append,change,clearScope,clearAll,migrationBackup,close:()=>{closed=true;db.close();}});
}

// Draft-only capacity lane. This module deliberately does not activate a
// schema upgrade in the existing app until its backup/UI integration calls it.
// Approved memory remains in the original `memory/vetted` record, unchanged.
import {durableMemoryName} from './local-durable-memory.mjs';
import {portableMemoryDTO} from './portable-memory.mjs';
import {readOnlineDraftMemory,serializeOnlineDraftMemory,localObservedDraftRecordCurrent,localObservedDraftProposalCurrent,changeLocalObservedDraft} from './online-draft-memory.mjs';
export const indexedDraftSchema=2;
export const indexedDraftBatch=128; // transaction/page granularity, NOT total capacity
const memory='memory',vetted='vetted',rows='draftRows',meta='draftMeta',globalKey='global',backupKey='legacy-v1-backup',exportReceiptKey='legacy-export-receipt';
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
// Portable v1 is independently validated before becoming a source-only
// import stream. No legacy approved record is rewritten or promoted here.
export async function legacyIndexedDraftSnapshot(record){
 const plan=await migrationPlan(record===null?undefined:record),byScope=new Map(plan.scopes.map(key=>[key,[]]));
 for(const row of plan.rows)byScope.get(row.scopeKey).push(row);
 return {global:{clearBarrier:0,legacyCleared:plan.global.legacyCleared},scopes:[...byScope].sort(([a],[b])=>a<b?-1:a>b?1:0).map(([scopeKey,rows])=>({scopeKey,clearBarrier:0,rows:rows.sort((a,b)=>a.key<b.key?-1:a.key>b.key?1:0)}))};
}
function parseScopeKey(key){let x;try{x=JSON.parse(key);}catch{throw invalid('草稿用語範圍不符。');}if(!Array.isArray(x)||x.length!==3||scopeKey({scope:x[0],profile:x[1],area:x[2]})!==key)throw invalid('草稿用語範圍不符。');return key;}
export async function validateIndexedDraftTransportRow(value,key){
 const r=clone(value);await checkedRead(r,parseScopeKey(key));
 const canonical=await wrap(r.value,r.state,r.trash);if(!exact(canonical,r))throw invalid('備份草稿欄位或來源不符。');return canonical;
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
 const s=db.createObjectStore(rows,{keyPath:'key'});s.createIndex('byScopeKey',['scopeKey','key'],{unique:true});s.createIndex('byScopeState',['scopeKey','state','key'],{unique:true});s.createIndex('byScopeSource',['scopeKey','sourceSHA','key'],{unique:true});s.createIndex('byScopeStateSource',['scopeKey','state','sourceSHA','key'],{unique:true});s.createIndex('byScopeStateEdition',['scopeKey','state','value.edition','key'],{unique:true});s.createIndex('byState','state');const m=db.createObjectStore(meta),legacy=tx.objectStore(memory).get(vetted);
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
function approvedRoot(raw){if(raw===undefined||raw===null)return raw;const {draftsCleared:ignored,recycle,...base}=raw,{drafts:ignoredDrafts,...data}=raw.data??{},kept=(recycle??[]).filter(x=>x.kind!=='local-draft');return {...base,data,...(kept.length?{recycle:kept}:{})};}
async function approvedHash(raw){const projected=approvedRoot(raw);return hash(bytes(projected===undefined||projected===null?null:portableMemoryDTO(projected)));}
async function checkedBackup(g,b){
 if(!b||typeof b.present!=='boolean'||b.sha!==g.legacySHA||b.bytes!==g.legacyBytes)throw invalid('草稿移轉備份指紋不符。');
 if(b.retired===true){if(Object.hasOwn(b,'record')||!digest(b.verifiedBackupSHA))throw invalid('草稿移轉備份退役證明不符。');return b;}
 if(!same(b.record===null,!b.present)||bytes(b.record).byteLength!==b.bytes||await hash(bytes(b.record))!==b.sha)throw invalid('草稿移轉備份指紋不符。');return b;
}
async function openV2(factory){
 if(!factory)throw invalid('此裝置不支援草稿儲存。');
 let db=await opening(factory,null,(db,_tx,old)=>{if(old!==0)throw invalid('草稿資料庫版本不符。');db.createObjectStore(memory);});
 if(db.version===1){let old;try{old=await transaction(db,[memory],'readonly',({os,guard,done})=>one(os(memory),vetted,guard,done));}finally{db.close();}
  const plan=await migrationPlan(old);db=await opening(factory,indexedDraftSchema,(next,tx,version)=>migrateUpgrade(next,tx,version,plan));
 }
 if(db.version!==indexedDraftSchema||![memory,rows,meta].every(n=>db.objectStoreNames.contains(n))){db.close();throw invalid('草稿儲存版本不符。');}
 db.onversionchange=()=>db.close();
 try{const [g,b]=await transaction(db,[meta],'readonly',({os,guard,done})=>allGets(os(meta),[globalKey,backupKey],guard,done));checkedGlobal(g);await checkedBackup(g,b);return db;}catch(e){db.close();throw e;}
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
 async function readScope(scope,{after=null,limit=indexedDraftBatch,state=null,sourceSHA=null,edition=null,token=null}={}){
  active();const key=scopeKey(scope);if(after!==null&&!digest(after)||!integer(limit)||limit<1||limit>indexedDraftBatch||state!==null&&!['active','recycled','tombstone'].includes(state)||sourceSHA!==null&&!digest(sourceSHA)||edition!==null&&(!digest(edition)||state===null||sourceSHA!==null)||after!==null&&!token)throw invalid('草稿查詢分頁格式不符。');
  const result=await transaction(db,[meta,rows],'readonly',({os,guard,done})=>metadata(os,key,guard,(g,s)=>{
   // A continuation is bound to the same selected scope revision and global
   // clear epoch. No page of a concurrently changed list is called complete.
   if(token)checkToken(token,key,g,s);
   const prefix=edition!==null?[key,state,edition]:state!==null&&sourceSHA!==null?[key,state,sourceSHA]:state!==null?[key,state]:sourceSHA!==null?[key,sourceSHA]:[key],index=os(rows).index(edition!==null?'byScopeStateEdition':state!==null&&sourceSHA!==null?'byScopeStateSource':state!==null?'byScopeState':sourceSHA!==null?'byScopeSource':'byScopeKey'),range=keyRange.bound([...prefix,after??''],[...prefix,'\uffff'],after!==null,false),items=[];
   const q=index.openCursor(range);q.onsuccess=guard(()=>{const cursor=q.result;if(!cursor||items.length===limit){done({g,s,items,more:!!cursor});return;}items.push(checkedEnvelope(cursor.value,key));cursor.continue();});
  }));
  await Promise.all(result.items.map(r=>checkedRead(r,key)));active();
  return {token:scopeToken(key,result.g,result.s),rows:result.items,next:result.more?result.items.at(-1).key:null};
 }
 async function get(scope,slot){const key=scopeKey(scope);if(!digest(slot))throw invalid('草稿資料列身分不符。');const current=await readKeys(key,[slot]);const row=current.values[0]??null;if(row)await checkedRead(row,key);return {token:scopeToken(key,current.g,current.s),row};}
 async function countScope(scope,state='active'){active();const key=scopeKey(scope);if(!['active','recycled','tombstone'].includes(state))throw invalid('草稿資料列狀態不符。');return transaction(db,[rows],'readonly',({os,guard,done})=>{const q=os(rows).index('byScopeState').count(keyRange.bound([key,state,''],[key,state,'\uffff']));q.onsuccess=guard(()=>done(q.result));});}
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
 async function append(scope,proposals,token,{allowed=()=>true,retainExisting=false}={}){
  const key=scopeKey(scope);assertAllowed(allowed);if(!Array.isArray(proposals)||!proposals.length||proposals.length>indexedDraftBatch)throw invalid('草稿單次儲存批次不符。');
  const originals=proposals.slice(),snapshots=originals.map(clone),current=()=>allowed()===true&&proposals.length===originals.length&&originals.every((r,i)=>proposals[i]===r&&exact(r,snapshots[i])&&(r.kind!=='local-observed-v1'||localObservedDraftProposalCurrent(r)));
  assertAllowed(current);const values=await Promise.all(snapshots.map(async r=>{const value=await normalizeDraft(r);if(scopeKey(scopeOf(value))!==key)throw invalid('不同用語範圍的草稿不可混入。');return wrap(value);}));assertAllowed(current);
  let held=0;const committed=await commitScope(key,token,values.map(r=>r.key),(old,i)=>{
   if(old===undefined)return values[i];
   if(old.state==='active'&&same(old,values[i]))return undefined;
   // An old or conflicting slot, including an explicit delete fence, never
   // gets overwritten by a background observation or an old imported array.
   if(retainExisting===true){held++;return undefined;}throw conflict();
  },current);return {...committed,held};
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
 async function editBatch(scope,token,edits,{terms,maintenance=false,allowed=()=>true}={}){
  const key=scopeKey(scope);assertAllowed(allowed);if(!Array.isArray(edits)||!edits.length||edits.length>indexedDraftBatch)throw invalid('草稿編輯批次不符。');
  const originals=edits.slice(),capture=edits.map(clone),keys=capture.map(e=>e.expected?.key),current=()=>allowed()===true&&edits.length===originals.length&&originals.every((e,i)=>edits[i]===e&&exact(e,capture[i]));
  const before=await readKeys(key,keys);checkToken(token,key,before.g,before.s);const replacements=[];
  for(const [i,old] of before.values.entries()){
   const selected=capture[i];if(!old||!same(old,selected.expected)||old.state!=='active'||old.value.kind!=='local-observed-v1')throw conflict();await checkedRead(old,key);
   const edited=await changeLocalObservedDraft([old.value],{key:old.key,expectedTarget:old.value.target,action:'edit',target:selected.target,terms,maintenance});if(!edited?.length)throw invalid('新草稿譯文格式不符。');replacements.push(await wrap(await normalizeDraft(edited[0])));
  }
  return commitScope(key,token,keys,(old,i)=>{if(!same(old,capture[i].expected))throw conflict();return replacements[i];},current);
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
 async function clearAll(token,{confirmed=false,allowed=()=>true,recycle=false}={}){
  assertAllowed(allowed);if(confirmed!==true||!globalTokens.has(token))throw invalid('尚未確認清除草稿。');
  const t=globalTokens.get(token),result=await transaction(db,[meta,rows],'readwrite',({os,guard,done})=>one(os(meta),globalKey,guard,g=>{
   assertAllowed(allowed);checkedGlobal(g);if(t.revision!==g.revision||t.epoch!==g.epoch)throw conflict();
   const revision=next(g.revision),newGlobal={...g,revision,epoch:next(g.epoch),clearBarrier:revision};let changed=0;const q=os(rows).openCursor();q.onsuccess=guard(()=>{
    assertAllowed(allowed);const c=q.result;if(!c){os(meta).put(newGlobal,globalKey);one(os(meta),globalKey,guard,v=>{assertAllowed(allowed);if(!same(v,newGlobal))throw invalid('草稿清除版本讀回不符。');done({g:newGlobal,changed});});return;}
    const r=checkedEnvelope(c.value,c.value.scopeKey);if(r.state==='tombstone'||recycle&&r.state==='recycled'){c.continue();return;}
    const fence=recycle?{...r,state:'recycled',trash:{id:crypto.randomUUID(),deletedAt:Date.now()}}:tombstone(r),save=c.update(fence);save.onsuccess=guard(()=>one(os(rows),r.key,guard,v=>{assertAllowed(allowed);if(!same(v,fence))throw invalid('草稿清除讀回不符。');changed++;c.continue();}));
   });
  }));
  const status=await readStatus();if(status.token.epoch!==result.g.epoch||status.token.revision!==result.g.revision||status.counts.active||!recycle&&status.counts.recycled)throw conflict();return {...status,changed:result.changed};
 }
 // Stage an entire independently parsed portable input in bounded durable
 // chunks. Only the final same-database transaction can expose its rows;
 // cancellation, duplicate, corruption or quota cannot leave partial active
 // data. The temporary namespace is never included in scope enumeration.
 async function importDrafts(stream,token,{allowed=()=>true}={}){
  assertAllowed(allowed);const start=globalTokens.get(token);if(!start||!stream?.[Symbol.asyncIterator])throw conflict();
  const id=crypto.randomUUID(),prefix='stage:'+id+':',scopePrefix=prefix+'scope:',rowPrefix=prefix+'row:';
  const stageRange=p=>keyRange.bound(p,p+'\uffff');
  const clean=()=>transaction(db,[meta],'readwrite',({os,guard,done})=>{const q=os(meta).openCursor(stageRange(prefix));q.onsuccess=guard(()=>{const c=q.result;if(!c){done(true);return;}const del=c.delete();del.onsuccess=guard(()=>c.continue());});});
  async function stage(entries){assertAllowed(allowed);await transaction(db,[meta],'readwrite',({os,guard,done})=>{for(const [key,value] of entries)os(meta).add(value,key);allGets(os(meta),entries.map(x=>x[0]),guard,values=>{assertAllowed(allowed);if(!values.every((v,i)=>same(v,entries[i][1])))throw invalid('備份暫存讀回不符。');done(true);});});}
  let scope=null,lastScope='',lastRow='',scopeCount=0,rowCount=0,end=null;
  try{
   for await(const item of stream){assertAllowed(allowed);if(end||!item||typeof item!=='object')throw invalid('備份草稿區段不符。');
    if(item.type==='scope'){
     const key=parseScopeKey(item.scopeKey);if(key<=lastScope||!integer(item.clearBarrier))throw invalid('備份草稿用語範圍不符。');
     scope=key;lastScope=key;lastRow='';scopeCount++;await stage([[scopePrefix+key,{scopeKey:key,clearBarrier:item.clearBarrier}]]);
    }else if(item.type==='rows'){
     if(item.scopeKey!==scope||!Array.isArray(item.rows)||!item.rows.length||item.rows.length>indexedDraftBatch)throw invalid('備份草稿批次不符。');
     const values=await Promise.all(item.rows.map(r=>validateIndexedDraftTransportRow(r,scope)));assertAllowed(allowed);
     for(const r of values){if(r.key<=lastRow)throw invalid('備份草稿身分順序不符。');lastRow=r.key;}rowCount+=values.length;
     await stage(values.map(r=>[rowPrefix+r.key,r]));
    }else if(item.type==='end'){
     if(item.scopes!==scopeCount||item.rows!==rowCount||!integer(item.global?.clearBarrier)||typeof item.global?.legacyCleared!=='boolean')throw invalid('備份草稿總數或刪除標記不符。');
     end=clone(item.global);
    }else throw invalid('備份草稿區段不符。');
   }
   if(!end)throw invalid('備份草稿未完整結束。');assertAllowed(allowed);
   const result=await transaction(db,[meta,rows],'readwrite',({os,guard,done})=>one(os(meta),globalKey,guard,g=>{
    checkedGlobal(g);assertAllowed(allowed);if(g.epoch!==start.epoch||g.revision!==start.revision)throw conflict();
    const states=new Map(),sc=os(meta).openCursor(stageRange(scopePrefix));let added=0,skipped=0,readRows=0;
    const finish=()=>{
     assertAllowed(allowed);if(readRows!==rowCount||states.size!==scopeCount)throw invalid('備份暫存資料總數不符。');
     const updates=[];for(const [key,v] of states){const barrier=v.incoming.clearBarrier>0&&v.before.clearBarrier===0;if(v.added||barrier){const revision=next(v.before.revision),record={...v.before,revision,clearBarrier:barrier?revision:v.before.clearBarrier};updates.push([metaScope(key),record]);}}
     const addBarrier=end.clearBarrier>0&&g.clearBarrier===0,addLegacy=end.legacyCleared&&!g.legacyCleared,changed=updates.length>0||addBarrier||addLegacy;
     const revision=changed?next(g.revision):g.revision,current={...g,revision,epoch:addBarrier?next(g.epoch):g.epoch,clearBarrier:addBarrier?revision:g.clearBarrier,legacyCleared:g.legacyCleared||end.legacyCleared};
     if(changed){for(const [key,value] of updates)os(meta).put(value,key);os(meta).put(current,globalKey);}
     allGets(os(meta),[globalKey,...updates.map(x=>x[0])],guard,values=>{assertAllowed(allowed);if(!same(values[0],current)||!updates.every((x,i)=>same(x[1],values[i+1])))throw invalid('備份草稿版本讀回不符。');
      const temp=os(meta).openCursor(stageRange(prefix));temp.onsuccess=guard(()=>{assertAllowed(allowed);const c=temp.result;if(!c){done({g:current,added,skipped});return;}const d=c.delete();d.onsuccess=guard(()=>c.continue());});
     });
    };
    const merge=()=>{const q=os(meta).openCursor(stageRange(rowPrefix));q.onsuccess=guard(()=>{
     assertAllowed(allowed);const c=q.result;if(!c){finish();return;}const r=c.value,v=states.get(r.scopeKey);if(!v||c.key!==rowPrefix+r.key)throw invalid('備份暫存草稿身分不符。');checkedEnvelope(r,r.scopeKey);readRows++;
     one(os(rows),r.key,guard,old=>{
      assertAllowed(allowed);if(old!==undefined){checkedEnvelope(old,r.scopeKey);skipped++;c.continue();return;}
      // Existing local clear/recycle/tombstone/current state wins. Incoming
      // fences may record an absent old key; they never delete local live data.
      if(r.state!=='tombstone'&&(g.clearBarrier||g.legacyCleared||v.before.clearBarrier)){skipped++;c.continue();return;}
      const request=os(rows).add(r);request.onsuccess=guard(()=>one(os(rows),r.key,guard,actual=>{assertAllowed(allowed);if(!same(actual,r))throw invalid('備份草稿讀回不符。');added++;v.added++;c.continue();}));
     });
    });};
    sc.onsuccess=guard(()=>{assertAllowed(allowed);const c=sc.result;if(!c){merge();return;}const key=parseScopeKey(c.value.scopeKey);if(c.key!==scopePrefix+key||states.has(key)||!integer(c.value.clearBarrier))throw invalid('備份暫存用語範圍不符。');one(os(meta),metaScope(key),guard,s=>{states.set(key,{before:checkedScope(s,key),incoming:c.value,added:0});c.continue();});});
   }));
   const status=await readStatus();if(status.token.epoch!==result.g.epoch||status.token.revision!==result.g.revision)throw conflict();return {...status,added:result.added,skipped:result.skipped};
  }finally{
   // Independent cleanup after an aborted import. Never touch another
   // session's staging keys, existing active rows or approved records.
   await clean();
  }
 }
 async function measureUsage(){active();return transaction(db,[rows,meta],'readonly',({os,guard,done})=>{let total=0,left=2;for(const name of [rows,meta]){const q=os(name).openCursor();q.onsuccess=guard(()=>{const c=q.result;if(!c){if(!--left)done(total);return;}total+=bytes(c.value).byteLength;c.continue();});}});}
 async function migrationBackup(){active();const [g,b]=await transaction(db,[meta],'readonly',({os,guard,done})=>allGets(os(meta),[globalKey,backupKey],guard,done));checkedGlobal(g);return clone(await checkedBackup(g,b));}
 async function legacySnapshot(){return transaction(db,[meta,memory],'readonly',({os,guard,done})=>allGets(os(meta),[globalKey,backupKey,exportReceiptKey],guard,all=>one(os(memory),vetted,guard,raw=>done({g:checkedGlobal(all[0]),backup:all[1],receipt:all[2],raw}))));}
 // A validated completed export receipt contains only exact hashes, not a
 // second copy of any draft. Download initiation alone is NOT retirement.
 async function registerLegacyExport({sha256,token,approvedMemory,allowed=()=>true}={}){
  assertAllowed(allowed);const t=globalTokens.get(token),prior=await legacySnapshot();if(!digest(sha256)||!t||t.epoch!==prior.g.epoch||t.revision!==prior.g.revision)throw conflict();const backup=await checkedBackup(prior.g,prior.backup);if(backup.retired||!backup.present)return false;
  const approvedSHA=await approvedHash(prior.raw);if(approvedSHA!==await approvedHash(approvedMemory))throw conflict();assertAllowed(allowed);
  const receipt={sha256,epoch:t.epoch,revision:t.revision,approvedSHA,legacySHA:prior.g.legacySHA};
  return transaction(db,[meta,memory],'readwrite',({os,guard,done})=>allGets(os(meta),[globalKey,backupKey],guard,v=>one(os(memory),vetted,guard,raw=>{
   assertAllowed(allowed);if(!same(v[0],prior.g)||!same(v[1],prior.backup)||!same(raw,prior.raw))throw conflict();os(meta).put(receipt,exportReceiptKey);one(os(meta),exportReceiptKey,guard,r=>{if(!same(r,receipt))throw invalid('備份回執讀回不符。');done(true);});
  })));
 }
 async function retireLegacyAfterReadback({sha256,token,allowed=()=>true}={}){
  assertAllowed(allowed);const t=globalTokens.get(token),prior=await legacySnapshot(),backup=await checkedBackup(prior.g,prior.backup),receipt=prior.receipt;
  if(!backup.present||backup.retired||!receipt||!digest(sha256)||receipt.sha256!==sha256||!t||t.epoch!==prior.g.epoch||t.revision!==prior.g.revision||receipt.epoch!==t.epoch||receipt.revision!==t.revision||receipt.legacySHA!==prior.g.legacySHA||receipt.approvedSHA!==await approvedHash(prior.raw))return false;
  const stripped=approvedRoot(prior.raw),retired={present:true,retired:true,sha:backup.sha,bytes:backup.bytes,verifiedBackupSHA:sha256};assertAllowed(allowed);
  const saved=await transaction(db,[meta,memory],'readwrite',({os,guard,done})=>allGets(os(meta),[globalKey,backupKey,exportReceiptKey],guard,v=>one(os(memory),vetted,guard,raw=>{
   assertAllowed(allowed);if(!same(v[0],prior.g)||!same(v[1],prior.backup)||!same(v[2],receipt)||!same(raw,prior.raw))throw conflict();
   // Only the duplicate legacy drafts and rollback text retire. Approved
   // fields, revision, existing tombstones and active indexed rows remain.
   if(raw!==undefined)os(memory).put(stripped,vetted);os(meta).put(retired,backupKey);os(meta).delete(exportReceiptKey);
   allGets(os(meta),[backupKey,exportReceiptKey],guard,r=>one(os(memory),vetted,guard,m=>{assertAllowed(allowed);if(!same(r[0],retired)||r[1]!==undefined||!same(m,stripped))throw invalid('舊版備份退役讀回不符。');done(true);}));
  })));
  const check=await legacySnapshot();if(!same(check.backup,retired)||!same(check.raw,stripped)||check.receipt!==undefined)throw conflict();return saved;
 }
 return Object.freeze({readScope,get,countScope,listScopes,readStatus,measureUsage,append,change,editBatch,clearScope,clearAll,recycleAll:(token,options)=>clearAll(token,{...options,recycle:true}),importDrafts,migrationBackup,registerLegacyExport,retireLegacyAfterReadback,close:()=>{closed=true;db.close();}});
}

// A single valid JSON backup with independently hashed, bounded draft chunks.
// Source-only drafts are never passed through approved-memory import. The
// v1 core payload retains its existing complete validation/approval contract.
import {createPortableBackup,readPortableBackup,portableBackupLimit,authorizePortableMemory} from './local-portable-backup.mjs';
import {legacyIndexedDraftSnapshot,indexedDraftBatch} from './indexed-draft-store.mjs';
export {authorizePortableMemory};
export const indexedPortableSchema='paperflow-local-portable-v2';
const encoder=new TextEncoder(),zero='0'.repeat(64),chunkLimit=8*1024*1024,headerLimit=portableBackupLimit+1024*1024;
const error=message=>new DOMException(message,'DataError'),cancel=()=>new DOMException('備份操作已取消。','AbortError');
const sha=async x=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',encoder.encode(x))),v=>v.toString(16).padStart(2,'0')).join('');
const digest=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x),integer=x=>Number.isSafeInteger(x)&&x>=0;
const exactKeys=(x,keys)=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).length===keys.length&&keys.every(k=>Object.hasOwn(x,k));
const current=allowed=>{if(typeof allowed!=='function'||allowed()!==true)throw cancel();};
const sameVersion=(a,b)=>a.epoch===b.epoch&&a.revision===b.revision&&a.clearBarrier===b.clearBarrier;
export function approvedPortableMemoryOnly(memory){
 if(memory===null||memory===undefined)return null;
 const {draftsCleared:ignoredDraftBarrier,recycle:oldRecycle,...base}=memory,{drafts:ignoredDrafts,...data}=base.data??{};
 const recycle=(oldRecycle??[]).filter(x=>x.kind!=='local-draft');
 return {...base,data,...(recycle.length?{recycle}:{})};
}
function draftFree(memory){return memory===null||memory&&memory.data&&memory.data.drafts===undefined&&memory.draftsCleared===undefined&&!memory.recycle?.some(x=>x.kind==='local-draft');}
async function record(sequence,kind,payload,previous){
 const sha256=await sha(JSON.stringify([sequence,kind,previous,payload]));return {sequence,kind,payload,previous,sha256};
}
async function checkedRecord(x,sequence,previous){
 if(!exactKeys(x,['sequence','kind','payload','previous','sha256'])||x.sequence!==sequence||x.previous!==previous||!digest(x.sha256)||typeof x.kind!=='string'||await sha(JSON.stringify([x.sequence,x.kind,x.previous,x.payload]))!==x.sha256)throw error('備份區段完整性驗證失敗。');return x;
}
export async function createPortableBackupV2({store,history,memory,publicLearned={},build=null,allowed=()=>true}={}){
 current(allowed);if(!store?.readStatus||!store?.listScopes||!store?.readScope)throw error('本機草稿資料庫尚未就緒。');
 const status=await store.readStatus(),snapshot=status.token,core=JSON.parse(await createPortableBackup({history,memory:approvedPortableMemoryOnly(memory),publicLearned,build}));
 current(allowed);const parts=[];let previous=zero,sequence=0,scopeCount=0,rowCount=0;
 async function write(kind,payload,terminal=false){
  current(allowed);const x=await record(sequence,kind,payload,previous),text=(sequence===0?'[':',')+JSON.stringify(x)+(terminal?']':'')+'\n';if(encoder.encode(text).byteLength>(sequence===0?headerLimit:chunkLimit))throw error('備份單一區段超出容量。');parts.push(text);previous=x.sha256;sequence++;current(allowed);
 }
 await write('header',{schema:indexedPortableSchema,core,global:{clearBarrier:snapshot.clearBarrier,legacyCleared:snapshot.legacyCleared===true}});
 let after=null;
 do{
  const listed=await store.listScopes({after,token:snapshot});current(allowed);
  for(const item of listed.scopes){
   const [scope,profile,area]=JSON.parse(item.scopeKey);await write('scope',{scopeKey:item.scopeKey,clearBarrier:item.clearBarrier});scopeCount++;
   let cursor=null,token=null;
   do{
    const p=await store.readScope({scope,profile,area},{after:cursor,token});if(p.token.revision!==item.revision||p.token.epoch!==snapshot.epoch||p.token.clearBarrier!==item.clearBarrier)throw error('備份期間草稿已變更，請重新備份。');
    if(p.rows.length){await write('rows',{scopeKey:item.scopeKey,rows:p.rows});rowCount+=p.rows.length;}cursor=p.next;token=p.token;
   }while(cursor!==null);
  }
  after=listed.next;
 }while(after!==null);
 const final=await store.readStatus();if(!sameVersion(snapshot,final.token)||rowCount!==Object.values(status.counts).reduce((a,b)=>a+b,0))throw error('備份期間草稿已變更，請重新備份。');
 await write('end',{scopes:scopeCount,rows:rowCount},true);current(allowed);
 return {blob:new Blob(parts,{type:'application/json'}),rows:rowCount,scopes:scopeCount,sha256:previous,token:snapshot};
}
// Read only one signed line at a time. Header retains the legacy non-draft
// bound, while each draft block has a separate byte bound and unlimited total.
async function* jsonLines(file,allowed){
 const reader=file.stream().getReader(),decoder=new TextDecoder('utf-8',{fatal:true});let buffer='',lines=0,done=false;
 try{for(;;){current(allowed);const q=await reader.read();current(allowed);if(q.done){buffer+=decoder.decode();done=true;}else buffer+=decoder.decode(q.value,{stream:true});
  let end;while((end=buffer.indexOf('\n'))>=0){const line=buffer.slice(0,end).replace(/\r$/u,'');buffer=buffer.slice(end+1);if(encoder.encode(line).length>(lines===0?headerLimit:chunkLimit))throw error('備份單一區段超出容量。');lines++;yield line;}
  if(buffer.length>(lines===0?headerLimit:chunkLimit))throw error('備份單一區段超出容量。');
  if(done){if(buffer){if(encoder.encode(buffer).length>(lines===0?headerLimit:chunkLimit))throw error('備份單一區段超出容量。');yield buffer;}break;}
 }}finally{if(!done)try{await reader.cancel();}catch{}reader.releaseLock();}
}
function parseLine(line,first){const text=line.trim();if(first?!text.startsWith('['):!text.startsWith(','))throw error('備份JSON區段分隔不符。');const terminal=text.endsWith(']');return {terminal,record:JSON.parse(text.slice(1,terminal?-1:undefined))};}
export async function openPortableBackupV2(input,{allowed=()=>true}={}){
 current(allowed);const file=typeof input==='string'?new Blob([input],{type:'application/json'}):input;
 if(!file||typeof file.stream!=='function'||!integer(file.size)||file.size<8)throw error('備份檔案不符。');
 const prefix=(await file.slice(0,64).text()).trimStart();current(allowed);
 if(prefix.startsWith('{')){
  if(file.size>portableBackupLimit)throw error('舊版備份內容超出容量。');const decoded=await readPortableBackup(await file.text()),snapshot=await legacyIndexedDraftSnapshot(decoded.memory);current(allowed);let started=false;
  const drafts={async *[Symbol.asyncIterator](){if(started)throw error('備份草稿已讀取。');started=true;let count=0;for(const s of snapshot.scopes){current(allowed);yield {type:'scope',scopeKey:s.scopeKey,clearBarrier:s.clearBarrier};for(let i=0;i<s.rows.length;i+=indexedDraftBatch){current(allowed);const rows=s.rows.slice(i,i+indexedDraftBatch);count+=rows.length;yield {type:'rows',scopeKey:s.scopeKey,rows};}}current(allowed);yield {type:'end',scopes:snapshot.scopes.length,rows:count,global:snapshot.global};}};
  return {version:1,core:{...decoded,memory:approvedPortableMemoryOnly(decoded.memory)},drafts,cancel:async()=>{started=true;}};
 }
 if(!prefix.startsWith('['))throw error('備份檔案格式不符。');
 const iterator=jsonLines(file,allowed)[Symbol.asyncIterator]();let header;
 try{const first=await iterator.next();if(first.done)throw error('備份檔案未完整。');const parsed=parseLine(first.value,true);if(parsed.terminal)throw error('備份檔案未完整。');header=await checkedRecord(parsed.record,0,zero);
  if(header.kind!=='header'||!exactKeys(header.payload,['schema','core','global'])||header.payload.schema!==indexedPortableSchema||!exactKeys(header.payload.global,['clearBarrier','legacyCleared'])||!integer(header.payload.global.clearBarrier)||typeof header.payload.global.legacyCleared!=='boolean')throw error('備份版本或刪除標記不符。');
  const core=await readPortableBackup(JSON.stringify(header.payload.core));if(!draftFree(core.memory))throw error('備份核准層不應包含草稿資料。');current(allowed);let started=false,verifiedSHA=null;
  const drafts={async *[Symbol.asyncIterator](){if(started)throw error('備份草稿已讀取。');started=true;let previous=header.sha256,sequence=1,lastScope='',seenRows=0,seenScopes=0,ended=false;
   try{for(;;){current(allowed);const line=await iterator.next();if(line.done)break;if(ended)throw error('備份檔案有多餘內容。');const {terminal,record:raw}=parseLine(line.value,false),x=await checkedRecord(raw,sequence++,previous);previous=x.sha256;current(allowed);
    if(x.kind==='scope'&&!terminal){if(!exactKeys(x.payload,['scopeKey','clearBarrier'])||typeof x.payload.scopeKey!=='string'||x.payload.scopeKey<=lastScope||!integer(x.payload.clearBarrier))throw error('備份草稿用語範圍不符。');lastScope=x.payload.scopeKey;seenScopes++;yield {type:'scope',...x.payload};}
    else if(x.kind==='rows'&&!terminal){if(!exactKeys(x.payload,['scopeKey','rows'])||!lastScope||x.payload.scopeKey!==lastScope||!Array.isArray(x.payload.rows)||!x.payload.rows.length||x.payload.rows.length>indexedDraftBatch)throw error('備份草稿批次不符。');seenRows+=x.payload.rows.length;yield {type:'rows',...x.payload};}
    else if(x.kind==='end'&&terminal){if(!exactKeys(x.payload,['scopes','rows'])||x.payload.scopes!==seenScopes||x.payload.rows!==seenRows)throw error('備份草稿總數不符。');ended=true;}
    else throw error('備份草稿區段不符。');
   }if(!ended)throw error('備份檔案未完整結束。');current(allowed);verifiedSHA=previous;yield {type:'end',scopes:seenScopes,rows:seenRows,global:header.payload.global};}finally{await iterator.return();}
  }};
  return {version:2,core,drafts,verifiedSHA:()=>verifiedSHA,cancel:async()=>{started=true;await iterator.return();}};
 }catch(e){await iterator.return();throw e;}
}

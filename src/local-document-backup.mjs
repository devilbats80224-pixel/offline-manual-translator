import {readReceipt} from './workspace.mjs';
import {historyVisualArchiveDTO} from './document-history.mjs';
import {repairNotes} from './region-repair.mjs';
import {readCorrections} from './translation-memory.mjs';

export const localBackupFiles=Object.freeze({marker:'paperflow-local-backup-v1.json',slots:['paperflow-data-a.v1.json','paperflow-data-b.v1.json']});
const schema='paperflow-local-backup-v1', cap=48*1024*1024;
const id=x=>typeof x==='string'&&/^[0-9a-f]{64}$/u.test(x);
const folderId=x=>typeof x==='string'&&/^[a-f0-9-]{36}$/u.test(x);
const int=x=>Number.isSafeInteger(x)&&x>=0;
const string=(x,n)=>typeof x==='string'&&x.length<=n;
const check=(predicate,message)=>{if(!predicate)throw new DOMException(message,'DataError');};
const boxes=x=>Array.isArray(x)&&x.length===4&&x.every(Number.isFinite);
const states=['adjusted','decoration-aligned','decoration-tail-trimmed','image-caption','ocr-image-text-replaced','image-text-replaced','not-visible'];
export function backupDocumentDTO(r){
 check(r?.state==='saved'&&['approved','draft'].includes(r.status)&&id(r.key)&&id(r.fileDigest)&&id(r.recipe)&&string(r.name,512)&&['pdf','docx','pptx','xlsx','txt'].includes(r.type)&&int(r.createdAt)&&int(r.updatedAt)&&Array.isArray(r.body)&&Array.isArray(r.images)&&Array.isArray(r.layout)&&r.layout.length<=100000, '備份只接受已驗證的文件紀錄。');
 const body=readReceipt(r.body.map(q=>({...q,lines:q.result.map(()=>'' )}))).map(({lines,...x})=>x);
 const images=readReceipt(r.images);
 const repairs=repairNotes(r.repairs??[],Math.max(body.length,images.length));
 check(body.length+images.length>0,'備份不接受空白紀錄。');
 const flagged=[...body,...images].some(q=>q.review||q.caution||q.unresolved?.some(Boolean)||[q.imageReview?.uncertain,q.imageReview?.untranslated,q.imageReview?.unplaced,q.imageReview?.deferred].some(x=>x>0));
 const layout=r.layout.map(q=>{
  check(q&&string(q.state,1024),'無效的排版紀錄。');
  const out={state:q.state};
  for(const k of ['page','line','index','sourceWidth','translatedWidth','capacity','actual','limit','lineCount','fontSize','fontPoints','fontPercent','ratio','width','usedLines','originalLines','linesAtOriginalSize'])if(Number.isFinite(q[k]))out[k]=q[k];
  for(const k of ['kind','reason','location','translation','identifier'])if(string(q[k],1024))out[k]=q[k];
  for(const k of ['box','sourceBox','anchor'])if(boxes(q[k]))out[k]=[...q[k]];
  if(q.anchor&&!Array.isArray(q.anchor)&&Number.isFinite(q.anchor.x)&&Number.isFinite(q.anchor.y))out.anchor={x:q.anchor.x,y:q.anchor.y};
  if(Array.isArray(q.boxes)&&q.boxes.length<=300&&q.boxes.every(boxes))out.boxes=q.boxes.map(x=>[...x]);
  if(Array.isArray(q.renderedLines)&&q.renderedLines.length<=300&&q.renderedLines.every(x=>string(x,3000)))out.renderedLines=[...q.renderedLines];
  return out;
 });
 const exportMeta={type:r.type,requiresOriginal:true};
 const status=r.status==='approved'&&!flagged&&!r.exportMeta?.warningCount&&layout.every(q=>states.includes(q.state))?'approved':'draft';
 for(const k of ['pageCount','sectionCount','ocrSectionCount','warningCount','lastPage'])if(int(r.exportMeta?.[k]))exportMeta[k]=r.exportMeta[k];
 const {key,fileDigest,recipe,name,type,createdAt,updatedAt}=r;
 const visualPages=historyVisualArchiveDTO(r.visualPages,r);
 return {key,fileDigest,recipe,name,type,createdAt,updatedAt,state:'saved',status,body,images,repairs,layout,exportMeta,...(visualPages.length?{visualPages}:{})};
}
function termsDTO(t){
 if(t===null)return null;
 check(t?.version===1&&int(t.revision)&&t.cleared===false,'只接受既有已驗證術語資料。');
 const parse=(n,size,empty)=>{
  const raw=t.data?.[n];check(string(raw,size),'術語備份格式不符。');return raw?JSON.parse(raw):empty;
 };
 const c=parse('corrections',2_000_000,{schema:'paperflow-corrections-v1',items:[]}),a=parse('automatic',2_000_000,{version:1,rows:[]}),g=parse('glossary',110_000,null);
 const reviewed=c?.reviewedSlots===undefined?[]:c.reviewedSlots;
 check(c?.schema==='paperflow-corrections-v1'&&Array.isArray(c.items)&&Array.isArray(reviewed)&&c.items.length+reviewed.length<=500&&
  c.items.every(x=>x?.association===undefined&&string(x?.scope,256)&&string(x.source,4000)&&string(x.translation,5000)&&x.source&&x.translation),
  '人工已驗證術語格式不符。');
 let reviewedSlots=[];
 try{if(reviewed.length)reviewedSlots=readCorrections(JSON.stringify({schema:c.schema,items:[],reviewedSlots:reviewed}),{contextual:'transport-only'});}
 catch{check(false,'原文件位置修正格式不符。');}
 check(a.version===1&&Array.isArray(a.rows)&&a.rows.length<=5000&&unique(a.rows.map(x=>x?.key))&&a.rows.every(x=>x.blocked===true||string(x.translation,5000)&&x.translation),'已驗證自動詞句格式不符。');
 check(g===null||['auto','fab','litho'].includes(g.preset)&&string(g.terms,100000)&&g.terms.split('\n').length<=2000,'本機詞庫格式不符。');
 return {version:1,revision:t.revision,cleared:false,data:{
  corrections:JSON.stringify({schema:c.schema,items:c.items.map(({scope,source,translation})=>({scope,source,translation})),...(reviewedSlots.length?{reviewedSlots}:{})}),
  automatic:JSON.stringify({version:1,rows:a.rows.map(({key,translation,blocked})=>blocked===true?{key,blocked:true}:{key,translation})}),
  glossary:g?JSON.stringify({preset:g.preset,terms:g.terms}):'',
 }};
}
function unique(data){return Array.isArray(data)&&data.every(id)&&new Set(data).size===data.length;}
function stateDTO(x){
 check(x&&int(x.epoch)&&Array.isArray(x.documents)&&x.documents.length<=20000,'文件備份格式不符。');
 const documents=x.documents.map(backupDocumentDTO);
 check(unique(documents.map(d=>d.key)),'不接受重複文件鍵。');
 return {epoch:x.epoch,documents,terms:termsDTO(x.terms??null)};
}
const json=JSON.stringify;
const textEncoder=new TextEncoder();
const digest=async x=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',textEncoder.encode(x))),y=>y.toString(16).padStart(2,'0')).join('');
export const backupTermsDigest=record=>digest(json(termsDTO(record)));
const encode=async(type,value)=>{
 const payload=json(value);
 check(textEncoder.encode(payload).length<cap,'備份已超過單份快照容量；保留上次成功資料。');
 const envelope=json({schema,type,payload,sha256:await digest(payload)});
 check(textEncoder.encode(envelope).length<cap+1024,'備份已超過單份快照容量；保留上次成功資料。');
 return envelope;
};
async function decode(type,raw){
 check(string(raw,cap+1024)&&textEncoder.encode(raw).length<cap+1024,'備份內容太大。');
 const e=JSON.parse(raw);
 check(e?.schema===schema&&e.type===type&&string(e.payload,cap)&&id(e.sha256)&&await digest(e.payload)===e.sha256,'備份驗證失敗。');
 return JSON.parse(e.payload);
}
const missing=e=>e?.name==='NotFoundError';
async function byName(d,n){try{return await d.getFileHandle(n);}catch(e){if(missing(e))return null;throw e;}}
async function readHandle(h){
 const f=await h.getFile();check(f.size<cap+1024,'備份檔案太大。');return f.text();
}
async function writeReadBack(d,n,value){
 const h=await d.getFileHandle(n,{create:true});
 const w=await h.createWritable({keepExistingData:false});
 try{await w.write(value);await w.close();}catch(e){try{await w.abort();}catch{}throw e;}
 check(await readHandle(h)===value,'本機備份寫入後讀回不一致。');
}
function barrierDTO(b){
 check(b&&folderId(b.folderId)&&int(b.epoch)&&int(b.termFloor)&&unique(b.removed),'備份刪除記錄無效，已停止還原。');
 const recoverable=b.recoverable??[];check(unique(recoverable)&&recoverable.every(k=>b.removed.includes(k)),'備份回收屏障無效。');
 return {...b,recoverable};
}
// The deletion barrier is separate from both alternating snapshots. If it is
// lost or corrupt, restoration fails closed, rather than restoring deleted work.
export function makeLocalBackup({directory,lock}={}){
 if(!directory||directory.kind!=='directory')throw TypeError('需先明確選取本機備份資料夾。');
 const serialize=lock??(globalThis.navigator?.locks?(fn=>navigator.locks.request('paperflow-local-backup-v1',fn)):null);
 if(typeof serialize!=='function')throw new DOMException('此瀏覽器不支援安全的資料夾備份。','NotSupportedError');
 const marker=localBackupFiles.marker, names=localBackupFiles.slots;
 async function permission(mode){
  if(typeof directory.queryPermission==='function'&&await directory.queryPermission({mode})!=='granted')
   throw new DOMException('備份資料夾權限已失效，請手動重新選取。','NotAllowedError');
 }
 async function readBarrier(){
  const h=await byName(directory,marker);
  check(h,'找不到備份刪除記錄，已停止還原。');
  return barrierDTO(await decode('barrier',await readHandle(h)));
 }
 async function slots(){
  const list=[];
  for(const [i,n] of names.entries()){
   const h=await byName(directory,n);
   if(!h)continue;
   try{
    const v=await decode('snapshot',await readHandle(h));
    check(int(v.sequence)&&v.sequence>0,'備份序號無效。');
    list.push({i,sequence:v.sequence,savedAt:int(v.savedAt)?v.savedAt:null,state:stateDTO(v.state)});
   }catch(e){if(e?.name==='NotAllowedError')throw e;}
  }
  return list.sort((a,b)=>b.sequence-a.sequence);
 }
 function visible(state,b){
  return {epoch:b.epoch,documents:state&&state.epoch===b.epoch?state.documents.filter(x=>!b.removed.includes(x.key)):[],
   terms:state?.terms&&state.terms.revision>b.termFloor?state.terms:null};
 }
 return {
  initialize:()=>serialize(async()=>{
   await permission('readwrite');
   if(await byName(directory,marker)){await readBarrier();return false;}
   for(const n of names)check(!await byName(directory,n),'這個資料夾可能有受損備份，請另選空資料夾。');
   await writeReadBack(directory,marker,await encode('barrier',{folderId:crypto.randomUUID(),epoch:0,termFloor:0,removed:[]}));
   return true;
  }),
  load:()=>serialize(async()=>{
   await permission('read');
   const b=await readBarrier(), list=await slots();
   if(!list.length&&((await byName(directory,names[0]))||(await byName(directory,names[1]))))throw new DOMException('找不到完整備份版本。','DataError');
   const latest=list[0];
   const s=visible(latest?.state,b);
   return {...s,folderId:b.folderId,termFloor:b.termFloor,removed:[...b.removed],...(b.recoverable.length?{recoverable:[...b.recoverable]}:{}),sequence:latest?.sequence??0,savedAt:latest?.savedAt??null};
  }),
  save:(input,{includeDrafts=false}={})=>serialize(async()=>{
   await permission('readwrite');
   const b=await readBarrier(), clean=stateDTO(input);
   check(clean.epoch===b.epoch,'備份已清除，拒絕寫入舊資料。');
   check(includeDrafts===true||clean.documents.every(d=>d.status==='approved'),'尚未同意在本機資料夾備份待校對草稿。');
   const list=await slots(), latest=list[0];
   const sequence=(latest?.sequence??0)+1;
   check(int(sequence),'備份序號超過上限。');
   const state=visible(clean,b), prior=visible(latest?.state,b);
   // An interrupted update or an older tab cannot evict the last good record.
   const docs=new Map(prior.documents.map(r=>[r.key,r]));
   for(const r of state.documents){
    const old=docs.get(r.key);
    check(!old||old.fileDigest===r.fileDigest&&old.recipe===r.recipe,'本機備份文件身分不符。');
    if(!old||old.updatedAt<r.updatedAt)docs.set(r.key,r);
   }
   check(docs.size<=20000,'備份已超過單份快照容量；保留上次成功資料。');
   state.documents=[...docs.values()];
   if((prior.terms?.revision??0)>(state.terms?.revision??0))state.terms=prior.terms;
   const n=names[latest?.i===0?1:0];
   await writeReadBack(directory,n,await encode('snapshot',{sequence,savedAt:Date.now(),state}));
   return {sequence,documents:state.documents.length,terms:!!state.terms};
  }),
  applyDeletion:({epoch,keys=[],clearDocuments=false,termRevision}={})=>serialize(async()=>{
   await permission('readwrite');
   const b=await readBarrier();
   check(epoch===b.epoch&&unique(keys)&&(termRevision===undefined||int(termRevision)),'刪除記錄版本不符。');
   const next={folderId:b.folderId,epoch:b.epoch+(clearDocuments?1:0),termFloor:Math.max(b.termFloor,termRevision??0),
    removed:[...new Set([...b.removed,...keys])]};
   const recoverable=clearDocuments?[]:b.recoverable.filter(k=>!keys.includes(k));if(recoverable.length)next.recoverable=recoverable;
   check(int(next.epoch),'刪除版本超過上限。');
   await writeReadBack(directory,marker,await encode('barrier',next));
   return next;
  }),
  applyRecycleDeletion:({epoch,keys=[]}={})=>serialize(async()=>{
   await permission('readwrite');const b=await readBarrier();check(epoch===b.epoch&&unique(keys),'回收屏障版本不符。');
   // A pre-existing hard/legacy deletion is never converted to recoverable.
   const recoverable=[...new Set([...b.recoverable,...keys.filter(k=>!b.removed.includes(k))])];
   const next={folderId:b.folderId,epoch:b.epoch,termFloor:b.termFloor,removed:[...new Set([...b.removed,...keys])],...(recoverable.length?{recoverable}:{})};
   await writeReadBack(directory,marker,await encode('barrier',next));return next;
  }),
  applyRecycleRestore:({epoch,documents=[],includeDrafts=false}={})=>serialize(async()=>{
   await permission('readwrite');const b=await readBarrier();check(epoch===b.epoch&&Array.isArray(documents)&&documents.length>0,'還原屏障版本不符。');
   const restored=documents.map(backupDocumentDTO),keys=restored.map(x=>x.key);check(unique(keys)&&keys.every(k=>!b.removed.includes(k)||b.recoverable.includes(k)),'舊備份已永久刪除這筆資料，拒絕復活。');
   check(includeDrafts||restored.every(x=>x.status==='approved'),'尚未同意備份待校對草稿。');
   const list=await slots(),latest=list[0],prior=visible(latest?.state,b),docs=new Map(prior.documents.map(r=>[r.key,r]));
   for(const r of restored){const old=docs.get(r.key);check(!old||(old.fileDigest===r.fileDigest&&old.recipe===r.recipe&&old.updatedAt<=r.updatedAt&&(old.updatedAt<r.updatedAt||json(old)===json(r))),'備份已有不同或更新的譯稿，未覆寫。');docs.set(r.key,r);}
   check(docs.size<=20000,'備份已超過容量。');
   // Write and verify the exact new snapshot before releasing the soft-deletion
   // barrier. A crash between writes remains hidden, so no old row resurfaces.
   const state={epoch:b.epoch,documents:[...docs.values()],terms:prior.terms},sequence=(latest?.sequence??0)+1;
   check(int(sequence),'備份序號超過上限。');
   await writeReadBack(directory,names[latest?.i===0?1:0],await encode('snapshot',{sequence,savedAt:Date.now(),state}));
   const recoverable=b.recoverable.filter(k=>!keys.includes(k));const next={folderId:b.folderId,epoch:b.epoch,termFloor:b.termFloor,removed:b.removed.filter(k=>!keys.includes(k)),...(recoverable.length?{recoverable}:{})};
   await writeReadBack(directory,marker,await encode('barrier',next));return {sequence,keys};
  }),
 };
}

const handleDbName='paperflow-local-backup-consent-v1';
// Only the browser's capability handle is retained. It never stores a path,
// content or a password. Clearing site data removes this pointer, not the
// folder files: the user can reselect the same folder once to restore.
export async function openBackupFolderPreference({indexedDB=globalThis.indexedDB}={}){
 if(!indexedDB)throw new DOMException('瀏覽器無法記住備份資料夾。','NotSupportedError');
 const q=indexedDB.open(handleDbName,1);
 q.onupgradeneeded=()=>q.result.createObjectStore('folder');
 const db=await new Promise((resolve,reject)=>{q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error);});
 db.onversionchange=()=>db.close();
 function access(mode,action){
  return new Promise((resolve,reject)=>{
   const t=db.transaction('folder',mode),r=action(t.objectStore('folder'));
   t.oncomplete=()=>resolve(r.result);
   t.onabort=()=>reject(t.error??r.error??new DOMException('無法記住備份資料夾。','AbortError'));
  });
 }
 return {
  async remembered(){
   const record=await access('readonly',s=>s.get('preferred'));
   const directory=record?.directory??record;
   return directory?.kind==='directory'?directory:null;
  },
  async rememberedFolderId(){
   const stored=await access('readonly',s=>s.get('preferred'));
   return folderId(stored?.folderId)?stored.folderId:null;
  },
  remember:(directory,id)=>{
   if(directory?.kind!=='directory')throw TypeError('請先選取資料夾。');
   return access('readwrite',s=>s.put(folderId(id)?{directory,folderId:id}:directory,'preferred'));
  },
  forget:()=>access('readwrite',s=>s.delete('preferred')),
  close:()=>db.close(),
 };
}
// The only picker/permission prompt is an explicit user-gesture action.
// Automatic saves only use queryPermission and fail informatively if revoked.
export async function chooseLocalBackupDirectory({picker=globalThis.showDirectoryPicker}={}){
 if(typeof picker!=='function')throw new DOMException('此裝置未提供本機資料夾備份功能。','NotSupportedError');
 return picker.call(globalThis,{id:'paperflow-local-backup',mode:'readwrite'});
}

export async function flushFolderRemovals(history,backup,state){
 const pending=await history.pendingFolderRemovals();
 const selected=pending.filter(x=>x.folderId===state.folderId);
 if(!selected.length)return state;
 const keys=selected.flatMap(x=>x.keys);
 if(keys.some(k=>!state.removed.includes(k)||(state.recoverable??[]).includes(k)))await backup.applyDeletion({epoch:state.epoch,keys});
 const verified=await backup.load();
 check(verified.folderId===state.folderId&&keys.every(k=>verified.removed.includes(k)&&!(verified.recoverable??[]).includes(k)),'無法確認備份資料夾已永久移除紀錄。');
 await history.confirmFolderRemovals(state.folderId,keys);
 return verified;
}

// Trash data stays in the local browser. The connected backup remembers only
// which active identity may be explicitly restored, never the trash payload.
export async function flushFolderRecycleChanges(history,backup,state,{includeDrafts=false}={}){
 state=await flushFolderRemovals(history,backup,state);
 const soft=(await history?.pendingFolderRecycleRemovals?.()??[]).filter(x=>x.folderId===state.folderId).flatMap(x=>x.keys);
 if(soft.length){
  await backup.applyRecycleDeletion({epoch:state.epoch,keys:soft});const checked=await backup.load();
  check(checked.folderId===state.folderId&&soft.every(k=>checked.removed.includes(k)),'無法確認備份回收屏障。');
  await history.confirmFolderRecycleRemovals(state.folderId,soft);state=checked;
 }
 const keys=(await history?.pendingFolderRestores?.()??[]).filter(x=>x.folderId===state.folderId).flatMap(x=>x.keys);
 if(keys.length){
  const wanted=new Set(keys),docs=(await history.exportForBackup({includeDrafts})).filter(x=>wanted.has(x.key));
  if(docs.length){const restored=await backup.applyRecycleRestore({epoch:state.epoch,documents:docs,includeDrafts});const checked=await backup.load();
   check(checked.folderId===state.folderId&&restored.keys.every(k=>checked.documents.some(d=>d.key===k)&&!checked.removed.includes(k)),'無法確認原備份還原結果。');
   await history.confirmFolderRestores(state.folderId,restored.keys);state=checked;
  }
 }
 return state;
}

export function selectBackupRestore(inventory,current,{acknowledged,keys=[],includeTerms=false}={}){
 check(acknowledged===true&&unique(keys)&&inventory?.folderId===current?.folderId&&inventory.sequence===current.sequence&&inventory.epoch===current.epoch&&inventory.termFloor===current.termFloor&&json(inventory.removed)===json(current.removed)&&json(inventory.recoverable??[])===json(current.recoverable??[]),'請重新核對備份清單再還原。');
 const allowed=new Set(inventory.documents.map(d=>d.key));
 check(keys.every(k=>allowed.has(k)),'請只選清單中明確要還原的文件。');
 const want=new Set(keys);
 return {documents:current.documents.filter(d=>want.has(d.key)),terms:includeTerms===true?current.terms:null};
}

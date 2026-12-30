import {projectOrdinaryArchiveBody,readOrdinaryArchiveBodyForStore,readOrdinaryArchiveProjectedGroups,ordinaryArchiveFrameRowMatches} from './ordinary-archive-body.mjs';
import {historyAssociationEvidence,historyAssociationTargetsMatch,liveWholeHistoryEvidenceCurrent} from './translation-time-association.mjs';
import {packRepeat,inflateRepeat,repeatKey} from './repeat-cache.mjs';
import {readReceipt} from './workspace.mjs';
import {completedVisualFrameGeometry,completedVisualFrameReadingStamp,validateCompletedVisualFrameRecord} from './reviewed-results-pack.mjs';
import {boundedSourceSHA256} from './bounded-source-sha.mjs';
import {repairNotes} from './region-repair.mjs';
export const documentHistoryName='paperflow-document-history-v1',legacyDocumentHistoryKey=repeatKey;
const id=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x);
const simple=(x,n)=>typeof x==='string'&&x.length<=n;
const number=x=>typeof x==='number'&&Number.isFinite(x);
const box=x=>Array.isArray(x)&&x.length===4&&x.every(number);
const flags=r=>[...r.body,...r.images].some(q=>q.review||q.caution||q.unresolved?.some(Boolean)||[q.imageReview?.uncertain,q.imageReview?.untranslated,q.imageReview?.unplaced].some(x=>x>0));
function layoutDTO(raw=[]){
 if(!Array.isArray(raw)||raw.length>100000)throw TypeError('不支援的排版紀錄。');
 return raw.map(r=>{
  if(!r||Array.isArray(r)||typeof r!=='object')throw TypeError('不支援的排版項目。');
  const out={};
  for(const k of ['page','line','index','sourceWidth','translatedWidth','capacity','actual','limit','lineCount','fontSize','fontPoints','fontPercent','ratio','width','usedLines','originalLines','linesAtOriginalSize','uncertain','untranslated','unplaced'])if(number(r[k]))out[k]=r[k];
  for(const k of ['state','reason','location','kind','status','blocker','translation','identifier'])if(simple(r[k],1024))out[k]=r[k];
  for(const k of ['box','sourceBox','anchor'])if(box(r[k]))out[k]=[...r[k]];
  if(Array.isArray(r.boxes)&&r.boxes.length<=300&&r.boxes.every(box))out.boxes=r.boxes.map(x=>[...x]);
  if(r.anchor&&!Array.isArray(r.anchor)&&number(r.anchor.x)&&number(r.anchor.y))out.anchor={x:r.anchor.x,y:r.anchor.y};
  if(Array.isArray(r.renderedLines)&&r.renderedLines.length<=300&&r.renderedLines.every(x=>simple(x,3000)))out.renderedLines=[...r.renderedLines];
  return out;
 });
}
function metadata(raw={},type){
 const out={type,requiresOriginal:true};
 for(const k of ['pageCount','sectionCount','ocrSectionCount','warningCount','lastPage'])if(Number.isSafeInteger(raw[k])&&raw[k]>=0)out[k]=raw[k];
 return out;
}
function legacyRecord(row){
 if(!id(row?.key)||!row.value)throw TypeError('無效舊版紀錄。');
 const body=readReceipt(row.value.body.map(q=>({...q,lines:q.result.map(()=>'' )}))).map(({lines,...rest})=>rest);
 const images=readReceipt(row.value.images);
 if(!body.length&&!images.length)throw TypeError('沒有翻譯。');
 return {key:row.key,state:'legacy',legacy:true,body,images,
  repairs:repairNotes(row.value.repairs??[],Math.max(body.length,images.length)),status:'draft',layout:[],exportMeta:{requiresOriginal:true}};
}
function savedRecord(input,at){
 if(!id(input?.key)||!id(input.fileDigest)||!id(input.recipe)||!['pdf','docx','pptx','xlsx','txt'].includes(input.type)||
    !simple(input.name,512)||!input.name||input.completed!==true||!['approved','draft'].includes(input.status))
  throw TypeError('只儲存已處理完、可識別檔案與翻譯設定的紀錄。');
 const rows=packRepeat(input.body,input.images??[],input.repairs??[]);
 if(!rows.body.length&&!rows.images.length)throw TypeError('沒有可儲存的譯文。');
 const layout=layoutDTO(input.layout),exportMeta=metadata(input.exportMeta,input.type),associationEvidence=historyAssociationEvidence(input.associationEvidence,input.fileDigest,rows.body);
 // An explicitly supplied receipt cannot be silently discarded before a
 // write. Restoring an old record is separate, as is saving without one.
 if(input.associationEvidence!=null&&(!Array.isArray(input.associationEvidence)||
   input.associationEvidence.length>0&&associationEvidence?.length!==input.associationEvidence.length))
  throw TypeError('譯文關聯紀錄格式不符。');
 return {key:input.key,fileDigest:input.fileDigest,recipe:input.recipe,name:input.name,type:input.type,
  createdAt:at,updatedAt:at,state:'saved',status:input.status==='approved'&&!flags(rows)&&!layout.some(r=>!['adjusted','decoration-aligned','decoration-tail-trimmed','image-caption','ocr-image-text-replaced','image-text-replaced','not-visible'].includes(r.state))&&!exportMeta.warningCount?'approved':'draft',
  body:rows.body,images:rows.images,repairs:rows.repairs??[],layout,exportMeta,...(associationEvidence?.length?{associationEvidence}:{})};
}
const intDate=n=>Number.isSafeInteger(n)&&n>=0;
const validRecord=r=>r?.state==='saved'&&id(r.key)&&id(r.fileDigest)&&id(r.recipe)&&Array.isArray(r.body)&&Array.isArray(r.images)&&Array.isArray(r.repairs)&&Array.isArray(r.layout)&&r.exportMeta&&[...r.body,...r.images].every(x=>x&&typeof x.label==='string'&&Array.isArray(x.result)&&x.result.every(y=>typeof y==='string'));
// Legacy history keeps body translations, not original file bytes or source
// lines. Detect this verified split reversal only when the two retained
// fragments are adjacent on the same PDF page; do not guess the original or
// turn a legitimate operating use of peroxide into a prohibition.
function historyReviewRequired(record){
 if(record?.type!=='pdf'&&record?.state!=='legacy'||!Array.isArray(record?.body))return null;
 const lead=/(?:\bwhile|\band|,)\s+eliminating\s*$/iu;
 const affirmative=/^使用\s*(?:H[2₂]O[2₂]|過氧化氫(?:\s*[(（]H[2₂]O[2₂][)）])?)\s*(?:[、，,]|和|及|與|並且?)\s*(?:減少|降低)\s*(?:有害|危害|危險)\s*(?:廢棄物|廢物)[。.]*$/iu;
 for(const page of record.body){
  if(!/^PDF 第 \d+ 頁$/u.test(page?.label??'')||!Array.isArray(page.result))continue;
  for(let i=1;i<page.result.length;i++){
   if(typeof page.result[i-1]==='string'&&typeof page.result[i]==='string'&&lead.test(page.result[i-1])&&affirmative.test(page.result[i].trim()))return 'split-peroxide-elimination';
  }
 }
 return null;
}
const summary=r=>{
 const reviewRequired=historyReviewRequired(r);
 return {key:r.key,name:r.name,type:r.type,fileDigest:r.fileDigest,recipe:r.recipe,status:r.status,
  updatedAt:r.updatedAt,sectionCount:r.body.length,ocrSectionCount:r.images.length,exportMeta:r.exportMeta,...(reviewRequired?{reviewRequired}:{})};
};
export function historyReadingDTO(r){
 if(!validRecord(r))return null;
 const meta=summary(r);
 if(meta.reviewRequired)return {...meta,sections:[],imageSections:[],layout:[]};
 const view=q=>({label:q.label,result:[...q.result],...(q.unresolved?{unresolved:[...q.unresolved]}:{})});
 return {...meta,sections:r.body.map(view),imageSections:r.images.map(view),layout:layoutDTO(r.layout)};
}
export function inflateHistory(r,identity,sections){
 if(historyReviewRequired(r)||(r?.state!=='saved'&&r?.state!=='legacy')||r.key!==identity?.key||!id(identity.fileDigest)||!id(identity.recipe)||
    r.state==='saved'&&(r.fileDigest!==identity.fileDigest||r.recipe!==identity.recipe))return null;
 return inflateRepeat(r,sections);
}
const rootKey='state',folderOutbox='folder-removals',folderSoftOutbox='folder-recycle-removals',folderRestores='folder-restorations',isFolderId=x=>typeof x==='string'&&/^[a-f0-9-]{36}$/u.test(x),initial=()=>({generation:0,legacyBlocked:false});
const check=(s,g)=>{
 if(!Number.isSafeInteger(g)||s.generation!==g)throw new DOMException('文件紀錄已清除或刪除，請重新開始這次儲存。','InvalidStateError');
};
const validRecycle=r=>r?.state==='deleted'&&r.recycle?.version===1&&intDate(r.recycle.deletedAt)&&intDate(r.recycle.deletedGeneration)&&validRecord(r.recycle.record)&&r.key===r.recycle.record.key;
async function changeFolderKeys(db,store,folderId,keys,remove=false){
 if(folderId===undefined)return;
 if(!isFolderId(folderId)||!Array.isArray(keys)||!keys.every(id))throw TypeError('備份資料夾身分不符。');
 const rows=(await db.get('meta',store))??[],previous=rows.find(x=>x.folderId===folderId),wanted=new Set(keys);
 const changed=remove?(previous?.keys??[]).filter(k=>!wanted.has(k)):[...new Set([...(previous?.keys??[]),...keys])];
 await db.put('meta',store,[...rows.filter(x=>x.folderId!==folderId),...(changed.length?[{folderId,keys:changed}]:[])]);
}
// Sparse completed page cache is part of the existing document row and
// tombstone, not an independent DB or unbounded image atlas. Base64 bytes
// stay exact; snapshots/backup DTOs never decode or rehash all PNGs.
export const visualHistoryLimits=Object.freeze({pageBytes:6*1024*1024,documentBytes:16*1024*1024,totalBytes:32*1024*1024,pagesPerDocument:24});
const archiveKeys=new Set(['schema','edition','rawBytes','recipe','page','complete','sourceOnly','automaticStore','paintAuthority','saveAuthority','placementIncomplete','geometry','width','height','bodySHA','imageSHA','beforeSHA','afterSHA','before','after','captureRecipe','packageSHA','beforeCaptureSHA','afterCaptureSHA','rows','layout','overflow','localCapture']);
const archiveHash=async bytes=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),x=>x.toString(16).padStart(2,'0')).join('');
const textBytes=s=>new TextEncoder().encode(s);
const archiveBytes=(r,projection)=>{const {before,after,...metadata}=r;return before.length+after.length+textBytes(JSON.stringify(metadata)).length+(projection?textBytes(JSON.stringify(projection)).length:0);};
const archiveTargetSHA=(row,page,projection)=>{
 const raw=row.body?.[page-1],b=projection?projectOrdinaryArchiveBody(raw,projection):raw,image=row.images?.[page-1];
 if(!b||!Array.isArray(b.result)||b.unresolved?.some(Boolean))return null;
 const imageStamp=completedVisualFrameReadingStamp(image,{image:true});
 const base=[b.label,b.result,b.unresolved??b.result.map(()=>false),b.nativeLabelReadings??[],b.nativeStepReadings??[],imageStamp];
 return imageStamp&&boundedSourceSHA256(JSON.stringify(projection?[...base,raw.result,raw.unresolved,projection]:base));
};
function archiveRecordMetadata(record,row,projection){
 if(!record||Reflect.ownKeys(record).some(k=>!archiveKeys.has(k))||row.type!=='pdf'||record.schema!=='public-draft-page-frame-v1'||record.edition!==row.fileDigest||record.recipe!==row.recipe||!Number.isSafeInteger(record.rawBytes)||record.rawBytes<1||!Number.isSafeInteger(record.page)||record.page<1||record.page>row.body.length||record.page>(row.exportMeta?.pageCount??row.body.length)||record.complete!==true||record.sourceOnly!==true||record.automaticStore!==false||record.paintAuthority!==false||record.saveAuthority!==false||record.placementIncomplete===true||(record.localCapture===true?record.packageSHA!==null:!id(record.packageSHA))||![record.captureRecipe,record.bodySHA,record.imageSHA,record.beforeSHA,record.afterSHA,record.beforeCaptureSHA,record.afterCaptureSHA].every(id)||!completedVisualFrameGeometry(record.geometry)||!Number.isSafeInteger(record.width)||!Number.isSafeInteger(record.height)||record.width<1||record.height<1||record.width*record.height>12e6||typeof record.before!=='string'||typeof record.after!=='string'||record.before.length+record.after.length>=5e6||!record.before.length||!record.after.length||record.before.length%4||record.after.length%4||record.rows!==undefined&&(!Array.isArray(record.rows)||record.rows.length>3000)||record.layout!==undefined&&(!Array.isArray(record.layout)||record.layout.length>8000)||record.overflow!==undefined&&(!Array.isArray(record.overflow)||record.overflow.length))return false;
 const base64=/^[A-Za-z0-9+/]*={0,2}$/u;
 if(!base64.test(record.before)||!base64.test(record.after)||Reflect.ownKeys(record.geometry).some(k=>!['viewBox','rotation','userUnit'].includes(k))||record.localCapture!==undefined&&typeof record.localCapture!=='boolean'||record.placementIncomplete!==undefined&&record.placementIncomplete!==false)return false;
 const seen=new Set(),ordinals=new Set(),raw=row.body[record.page-1],body=projection?projectOrdinaryArchiveBody(raw,projection):raw;if(!body||projection&&record.localCapture!==true)return false;
 for(const r of record.rows??[]){
  if(!r||Reflect.ownKeys(r).length!==5||!['rowId','source','translation','memberOrdinals','boxes'].every(k=>Object.hasOwn(r,k))||!Number.isSafeInteger(r.rowId)||seen.has(r.rowId)||!simple(r.source,500000)||!simple(r.translation,8000)||!Array.isArray(r.memberOrdinals)||!r.memberOrdinals.length||r.memberOrdinals.length>64||!r.memberOrdinals.includes(r.rowId)||r.memberOrdinals.some((i,k)=>!Number.isSafeInteger(i)||i<0||i>=body.result.length||ordinals.has(i)||k>0&&i!==r.memberOrdinals[k-1]+1)||!ordinaryArchiveFrameRowMatches(body,r)||!Array.isArray(r.boxes)||!r.boxes.length||r.boxes.length>64||r.boxes.some(b=>!box(b)||b[0]<0||b[1]<0||b[2]>record.width||b[3]>record.height||b[2]<=b[0]||b[3]<=b[1]))return false;
  seen.add(r.rowId);r.memberOrdinals.forEach(i=>ordinals.add(i));
 }
 if(readOrdinaryArchiveProjectedGroups(body)?.some(g=>!(record.rows??[]).some(r=>r.rowId===g.ordinals[0]&&ordinaryArchiveFrameRowMatches(body,r)&&JSON.stringify(r.memberOrdinals)===JSON.stringify(g.ordinals))))return false;
 for(const r of record.layout??[])if(!r||Reflect.ownKeys(r).some(k=>!['page','kind','state','source','translation','reason','previewOnly','saveVerified'].includes(k)||!['string','number','boolean'].includes(typeof r[k]))||r.page!==undefined&&r.page!==record.page||r.saveVerified===true)return false;
 return true;
}
// Portable restore transports exact sparse archives but never trusts them
// as current rendering proof; live source/page/digest admission is repeated
// when opening only the requested page.
export function historyVisualArchiveDTO(raw,row){
 if(raw===undefined)return [];
 if(!Array.isArray(raw)||raw.length>visualHistoryLimits.pagesPerDocument)throw TypeError('不支援的原位預覽紀錄。');
 const seen=new Set();let bytes=0;
 return raw.map(entry=>{
  const r=entry?.record,projection=entry?.projection,expected=r&&archiveTargetSHA(row,r.page,projection);
  if(!entry||Reflect.ownKeys(entry).length!==(projection?4:3)||!expected||entry.targetSHA!==expected||!archiveRecordMetadata(r,row,projection)||seen.has(r.page)||!Number.isSafeInteger(entry.bytes)||entry.bytes!==archiveBytes(r,projection)||entry.bytes>visualHistoryLimits.pageBytes||(bytes+=entry.bytes)>visualHistoryLimits.documentBytes)throw TypeError('原位預覽來源或容量不符。');
  seen.add(r.page);return structuredClone(entry);
 });
}
const archiveTotal=rows=>rows.reduce((n,row)=>n+(row.state==='saved'?row.visualPages??[]:row.recycle?.record?.visualPages??[]).reduce((m,e)=>m+(e.bytes??0),0),0);
function archiveSize(row){return (row?.state==='saved'?row.visualPages??[]:row?.recycle?.record?.visualPages??[]).reduce((n,e)=>n+(e.bytes??0),0);}
function changeArchiveBytes(s,oldSize,newSize){
 const previous=s.visualBytes??0,next=previous-oldSize+newSize;
 if(!Number.isSafeInteger(previous)||previous<0||!Number.isSafeInteger(next)||next<0||next>visualHistoryLimits.totalBytes)throw new DOMException('原位預覽快取已達容量上限，原紀錄仍保留。','QuotaExceededError');
 s.visualBytes=next;
}
function copyVisualArchive(checked,row){
 const saved=historyVisualArchiveDTO(row.visualPages,row);if(saved.length)checked.visualPages=saved;
 return checked;
}
function portableSaved(row){
 if(!validRecord(row)||!intDate(row.createdAt)||!intDate(row.updatedAt)||row.createdAt>row.updatedAt)throw TypeError('備份文件格式不符。');
 const checked=savedRecord({...row,body:row.body.map(q=>({...q,lines:q.result.map(()=>'' )})),completed:true},row.updatedAt);
 checked.createdAt=row.createdAt;return copyVisualArchive(checked,row);
}
export function portableHistoryDTO(raw){
 if(!raw||!intDate(raw.generation)||typeof raw.legacyBlocked!=='boolean'||!Array.isArray(raw.rows)||raw.rows.length>20000)throw TypeError('備份文件格式不符。');
 const rows=raw.rows.map(row=>{
  if(!id(row?.key))throw TypeError('備份文件識別不符。');
  if(row.state==='saved')return portableSaved(row);
  if(row.state==='legacy')return legacyRecord({key:row.key,value:row});
  if(row.state!=='deleted')throw TypeError('備份文件狀態不符。');
  if(row.recycle===undefined)return {key:row.key,state:'deleted'};
  if(!validRecycle(row)||row.recycle.deletedGeneration>raw.generation)throw TypeError('備份回收文件格式不符。');
  return {key:row.key,state:'deleted',recycle:{version:1,deletedAt:row.recycle.deletedAt,deletedGeneration:row.recycle.deletedGeneration,record:portableSaved(row.recycle.record)}};
 });
 if(new Set(rows.map(x=>x.key)).size!==rows.length||archiveTotal(rows)>visualHistoryLimits.totalBytes)throw TypeError('備份文件重複或原位預覽容量超限。');
 const pendingFolders={};
 for(const name of [folderOutbox,folderSoftOutbox,folderRestores]){
  const list=raw.pendingFolders?.[name]??[];
  if(!Array.isArray(list)||list.length>30||list.some(x=>!isFolderId(x?.folderId)||!Array.isArray(x.keys)||x.keys.length>20000||!x.keys.every(id)||new Set(x.keys).size!==x.keys.length)||new Set(list.map(x=>x.folderId)).size!==list.length)throw TypeError('備份資料夾同步紀錄不符。');
  pendingFolders[name]=list.map(x=>({folderId:x.folderId,keys:[...x.keys]}));
 }
 return {generation:raw.generation,legacyBlocked:raw.legacyBlocked,rows,pendingFolders};
}
export function makeDocumentHistory(transact,{now=Date.now,close=()=>{}}={}){
 const using=(mode,fn)=>transact(mode,async db=>fn(db,(await db.get('meta',rootKey))??initial()));
 return {
  close,
  snapshot:({usage=false}={})=>using('readonly',async (db,s)=>{
   const all=await db.all('docs');
   // Estimate the already-loaded owned payload; no extra DB scan.
   let storedBytes=null;if(usage)try{storedBytes=new TextEncoder().encode(JSON.stringify([s,all])).byteLength;}catch{}
   return {generation:s.generation,legacyBlocked:s.legacyBlocked,corruptCount:all.filter(r=>r.state==='saved'&&!validRecord(r)).length,documents:all.filter(validRecord).map(summary).sort((a,b)=>b.updatedAt-a.updatedAt||a.key.localeCompare(b.key)),...(usage?{storedBytes}:{})};
  }),
  get:identity=>using('readonly',async (db,s)=>{
   const r=id(identity?.key)&&id(identity.fileDigest)&&id(identity.recipe)?await db.get('docs',identity.key):null;
   const exact=validRecord(r)&&r.fileDigest===identity.fileDigest&&r.recipe===identity.recipe;
   return {generation:s.generation,record:exact||r?.state==='legacy'&&identity.allowLegacy===true&&!s.legacyBlocked?r:null,deleted:r?.state==='deleted'};
  }),
  read:key=>using('readonly',async db=>id(key)?historyReadingDTO(await db.get('docs',key)):null),
  async save(input,{generation,associationCurrent}={}){
   const row=savedRecord(input,now());
   const wholeCurrent=()=>!row.associationEvidence?.some(p=>p.whole?.length||p.rows.some(r=>r.state==='existing-reviewed-conflict-context'||r.reviewedContext))||liveWholeHistoryEvidenceCurrent(input.associationEvidence,row.fileDigest,input.body);
   if(row.associationEvidence&&(!await historyAssociationTargetsMatch(row.associationEvidence,row.body,input.body)||typeof associationCurrent!=='function'||associationCurrent()!==true||!wholeCurrent()))throw TypeError('譯文關聯指紋與儲存內容不符。');
   return using('readwrite',async (db,s)=>{
    check(s,generation);const old=await db.get('docs',row.key);
    const verifyAssociation=()=>{if(row.associationEvidence&&(associationCurrent?.()!==true||!wholeCurrent()))throw TypeError('譯文關聯來源已變動。');};
    if(row.associationEvidence)verifyAssociation();
    if(old?.state==='deleted')return {saved:false,reason:'deleted'};
    if(old?.state==='saved'&&(old.fileDigest!==row.fileDigest||old.recipe!==row.recipe))throw TypeError('翻譯紀錄身分衝突。');
    if(old?.status==='approved'&&row.status!=='approved')return {saved:false,reason:'retain-approved',record:summary(old)};
    row.createdAt=old?.createdAt??row.createdAt;
    if(old?.state==='saved')row.updatedAt=Math.max(row.updatedAt,old.updatedAt+1);
    if(!row.associationEvidence&&old?.associationEvidence&&JSON.stringify(old.body)===JSON.stringify(row.body))row.associationEvidence=old.associationEvidence.map(({whole,...page})=>({...page,rows:page.rows.map(({reviewedContext,...r})=>r.state==='existing-reviewed-conflict-context'||reviewedContext?{...r,state:'review-required'}:r)}));
    if(old?.visualPages?.length){
      const archive=historyVisualArchiveDTO(old.visualPages,old).filter(e=>{
       const p=e.record.page,raw=input.body[p-1],bs=completedVisualFrameReadingStamp(e.projection?projectOrdinaryArchiveBody(raw,e.projection):raw),is=completedVisualFrameReadingStamp(input.images?.[p-1],{image:true});
       return archiveTargetSHA(row,p,e.projection)===e.targetSHA&&bs&&is&&boundedSourceSHA256(bs)===e.record.bodySHA&&boundedSourceSHA256(is)===e.record.imageSHA;
      });
      if(archive.length)row.visualPages=archive;
      changeArchiveBytes(s,archiveSize(old),archiveSize(row));await db.put('meta',rootKey,s);
    }
    await db.put('docs',row.key,row);if(input.associationEvidence?.length)verifyAssociation();return {saved:true,record:summary(row)};
   });
  },
  async saveVisualPage(identity,record,{generation,current,body,image,geometry,source,ordinaryBodyToken}={}){
   if(!id(identity?.key)||!id(identity.fileDigest)||!id(identity.recipe)||typeof current!=='function'||current()!==true||source?.sha!==identity.fileDigest||!Number.isSafeInteger(source.bytes)||source.bytes<1||!record||record.edition!==source.sha||record.rawBytes!==source.bytes||record.recipe!==identity.recipe||!Number.isSafeInteger(record.page)||record.page<1||record.page>2048||!geometry||!body||!image)return {saved:false,reason:'source'};
   const f=structuredClone(record),page=f.page,projected=ordinaryBodyToken&&readOrdinaryArchiveBodyForStore(ordinaryBodyToken,{page,body,edition:source.sha});
   if(ordinaryBodyToken&&!projected||readOrdinaryArchiveProjectedGroups(body)&&!projected||projected&&f.localCapture!==true)return {saved:false,reason:'reading'};
   const projection=projected?.projection,raw=projected?.raw??body,bodyStamp=completedVisualFrameReadingStamp(body),imageStamp=completedVisualFrameReadingStamp(image,{image:true});
   if(!bodyStamp||!imageStamp)return {saved:false,reason:'reading'};
   const live=()=>current()===true&&(!projected||projected.current()===true)&&source.sha===identity.fileDigest&&source.bytes===f.rawBytes&&completedVisualFrameReadingStamp(body)===bodyStamp&&completedVisualFrameReadingStamp(image,{image:true})===imageStamp&&JSON.stringify(completedVisualFrameGeometry(geometry))===JSON.stringify(completedVisualFrameGeometry(f.geometry));
   const nativeSkeleton=Array(page);nativeSkeleton[page-1]={view:geometry,units:body.lines.map(text=>({orig:text,text}))};
   const pack={rawSHA:identity.fileDigest,rawBytes:source.bytes,recipe:identity.recipe,pages:page,nativeSkeleton};
   const parsed=validateCompletedVisualFrameRecord(f,pack,{body,image,geometry,allowLocalCapture:true});
   if(!parsed||!live())return {saved:false,reason:'frame'};
   const hashes=await Promise.all([textBytes(parsed.bodyStamp),textBytes(parsed.imageStamp),parsed.before,parsed.after].map(archiveHash));
   if(!live()||hashes.some((h,i)=>h!==[f.bodySHA,f.imageSHA,f.beforeSHA,f.afterSHA][i]))return {saved:false,reason:'digest'};
   const targetSHA=archiveTargetSHA({body:[...Array(page-1),raw],images:[...Array(page-1),image]},page,projection),bytes=archiveBytes(f,projection);
   if(!targetSHA||bytes>visualHistoryLimits.pageBytes)return {saved:false,reason:'capacity'};
   return using('readwrite',async(db,s)=>{
    check(s,generation);const row=await db.get('docs',identity.key);
    if(row?.state==='deleted')return {saved:false,reason:'deleted'};
    if(!validRecord(row)||row.type!=='pdf'||row.fileDigest!==identity.fileDigest||row.recipe!==identity.recipe)return {saved:false,reason:'missing-document'};
    if(!live()||archiveTargetSHA(row,page,projection)!==targetSHA||page>(row.exportMeta.pageCount??row.body.length)||!archiveRecordMetadata(f,row,projection))return {saved:false,reason:'changed'};
    const old=historyVisualArchiveDTO(row.visualPages,row),previous=old.find(e=>e.record.page===page);
    if(previous&&previous.targetSHA===targetSHA&&JSON.stringify(previous.record)===JSON.stringify(f))return {saved:true,reused:true,page};
    const visualPages=[...old.filter(e=>e.record.page!==page),{targetSHA,bytes,record:f,...(projection?{projection:structuredClone(projection)}:{})}].sort((a,b)=>a.record.page-b.record.page);
    if(visualPages.length>visualHistoryLimits.pagesPerDocument||visualPages.reduce((n,e)=>n+e.bytes,0)>visualHistoryLimits.documentBytes)return {saved:false,reason:'capacity'};
    try{changeArchiveBytes(s,archiveSize(row),visualPages.reduce((n,e)=>n+e.bytes,0));}catch(e){if(e?.name==='QuotaExceededError')return {saved:false,reason:'capacity'};throw e;}
    if(!live())throw new DOMException('原位預覽已變更。','InvalidStateError');
    await db.put('docs',row.key,{...row,visualPages,updatedAt:Math.max(now(),row.updatedAt+1)});await db.put('meta',rootKey,s);
    if(!live())throw new DOMException('原位預覽已變更。','InvalidStateError');
    return {saved:true,page};
   });
  },
  readVisualPage:(identity,page,{generation}={})=>using('readonly',async(db,s)=>{
   if(generation!==undefined&&s.generation!==generation||!id(identity?.key)||!Number.isSafeInteger(page)||page<1)return null;
   const row=await db.get('docs',identity.key);
   if(!validRecord(row)||historyReviewRequired(row)||row.fileDigest!==identity.fileDigest||row.recipe!==identity.recipe)return null;
   try{const entries=(row.visualPages??[]).filter(e=>e.record?.page===page);return entries.length===1?historyVisualArchiveDTO(entries,row)[0].record:null;}catch{return null;}
  }),
  exportPortable:()=>using('readonly',async(db,s)=>{
   const pendingFolders={};for(const name of [folderOutbox,folderSoftOutbox,folderRestores])pendingFolders[name]=(await db.get('meta',name))??[];
   return portableHistoryDTO({...s,rows:await db.all('docs'),pendingFolders});
  }),
  importPortable:(raw,{generation}={})=>{
   const incoming=portableHistoryDTO(raw);
   return using('readwrite',async(db,s)=>{
    check(s,generation);let restored=0,skipped=0;const accepted=new Set();
    for(const row of incoming.rows){
     // Existing local state wins even when its timestamp is older: no
     // imported clock can overrule a local edit, explicit restore or tombstone.
     if(await db.get('docs',row.key)!==undefined||s.legacyBlocked&&row.state!=='deleted'){skipped++;continue;}
     changeArchiveBytes(s,0,archiveSize(row));await db.put('docs',row.key,row);accepted.add(row.key);restored++;
    }
    for(const name of [folderOutbox,folderSoftOutbox,folderRestores])for(const row of incoming.pendingFolders[name]){
     const keys=row.keys.filter(k=>accepted.has(k));if(keys.length)await changeFolderKeys(db,name,row.folderId,keys);
    }
    const nextGeneration=Math.max(s.generation,incoming.generation)+1;
    if(!Number.isSafeInteger(nextGeneration))throw TypeError('備份文件版本超出容量。');
    s.generation=nextGeneration;s.legacyBlocked||=incoming.legacyBlocked;
    await db.put('meta',rootKey,s);return {restored,skipped,generation:s.generation};
   });
  },
  exportForBackup:({includeDrafts=false}={})=>using('readonly',async db=>
   (await db.all('docs')).filter(r=>validRecord(r)&&(includeDrafts||r.status==='approved'))),
  restoreFromBackup:(records,{generation}={})=>using('readwrite',async(db,s)=>{
   check(s,generation);
   if(s.legacyBlocked)return {restored:0,blockedByClear:true};
   if(!Array.isArray(records)||records.length>20000)throw TypeError('備份文件格式不符。');
   let restored=0;
   for(const row of records){
    const old=await db.get('docs',row.key);
    // Explicit recovery never replaces any existing record or deletion marker.
    if(old!==undefined)continue;
    if(!validRecord(row)||!intDate(row.createdAt)||!intDate(row.updatedAt))throw TypeError('備份文件格式不符。');
    const checked=savedRecord({...row,body:row.body.map(q=>({...q,lines:q.result.map(()=>'' )})),completed:true},row.updatedAt);
    checked.createdAt=row.createdAt;copyVisualArchive(checked,row);changeArchiveBytes(s,0,archiveSize(checked));
    await db.put('docs',checked.key,checked);restored++;
   }
   if(restored)await db.put('meta',rootKey,s);return {restored};
  }),
  updateView:(identity,lastPage,{generation}={})=>using('readwrite',async(db,s)=>{
   check(s,generation);const r=id(identity?.key)?await db.get('docs',identity.key):null;
   if(!validRecord(r)||r.fileDigest!==identity.fileDigest||r.recipe!==identity.recipe||!Number.isSafeInteger(lastPage)||lastPage<1||lastPage>(r.exportMeta.pageCount??r.body.length))return false;
   r.exportMeta={...r.exportMeta,lastPage};await db.put('docs',r.key,r);return true;
  }),
  // A deleted active document is held in its existing tombstone, never in
  // the translation-reuse or active-backup index. Each move is atomic with
  // generation and backup outbox changes; no raw original is introduced.
  recycleList:()=>using('readonly',async db=>(await db.all('docs')).filter(validRecycle).map(x=>({...summary(x.recycle.record),deletedAt:x.recycle.deletedAt,deletedGeneration:x.recycle.deletedGeneration})).sort((a,b)=>b.deletedAt-a.deletedAt||a.key.localeCompare(b.key))),
  moveToRecycle:(key,{generation,backupFolderId}={})=>using('readwrite',async(db,s)=>{
   check(s,generation);const row=id(key)?await db.get('docs',key):null;
   if(!validRecord(row))throw TypeError('不是目前可回收的譯稿。');
   await changeFolderKeys(db,folderRestores,backupFolderId,[key],true);
   await changeFolderKeys(db,folderSoftOutbox,backupFolderId,[key]);
   const deletedAt=now();await db.put('docs',key,{key,state:'deleted',recycle:{version:1,deletedAt,deletedGeneration:s.generation+1,record:row}});
   s.generation++;await db.put('meta',rootKey,s);return {generation:s.generation,deletedAt};
  }),
  moveAllToRecycle:({generation,backupFolderId}={})=>using('readwrite',async(db,s)=>{
   check(s,generation);const rows=(await db.all('docs')).filter(validRecord),deletedAt=now(),keys=rows.map(x=>x.key);
   await changeFolderKeys(db,folderRestores,backupFolderId,keys,true);
   await changeFolderKeys(db,folderSoftOutbox,backupFolderId,keys);
   for(const row of rows)await db.put('docs',row.key,{key:row.key,state:'deleted',recycle:{version:1,deletedAt,deletedGeneration:s.generation+1,record:row}});
   s.generation++;s.legacyBlocked=true;await db.put('meta',rootKey,s);return {generation:s.generation,moved:rows.length};
  }),
  restoreRecycle:(key,{generation,deletedAt,deletedGeneration,backupFolderId}={})=>using('readwrite',async(db,s)=>{
   check(s,generation);const row=id(key)?await db.get('docs',key):null;
   if(!validRecycle(row)||row.recycle.deletedAt!==deletedAt||row.recycle.deletedGeneration!==deletedGeneration)throw new DOMException('回收紀錄已變更。','InvalidStateError');
   // The original identity, scope, recipe, render metadata and first-created
   // timestamp stay exact. The newer timestamp prevents a stale backup copy
   // from replacing this explicitly restored record.
   const restored={...row.recycle.record,updatedAt:Math.max(now(),row.recycle.record.updatedAt+1)};
   await db.put('docs',key,restored);await changeFolderKeys(db,folderRestores,backupFolderId,[key]);
   s.generation++;await db.put('meta',rootKey,s);return {generation:s.generation,record:summary(restored)};
  }),
  purgeRecycle:(key,{generation,deletedAt,deletedGeneration,confirmed=false,backupFolderId}={})=>using('readwrite',async(db,s)=>{
   check(s,generation);const row=id(key)?await db.get('docs',key):null;
   if(!confirmed||!validRecycle(row)||row.recycle.deletedAt!==deletedAt||row.recycle.deletedGeneration!==deletedGeneration)throw new DOMException('未確認永久刪除這筆回收紀錄。','InvalidStateError');
   await changeFolderKeys(db,folderSoftOutbox,backupFolderId,[key],true);await changeFolderKeys(db,folderRestores,backupFolderId,[key],true);
   await changeFolderKeys(db,folderOutbox,backupFolderId,[key]);
   changeArchiveBytes(s,archiveSize(row),0);await db.put('docs',key,{key,state:'deleted'});s.generation++;await db.put('meta',rootKey,s);return {generation:s.generation};
  }),
  pendingFolderRecycleRemovals:()=>using('readonly',async db=>(await db.get('meta',folderSoftOutbox))??[]),
  confirmFolderRecycleRemovals:(folderId,keys)=>using('readwrite',async db=>changeFolderKeys(db,folderSoftOutbox,folderId,keys,true)),
  pendingFolderRestores:()=>using('readonly',async db=>(await db.get('meta',folderRestores))??[]),
  confirmFolderRestores:(folderId,keys)=>using('readwrite',async db=>changeFolderKeys(db,folderRestores,folderId,keys,true)),
  pendingFolderRemovals:()=>using('readonly',async db=>(await db.get('meta',folderOutbox))??[]),
  confirmFolderRemovals:(folderId,keys)=>using('readwrite',async db=>{
   const rows=(await db.get('meta',folderOutbox))??[],discard=new Set(keys);
   const kept=rows.map(x=>x.folderId===folderId?{...x,keys:x.keys.filter(k=>!discard.has(k))}:x).filter(x=>x.keys.length);
   await db.put('meta',folderOutbox,kept);
  }),
  remove:(key,{generation,backupFolderId}={})=>using('readwrite',async (db,s)=>{
   check(s,generation);if(!id(key))throw TypeError('無效紀錄鍵。');
   if(backupFolderId!==undefined){
    if(!isFolderId(backupFolderId))throw TypeError('備份資料夾身分不符。');
    const queue=(await db.get('meta',folderOutbox))??[];
    const other=queue.filter(x=>x.folderId!==backupFolderId),old=queue.find(x=>x.folderId===backupFolderId);
    await db.put('meta',folderOutbox,[...other,{folderId:backupFolderId,keys:[...new Set([...(old?.keys??[]),key])]}]);
   }
   changeArchiveBytes(s,archiveSize(await db.get('docs',key)),0);await db.put('docs',key,{key,state:'deleted'});s.generation++;
   await db.put('meta',rootKey,s);return {generation:s.generation};
  }),
  clear:({generation}={})=>using('readwrite',async (db,s)=>{
   check(s,generation);await db.clear('docs');s.visualBytes=0;s.generation++;s.legacyBlocked=true;
   await db.put('meta',rootKey,s);return {generation:s.generation};
  }),
  migrateLegacy:(raw,{generation}={})=>using('readwrite',async(db,s)=>{
   check(s,generation);if(s.legacyBlocked||!simple(raw,1_500_000))return {migrated:0};
   let rows;try{const data=JSON.parse(raw);if(data.schema==='paperflow-repeat-v1') rows=data.rows;}catch{return {migrated:0};}
   if(!Array.isArray(rows))return {migrated:0};
   let migrated=0;
   for(const raw of rows){let r;try{r=legacyRecord(raw);}catch{continue;}
    if(await db.get('docs',r.key))continue;
    await db.put('docs',r.key,r);migrated++;
   }
   return {migrated};
  }),
 };
}
const req=x=>new Promise((resolve,reject)=>{x.onsuccess=()=>resolve(x.result);x.onerror=()=>reject(x.error);});
export async function openDocumentHistory({indexedDB=globalThis.indexedDB,dbName=documentHistoryName}={}){
 if(!indexedDB)throw new DOMException('此瀏覽器沒有開放文件歷史。','NotSupportedError');
 const opening=indexedDB.open(dbName,1);
 opening.onupgradeneeded=()=>{
  for(const name of ['docs','meta'])if(!opening.result.objectStoreNames.contains(name))opening.result.createObjectStore(name);
 };
 const db=await new Promise((resolve,reject)=>{
  let blocked=false;
  const refuse=()=>{blocked=true;reject(new DOMException('無法完成本機文件紀錄的開啟。','InvalidStateError'));};
  const timer=setTimeout(refuse,2500);
  opening.onsuccess=()=>{clearTimeout(timer);if(blocked)opening.result.close();else resolve(opening.result);};
  opening.onerror=()=>{clearTimeout(timer);reject(opening.error);};
  opening.onblocked=()=>{clearTimeout(timer);refuse();};
 });
 db.onversionchange=()=>db.close();
 return makeDocumentHistory(async(mode,operation)=>{
  const tx=db.transaction(['docs','meta'],mode);
  const completion=new Promise((resolve,reject)=>{
   tx.oncomplete=resolve;
   tx.onabort=()=>reject(tx.error??new DOMException('文件紀錄交易未完成。','AbortError'));
  });
  completion.catch(()=>{});
  const store=name=>tx.objectStore(name);
  try{
   const result=await operation({
    get:(name,key)=>req(store(name).get(key)),all:name=>req(store(name).getAll()),
    put:(name,key,value)=>req(store(name).put(value,key)),clear:name=>req(store(name).clear()),
   });
   await completion;return result;
  }catch(e){try{tx.abort();}catch{}throw e;}
 },{close:()=>db.close()});
}

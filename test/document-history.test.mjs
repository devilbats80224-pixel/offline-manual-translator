import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {test} from 'node:test';
import {inflateHistory,makeDocumentHistory} from '../src/document-history.mjs';
import {packRepeat,writeRepeatCache} from '../src/repeat-cache.mjs';
import {flushFolderRemovals,flushFolderRecycleChanges,makeLocalBackup,selectBackupRestore} from '../src/local-document-backup.mjs';
const sha=x=>createHash('sha256').update(x).digest('hex');
const clone=structuredClone;
function store(){
 let state={docs:new Map(),meta:new Map()},tail=Promise.resolve(),tooLarge=false,counter=0;
 const tx=(mode,run)=>{
  const p=tail.then(async()=>{
   const draft=clone(state),writing=()=>assert.equal(mode,'readwrite');
   const value=await run({
    get:(s,k)=>clone(draft[s].get(k)),all:s=>clone([...draft[s].values()]),
    put(s,k,v){writing();draft[s].set(k,clone(v));},
    clear(s){writing();draft[s].clear();},
   });
   if(mode==='readwrite'){
    if(tooLarge)throw new DOMException('explicit test budget','QuotaExceededError');
    state=draft;
   }
   return value;
  });
  tail=p.catch(()=>{});return p;
 };
 return {open:()=>makeDocumentHistory(tx,{now:()=>++counter}),quota:v=>tooLarge=v,dump:()=>clone(state)};
}
const doc=(n,options={})=>{
 const label='頁 '+n;
 return {name:'設備文件 '+n+'.pdf',type:'pdf',key:sha('exact-'+n),fileDigest:sha('file-'+n),recipe:sha('pinned recipe'),
  completed:true,status:'approved',body:[{label,lines:['SOURCE BODY '+n],result:['完整繁體中文 '+n]}],
  images:[{label,lines:['OCR CAPTION '+n],result:['圖片標示 '+n]}],repairs:[],exportMeta:{pageCount:n},...options};
};
test('five exact documents survive reconstructing the session; useful reading requires no source bytes',async()=>{
 const storage=store();let h=storage.open();
 const {generation}=await h.snapshot();
 for(let n=1;n<=5;n++)assert.equal((await h.save(doc(n),{generation})).saved,true);
 h.close();h=storage.open();
 const snap=await h.snapshot();assert.deepEqual(snap.documents.map(x=>x.name),[5,4,3,2,1].map(n=>doc(n).name));
 for(let n=1;n<=5;n++){
  const x=doc(n),reading=await h.read(x.key);
  assert.equal(reading.sections[0].result[0],'完整繁體中文 '+n);
  assert.equal(reading.imageSections[0].result[0],'圖片標示 '+n);
  assert.equal(reading.exportMeta.requiresOriginal,true);
  const {record}=await h.get(x);
  assert.equal(inflateHistory(record,x,[{label:x.body[0].label,units:[{text:'Current original line'}]}]).body[0].lines[0],'Current original line');
 }
 const data=JSON.stringify([...storage.dump().docs.values()]);
 assert.doesNotMatch(data,/SOURCE BODY|data:|blob:/);
});
test('reject wrong file, old recipe, wrong layout labels, incomplete, and never replace approval with a draft',async()=>{
 const storage=store(),h=storage.open(),x=doc(2),{generation}=await h.snapshot();
 await assert.rejects(h.save({...x,completed:false},{generation}),TypeError);
 await h.save(x,{generation});
 assert.equal((await h.get({...x,fileDigest:sha('wrong file')})).record,null);
 assert.equal((await h.get({...x,recipe:sha('wrong recipe')})).record,null);
 assert.equal(inflateHistory((await h.get(x)).record,x,[{label:'wrong page',units:[{text:'not reselect'}]}]),null);
 assert.equal((await h.save({...x,status:'draft'},{generation})).reason,'retain-approved');
 assert.equal((await h.read(x.key)).status,'approved');
});
test('quota abort rejects explicitly and retains original valid entry',async()=>{
 const storage=store(),h=storage.open(),x=doc(2),{generation}=await h.snapshot();
 await h.save(x,{generation});storage.quota(true);
 const later=doc(3);await assert.rejects(h.save(later,{generation}),{name:'QuotaExceededError'});
 await assert.rejects(h.save({...x,name:'New name.pdf'},{generation}),{name:'QuotaExceededError'});
 assert.equal((await h.read(x.key)).name,x.name);assert.equal(await h.read(later.key),null);
});
test('legacy digest primary keys are quarantined, no alias-based carrying or overwrite, idempotent',async()=>{
 const h=store().open(),x=doc(1), y=doc(2),a=doc(3),{generation}=await h.snapshot();
 let raw=writeRepeatCache(null,x.key,packRepeat(x.body,x.images),{aliases:[a.key]});
 raw=writeRepeatCache(raw,y.key,packRepeat(y.body,y.images));
 await h.save(doc(2,{name:'Already kept.pdf'}),{generation});
 assert.equal((await h.migrateLegacy(raw,{generation})).migrated,1);
 assert.equal((await h.migrateLegacy(raw,{generation})).migrated,0);
 assert.equal((await h.get(x)).record,null);
 assert.equal((await h.get({...x,allowLegacy:true})).record.state,'legacy');
 assert.equal((await h.get({...a,allowLegacy:true})).record,null);
 assert.equal((await h.read(y.key)).name,'Already kept.pdf');
 assert.equal((await h.snapshot()).documents.length,1);
});
test('delete and clear block stale save and old-cache resurrection across reconstructed sessions',async()=>{
 const storage=store(),x=doc(1),y=doc(2);let h=storage.open();
 let {generation}=await h.snapshot();const old=generation;
 const raw=writeRepeatCache(null,x.key,packRepeat(x.body,x.images));
 await h.save(x,{generation});
 ({generation}=await h.remove(x.key,{generation}));
 await assert.rejects(h.save(x,{generation:old}),{name:'InvalidStateError'});
 assert.equal((await h.save(x,{generation})).reason,'deleted');
 assert.equal((await h.migrateLegacy(raw,{generation})).migrated,0);
 await h.save(y,{generation});
 const last=generation;({generation}=await h.clear({generation}));h.close();h=storage.open();
 await assert.rejects(h.save(y,{generation:last}),{name:'InvalidStateError'});
 assert.equal((await h.migrateLegacy(raw,{generation})).migrated,0);
 assert.equal((await h.snapshot()).documents.length,0);
 assert.equal((await h.save(y,{generation})).saved,true);
});
test('OCR uncertainty is not approved and derived layout keeps only allowlisted geometry and translation',async()=>{
 const h=store().open(),{generation}=await h.snapshot(),x=doc(1);
 x.images[0].imageReview={images:1,labels:1,uncertain:1,untranslated:0};
 x.layout=[{page:1,state:'ocr-image-text-replaced',anchor:[1,2,3,4],sourceBox:[1,1,2,3],renderedLines:['標示'],source:'do not store layout source',blob:new Blob(['do not store bytes'])}];
 await h.save(x,{generation});
 const out=await h.read(x.key);
 assert.equal(out.status,'draft');
 assert.deepEqual(out.layout,[{page:1,state:'ocr-image-text-replaced',anchor:[1,2,3,4],sourceBox:[1,1,2,3],renderedLines:['標示']}]);
});
test('backup restore is atomic, preserves approved versus draft and honours newer local deletion',async()=>{
 const source=store().open(),{generation}=await source.snapshot();
 const a=doc(1),b=doc(2,{status:'draft'}),c=doc(3);
 await source.save(a,{generation});await source.save(b,{generation});await source.save(c,{generation});
 assert.equal((await source.exportForBackup()).length,2);
 const rows=await source.exportForBackup({includeDrafts:true});
 const storage=store(),dest=storage.open();let current=(await dest.snapshot()).generation;
 ({generation:current}=await dest.remove(c.key,{generation:current}));
 storage.quota(true);
 await assert.rejects(dest.restoreFromBackup(rows,{generation:current}),{name:'QuotaExceededError'});
 assert.equal((await dest.snapshot()).documents.length,0);
 storage.quota(false);
 assert.equal((await dest.restoreFromBackup(rows,{generation:current})).restored,2);
 assert.equal((await dest.read(b.key)).status,'draft');assert.equal((await dest.read(a.key)).status,'approved');assert.equal(await dest.read(c.key),null);
 assert.equal((await dest.restoreFromBackup(rows,{generation:current})).restored,0);
 ({generation:current}=await dest.clear({generation:current}));
 assert.deepEqual(await dest.restoreFromBackup(rows,{generation:current}),{restored:0,blockedByClear:true});
});

function reconnectableFolder(){
 const values=new Map();let active=true,failed=false;
 const directory={kind:'directory',queryPermission:async()=>active?'granted':'denied',
  async getFileHandle(name,{create=false}={}){
   if(!values.has(name)){if(!create)throw new DOMException('not here','NotFoundError');values.set(name,'');}
   return {getFile:async()=>new Blob([values.get(name)]),async createWritable(){
    let n;return {async write(v){n=v;},async close(){if(failed)throw new DOMException('failed','QuotaExceededError');values.set(name,n);},async abort(){}};
   }};
  },
 };
 const backup=makeLocalBackup({directory,lock:fn=>fn()});
 return {backup,setOnline:x=>{active=x;},setWriteFailure:x=>{failed=x;}};
}
async function previousAB(){
 const folders=reconnectableFolder(),storage=store(),history=storage.open(),{backup}=folders;
 await backup.initialize();
 const {generation}=await history.snapshot();await history.save(doc(1),{generation});await history.save(doc(2),{generation});
 const {folderId}=await backup.load();
 await backup.save({epoch:0,documents:await history.exportForBackup()});
 return {folders,storage,history,backup,folderId,generation};
}
test('A+B in backup: offline B removal is local first; reconnect readback clears only the same-folder outbox',async()=>{
 const {folders,storage,history,backup,folderId,generation}=await previousAB();
 const a=doc(1).key,b=doc(2).key;
 folders.setOnline(false);
 await history.remove(b,{generation,backupFolderId:folderId});
 assert.equal(await history.read(b),null);
 assert.deepEqual(await history.pendingFolderRemovals(),[{folderId,keys:[b]}]);
 await assert.rejects(backup.load(),{name:'NotAllowedError'});
 folders.setOnline(true);
 const afterRestart=storage.open(), before=await backup.load();
 assert.deepEqual(before.documents.map(x=>x.key),[a,b]);
 const other=reconnectableFolder().backup;await other.initialize();
 await flushFolderRemovals(afterRestart,other,await other.load());
 assert.equal((await afterRestart.pendingFolderRemovals()).length,1);
 folders.setWriteFailure(true);
 await assert.rejects(flushFolderRemovals(afterRestart,backup,before),{name:'QuotaExceededError'});
 assert.equal((await afterRestart.pendingFolderRemovals()).length,1);
 folders.setWriteFailure(false);
 const verified=await flushFolderRemovals(afterRestart,backup,await backup.load());
 assert.deepEqual(verified.documents.map(x=>x.key),[a]);assert.ok(verified.removed.includes(b));
 assert.deepEqual(await afterRestart.pendingFolderRemovals(),[]);
});
test('A+B backup, B removed offline, then site wipe: dated inventory requires explicit selection',async()=>{
 const {folders,history,backup,folderId,generation}=await previousAB();
 folders.setOnline(false);
 await history.remove(doc(2).key,{generation,backupFolderId:folderId});
 const replacement=store().open(); // Browser site data, including deletion outbox, was wiped.
 assert.deepEqual(await replacement.pendingFolderRemovals(),[]);
 folders.setOnline(true);
 const inventory=await backup.load();
 assert.ok(Number.isSafeInteger(inventory.savedAt));
 assert.deepEqual(inventory.documents.map(x=>x.key),[doc(1).key,doc(2).key]);
 assert.throws(()=>selectBackupRestore(inventory,inventory,{acknowledged:false,keys:[doc(1).key]}),{name:'DataError'});
 assert.deepEqual(selectBackupRestore(inventory,inventory,{acknowledged:true}).documents,[]);
 assert.deepEqual((await replacement.snapshot()).documents,[]);
 const picked=selectBackupRestore(inventory,await backup.load(),{acknowledged:true,keys:[doc(1).key]});
 await replacement.restoreFromBackup(picked.documents,{generation:0});
 assert.ok(await replacement.read(doc(1).key));assert.equal(await replacement.read(doc(2).key),null);
});

test('quarantine only an adjacent split peroxide reversal without mutating the stored history or source availability',async()=>{
 const storage=store(),h=storage.open(),{generation}=await h.snapshot();
 const head='The improved procedure speeds recovery while eliminating';
 const affirmative='使用H2O2和減少危險廢物';
 const resultDoc=(i,result,type='pdf')=>doc(i,{type,body:[{label:'PDF 第 1 頁',lines:result.map(()=>''),result}],images:[]});
 const bad=resultDoc(21,[head,affirmative]), safe=resultDoc(22,['使用過氧化氫（H₂O₂）','並減少有害廢棄物']),
       fixed=resultDoc(23,['改善復機、不再使用過氧化氫（H2O2）、減少有害廢棄物。']),
       unrelated=resultDoc(24,[head,'小節標題',affirmative]), notPdf=resultDoc(25,[head,affirmative],'docx');
 for(const x of [bad,safe,fixed,unrelated,notPdf])assert.equal((await h.save(x,{generation})).saved,true);
 const persisted=storage.dump();
 const limited=await h.read(bad.key);
 assert.equal(limited.reviewRequired,'split-peroxide-elimination');
 assert.deepEqual([limited.sections,limited.imageSections,limited.layout],[[],[],[]]);
 assert.equal(limited.fileDigest,bad.fileDigest);
 assert.equal(limited.exportMeta.requiresOriginal,true);
 const summaries=(await h.snapshot()).documents;
 assert.equal(summaries.length,5);
 assert.equal(summaries.filter(row=>row.reviewRequired).length,1);
 for(const x of [safe,fixed,unrelated,notPdf])assert.deepEqual((await h.read(x.key)).sections[0].result,x.body[0].result);
 const saved=(await h.get(bad)).record;
 assert.equal(inflateHistory(saved,bad,[{label:'PDF 第 1 頁',units:[{text:head},{text:'the use of H2O2 and reducing hazardous waste.'}]}]),null);
 assert.deepEqual(storage.dump(),persisted);
 assert.ok(JSON.stringify((await h.exportForBackup({includeDrafts:true}))).includes(affirmative),'the original backup record remains available, but not displayable');
});

 test('owned storage estimate reuses the existing snapshot payload and does not change records',async()=>{
 const storage=store(),h=storage.open(),{generation}=await h.snapshot();await h.save(doc(1),{generation});
 const before=storage.dump(),s=await h.snapshot({usage:true});assert.ok(s.storedBytes>0);assert.deepEqual(storage.dump(),before);assert.equal(Object.hasOwn(await h.snapshot(),'storedBytes'),false);assert.equal(s.documents.length,1);
 });

test('translation-time hash-only association observation persists atomically with exact target, no restore authority',async()=>{
 const storage=store(),h=storage.open(),{generation}=await h.snapshot(),x=doc(91);
 const associationEvidence=[{edition:x.fileDigest,page:1,pageSHA:sha('native page'),rows:[{ordinal:0,sourceSHA:sha(x.body[0].lines[0]),targetSHA:sha(x.body[0].result[0]),state:'verified-current-relation'}],automaticStore:false,paintAuthority:false}];
 assert.equal((await h.save({...x,associationEvidence},{generation,associationCurrent:()=>true})).saved,true);
 const saved=await h.get(x);assert.deepEqual(saved.record.associationEvidence,associationEvidence);
 assert.equal((await h.save(x,{generation})).saved,true);assert.deepEqual((await h.get(x)).record.associationEvidence,associationEvidence);
 const wrong={...x,body:[{...x.body[0],result:['changed']}]};
 await assert.rejects(h.save({...wrong,associationEvidence},{generation,associationCurrent:()=>true}),/指紋/);
 assert.deepEqual((await h.get(x)).record.associationEvidence,associationEvidence);
 assert.equal((await h.save(wrong,{generation})).saved,true);assert.equal((await h.get(x)).record.associationEvidence,undefined);
});

test('revoked live association cannot be durably bound even if target hash still matches',async()=>{
 const storage=store(),h=storage.open(),{generation}=await h.snapshot(),x=doc(92);
 const associationEvidence=[{edition:x.fileDigest,page:1,pageSHA:sha('page'),rows:[{ordinal:0,sourceSHA:sha(x.body[0].lines[0]),targetSHA:sha(x.body[0].result[0]),state:'existing-reviewed-context'}],automaticStore:false,paintAuthority:false}];
 let calls=0;await assert.rejects(h.save({...x,associationEvidence},{generation,associationCurrent:()=>++calls===1}),/來源已變動/);assert.equal((await h.get(x)).record,null);
});
test('recycle atomically removes active saved document from reuse, restores exact data, and rejects stale and unconfirmed purge',async()=>{
 const db=store(),h=db.open(),x=doc(3);let {generation}=await h.snapshot();
 await h.save(x,{generation});const before=await h.read(x.key);const oldGeneration=generation;
 ({generation}=await h.moveToRecycle(x.key,{generation}));
 assert.equal(await h.read(x.key),null);assert.equal((await h.get(x)).record,null);assert.equal((await h.exportForBackup()).length,0);
 assert.equal((await h.save(x,{generation})).reason,'deleted');
 await assert.rejects(h.save(x,{generation:oldGeneration}),{name:'InvalidStateError'});
 const [trash]=await h.recycleList();assert.equal(trash.key,x.key);assert.equal(trash.fileDigest,x.fileDigest);assert.equal(trash.recipe,x.recipe);
 await assert.rejects(h.purgeRecycle(x.key,{generation,...trash}),{name:'InvalidStateError'});
 ({generation}=await h.restoreRecycle(x.key,{generation,...trash}));
 const restored=await h.read(x.key);assert.deepEqual(restored.sections,before.sections);assert.deepEqual(restored.imageSections,before.imageSections);assert.deepEqual(restored.layout,before.layout);
 assert.deepEqual(await h.recycleList(),[]);
 ({generation}=await h.moveToRecycle(x.key,{generation}));const [latest]=await h.recycleList();
 await assert.rejects(h.purgeRecycle(x.key,{generation,...trash,confirmed:true}),{name:'InvalidStateError'});
 ({generation}=await h.purgeRecycle(x.key,{generation,...latest,confirmed:true}));
 assert.deepEqual(await h.recycleList(),[]);assert.equal((await h.save(x,{generation})).reason,'deleted');
 assert.deepEqual(db.dump().docs.get(x.key),{key:x.key,state:'deleted'});
});
test('bulk recycle and restore queue preserve neighboring records and delete-after-restore retires stale backup restore',async()=>{
 const db=store(),h=db.open(),a=doc(1),b=doc(2,{status:'draft'}),folderId='00000000-0000-0000-0000-000000000001';let {generation}=await h.snapshot();
 await h.save(a,{generation});await h.save(b,{generation});
 ({generation}=await h.moveAllToRecycle({generation,backupFolderId:folderId}));
 assert.deepEqual((await h.snapshot()).documents,[]);assert.equal((await h.recycleList()).length,2);
 const [removed]=await h.pendingFolderRecycleRemovals();assert.deepEqual(new Set(removed.keys),new Set([a.key,b.key]));
 const row=(await h.recycleList()).find(x=>x.key===a.key);({generation}=await h.restoreRecycle(a.key,{generation,...row,backupFolderId:folderId}));
 assert.deepEqual(await h.pendingFolderRestores(),[{folderId,keys:[a.key]}]);assert.equal((await h.read(a.key)).name,a.name);assert.equal(await h.read(b.key),null);
 ({generation}=await h.moveToRecycle(a.key,{generation,backupFolderId:folderId}));assert.deepEqual(await h.pendingFolderRestores(),[]);assert.equal((await h.recycleList()).length,2);
});
test('recycle write failure leaves exact active or recoverable record unchanged',async()=>{
 const db=store(),h=db.open(),x=doc(1);let {generation}=await h.snapshot();await h.save(x,{generation});db.quota(true);
 await assert.rejects(h.moveToRecycle(x.key,{generation}),{name:'QuotaExceededError'});assert.equal((await h.read(x.key)).name,x.name);assert.deepEqual(await h.recycleList(),[]);
 db.quota(false);({generation}=await h.moveToRecycle(x.key,{generation}));const [row]=await h.recycleList();db.quota(true);
 await assert.rejects(h.restoreRecycle(x.key,{generation,...row}),{name:'QuotaExceededError'});assert.equal(await h.read(x.key),null);assert.deepEqual(await h.recycleList(),[row]);
});
test('offline recycle, reconnect, explicit restore, and purge maintain the same-folder barrier without resurrecting old snapshots',async()=>{
 const {folders,storage,history,backup,folderId,generation:initial}=await previousAB();let generation=initial;const key=doc(2).key;
 folders.setOnline(false);({generation}=await history.moveToRecycle(key,{generation,backupFolderId:folderId}));
 assert.equal(await history.read(key),null);assert.deepEqual(await history.pendingFolderRecycleRemovals(),[{folderId,keys:[key]}]);
 folders.setOnline(true);const restarted=storage.open();let verified=await flushFolderRecycleChanges(restarted,backup,await backup.load());
 assert.equal(verified.recoverable.includes(key),true);assert.equal(verified.documents.some(x=>x.key===key),false);
 const [row]=await restarted.recycleList();({generation}=await restarted.restoreRecycle(key,{generation,...row,backupFolderId:folderId}));
 verified=await flushFolderRecycleChanges(restarted,backup,await backup.load());assert.equal(verified.removed.includes(key),false);assert.equal(verified.documents.some(x=>x.key===key),true);
 ({generation}=await restarted.moveToRecycle(key,{generation,backupFolderId:folderId}));await flushFolderRecycleChanges(restarted,backup,await backup.load());
 const [latest]=await restarted.recycleList();({generation}=await restarted.purgeRecycle(key,{generation,...latest,confirmed:true,backupFolderId:folderId}));
 verified=await flushFolderRecycleChanges(restarted,backup,await backup.load());assert.equal(verified.removed.includes(key),true);assert.equal((verified.recoverable??[]).includes(key),false);assert.deepEqual(await restarted.recycleList(),[]);
});


test('single recycle and purge expose a durable exact tombstone without blocking unrelated active document',async()=>{
 const h=store().open(),a=doc(1),b=doc(2);await h.save(a,{generation:0});await h.save(b,{generation:0});
 let state=await h.moveToRecycle(a.key,{generation:0});let hit=await h.get(a);assert.equal(hit.record,null);assert.equal(hit.deleted,true);
 assert.equal((await h.get(b)).deleted,false);assert.ok((await h.get(b)).record);assert.equal((await h.snapshot()).legacyBlocked,false);
 const [row]=await h.recycleList();state=await h.purgeRecycle(a.key,{generation:state.generation,deletedAt:row.deletedAt,deletedGeneration:row.deletedGeneration,confirmed:true});
 assert.equal((await h.get(a)).deleted,true);assert.equal((await h.get(b)).deleted,false);assert.equal((await h.save(a,{generation:state.generation})).reason,'deleted');
});

test('portable snapshot keeps active drafts and deleted rows, and local tombstones defeat subsequent older imports',async()=>{
 const original=store().open(),fresh=store().open();
 let generation=(await original.snapshot()).generation;
 for(const n of [1,2,3,4])await original.save(doc(n,{status:n===2?'draft':'approved'}),{generation});
 const old=await original.exportPortable();
 await original.moveToRecycle(doc(3).key,{generation});
 generation=(await original.snapshot()).generation;
 await original.moveToRecycle(doc(4).key,{generation});
 generation=(await original.snapshot()).generation;
 const p=(await original.recycleList()).find(r=>r.key===doc(4).key);
 await original.purgeRecycle(p.key,{generation,deletedAt:p.deletedAt,deletedGeneration:p.deletedGeneration,confirmed:true});
 const current=await original.exportPortable();
 await fresh.importPortable(current,{generation:0});
 assert.equal((await fresh.read(doc(2).key)).status,'draft');
 assert.equal((await fresh.recycleList()).length,1);
 assert.equal((await fresh.get(doc(4))).deleted,true);
 await fresh.importPortable(old,{generation:(await fresh.snapshot()).generation});
 assert.equal((await fresh.recycleList()).length,1);
 assert.equal((await fresh.get(doc(4))).record,null);
 assert.equal(await fresh.read(doc(3).key),null);
 assert.match(JSON.stringify(await fresh.exportPortable()),/完整繁體中文/u);
 assert.doesNotMatch(JSON.stringify(await fresh.exportPortable()),/SOURCE BODY|raw-file/u);
});

test('completed visual pages live in one exact history row, preserve only unchanged pages and follow existing portable/folder recycle tombstones',async()=>{
 const {createBundledCompletedVisualFrameRecord,validateCompletedVisualFrameRecord}=await import('../src/reviewed-results-pack.mjs');
 const {backupDocumentDTO}=await import('../src/local-document-backup.mjs');
 const {deflateSync}=await import('node:zlib');
 // Small synthetic test-only real PNG; no original or runtime rendering.
 const png=color=>{
  const table=Uint32Array.from({length:256},(_,i)=>{for(let k=0;k<8;k++)i=i&1?0xedb88320^(i>>>1):i>>>1;return i>>>0;});
  const chunk=(name,data)=>{const type=Buffer.from(name),buf=Buffer.concat([type,data]),head=Buffer.alloc(4),tail=Buffer.alloc(4);let c=0xffffffff;for(const x of buf)c=table[(c^x)&255]^(c>>>8);head.writeUInt32BE(data.length);tail.writeUInt32BE((c^0xffffffff)>>>0);return Buffer.concat([head,buf,tail]);};
  const ih=Buffer.alloc(13);ih.writeUInt32BE(1,0);ih.writeUInt32BE(1,4);ih[8]=8;ih[9]=2;
  return new Uint8Array(Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',ih),chunk('IDAT',deflateSync(Buffer.from([0,color,color,color]))),chunk('IEND',Buffer.alloc(0))]));
 };
 const geometry={viewBox:[0,0,1,1],rotation:0,userUnit:1};
 const x=doc(2,{status:'draft',body:[1,2].map(p=>({label:'PDF 第 '+p+' 頁',lines:['Source '+p],result:['譯文 '+p]})),images:[1,2].map(p=>({label:'PDF 第 '+p+' 頁 · 圖片辨識待校（無）',lines:[],result:[],imageReview:{images:0,labels:0,uncertain:0,untranslated:0}}))});
 const nativeSkeleton=x.body.map((r,i)=>({p:i+1,label:r.label,view:geometry,units:r.lines.map(text=>({orig:text,text,boxes:[]}))}));
 const pack={rawSHA:x.fileDigest,rawBytes:1024,recipe:x.recipe,pages:2,body:x.body,images:x.images,nativeSkeleton,nativeSkeletonSHA:sha(JSON.stringify(nativeSkeleton))};
 const placedFragment={page:2,state:'ocr-image-text-replaced',source:'Accept',translation:'確認',sourceFragmentOnly:true,sourceRowOrdinal:0,fragmentIndex:0,sourceBox:[0,0,0.2,0.2],anchor:[0,0,1,1],box:[0,0,0.5,0.3],tightMask:true,previewDraft:true,sourceMaskPixels:1,semanticApproved:false,saveVerified:false};
 const captures=await Promise.all([1,2].map(page=>createBundledCompletedVisualFrameRecord({pack,page,geometry,width:1,height:1,before:png(255),after:png(130+page),layout:page===2?[placedFragment]:[],rows:[{rowId:0,source:x.body[page-1].lines[0],translation:x.body[page-1].result[0],memberOrdinals:[0],boxes:[[0,0,1,1]]}],captureRecipe:x.recipe,packageSHA:null,localCapture:true})));
 assert.ok(captures.every(Boolean));
 let storage=store(),h=storage.open(),{generation}=await h.snapshot();
 let valid=true;
 const opts=p=>({generation,current:()=>valid,source:{sha:x.fileDigest,bytes:1024},body:x.body[p-1],image:x.images[p-1],geometry});
 assert.equal((await h.saveVisualPage(x,captures[0],opts(1))).reason,'missing-document');
 await h.save(x,{generation});
 assert.equal((await h.saveVisualPage(x,captures[0],{...opts(1),source:{sha:x.fileDigest,bytes:1025}})).reason,'source');
 const corrupted=structuredClone(captures[0]);corrupted.afterSHA='0'.repeat(64);assert.equal((await h.saveVisualPage(x,corrupted,opts(1))).reason,'digest');
 assert.equal(await h.readVisualPage(x,1,{generation}),null);
 assert.equal((await h.saveVisualPage(x,captures[0],opts(1))).saved,true);assert.equal((await h.saveVisualPage(x,captures[1],opts(2))).saved,true);
 const saved=await h.get(x);assert.equal(saved.record.visualPages.length,2);assert.equal(storage.dump().meta.get('state').visualBytes,saved.record.visualPages.reduce((n,e)=>n+e.bytes,0));
 assert.deepEqual(await h.readVisualPage(x,2,{generation}),captures[1]);
 assert.equal((await h.saveVisualPage(x,captures[1],opts(2))).reused,true);
 valid=false;assert.equal((await h.saveVisualPage(x,captures[0],opts(1))).saved,false);valid=true;
 assert.equal(await h.readVisualPage({...x,recipe:sha('different')},1,{generation}),null);
 h.close();h=storage.open();assert.deepEqual(await h.readVisualPage(x,2,{generation}),captures[1]);
 const portable=await h.exportPortable(),folder=backupDocumentDTO(saved.record);assert.deepEqual(folder.visualPages,saved.record.visualPages);
 const restored=store().open();await restored.importPortable(portable,{generation:0});assert.deepEqual(await restored.readVisualPage(x,1),captures[0]);
 const folderRestored=store().open();await folderRestored.restoreFromBackup([folder],{generation:0});assert.deepEqual(await folderRestored.readVisualPage(x,2),captures[1]);
 // A new current page one reading invalidates exactly that page's frame.
 const changed=structuredClone(x);changed.body[0].result[0]='新譯文';await h.save(changed,{generation});
 assert.equal(await h.readVisualPage(x,1,{generation}),null);assert.deepEqual(await h.readVisualPage(x,2,{generation}),captures[1]);
 assert.equal((await h.saveVisualPage(x,captures[0],opts(1))).reason,'changed');
 const stable=await h.get(x);assert.equal(storage.dump().meta.get('state').visualBytes,stable.record.visualPages[0].bytes);
 // Snapshot/portable paths transport base64 without decoding any PNG.
 const oldAtob=globalThis.atob;try{globalThis.atob=()=>{throw Error('no snapshot decoder');};assert.equal((await h.snapshot()).documents.length,1);assert.equal((await h.exportPortable()).rows[0].visualPages.length,1);}finally{globalThis.atob=oldAtob;}
 ({generation}=await h.moveToRecycle(x.key,{generation}));assert.equal(await h.readVisualPage(x,2,{generation}),null);assert.equal((await h.saveVisualPage(x,captures[1],opts(2))).reason,'deleted');
 const trash=(await h.recycleList())[0],retained=await h.exportPortable();assert.deepEqual(retained.rows[0].recycle.record.visualPages[0].record,captures[1]);
 ({generation}=await h.restoreRecycle(x.key,{generation,deletedAt:trash.deletedAt,deletedGeneration:trash.deletedGeneration}));assert.deepEqual(await h.readVisualPage(x,2,{generation}),captures[1]);
 ({generation}=await h.moveToRecycle(x.key,{generation}));const last=(await h.recycleList())[0];({generation}=await h.purgeRecycle(x.key,{generation,deletedAt:last.deletedAt,deletedGeneration:last.deletedGeneration,confirmed:true}));
 assert.equal(storage.dump().meta.get('state').visualBytes,0);assert.equal(await h.readVisualPage(x,2,{generation}),null);
 assert.equal((await h.importPortable(portable,{generation})).skipped,1);assert.equal(await h.readVisualPage(x,2),null);
 assert.ok(validateCompletedVisualFrameRecord(captures[1],pack,{allowLocalCapture:true}));
});

test('actual source-bound native preview and both portable paths retain every frame beyond the former 24-page storage cutoff',async()=>{
 const {createBundledCompletedVisualFrameRecord}=await import('../src/reviewed-results-pack.mjs');
 const {backupDocumentDTO}=await import('../src/local-document-backup.mjs');
 const {deflateSync}=await import('node:zlib');
 const png=color=>{const table=Uint32Array.from({length:256},(_,i)=>{for(let k=0;k<8;k++)i=i&1?0xedb88320^(i>>>1):i>>>1;return i>>>0;});const chunk=(name,data)=>{const type=Buffer.from(name),buf=Buffer.concat([type,data]),head=Buffer.alloc(4),tail=Buffer.alloc(4);let c=0xffffffff;for(const x of buf)c=table[(c^x)&255]^(c>>>8);head.writeUInt32BE(data.length);tail.writeUInt32BE((c^0xffffffff)>>>0);return Buffer.concat([head,buf,tail]);};const ih=Buffer.alloc(13);ih.writeUInt32BE(1,0);ih.writeUInt32BE(1,4);ih[8]=8;ih[9]=2;return new Uint8Array(Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',ih),chunk('IDAT',deflateSync(Buffer.from([0,color,color,color]))),chunk('IEND',Buffer.alloc(0))]));};
 const pages=Array.from({length:25},(_,i)=>i+1),geometry={viewBox:[0,0,1,1],rotation:0,userUnit:1},x=doc(25,{status:'draft',body:pages.map(p=>({label:'PDF 第 '+p+' 頁',lines:['Source '+p],result:['譯文 '+p]})),images:pages.map(p=>({label:'PDF 第 '+p+' 頁 · 圖片辨識待校（無）',lines:[],result:[],imageReview:{images:0,labels:0,uncertain:0,untranslated:0}}))});
 const nativeSkeleton=x.body.map((r,i)=>({p:i+1,label:r.label,view:geometry,units:r.lines.map(text=>({orig:text,text,boxes:[]}))})),pack={rawSHA:x.fileDigest,rawBytes:1024,recipe:x.recipe,pages:25,body:x.body,images:x.images,nativeSkeleton,nativeSkeletonSHA:sha(JSON.stringify(nativeSkeleton))},h=store().open();await h.save(x,{generation:0});
 const capture=async page=>createBundledCompletedVisualFrameRecord({pack,page,geometry,width:1,height:1,before:png(255),after:png(130+page),rows:[{rowId:0,source:x.body[page-1].lines[0],translation:x.body[page-1].result[0],memberOrdinals:[0],boxes:[[0,0,1,1]]}],captureRecipe:x.recipe,packageSHA:null,localCapture:true});
 const opts=page=>({generation:0,current:()=>true,source:{sha:x.fileDigest,bytes:1024},body:x.body[page-1],image:x.images[page-1],geometry});
 for(const page of pages){const frame=await capture(page);assert.ok(frame);assert.equal((await h.saveVisualPage(x,frame,opts(page))).saved,true);}
 const saved=await h.get(x);assert.equal(saved.record.visualPages.length,25);assert.deepEqual((await h.exportPortable()).rows[0].visualPages,saved.record.visualPages);assert.deepEqual(backupDocumentDTO(saved.record).visualPages,saved.record.visualPages);
 const frame=await capture(25);assert.deepEqual(await h.readVisualPage(x,25),frame);assert.equal((await h.saveVisualPage(x,{...frame,afterSHA:'0'.repeat(64)},opts(25))).reason,'digest');
});

test('full source receipt SHA-256 above former short-input ceiling equals standard digest without changing bounded authority callers',async()=>{
 const {exactSourceSHA256,boundedSourceSHA256}=await import('../src/bounded-source-sha.mjs');
 const payload='完整原始來源'.repeat(20000);assert.ok(payload.length>65536);assert.equal(exactSourceSHA256(payload),sha(payload));assert.equal(boundedSourceSHA256(payload),null);
});

test('explicit chosen portable history restores after global clear while automatic stale imports remain blocked',async()=>{
 const origin=store().open(),receiver=store().open();
 await origin.save(doc(1),{generation:0});const raw=await origin.exportPortable();
 let generation=(await receiver.snapshot()).generation;
 await receiver.clear({generation});generation=(await receiver.snapshot()).generation;
 assert.equal((await receiver.importPortable(raw,{generation})).restored,0);generation=(await receiver.snapshot()).generation;
 assert.equal((await receiver.importPortable(raw,{generation,restoreCleared:true})).restored,1);
 assert.ok(await receiver.read(doc(1).key));
});

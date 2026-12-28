import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {test} from 'node:test';
import {inflateHistory,makeDocumentHistory} from '../src/document-history.mjs';
import {packRepeat,writeRepeatCache} from '../src/repeat-cache.mjs';
import {flushFolderRemovals,makeLocalBackup,selectBackupRestore} from '../src/local-document-backup.mjs';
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

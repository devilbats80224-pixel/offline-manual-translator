import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createHash} from 'node:crypto';
import {chooseLocalBackupDirectory,localBackupFiles,makeLocalBackup} from '../src/local-document-backup.mjs';
function folder(){
 const data=new Map();let permission='granted',fail='';
 const directory={kind:'directory',queryPermission:async()=>permission,
  async getFileHandle(name,{create=false}={}){
   if(!data.has(name)){
    if(!create)throw new DOMException('missing','NotFoundError');
    data.set(name,'');
   }
   return {async getFile(){return new Blob([data.get(name)]);},
    async createWritable(){
     let pending='';
     return {async write(s){pending=s;},async abort(){pending='';},
      async close(){if(fail===name)throw new DOMException('injected write failure','QuotaExceededError');data.set(name,pending);}};
    },
   };
  },
 };
 let tail=Promise.resolve();
 const lock=fn=>{const p=tail.then(fn);tail=p.catch(()=>{});return p;};
 return {directory,data,open:()=>makeLocalBackup({directory,lock}),deny:()=>permission='denied',fail:n=>fail=n};
}
const id=x=>createHash('sha256').update(String(x)).digest('hex');
const row=(n)=>({key:id(n),fileDigest:id(n+100),recipe:id(n+200),name:'測試 '+n+'.pdf',type:'pdf',state:'saved',status:'approved',createdAt:n,updatedAt:n,
 body:[{label:'頁 '+n,result:['繁中 '+n]}],images:[],layout:[],repairs:[]});
const verifiedTerms=(revision)=>({version:1,revision,cleared:false,data:{
 corrections:JSON.stringify({schema:'paperflow-corrections-v1',items:[{scope:'field:x',source:'pump',translation:'幫浦'}]}),
 automatic:JSON.stringify({version:1,rows:[{key:id('approved'),translation:'測試'}]}),
 glossary:JSON.stringify({preset:'auto',terms:'pump = 幫浦'}),
}});
const snap=(documents=[],terms=null,epoch=0)=>({epoch,documents,terms});
test('five accepted files and vetted terms recover after browser database is gone',async()=>{
 const f=folder();let b=f.open();await b.initialize();
 await b.save(snap([1,2,3,4,5].map(row),verifiedTerms(8)));
 b=f.open();assert.equal(await b.initialize(),false);
 const x=await b.load();assert.deepEqual(x.documents.map(d=>d.body[0].result[0]),[1,2,3,4,5].map(n=>'繁中 '+n));
 assert.equal(x.terms.revision,8);assert.equal(x.documents[0].exportMeta.requiresOriginal,true);
});
test('newest corrupted falls back; a quota failure still retains latest verified version',async()=>{
 const f=folder(),b=f.open(); await b.initialize();await b.save(snap([row(1)]));await b.save(snap([row(2)]));
 assert.equal((await b.load()).sequence,2);
 f.data.set(localBackupFiles.slots[1],'truncated bad');
 assert.deepEqual((await b.load()).documents.map(d=>d.key),[row(1).key]);
 f.fail(localBackupFiles.slots[1]);
 await assert.rejects(b.save(snap([row(3)])),{name:'QuotaExceededError'});
 assert.deepEqual((await b.load()).documents.map(d=>d.key),[row(1).key]);
});
test('delete barrier survives slot corruption, stale autosave and closed storage; missing barrier fails closed',async()=>{
 const f=folder(),b=f.open();await b.initialize();await b.save(snap([row(1),row(2)],verifiedTerms(7)));await b.save(snap([row(3)]));
 await b.applyDeletion({epoch:0,keys:[row(1).key],termRevision:7});
 f.data.set(localBackupFiles.slots[1],'broken');
 let after=await f.open().load();assert.deepEqual(after.documents.map(d=>d.key),[row(2).key]);assert.equal(after.terms,null);
 await b.save(snap([row(1)],verifiedTerms(7)));after=await b.load();assert.deepEqual(after.documents.map(d=>d.key),[row(2).key]);
 await b.applyDeletion({epoch:0,clearDocuments:true});
 await assert.rejects(b.save(snap([row(2)])),{name:'DataError'});
 assert.deepEqual((await b.load()).documents,[]);
 f.data.delete(localBackupFiles.marker);
 await assert.rejects(f.open().load(),{name:'DataError'});await assert.rejects(f.open().initialize(),{name:'DataError'});
});
test('permission is not requested during save; explicit picker only and no backup of draft or bytes',async()=>{
 const f=folder(),b=f.open();await b.initialize();
 const a=row(1);a.rawPDF='SECRET_ORIGINAL_FILE';a.sidecar=new Uint8Array([123]);a.layout=[{state:'adjusted',source:'SECRET_LAYOUT_SOURCE',box:[1,2,3,4]}];
 await b.save(snap([a]));
 assert.doesNotMatch(f.data.get(localBackupFiles.slots[0]),/SECRET|rawPDF|sidecar/);
 await assert.rejects(b.save(snap([{...row(2),status:'draft'}])),{name:'DataError'});
 f.deny();await assert.rejects(b.save(snap([row(3)])),{name:'NotAllowedError'});
 let calls=0;assert.equal(await chooseLocalBackupDirectory({picker:async o=>{assert.equal(o.mode,'readwrite');calls++;return f.directory;}}),f.directory);assert.equal(calls,1);
});
test('last valid newer row and terminology survive a stale tab update',async()=>{
 const f=folder(),b=f.open();await b.initialize();
 const current={...row(1),name:'更新.pdf',updatedAt:100};
 await b.save(snap([current],verifiedTerms(12)));
 await b.save(snap([row(1),row(2)],verifiedTerms(11)));
 const state=await b.load();assert.equal(state.documents[0].name,'更新.pdf');assert.equal(state.terms.revision,12);
});
test('different content under an existing document key cannot overwrite selected-folder data',async()=>{
 const f=folder(),b=f.open();await b.initialize();const original=row(1);
 await b.save(snap([original]));
 await assert.rejects(b.save(snap([{...original,fileDigest:id('wrong'),updatedAt:999}])),{name:'DataError'});
 assert.equal((await b.load()).documents[0].fileDigest,original.fileDigest);
});
test('explicit optional draft backup preserves the warning, never promotes a draft and allows independently verified no-layout receipts',async()=>{
 const f=folder(),b=f.open();await b.initialize();
 const ready=row(1), draft={...row(2),layout:[{state:'image-caption-unplaced',reason:'未回原位'}]};
 await b.save(snap([ready]));assert.equal((await b.load()).documents[0].status,'approved');
 await assert.rejects(b.save(snap([draft])),{name:'DataError'});
 await b.save(snap([draft]),{includeDrafts:true});
 const saved=(await b.load()).documents.find(d=>d.key===draft.key);
 assert.equal(saved.status,'draft');assert.equal(saved.layout[0].reason,'未回原位');
});
test('known rejected automatic wording stays blocked after folder recovery',async()=>{
 const f=folder(),b=f.open();await b.initialize();
 const v=verifiedTerms(9), k=id('keep blocked');
 v.data.automatic=JSON.stringify({version:1,rows:[{key:k,blocked:true}]});
 await b.save(snap([],v));
 assert.deepEqual(JSON.parse((await b.load()).terms.data.automatic).rows,[{key:k,blocked:true}]);
});

test('folder snapshot restores exact reviewed slots without downgrading them to ordinary terms',async()=>{
 const folderFixture=folder(), backup=folderFixture.open(); await backup.initialize();
 const v=verifiedTerms(9), edition=id('original PDF edition');
 const source='Fig 81b: Unloading Diamond ScrubPAD™ onto UltraSOLV® Sponge';
 const slot={scope:'fab:document-'+edition,source,translation:'圖 81b：把鑽石研磨墊（Diamond ScrubPAD™）上的沉積物轉到無塵清潔海綿（UltraSOLV®）上。',
  association:{version:1,state:'owner-approved',edition,page:2,rotation:0,role:'figure',
   unitSha:id(source),approvalSha:id('source approval'),boxes:[[20,151,190,10]],
   neighbors:[id('Previous nearby text.'),id('Next nearby text.')]}};
 const ordinary=JSON.parse(v.data.corrections);
 v.data.corrections=JSON.stringify({...ordinary,reviewedSlots:[slot]});
 await backup.save(snap([],v));
 const second=folderFixture.open();
 assert.deepEqual(JSON.parse((await second.load()).terms.data.corrections),{...ordinary,reviewedSlots:[slot]});
 for(const bad of [{...ordinary,reviewedSlots:[slot,slot]},
   {...ordinary,reviewedSlots:[{...slot,association:{...slot.association,state:'held'}}]},
   {...ordinary,items:[slot]}]){
  await assert.rejects(backup.save(snap([],{...v,revision:10,data:{...v.data,corrections:JSON.stringify(bad)}})),{name:'DataError'});
 }
 await second.applyDeletion({epoch:0,termRevision:9});
 assert.equal((await folderFixture.open().load()).terms,null);
});

test('recycle barrier may release only explicitly recoverable identities; legacy and permanent deleted documents cannot revive',async()=>{
 const f=folder(),b=f.open();await b.initialize();const a=row(1),c=row(2);await b.save(snap([a,c]));
 await b.applyRecycleDeletion({epoch:0,keys:[a.key]});let state=await b.load();assert.deepEqual(state.documents.map(x=>x.key),[c.key]);assert.deepEqual(state.recoverable,[a.key]);
 await b.applyRecycleRestore({epoch:0,documents:[{...a,updatedAt:a.updatedAt+5}]});state=await b.load();assert.equal(state.documents.length,2);assert.equal(state.removed.includes(a.key),false);
 await b.applyRecycleDeletion({epoch:0,keys:[a.key]});await b.applyDeletion({epoch:0,keys:[a.key]});
 await assert.rejects(b.applyRecycleRestore({epoch:0,documents:[{...a,updatedAt:a.updatedAt+10}]}),/永久刪除/u);
 // A stale soft deletion cannot turn a legacy hard delete back into recoverable.
 await b.applyRecycleDeletion({epoch:0,keys:[a.key]});state=await b.load();assert.equal((state.recoverable??[]).includes(a.key),false);assert.equal(state.documents.some(x=>x.key===a.key),false);
});
test('interrupted explicit folder restoration keeps prior deletion barrier; retry validates the intended new snapshot',async()=>{
 const f=folder(),b=f.open(),a=row(1);await b.initialize();await b.save(snap([a]));await b.applyRecycleDeletion({epoch:0,keys:[a.key]});
 f.fail(localBackupFiles.marker);await assert.rejects(b.applyRecycleRestore({epoch:0,documents:[{...a,updatedAt:a.updatedAt+1}]}),{name:'QuotaExceededError'});
 assert.deepEqual((await f.open().load()).documents,[]);
 f.fail('');await b.applyRecycleRestore({epoch:0,documents:[{...a,updatedAt:a.updatedAt+1}]});assert.equal((await b.load()).documents[0].key,a.key);
});

test('full backup retains actual long layout strings and all valid source boxes rather than silently omitting above old limits',async()=>{
 const f=folder(),b=f.open();await b.initialize();
 const a=row(1),boxes=Array.from({length:301},(_,i)=>[i,0,i+1,1]),renderedLines=Array.from({length:301},(_,i)=>'繁中'.repeat(i===0?1501:1));
 a.layout=[{state:'adjusted',translation:'譯'.repeat(1025),boxes,renderedLines}];await b.save(snap([a]));assert.deepEqual((await b.load()).documents[0].layout,a.layout);
 const bad=structuredClone(a);bad.layout[0].boxes[0]=[0,0,Infinity,1];await assert.rejects(b.save(snap([bad])),{name:'DataError'});assert.deepEqual((await b.load()).documents[0].layout,a.layout);
});

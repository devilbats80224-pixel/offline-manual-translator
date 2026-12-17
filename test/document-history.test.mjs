import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {test} from 'node:test';
import {inflateHistory,makeDocumentHistory} from '../src/document-history.mjs';
import {packRepeat,writeRepeatCache} from '../src/repeat-cache.mjs';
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

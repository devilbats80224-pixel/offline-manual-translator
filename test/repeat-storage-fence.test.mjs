import assert from 'node:assert/strict';
import test from 'node:test';
import {
 readRepeatCache, writeRepeatCache, repeatKey, repeatClearEpochKey,
 readRepeatStorage, clearRepeatStorage, removeRepeatStorage, commitRepeatStorage, isRepeatStorageCurrent,
} from '../src/repeat-cache.mjs';

const id=n=>String(n).repeat(64);
const receipt={body:[],images:[]};
const deferred=()=>{let release;const promise=new Promise(r=>{release=r;});return {promise,release};};
function fixture(values={}){
 const cells=new Map(Object.entries(values));
 return {
  get length(){return cells.size;},
  key:i=>[...cells.keys()][i]??null,
  getItem:key=>cells.get(key)??null,
  setItem:(key,value)=>cells.set(key,value),
  removeItem:key=>cells.delete(key),
 };
}

test('in-flight save cannot resurrect an existing row or populate a cache cleared while empty',async()=>{
 for(const before of [writeRepeatCache('',id(1),receipt),null]){
  const a=fixture(before?{[repeatKey]:before}:{});
  const old=readRepeatStorage(a);
  const proof=deferred();
  const saving=(async()=>{
   await proof.promise;
   return commitRepeatStorage(a,old,id(2),receipt);
  })();
  await clearRepeatStorage(a,{locks:null,token:()=> 'new-generation'});
  assert.equal(a.getItem(repeatKey),null);
  assert.equal(a.getItem(repeatClearEpochKey),'isolated:new-generation');
  proof.release();
  assert.equal(await saving,false);
  assert.equal(readRepeatCache(readRepeatStorage(a).raw,id(1)),null);
  assert.equal(await commitRepeatStorage(a,readRepeatStorage(a),id(3),receipt),true);
  assert.ok(readRepeatCache(readRepeatStorage(a).raw,id(3)));
 }
});

test('stale alias cannot publish, resurrect or replace a genuinely new result saved in the other tab',async()=>{
 const a=fixture({[repeatKey]:writeRepeatCache('',id(1),receipt,{aliases:[id(4)]}),'sop.recent':'unchanged','paperflow.private-corrections.v1':'unchanged'});
 const old=readRepeatStorage(a);
 const proof=deferred();
 const promoting=(async()=>{
  const entry=readRepeatCache(old.raw,id(4));
  await proof.promise;
  if(!isRepeatStorageCurrent(a,old))return false;
  return commitRepeatStorage(a,old,id(2),entry,{aliases:[id(4)],requireSameRaw:true});
 })();
 await clearRepeatStorage(a,{locks:null,token:()=> 'after-clear'});
 assert.equal(await commitRepeatStorage(a,readRepeatStorage(a),id(3),receipt),true);
 proof.release();
 assert.equal(await promoting,false);
 const {raw}=readRepeatStorage(a);
 assert.equal(readRepeatCache(raw,id(1)),null);
 assert.equal(readRepeatCache(raw,id(2)),null);
 assert.ok(readRepeatCache(raw,id(3)));
 assert.equal(a.getItem('sop.recent'),'unchanged');
 assert.equal(a.getItem('paperflow.private-corrections.v1'),'unchanged');
});

test('fresh saves preserve same-epoch updates, and stale aliases do not replace newer same-epoch data',async()=>{
 const a=fixture();
 const before=readRepeatStorage(a);
 assert.equal(await commitRepeatStorage(a,before,id(1),receipt),true);
 assert.equal(await commitRepeatStorage(a,before,id(2),receipt,{requireSameRaw:true}),false);
 assert.equal(await commitRepeatStorage(a,before,id(3),receipt),true);
 assert.ok(readRepeatCache(readRepeatStorage(a).raw,id(1)));
 assert.ok(readRepeatCache(readRepeatStorage(a).raw,id(3)));
});

test('the fence rejects old-client payload after clear and preserves pre-clear legacy data',async()=>{
 const original=writeRepeatCache('',id(1),receipt);
 const a=fixture({[repeatKey]:original});
 assert.equal(readRepeatStorage(a).raw,original);
 await clearRepeatStorage(a,{locks:null,token:()=> 'after-clear'});
 a.setItem(repeatKey,original);
 assert.equal(readRepeatStorage(a).raw,null);
 for(const n of [2,3,4,5]){
  assert.equal(await commitRepeatStorage(a,readRepeatStorage(a),id(n),receipt),true);
 }
 const {raw}=readRepeatStorage(a);
 assert.equal(JSON.parse(raw).rows.length,3);
 assert.equal(readRepeatCache(raw,id(2)),null);
 const huge={body:['x'.repeat(1_500_000)],images:[]};
 assert.equal(await commitRepeatStorage(a,readRepeatStorage(a),id(1),huge),false);
 assert.equal(readRepeatStorage(a).raw,raw);
});

test('blocked storage never reports a clear or turns an inaccessible epoch into legacy data',async()=>{
 const a={getItem(){throw Error('denied');},setItem(){throw Error('denied');},removeItem(){throw Error('denied');}};
 assert.equal(readRepeatStorage(a),null);
 await assert.rejects(clearRepeatStorage(a,{token:()=> 'new'}),/denied/u);
 assert.equal(await commitRepeatStorage(a,null,id(1),receipt),false);
});

test('clear and final writes share an opt-in exclusive browser lock; external proof never holds it',async()=>{
 const calls=[];
 const locks={request(name,fn){calls.push(name);return Promise.resolve().then(fn);}};
 const a=fixture();
 const snapshot=readRepeatStorage(a);
 await clearRepeatStorage(a,{locks,token:()=> 'new'});
 assert.equal(await commitRepeatStorage(a,snapshot,id(1),receipt,{locks}),false);
 assert.equal(await commitRepeatStorage(a,readRepeatStorage(a),id(2),receipt,{locks}),true);
 assert.equal(new Set(calls).size,1);
 assert.equal(calls.length,3);
});

test('an unlocked late low-level write cannot mask the newer epoch or leave its old payload behind',async()=>{
 const a=fixture();
 await clearRepeatStorage(a,{locks:null,token:()=> 'first'});
 const started=readRepeatStorage(a),firstKey=repeatKey+':isolated:first';
 const set=a.setItem;
 a.setItem=(key,value)=>{
  if(key===firstKey){
   set(repeatClearEpochKey,'isolated:second');
   set(repeatKey+':isolated:second',writeRepeatCache('',id(3),receipt,{epoch:'isolated:second'}));
  }
  set(key,value);
 };
 assert.equal(await commitRepeatStorage(a,started,id(1),receipt,{locks:null}),false);
 assert.equal(a.getItem(firstKey),null);
 assert.ok(readRepeatCache(readRepeatStorage(a).raw,id(3)));
});

test('a context without locks does not overwrite the exact locked payload',async()=>{
 const a=fixture();
 const locks={request:(_name,work)=>Promise.resolve().then(work)};
 await clearRepeatStorage(a,{locks,token:()=> 'locked'});
 assert.equal(await commitRepeatStorage(a,readRepeatStorage(a),id(2),receipt,{locks}),true);
 const original=readRepeatStorage(a).raw;
 assert.ok(readRepeatCache(original,id(2)));
 assert.equal(await commitRepeatStorage(a,readRepeatStorage(a),id(3),receipt,{locks:null}),false);
 assert.equal(readRepeatStorage(a).raw,original);
});

test('the app’s normal save and alias-promotion call sites both honor an interleaved clear',{timeout:3000},async()=>{
 const {readFile}=await import('node:fs/promises');
 const source=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
 const saveStart=source.indexOf('async function saveRepeat(j,');
 const saveEnd=source.indexOf('\nfunction setButtons()',saveStart);
 const aliasStart=source.indexOf('      const started=readRepeatStorage(localStorage),raw=started?.raw;');
 const aliasEnd=source.indexOf('     }catch{}\n     if(visualPackageStall)throw visualPackageStall;',aliasStart);
 assert.ok(saveStart>=0&&saveEnd>saveStart&&aliasStart>=0&&aliasEnd>aliasStart);
 const AsyncFunction=Object.getPrototypeOf(async function(){}).constructor;
 for(const mode of ['save','alias']){
  const localStorage=fixture({[repeatKey]:writeRepeatCache('',id(1),receipt)});
  const arrived=deferred(),proof=deferred();
  const sameContextPageProofs=()=>{arrived.release();return proof.promise;};
  const repeatOption={checkbox:{checked:true}};
  const j={doc:{hasEnglish:false,sections:[]},sections:[]};
  const testEnv={
   fullSopOffline:false,$:()=>repeatOption.checkbox,readyDocument:()=>true,automaticImageReview:()=>false,
   ocrReady:()=>false,activeGlossary:()=>'',repeatLookupKeys:async(_j,options)=>options?.visual?[]:[id(2)],
   repeatOption,localStorage,repeatKey,packRepeat:()=>receipt,sameContextPageProofs,readRepeatCache,
   readRepeatStorage,historyRepeatAllowed:async()=>true,commitRepeatStorage:(storage,snapshot,key,value,options)=>commitRepeatStorage(storage,snapshot,key,value,{...options,locks:null}),isRepeatStorageCurrent,
   keys:[id(2),id(1)],j,inflateRepeat:item=>item,
  };
  const actual=mode==='save'
   ?source.slice(saveStart,saveEnd)+'\nreturn await saveRepeat(j);'
   :'let receipt=[],imageSections=[],repairs=[],glossary,imageGlossary;\n'+source.slice(aliasStart,aliasEnd)+'\nreturn j.resumed===true;';
  const running=new AsyncFunction(...Object.keys(testEnv),actual)(...Object.values(testEnv));
  await Promise.race([arrived.promise,running.then(()=>{throw Error(mode+" exited before its proof boundary");})]);
  await clearRepeatStorage(localStorage,{locks:null,token:()=> 'app-clear'});
  assert.equal(await commitRepeatStorage(localStorage,readRepeatStorage(localStorage),id(3),receipt,{locks:null}),true);
  proof.release(null);
  assert.equal(await running,false,mode);
  const {raw}=readRepeatStorage(localStorage);
  assert.equal(readRepeatCache(raw,id(1)),null,mode);
  assert.equal(readRepeatCache(raw,id(2)),null,mode);
  assert.ok(readRepeatCache(raw,id(3)),mode);
 }
});


test('repeated clears retire only owned payloads including interrupted old generations',async()=>{
 const a=fixture({
  [repeatKey]:'old',
  [repeatKey+':locked:crash-orphan']:'stale',
  [repeatKey+':isolated:another-orphan']:'stale',
  [repeatKey+':foreign-name']:'do not remove',
  'sop.recent':'do not remove',
 });
 for(let i=0;i<12;i++){
  await clearRepeatStorage(a,{locks:null,token:()=> 'cycle-'+i});
  assert.equal(a.length,3,'two neighboring keys and the small generation fence remain');
  assert.equal(a.getItem(repeatKey),null);
  assert.equal(a.getItem(repeatKey+':locked:crash-orphan'),null);
  assert.equal(a.getItem(repeatKey+':isolated:another-orphan'),null);
  assert.equal(a.getItem(repeatKey+':foreign-name'),'do not remove');
  assert.equal(a.getItem('sop.recent'),'do not remove');
  await commitRepeatStorage(a,readRepeatStorage(a),id(2),receipt,{locks:null});
  assert.equal(a.length,4,'only one owned cache payload survives a save');
 }
});

test('a rejected browser lock does not fall back to an unsynchronized mutation',async()=>{
 const original=writeRepeatCache('',id(1),receipt);
 const a=fixture({[repeatKey]:original});
 const locks={request(){return Promise.reject(Error('lock unavailable'));}};
 await assert.rejects(clearRepeatStorage(a,{locks,token:()=> 'new'}),/lock unavailable/u);
 await assert.rejects(commitRepeatStorage(a,readRepeatStorage(a),id(2),receipt,{locks}),/lock unavailable/u);
 assert.equal(a.getItem(repeatClearEpochKey),null);
 assert.equal(a.getItem(repeatKey),original);
});

test('actual partial-page reuse fence retires cached candidates during awaited revalidation after clear or optout',async()=>{
 const {readFile}=await import('node:fs/promises');
 const {revalidateChangedRepeatBody,isRepeatReuseCurrent}=await import('../src/repeat-cache.mjs');
 const {parseGlossary}=await import('../src/core.mjs');
 const {defaultTerms}=await import('../src/glossary.mjs');
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
 const start=app.indexOf('function partialRepeatReuseFence('),end=app.indexOf('async function sameContextPageProofs(',start);
 assert.ok(start>=0&&end>start,'source app must capture the real reuse-specific epoch/toggle fence');
 const original=writeRepeatCache('',id(1),receipt),store=fixture({[repeatKey]:original});
 const state={checked:true,revision:0,source:true};
 const make=Function('partialRepeatFence','repeatOption','repeatRevision','isRepeatReuseCurrent','localStorage',app.slice(start,end)+'return partialRepeatReuseFence')(
  ()=>()=>state.source,{checkbox:state},()=>state.revision,isRepeatReuseCurrent,store
 );
 const source='Rinse the shield with DI water.',target='用去離子水沖洗遮罩。';
 const section={p:1,label:'PDF 第 1 頁',units:[{text:source,orig:source,boxes:[]}]};
 const cached={label:section.label,lines:[source],result:[target]};
 const args={section,cached,terms:parseGlossary(defaultTerms('fab')),context:{nativePageLines:[source],maintenanceContext:true,documentMaintenanceContext:true},hasConflict:()=>false};
 const initial=make({},readRepeatStorage(store));
 assert.ok(await revalidateChangedRepeatBody({...args,current:initial}));
 for(const change of [
  ()=>{state.checked=false;state.revision++;},
  ()=>{state.checked=false;state.revision++;state.checked=true;state.revision++;},
  async()=>{await clearRepeatStorage(store,{locks:null,token:()=> 'delayed-clear'});},
  ()=>{store.setItem(repeatKey,writeRepeatCache(original,id(2),receipt));}
 ]){
  state.checked=true;state.revision++;
  if(store.getItem(repeatClearEpochKey)!==null)store.removeItem(repeatClearEpochKey);
  store.setItem(repeatKey,original);
  const current=make({},readRepeatStorage(store));
  assert.equal(current(),true);
  const pending=revalidateChangedRepeatBody({...args,current});
  await change();
  assert.equal(await pending,null,'old candidate must not reach native output after awaited verification');
  assert.equal(current(),false);
 }
});


test('specific recycled cache row and aliases are retired without evicting unrelated active results or letting pre-delete writers revive it',async()=>{
 const first=writeRepeatCache('',id(1),receipt,{aliases:[id(4)]});
 const raw=writeRepeatCache(first,id(2),receipt,{aliases:[id(5)]});
 const a=fixture({[repeatKey]:raw,'sop.recent':'unchanged'}),old=readRepeatStorage(a);
 await removeRepeatStorage(a,[id(1)],{locks:null,token:()=> 'selective'});
 const current=readRepeatStorage(a);assert.equal(readRepeatCache(current.raw,id(1)),null);assert.equal(readRepeatCache(current.raw,id(4)),null);
 assert.ok(readRepeatCache(current.raw,id(2)));assert.ok(readRepeatCache(current.raw,id(5)));
 assert.equal(await commitRepeatStorage(a,old,id(1),receipt,{locks:null}),false);
 assert.equal(a.getItem('sop.recent'),'unchanged');
 await removeRepeatStorage(a,[id(5)],{locks:null,token:()=> 'selective-alias'});
 assert.equal(readRepeatCache(readRepeatStorage(a).raw,id(2)),null);
});

test('actual new-document cache gate rejects recycled, purged and stale-generation jobs while unrelated originals still translate',async()=>{
 const {readFile}=await import('node:fs/promises');
 const source=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
 const start=source.indexOf('async function historyIdentity(j,'),end=source.indexOf('async function saveHistory(j,observe)',start);
 const gate=source.match(/const keys=approved\|\|partial\|\|j\.historyRestored\|\|j\.historyLegacyBlocked[^\n]+;/u)?.[0];
 assert.ok(start>=0&&end>start&&gate);
 const AsyncFunction=Object.getPrototypeOf(async function(){}).constructor;
 const statuses=[{deleted:true,generation:3},{deleted:false,generation:4},{deleted:false,generation:3}];
 const job={doc:{fileDigest:id(1)},historyGeneration:3};
 for(const state of statuses){
  const calls=[];
  const env={historyStore:{get:async identity=>{calls.push(['history',identity.key]);return state;}},historyOption:{checkbox:{checked:false}},historyRecipe:()=>id(2),
   repeatLookupKeys:async(_j,opts)=>{calls.push(opts.history?'identity':'reuse');return [id(3)];},approved:false,partial:false,j:job};
  const actual=source.slice(start,end)+'\n'+gate+'\nreturn keys;';
  const result=await new AsyncFunction(...Object.keys(env),actual)(...Object.values(env));
  assert.equal(result.length,state.deleted||state.generation!==job.historyGeneration?0:1);
  assert.deepEqual(calls.slice(0,2),['identity',['history',id(3)]],'mixed history disabled / repeat enabled still checks durable tombstone');
  if(state.deleted)assert.ok(!calls.includes('reuse'),'fresh original must take ordinary translation path, not cached result');
 }
 assert.match(source,/await removeRepeatStorage\(localStorage,retireRepeat\)/u);
});

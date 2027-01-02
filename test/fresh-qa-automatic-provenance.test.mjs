import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createFreshQaAutomaticProvenance} from '../src/fresh-qa-automatic-provenance.mjs';
import {createDurableMemory,readOwnAutomaticMemoryReadback} from '../src/local-durable-memory.mjs';
import {readFile} from 'node:fs/promises';
const seed={key:'a'.repeat(64),translation:'已核准種子'},row={key:'b'.repeat(64),translation:'已核准當輪'},other={key:'c'.repeat(64),translation:'另一核准當輪'},serialize=rows=>JSON.stringify({version:1,rows}),bundled=rows=>rows.every(r=>r.key===seed.key&&r.translation===seed.translation&&Object.keys(r).length===2),make=()=>createFreshQaAutomaticProvenance({bundled,serialize}),safe=()=>true;
async function fixture(base,{afterWrite=()=>{},beforeRead=()=>{}}={}){
 let disk;const move=async update=>{if(update){const next=update(structuredClone(disk));if(next!==undefined){const initial=disk===undefined;disk=structuredClone(next);if(!initial)afterWrite();}}else beforeRead(()=>disk,record=>{disk=structuredClone(record);});return structuredClone(disk);};
 const store=createDurableMemory({move,validate:o=>({automatic:o.automatic,corrections:o.corrections,glossary:o.glossary}),seed:()=>({automatic:serialize(base),corrections:'',glossary:''})});await store.start();return store;
}
async function commit(store,stage,base,next,{allowed=safe,expected=serialize(base)}={}){
 let accepted=false,receipt=null;
 try{await store.save({automatic:serialize(next)},{allowed,expected:{automatic:expected,corrections:'',glossary:''},onOwnAutomaticReadback:token=>{receipt=token;accepted=stage.commitOwnReadback({next,receipt:token});},onOwnAutomaticReadbackRefusal:stage.noteWriterRefusal});}catch{}
 return {accepted,receipt};
}
test('old global bundled-only gate rejects actual verified same-run CAS additions; authorized capture follows only exact own committed per-row witnesses',async()=>{
 const p=make(),base=[seed],next=[seed,row],store=await fixture(base);
 assert.equal(bundled(next),false);assert.equal(p.current(base,true),true);
 const stage=p.stage(base,true);stage.observe(row);
 assert.equal(p.current(next,true),false,'not durable yet');
 assert.equal((await commit(store,stage,base,next)).accepted,true);
 assert.equal(p.current(next,true),true);assert.equal(p.current(next,false),false,'production not admitted');
 const stage2=p.stage(next,true),next2=[seed,row,other];stage2.observe(other);
 assert.ok((await commit(store,stage2,next,next2)).accepted);assert.ok(p.current(next2,true));
});
test('exact own CAS proof persists after independent UI/source lease release between actual write and readback; no global publisher gate is removed',async()=>{
 let active=true;const p=make(),base=[seed],next=[seed,row],store=await fixture(base,{afterWrite:()=>{active=false;}});
 const stage=p.stage(base,true);stage.observe(row);
 const result=await commit(store,stage,base,next,{allowed:()=>active});
 assert.equal(active,false,'outer lease changed after real native CAS');
 assert.equal(result.accepted,true);
 assert.equal(readOwnAutomaticMemoryReadback(result.receipt).beforeAutomatic,serialize(base));
 assert.equal(p.current(next,true),true);
 assert.equal(p.current(next,false),false);
});
test('no import/manual/unconfirmed/different row, blocked or changed target, pending native action or nonbundled initial memory',async()=>{
 for(const [newRow,seen] of [[row,false],[{...row,blocked:true},true],[{...row,pendingNativeActions:[{}]},true],[{...seed,translation:'改寫'},true]]){
  const p=make(),base=[seed],next=newRow.key===seed.key?[newRow]:[seed,newRow],stage=p.stage(base,true);
  if(seen)stage.observe(newRow);
  const store=await fixture(base);assert.equal((await commit(store,stage,base,next)).accepted,false);assert.equal(p.current(next,true),false);
 }
 const p=make();assert.equal(p.stage([row],true),null);assert.equal(p.stage([seed],false),null);
 const base=[seed],next=[seed,{...row}],stage=p.stage(base,true);stage.observe(row);
 const store=await fixture(base);assert.equal((await commit(store,stage,base,next)).accepted,false,'consumer cloned/imported row not actual learner output');
});
test('stale pre-write guard, rebase, wrong expected base and later foreign record cannot issue a provenance CAS receipt',async()=>{
 const base=[seed],next=[seed,row],p=make(),stage=p.stage(base,true);stage.observe(row);
 let store=await fixture(base);assert.equal((await commit(store,stage,base,next,{allowed:()=>false})).receipt,null);assert.equal(p.current(next,true),false);
 store=await fixture(base);assert.equal((await commit(store,stage,base,next,{expected:'wrong'})).receipt,null);assert.equal(p.current(next,true),false);
 let wrote=false;store=await fixture(base,{afterWrite:()=>{wrote=true;},beforeRead:(get,set)=>{if(wrote){const old=get();set({...old,revision:old.revision+1,data:{...old.data,automatic:serialize([...next,other])}});wrote=false;}}});
 assert.equal((await commit(store,stage,base,next)).receipt,null,'later newer readback is not own exact CAS');assert.equal(p.current(next,true),false);
 assert.equal(stage.commitOwnReadback({next,receipt:{beforeAutomatic:serialize(base),afterAutomatic:serialize(next),beforeRevision:1,afterRevision:2}}),false);
});
test('metadata-only exact verified source action may retain same target; mutated row rejected',async()=>{
 const p=make(),base=[seed],updated={...seed,nativeActions:[{schema:'local-native-approved-owner-v1',edition:'d'.repeat(64),page:1,profile:'fab',role:'body',ordinals:[0],sourceSHA:'e'.repeat(64),ownerSHA:'f'.repeat(64),termsSHA:'0'.repeat(64)}]},next=[updated],stage=p.stage(base,true);stage.observe(updated);
 assert.ok((await commit(await fixture(base),stage,base,next)).accepted);assert.ok(p.current(next,true));
 updated.nativeActions[0].page=2;assert.equal(p.current(next,true),false);
});
test('actual app observes only verified ordinary, typed and contextual learners and actual own CAS readback, never imports',async()=>{
 const [app,learner]=await Promise.all([readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),readFile(new URL('../src/automatic-translation-memory.mjs',import.meta.url),'utf8')]);
 assert.match(app,/freshQaAutomaticProvenance\.stage\(base,true,bytes\):null;\s*const next=learnVerifiedContextualTranslations\(base,tokens,\{allowed,onReport:r=>\{report=r;\},onVerifiedRow:qaWrite\?\.observe\}/u);
 assert.match(app,/onOwnAutomaticReadback:qaWrite\?receipt=>qaWrite\.commitOwnReadback\(\{next,receipt\}\):null/u);
 assert.match(app,/learnFinishedTranslations\(savedState,proposals,\{[^\n]+onVerifiedRow:qaWrite\?\.observe/u);
 assert.match(app,/learnNativeTypedOccurrenceTranslations\(ordinary,typedTokens,\{allowed,onReport:r=>\{typedReport=r;\},onVerifiedRow:qaWrite\?\.observe\}/u);
 assert.match(app,/onOwnAutomaticReadback:qaWrite\?receipt=>qaWrite\.commitOwnReadback\(\{next:memory,receipt\}\):null/u);
 assert.match(learner,/if\(!verified\)\{report\.reproofRejected\+\+;continue;\}[\s\S]*?memory\.push\(addition\);report\.newPairs\+\+;onVerifiedRow\?\.\(addition\)/u);
 assert.equal((app.match(/qaWrite\.commitOwnReadback\(/gu)??[]).length,2);
});
test('real durable readback reconstructs every row; exact serialization remains admitted but unknown data and conflict reactivation does not',async()=>{
 const p=make(),base=[seed],next=[seed,row],store=await fixture(base),stage=p.stage(base,true);stage.observe(row);
 assert.ok((await commit(store,stage,base,next)).accepted);
 const clone=JSON.parse(JSON.stringify(next));assert.ok(p.current(clone,true));assert.equal(p.current([...clone,other],true),false);
 const stage2=p.stage(clone,true),blocked={key:row.key,blocked:true};stage2.observe(blocked,{nonAuthority:true});const next2=[clone[0],blocked];
 assert.ok((await commit(store,stage2,clone,next2)).accepted);assert.ok(p.current(JSON.parse(JSON.stringify(next2)),true));
 assert.equal(p.current([{...seed},row],true),false);assert.equal(p.current(JSON.parse(JSON.stringify(next2)),false),false);
});
test('blocked is non-authority: explicit same-run verified source conflict callback required; unauthenticated or newly invented block rejects',async()=>{
 for(const [blocked,old,observed] of [[{key:seed.key,blocked:true},[seed],false],[{key:row.key,blocked:true},[seed],true],[{key:seed.key,blocked:true,translation:'改寫'},[seed],true]]){
  const p=make(),stage=p.stage(old,true);if(observed)stage.observe(blocked,{nonAuthority:true});
  const next=blocked.key===seed.key?[blocked]:[seed,blocked];assert.equal((await commit(await fixture(old),stage,old,next)).accepted,false);
 }
});

test('QA-only diagnostics report the first exact closed stage/refusal and counts, never any source key/target',async()=>{
 const p=make(),base=[seed],next=[seed,row];assert.equal(p.stage(base,true,'wrong-bytes'),null);
 assert.equal(p.diagnostics().firstRefusal,'stage-expected-bytes-mismatch');
 const stage=p.stage(base,true);const store=await fixture(base);assert.equal((await commit(store,stage,base,next)).accepted,false);
 const r=p.diagnostics();assert.equal(r.stageAttempts,2);assert.equal(r.stageAccepted,1);assert.equal(r.ownReadbacks,1);assert.equal(r.committed,0);assert.equal(r.lastRefusal,'commit-unobserved-row');assert.equal(r.knownRowCount,1);
 assert.ok(!JSON.stringify(r).includes(seed.key));assert.ok(!JSON.stringify(r).includes(seed.translation));
 const q=make(),nextStage=q.stage(base,true);nextStage.observe(row);assert.equal((await commit(await fixture(base),nextStage,base,next,{allowed:()=>false})).receipt,null);
 assert.equal(q.diagnostics().firstRefusal,'writer-precondition-held');assert.equal(q.diagnostics().ownReadbacks,0);
});

test('own guarded CAS canonical retirement is durable even when validated automatic bytes differ from proposal; obsolete meaning never becomes active and next exact stage rebases',async()=>{
 const {execFileSync}=await import('node:child_process');
 const {readAutomaticMemory,serializeAutomaticMemory}=await import('../src/automatic-translation-memory.mjs');
 const {exactSourceSHA256}=await import('../src/bounded-source-sha.mjs');
 const retired=JSON.parse(await readFile(new URL('../src/retired-bundled-contextual-memory-keys.json',import.meta.url),'utf8'));
 const historic=JSON.parse(execFileSync('git',['cat-file','blob','54e4aa1111dae62038bc94b4136d5dc12a6b8774']));
 const x=historic.rows.find(r=>retired.rows.some(t=>t.key===r.key&&t.targetSHA===r.targetSHA));
 assert.ok(x&&exactSourceSHA256(x.translation)===x.targetSHA);
 const nativeAction={schema:'local-native-approved-owner-v1',edition:x.edition,page:x.page,profile:'fab',role:'body',ordinals:[x.ordinal],sourceSHA:x.sourceSHA,ownerSHA:'f'.repeat(64),termsSHA:'e'.repeat(64)};
 const old={key:x.key,translation:x.translation,nativeActions:[nativeAction]},base=[seed],proposal=[seed,row,old];
 const canonical=readAutomaticMemory(serializeAutomaticMemory(proposal));assert.equal(canonical.length,3);assert.equal(canonical[2].blocked,true);assert.equal('translation' in canonical[2],false);
 let disk;const move=async update=>{if(update){const next=update(structuredClone(disk));if(next!==undefined)disk=structuredClone(next);}return structuredClone(disk);};
 const store=createDurableMemory({move,seed:()=>({automatic:serialize(base),corrections:'',glossary:''}),validate:x=>({...x,automatic:serializeAutomaticMemory(readAutomaticMemory(x.automatic))})});await store.start();
 const p=make(),stage=p.stage(base,true);stage.observe(row);stage.observe(old);
 assert.ok((await commit(store,stage,base,proposal)).accepted);
 assert.ok(p.current(canonical,true));assert.equal(p.current(proposal,true),false);
 const stage2=p.stage(canonical,true),next=[...canonical,other];stage2.observe(other);assert.ok((await commit(store,stage2,canonical,next)).accepted);
 assert.ok(p.current(next,true));assert.equal(await store.peek().then(v=>v.data.automatic),serialize(next));
});

test('arbitrary validator modification cannot mint canonical retirement own-write provenance',async()=>{
 let disk;const move=async update=>{if(update){const next=update(structuredClone(disk));if(next!==undefined)disk=structuredClone(next);}return structuredClone(disk);};
 const base=[seed],proposal=[seed,row],altered=[seed,other];
 const store=createDurableMemory({move,seed:()=>({automatic:serialize(base),corrections:'',glossary:''}),validate:x=>({...x,automatic:x.automatic===serialize(proposal)?serialize(altered):x.automatic})});await store.start();
 const p=make(),stage=p.stage(base,true);stage.observe(row);
 assert.equal((await commit(store,stage,base,proposal)).receipt,null);
 assert.equal(p.current(altered,true),false);assert.equal(p.current(proposal,true),false);
});

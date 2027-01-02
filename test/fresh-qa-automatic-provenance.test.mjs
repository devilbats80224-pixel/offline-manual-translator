import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createFreshQaAutomaticProvenance} from '../src/fresh-qa-automatic-provenance.mjs';
import {readFile} from 'node:fs/promises';
const seed={key:'a'.repeat(64),translation:'已核准種子'},row={key:'b'.repeat(64),translation:'已核准當輪'},other={key:'c'.repeat(64),translation:'另一核准當輪'},serialize=rows=>JSON.stringify({version:1,rows}),bundled=rows=>rows.every(r=>r.key===seed.key&&r.translation===seed.translation&&Object.keys(r).length===2),make=()=>createFreshQaAutomaticProvenance({bundled,serialize}),safe=()=>true;
test('old global bundled-only gate rejects actual verified same-run CAS additions; authorized capture follows only exact committed per-row witnesses',()=>{
 const p=make(),base=[seed],next=[seed,row];
 assert.equal(bundled(next),false);assert.equal(p.current(base,true),true);
 const stage=p.stage(base,true);stage.observe(row);
 assert.equal(p.current(next,true),false,'not durable yet');
 assert.equal(stage.commit({next,observedBytes:serialize(next),ownWriteConfirmed:true,allowed:safe}),true);
 assert.equal(p.current(next,true),true);assert.equal(p.current(next,false),false,'production not admitted');
 const stage2=p.stage(next,true),next2=[seed,row,other];stage2.observe(other);
 assert.ok(stage2.commit({next:next2,observedBytes:serialize(next2),ownWriteConfirmed:true,allowed:safe}));assert.ok(p.current(next2,true));
});
test('no import/manual/unconfirmed/different row, blocked or changed target, pending native action or nonbundled initial memory',()=>{
 for(const [newRow,seen,bytes,confirmed,allowed] of [[row,false,null,true,safe],[row,true,'stale',true,safe],[row,true,null,false,safe],[row,true,null,true,()=>false],[{...row,blocked:true},true,null,true,safe],[{...row,pendingNativeActions:[{}]},true,null,true,safe],[{...seed,translation:'改寫'},true,null,true,safe]]){
  const p=make(),base=[seed],next=newRow.key===seed.key?[newRow]:[seed,newRow],stage=p.stage(base,true);
  if(seen)stage.observe(newRow);
  assert.equal(stage.commit({next,observedBytes:bytes??serialize(next),ownWriteConfirmed:confirmed,allowed}),false);assert.equal(p.current(next,true),false);
 }
 const p=make();assert.equal(p.stage([row],true),null);assert.equal(p.stage([seed],false),null);
 const base=[seed],next=[seed,{...row}],stage=p.stage(base,true);stage.observe(row);
 assert.equal(stage.commit({next,observedBytes:serialize(next),ownWriteConfirmed:true,allowed:safe}),false,'consumer cloned/imported row not actual learner output');
});
test('metadata-only exact verified source action may retain same target; mutated row and conflict block rejected',()=>{
 const p=make(),base=[seed],updated={...seed,nativeActions:[{owner:'source-proof'}]},next=[updated],stage=p.stage(base,true);stage.observe(updated);
 assert.ok(stage.commit({next,observedBytes:serialize(next),ownWriteConfirmed:true,allowed:safe}));assert.ok(p.current(next,true));
 updated.nativeActions[0].owner='changed';assert.equal(p.current(next,true),false);
});
test('actual app observes only verified ordinary, typed and contextual learners and own CAS readback, never imports',async()=>{
 const [app,learner]=await Promise.all([readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),readFile(new URL('../src/automatic-translation-memory.mjs',import.meta.url),'utf8')]);
 assert.match(app,/const qaWrite=typeof authorizedFreshQaCapture==='function'&&authorizedFreshQaCapture\(job\)\?freshQaAutomaticProvenance\.stage\(base,true\):null;\s*const next=learnVerifiedContextualTranslations\(base,tokens,\{allowed,onReport:r=>\{report=r;\},onVerifiedRow:qaWrite\?\.observe\}/u);
 assert.match(app,/if\(changed&&ownWriteConfirmed\)qaWrite\?\.commit\(\{next,observedBytes,ownWriteConfirmed,allowed\}\)/u);
 assert.match(app,/learnFinishedTranslations\(savedState,proposals,\{[^\n]+onVerifiedRow:qaWrite\?\.observe/u);
 assert.match(app,/learnNativeTypedOccurrenceTranslations\(ordinary,typedTokens,\{allowed,onReport:r=>\{typedReport=r;\},onVerifiedRow:qaWrite\?\.observe\}/u);
 assert.match(app,/if\(allowed\(\)&&automaticMemory===savedState\)\{qaWrite\?\.commit\(\{next:memory,observedBytes:readback\.data\.automatic,ownWriteConfirmed:true,allowed\}\)/u);
 assert.match(learner,/if\(!verified\)\{report\.reproofRejected\+\+;continue;\}[\s\S]*?memory\.push\(addition\);report\.newPairs\+\+;onVerifiedRow\?\.\(addition\)/u);
 assert.equal((app.match(/qaWrite\?\.commit\(/gu)??[]).length,2);
});
test('real durable readback reconstructs every row; same exact source-CAS serialization remains admitted but unknown data does not',()=>{
 const p=make(),base=[seed],next=[seed,row],stage=p.stage(base,true);stage.observe(row);
 assert.ok(stage.commit({next,observedBytes:serialize(next),ownWriteConfirmed:true,allowed:safe}));
 const clone=JSON.parse(JSON.stringify(next));
 assert.ok(p.current(clone,true),'real readback has exact bytes and no object identity');
 assert.equal(p.current([...clone,other],true),false);
 const stage2=p.stage(clone,true),blocked={key:row.key,blocked:true};
 stage2.observe(blocked,{nonAuthority:true});const next2=[clone[0],blocked];
 assert.ok(stage2.commit({next:next2,observedBytes:serialize(next2),ownWriteConfirmed:true,allowed:safe}));
 assert.ok(p.current(JSON.parse(JSON.stringify(next2)),true));
 assert.equal(p.current([{...seed},row],true),false,'cannot reactivate conflict');
 assert.equal(p.current(JSON.parse(JSON.stringify(next2)),false),false,'normal product guard unchanged');
});
test('blocked is non-authority: explicit same-run source conflict callback required; unauthenticated or newly invented block rejects',()=>{
 for(const [blocked,old,observed] of [[{key:seed.key,blocked:true},[seed],false],[{key:row.key,blocked:true},[seed],true],[{key:seed.key,blocked:true,translation:'改寫'},[seed],true]]){
  const p=make(),stage=p.stage(old,true);if(observed)stage.observe(blocked,{nonAuthority:true});
  const next=blocked.key===seed.key?[blocked]:[seed,blocked];
  assert.equal(stage.commit({next,observedBytes:serialize(next),ownWriteConfirmed:true,allowed:safe}),false);
 }
});

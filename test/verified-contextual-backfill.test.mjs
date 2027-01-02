import {execFileSync} from 'node:child_process';
import test from 'node:test';
import {createHash} from 'node:crypto';
import pack from '../src/verified-contextual-backfill.json' with {type:'json'};
const historical={...JSON.parse(execFileSync('git',['cat-file','blob','54e4aa1111dae62038bc94b4136d5dc12a6b8774']))};
const activeKeys=new Set(pack.rows.map(r=>r.key+':'+r.targetSHA));
import assert from 'node:assert/strict';
import {createDurableMemory} from '../src/local-durable-memory.mjs';
import {appendVerifiedContextualBackfill,installVerifiedContextualBackfill} from '../src/verified-contextual-backfill.mjs';
import {readAutomaticMemory,serializeAutomaticMemory} from '../src/automatic-translation-memory.mjs';
const seed={automatic:serializeAutomaticMemory([]),corrections:'',glossary:''};
function make(){let actual,writes=0;const move=async update=>{if(update){const next=update(actual);if(next!==undefined){actual=structuredClone(next);writes++;}}return structuredClone(actual);};const start=()=>createDurableMemory({move,seed:()=>seed,validate:x=>x});return {start,writes:()=>writes};}
test('actual approved prior context data batch persists once through existing CAS, independent new ledger readback, no source fields',async()=>{
 const x=make(),store=x.start(),record=await store.start();const out=await installVerifiedContextualBackfill(store,record,{allowed:()=>true});
 assert.ok(out);assert.equal(out.report.eligible,287);assert.equal(out.report.inserted,287);assert.equal(out.report.durableReadback,true);assert.equal(x.writes(),2);
 const fresh=x.start(),read=await fresh.start(),rows=readAutomaticMemory(read.data.automatic);assert.equal(rows.length,287);assert.ok(rows.every(r=>Object.keys(r).length===2&&typeof r.translation==='string'));
 const again=await installVerifiedContextualBackfill(fresh,read,{allowed:()=>true});assert.equal(again.report.inserted,0);assert.equal(again.report.alreadyBound,287);assert.equal(x.writes(),2);
 const cleared=await fresh.clear();assert.equal(await installVerifiedContextualBackfill(fresh,cleared,{allowed:()=>true}),null);
 assert.equal(await installVerifiedContextualBackfill(store,record,{allowed:()=>false}),null);
 const old=appendVerifiedContextualBackfill([{key:rows[0].key,translation:'使用者原有已核對譯文'}]);assert.equal(old.report.conflictHeld,1);assert.equal(old.rows[0].translation,'使用者原有已核對譯文');
 const blocked=appendVerifiedContextualBackfill([{key:rows[0].key,blocked:true}]);assert.equal(blocked.report.conflictHeld,1);assert.equal(blocked.rows[0].blocked,true);
});

test('historical 143-row installation migrates to exact current approved set without retaining old bundled values',async()=>{
 const old=historical.rows.slice(0,143),oldPack={schema:historical.schema,base:'db375e02a4a341ea22f0d302afea4409be78719d',rows:old};
 assert.equal(createHash('sha256').update(JSON.stringify(oldPack)+'\n').digest('hex'),'6f640cb3270230a36ce08abc5fb3463a9993aca40ed8e945fca33914a69ca373');
 let data,writes=0;const original=old.map(r=>({key:r.key,translation:r.translation})),move=async update=>{if(update){const next=update(data);if(next!==undefined){data=structuredClone(next);writes++;}}return structuredClone(data);};
 const make=()=>createDurableMemory({move,seed:()=>({automatic:serializeAutomaticMemory(original),corrections:'',glossary:''}),validate:x=>x});
 const kept=old.filter(r=>activeKeys.has(r.key+':'+r.targetSHA)).map(r=>({key:r.key,translation:r.translation}));
 const store=make(),record=await store.start(),added=await installVerifiedContextualBackfill(store,record,{allowed:()=>true});
 assert.equal(added.report.eligible,287);assert.equal(added.report.alreadyBound,kept.length);assert.equal(added.report.inserted,287-kept.length);assert.equal(added.report.retired,143-kept.length);assert.equal(writes,2);
 const cold=make(),read=await cold.start(),rows=readAutomaticMemory(read.data.automatic);
 assert.equal(rows.length,287);assert.deepEqual(rows.slice(0,kept.length),kept);assert.equal(new Set(rows.map(r=>r.key)).size,287);
 const again=await installVerifiedContextualBackfill(cold,read,{allowed:()=>true});assert.equal(again.report.inserted,0);assert.equal(again.report.alreadyBound,287);assert.equal(writes,2);
});

test('historical 418-row installation removes only exact obsolete bundled records and preserves current approved subset',async()=>{
 const old=historical.rows.slice(0,418),oldPack={schema:historical.schema,base:'19524598d5134a07ba12499989f0036d04447150',rows:old};
 assert.equal(createHash('sha256').update(JSON.stringify(oldPack)+'\n').digest('hex'),'fb9f2f70cc3aa172f769e9373ca13c26def96ce2a2167d72184e69cca846ba76');
 const rows=old.map(r=>({key:r.key,translation:r.translation})),next=appendVerifiedContextualBackfill(rows);
 const kept=old.filter(r=>activeKeys.has(r.key+':'+r.targetSHA)).map(r=>({key:r.key,translation:r.translation}));assert.equal(next.report.alreadyBound,kept.length);assert.equal(next.report.inserted,287-kept.length);assert.equal(next.report.retired,418-kept.length);assert.deepEqual(next.rows.slice(0,kept.length),kept);assert.equal(next.rows.length,287);
 assert.deepEqual(historical.rows.slice(418).map(r=>[r.page,r.ordinal,r.targetSHA]),[[3,10,'0a1ba09724ac2ff91ebb756ed70c98984cdf2f9d9e81ca0edf6a35db9140e9d5'],[4,6,'10955dc7aff8d0b6e831dacb617008e5ce1e2a2a1a46450cce97a5210af18190'],[5,6,'b2bdd16a28281dbaa621907a490f2b39410299ba28cdc705811b5315d7c18e34']]);
 assert.deepEqual(next.rows.slice(kept.length),pack.rows.filter(r=>!kept.some(k=>k.key===r.key)).map(r=>({key:r.key,translation:r.translation})));
});

test('default-on cold ledger of exact built-in backfill does not constitute a private draft override',async()=>{
 const {hasOnlyBundledVerifiedContextualMemory}=await import('../src/verified-contextual-backfill.mjs');
 const x=make(),store=x.start(),record=await store.start();
 const installed=await installVerifiedContextualBackfill(store,record,{allowed:()=>true});
 const cold=await x.start().start(),rows=readAutomaticMemory(cold.data.automatic);
 assert.equal(installed.report.inserted,287);
 assert.equal(hasOnlyBundledVerifiedContextualMemory(rows),true);
 assert.equal(hasOnlyBundledVerifiedContextualMemory([]),true);
 assert.equal(hasOnlyBundledVerifiedContextualMemory([{...rows[0],translation:'使用者的獨立核對譯文'},...rows.slice(1)]),false);
 assert.equal(hasOnlyBundledVerifiedContextualMemory([{key:rows[0].key,blocked:true},...rows.slice(1)]),false);
 assert.equal(hasOnlyBundledVerifiedContextualMemory([...rows,{key:'a'.repeat(64),translation:'其他上下文的使用者譯文'}]),false);
 const code=await (await import('node:fs/promises')).readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
 const add=code.slice(code.indexOf('async function addOne('),code.indexOf('const raw=await prepareDeferredPdfUpload(file)'));
 assert.match(add,/hasOnlyBundledVerifiedContextualMemory\(automaticMemory\)/u);
 assert.equal((code.match(/hasOnlyBundledVerifiedContextualMemory\(automaticMemory\)/gu)??[]).length,3);
 const capture=code.slice(code.indexOf('const publisherPageCapture=createCanonicalPublisherCapture('),code.indexOf('function scheduleCanonicalPageCapture('));assert.match(capture,/hasOnlyBundledVerifiedContextualMemory\(automaticMemory\)/u);assert.match(capture,/verifiedCanonicalPublicSourceOrigin/u);
 assert.match(code,/retainedDraftOverridePlan\(\{edition:doc.fileDigest/u);
});
test('all 134 retired bundled exact key-target records are removed from active memory and durable migration, while local alternate and user block stay',async()=>{
 const old=historical.rows.map(r=>({key:r.key,translation:r.translation})),retired=historical.rows.filter(r=>!activeKeys.has(r.key+':'+r.targetSHA));assert.equal(retired.length,134);
 assert.equal(readAutomaticMemory(serializeAutomaticMemory(old),{auditHistoricalShape:true}).length,421);assert.equal(readAutomaticMemory(serializeAutomaticMemory(old)).length,287);
 const [local,blocked]=retired,personal=old.map(r=>r.key===local.key?{key:r.key,translation:'已由使用者核准的個人現行譯文'}:r.key===blocked.key?{key:r.key,blocked:true}:r);
 const active=readAutomaticMemory(serializeAutomaticMemory(personal));assert.equal(active.length,289);assert.deepEqual(active.find(r=>r.key===local.key),{key:local.key,translation:'已由使用者核准的個人現行譯文'});assert.deepEqual(active.find(r=>r.key===blocked.key),{key:blocked.key,blocked:true});
 let data,writes=0;const make=()=>createDurableMemory({move:async update=>{if(update){const next=update(data);if(next!==undefined){data=structuredClone(next);writes++;}}return structuredClone(data);},seed:()=>({automatic:serializeAutomaticMemory(personal),corrections:'',glossary:''}),validate:x=>x});
 const store=make(),record=await store.start(),m=await installVerifiedContextualBackfill(store,record,{allowed:()=>true});assert.ok(m?.report.durableReadback);assert.equal(m.report.retired,132);assert.equal(m.report.inserted,0);assert.equal(writes,2);
 const cold=make(),final=await cold.start();assert.deepEqual(readAutomaticMemory(final.data.automatic,{auditHistoricalShape:true}),active);
 assert.equal((await installVerifiedContextualBackfill(cold,final,{allowed:()=>true})).report.retired,0);assert.equal(writes,2);
});

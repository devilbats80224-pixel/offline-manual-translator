import test from 'node:test';
import {createHash} from 'node:crypto';
import pack from '../src/verified-contextual-backfill.json' with {type:'json'};
import assert from 'node:assert/strict';
import {createDurableMemory} from '../src/local-durable-memory.mjs';
import {appendVerifiedContextualBackfill,installVerifiedContextualBackfill} from '../src/verified-contextual-backfill.mjs';
import {readAutomaticMemory,serializeAutomaticMemory} from '../src/automatic-translation-memory.mjs';
const seed={automatic:serializeAutomaticMemory([]),corrections:'',glossary:''};
function make(){let actual,writes=0;const move=async update=>{if(update){const next=update(actual);if(next!==undefined){actual=structuredClone(next);writes++;}}return structuredClone(actual);};const start=()=>createDurableMemory({move,seed:()=>seed,validate:x=>x});return {start,writes:()=>writes};}
test('actual approved prior context data batch persists once through existing CAS, independent new ledger readback, no source fields',async()=>{
 const x=make(),store=x.start(),record=await store.start();const out=await installVerifiedContextualBackfill(store,record,{allowed:()=>true});
 assert.ok(out);assert.equal(out.report.eligible,418);assert.equal(out.report.inserted,418);assert.equal(out.report.durableReadback,true);assert.equal(x.writes(),2);
 const fresh=x.start(),read=await fresh.start(),rows=readAutomaticMemory(read.data.automatic);assert.equal(rows.length,418);assert.ok(rows.every(r=>Object.keys(r).length===2&&typeof r.translation==='string'));
 const again=await installVerifiedContextualBackfill(fresh,read,{allowed:()=>true});assert.equal(again.report.inserted,0);assert.equal(again.report.alreadyBound,418);assert.equal(x.writes(),2);
 const cleared=await fresh.clear();assert.equal(await installVerifiedContextualBackfill(fresh,cleared,{allowed:()=>true}),null);
 assert.equal(await installVerifiedContextualBackfill(store,record,{allowed:()=>false}),null);
 const old=appendVerifiedContextualBackfill([{key:rows[0].key,translation:'使用者原有已核對譯文'}]);assert.equal(old.report.conflictHeld,1);assert.equal(old.rows[0].translation,'使用者原有已核對譯文');
 const blocked=appendVerifiedContextualBackfill([{key:rows[0].key,blocked:true}]);assert.equal(blocked.report.conflictHeld,1);assert.equal(blocked.rows[0].blocked,true);
});

test('existing approved143 seed migrates additively to the new archive-qualified418, exact old rows and independent cold readback',async()=>{
 const old=pack.rows.slice(0,143),oldPack={schema:pack.schema,base:'db375e02a4a341ea22f0d302afea4409be78719d',rows:old};
 assert.equal(createHash('sha256').update(JSON.stringify(oldPack)+'\n').digest('hex'),'6f640cb3270230a36ce08abc5fb3463a9993aca40ed8e945fca33914a69ca373');
 let data,writes=0;const original=old.map(r=>({key:r.key,translation:r.translation})),move=async update=>{if(update){const next=update(data);if(next!==undefined){data=structuredClone(next);writes++;}}return structuredClone(data);};
 const make=()=>createDurableMemory({move,seed:()=>({automatic:serializeAutomaticMemory(original),corrections:'',glossary:''}),validate:x=>x});
 const store=make(),record=await store.start(),added=await installVerifiedContextualBackfill(store,record,{allowed:()=>true});
 assert.equal(added.report.eligible,418);assert.equal(added.report.alreadyBound,143);assert.equal(added.report.inserted,275);assert.equal(writes,2);
 const cold=make(),read=await cold.start(),rows=readAutomaticMemory(read.data.automatic);
 assert.equal(rows.length,418);assert.deepEqual(rows.slice(0,143),original);assert.equal(new Set(rows.map(r=>r.key)).size,418);
 const again=await installVerifiedContextualBackfill(cold,read,{allowed:()=>true});assert.equal(again.report.inserted,0);assert.equal(again.report.alreadyBound,418);assert.equal(writes,2);
});

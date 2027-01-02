import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import pack from '../src/verified-contextual-backfill.json' with {type:'json'};
import * as backfill from '../src/verified-contextual-backfill.mjs';

const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
const AsyncFunction=Object.getPrototypeOf(async function(){}).constructor;
test('all 287 current approved immutable backfill entries are page-scoped exact and read-only, never require installing a local ledger',()=>{
 assert.equal(typeof backfill.readBundledVerifiedContextualBackfillPage,'function','approved packaged data must be directly readable without browser-local memory');
 const pages=new Set(pack.rows.map(r=>r.edition+':'+r.page));const seen=[];
 for(const k of pages){const [edition,page]=k.split(':'),rows=backfill.readBundledVerifiedContextualBackfillPage(edition,+page),expected=pack.rows.filter(r=>r.edition===edition&&r.page===+page);
  assert.deepEqual(rows,expected.map(r=>({ordinal:r.ordinal,row:{key:r.key,translation:r.translation}})));
  assert.ok(Object.isFrozen(rows)&&rows.every(v=>Object.isFrozen(v)&&Object.isFrozen(v.row)));seen.push(...rows.map(v=>v.row.key));
  assert.equal(backfill.readBundledVerifiedContextualBackfillPage(edition,+page),rows);
 }
 assert.equal(new Set(seen).size,287);assert.deepEqual(backfill.readBundledVerifiedContextualBackfillPage('0'.repeat(64),1),[]);assert.deepEqual(backfill.readBundledVerifiedContextualBackfillPage(pack.rows[0].edition,0),[]);
});
test('ordinary preflight calls exact existing contextual proof even when memory off; current manual, batch, seed and local blocked targets cannot be overridden',async()=>{
 const a=pack.rows.find(r=>pack.rows.filter(k=>k.edition===r.edition&&k.page===r.page&&k.ordinal===r.ordinal).length===1),row={key:a.key,translation:a.translation},u={},v={},units=Array(a.ordinal).fill(v);units[a.ordinal-1]=u;
 const start=app.indexOf('        const bundledBackfillReadings='),end=app.indexOf('        const batchDraft=',start),part=app.slice(start,end);
 const run=new AsyncFunction('coverageDoc','s','syntheticPublic','alternatePageContext','memoryOption','automaticMemory','batchOverridden','batchReadings','publicSeedReadings','lookupVerifiedContextualMemory','readBundledVerifiedContextualBackfillPage','j','terms','renderContext','batchCurrent','coverageRevision',part+'\nreturn bundledBackfillReadings;');
 const s={p:a.page,units},doc={fileDigest:a.edition};let calls=0,live=true,override=false,receipt;
 const proof=async (rows,input)=>{calls++;assert.deepEqual(rows,[row]);assert.equal(input.doc,doc);assert.equal(input.page,a.page);assert.equal(input.unit,u);assert.equal(input.sourceProof,sourceProof);assert.equal(input.blocked(),false);return receipt={text:a.translation,current:()=>live&&input.current()&&!input.blocked()};};
 const sourceProof={},local={checkbox:{checked:false}},memory=[],pairs=new Map(),seeds=new Map(),current=()=>true;
 const go=()=>run(doc,s,false,sourceProof,local,memory,()=>override,pairs,seeds,proof,backfill.readBundledVerifiedContextualBackfillPage,{profile:'fab'},new Map(),{},current,()=>[]);
 // Suppress unrelated exact page members to verify only the selected owner.
 for(const w of units)if(w!==u)pairs.set(w,{});
 const ready=await go();assert.equal(ready.get(u),receipt);assert.equal(calls,1);
 const start2=app.indexOf('          let cachedDraft=null;'),end2=app.indexOf('          if(!a&&coverageDoc.renderComparison',start2);
 const draft=new AsyncFunction('u','freshPublicSeed','readSourceBoundDraft','remembered','bundledBackfillReadings', `
 const historicalDraftPage=null,abrasiveBath=null,nativeObjective=null,lexicalLabel=null,builtinText=null,autoHit=null,controlledDraft=null,panelLabel=null,conflict=false,cache=null,cacheKey=null,memoArgs=null,preserveInstruction=()=>false;
 ${app.slice(start2,end2)} return {a,cachedDraft};`);
 let cacheReads=0;const cached=()=>{cacheReads++;return {text:'舊草稿'};};
 const actual=await draft(u,async()=>null,cached,null,ready);assert.equal(actual.a.text,a.translation);assert.equal(cacheReads,0);
 assert.equal((await draft(u,async()=>null,cached,'手動覆寫',ready)).a.text,'手動覆寫');
 local.checkbox.checked=true;memory.push({key:a.key,blocked:true});assert.equal(receipt.current(),false);assert.equal((await go()).has(u),false);assert.equal(calls,1);
 memory.length=0;override=true;assert.equal((await go()).has(u),false);override=false;pairs.set(u,{});assert.equal((await go()).has(u),false);pairs.delete(u);seeds.set(u,{});assert.equal((await go()).has(u),false);seeds.delete(u);
 live=false;assert.equal((await go()).has(u),false);assert.equal((await draft(u,async()=>null,cached,null,ready)).a.text,'舊草稿');
});

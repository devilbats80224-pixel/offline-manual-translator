import assert from 'node:assert/strict';
import pack from '../src/verified-contextual-backfill.json' with {type:'json'};
const expected=pack.rows.map(r=>({key:r.key,targetSHA:r.targetSHA})).sort((a,b)=>a.key.localeCompare(b.key));
export const contextualSeedCount=expected.length;
async function readBootStorage(){
 const hash=async s=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))),v=>v.toString(16).padStart(2,'0')).join('');
 const db=await new Promise((ok,no)=>{const q=indexedDB.open('paperflow-vetted-memory-v1',1);q.onupgradeneeded=()=>{q.transaction.abort();no(Error('unexpected storage creation'));};q.onerror=()=>no(Error('storage read failed'));q.onsuccess=()=>ok(q.result);});
 try{
  const r=await new Promise((ok,no)=>{const tx=db.transaction('memory','readonly'),q=tx.objectStore('memory').get('vetted');tx.oncomplete=()=>ok(q.result);tx.onerror=tx.onabort=()=>no(Error('storage read failed'));});
  const rows=JSON.parse(r?.data?.automatic??'{"version":1,"rows":[]}').rows;
  return {revision:r?.revision??null,rows:await Promise.all(rows.map(async v=>({key:v.key,targetSHA:v.blocked===true?null:await hash(v.translation)})))};
 }finally{db.close();}
}
export async function verifyContextualBackfillBoot(page,{fresh=true,extraRows=0}={}){
 await page.waitForFunction(()=>{try{const r=JSON.parse(document.querySelector('#progress')?.dataset.contextualMemory??'null');return r?.schema==='contextual-memory-observation-v1'&&r.base?.durableReadback===true;}catch{return false;}},null,{timeout:20000,polling:250});
 const report=await page.locator('#progress').evaluate(e=>JSON.parse(e.dataset.contextualMemory));
 const receipt=report.base;assert.equal(receipt.schema,'contextual-backfill-v1');assert.equal(receipt.eligible,contextualSeedCount);assert.equal(receipt.inserted,fresh?contextualSeedCount:0);assert.equal(receipt.alreadyBound,fresh?0:contextualSeedCount);assert.equal(receipt.conflictHeld,0);assert.equal(receipt.capacityHeld,0);assert.equal(receipt.changed,fresh);
 const stored=await page.evaluate(readBootStorage);
 assert.ok(Number.isSafeInteger(stored.revision)&&stored.revision>=2);assert.equal(stored.rows.length,contextualSeedCount+extraRows);
 const keys=new Set(expected.map(r=>r.key)),matching=stored.rows.filter(r=>keys.has(r.key)).sort((a,b)=>a.key.localeCompare(b.key));
 assert.deepEqual(matching,expected);
 return {verified:matching.length,revision:stored.revision,inserted:receipt.inserted,alreadyBound:receipt.alreadyBound,durableReadback:receipt.durableReadback};
}

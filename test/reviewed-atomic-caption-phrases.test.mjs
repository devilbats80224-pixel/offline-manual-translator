import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import pack from '../src/public-technical-phrase-pack.json' with {type:'json'};
import {publicTechnicalPhraseStats} from '../src/public-technical-phrases.mjs';
test('two independently reviewed captions use complete atomic exact-context phrase groups',()=>{
 const expected=[{"edition":"d91b449cd105527989b10349ce1ebc5486de0777a5581ad6c44d63d6eb163286","page":5,"group":"foamtec-20-reviewed-caption-5-13-15","pageSHA":"b0fe71347cfe937f4caf8cc71b427b5ecf91cbdbdc00e80336cae47aa91003bb","rows":[[12,"3d824908ff9eb9fac693e66cc665e488c9545a5e7fb5d69ef369957772846022","a2b51166781027ad780a59e8f1eb173aa7630794191bc2d1e6279e497f3fdce5"],[13,"11aa18bed42b2ed9f7b1d55a611132cf2a607e2e6866eefe78fd400aaeaaad4c","156a658b9939aea6bcd78bab61ac265fb6305b0fc442bda61b00e20777805a55"],[14,"c5b7d0ec4f6976293bbbbbed43c8f538d66f22a8d8871d4178527e4388614c33","bd3c476af33d9af19bb806e229e7beacd24c33900f69d8e8a4037b293fdc1238"]]},{"edition":"009de74c2d94476e98ae357461c258600b53cdc404b2430caf2502e713240f73","page":8,"group":"foamtec-21-reviewed-caption-8-10-11","pageSHA":"30d9836ab3e8a593738208e0adf28585d57b391c4592baf4030b581a8bc4d7cd","rows":[[9,"e90a1f9fab6925860cd6a7f2e984bdaf1033c4413bca41e2c0aa1ae936a57b72","d5ae8e3b6cc2aff9d23b6d366e37ba9d0fe1715f6638b882cdef5099fbcc023c"],[10,"c1b0f4e0c458fde0e5f5f9cd823bc1962cc9b88dca58ffe2f7a1ae7c2a272a86","f0aaf4e210f7dd05f8a8afa49ee0719b940177657209135f8d5d1d29fda4f3ec"]]}];
 const hash=x=>createHash('sha256').update(x).digest('hex');
 for(const q of expected){
  const g=pack.find(x=>x.group===q.group);assert.ok(g);assert.equal(g.edition,q.edition);assert.equal(g.page,q.page);assert.equal(g.pageSHA,q.pageSHA);
  assert.deepEqual(g.rows.map(r=>[r.index,r.sourceSHA,r.targetSHA]),q.rows);
  for(const r of g.rows){assert.deepEqual(Object.keys(r).sort(),['index','sourceSHA','target','targetSHA']);assert.equal(hash(r.target),r.targetSHA);}
  const page=pack.filter(x=>x.edition===g.edition&&x.page===g.page),all=page.flatMap(x=>x.rows.map(r=>r.index));assert.equal(new Set(all).size,all.length);
 }
 assert.equal(pack.some(g=>g.group==='foamtec-21-role-v8-8-10'),false);
 const foil=pack.find(g=>g.group==='foamtec-20-role-v8-5-7');assert.deepEqual(foil.rows.map(r=>r.index),[6,7]);assert.equal(foil.rows[0].targetSHA,'cc54ff7c4017a83b2575b7f060a1b643a7e84ca19e14243e4d6120effe52e59f');
 assert.deepEqual(publicTechnicalPhraseStats,{editions:new Set(pack.map(g=>g.edition)).size,groups:pack.length,positions:pack.reduce((n,g)=>n+g.rows.length,0)});
});

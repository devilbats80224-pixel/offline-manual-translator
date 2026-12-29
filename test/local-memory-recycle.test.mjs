import assert from 'node:assert/strict';
import test from 'node:test';
import {createDurableMemory} from '../src/local-durable-memory.mjs';
import {changeLocalMemoryRecycle} from '../src/local-memory-recycle.mjs';
import {parseGlossary} from '../src/core.mjs';
import {serializeCorrections,readCorrections} from '../src/translation-memory.mjs';
const base={fab:'wafer = 晶圓\nchamber = 腔室',litho:'wafer = 晶圓',auto:'wafer = 晶圓'};
const options=()=>{let n=0;return {parse:parseGlossary,baseline:p=>base[p],preset:'fab',uuid:()=>`00000000-0000-0000-0000-${String(++n).padStart(12,'0')}`,now:()=>n};};
const rowA={scope:'fab:amat-endura-preclean',source:'Inspect the film on the cover.',translation:'檢查蓋上的薄膜。'},rowB={...rowA,scope:'fab:amat-endura-degas'};
const initial=()=>({corrections:serializeCorrections([rowA,rowB]),automatic:'',glossary:JSON.stringify({preset:'fab',terms:base.fab.replace('wafer = 晶圓','wafer = 測試晶圓')+'\ncustom fixture = 自訂詞'})});
function fixture(){let raw,fail=false;const move=async f=>{if(f){const v=f(structuredClone(raw));if(v!==undefined){if(fail)throw Error('quota');raw=structuredClone(v);}}return structuredClone(raw);};const make=()=>createDurableMemory({move,validate:x=>({corrections:x?.corrections??'',automatic:x?.automatic??'',glossary:x?.glossary??''}),seed:initial});return {make,read:()=>raw,fail:v=>fail=v};}
const run=(mem,action,o)=>mem.changeRecycle(state=>changeLocalMemoryRecycle(state,action,o));
test('scope-specific manual corrections and local builtin overrides recycle atomically; no builtin is physically deleted',async()=>{
 const f=fixture(),m=f.make(),o=options();await m.start();
 let r=await run(m,{type:'move-correction',record:rowA},o);assert.deepEqual(readCorrections(r.data.corrections,{contextual:'trusted-local'}),[rowB]);
 const [a]=r.recycle;assert.equal(a.value.scope,rowA.scope);await assert.rejects(run(m,{type:'move-custom',source:'chamber',target:'腔室'},o),/內建詞/u);
 r=await run(m,{type:'move-custom',source:'wafer',target:'測試晶圓'},o);assert.equal(parseGlossary(JSON.parse(r.data.glossary).terms).get('wafer'),'晶圓');
 const w=r.recycle.find(x=>x.kind==='custom');const reload=f.make();await reload.start();
 r=await run(reload,{type:'restore',id:a.id,deletedAt:a.deletedAt},o);assert.deepEqual(readCorrections(r.data.corrections,{contextual:'trusted-local'}),[rowB,rowA]);
 r=await run(reload,{type:'restore',id:w.id,deletedAt:w.deletedAt},o);assert.equal(parseGlossary(JSON.parse(r.data.glossary).terms).get('wafer'),'測試晶圓');assert.equal(r.recycle,undefined);
});
test('restore refuses conflicting new data, purge requires exact confirmation, and stale tab cannot discard trash',async()=>{
 const f=fixture(),a=f.make(),b=f.make(),o=options();await a.start();await b.start();let r=await run(a,{type:'move-correction',record:rowA},o),[item]=r.recycle;
 await assert.rejects(run(b,{type:'move-correction',record:rowB},o),/another tab/u);
 await a.save({corrections:serializeCorrections([rowB,{...rowA,translation:'檢查蓋子上的薄膜。'}])});
 await assert.rejects(run(a,{type:'restore',id:item.id,deletedAt:item.deletedAt},o),/不同核對譯句/u);
 await assert.rejects(run(a,{type:'purge',id:item.id,deletedAt:item.deletedAt},o),/確認永久刪除/u);
 assert.equal(f.read().recycle.length,1);
 r=await run(a,{type:'purge',id:item.id,deletedAt:item.deletedAt,confirmed:true},o);assert.equal(r.recycle,undefined);assert.equal(readCorrections(r.data.corrections,{contextual:'trusted-local'}).length,2);
});
test('failed transaction never removes active local data and bulk move preserves blocked automatic safety fences',async()=>{
 const f=fixture(),a=f.make(),o=options();await a.start();f.fail(true);
 await assert.rejects(run(a,{type:'move-correction',record:rowA},o),/quota/u);assert.equal(readCorrections(f.read().data.corrections,{contextual:'trusted-local'}).length,2);assert.equal(f.read().recycle,undefined);
 f.fail(false);const key='a'.repeat(64);await a.save({automatic:JSON.stringify({version:1,rows:[{key,blocked:true}]})});
 const r=await run(a,{type:'move-all'},o);assert.equal(r.recycle.length,4);assert.equal(JSON.parse(r.data.automatic).rows[0].blocked,true);assert.equal(parseGlossary(JSON.parse(r.data.glossary).terms).get('wafer'),'晶圓');
 const external={...r,revision:999};const empty=fixture().make();await empty.start();assert.equal(await empty.restoreIfEmpty(external),false,'ordinary backup transport may not confer recycle authority');
});
test('backup deletion fence survives local recycle purge and is retired only by matching explicit readback',async()=>{
 const f=fixture(),a=f.make(),o=options();const original=await a.start();const folderId='00000000-0000-0000-0000-000000000009',beforeDigest='a'.repeat(64);
 let r=await a.changeRecycle(state=>changeLocalMemoryRecycle(state,{type:'move-correction',record:rowA},o),{backupFence:{folderId,floor:original.revision,beforeDigest}});
 const [row]=r.recycle;r=await run(a,{type:'purge',id:row.id,deletedAt:row.deletedAt,confirmed:true},o);assert.equal(r.recycle,undefined);assert.equal(r.recycleFences[0].floor,original.revision);
 r=await a.confirmRecycleBackupFence(folderId,original.revision+1);assert.equal(r.recycleFences.length,1);
 r=await a.confirmRecycleBackupFence(folderId,original.revision);assert.equal(r.recycleFences,undefined);
});

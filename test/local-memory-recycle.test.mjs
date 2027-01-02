import assert from 'node:assert/strict';
import test from 'node:test';
import {createDurableMemory} from '../src/local-durable-memory.mjs';
import {changeLocalMemoryRecycle,correctionSlotDigest,filterCorrectionImport} from '../src/local-memory-recycle.mjs';
import {parseGlossary} from '../src/core.mjs';
import {serializeCorrections,readCorrections} from '../src/translation-memory.mjs';
const base={fab:'wafer = 晶圓\nchamber = 腔室',litho:'wafer = 晶圓',auto:'wafer = 晶圓'};
const options=()=>{let n=0;return {parse:parseGlossary,baseline:p=>base[p],preset:'fab',uuid:()=>`00000000-0000-0000-0000-${String(++n).padStart(12,'0')}`,now:()=>n};};
const rowA={scope:'fab:amat-endura-preclean',source:'Inspect the film on the cover.',translation:'檢查蓋上的薄膜。'},rowB={...rowA,scope:'fab:amat-endura-degas'};
const initial=()=>({corrections:serializeCorrections([rowA,rowB]),automatic:'',glossary:JSON.stringify({preset:'fab',terms:base.fab.replace('wafer = 晶圓','wafer = 測試晶圓')+'\ncustom fixture = 自訂詞'})});
function fixture(){let raw,fail=false;const move=async f=>{if(f){const v=f(structuredClone(raw));if(v!==undefined){if(fail)throw Error('quota');raw=structuredClone(v);}}return structuredClone(raw);};const make=()=>createDurableMemory({move,validate:x=>({corrections:x?.corrections??'',automatic:x?.automatic??'',glossary:x?.glossary??''}),seed:initial});return {make,read:()=>raw,fail:v=>fail=v};}
const run=async(mem,action,o)=>{if(action.type==='purge'&&action.confirmed){const state=await mem.peek(),row=state.recycle?.find(x=>x.id===action.id&&x.deletedAt===action.deletedAt);if(row?.kind==='correction')action={...action,slotDigest:await correctionSlotDigest(row.value),slotRecord:row.value};}return mem.changeRecycle(state=>changeLocalMemoryRecycle(state,action,o));};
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
 const approvedCorrection={...rowA,translation:'檢查蓋子上的薄膜。'};await a.save({corrections:serializeCorrections([rowB,approvedCorrection])},{approvedCorrection});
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


test('purged correction slot blocks stale manual transport without erasing other scopes or storing the deleted sentence',async()=>{
 const f=fixture(),a=f.make(),o=options();await a.start();let r=await run(a,{type:'move-correction',record:rowA},o),[item]=r.recycle;
 const holding=await filterCorrectionImport([rowA,rowB],await a.peek());assert.deepEqual(holding.rows,[rowB]);assert.equal(holding.recycled,1);
 r=await run(a,{type:'purge',id:item.id,deletedAt:item.deletedAt,confirmed:true},o);assert.equal(r.recycle,undefined);assert.deepEqual(r.correctionTombstones,[await correctionSlotDigest(rowA)]);
 const read=await f.make().start(),imported=await filterCorrectionImport([rowA,rowB],read);assert.deepEqual(imported.rows,[rowB]);assert.equal(imported.purged,1);assert.equal(JSON.stringify(read.correctionTombstones).includes(rowA.source),false);
 await assert.rejects(a.save({corrections:serializeCorrections([rowA,rowB])}),/不得由舊資料復活/u);const newlyApproved={...rowA,translation:'檢查蓋子上的薄膜。'};const fresh=await a.save({corrections:serializeCorrections([rowB,newlyApproved])},{approvedCorrection:newlyApproved});assert.deepEqual(readCorrections(fresh.data.corrections,{contextual:'trusted-local'}),[rowB,newlyApproved]);
});
test('read-only recycle inventory does not silently reacquire stale writer CAS revision',async()=>{
 const f=fixture(),a=f.make(),b=f.make(),o=options();await a.start();await b.start();
 await run(a,{type:'move-correction',record:rowA},o);const unseen=await b.peek();assert.equal(unseen.recycle.length,1);
 await assert.rejects(b.save({corrections:serializeCorrections([rowA,rowB])}),/another tab/u);await assert.rejects(b.save({corrections:serializeCorrections([rowA,rowB])}),/不得由舊資料復活/u);assert.deepEqual(readCorrections(f.read().data.corrections,{contextual:'trusted-local'}),[rowB]);
});


test('contextual transport filter preserves unchanged rows and cannot confer owner approval',async()=>{
 const {createContextualReviewEntry,contextualReviewPack,contextualPageDigest,admitContextualReviewPack,reconfirmStoredContextualRows}=await import('../src/private-contextual-reviewed-batch.mjs');
 const {createHash}=await import('node:crypto'),sha=s=>createHash('sha256').update(s).digest('hex');
 const edition='a'.repeat(64),scope='litho:document-'+edition,source='A synthetic projection system is calibrated at 250μm after installation. Verify the optical field before automatic exposure.',translation='合成投影系統安裝後在 250μm 進行校正。自動曝光前須確認光學視場。';
 const unit=(text,y)=>({text,boxes:[{x:40,y,w:300,h:12}]});const section={p:1,view:{rotation:0},units:[unit('Previous independent text.',200),unit(source,180),unit('Next independent text.',150)]};
 const entry=await createContextualReviewEntry({scope,source,translation,association:{edition,page:1,rotation:0,pageSha:await contextualPageDigest(section),boxes:[[40,180,300,12]],neighbors:[sha(section.units[0].text),sha(section.units[2].text)]}});
 const raw=JSON.stringify(await contextualReviewPack([entry])),approved=await admitContextualReviewPack({raw,existing:[],confirm:()=>true}),transport=readCorrections(serializeCorrections(approved),{contextual:'transport-only'});
 const noFences=await filterCorrectionImport(transport,{});assert.equal(noFences.rows,transport);
 const unrelated=await filterCorrectionImport(transport,{correctionTombstones:[await correctionSlotDigest(rowA)]});assert.equal(unrelated.rows[0],transport[0]);
 assert.equal(await reconfirmStoredContextualRows({entries:unrelated.rows,existing:[],confirm:()=>false}),null);assert.ok((await reconfirmStoredContextualRows({entries:unrelated.rows,existing:[],confirm:()=>true}))[0]);
 const blocked=await filterCorrectionImport(transport,{correctionTombstones:[await correctionSlotDigest(approved[0])]});assert.deepEqual(blocked.rows,[]);assert.equal(blocked.purged,1);
});

test('select one learned automatic record, keep other records and immutable shared canonical rows; restore and permanent delete remain distinct',async()=>{
 const {appendVerifiedContextualBackfill}=await import('../src/verified-contextual-backfill.mjs');
 const {serializeAutomaticMemory,readAutomaticMemory}=await import('../src/automatic-translation-memory.mjs');
 const shared=appendVerifiedContextualBackfill([]).rows[0];assert.ok(shared);
 const arow={key:'b'.repeat(64),translation:'本機第一個已核對詞句。'},brow={key:'c'.repeat(64),translation:'本機第二個已核對詞句。'};
 const f=fixture(),mem=f.make(),o=options();await mem.start();await mem.save({automatic:serializeAutomaticMemory([shared,arow,brow])});
 await assert.rejects(run(mem,{type:'move-automatic',record:shared},o),/內建共用/u);
 let result=await run(mem,{type:'move-automatic',record:arow},o);
 assert.deepEqual(readAutomaticMemory(result.data.automatic),[shared,{key:arow.key,blocked:true},brow]);
 const r=result.recycle[0];assert.deepEqual(r.value,arow);
 await assert.rejects(mem.save({automatic:serializeAutomaticMemory([shared,arow,brow])}),/不得由舊資料復活/u);
 result=await run(mem,{type:'restore',id:r.id,deletedAt:r.deletedAt},o);assert.deepEqual(readAutomaticMemory(result.data.automatic),[shared,arow,brow]);
 result=await run(mem,{type:'move-all'},o);assert.ok(readAutomaticMemory(result.data.automatic).some(x=>x.key===shared.key&&x.translation===shared.translation));assert.ok(!result.recycle.some(x=>x.kind==='automatic'&&x.value.key===shared.key));
 const gone=result.recycle.find(x=>x.kind==='automatic'&&x.value.key===arow.key);
 result=await run(mem,{type:'purge',id:gone.id,deletedAt:gone.deletedAt,confirmed:true},o);
 assert.ok(readAutomaticMemory(result.data.automatic).some(x=>x.key===arow.key&&x.blocked));
 assert.ok(!result.recycle.some(x=>x.kind==='automatic'&&x.value.key===arow.key));
});

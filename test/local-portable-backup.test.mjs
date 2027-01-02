import test from 'node:test';
import assert from 'node:assert/strict';
import {createPortableBackup,readPortableBackup,authorizePortableMemory} from '../src/local-portable-backup.mjs';
import {createDurableMemory} from '../src/local-durable-memory.mjs';
import {serializeCorrections,readCorrections} from '../src/translation-memory.mjs';
import {correctionSlotDigest} from '../src/local-memory-recycle.mjs';
const A={scope:'fab:document-'+'a'.repeat(64),source:'Check the film on the cover.',translation:'確認外蓋上的薄膜。'};
const B={...A,scope:'fab:document-'+'b'.repeat(64)};
const C={...A,scope:'fab:document-'+'c'.repeat(64)};
const glossary=JSON.stringify({preset:'fab',terms:'Example=範例'});
const automatic=JSON.stringify({version:1,rows:[{key:'b'.repeat(64),translation:'核對結果'}]});
const empty={corrections:'',automatic:'',glossary:''};
const fixture=()=>{let raw;return createDurableMemory({seed:()=>empty,validate:x=>({...empty,...x}),move:async update=>{if(update){const next=update(structuredClone(raw));if(next!==undefined)raw=structuredClone(next);}return structuredClone(raw);}});};
test('portable full JSON roundtrips real history and durable memory; older imports do not revive purged/recycled scope or replace active edits',async()=>{
 const source=fixture();await source.start();
 await source.save({corrections:serializeCorrections([A,B,C]),automatic,glossary});
 const previous=await source.exportPortable();
 await source.changeRecycle(s=>({data:{...s.data,corrections:serializeCorrections([B])},recycle:[{kind:'correction',id:'11111111-1111-1111-1111-111111111111',deletedAt:2,value:C}],correctionTombstones:[]}));
 const hash=await correctionSlotDigest(A);
 await source.changeRecycle(s=>({...s,correctionTombstones:[hash]}));
 const history={generation:1,legacyBlocked:false,rows:[]};
 const current=await source.exportPortable(),raw=await createPortableBackup({history,memory:current});
 const parsed=await readPortableBackup(raw);
 assert.deepEqual(parsed.memory,current);
 const receiver=fixture();await receiver.start();
 const admitted=await authorizePortableMemory(parsed.memory);
 await receiver.importPortable(admitted.record,{contextualApproval:admitted.capability});
 const restored=await receiver.exportPortable();
 assert.equal(restored.data.glossary,glossary);assert.equal(restored.data.automatic,automatic);
 assert.deepEqual(readCorrections(restored.data.corrections),[B]);assert.equal(restored.recycle[0].value.scope,C.scope);assert.deepEqual(restored.correctionTombstones,[hash]);
 await receiver.importPortable(previous);
 assert.deepEqual(readCorrections((await receiver.exportPortable()).data.corrections),[B]);
 assert.equal((await receiver.exportPortable()).recycle[0].value.scope,C.scope);
 const corrupt=JSON.parse(raw);corrupt.payload+=' ';
 await assert.rejects(readPortableBackup(JSON.stringify(corrupt)),/驗證/u);
});
test('portable merge keeps local newer scope and never erases clear barrier',async()=>{
 const a=fixture(),b=fixture();await a.start();await b.start();
 await a.save({corrections:serializeCorrections([A,{...B,translation:'檢查外蓋上的薄膜。'}])});
 await b.save({corrections:serializeCorrections([B])});
 await b.importPortable(await a.exportPortable());
 const r=readCorrections((await b.exportPortable()).data.corrections);
 assert.deepEqual(r,[B,A]);
 await b.clear();await b.importPortable(await a.exportPortable());
 assert.equal((await b.exportPortable()).cleared,true);assert.equal((await b.exportPortable()).data.corrections,'');
});

test('portable public evidence restores a learned term with exact agency scope and provenance, never a generic or hostile claim',async()=>{
 const research=await import('../src/public-excerpt-research.mjs');
 const {exportPublicLearned,importPublicLearned,markPublicPortableClear}=await import('../src/public-portable-learning.mjs');
 const first='f7d1ad71431854d5ccae3501aee8fc7e71d8f58215b6f4d09b598d64af067677',next='d2285e0fd8031c9102a7ea459e99b65864cef64b176aa470b36d1b3aad61e5e3';
 const manifest=[{p:1,units:[{text:'Semiconductor plasma etch chamber: inspect the vacuum seal.'}]}];
 const query=research.preflightPublicMaintenanceQuery(first,manifest);
 const proof=await research.researchVerifiedPublicExcerpt(query,async()=>new Response(JSON.stringify({message:{items:[{DOI:'10.1016/s1350-4789(96)80021-3',title:['Protective collar for a vacuum seal in a plasma etch reactor']}]}}),{headers:{'content-type':'application/json'}}));
 const storage=()=>{const keys=new Map();return {getItem:k=>keys.get(k)??null,setItem:(k,v)=>keys.set(k,v),removeItem:k=>keys.delete(k),keys};};
 const origin=storage();research.savePublicResearchState(origin,{history:[],accepted:[]},proof);
 origin.setItem('secret-token','do not export');origin.setItem('private-document','do not export');
 const json=await createPortableBackup({history:{generation:0,legacyBlocked:false,rows:[]},memory:null,publicLearned:exportPublicLearned(origin),build:'reviewed-build-1'});
 assert.doesNotMatch(json,/do not export|secret-token|private-document/u);
 const parsed=await readPortableBackup(json);assert.equal(parsed.build,'reviewed-build-1');
 const receiving=storage();importPublicLearned(receiving,parsed.publicLearned);
 const down=research.loadPublicResearchState(receiving),eligible=[{p:1,units:[{text:'Check the vacuum seal of the metal etch chamber.'}]}];
 assert.equal(research.applyCorroboratedPublicTerms(next,eligible,down.history,down.accepted).get('vacuum seal'),'真空密封');
 assert.equal(research.applyCorroboratedPublicTerms(next,[{units:[{text:'Check the vacuum seal of a leather dye boiler.'}]}],down.history,down.accepted).has('vacuum seal'),false);
 assert.deepEqual(down.accepted[0].learned,[{en:'vacuum seal',row:134350,scope:'semiconductor-plasma-etch'}]);
 assert.equal(down.accepted[0].links[0].doi,'10.1016/s1350-4789(96)80021-3');
 for(const key of [research.publicCandidateEvidenceKey,research.publicEvidenceKey])receiving.removeItem(key);
 markPublicPortableClear(receiving,'all');importPublicLearned(receiving,parsed.publicLearned);
 assert.equal(research.loadPublicResearchState(receiving).accepted.length,0,'older public lookup snapshot cannot revive cleared evidence');
 importPublicLearned(receiving,parsed.publicLearned,{restoreCleared:true});assert.equal(research.loadPublicResearchState(receiving).accepted.length,1);
});

test('portable contextual active and recycled rows need exact one-use reapproval rather than trusting backup assertions',async()=>{
 const {createContextualReviewEntry,contextualReviewPack,admitContextualReviewPack,contextualPageDigest}=await import('../src/private-contextual-reviewed-batch.mjs');
 const {createHash}=await import('node:crypto'),sha=s=>createHash('sha256').update(s).digest('hex');
 const edition='a'.repeat(64),scope='litho:document-'+edition;
 const source='A synthetic projection system is calibrated at 250μm after installation. Verify the optical field before automatic exposure.';
 const translation='合成投影系統安裝後在 250μm 進行校正。自動曝光前須確認光學視場。';
 const unit=(text,y)=>({text,boxes:[{x:40,y,w:300,h:12}]}),sec={p:1,view:{rotation:0},units:[unit('Previous independent text.',200),unit(source,180),unit('Next independent text.',150)]};
 const entry=await createContextualReviewEntry({scope,source,translation,association:{edition,page:1,rotation:0,pageSha:await contextualPageDigest(sec),boxes:[[40,180,300,12]],neighbors:[sha(sec.units[0].text),sha(sec.units[2].text)]}});
 const pack=await contextualReviewPack([entry]),[approved]=await admitContextualReviewPack({raw:JSON.stringify(pack),existing:[],confirm:()=>true});
 const base={version:1,revision:3,cleared:false,data:empty,recycle:[{kind:'correction',id:'11111111-1111-1111-1111-111111111111',deletedAt:2,value:approved}]};
 const a=fixture();await a.start();
 await assert.rejects(a.importPortable(base),/確認/u);
 assert.equal(await authorizePortableMemory(base,{confirm:()=>false}),null);
 let prompts=0;const authorized=await authorizePortableMemory(base,{confirm:x=>{prompts++;return x.count===1&&x.documents===1;}});
 assert.equal(prompts,1);assert.ok(authorized);
 await a.importPortable(authorized.record,{contextualApproval:authorized.capability});
 assert.equal((await a.exportPortable()).recycle[0].value.translation,translation);
 const b=fixture();await b.start();await assert.rejects(b.importPortable(authorized.record,{contextualApproval:authorized.capability}),/確認/u);
});

test('portable ordinary online drafts persist separately from approval; exact context restores and bulk clear prevents old backup revival',async()=>{
 const {captureOnlineDraftContext,makeOnlineDraft,serializeOnlineDraftMemory,readOnlineDraftMemory,reusableOnlineDraft}=await import('../src/online-draft-memory.mjs');
 const {changeLocalMemoryRecycle}=await import('../src/local-memory-recycle.mjs');
 const {parseGlossary}=await import('../src/core.mjs');
 const {defaultTerms}=await import('../src/glossary.mjs');
 const source='A small blue marker sits beside a blank card.',target='一個小藍色標記位於空白卡片旁。';
 const doc={sections:[{units:[{text:'The sheet is on a table.'},{text:source},{text:'The box is beside the card.'}]}]};
 const context=await captureOnlineDraftContext({doc,section:0,ordinal:1,unit:doc.sections[0].units[1],scope:'fab:amat-endura-degas',profile:'fab'});
 const draft=makeOnlineDraft(context,target,new Map());assert.ok(draft);assert.equal(draft.status,'draft');
 const a=fixture();await a.start();await a.save({drafts:serializeOnlineDraftMemory([draft])});
 const earlier=await a.exportPortable(),b=fixture();await b.start();await b.importPortable(earlier);
 const active=await b.exportPortable();assert.equal(active.data.corrections,'');
 assert.equal(reusableOnlineDraft(readOnlineDraftMemory(active.data.drafts),context,new Map()),target);
 doc.sections[0].units[0].text='Different neighboring source.';
 assert.equal(reusableOnlineDraft(readOnlineDraftMemory(active.data.drafts),context,new Map()),null);
 await b.changeRecycle(state=>changeLocalMemoryRecycle(state,{type:'move-all'},{parse:parseGlossary,baseline:defaultTerms,preset:'fab'}));
 const cleared=await b.exportPortable();assert.equal(cleared.draftsCleared,true);assert.equal(cleared.data.drafts,'');
 await b.importPortable(earlier);assert.deepEqual(readOnlineDraftMemory((await b.exportPortable()).data.drafts),[]);
});

test('actual default seed-only cold device restores complete portable vocabulary and automatic associations, while any local user or deletion state remains protected',async()=>{
 const {installVerifiedContextualBackfill,appendVerifiedContextualBackfill}=await import('../src/verified-contextual-backfill.mjs');
 const {serializeAutomaticMemory}=await import('../src/automatic-translation-memory.mjs');
 const {mergePortableMemory}=await import('../src/portable-memory.mjs');
 const {defaultTerms}=await import('../src/glossary.mjs');
 const {parseGlossary,renderText}=await import('../src/core.mjs');
 const {automaticGlossaryForProfile}=await import('../src/automatic-workflow.mjs');
 const installedSeed=appendVerifiedContextualBackfill([]),builtIn=installedSeed.rows,seedBytes=serializeAutomaticMemory(builtIn);
 assert.ok(builtIn.length>0);assert.equal(builtIn.length,installedSeed.report.eligible);assert.equal(installedSeed.report.inserted,builtIn.length);
 const source=fixture(),s=await source.start();
 await installVerifiedContextualBackfill(source,s,{allowed:()=>true});
 const custom=JSON.stringify({preset:'auto',terms:defaultTerms('auto')+'\nfixture custom = 獨立測試詞'});
 const ownMemory=serializeAutomaticMemory([...builtIn,{key:'b'.repeat(64),translation:'核對結果'}]);
 await source.save({glossary:custom,automatic:ownMemory,corrections:serializeCorrections([A])});
 const incoming=(await readPortableBackup(await createPortableBackup({history:{generation:1,legacyBlocked:false,rows:[]},memory:await source.exportPortable()}))).memory;
 const receiver=fixture(),start=await receiver.start();
 const boot=await installVerifiedContextualBackfill(receiver,start,{allowed:()=>true});
 assert.equal(boot.record.revision,2);assert.equal(boot.record.data.automatic,seedBytes);
 const permitted=await authorizePortableMemory(incoming);
 await receiver.importPortable(permitted.record,{contextualApproval:permitted.capability});
 const restored=await receiver.exportPortable();
 assert.ok(restored.data.glossary===custom,'new device default seeds must not suppress imported user vocabulary');
 assert.ok(restored.data.automatic===ownMemory,'complete exact automatic associations restored');assert.deepEqual(readCorrections(restored.data.corrections),[A]);
 let inference=0;const result=await renderText('fixture custom',parseGlossary(automaticGlossaryForProfile('fab',JSON.parse(restored.data.glossary).terms)),()=>{inference++;throw Error('already restored dictionary');});
 assert.equal(result.text,'獨立測試詞');assert.equal(inference,0);
 const pure=boot.record,variants=[
  {...pure,revision:3}, // older history may have included a real deletion; no freshness inference
  {...pure,data:{...pure.data,glossary:JSON.stringify({preset:'auto',terms:'local = 本機詞'})}},
  {...pure,data:{...pure.data,corrections:serializeCorrections([B])}},
  {...pure,data:{...pure.data,automatic:serializeAutomaticMemory([{key:builtIn[0].key,blocked:true},...builtIn.slice(1)])}},
  {...pure,data:{...pure.data,automatic:serializeAutomaticMemory([{key:builtIn[0].key,translation:'其他本機譯文'},...builtIn.slice(1)])}},
  {...pure,data:{...pure.data,automatic:serializeAutomaticMemory([...builtIn,{key:'c'.repeat(64),translation:'另一筆本機句'}])}},
  {...pure,data:{...pure.data,automatic:serializeAutomaticMemory(builtIn.slice(1))}},
  {...pure,draftsCleared:true},
  {...pure,cleared:true},
  {...pure,recycle:[{kind:'correction',id:'11111111-1111-1111-1111-111111111111',deletedAt:2,value:B}]},
  {...pure,correctionTombstones:[await correctionSlotDigest(B)]},
  {...pure,recycleFences:[{folderId:'11111111-1111-1111-1111-111111111111',floor:1,beforeDigest:'b'.repeat(64)}]}
 ];
 for(const current of variants){
  const {record}=await mergePortableMemory(current,incoming);
  if(!current.cleared){
   const ownTerms=current.data.glossary?parseGlossary(JSON.parse(current.data.glossary).terms):new Map();
   const allTerms=parseGlossary(JSON.parse(record.data.glossary).terms);
   for(const [key,target] of ownTerms)assert.equal(allTerms.get(key),target);
   assert.equal(allTerms.get('fixture custom'),'獨立測試詞');
   for(const item of JSON.parse(current.data.automatic).rows)assert.deepEqual(JSON.parse(record.data.automatic).rows.find(r=>r.key===item.key),item);
   assert.ok(JSON.parse(record.data.automatic).rows.some(r=>r.key==='b'.repeat(64)));
  }else{assert.equal(record.data.glossary,current.data.glossary);assert.equal(record.data.automatic,current.data.automatic);}
  if(current.cleared)assert.equal(record.cleared,true);
  if(current.draftsCleared)assert.equal(record.draftsCleared,true);
  if(current.correctionTombstones)assert.deepEqual(record.correctionTombstones,current.correctionTombstones);
 }
});

test('hosted no-private-storage assertion excludes only the exact boolean public clear fence',async()=>{
 const {readFile}=await import('node:fs/promises'),source=await readFile(new URL('./hosted-smoke.mjs',import.meta.url),'utf8');
 const start=source.indexOf('const privateKeys='),end=source.indexOf('const readRepeatPayload=',start);assert.ok(start>=0&&end>start);
 const key='paperflow.public-portable-clear-fence.v1',raw='paperflow.private-raw-source.v1';
 for(const [value,expected] of [['{"cache":true,"memory":false}',[]],['{"cache":false,"memory":true}',[]],['{"cache":true,"memory":false,"raw":"test payload"}',[key]],['{"cache":"true","memory":false}',[key]],['{}',[key]],['not-json',[key]]]){
  const store={[key]:value};Object.defineProperty(store,'getItem',{value:k=>store[k]??null});
  const actual=new Function('localStorage',source.slice(start,end)+'return privateKeys;')(store);
  assert.deepEqual(await actual({evaluate:cb=>cb()}),expected);
  store[raw]='payload';assert.deepEqual(await actual({evaluate:cb=>cb()}),[...expected,raw]);
 }
});

test('portable memory keeps actual 5001 verified stored rows and 2001 glossary terms without hidden truncation',async()=>{
 const {portableMemoryDTO}=await import('../src/portable-memory.mjs');
 const rows=Array.from({length:5001},(_,i)=>({key:(i+1).toString(16).padStart(64,'0'),translation:'核對譯文'})),terms=Array.from({length:2001},(_,i)=>'part'+i+' = 料件'+i).join('\n');
 const record={version:1,revision:1,cleared:false,data:{corrections:'',automatic:JSON.stringify({version:1,rows}),glossary:JSON.stringify({preset:'auto',terms})}};
 const checked=portableMemoryDTO(record);assert.equal(JSON.parse(checked.data.automatic).rows.length,5001);assert.equal(JSON.parse(checked.data.glossary).terms,terms);
 const malformed=structuredClone(record);malformed.data.automatic=JSON.stringify({version:1,rows:[...rows,rows[0]]});assert.throws(()=>portableMemoryDTO(malformed),/備份詞庫資料不符/);
});

test('two nonempty devices exchange nonconflicting custom and verified automatic rows, preserving local conflicts and revoked keys',async()=>{
 const {defaultTerms}=await import('../src/glossary.mjs'),{parseGlossary}=await import('../src/core.mjs');
 const {readAutomaticMemory,serializeAutomaticMemory}=await import('../src/automatic-translation-memory.mjs');
 const action={schema:'local-native-approved-owner-v1',edition:'d'.repeat(64),page:1,profile:'fab',role:'body',ordinals:[0],sourceSHA:'e'.repeat(64),ownerSHA:'f'.repeat(64),termsSHA:'a'.repeat(64)};
 const alpha={key:'a'.repeat(64),translation:'核對甲',nativeActions:[action]},beta={key:'b'.repeat(64),translation:'核對乙'};
 const blocked={key:'c'.repeat(64),blocked:true};
 const a=fixture(),b=fixture();await a.start();await b.start();
 await a.save({glossary:JSON.stringify({preset:'auto',terms:defaultTerms('auto')+'\nalpha = 甲\nshared = 來源'}),automatic:serializeAutomaticMemory([alpha,{...beta,translation:'不同乙'},{key:blocked.key,translation:'撤銷舊文'}])});
 await b.save({glossary:JSON.stringify({preset:'auto',terms:defaultTerms('auto')+'\nbeta = 乙\nshared = 本機'}),automatic:serializeAutomaticMemory([beta,blocked])});
 const backup=await createPortableBackup({history:{generation:1,legacyBlocked:false,rows:[]},memory:await a.exportPortable()});
 const imported=await readPortableBackup(backup);await b.importPortable(imported.memory);
 const actual=await b.exportPortable(),terms=parseGlossary(JSON.parse(actual.data.glossary).terms);
 assert.equal(terms.get('alpha'),'甲');assert.equal(terms.get('beta'),'乙');assert.equal(terms.get('shared'),'本機');
 assert.deepEqual(readAutomaticMemory(actual.data.automatic),[beta,blocked,{key:alpha.key,translation:alpha.translation,pendingNativeActions:[action]}]);
 await b.importPortable(imported.memory);assert.deepEqual((await b.exportPortable()).data,actual.data);
});

test('explicit chosen complete backup restores after a clear, unlike stale automatic restore, and keeps custom permanent deletion fences',async()=>{
 const {changeLocalMemoryRecycle}=await import('../src/local-memory-recycle.mjs'),{parseGlossary}=await import('../src/core.mjs'),{defaultTerms}=await import('../src/glossary.mjs');
 const source=fixture(),receiving=fixture();await source.start();await receiving.start();
 const glossary=JSON.stringify({preset:'auto',terms:defaultTerms('auto')+'\nalpha = 甲\nbeta = 乙'});
 await source.save({glossary});await receiving.save({glossary});
 const backup=await source.exportPortable();
 const config={parse:parseGlossary,baseline:defaultTerms,preset:'auto'};
 let state=await receiving.changeRecycle(s=>changeLocalMemoryRecycle(s,{type:'move-custom',source:'alpha',target:'甲'},config));
 const row=state.recycle[0];
 await receiving.changeRecycle(s=>changeLocalMemoryRecycle(s,{type:'purge',id:row.id,deletedAt:row.deletedAt,confirmed:true},config));
 await receiving.importPortable(backup,{restoreCleared:true});state=await receiving.exportPortable();
 assert.equal(parseGlossary(JSON.parse(state.data.glossary).terms).has('alpha'),false);assert.equal(state.customTombstones.length,1);
 await receiving.clear();assert.equal(await receiving.restoreIfEmpty(backup),false);
 await receiving.importPortable(backup);assert.equal((await receiving.exportPortable()).cleared,true);
 await receiving.importPortable(backup,{restoreCleared:true});state=await receiving.exportPortable();
 assert.equal(state.cleared,false);assert.equal(parseGlossary(JSON.parse(state.data.glossary).terms).get('alpha'),'甲');
});
test('all independently shaped public catalogue records survive local portable transfer, with foreign source still rejected',async()=>{
 const {importPublicLearned,exportPublicLearned}=await import('../src/public-portable-learning.mjs');
 const catalog=Array.from({length:501},(_,i)=>{const sku='HT'+String(1000+i);return {sku,grit:800,material:'diamond',zh:'800 Grit 鑽石研磨墊',source:'https://www.foamtecintlwcc.com/product/'+sku.toLowerCase()+'/'};});
 const rows=new Map(),storage={getItem:k=>rows.get(k)??null,setItem:(k,v)=>rows.set(k,v),removeItem:k=>rows.delete(k)};
 importPublicLearned(storage,{catalog:[...catalog,{...catalog[0],source:'https://foreign.invalid/'}]});
 const out=exportPublicLearned(storage);assert.deepEqual(out.catalog,catalog);
});

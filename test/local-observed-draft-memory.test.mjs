import test from 'node:test';
import assert from 'node:assert/strict';
import {captureImageCoverageContext,recordImageCoverage} from '../src/upload-coverage.mjs';
import {captureLocalObservedDraftContext,makeLocalObservedDraft,localObservedDraftProposalCurrent,localObservedDraftCandidates,changeLocalObservedDraft,readOnlineDraftMemory,serializeOnlineDraftMemory,mergeOnlineDrafts,captureOnlineDraftContext,makeOnlineDraft,reusableOnlineDraft} from '../src/online-draft-memory.mjs';
import {portableMemoryDTO,mergePortableMemory} from '../src/portable-memory.mjs';
import {createDurableMemory} from '../src/local-durable-memory.mjs';
import {changeLocalMemoryRecycle} from '../src/local-memory-recycle.mjs';
import {parseGlossary} from '../src/core.mjs';
const source='The panel is visible with the indicator.',target='面板與指示器清楚可見。',terms=new Map(),scope='fab:tool-peg-cvd';
const current=()=>true,accept=()=>true;
function fixture({edition='a',scope:scope0=scope,neighbor='Panel inspection instructions.'}={}){
 const mk=(text)=>({text,orig:text,boxes:[{x:1,y:2,w:3,h:4}]});
 const unit=mk(source),section={p:1,units:[mk(neighbor),unit,mk('Equipment maintenance.')]},doc={fileDigest:edition.repeat(64),sections:[section],renderComparison(){}};
 let revision=['terms','scope'],live=true;
 const sourceProof=captureImageCoverageContext(doc,1,revision),readRevision=()=>revision;
 const args={doc,section:0,ordinal:1,unit,scope:scope0,profile:'fab',sourceProof,readRevision,current:()=>live};
 return {doc,unit,section,args,readRevision,sourceProof,setRevision:x=>revision=x,setLive:x=>live=x};
}
async function body(x=fixture()){
 const token=await captureLocalObservedDraftContext(x.args);assert.ok(token);
 const outputSection={lines:[source],result:[target],unresolved:[false]};
 const row=await makeLocalObservedDraft(token,target,terms,{current,outputSection,outputOrdinal:0});
 assert.ok(row);return {x,token,row,outputSection};
}
test('actual committed local body source, scope and draft-only candidate; no automatic online promotion',async()=>{
 const {row,token,x,outputSection}=await body();
 assert.equal(row.sourceOnly,true);assert.equal(row.origin,'model');assert.equal(row.target,target);assert.equal(row.quality,'screen-clear');assert.equal(row.occurrence.outputOrdinal,0);
 const merged=mergeOnlineDrafts([], [row]);assert.equal(merged.length,1);assert.deepEqual(readOnlineDraftMemory(serializeOnlineDraftMemory(merged)),merged);
 const same=fixture({edition:'b'}),other=fixture({edition:'c',scope:'fab:tool-teos'}),diff=fixture({edition:'d',neighbor:'Independent maintenance paragraph.'});
 const query=async f=>localObservedDraftCandidates(merged,await captureLocalObservedDraftContext(f.args),terms,{current,accept});
 const [candidate]=await query(same);assert.equal(candidate.target,target);assert.equal(candidate.exactContext,true);assert.equal(candidate.automatic,false);assert.equal(candidate.review,true);
 assert.equal((await query(diff))[0].exactContext,false);assert.deepEqual(await query(other),[]);
 assert.deepEqual(await localObservedDraftCandidates(merged,token,terms,{current,accept,blocked:()=>true}),[]);
 assert.equal(reusableOnlineDraft(merged,token,terms),null);
 const online=await captureOnlineDraftContext({doc:x.doc,section:0,ordinal:1,unit:x.unit,scope,profile:'fab'}),legacy=makeOnlineDraft(online,target,terms);
 assert.ok(legacy);assert.equal(reusableOnlineDraft([legacy],online,terms),target);
 outputSection.result[0]='different';assert.equal(localObservedDraftProposalCurrent(row),false);assert.deepEqual(mergeOnlineDrafts([], [row]),[]);
});
test('changed source, target, proof or revision cannot publish or read a candidate; forged observation rejected',async()=>{
 for(const mutate of [x=>x.x.unit.text='different',x=>x.x.setRevision(['other']),x=>x.x.setLive(false),x=>x.x.doc.fileDigest='c'.repeat(64),x=>x.outputSection.result[0]='錯誤',x=>x.x.unit.tr='不同譯文']){
  const r=await body();mutate(r);assert.equal(localObservedDraftProposalCurrent(r.row),false);
 }
 const r=await body();
 assert.equal(await makeLocalObservedDraft({...r.token},target,terms,{current,outputSection:r.outputSection,outputOrdinal:0}),null);
 assert.deepEqual(mergeOnlineDrafts([], [{...r.row}]),[]);
 assert.deepEqual(await localObservedDraftCandidates([{...r.row,target:'偽造譯文'}],r.token,terms,{current,accept}),[]);
 const wrong=fixture();assert.equal(await captureLocalObservedDraftContext({...wrong.args,sourceProof:r.x.sourceProof}),null);
});
test('real OCR observation requires precise current owner and committed image coverage, low confidence and changed geometry held',async()=>{
 const x=fixture();const entry={text:'Pressure',kind:'label',box:[5,5,10,10],figure:[0,0,20,20],confidence:94},labels=[entry];
 const imageOwner={page:1,pageSection:x.section,labels,ordinal:0,unit:entry,current};
 const tok=await captureLocalObservedDraftContext({...x.args,imageOwner}),section={label:'PDF 第 1 頁 · 圖片辨識待校（1 段）',lines:['Pressure'],result:['壓力'],unresolved:[false],imageReview:{images:1,labels:1,uncertain:0,untranslated:0}};
 assert.ok(tok);const make=()=>makeLocalObservedDraft(tok,'壓力',terms,{current,outputSection:section,outputOrdinal:0});
 assert.equal(await make(),null);
 assert.equal(recordImageCoverage(x.doc,1,section,[{ordinal:0,source:'Pressure',target:'壓力',ownerBound:true,unresolved:false,placement:'reading-only'}],{context:x.sourceProof,revision:x.readRevision(),diagnostics:{empty:null,uncertainRows:0,sourceHeld:0,untranslated:0}}),true);
 const row=await make();assert.ok(row);assert.deepEqual(row.occurrence,{page:1,ordinal:0,outputOrdinal:0,box:[5,5,10,10],figure:[0,0,20,20],confidence:94});assert.equal(row.area,'figure');
 entry.box[0]++;assert.equal(localObservedDraftProposalCurrent(row),false);entry.box[0]--;assert.equal(localObservedDraftProposalCurrent(row),false,'sticky ABA');
 entry.confidence=70;assert.equal(await captureLocalObservedDraftContext({...x.args,imageOwner}),null);
});
test('exact edit and removal are draft-only, stale backup cannot restore deleted slot or cross-scope',async()=>{
 const r=await body(),other=await body(fixture({scope:'fab:tool-teos'}));
 const records=mergeOnlineDrafts([], [r.row,other.row]);
 assert.equal(await changeLocalObservedDraft(records,{key:r.row.key,expectedTarget:'stale',action:'remove'}),null);
 const edited=await changeLocalObservedDraft(records,{key:r.row.key,expectedTarget:target,action:'edit',target:'面板與指示器都清楚可見。',terms});
 assert.equal(edited[0].origin,'edited');assert.equal(edited[0].observedTargetSHA,r.row.targetSHA);assert.equal(edited[1],records[1]);
 const removed=await changeLocalObservedDraft(edited,{key:r.row.key,expectedTarget:edited[0].target,action:'remove'});assert.equal(removed[0].status,'removed');assert.equal('source' in removed[0],false);assert.equal('target' in removed[0],false);
 assert.deepEqual(mergeOnlineDrafts(removed,[r.row]),removed);
 const dto=(rows,revision)=>portableMemoryDTO({version:1,revision,cleared:false,data:{corrections:'',automatic:'',glossary:'',drafts:serializeOnlineDraftMemory(rows)}});
 const result=await mergePortableMemory(dto(removed,3),dto(records,2));
 assert.deepEqual(readOnlineDraftMemory(result.record.data.drafts),removed);
 let stored;const move=async f=>{if(f){const next=f(structuredClone(stored));if(next!==undefined)stored=structuredClone(next);}return structuredClone(stored);};
 const m=createDurableMemory({move,seed:()=>dto(records,1).data,validate:x=>x});await m.start();
 const options={parse:parseGlossary,baseline:()=>'',preset:'fab',uuid:()=> '00000000-0000-0000-0000-000000000001',now:()=>1};
 const change=action=>m.changeRecycle(state=>changeLocalMemoryRecycle(state,action,options));
 let state=await change({type:'move-local-draft',record:r.row});assert.equal(state.recycle[0].kind,'local-draft');
 const fence=readOnlineDraftMemory(state.data.drafts);assert.equal(fence[0].status,'removed');assert.equal(fence[1].scope,other.row.scope);
 await assert.rejects(m.save({drafts:serializeOnlineDraftMemory(records)}),/不得由舊資料復活/);
 const {id,deletedAt}=state.recycle[0];state=await change({type:'restore',id,deletedAt});assert.deepEqual(readOnlineDraftMemory(state.data.drafts),records);
 state=await change({type:'move-local-draft',record:r.row});await assert.rejects(change({type:'purge',id,deletedAt}),/尚未確認/);
 state=await change({type:'purge',id,deletedAt,confirmed:true});assert.equal(state.recycle,undefined);assert.equal(readOnlineDraftMemory(state.data.drafts)[0].status,'removed');
});
test('bulk recycle preserves local observations as drafts, backup transfers only absent exact recycle slots, tampered target denied',async()=>{
 const a=await body(),b=await body(fixture({scope:'fab:tool-teos'}));
 const data={drafts:serializeOnlineDraftMemory([a.row,b.row]),corrections:'',automatic:'',glossary:''};
 const options={parse:parseGlossary,baseline:()=>'',preset:'fab',uuid:(()=>{let n=0;return()=> '00000000-0000-0000-0000-'+String(++n).padStart(12,'0');})(),now:()=>1};
 const original={version:1,revision:3,cleared:false,data};
 const moved=changeLocalMemoryRecycle(original,{type:'move-all'},options);
 assert.equal(moved.recycle.length,2);assert.equal(moved.draftsCleared,true);assert.ok(moved.recycle.every(x=>x.kind==='local-draft'));
 assert.ok(readOnlineDraftMemory(moved.data.drafts).every(x=>x.status==='removed'&&!x.source&&!x.target));
 const incoming=portableMemoryDTO({...original,...changeLocalMemoryRecycle(original,{type:'move-local-draft',record:a.row},options)});
 const receive=portableMemoryDTO({...original,revision:4,data:{...data,drafts:serializeOnlineDraftMemory([b.row])}});
 const merged=await mergePortableMemory(receive,incoming);
 assert.equal(merged.record.recycle.length,1);assert.equal(merged.record.recycle[0].value.key,a.row.key);
 const purged={...merged.record};delete purged.recycle;
 const stale=await mergePortableMemory(purged,incoming);
 assert.equal(stale.record.recycle,undefined);assert.equal(readOnlineDraftMemory(stale.record.data.drafts).find(x=>x.key===a.row.key).status,'removed');
 const tampered={...incoming,data:{...incoming.data,drafts:serializeOnlineDraftMemory([{...b.row,target:'篡改譯文'}])}};
 await assert.rejects(mergePortableMemory(receive,tampered),/本機備份詞庫資料不符/u);
});

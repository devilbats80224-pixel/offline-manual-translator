import test from 'node:test';import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';import {createContextualReviewEntry,contextualReviewPack,contextualPageDigest,contextualUnitNeighbors,admitContextualReviewPack,reconfirmStoredContextualRows,authorizeContextualFolderRestore} from '../src/private-contextual-reviewed-batch.mjs';
import {resolveReviewedSourcePage} from '../src/private-reviewed-source-association.mjs';
import {readCorrections,serializeCorrections,findScopedCorrection,mergeCorrections,fileCorrectionScope} from '../src/translation-memory.mjs';
const sha=s=>createHash('sha256').update(s).digest('hex');
const edition='a'.repeat(64),scope=fileCorrectionScope('litho',edition);
const source='A synthetic projection system is calibrated at 250μm after installation. Verify the optical field before automatic exposure.';
const target='合成投影系統安裝後在 250μm 進行校正。自動曝光前須確認光學視場。';
const unit=(text,y)=>({text,boxes:[{x:40,y,w:300,h:12}]});
const make=()=>{const section={p:1,view:{rotation:0},units:[unit('Previous independent text.',200),unit(source,180),unit('Next independent text.',150)]};return {fileDigest:edition,sections:[section]};};
async function fixture(){const doc=make(),section=doc.sections[0],u=section.units[1];const entry=await createContextualReviewEntry({scope,source,translation:target,association:{edition,page:1,rotation:0,pageSha:await contextualPageDigest(section),boxes:[[40,180,300,12]],neighbors:[sha(section.units[0].text),sha(section.units[2].text)]}});assert.ok(entry);const pack=await contextualReviewPack([entry]);return {doc,section,u,entry,pack,raw:JSON.stringify(pack)};}
const resolve=(entries,d)=>resolveReviewedSourcePage({entries,doc:d,section:d.sections[0],scope,terms:new Map(),options:{maintenanceContext:true}});
test('dedicated local review pack requires one explicit exact batch confirmation; no silent v1/text downgrade; restore exact approved state',async()=>{
 const f=await fixture();let seen;
 assert.equal(await admitContextualReviewPack({raw:f.raw,existing:[],confirm:()=>false}),null);
 assert.throws(()=>readCorrections(JSON.stringify({schema:'paperflow-corrections-v1',items:[],reviewedSlots:[f.entry]})));
 const accepted=await admitContextualReviewPack({raw:f.raw,existing:[],confirm:s=>{seen=s;return true;}});
 assert.deepEqual(seen,{count:1,newCount:1,documents:1,batchSha:f.pack.batchSha});assert.equal(accepted[0].association.version,2);assert.equal(accepted[0].association.state,'owner-approved');
 const encoded=serializeCorrections(mergeCorrections([],accepted));assert.throws(()=>readCorrections(encoded),/批次指紋/u);
 const stored=readCorrections(encoded,{contextual:'trusted-local'});assert.deepEqual(stored,accepted);assert.equal(findScopedCorrection(stored,scope,source),null);
 assert.equal((await resolve(stored,f.doc)).get(f.u),target);
 assert.deepEqual(await admitContextualReviewPack({raw:f.raw,existing:stored,confirm:()=>true}),[]);
 assert.equal(await admitContextualReviewPack({raw:f.raw,existing:[{scope,source,translation:target}],confirm:()=>true}),null);
});
test('wrong target, exact source/page/neighbor/geometry/scope, duplicate and approval digest fail closed',async()=>{
 const f=await fixture(),accepted=await admitContextualReviewPack({raw:f.raw,existing:[],confirm:()=>true}),a=accepted[0];
 const changed=structuredClone(f.pack);changed.entries[0].translation=target.replace('250μm','251μm');assert.equal(await admitContextualReviewPack({raw:JSON.stringify(changed),existing:[],confirm:()=>true}),null);
 assert.equal(await contextualReviewPack([f.entry,f.entry]),null);
 for(const mutate of [d=>d.fileDigest='b'.repeat(64),d=>d.sections[0].units[0].text='changed neighbor',d=>d.sections[0].units[2].boxes[0].x++,d=>d.sections[0].units[1].boxes[0].y++,d=>d.sections[0].units[1].text=source+' edited',d=>d.sections[0].view.rotation=90]){const d=make();mutate(d);assert.equal((await resolve(accepted,d)).size,0);}
 for(const v of [{...a,translation:target+'。'},{...a,association:{...a.association,targetSha:'f'.repeat(64)}},{...a,association:{...a.association,approvalSha:'f'.repeat(64)}},{...a,association:{...a.association,batchSha:'f'.repeat(64)}}])assert.equal((await resolve([v],f.doc)).size,0);
 const repeated=make();repeated.sections.push({p:2,view:{rotation:0},units:[unit(source,100)]});assert.equal((await resolve(accepted,repeated)).size,1,'different page cannot displace exact scoped occurrence');
 assert.equal((await resolve([a,a],f.doc)).size,0);assert.equal((await resolveReviewedSourcePage({entries:[a],doc:f.doc,section:f.section,scope,terms:new Map(),overridden:()=>true})).size,0);
});

test('batch is all-or-nothing; a changed source or conflicting existing reviewed slot never prompts approval',async()=>{
 const f=await fixture();let prompted=0;const confirm=()=>{prompted++;return true;};
 const corrupted=structuredClone(f.pack);corrupted.entries[0].source+=' altered';assert.equal(await admitContextualReviewPack({raw:JSON.stringify(corrupted),existing:[],confirm}),null);
 const [saved]=await admitContextualReviewPack({raw:f.raw,existing:[],confirm});assert.equal(prompted,1);
 const conflicting={...saved,translation:target+'。'};assert.equal(await admitContextualReviewPack({raw:f.raw,existing:[conflicting],confirm}),null);assert.equal(prompted,1);
 const next=structuredClone(f.pack);next.batchSha='0'.repeat(64);assert.equal(await admitContextualReviewPack({raw:JSON.stringify(next),existing:[],confirm}),null);assert.equal(prompted,1);
});

test('page-edge contextual continuation binds previous and next page source rows, without cross-page fallback',async()=>{
 const sec={p:2,view:{rotation:0},units:[unit(source,150)]},doc={fileDigest:edition,sections:[{p:1,view:{rotation:0},units:[unit('Statement begins on previous page.',100)]},sec,{p:3,view:{rotation:0},units:[unit('Continuation after the selected row.',100)]}]};
 const e=await createContextualReviewEntry({scope,source,translation:target,association:{edition,page:2,rotation:0,pageSha:await contextualPageDigest(sec),boxes:[[40,150,300,12]],neighbors:await contextualUnitNeighbors(doc,sec,0)}}),pack=await contextualReviewPack([e]);
 const stored=await admitContextualReviewPack({raw:JSON.stringify(pack),existing:[],confirm:()=>true});
 const run=d=>resolveReviewedSourcePage({entries:stored,doc:d,section:d.sections[1],scope,terms:new Map(),options:{maintenanceContext:true}});
 assert.equal((await run(doc)).get(sec.units[0]),target);const changed=structuredClone(doc);changed.sections[2].units[0].text='Different continuation';assert.equal((await run(changed)).size,0);
 assert.equal((await resolveReviewedSourcePage({entries:stored,doc,section:doc.sections[0],scope,terms:new Map()})).size,0);
});

test('self-computable owner-approved legacy transport must be reconfirmed; external folder restore needs one-use exact capability',async()=>{
 const f=await fixture(),owner=await admitContextualReviewPack({raw:f.raw,existing:[],confirm:()=>true});
 const wire=serializeCorrections(owner);assert.throws(()=>readCorrections(wire),/批次指紋/u);
 const transported=readCorrections(wire,{contextual:'transport-only'});assert.equal(await reconfirmStoredContextualRows({entries:transported,existing:[],confirm:()=>false}),null);
 const altered=structuredClone(transported);altered[0].translation=target+'。';assert.equal(await reconfirmStoredContextualRows({entries:altered,existing:[],confirm:()=>assert.fail('invalid transport must not prompt')}),null);
 const {createDurableMemory}=await import('../src/local-durable-memory.mjs');
 const record={version:1,revision:1,cleared:false,data:{corrections:wire,automatic:'',glossary:''}};
 const make=()=>{let saved;return createDurableMemory({move:async f=>{if(f){const v=f(structuredClone(saved));if(v!==undefined)saved=structuredClone(v);}return structuredClone(saved);},seed:()=>({corrections:'',automatic:'',glossary:''}),validate:x=>({corrections:x.corrections?serializeCorrections(readCorrections(x.corrections,{contextual:'trusted-local'})):'',automatic:x.automatic??'',glossary:x.glossary??''})});};
 const first=make();await first.start();assert.equal(await first.restoreIfEmpty(record),false,'self-computed JSON is not a restore capability');
 assert.equal(await authorizeContextualFolderRestore(record,{entries:transported,ordinary:[],serialize:serializeCorrections,confirm:()=>false}),null);
 const approved=await authorizeContextualFolderRestore(record,{entries:transported,ordinary:[],serialize:serializeCorrections,confirm:summary=>summary.batchSha===f.pack.batchSha});assert.ok(approved);
 const tampered=structuredClone(approved.record);tampered.data.glossary='different';assert.equal(await first.restoreIfEmpty(tampered,{contextualApproval:approved.capability}),false);assert.equal(await first.restoreIfEmpty(approved.record,{contextualApproval:approved.capability}),false,'consumed or tampered one-use receipt cannot be reused');
 const proper=await authorizeContextualFolderRestore(record,{entries:transported,ordinary:[],serialize:serializeCorrections,confirm:()=>true});assert.equal(await first.restoreIfEmpty(proper.record,{contextualApproval:proper.capability}),true);
 assert.equal(readCorrections((await first.start()).data.corrections,{contextual:'trusted-local'}).length,1);
 const second=make();await second.start();assert.equal(await second.restoreIfEmpty(proper.record,{contextualApproval:proper.capability}),false);
 const unrelated={scope,source:'Another unrelated source sentence.',translation:'另一個不相關的原文句子。'};
 assert.equal(await authorizeContextualFolderRestore(record,{entries:transported,ordinary:[unrelated],serialize:serializeCorrections,confirm:()=>assert.fail('record binding must precede owner confirmation')}),null);
 await first.clear();assert.equal(await first.restoreIfEmpty(record),false);
});

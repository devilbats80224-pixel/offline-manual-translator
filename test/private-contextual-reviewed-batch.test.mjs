import test from 'node:test';import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';import {createContextualReviewEntry,contextualReviewPack,contextualPageDigest,contextualUnitNeighbors,verifyReviewedContextualSeedBinding,verifyReviewedContextualSeedPageBindings,admitContextualReviewPack,reconfirmStoredContextualRows,authorizeContextualFolderRestore} from '../src/private-contextual-reviewed-batch.mjs';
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

test('target-only prior reviewed public seed rebinds exact current source geometry/context; no private owner approval',async()=>{
 const f=await fixture(),a=f.entry.association;
 const row={scope,edition,page:1,unitSha:a.unitSha,targetSha:a.targetSha,pageSha:a.pageSha,reviewSha:a.reviewSha,translation:target};
 const check=async(d,r=row)=>{const section=d.sections[0],unit=section.units[1];unit.orig=unit.text;return verifyReviewedContextualSeedBinding(r,{doc:d,section,unit,index:1,pageSha:await contextualPageDigest(section)});};
 assert.equal(await check(f.doc),true);
 assert.deepEqual(Object.keys(row).sort(),['scope','edition','page','unitSha','targetSha','pageSha','reviewSha','translation'].sort());
 for(const mutate of [d=>d.fileDigest='b'.repeat(64),d=>d.sections[0].units[0].text='Different neighbor',d=>d.sections[0].units[2].boxes[0].x++,d=>d.sections[0].units[1].boxes[0].w++,d=>d.sections[0].units[1].text+=' changed',d=>d.sections[0].view.rotation=90,d=>d.sections[0].units.push(unit(source,120))]){
  const d=make();mutate(d);assert.equal(await check(d),false);
 }
 for(const r of [{...row,translation:target.replace('250μm','251μm')},{...row,targetSha:'f'.repeat(64)},{...row,reviewSha:'f'.repeat(64)},{...row,pageSha:'f'.repeat(64)},{...row,scope:'fab:document-'+edition},{...row,page:2}])assert.equal(await check(f.doc,r),false);
 assert.equal(await admitContextualReviewPack({raw:f.raw,existing:[],confirm:()=>false}),null,'a bundled target-only review is not a private transport approval');
});

test('once parsed source seed page reproof binds actual neighbor/geometry and rejects duplicate/foreign/stale source',async()=>{
 const f=await fixture(),a=f.entry.association,doc=f.doc,section=f.section;
 for(const u of section.units)u.orig=u.text;
 const row=Object.freeze({scope,edition,page:1,unitSha:a.unitSha,targetSha:a.targetSha,pageSha:a.pageSha,reviewSha:a.reviewSha,translation:target});
 const run=(rs=[row],d=doc,s=section)=>verifyReviewedContextualSeedPageBindings(rs,{doc:d,section:s});
 assert.equal((await run()).get(f.u),row);
 assert.equal((await run()).get(f.u),row,'reuse actual parsed source digest only');
 assert.equal((await run([row,{...row}])).size,0,'duplicate exact identity held');
 assert.equal((await run([{...row,targetSha:'f'.repeat(64)}])).size,0);
 assert.equal((await run([{...row,reviewSha:'f'.repeat(64)}])).size,0);
 assert.equal((await run([{...row,scope:'fab:document-'+edition}])).size,0);
 section.units[0].text='foreign neighbor';assert.equal((await run()).size,0);
 section.units[0].text=section.units[0].orig;assert.equal((await run()).size,0,'observed source drift cannot remint');
 const fresh=make();for(const u of fresh.sections[0].units)u.orig=u.text;
 assert.equal((await run([row],fresh,fresh.sections[0])).size,1,'independently current new parse');
 fresh.sections[0].units[2].boxes[0].x++;assert.equal((await run([row],fresh,fresh.sections[0])).size,0);
});

test('prior seed owns exact previous target through current callbacks and holds complete canonical disagreement',async()=>{
 const {readFile}=await import('node:fs/promises'),code=await readFile(new URL('../src/reviewed-public-contextual-seed.mjs',import.meta.url),'utf8');
 const functions=code.slice(code.indexOf('function priorSeedCanonicalAllows('),code.indexOf('// Bind current native source/target once'));
 const {capturePriorSeedTargetLeases,priorSeedCanonicalAllows}=new Function(functions+'return {capturePriorSeedTargetLeases,priorSeedCanonicalAllows};')();
 const a={tr:null},b={tr:null},c={get tr(){throw Error('no accessor');}},lease=capturePriorSeedTargetLeases([a,b,c]);lease.observe();
 assert.equal(lease.current(0),true);assert.equal(lease.current(2),false);
 a.tr='new';lease.observe();a.tr=null;lease.observe();assert.equal(lease.current(0),false);assert.equal(lease.current(1),true);
 lease.select([1]);assert.equal(lease.current(1),true);b.tr='other';lease.observe();b.tr=null;assert.equal(lease.current(1),false);
 assert.equal(priorSeedCanonicalAllows({text:target,review:false},target),true);
 assert.equal(priorSeedCanonicalAllows({text:'另一個已完整核對的翻譯',review:false,verifiedProcedure:false},target),false);
 assert.equal(priorSeedCanonicalAllows({issue:'source-context-conflict'},target),false);
 assert.equal(priorSeedCanonicalAllows({text:'仍待確認',review:true},target),true);
 assert.match(code,/const rowFixed=\(\)=>targets\.current\(i\)&&selected\.current\(\).*lexical\(\)&&targets\.current\(i\)/u);assert.match(code,/const active=current\(\);targets\.observe\(\)/u);assert.match(code,/const now=readRevision\(\);targets\.observe\(\)/u);assert.match(code,/const override=blocked\(unit\);targets\.observe\(\)/u);
});

test('prior reviewed exact current consumable slot is not rejected solely by display order; wrong role/number/SKU or observed map drift holds',async()=>{
 const {deriveConsumableTerms}=await import('../src/document-consumables.mjs');
 const {resolveScopedLexicalTerms}=await import('../src/scoped-lexical-resolution.mjs');
 const {defaultTerms}=await import('../src/glossary.mjs');
 const {parseGlossary}=await import('../src/core.mjs');
 const {captureReviewedFallbackGlossary}=await import('../src/reviewed-pair-app-bridge.mjs');
 const {capturePriorSeedDirectConsumableGlossary}=await import('../src/prior-seed-current-consumable.mjs');
 const source='Use XS101 MiraSWABS® with IPA and XS102 280 Grit Diamond ScrubPAD.';
 const target='使用 XS101 MiraSWABS® 超細纖維無塵清潔棉棒與 IPA，以及 XS102 280 Grit 鑽石研磨墊（Diamond ScrubPAD）。';
 const defaults=parseGlossary(defaultTerms('fab')),catalogue=deriveConsumableTerms([{units:[{text:source}]}]);
 const resolve=current=>resolveScopedLexicalTerms({defaults,current,catalogue,reviewed:new Map()}).terms;
 const terms=resolve(defaults);assert.equal(captureReviewedFallbackGlossary(source,terms,'fab'),null);
 const live=capturePriorSeedDirectConsumableGlossary(source,target,terms,'fab');assert.ok(live?.());
 for(const wrong of [target.replace('超細纖維無塵清潔棉棒','無塵棉棒'),target.replace('280 Grit','360 Grit'),target.replace('XS102','XS103'),target.replace('鑽石研磨墊','鑽石研磨帶'),target+' XS101'])assert.equal(capturePriorSeedDirectConsumableGlossary(source,wrong,terms,'fab'),null);
 const changed=new Map(defaults);changed.set('miraswabs','使用者不同指定');assert.equal(capturePriorSeedDirectConsumableGlossary(source,target,resolve(changed),'fab'),null);
 const value=terms.get('xs101');terms.set('xs101','另一個耗材');assert.equal(live(),false);terms.set('xs101',value);assert.equal(live(),false);
 assert.equal(capturePriorSeedDirectConsumableGlossary('Use XS101 with IPA.',target,resolve(defaults),'fab'),null);
});

test('exact source sponge trademark and full translated generic noun are sufficient without redundant English Sponge',async()=>{
 const {deriveConsumableTerms}=await import('../src/document-consumables.mjs');
 const {resolveScopedLexicalTerms}=await import('../src/scoped-lexical-resolution.mjs');
 const {defaultTerms}=await import('../src/glossary.mjs');
 const {parseGlossary}=await import('../src/core.mjs');
 const {capturePriorSeedDirectConsumableGlossary}=await import('../src/prior-seed-current-consumable.mjs');
 const source='Use XS105 UltraSOLV® Sponge and DI water.',target='使用 XS105 UltraSOLV® 無塵清潔海綿與去離子水。';
 const defaults=parseGlossary(defaultTerms('fab')),catalogue=deriveConsumableTerms([{units:[{text:source}]}]);
 const terms=resolveScopedLexicalTerms({defaults,current:defaults,catalogue,reviewed:new Map()}).terms;
 assert.ok(capturePriorSeedDirectConsumableGlossary(source,target,terms,'fab')?.());
 for(const wrong of [target.replace('UltraSOLV®','UltraSOLV'),target.replace('UltraSOLV®','MiraSWAB®'),target.replace('無塵清潔海綿','無塵布'),target.replace('XS105','XS106')])assert.equal(capturePriorSeedDirectConsumableGlossary(source,wrong,terms,'fab'),null);
});


test('prior seed exact current direct SKU preserves the printed singular and trademark, not a different SKU prefix',async()=>{
 const {deriveConsumableTerms}=await import('../src/document-consumables.mjs'),{resolveScopedLexicalTerms}=await import('../src/scoped-lexical-resolution.mjs'),{defaultTerms}=await import('../src/glossary.mjs'),{parseGlossary}=await import('../src/core.mjs'),{capturePriorSeedDirectConsumableGlossary}=await import('../src/prior-seed-current-consumable.mjs');
 const defaults=parseGlossary(defaultTerms('fab'));
 const source='Use XS101 MiraSWAB® and XS202DW 360 Grit Diamond ScrubBELT. Use XS103 ScrubWRIGHT™ Pen.';
 const target='使用 XS101 MiraSWAB® 超細纖維無塵清潔棉棒與 XS202DW 360 Grit 鑽石研磨帶（Diamond ScrubBELT）。使用 XS103 腔室細部清潔研磨筆（ScrubWRIGHT™ Pen）。';
 const whole='Use XS101 MiraSWABS® and XS202D 360 Grit Diamond ScrubPAD. Use XS202DW 360 Grit Diamond ScrubBELT and XS103 ScrubWRIGHT® Pen.';
 const catalogue=deriveConsumableTerms([{units:[{text:whole}]}]);const terms=resolveScopedLexicalTerms({defaults,current:defaults,catalogue,reviewed:new Map()}).terms;
 assert.ok(capturePriorSeedDirectConsumableGlossary(source,target,terms,'fab')?.());
 for(const wrong of [target.replace('MiraSWAB®','MiraSWABS®'),target.replace('ScrubWRIGHT™','ScrubWRIGHT®'),target.replace('XS202DW','XS202D'),target.replace('360 Grit','800 Grit')])assert.equal(capturePriorSeedDirectConsumableGlossary(source,wrong,terms,'fab'),null);
 assert.equal(capturePriorSeedDirectConsumableGlossary(source+' Use XS202D.',target,terms,'fab'),null);
 const override=new Map(defaults);override.set('xs101','自訂詞');const overridden=resolveScopedLexicalTerms({defaults,current:override,catalogue,reviewed:new Map()}).terms;
 assert.equal(capturePriorSeedDirectConsumableGlossary(source,target,overridden,'fab'),null);
});

test('reviewed IPA prose accepts only the actual current bilingual chemical reading, not a supplied foreign or overridden term',async()=>{
 const {capturePriorSeedReviewedChemicalGlossary}=await import('../src/prior-seed-reviewed-chemical.mjs'),{resolveScopedLexicalTerms}=await import('../src/scoped-lexical-resolution.mjs'),{reviewedCorpusTerms}=await import('../src/verified-corpus-terms.mjs'),{defaultTerms}=await import('../src/glossary.mjs'),{parseGlossary}=await import('../src/core.mjs');
 const edition='0aa5585ccffa3e70552d4dbcc369b586236a35f64cf7c2db72a8575f43b1ff5a',source='Wipe the surface with IPA.',target='以異丙醇（IPA）擦拭表面。';
 const doc={fileDigest:edition,sections:[{units:[{text:'AMAT HDP'},{text:source}]}]},defaults=parseGlossary(defaultTerms('fab')),reviewed=reviewedCorpusTerms(doc.sections,edition);
 assert.equal(reviewed.get('ipa'),'異丙醇（IPA）');
 const terms=resolveScopedLexicalTerms({defaults,current:defaults,catalogue:new Map(),reviewed}).terms;
 const live=capturePriorSeedReviewedChemicalGlossary(source,target,terms,'fab',doc);assert.ok(live?.());
 for(const wrong of ['以 IPA 擦拭表面。','以異丙醇擦拭表面。','以乙醇（IPA）擦拭表面。',target+' IPA'])assert.equal(capturePriorSeedReviewedChemicalGlossary(source,wrong,terms,'fab',doc),null);
 assert.equal(capturePriorSeedReviewedChemicalGlossary('IPA',target,terms,'fab',doc),null);
 assert.equal(capturePriorSeedReviewedChemicalGlossary(source,target,terms,'fab',{...doc,fileDigest:'f'.repeat(64)}),null);
 assert.equal(capturePriorSeedReviewedChemicalGlossary(source,target,terms,'fab',{...doc,sections:[{units:[{text:'Unrelated text.'}]}]}),null);
 const current=new Map(defaults);current.set('ipa','使用者指定');const changed=resolveScopedLexicalTerms({defaults,current,catalogue:new Map(),reviewed}).terms;
 assert.equal(capturePriorSeedReviewedChemicalGlossary(source,target,changed,'fab',doc),null);
 const original=doc.sections;doc.sections=[];assert.equal(live(),false);doc.sections=original;assert.equal(live(),false);
});

test('exact alternate printed diamond grit belt and paired cushion trademark preserve source roles and hold conflicts',async()=>{
 const {deriveConsumableTerms,catalogConflict}=await import('../src/document-consumables.mjs'),{resolveScopedLexicalTerms}=await import('../src/scoped-lexical-resolution.mjs'),{defaultTerms}=await import('../src/glossary.mjs'),{parseGlossary}=await import('../src/core.mjs'),{capturePriorSeedDirectConsumableGlossary}=await import('../src/prior-seed-current-consumable.mjs');
 const defaults=parseGlossary(defaultTerms('fab'));
 const source='Use XS101 CushionPAD and then clean CushionPAD. Use XS202DW-1 360 Diamond Grit ScrubBELT™.';
 const target='使用 XS101 泡棉防護墊（CushionPAD），再清潔泡棉防護墊（CushionPAD）。使用 XS202DW-1 360 號鑽石研磨帶（ScrubBELT™）。';
 const full='Use XS101 CushionPAD® and XS202DW-1 360 Grit Diamond ScrubBELT®.';
 const catalogue=deriveConsumableTerms([{units:[{text:full}]}]),local=deriveConsumableTerms([{units:[{text:source}]}]);
 assert.equal(local.identityBySku.get('xs202dw-1')?.family,'diamond scrubbelt');assert.equal(local.identityBySku.get('xs202dw-1')?.grit,'360');
 const terms=resolveScopedLexicalTerms({defaults,current:defaults,catalogue,reviewed:new Map()}).terms;
 assert.ok(capturePriorSeedDirectConsumableGlossary(source,target,terms,'fab')?.());
 for(const bad of [target.replace('CushionPAD','CushionPAD®'),target.replace('ScrubBELT™','ScrubBELT®'),target.replace('360 號','800 號'),target.replace('鑽石研磨帶','鑽石研磨墊')])assert.equal(capturePriorSeedDirectConsumableGlossary(source,bad,terms,'fab'),null);
 assert.equal(capturePriorSeedDirectConsumableGlossary(source.replace('360 Diamond Grit','360 Diamond'),target,terms,'fab'),null);
 const conflicting='Use XS202DW-1 360 Diamond Grit ScrubBELT™ 800 Grit.';
 const held=deriveConsumableTerms([{units:[{text:conflicting}]}]);assert.equal(catalogConflict(conflicting,held),'XS202DW-1');
});

test('prior seed survives unrelated authentic native caption regrouping but not a changed source owner or immediate neighbor',async()=>{
 const {extractNativePdfPageText,readNativeRecoveredLegacyOwnerMap}=await import('../src/native-page-text.mjs');
 const raw={items:[]},y=400;
 const lines=[['Previous independent text.',y,190], [source,y-40,300],['Next independent text.',y-80,160],['Fig 7: Dampen HT9874 UltraSOLV™ Sponge in DI',y-140,250],['water',y-152,28.4],['Final independent text.',y-190,180]];
 for(const [str,cy,width] of lines)raw.items.push({str,transform:[10,0,0,10,40,cy],width,height:10,dir:'ltr',fontName:'font1',hasEOL:true});
 const {section}=await extractNativePdfPageText({pg:{rotate:0},raw,view:{rotation:0},p:1});
 assert.equal(section.units.length,5);const map=readNativeRecoveredLegacyOwnerMap(raw,section);assert.ok(map);assert.equal(map.legacy.units.length,6);
 const doc={fileDigest:edition,sections:[section]},oldDoc={fileDigest:edition,sections:[map.legacy]};
 const seed=async(i,s,t)=>{
  const unit=map.legacy.units[i],before=map.legacy.units[i-1]?.text,after=map.legacy.units[i+1]?.text;
  const e=await createContextualReviewEntry({scope,source:s,translation:t,association:{edition,page:1,rotation:0,pageSha:await contextualPageDigest(map.legacy),boxes:unit.boxes.map(({x,y,w,h})=>[x,y,w,h]),neighbors:[before?sha(before):null,after?sha(after):null]}});
  assert.ok(e);const a=e.association;return Object.freeze({scope,edition,page:1,unitSha:a.unitSha,targetSha:a.targetSha,pageSha:a.pageSha,reviewSha:a.reviewSha,translation:t});
 };
 const good=await seed(1,source,target),changedNeighbor=await seed(2,lines[2][0],'下一段獨立文字。'),changedOwner=await seed(4,'water','水');
 assert.equal((await verifyReviewedContextualSeedPageBindings([good,changedNeighbor,changedOwner],{doc:oldDoc,section:map.legacy})).size,3);
 const got=await verifyReviewedContextualSeedPageBindings([good,changedNeighbor,changedOwner],{doc,section});
 assert.equal(got.get(section.units[1]),good);
 assert.equal(got.size,1);
 assert.equal((await verifyReviewedContextualSeedPageBindings([good,good],{doc,section})).size,0);
 assert.equal((await verifyReviewedContextualSeedPageBindings([{...good,reviewSha:'f'.repeat(64)}],{doc,section})).size,0);
 raw.items[1].width+=1;assert.equal((await verifyReviewedContextualSeedPageBindings([good],{doc,section})).size,0);
 raw.items[1].width-=1;assert.equal((await verifyReviewedContextualSeedPageBindings([good],{doc,section})).size,0);
});

test('exact current contextual source digest preserves dense native page identity beyond retired row count',async()=>{
 const units=Array.from({length:1501},(_,i)=>({text:'Source line '+i,orig:'Source line '+i,boxes:[{x:40,y:i,w:100,h:1}]}));
 const section={view:{rotation:0},units},before=await contextualPageDigest(section);assert.match(before,/^[a-f0-9]{64}$/);
 units.at(-1).text='changed source';assert.notEqual(await contextualPageDigest(section),before);
 units.at(-1).boxes[0].w=0;assert.equal(await contextualPageDigest(section),null);
});
test('approved local source-scoped batch retains all genuine rows beyond old page and item limits',async()=>{
 const f=await fixture();const entries=[];
 for(let page=1;page<=501;page++){
  const e=await createContextualReviewEntry({scope,source,translation:target,association:{edition,page,rotation:0,pageSha:await contextualPageDigest(f.section),boxes:[[40,180,300,12]],neighbors:[sha(f.section.units[0].text),sha(f.section.units[2].text)]}});
  assert.ok(e);entries.push(e);
 }
 const pack=await contextualReviewPack(entries);assert.ok(pack);let count=0;
 const accepted=await admitContextualReviewPack({raw:JSON.stringify(pack),existing:[],confirm:s=>(count=s.count,true)});
 assert.equal(count,501);assert.equal(accepted.length,501);assert.equal((await resolve(accepted,f.doc)).get(f.u),target);
 assert.deepEqual(await admitContextualReviewPack({raw:JSON.stringify(pack),existing:accepted,confirm:()=>true}),[]);
 const bad=structuredClone(pack);bad.entries.at(-1).association.targetSha='f'.repeat(64);assert.equal(await admitContextualReviewPack({raw:JSON.stringify(bad),existing:[],confirm:()=>{assert.fail('invalid source cannot prompt');}}),null);
});

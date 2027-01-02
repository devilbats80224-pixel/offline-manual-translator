import test from 'node:test';import assert from 'node:assert/strict';
import {boundedSourceSHA256 as sha} from '../src/bounded-source-sha.mjs';
import {observeCurrentNativePage,observeCurrentNativePageYielding,noteCurrentPreviewAttempt,claimChangedPreviewRepair} from '../src/current-page-completion.mjs';
const h='a'.repeat(64),b='b'.repeat(64),c='c'.repeat(64);
function fixture(){
 const sources=['LAM 4520 OXIDE ETCHER','Clean the panel','before opening.','https://example.test'],targets=['LAM 4520 氧化物蝕刻機',sources[1],sources[2],sources[3]],wholeSource=sources.slice(1,3).join(' '),wholeTarget='開啟前請清潔面板。';
 const section={p:1,units:sources.map(text=>({text,orig:text}))},doc={fileDigest:h,sections:[section]},entry={lines:sources.slice(),result:targets.slice(),unresolved:[false,true,true,false]},group={members:[{page:1,ordinal:2},{page:1,ordinal:3}],source:wholeSource,target:wholeTarget,status:'whole-reading-screened'};
 const native=sources.map((source,i)=>({page:1,ordinal:i,state:i===0?'reading-screen-clear':i===3?'exact-printed-literal':'untranslated',nativeSourceItems:{role:'native-extraction-source-items-only',sourceSHA:sha(source)}}));
 const assoc={edition:h,page:1,rows:sources.map((s,i)=>({ordinal:i,sourceSHA:sha(s),targetSHA:sha(targets[i]),state:i===0?'verified-current-relation':'untranslated'})),whole:[{state:'approved-current-whole-reading',members:[1,2].map(n=>({ordinal:n,sourceSHA:sha(sources[n])})),sourceSHA:sha(wholeSource),targetSHA:sha(wholeTarget)}]};
 const placement={ordinary:{schema:'adaptive-owner-preview-placement-v1',edition:h,page:1,rows:[{ordinal:0,sourceSha:sha(sources[0]),targetSha:sha(targets[0]),anchorSha:h,geometrySha:h,beforeRegionSha:b,afterRegionSha:c,changedPixels:10,kind:'adaptive-owner-region',previewOnly:true,saveVerified:false}]},group:{schema:'adaptive-reviewed-paragraph-preview-placement-v1',edition:h,page:1,groups:[{members:[1,2],sourceSHA:sha(wholeSource),targetSHA:sha(wholeTarget),geometrySha:h,beforeRegionSha:b,afterRegionSha:c,changedPixels:20,kind:'adaptive-reviewed-paragraph-region',previewOnly:true,saveVerified:false}]}};
 const coverage={rows:native,nativeItemScope:{unboundItemCount:0}};let live=true;
 const args={doc,entry,page:1,current:()=>live,readCoverage:()=>coverage,readAssociation:()=>assoc,readParagraphs:()=>[group],readPlacement:()=>placement};
 return {args,coverage,assoc,group,placement,doc,entry,stop:()=>{live=false;}};
}
test('exact row and whole paragraph current source, association and actual private Preview observations are separate; no Save grant',()=>{
 const f=fixture(),r=observeCurrentNativePage(f.args);assert.equal(r.state,'native-reading-and-preview-proof-observed');assert.deepEqual(r.groups.map(g=>g.state),['verified-preview','verified-preview','protected-literal']);assert.deepEqual(r.groups[1].members,[1,2]);assert.equal(r.graphicAcceptance,'unknown');assert.equal(r.saveVerified,false);assert.equal(r.automaticPromotion,false);assert.ok(!JSON.stringify(r).includes(f.group.target));
});
test('missing/drifted/foreign actual receipts cannot be credited, unchanged raw rows need whole proof',()=>{
 const f=fixture();assert.deepEqual(observeCurrentNativePage({...f.args,readPlacement:()=>null}).groups.map(g=>g.state),['placement-held','placement-held','protected-literal']);
 assert.deepEqual(observeCurrentNativePage({...f.args,readAssociation:()=>null}).groups.map(g=>g.state),['association-held','association-held','protected-literal']);
 assert.equal(observeCurrentNativePage({...f.args,readParagraphs:()=>[]}).groups[1].state,'translation-held');
 f.placement.group.groups[0].targetSHA=h;assert.equal(observeCurrentNativePage(f.args).groups[1].state,'placement-held');
 f.placement.ordinary.page=2;assert.equal(observeCurrentNativePage(f.args).groups[0].state,'placement-held');
 f.coverage.rows[1].nativeSourceItems.sourceSHA=h;assert.equal(observeCurrentNativePage(f.args).groups[1].state,'source-held');
 assert.equal(observeCurrentNativePage({...f.args,readParagraphs:()=>[f.group,{...f.group}]}),null);
 f.stop();assert.equal(observeCurrentNativePage(f.args),null);
 const damaged=fixture();damaged.doc.sections[0].units[1].orig='damaged glyph';const d=observeCurrentNativePage(damaged.args);assert.equal(d.groups[0].state,'verified-preview');assert.equal(d.groups[1].state,'source-held');
});
test('callback source or body drift must remain held',()=>{
 const f=fixture();
 assert.equal(observeCurrentNativePage({...f.args,readPlacement:()=>{f.entry.result[0]='foreign';return f.placement;}}),null);
});
test('a fresh current body, figure or group cover is automatically retried once only; no clone, unchanged failure or stale callback',()=>{
 const {doc,entry}=fixture(),job={doc,sections:[entry],imageSections:[null]},cover={rows:[]};
 assert.equal(claimChangedPreviewRepair(job,1,cover,()=>true),false);
 assert.equal(noteCurrentPreviewAttempt(job,1,cover),true);
 assert.equal(claimChangedPreviewRepair(job,1,{...cover},()=>true),false);
 const reviewed={rows:[{ordinal:1,source:'Clean the panel before opening.',target:'開啟前請清潔面板。',group:{role:'native-reviewed-complete-reading',ordinals:[1,2]}}]};
 assert.equal(claimChangedPreviewRepair(job,1,reviewed,()=>false),false);
 assert.equal(claimChangedPreviewRepair(job,1,reviewed,()=>true),true);
 assert.equal(claimChangedPreviewRepair(job,1,{...reviewed,rows:[...reviewed.rows]},()=>true),false);
 assert.equal(claimChangedPreviewRepair(job,1,null,()=>true),false);
 job.imageSections[0]={lines:['Graphic'],result:['圖示']};assert.equal(claimChangedPreviewRepair(job,1,reviewed,()=>true),true);
 job.imageSections[0]={lines:['Other'],result:['其他']};assert.equal(claimChangedPreviewRepair(job,1,reviewed,()=>true),true,'a third genuinely changed source/figure can be processed');
 assert.equal(claimChangedPreviewRepair(job,1,reviewed,()=>true),false,'same input never repeats');
 job.imageSections[0]={lines:['Graphic'],result:['圖示']};assert.equal(claimChangedPreviewRepair(job,1,reviewed,()=>true),false,'previously tried source cannot return as new');
});
test('physical work may proceed for exact complete approved cover despite held association; no target or matching owner no work',async()=>{
 const {hasCurrentPlacementWork,claimBackgroundPlacementAttempt}=await import('../src/current-page-completion.mjs'),f=fixture();
 const r=observeCurrentNativePage({...f.args,readAssociation:()=>null,readPlacement:()=>null});
 const cover={current:()=>true,rows:[{ordinal:1,group:{ordinals:[1,2]},source:f.group.source,target:f.group.target}]};
 assert.equal(r.groups[1].associationState,'held');assert.equal(r.groups[1].placementState,'held');assert.equal(hasCurrentPlacementWork(r,cover),true);
 assert.equal(hasCurrentPlacementWork(r,{...cover,rows:[{...cover.rows[0],target:'foreign'}]}),false);
 assert.equal(hasCurrentPlacementWork(r,{...cover,current:()=>false}),false);
 const job={doc:f.doc,sections:[f.entry],imageSections:[]};
 assert.equal(claimBackgroundPlacementAttempt(job,1,cover,()=>true),true);
 assert.equal(claimBackgroundPlacementAttempt(job,1,{...cover},()=>true),false);
 const actual=observeCurrentNativePage({...f.args,readAssociation:()=>null});
 assert.equal(actual.groups[1].associationState,'held');assert.equal(actual.groups[1].placementState,'verified-preview');assert.equal(actual.groups[1].state,'association-held');
 assert.equal(hasCurrentPlacementWork(actual,cover),false);
});

test('cooperative selected audit is exact synchronous observation, holds at every stale yielded callback',async()=>{
 const f=fixture(),expected=observeCurrentNativePage(f.args),events=[];
 const args={...f.args,readCoverage:(live)=>{assert.equal(live(),true);events.push('coverage');return f.coverage;},readAssociation:()=>{events.push('association');return f.assoc;},readParagraphs:()=>{events.push('paragraphs');return [f.group];},readPlacement:()=>{events.push('placement');return f.placement;}};
 const actual=await observeCurrentNativePageYielding(args,async()=>{events.push('yield');return true;});
 assert.deepEqual(actual,expected);assert.deepEqual(events,['yield','coverage','yield','association','yield','paragraphs','yield','placement','yield']);
 for(let held=1;held<=5;held++){const f=fixture();let n=0;assert.equal(await observeCurrentNativePageYielding(f.args,async()=>{if(++n===held)f.stop();return true;}),null);}
 const drift=fixture();let n=0;assert.equal(await observeCurrentNativePageYielding(drift.args,async()=>{if(++n===2)drift.entry.result[0]='foreign';return true;}),null);
});

test('strict host-proved atomic mounted carrier skips only duplicate passive adaptive audit, never claims other owners or Save',async()=>{
 const {redundantMountedAtomicAudit}=await import('../src/current-page-completion.mjs');
 const frame={direct:true,nativeRegion:{page:7,placements:[{rowId:16,source:'source A',translation:'甲',boxes:[[1,2,3,4]]},{rowId:17,source:'source B',translation:'乙',boxes:[[5,6,7,8],[9,10,11,12]]}]},layout:[{page:7,kind:'native-searchable-atomic-primary',state:'adjusted',source:'source A',translation:'甲',physicalMasks:1},{page:7,kind:'native-searchable-atomic-primary',state:'adjusted',source:'source B',translation:'乙',physicalMasks:2},{page:7,kind:'native-atomic-primary-boundary',stage:'atomic-primary-host-proved',workerStage:'worker-receipt-verified',hostStage:'host-proved',members:2,scopes:3,fallback:false,rasterEvidence:[1,1.5].map(scale=>({scale,defaultOmission:{state:'pass',outside:0,shared:0,owned:[50,51]},defaultCandidate:{state:'pass',outside:0,shared:0,owned:[80,81]}}))}],overflow:[{page:7,state:'unsupported-layout',source:'other owner'}]};
 const check=(pdf=frame,current=()=>true)=>redundantMountedAtomicAudit({pdf,page:7,current});
 assert.equal(check(),true);assert.equal(frame.overflow.length,1);assert.equal(frame.saveVerified,undefined);
 for(const change of [p=>p.layout[2].workerStage='mixed-pixel-proof',p=>p.layout[2].workerStage='not-dispatched',p=>p.layout[2].hostStage='host-source-held',p=>p.layout[2].scopes=2,p=>p.layout[2].fallback=true,p=>p.layout[2].rasterEvidence[0].defaultCandidate.outside=1,p=>p.nativeRegion.placements[1].boxes.pop(),p=>p.nativeRegion.placements[1].previewOnly=true,p=>p.nativeRegion.placements[1].translation='其他']){const bad=structuredClone(frame);change(bad);assert.equal(check(bad),false);}
 let calls=0;assert.equal(check(frame,()=>++calls===1),false);
});

test('mounted read-only audit yields to actual Save waiting, handoff and reservation state',async()=>{
 const {readFile}=await import('node:fs/promises'),s=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),start=s.indexOf('const mountedCompletionAuditIdle='),end=s.indexOf(';',start);
 const states={loading:false,running:false,activeBatch:false,ordinarySaveWaitingJob:null,ordinarySaveHandoffPending:false,pdfPreviewSaveReserved:()=>false};
 const evaluate=state=>new Function(...Object.keys(state),s.slice(start,end+1)+'return mountedCompletionAuditIdle();')(...Object.values(state));
 assert.equal(evaluate(states),true);for(const key of ['loading','running','activeBatch','ordinarySaveWaitingJob','ordinarySaveHandoffPending'])assert.equal(evaluate({...states,[key]:true}),false,key);
 assert.equal(evaluate({...states,pdfPreviewSaveReserved:()=>true}),false);
 assert.ok(s.includes('ordinarySaveHandoffPending=false;drainMountedCompletionAudit();'));
});

test('current scope identity accepts all genuinely changed dense source and cover rows, without repeated retries',()=>{
 const {doc,entry}=fixture(),job={doc,sections:[entry],imageSections:[null]},cover={rows:Array.from({length:40},(_,i)=>({ordinal:i,source:'source '+i,target:'譯文 '+i}))};
 entry.lines[0]='A'.repeat(1_050_000);entry.result[0]='B'.repeat(1_050_000);
 assert.equal(noteCurrentPreviewAttempt(job,1,cover),true);
 entry.lines[0]='now compact';entry.result[0]='目前文字';
 for(let i=0;i<27;i++){cover.rows[39].target='已確認新譯文 '+i;assert.equal(claimChangedPreviewRepair(job,1,cover,()=>true),true);assert.equal(claimChangedPreviewRepair(job,1,cover,()=>true),false);}
 cover.rows[39].target='已確認新譯文 1';assert.equal(claimChangedPreviewRepair(job,1,cover,()=>true),false,'historical input never retried');
 cover.rows[39].target='新來源';assert.equal(claimChangedPreviewRepair(job,1,cover,()=>false),false);
});

test('passive current-page audit exposes the exact entered/returned phase on refusal without accepting any result',async()=>{
 const f=fixture(),phases=[];const args={...f.args,readAssociation:()=>{throw Error('private diagnostic payload');},onPhase:code=>phases.push(code)};
 assert.equal(await observeCurrentNativePageYielding(args,async()=>true),null);
 assert.deepEqual(phases,['coverage-entered','coverage-returned','association-entered']);
});

test('Fo13 actual current native-owned accepted page rows retain exact source association when restored archive has no live translation-time receipt; no placement or foreign grant',async()=>{
 const {default:packs}=await import('../src/public-draft-result-pack.json',{with:{type:'json'}}),{readAcceptedPageAssociation}=await import('../src/reviewed-accepted-page-associations.mjs');
 const pack=packs.find(p=>p.rawSHA==='fb13fa4bc3db01823fa9c11b8425efb7b217bf77f2fb5c4f4c368acbede93899');
 // Actual closed 16492f79 selected native coverage lists these exact source
 // hashes with association-held despite same-page independently accepted
 // body pairs. The controlled diagnostic test never credits placement.
 for(const page of [4,5]){
  const raw=pack.body[page-1],entry={...raw,lines:raw.lines.slice(),result:raw.result.slice(),unresolved:raw.unresolved.slice()},section={p:page,units:entry.lines.map(text=>({orig:text,text}))},doc={fileDigest:pack.rawSHA,sections:Array.from({length:pack.pages},(_,i)=>i+1===page?section:{p:i+1})};
  const eligible=entry.lines.map((source,i)=>{const a=readAcceptedPageAssociation({edition:doc.fileDigest,page,kind:'body',source});return a?.translation===entry.result[i]&&source!==entry.result[i]&&/\p{Script=Han}/u.test(entry.result[i]);});
  assert.ok(eligible.filter(Boolean).length>=10);
  const coverage={nativeItemScope:{unboundItemCount:1},rows:entry.lines.map((source,ordinal)=>({page,ordinal,state:source===entry.result[ordinal]?'exact-printed-literal':'reading-screen-clear',nativeSourceItems:{role:'native-extraction-source-items-only',sourceSHA:sha(source)}}))};
  const args={doc,entry,page,current:()=>true,readCoverage:()=>coverage,readAssociation:()=>null,readParagraphs:()=>[],readPlacement:()=>null};
  const view=()=>observeCurrentNativePage(args),r=view();
  assert.equal(r.state,'source-held','unbound native owners remain held');
  assert.equal(r.saveVerified,false);assert.equal(r.graphicAcceptance,'unknown');assert.equal(r.automaticPromotion,false);
  for(const [i,e] of eligible.entries())if(e){const row=r.groups.find(g=>g.members[0]===i);assert.equal(row.associationState,'verified-current','exact accepted restored current row '+page+':'+i);assert.equal(row.placementState,'held');}
  const i=eligible.indexOf(true),row=coverage.rows[i],source=entry.lines[i],target=entry.result[i];
  entry.result[i]='其他不相關中文';assert.equal(view().groups[i].associationState,'held');entry.result[i]=target;
  row.nativeSourceItems.sourceSHA=h;assert.equal(view().groups[i].state,'source-held');row.nativeSourceItems.sourceSHA=sha(source);
  doc.fileDigest=h;assert.equal(view().groups[i].associationState,'held');doc.fileDigest=pack.rawSHA;
  const explicit={edition:doc.fileDigest,page,rows:entry.lines.map((s,n)=>({ordinal:n,sourceSHA:sha(s),targetSHA:sha(entry.result[n]),state:'target-reproof-held'}))};
  assert.equal(observeCurrentNativePage({...args,readAssociation:()=>explicit}).groups[i].associationState,'held','explicit live hold never overridden');
 }
});

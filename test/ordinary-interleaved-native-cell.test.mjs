import test from 'node:test';import assert from 'node:assert/strict';import{boundedSourceSHA256 as sha}from'../src/bounded-source-sha.mjs';
test('Fo12 cover exact source fragment physical cell merges Heater Assembly without shrinking other two table fields',async()=>{
 const {composeInterleavedOwnedCellRows}=await import('../src/ordinary-complete-supplement-source.mjs');
 const y=394.96,h=12,raw=[{str:'Aluminum Fluoride',transform:[12,0,0,12,234,424.14],width:113.222,height:12},{str:'Applied Materials® Producer® HARP™',transform:[12,0,0,12,234,409.258],width:228.819,height:12},{str:'Heat',transform:[12,0,0,12,234.03599999999997,y],width:28.05300000000001,height:h},{str:'Assem',transform:[12,0,0,12,278.528,y],width:39.627999999999965,height:h},{str:'er',transform:[12,0,0,12,262.146,y],width:12.259000000000004,height:h},{str:'bly',transform:[12,0,0,12,318.19100000000003,y],width:17.87599999999998,height:h}];
 const box=(text,x,y,w,h)=>({text,orig:text,x,y,w,h}),physical=[{ordinal:16,b:box('Aluminum Fluoride',234,424.14,113.222,12),indices:[0]},{ordinal:16,b:box('Applied Materials® Producer® HARP™',234,409.258,228.819,13.5),indices:[1]},{ordinal:16,b:box('Heat Assem',234.03599999999997,y,84.12000000000003,h),indices:[2,3]},{ordinal:17,b:box('er',262.146,y,12.259000000000004,h),indices:[4]},{ordinal:18,b:box('bly',318.19100000000003,y,17.87599999999998,h),indices:[5]}];
 const spec={members:[16,17,18],fragmentSHA:['Heat Assem','er','bly'].map(sha),operatorRawSHA:sha('HeatAssemerbly'),visibleRawSHA:sha('HeaterAssembly')};
 const r=composeInterleavedOwnedCellRows(physical,raw,spec);assert.equal(r?.length,3);assert.deepEqual(r.slice(0,2),physical.slice(0,2));assert.equal(r[2].b.text,'Heat Assem er bly');assert.deepEqual(r[2].indices,[2,3,4,5]);assert.equal(r[2].b.x,raw[2].transform[4]);assert.equal(r[2].b.x+r[2].b.w,raw[5].transform[4]+raw[5].width);
 assert.equal(composeInterleavedOwnedCellRows(physical,raw,{...spec,visibleRawSHA:sha('Heat Assembly')}),null);
 assert.equal(composeInterleavedOwnedCellRows(physical,raw.map((q,i)=>i===4?{...q,transform:[12,0,0,12,250,y]}:q),spec),null);
 assert.equal(composeInterleavedOwnedCellRows(physical,[...raw,{str:'foreign',transform:[12,0,0,12,275,y],width:3,height:h}],spec),null);
 assert.equal(composeInterleavedOwnedCellRows(physical,raw.map((q,i)=>i===4?{...q,str:'xx'}:q),spec),null);
});

test('exact current Fo12 approved source fragments supply separate unchanged native table values, not one condensed paragraph',async()=>{
 const {default:packs}=await import('../src/public-draft-result-pack.json',{with:{type:'json'}}),{default:catalogue}=await import('../src/public-local-native-group-reading.json',{with:{type:'json'}}),{readRetainedSearchablePage}=await import('../src/retained-searchable-archive.mjs'),{readExactLocalNativeGroup}=await import('../src/local-native-group-reading.mjs');
 const p=packs.find(x=>x.id==='foamtec-12'),q=readRetainedSearchablePage(p,1),g=catalogue.groups.find(x=>x.id==='cover-interleaved-native-three-cell-values');
 assert.deepEqual(g.source,g.ordinals.map(i=>q.body.lines[i]));assert.deepEqual(g.priorTargets,g.ordinals.map(i=>q.body.result[i]));assert.deepEqual(g.priorTargetSHA,g.priorTargets.map(sha));assert.equal(g.targetLines.join(''),g.priorTargets.join('').replace(/\n/gu,''));assert.deepEqual(g.targetLines,['氟化鋁','Applied Materials® Producer® HARP™','加熱器組件']);
 const args={edition:p.rawSHA,page:1,lines:q.body.lines,current:()=>true},reading=readExactLocalNativeGroup(g,args);assert.ok(reading?.current());assert.equal(reading.layout,'separate-physical-rows');assert.equal(reading.paintAuthority,false);
 assert.equal(readExactLocalNativeGroup(g,{...args,edition:'a'.repeat(64)}),null);const changed=q.body.lines.slice();changed[17]='wrong';assert.equal(readExactLocalNativeGroup(g,{...args,lines:changed}),null);
});

test('whole source guard exposes only closed first refusal, without falsely admitting any page',async()=>{
 const {prepareOrdinaryCompleteSupplementSource}=await import('../src/ordinary-complete-supplement-source.mjs'),{ordinaryVisualStageEvidence,appendOrdinaryVisualStageEvidence}=await import('../src/ordinary-visual-completion.mjs');const a=[];
 assert.equal(await prepareOrdinaryCompleteSupplementSource({onRefusal:r=>a.push(r)}),null);assert.deepEqual(a,['input']);
 const stages=[];for(const r of ['native-owner','physical-rows','show-ineligible','show-geometry','show-role','style']){const stage='complete-supplement-source-proof-'+r+'-held';const e=ordinaryVisualStageEvidence({stage,source:'private'},5);assert.deepEqual(e,{stage,elapsedMs:5});appendOrdinaryVisualStageEvidence(stages,e);}
 for(let i=0;i<80;i++)appendOrdinaryVisualStageEvidence(stages,ordinaryVisualStageEvidence({stage:'ordinary-owner-2-attempted'},10+i));assert.equal(stages.filter(e=>e.stage.includes('source-proof')).length,6);
 assert.equal(ordinaryVisualStageEvidence({stage:'complete-supplement-source-proof-secret-held'},0),null);
});

test('whole group actual closed refusals survive sanitized evidence, including previously silent crop or reading failures',async()=>{
 const {ordinaryVisualStageEvidence,appendOrdinaryVisualStageEvidence}=await import('../src/ordinary-visual-completion.mjs');
 const stages=[],causes=['source','reading','crop','shared-native-source','shared-native-renderer','shared-native-crop','empty','natural-fit','target-geometry','target-member','foreign-target-pixel','current','exception'];
 for(const reason of causes){
  const s='complete-supplement-'+reason+'-held',e=ordinaryVisualStageEvidence({stage:s,source:'must not leak',detail:'must not leak'},7);
  assert.deepEqual(e,{stage:s,elapsedMs:7});appendOrdinaryVisualStageEvidence(stages,e);
 }
 assert.equal(stages.length,causes.length);
 assert.equal(ordinaryVisualStageEvidence({stage:'complete-supplement-secret-held'},7),null);
});

test('actual whole source native line refusal reports exact source owner and physical line ordinal without source text',async()=>{
 const {ordinaryVisualStageEvidence}=await import('../src/ordinary-visual-completion.mjs');
 const stage='complete-supplement-source-proof-show-identity-owner-17-line-0-held';
 assert.deepEqual(ordinaryVisualStageEvidence({stage,source:'private',target:'private'},9),{stage,elapsedMs:9});
 assert.equal(ordinaryVisualStageEvidence({stage:stage.replace('17','private')},9),null);
});

test('ordinary local physical composition preserves exact native owner ordinals including a merged same-baseline source pair',async()=>{
 const {localPhysicalRows}=await import('../src/ordinary-complete-supplement-source.mjs'),{default:packs}=await import('../src/public-draft-result-pack.json',{with:{type:'json'}});
 const page=packs.find(x=>x.id==='foamtec-03').nativeSkeleton[0],box=page.units[17].boxes[0];
 const b={...box,x:10,y:100,w:50,h:12},c={...b,text:'High',orig:'High',x:65,w:20},d={...b,text:'Precision PM Technique',orig:'Precision PM Technique',x:10,y:80,w:100};
 const raw=[{str:b.text},{str:c.text},{str:d.text}],rows=[{ordinal:17,b,indices:[0]},{ordinal:18,b:c,indices:[1]},{ordinal:19,b:d,indices:[2]}];
 const result=localPhysicalRows(rows,raw);
 assert.deepEqual(result.map(r=>r.ordinal),[17,19]);
 assert.deepEqual(result[0].memberOrdinals,[17,18]);assert.deepEqual(result[1].memberOrdinals,[19]);assert.deepEqual(result[0].indices,[0,1]);
});

test('authored native source-clean refusal carries exact selected omission reason and owner before target layout',async()=>{
 const {ordinaryAuthoredOwnerRefusalStage}=await import('../src/ordinary-source-stage-diagnostic.mjs'),{ordinaryVisualStageEvidence}=await import('../src/ordinary-visual-completion.mjs');
 for(const reason of ['local-outside','opacity','protected-backing','host-selected-current','source-coverage']){
  const stage=ordinaryAuthoredOwnerRefusalStage(10,'selected-omission-'+reason);assert.equal(stage,'local-authored-owner-10-selected-omission-'+reason+'-held');assert.deepEqual(ordinaryVisualStageEvidence({stage,source:'private'},11),{stage,elapsedMs:11});
 }
 assert.equal(ordinaryAuthoredOwnerRefusalStage(10,'selected-omission-private'),null);
});

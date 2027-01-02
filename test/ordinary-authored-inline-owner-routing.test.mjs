import test from 'node:test';import assert from 'node:assert/strict';import{readFile}from'node:fs/promises';
import{ordinaryAuthoredUnderlineCandidate,ordinaryAuthoredInlineRouteOwners}from'../src/ordinary-authored-inline-underline.mjs';
// Actual Fo17p1 current source mark geometry and ordinary exact BOM role.
// One source-owner routing decision must precede all competing ordinary
// paint carriers, including adjacent selected labels and legacy stamps.
test('current authored owner has one route reservation before adjacent groups, legacy stamp and generic fast rows',async()=>{
 const src=await readFile(new URL('../src/layout.mjs',import.meta.url),'utf8');
 const group=src.slice(src.indexOf('const currentRows=(oldEarlyRoute'),src.indexOf('const recoveredGroups=atomicSupplement'));
 assert.ok(group.includes('!authoredInlineRouteOwns(r.ordinal)'),'early adjacent label cohort already consumes the source mark owner');
 const legacy=src.slice(src.indexOf('const ordinaryPendingReading='),src.indexOf('const ownerTarget=target,ownerArrays='));
 assert.ok(legacy.includes('authoredInlineRouteOwns(rowId)')&&legacy.includes('ordinary-inline-owner-source-held'),'legacy fallback must not claim an unresolved actual mark');
 const fast=src.slice(src.indexOf('const fastRows=adaptiveCover.rows.filter'),src.indexOf('const ordinaryArgs=rows=>'));
 assert.ok(fast.includes('!authoredInlineRouteOwns(r.ordinal)'));
 const local=src.slice(src.indexOf('const inline=ordinaryLocalVisual&&ordinaryAuthoredUnderlineCandidate'),src.indexOf('await releaseOrdinaryAdaptiveSession(localSourceSession)'));
 assert.ok(local.includes('authoredInlineRouteOwns(reading.ordinal)')&&local.includes('await paintLocalReading'));
});

test('actual source candidate reserves only current exact original owner and unchanged target, not a generic paint grant',()=>{
 const source='• (1) HT4536DS-10 OR HT4536D-10 360 Grit Diamond ScrubPAD',target='• (1) HT4536DS-10 或 HT4536D-10 360 Grit 鑽石研磨墊',box={x:108,y:291,w:420,h:12};
 const unit={orig:source,tr:target,boxes:[box]},other={orig:'Other label',tr:'其他標籤',boxes:[box]},section={p:1,units:[unit,other]};
 const marks=[{box:[127.5,289.20001220703125,183.60000610351562,289.9800109863281],ink:'#0070c0',ordinarySkuShow:{code:'HT4536DS',show:464}}];let live=true;
 const reading={ordinal:0,unit,source,target,current:()=>live},opts={ordinary:true,edition:'da6e0490784f56777ec6ae6275dee72acaa074d0554eeaffaf82fa67a25bb680',section,readings:[reading,{ordinal:1,unit:other,source:other.orig,target:other.tr,current:()=>true}],marks,current:()=>live};
 const route=ordinaryAuthoredInlineRouteOwners(opts);assert.equal(route.owns(0),true);assert.equal(route.owns(1),false);assert.equal(route.paintAuthority,false);
 assert.equal(ordinaryAuthoredInlineRouteOwners({...opts,ordinary:false}).owns(0),false);
 assert.equal(ordinaryAuthoredInlineRouteOwners({...opts,marks:[{...marks[0],box:[700,10,760,11]}]}).owns(0),false);
 assert.equal(ordinaryAuthoredInlineRouteOwners({...opts,readings:[{...reading,unit:other}]}).owns(0),false);
 unit.tr='使用其他料號';assert.equal(route.owns(0),false);unit.tr=target;live=false;assert.equal(route.owns(0),false);
});
test('exact closed mark routing and source refusal survive passive stage projection without raw details',async()=>{
 const {ordinaryVisualStageEvidence}=await import('../src/ordinary-visual-completion.mjs');
 for(const stage of ['ordinary-inline-owner-source-held','ordinary-inline-authored-owner-attempted','local-multiline-inline-authored-source-held'])assert.deepEqual(ordinaryVisualStageEvidence({stage,source:'raw private excluded'},3),{stage,elapsedMs:3});
 const src=await readFile(new URL('../src/pdf-local-multiline-preview.mjs',import.meta.url),'utf8');assert.ok(src.includes('(inlineHint||requireOrdinaryAuthoredInline)&&(!inline?.length'));
});

test('source unit uses every marked repeated literal occurrence and exact Fig SKU rather than category or uniqueness rejection',()=>{
 const source='Next use IPA dampened HT1714 swabs to clean bottom curved corner surfaces along the entire length of the o-ring groove. Continue use of HT1714 swabs until contamination is no longer visible. Once the o-ring has been inserted, be sure to use an HT4790 or HT4794 wiper with a small amount of IPA to clean the scaling surface',target='接著以 異丙醇（IPA） 沾濕 HT1714 無塵棉棒，沿 O-ring 溝槽的全長清潔底部弧形角落表面。持續使用 HT1714 棉棒，直到看不見污染物。裝入 O-ring 後，請務必使用沾少量 IPA 的 HT4790 或 HT4794 擦拭片清潔密封面。';
 const marks=[{box:[239.52000427246094,427.9800109863281,280.79998779296875,428.760009765625],ink:'#0070c0',pathIndex:449,ordinarySkuShow:{code:'HT1714',show:446}},{box:[432.6600036621094,413.5199890136719,473.94000244140625,414.29998779296875],ink:'#0070c0',pathIndex:478,ordinarySkuShow:{code:'HT1714',show:475}}];
 const b={edition:'da6e0490784f56777ec6ae6275dee72acaa074d0554eeaffaf82fa67a25bb680',page:4,source,target,boxes:[{x:100,y:430,w:450,h:12},{x:100,y:415,w:450,h:12}],marks};
 assert.ok(ordinaryAuthoredUnderlineCandidate(b));assert.equal(ordinaryAuthoredUnderlineCandidate({...b,marks:marks.slice(0,1)}),false);assert.equal(ordinaryAuthoredUnderlineCandidate({...b,target:target.replace('持續使用 HT1714','持續使用 HT1700')}),false);
 const f={edition:'288d7fb5a12303647d36b8100f719010ce415eb258279bc975275d7723ef76b3',page:7,source:'Fig 28b: Particles picked up using HT5790S MiraWIPES® after completely wiping with current fab wiper',target:'圖 28b：廠內原有的擦拭布擦完後，再用 HT5790S MiraWIPES® 高纖無塵布擦下的微粒。',boxes:[{x:434,y:510.78,w:130,h:10.02}],marks:[{box:[481.260009765625,509.2799987792969,527.1599731445312,509.8800048828125],pathIndex:473,ink:'#0070c0',ordinarySkuShow:{code:'HT5790S',show:471}}]};
 assert.ok(ordinaryAuthoredUnderlineCandidate(f));assert.equal(ordinaryAuthoredUnderlineCandidate({...f,marks:[{...f.marks[0],ordinarySkuShow:undefined}]}),false);
});

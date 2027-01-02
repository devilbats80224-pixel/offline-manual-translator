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

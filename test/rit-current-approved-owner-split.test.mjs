import test from 'node:test';
import assert from 'node:assert/strict';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import {ordinaryRequiredBodyRepairPlan} from '../src/ordinary-visual-completion.mjs';
import {parseGlossary} from '../src/core.mjs';
import {defaultTerms} from '../src/glossary.mjs';
import {readAcceptedPageAssociation} from '../src/reviewed-accepted-page-associations.mjs';
const pack=packs.find(p=>p.id==='rit-asml'),b=pack.body[4],terms=parseGlossary(defaultTerms('fab')),source=b.lines.slice(9,11).join(' ');
const options={edition:pack.rawSHA,page:5,terms},get=(body,extra={})=>ordinaryRequiredBodyRepairPlan({...options,body,...extra}).filter(r=>[9,10].includes(r.ordinal));
test('Actual RIT p5 current fragmented motion target must use existing approved whole reading in distinct native members',()=>{
 const plan=get(b);assert.deepEqual(plan.map(r=>r.ordinal),[9,10]);assert.deepEqual(plan[0].atomicGroup,[9,10]);assert.equal(plan[0].atomicGroup,plan[1].atomicGroup);
 assert.equal(plan.map(r=>r.target).join(''),readAcceptedPageAssociation({edition:pack.rawSHA,page:5,kind:'body-group',source}).translation);
 const next={...b,result:b.result.slice()};for(const r of plan)next.result[r.ordinal]=r.target;
 assert.deepEqual(get(next),[]);
 for(const extra of [{edition:'f'.repeat(64)},{page:6},{blocked:(s,i)=>i===10}])assert.ok(get(b,extra).every(r=>!r.atomicGroup&&r.ordinal!==9));
 const changed={...b,lines:b.lines.slice()};changed.lines[8]+=' elsewhere';assert.ok(get(changed).every(r=>!r.atomicGroup&&r.ordinal!==9));
 const wrong={...b,result:b.result.slice()};wrong.result[9]+='錯';assert.ok(get(wrong).every(r=>!r.atomicGroup&&r.ordinal!==9));
 const unresolved={...b,unresolved:b.lines.map((_,i)=>i===10)};assert.deepEqual(get(unresolved),[]);
 const override=new Map(terms);override.userKeys=new Set(['reticle']);assert.ok(get(b,{terms:override}).every(r=>!r.atomicGroup&&r.ordinal!==9));
});
test('Prior exact observed draft and projected degree wording converge, not independently approved fragments',()=>{
 const old={...b,result:b.result.slice()};
 old.result[9]='6.2.2 將光罩盒垂直提高 2 cm，讓前端向上傾斜，再';
 old.result[10]='以 45 度角移離步進式曝光機。務必托住光罩盒底部，避免光罩掉出。';
 const v=get(old);assert.deepEqual(v.map(r=>r.ordinal),[9,10]);
 assert.equal(v.map(r=>r.target).join(''),readAcceptedPageAssociation({edition:pack.rawSHA,page:5,kind:'body-group',source}).translation);
});

import {readEarlyBundledDraft} from '../src/reviewed-results-pack.mjs';
import {readOrdinaryArchiveProjectedGroups} from '../src/ordinary-archive-body.mjs';
import {readRetainedSearchablePage} from '../src/retained-searchable-archive.mjs';
test('actual retired RIT p5 installed source keeps other private groups but splits only exact current approved whole owner',()=>{
 const prior=readEarlyBundledDraft({sha:pack.rawSHA,bytes:pack.rawBytes,recipe:pack.recipe}),row=prior.body[4],old=readRetainedSearchablePage(pack,5).body,oldGroups=readOrdinaryArchiveProjectedGroups(old),target=readAcceptedPageAssociation({edition:pack.rawSHA,page:5,kind:'body-group',source}).translation;
 assert.equal(old.result[9],target);assert.equal(old.result[10],'');assert.ok(oldGroups.some(g=>JSON.stringify(g.ordinals)==='[9,10]'));
 assert.equal(row.result[9]+row.result[10],target);assert.ok(row.result[9].endsWith('，'));assert.ok(row.result[10].startsWith('以 45 度角'));assert.deepEqual(row.unresolved.slice(9,11),[false,false]);
 assert.deepEqual(readOrdinaryArchiveProjectedGroups(row),oldGroups.filter(g=>JSON.stringify(g.ordinals)!=='[9,10]'));assert.ok(!prior.completedFramePages.includes(5));
 assert.ok(row.result[18].includes('Exit'),'prior exact required Exit singleton remains current');assert.equal(old.result[10],'','historic custody unchanged');
});

test('projected group split cannot be minted by cloned, stale, changed-source or changed-target data',async()=>{
 const {splitCurrentRitInstalledWholeOwner}=await import('../src/current-rit-approved-owner-split.mjs'),{cloneCurrentOrdinaryArchiveProjectionWithApprovedGroupSplit,cloneCurrentOrdinaryArchiveProjection}=await import('../src/ordinary-archive-body.mjs');
 const old=readRetainedSearchablePage(pack,5).body,options={edition:pack.rawSHA,page:5},g=readOrdinaryArchiveProjectedGroups(old).find(g=>g.ordinals[0]===9),at=g.target.indexOf('以 45 度角'),targets=[g.target.slice(0,at),g.target.slice(at)];
 assert.equal(splitCurrentRitInstalledWholeOwner(structuredClone(old),options),null);assert.equal(splitCurrentRitInstalledWholeOwner(old,{...options,page:6}),null);
 assert.equal(cloneCurrentOrdinaryArchiveProjectionWithApprovedGroupSplit(old,{...options,ordinals:[9,10],targets:[targets[0],targets[1]+'錯']}),null);
 const stale=cloneCurrentOrdinaryArchiveProjection(old);stale.lines[7]+=' foreign';assert.equal(splitCurrentRitInstalledWholeOwner(stale,options),null);
 assert.ok(splitCurrentRitInstalledWholeOwner(old,options));
});

test('actual restore direct caption reader cannot overwrite the already approved two-owner reading with historical fragmented wording',async()=>{
 const {readApprovedDomainRelation,readApprovedPublisherRelationIR}=await import('../src/approved-domain-relations.mjs');
 const {readCurrentRitApprovedContextualMember}=await import('../src/current-rit-approved-owner-split.mjs');
 const {readFileSync}=await import('node:fs');
 const {ordinaryVisualPageEvidence}=await import('../src/ordinary-visual-completion.mjs');
 const body=readEarlyBundledDraft({sha:pack.rawSHA,bytes:pack.rawBytes,recipe:pack.recipe}).body[4];
 const section={p:5,units:body.lines.map(t=>({orig:t,text:t}))},document={fileDigest:pack.rawSHA,sections:[{},{},{},{},section]},ctx={documentDigest:pack.rawSHA,sourcePage:5,nativePageLines:body.lines,nativePageUnits:section.units,nativeDocumentRef:document,nativeSectionRef:section};
 // Mirrors the actual directReviewed precedence in restoreBundledDraftReading.
 const app=readFileSync(new URL('../src/app.mjs',import.meta.url),'utf8'),from=app.indexOf('const feed=readCassetteFeedLimit(u.text,j.cassetteFeedContext),relation=',app.indexOf('async function restoreBundledDraftReading(')),end=app.indexOf(';',from);
 assert.ok(from>=0&&end>from);
 const direct=new Function('u','j','k','context','readCassetteFeedLimit','readApprovedDomainRelation','readCurrentRitApprovedContextualMember',app.slice(from,end)+';return relation;');
 const restore=(c,lines=body.lines)=>[9,10].map(i=>direct({text:lines[i]},{},i,{...c,nativePageLines:lines},()=>null,readApprovedDomainRelation,readCurrentRitApprovedContextualMember));
 const current=restore(ctx);
 assert.deepEqual(current,body.result.slice(9,11));
 assert.equal(current.join(''),readAcceptedPageAssociation({edition:pack.rawSHA,page:5,kind:'body-group',source}).translation);
 // The row-level historical reconstruction really fails current reading QA.
 const historical=restore({}),status=targets=>{const b={...body,result:[...body.result]};[9,10].forEach((n,i)=>b.result[n]=targets[i]);const rows=[9,10].map(i=>({rowId:i,source:b.lines[i],translation:b.result[i],boxes:[[0,0,10,10]]}));return ordinaryVisualPageEvidence(5,{sourceSHA:pack.rawSHA,page:5,rows},b,{lines:[],result:[]},0).bodyReadingHeld.includes(9);};
 assert.equal(status(historical.map((v,i)=>i?v.replace('45 degree 的角度','45 度角'):v)),true);
 assert.equal(status(current),false);
 assert.deepEqual(restore({...ctx,documentDigest:'f'.repeat(64)}),historical);
 assert.deepEqual(restore({...ctx,sourcePage:6}),historical);
 const foreign=body.lines.slice();foreign[8]+=' changed';assert.deepEqual(restore({...ctx,nativePageLines:foreign},foreign),historical);
 assert.deepEqual(restore({...ctx,nativeDocumentRef:{...document,sections:[{},{},{},{},{...section}]}}),historical);
 // No independent fragment is promoted to a generic positive publisher IR.
 assert.equal(readApprovedPublisherRelationIR(body.lines[9],body.lines,ctx).target,historical[0]);
});

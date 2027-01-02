import {exactRetiredAuthoredReading} from './retired-authored-frame-fixture.mjs';
import {readApprovedDomainRelation} from '../src/approved-domain-relations.mjs';
import {readExactAuthoredTailVariant} from '../src/exact-authored-tail-variant.mjs';
import {projectCurrentExactRetainedOperationalCorrection} from '../src/current-exact-retained-operational-correction.mjs';
import {printedNumericInvariant} from '../src/printed-literal-policy.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import frames from '../src/public-draft-first-preview.mjs';
import {validateCompletedVisualFrameRecord} from '../src/reviewed-results-pack.mjs';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import data from '../src/public-retained-reading-alignment.json' with {type:'json'};
import scopedSource from './fixtures/scoped-publisher-source-owner.json' with {type:'json'};
import {recordNativeItemOwnership,bindNativeItemOwnershipDocument} from '../src/native-item-ownership.mjs';
import {captureScopedSaveSourceIntent} from '../src/pdf-native-scoped-layout.mjs';
import {scopedNativeApprovedReading} from '../src/pdf-native-scoped-literals.mjs';
// Two previously unresolved singleton reading groups are now exact complete
// ordinary visual draft captures. They must not be reintroduced as unresolved
// or reprojected, and the historical target must not be allowed to drift.
const historicalResolved=Object.freeze([
 {edition:'fb13fa4bc3db01823fa9c11b8425efb7b217bf77f2fb5c4f4c368acbede93899',page:1,ordinal:17,targetSHA:'584694d8ce62b121376c61a38b560974de668aa642806eb0ab9c08f85b749540',completedTargetSHA:'584694d8ce62b121376c61a38b560974de668aa642806eb0ab9c08f85b749540'},
 {edition:'fb13fa4bc3db01823fa9c11b8425efb7b217bf77f2fb5c4f4c368acbede93899',page:1,ordinal:22,targetSHA:'be82c89fdb9eb5f9c3230a1c856b76e748566f36d322c829a4c9cf10802eaa84',completedTargetSHA:'e2080fcb7f8e89f7c542e168925e879e46fac754a65f27035f08d6c83460aecf'}
]);
const H=x=>createHash('sha256').update(x).digest('hex');
// Exact 62e4642 source comparison: WXP caption was already resolved; the
// Foamtec caption was the ONE previously unresolved source member closed.
// The original count must only change for this independently proved owner.
const restoredCaptions=Object.freeze([
 {id:'amat-wxp-wxz-correct',edition:'c3282c495a90aff9f9ef0e6d472a6d5ef61a4e5c272e3e3e30b8fd5284609fb3',page:2,ordinal:11,priorUnresolved:false,sourceSHA:'56e0e5a932d32041415a2b9bfef128d3a24e082338a426b984443099588ebeb0',targetSHA:'c7b042f1a287840fed4d1792a0890fe404276b84231116d52e6a22acf3869bf8'},
 {id:'foamtec-19',edition:'8fa2fec27191a146a9feb853a75358577f2d98c53d8b8761e81326b3e7785869',page:2,ordinal:17,priorUnresolved:true,sourceSHA:'b4e4c87cbd870d918ed33eb183dfd57cdcf6ef6115f8b1d6b4d30e87a7de420b',targetSHA:'ff6b0c9e617727dcf1200493198925e274d1b021757bf7504b7f242388d3d4a7'}
]);
function exactRestoredCaption(pack,out,coverage,stamp){
 const f=scopedSource.rows.find(x=>x.id===stamp.id&&x.edition===stamp.edition&&x.page===stamp.page);assert.ok(f);
 const body=pack.body[stamp.page-1],i=stamp.ordinal,source=body.lines[i],prior=body.result[i],target=out[stamp.page-1].result[i],approved=scopedNativeApprovedReading(source);
 assert.equal(H(source),stamp.sourceSHA);assert.equal(H(prior),stamp.targetSHA);assert.ok(printedNumericInvariant(source,target).exact);assert.equal(approved?.kind,'caption');assert.equal(approved.original,source);assert.equal(approved.target,target);assert.equal(approved.literals.volume,'1');assert.equal(approved.literals.liquid,'DI water');
 assert.equal(body.unresolved[i],false);assert.equal(out[stamp.page-1].result[i],target);assert.equal(out[stamp.page-1].unresolved[i],false);
 assert.ok(!coverage.exclusions.some(x=>x.section===stamp.page&&x.unit===i+1));
 // Independently bind exact retained raw native items and original owner
 // sequence to the current closed publisher plan; not a paint receipt.
 const sections=structuredClone(pack.nativeSkeleton);for(const [p,s] of sections.entries())for(const [k,u] of s.units.entries())u.tr=out[p].unresolved?.[k]||out[p].result[k]===u.orig?null:out[p].result[k];
 const section=sections[stamp.page-1],raw={items:f.selectedOriginalRawItems.map(x=>structuredClone(x.raw))},index=new Map(f.selectedOriginalRawItems.map((x,k)=>[x.originalIndex,k])),lines=new Map();
 for(const row of f.rows)for(const [k,indices] of row.lines.entries())lines.set(section.units[row.index].boxes[k],indices.map(n=>index.get(n)));
 recordNativeItemOwnership(raw,section,lines);const doc={fileDigest:stamp.edition,sections,nativeSourceItemAt:bindNativeItemOwnershipDocument(sections,stamp.edition)};
 const plan=captureScopedSaveSourceIntent(doc,()=>true);assert.ok(plan?.current());assert.equal(plan.sourceOnly,true);assert.equal(plan.paintAuthority,false);assert.deepEqual(plan.rows.filter(r=>r.rowIndex===i),[{rowIndex:i,original:source,localized:target}]);
 section.units[i].tr=null;assert.equal(plan.current(),false);assert.equal(captureScopedSaveSourceIntent(doc,()=>true),null);
 return stamp;
}

function exactCompletedLegacyGroup(pack,page,g){
 assert.equal(g.indices.length,1);
 const i=g.indices[0],historical=historicalResolved.find(r=>r.edition===pack.rawSHA&&r.page===page&&r.ordinal===i&&r.targetSHA===g.targetSHA);
 assert.ok(historical,'only the two actual completed prior unresolved groups may leave the old active count');
 const body=pack.body[page-1];assert.equal(body.unresolved[i],false);assert.equal(body.lines[i],g.source);const target=body.result[i];
 assert.equal(H(g.target),historical.targetSHA);assert.equal(H(target),historical.completedTargetSHA);
 // Exact recorded cleanup only: one inserted space in a Chinese word.
 assert.equal(target,i===22?g.target.replace('剩餘的 粒子','剩餘的粒子'):g.target);
 const captured=frames.filter(r=>r.edition===pack.rawSHA&&r.page===page&&r.schema==='public-draft-page-frame-v1');
 assert.equal(captured.length,1);const f=captured[0],v=validateCompletedVisualFrameRecord(f,pack);
 assert.ok(v);assert.deepEqual([H(v.bodyStamp),H(v.imageStamp),H(v.before),H(v.after)],[f.bodySHA,f.imageSHA,f.beforeSHA,f.afterSHA]);
 const placed=v.rows.filter(r=>r.rowId===i&&r.memberOrdinals.length===1&&r.memberOrdinals[0]===i&&r.source===g.source&&r.translation===target);
 assert.equal(placed.length,1);assert.equal(f.sourceOnly,true);assert.equal(f.paintAuthority,false);assert.equal(f.saveAuthority,false);
 return historical;
}
test('all 65 real legacy alignment groups are reading-only once, exact owner sequence retained, no duplicate member targets',async()=>{
 const {projectRetainedDraftAlignment,readRetainedSourceAlignment}=await import('../src/retained-reading-alignment.mjs');
 const byEdition=new Map(packs.map(p=>[p.rawSHA,p]));let groups=0,members=0,active=0,activeMembers=0;const completed=[];
 for(const edition of new Set(data.rows.map(r=>r.edition))){
  const pack=byEdition.get(edition),out=projectRetainedDraftAlignment({edition,body:pack.body});
  for(let i=0;i<pack.pages;i++){
   const old=pack.body[i],next=out[i],matches=readRetainedSourceAlignment({edition,page:i+1,sources:old.lines});groups+=matches.length;
   assert.deepEqual(next.lines,old.lines);assert.equal(next.result.length,old.result.length);
   for(const g of matches){members+=g.indices.length;if(!g.indices.every(k=>old.unresolved[k]===true)){completed.push(exactCompletedLegacyGroup(pack,i+1,g));assert.equal(next.result[g.indices[0]],old.result[g.indices[0]]);assert.equal(next.unresolved[g.indices[0]],false);assert.ok(!next.retainedReadingAlignment?.groups.some(x=>x.indices.includes(g.indices[0])));continue;}active++;activeMembers+=g.indices.length;assert.equal(next.result[g.indices[0]],g.target);for(const k of g.indices.slice(1))assert.equal(next.result[k],'');assert.ok(g.indices.every(k=>next.unresolved[k]===true));assert.equal(g.paintAuthority,false);assert.equal(g.automaticStore,false);}
  }
 }
 assert.equal(groups,65);assert.equal(members,67);assert.equal(active,63);assert.equal(activeMembers,65);assert.deepEqual(completed,historicalResolved);
});
test('changed source, partial member override, or previously resolved reading does not use a stale aligned group',async()=>{
 const {projectRetainedDraftAlignment,readRetainedSourceAlignment}=await import('../src/retained-reading-alignment.mjs');
 const g=data.rows.find(r=>r.legacyMembers.length===2),pack=packs.find(p=>p.rawSHA===g.edition),page=g.page,body=pack.body[page-1],a=g.legacyMembers[0].ordinal,b=g.legacyMembers[1].ordinal,changed=body.lines.slice();changed[a]+=' altered';
 assert.equal(readRetainedSourceAlignment({edition:g.edition,page,sources:changed}).length,0);
 const override=projectRetainedDraftAlignment({edition:g.edition,body:pack.body,blocked:(p,i)=>p===page&&i===b});assert.equal(override[page-1].result[a],body.result[a]);assert.equal(override[page-1].result[b],body.result[b]);
 const resolved=pack.body.map((p,i)=>i===page-1?{...p,unresolved:p.unresolved.map((v,k)=>k===b?false:v)}:p);assert.equal(projectRetainedDraftAlignment({edition:g.edition,body:resolved})[page-1].result[a],body.result[a]);
});

test('legacy unresolved rows preserve exact historical reading evidence, distinguish current source rebind from rendered or held pages',async()=>{
 const {readRetainedReadingCoverage,readRetainedSourceAlignment,projectRetainedDraftAlignment}=await import('../src/retained-reading-alignment.mjs'),{readEarlyBundledDraft}=await import('../src/reviewed-results-pack.mjs');
 const {readFo10TiledCoverVariant}=await import('../src/fo10-tiled-cover-source.mjs'),{readRetainedSearchablePage}=await import('../src/retained-searchable-archive.mjs'),{readRetainedOxsCombinedPage}=await import('../src/retained-oxs-combined-archive.mjs');
 let legacy=0,members=0,literal=0,needsReview=0,readingComplete=0,groups=0,historicalLiteral=0,historicalReview=0,historicalComplete=0;const completed=[],captions=[],projectedArchiveMembers=[],pendingCurrentSource=[];let projectedArchiveGroups=0;
 for(const pack of packs){
  const retained=readEarlyBundledDraft({sha:pack.rawSHA,bytes:pack.rawBytes,recipe:pack.recipe});assert.ok(retained,pack.id);
  const out=retained.body,coverage=readRetainedReadingCoverage({edition:pack.rawSHA,body:out});
  legacy+=pack.body.reduce((n,r)=>n+(r.unresolved??[]).filter(Boolean).length,0);members+=coverage.members;literal+=coverage.literal;needsReview+=coverage.readingNeedsReview;readingComplete+=coverage.readingComplete;groups+=coverage.groups;
  const baseline=readRetainedReadingCoverage({edition:pack.rawSHA,body:projectRetainedDraftAlignment({edition:pack.rawSHA,body:pack.body})});
  historicalLiteral+=baseline.literal;historicalReview+=baseline.readingNeedsReview;historicalComplete+=baseline.readingComplete;
  const missing=baseline.exclusions.filter(x=>!coverage.exclusions.some(y=>y.section===x.section&&y.unit===x.unit));
  assert.equal(baseline.members-coverage.members,missing.length,pack.id+' exact raw reading coverage');
  if(pack.id==='foamtec-10'){const old=pack.body[0],v=readFo10TiledCoverVariant(pack,1),q=readRetainedSearchablePage(pack,1);assert.ok(v&&q&&retained.completedFramePages.includes(1));assert.equal(old.lines.length,94);assert.equal(v.body.lines.length,28);assert.deepEqual(q.body,v.body);assert.deepEqual(out[0].lines,v.body.lines);assert.deepEqual(out[0].result,v.body.result);assert.ok(out[0].unresolved.every(x=>x===false));assert.deepEqual(q.rows.flatMap(r=>r.memberOrdinals),v.body.lines.map((_,i)=>i));assert.equal(q.record.tiledCoverReview.partition.reduce((n,x)=>n+x.count,0),2332);assert.ok(q.record.tiledCoverReview.protected.every(x=>x.changedPixels===0&&x.sourceRGBA===x.targetRGBA));assert.equal(q.record.effectiveTailArchive.historicalNativeSHA,H(JSON.stringify(pack.nativeSkeleton[0])));const foreign=structuredClone(pack);foreign.body[0].lines[32]+=' changed';assert.equal(readFo10TiledCoverVariant(foreign,1),null);}
  for(const x of missing){const page=x.section,i=x.unit-1,variant=readExactAuthoredTailVariant(pack,page),q=readRetainedSearchablePage(pack,page)??readRetainedOxsCombinedPage(pack,page);
   // Fo10's independently pinned 94 legacy fragments and 28 complete logical
   // source lines are different domains. Do not pretend an old ordinal is
   // a current source owner; the entire exact historical graph is proved above.
   if(pack.id==='foamtec-10'&&page===1){assert.equal(pack.body[0].unresolved[i],true);continue;}
   if(!q&&variant&&variant.body.lines[i]!==pack.body[page-1].lines[i]&&pack.body[page-1].unresolved[i]===true&&variant.body.unresolved[i]===false){
    assert.equal(readApprovedDomainRelation(variant.body.lines[i],variant.body.lines),variant.body.result[i]);assert.equal(out[page-1].result[i],variant.body.result[i]);assert.equal(out[page-1].unresolved[i],false);assert.equal(variant.paintAuthority,false);assert.equal(variant.saveAuthority,false);assert.ok(!retained.completedFramePages.includes(page));continue;
   }
   if(!q&&variant&&variant.body.lines[i]===pack.body[page-1].lines[i]&&pack.body[page-1].unresolved[i]===true&&variant.body.unresolved[i]===true){
    // Current page's independently authenticated source geometry changed.
    // Retain historical evidence; a still-unbound current owner is not a completed page.
    assert.equal(out[page-1].lines[i],variant.body.lines[i]);assert.equal(out[page-1].result[i],variant.body.result[i]);assert.equal(out[page-1].unresolved[i],true);
    assert.equal(variant.paintAuthority,false);assert.equal(variant.saveAuthority,false);assert.ok(!retained.completedFramePages.includes(page));pendingCurrentSource.push({edition:pack.rawSHA,page,ordinal:i});continue;
   }
   if(pack.id==='rit-asml'&&page===5){const {currentRitExitRevision,currentRitExitSourceOwnerMatches}=await import('../src/current-rit-exit-semantic-revision.mjs');assert.ok(currentRitExitSourceOwnerMatches(pack)&&q);assert.ok(!retained.completedFramePages.includes(page));assert.equal(q.body.lines[i],out[page-1].lines[i]);assert.equal(out[page-1].result[i],i===currentRitExitRevision.ordinal?currentRitExitRevision.translation:q.body.result[i]);assert.equal(out[page-1].unresolved[i],false);continue;}
   if(pack.id==='foamtec-07'&&page===16){const {currentFo07Step27Revision:x,currentFo07Step27SourceOwnerMatches}=await import('../src/current-fo07-step27-semantic-revision.mjs');assert.ok(currentFo07Step27SourceOwnerMatches(pack)&&q);assert.ok(!retained.completedFramePages.includes(page));assert.equal(q.body.lines[i],out[page-1].lines[i]);assert.equal(out[page-1].result[i],i===x.ordinal?x.translation:q.body.result[i]);assert.equal(out[page-1].unresolved[i],false);continue;}
   const authoredRetired=exactRetiredAuthoredReading(pack,page,retained);
   assert.ok(q&&(authoredRetired||retained.completedFramePages.includes(page))&&pack.body[page-1].unresolved?.[i]===true&&out[page-1].unresolved?.[i]===false&&q.body.lines[i]===(readExactAuthoredTailVariant(pack,page)?.body.lines[i]??pack.body[page-1].lines[i])&&q.body.result[i]===out[page-1].result[i]&&(q.rows??q.searchRows??[]).some(r=>(r.memberOrdinals??[r.rowId]).includes(i)),pack.id+':'+page+':'+i+' independently exact current archive projection');}
  assert.ok(baseline.groups>=coverage.groups);projectedArchiveMembers.push(...missing);projectedArchiveGroups+=baseline.groups-coverage.groups;
  if(['tel-oxs-appnote','foamtec-04'].includes(pack.id)){const expected=pack.id==='foamtec-04'?{members:162,groups:22,pages:[1,2,3,4,5,6,7,8,9,10,11]}:{members:3,groups:3,pages:[1,2,3,4,5,6,7]};assert.equal(missing.length,expected.members);assert.equal(baseline.groups-coverage.groups,expected.groups);assert.equal(retained.paintAuthority,false);assert.equal(retained.automaticStore,false);assert.deepEqual(retained.completedFramePages,expected.pages);}

  assert.ok(coverage.exclusions.every(x=>out[x.section-1].unresolved[x.unit-1]===true));
  for(const stamp of restoredCaptions.filter(x=>x.edition===pack.rawSHA))captions.push(exactRestoredCaption(pack,out,coverage,stamp));
  assert.equal(new Set(coverage.exclusions.map(x=>x.section+':'+x.unit)).size,coverage.members);
  for(const [i,row] of pack.body.entries())for(const g of readRetainedSourceAlignment({edition:pack.rawSHA,page:i+1,sources:row.lines})){
   if(g.indices.every(k=>row.unresolved?.[k]===true))continue;
   const proof=exactCompletedLegacyGroup(pack,i+1,g);completed.push(proof);
   assert.ok(!coverage.exclusions.some(x=>x.section===i+1&&x.unit===proof.ordinal+1));
  }
 }
 assert.deepEqual(completed,historicalResolved);assert.deepEqual(captions,restoredCaptions);
 const newlyClosed=captions.filter(x=>x.priorUnresolved);assert.equal(newlyClosed.length,1);assert.equal(newlyClosed[0].id,'foamtec-19');
 assert.equal(legacy,485-newlyClosed.length);assert.equal(members,legacy-projectedArchiveMembers.length);assert.equal(groups,269-newlyClosed.length-projectedArchiveGroups);
 assert.equal(legacy+completed.length+newlyClosed.length,487);assert.equal(groups+completed.length+newlyClosed.length+projectedArchiveGroups,271);
 assert.equal(literal+needsReview+readingComplete,members);assert.ok(historicalLiteral>0&&historicalReview>0&&historicalComplete>0);assert.deepEqual([members,groups,literal,needsReview,readingComplete],[0,0,0,0,0],'no legacy unresolved member remains after independently exact current archives');
 for(const held of pendingCurrentSource){const p=packs.find(x=>x.rawSHA===held.edition),r=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe});assert.equal(r.body[held.page-1].unresolved[held.ordinal],true);assert.ok(!r.completedFramePages.includes(held.page));}
});

test('exact current recovered full readings clear only stale provisional reading review without changing raw unresolved or native authority',async()=>{
 const {projectRetainedDraftAlignment,readRetainedReadingCoverage}=await import('../src/retained-reading-alignment.mjs');let total=0,complete=0,review=0,literal=0;
 for(const p of packs){const next=projectRetainedDraftAlignment({edition:p.rawSHA,body:p.body}),coverage=readRetainedReadingCoverage({edition:p.rawSHA,body:next});total+=coverage.members;complete+=coverage.readingComplete;review+=coverage.readingNeedsReview;literal+=coverage.literal;for(const [i,b] of next.entries())assert.deepEqual(b.unresolved,p.body[i].unresolved);}
 // Seven additional independently screened exact natural source roles, not inferred completions.
 const added=[['foamtec-03',5,7],['foamtec-03',5,9],['foamtec-03',6,14],['foamtec-05',1,17],['foamtec-17',2,12],['foamtec-19',7,8],['foamtec-26',5,8]];
 for(const [id,page,unit] of added){const p=packs.find(x=>x.id===id),out=projectRetainedDraftAlignment({edition:p.rawSHA,body:p.body}),c=readRetainedReadingCoverage({edition:p.rawSHA,body:out});assert.equal(c.exclusions.find(x=>x.section===page&&x.unit===unit)?.kind,'reading-complete');assert.equal(out[page-1].unresolved[unit-1],p.body[page-1].unresolved[unit-1]);}
 assert.equal(total,packs.reduce((n,p)=>n+p.body.reduce((m,row)=>m+(row.unresolved??[]).filter(Boolean).length,0),0));assert.equal(complete+review+literal,total,'all real legacy members have a current disposition; improved verified reading must not fail historical counts');
});

test('current recovered clearance is exact installed source-only evidence; old review, actual blockers, changes and foreign owners remain held',async()=>{
 const {currentRecoveredReadingClearance,projectRetainedDraftAlignment,readRetainedReadingCoverage}=await import('../src/retained-reading-alignment.mjs'),{default:history}=await import('../src/public-historical-draft-catalog.json',{with:{type:'json'}}),records=data.currentRecoveredReadingClearances;assert.equal(records.length,24);let members=0;const seen=new Set();
 function context(record){const alignment=data.existingRecoveredGroups.find(r=>r.edition===record.edition&&r.page===record.page&&r.recoveredSourceSHA===record.recoveredSourceSHA&&r.recoveredTargetSHA===record.recoveredTargetSHA),group=history.recoveredGroups.find(r=>r.edition===record.edition&&r.page===record.page&&r.sourceSHA===record.recoveredSourceSHA&&r.targetSHA===record.recoveredTargetSHA);const p=packs.find(p=>p.rawSHA===record.edition),sources=p.body[record.page-1].lines;return {record,alignment,group,sources,p};}
 for(const record of records){const x=context(record);assert.equal(currentRecoveredReadingClearance(x),true);assert.equal(x.group.reviewOnly,true);assert.equal(x.group.manualReadingOnly,true);for(const key of ['semanticApproved','automaticStore','paintAuthority','saveAuthority'])assert.equal(record[key],false);for(const m of x.alignment.legacyMembers){const k=record.edition+':'+record.page+':'+m.ordinal;assert.ok(!seen.has(k));seen.add(k);assert.equal(x.p.body[record.page-1].unresolved[m.ordinal],true);}members+=x.alignment.legacyMembers.length;}
 assert.equal(members,167);
 const x=context(records[0]);for(const change of [q=>q.record.edition='0'.repeat(64),q=>q.record.page++,q=>q.record.legacyPageSHA='0'.repeat(64),q=>q.record.historicalGroupSHA='0'.repeat(64),q=>q.record.legacyMembersSHA='0'.repeat(64),q=>q.record.paintAuthority=true,q=>q.group.target+='變更',q=>q.group.source+=' changed',q=>q.sources[q.alignment.legacyMembers[0].ordinal]+=' altered',q=>q.alignment.legacyMembers.reverse(),q=>q.group.reviewOnly=false]){const y=structuredClone(x);change(y);assert.equal(currentRecoveredReadingClearance(y),false);}
 const blocked=projectRetainedDraftAlignment({edition:x.record.edition,body:x.p.body,blocked:(p,i)=>p===x.record.page&&i===x.alignment.legacyMembers[0].ordinal});assert.ok(!readRetainedReadingCoverage({edition:x.record.edition,body:blocked}).exclusions.some(r=>r.section===x.record.page&&x.alignment.legacyMembers.some(m=>m.ordinal+1===r.unit)));
 // A real other prior manually recovered group with a current numerical or
 // operational screen hold cannot be promoted by forging matching digests.
 const remaining=data.existingRecoveredGroups.flatMap(a=>{const g=history.recoveredGroups.find(g=>g.edition===a.edition&&g.page===a.page&&g.sourceSHA===a.recoveredSourceSHA&&g.targetSHA===a.recoveredTargetSHA);if(!g?.manualReadingOnly||!g.reviewOnly||records.some(r=>r.edition===a.edition&&r.page===a.page&&r.recoveredSourceSHA===g.sourceSHA&&r.recoveredTargetSHA===g.targetSHA))return [];return [{a,g}];});assert.equal(remaining.length,1);
 for(const {a,g} of remaining){const record={...records[0],edition:a.edition,page:a.page,legacyPageSHA:a.legacyPageSHA,recoveredSourceSHA:g.sourceSHA,recoveredTargetSHA:g.targetSHA,legacyMembersSHA:H(JSON.stringify(a.legacyMembers)),historicalGroupSHA:H(JSON.stringify(g))};assert.equal(currentRecoveredReadingClearance(context(record)),false);}
});

test('all 26 newly clear exact operational source-only occurrences keep the original captured targets and unresolved flags',async()=>{
 const {projectRetainedDraftAlignment,readRetainedReadingCoverage}=await import('../src/retained-reading-alignment.mjs');const expected=[['foamtec-01',2,8],['foamtec-01',6,5],['foamtec-02',3,10],['foamtec-03',2,9],['foamtec-03',2,12],['foamtec-03',3,15],['foamtec-03',5,11],['foamtec-07',8,10],['foamtec-07',14,7],['foamtec-07',17,7],['foamtec-10',5,7],['foamtec-10',7,7],['foamtec-21',6,7],['foamtec-23',9,12],['foamtec-25',7,8],['foamtec-25',8,6],['foamtec-26',6,6],['foamtec-29',7,8],['foamtec-29',10,10],['foamtec-34',5,11],['foamtec-34',5,17],['foamtec-34',10,8],['uic-kla-p7',5,8],['amat-p5000-rit-teos',6,30],['kla-tencor-utah',4,12],['kla-arizona-p15',5,12]];
 for(const id of new Set(expected.map(r=>r[0]))){const p=packs.find(p=>p.id===id),out=projectRetainedDraftAlignment({edition:p.rawSHA,body:p.body}),c=readRetainedReadingCoverage({edition:p.rawSHA,body:out});for(const [,page,ordinal]of expected.filter(r=>r[0]===id)){const i=ordinal-1,b=p.body[page-1],r=out[page-1];assert.equal(c.exclusions.find(x=>x.section===page&&x.unit===ordinal)?.kind,'reading-complete');assert.equal(r.lines[i],b.lines[i]);assert.equal(r.result[i],projectCurrentExactRetainedOperationalCorrection(b.lines[i],b.result[i]));assert.equal(r.unresolved[i],true);}}
});

test('real retained optional, completed and simultaneous operational roles and explicit down directions accept exact natural Chinese only',async()=>{
 const {conditionScreen}=await import('../src/whole-source-operational-screen.mjs');
 const cases=[['foamtec-01',2,8,'如有需要，',''],['foamtec-03',2,9,'必要時',''],['foamtec-03',2,12,'如有可用','如有需要'],['foamtec-03',3,15,'視需要','固定'],['foamtec-02',3,10,'刷洗後','刷洗前'],['foamtec-03',5,11,'刷洗後','刷洗前'],['foamtec-07',14,7,'完成後','完成前'],['foamtec-01',6,5,'一邊來回抽動','接著來回抽動'],['foamtec-34',5,11,'向下滑入','向上滑入'],['foamtec-34',5,17,'往下刷洗','往上刷洗'],['foamtec-34',10,8,'向下操作','向上操作']];
 for(const [id,page,ordinal,old,replacement] of cases){const p=packs.find(p=>p.id===id),b=p.body[page-1],i=ordinal-1,s=b.lines[i],t=projectCurrentExactRetainedOperationalCorrection(s,b.result[i]);assert.ok(t.includes(old),id+':'+page+':'+ordinal+' actual target');assert.equal(conditionScreen(s,t),true,id+':'+page+':'+ordinal+' exact current reading');assert.equal(conditionScreen(s,t.replace(old,replacement)),false,id+':'+page+':'+ordinal+' omitted/reversed role');}
});

test('current retained exact printed ScotchBrite mark and spelling are compatible with approved brand identity, without canonicalizing the original print',async()=>{
 const {acceptsApprovedBrandText}=await import('../src/approved-consumable-brands.mjs'),{exactBrandOrder}=await import('../src/whole-source-operational-screen.mjs');
 for(const [id,page,ordinal]of [['foamtec-11',1,5],['foamtec-11',1,7],['foamtec-35',1,15]]){const p=packs.find(p=>p.id===id),b=p.body[page-1],s=b.lines[ordinal-1],t=b.result[ordinal-1];assert.match(s,/ScotchBrite[®™]/);assert.equal(acceptsApprovedBrandText(s,t),true,id+' current literal');assert.equal(exactBrandOrder(s,t),true);assert.equal(acceptsApprovedBrandText(s,t.replace(/ScotchBrite[®™]/u,'ScotchBrite')),false);assert.equal(acceptsApprovedBrandText(s,t.replace('ScotchBrite','OtherBrand')),false);assert.equal(acceptsApprovedBrandText(s,t+' '+s.match(/ScotchBrite[®™]/u)[0]),false);}
 assert.equal(acceptsApprovedBrandText('with ScotchBrite™','使用 Scotch-Brite™'),true,'legacy approved canonical candidate remains accepted');
 assert.equal(acceptsApprovedBrandText('with Scotch-Brite™','使用 ScotchBrite™'),false,'canonical printed source cannot change spelling');
});

test('eleven actual printed-source spelling readings now clear only reading status with original target and raw flags retained',async()=>{
 const {projectRetainedDraftAlignment,readRetainedReadingCoverage}=await import('../src/retained-reading-alignment.mjs');const expected=[['foamtec-11',5],['foamtec-11',7],['foamtec-35',15],['foamtec-17',14],['foamtec-19',17],['foamtec-20',16],['foamtec-24',4],['foamtec-24',10],['foamtec-25',9],['foamtec-25',17],['foamtec-26',16]];
 for(const [id,ordinal]of expected){const p=packs.find(p=>p.id===id),b=p.body[0],out=projectRetainedDraftAlignment({edition:p.rawSHA,body:p.body}),c=readRetainedReadingCoverage({edition:p.rawSHA,body:out}),i=ordinal-1;assert.equal(c.exclusions.find(x=>x.section===1&&x.unit===ordinal)?.kind,'reading-complete');assert.deepEqual([out[0].lines[i],out[0].result[i],out[0].unresolved[i]],[b.lines[i],b.result[i],true]);}
});

test('actual five prior wrong operational targets and separately pinned OXS/Fo14 warnings are corrected in current source-only reading with unchanged historical proof and safety gates',async()=>{
 const {projectRequiredTerminology,currentExactRetainedTerminologySource}=await import('../src/required-chamber-terminology.mjs'),{currentRetainedOperationalCorrection,projectRetainedDraftAlignment,readRetainedReadingCoverage}=await import('../src/retained-reading-alignment.mjs'),{conditionScreen,exactBrandOrder}=await import('../src/whole-source-operational-screen.mjs'),{validateInstalledBodyReadingAmendments,readEarlyBundledDraft}=await import('../src/reviewed-results-pack.mjs');const records=data.currentRetainedOperationalCorrections;const fo14=records.find(r=>r.edition===packs.find(p=>p.id==='foamtec-14').rawSHA);assert.ok(fo14);assert.equal(fo14.page,3);assert.equal(fo14.ordinal,14);for(const key of ['semanticApproved','automaticStore','paintAuthority','saveAuthority'])assert.equal(fo14[key],false);const oxs=records.find(r=>r.edition===packs.find(p=>p.id==='tel-oxs-appnote').rawSHA);assert.ok(oxs);assert.equal(oxs.page,7);assert.equal(oxs.ordinal,4);for(const key of ['semanticApproved','automaticStore','paintAuthority','saveAuthority'])assert.equal(oxs[key],false);
 const {readRetainedSearchablePage}=await import('../src/retained-searchable-archive.mjs');
 const wanted=[['tel-rie-pc',1,16,'機台復機前切勿清潔：'],['foamtec-01',6,11,'包含 DPS® 腔室頂部與底部'],['foamtec-25',5,15,'未使用的 ScrubBELT® 研磨帶部位'],['foamtec-01',2,6,'蝕刻設備'],['foamtec-01',8,8,'蝕刻設備']];
 for(const [id,page,ordinal,phrase]of wanted){const p=packs.find(x=>x.id===id),i=ordinal-1,b=p.body[page-1],r=records.find(x=>x.edition===p.rawSHA&&x.page===page&&x.ordinal===i),a=data.directRows.find(x=>x.edition===p.rawSHA&&x.page===page&&x.ordinal===i),s=b.lines[i],t=b.result[i],q=p.draftAmendmentProvenance.rows.find(x=>x.page===page&&x.ordinal===i);assert.ok(r&&a&&q&&t.includes(phrase));assert.equal(H(s),r.sourceSHA);assert.equal(H(r.oldTarget),a.targetSHA);assert.equal(H(r.oldTarget),q.oldTargetSHA);assert.equal(H(t),r.correctedTargetSHA);assert.equal(q.targetSHA,r.correctedTargetSHA);assert.equal(H(JSON.stringify(a)),r.historicalDirectRecordSHA);assert.equal(currentExactRetainedTerminologySource(s),true);assert.equal(projectRequiredTerminology(s,r.oldTarget),t);assert.equal(currentRetainedOperationalCorrection({record:r,alignment:a,sources:b.lines}),t);assert.equal(conditionScreen(s,t),true);assert.equal(exactBrandOrder(s,t),true);for(const key of ['semanticApproved','automaticStore','paintAuthority','saveAuthority'])assert.equal(r[key],false);assert.equal(b.unresolved[i],true);assert.ok(validateInstalledBodyReadingAmendments(p));const early=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe});const exact=readRetainedSearchablePage(p,page);if(exact?.body.unresolved?.[i]===false){assert.ok(exact.rows.some(x=>(x.memberOrdinals??[x.rowId]).includes(i)));assert.equal(early.body[page-1].result[i],exact.body.result[i]);assert.equal(early.body[page-1].unresolved[i],false);assert.ok(early.completedFramePages.includes(page));if(id==='tel-rie-pc')assert.equal(early.body[page-1].result[i],'以往未曾清潔；機台復機：復機時間過長');}else{assert.equal(early.body[page-1].result[i],t);assert.equal(readRetainedReadingCoverage({edition:p.rawSHA,body:early.body}).exclusions.find(x=>x.section===page&&x.unit===ordinal)?.kind,'reading-complete');}
  for(const change of [q=>q.r.oldTarget+='改',q=>q.r.correctedTarget+='改',q=>q.r.page++,q=>q.r.paintAuthority=true,q=>q.a.targetSHA='0'.repeat(64),q=>q.s[i]+=' changed']){const x=structuredClone({r,a,s:b.lines});change(x);assert.equal(currentRetainedOperationalCorrection({record:x.r,alignment:x.a,sources:x.s}),null);}
  const blocked=projectRetainedDraftAlignment({edition:p.rawSHA,body:p.body,blocked:(p,k)=>p===page&&k===i});assert.ok(!readRetainedReadingCoverage({edition:p.rawSHA,body:blocked}).exclusions.some(x=>x.section===page&&x.unit===ordinal));
 }
 const pGrade=packs.find(p=>p.id==='foamtec-02'),grade=records.find(r=>r.edition===pGrade.rawSHA&&r.page===3&&r.ordinal===9),aGrade=data.directRows.find(r=>r.edition===pGrade.rawSHA&&r.page===3&&r.ordinal===9);
 assert.ok(grade&&aGrade);assert.equal(currentRetainedOperationalCorrection({record:grade,alignment:aGrade,sources:pGrade.body[2].lines}),grade.correctedTarget);assert.match(grade.correctedTarget,/360 Grit.*1350 Grit/u);assert.equal(pGrade.body[2].result[9],grade.oldTarget);assert.ok(printedNumericInvariant(pGrade.body[2].lines[9],grade.correctedTarget).exact);
 const never=records.find(r=>r.edition===packs.find(p=>p.id==='tel-rie-pc').rawSHA);assert.equal(projectRequiredTerminology('Always clean before Tool Recovery:',never.oldTarget),never.oldTarget);assert.equal(projectRequiredTerminology('Never clean after Tool Recovery:',never.oldTarget),never.oldTarget);assert.equal(conditionScreen('Never clean before Tool Recovery:',never.oldTarget),false);assert.equal(conditionScreen('Never clean before Tool Recovery:','機台復機前務必清潔：'),false);assert.equal(projectRequiredTerminology('Never clean before Tool Recovery:',never.oldTarget,{userKeys:new Set(['tool recovery'])}),never.oldTarget);
 for(const r of records.filter(x=>x.oldTarget.includes('其頂部')||x.oldTarget.includes('未使用的研磨帶'))){const p=packs.find(p=>p.rawSHA===r.edition),s=p.body[r.page-1].lines[r.ordinal];assert.equal(exactBrandOrder(s,r.oldTarget),false);assert.equal(exactBrandOrder(s,r.correctedTarget),true);assert.equal(projectRequiredTerminology(s.replace(/®/u,'™'),r.oldTarget),r.oldTarget);}
});

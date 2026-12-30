import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import frames from '../src/public-draft-first-preview.json' with {type:'json'};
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
 const body=pack.body[stamp.page-1],i=stamp.ordinal,source=body.lines[i],target=body.result[i],approved=scopedNativeApprovedReading(source);
 assert.equal(H(source),stamp.sourceSHA);assert.equal(H(target),stamp.targetSHA);assert.equal(approved?.kind,'caption');assert.equal(approved.original,source);assert.equal(approved.target,target);assert.equal(approved.literals.volume,'1');assert.equal(approved.literals.liquid,'DI water');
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

test('all 487 legacy unresolved rows have exact retained reading coverage, counted separately from physical placement',async()=>{
 const {readRetainedReadingCoverage,readRetainedSourceAlignment}=await import('../src/retained-reading-alignment.mjs'),{readEarlyBundledDraft}=await import('../src/reviewed-results-pack.mjs');
 let legacy=0,members=0,literal=0,needsReview=0,readingComplete=0,groups=0;const completed=[],captions=[];
 for(const pack of packs){
  const retained=readEarlyBundledDraft({sha:pack.rawSHA,bytes:pack.rawBytes,recipe:pack.recipe});assert.ok(retained,pack.id);
  const out=retained.body,coverage=readRetainedReadingCoverage({edition:pack.rawSHA,body:out});
  legacy+=pack.body.reduce((n,r)=>n+(r.unresolved??[]).filter(Boolean).length,0);members+=coverage.members;literal+=coverage.literal;needsReview+=coverage.readingNeedsReview;readingComplete+=coverage.readingComplete;groups+=coverage.groups;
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
 assert.equal(legacy,485-newlyClosed.length);assert.equal(members,legacy);assert.equal(groups,269-newlyClosed.length);
 assert.equal(legacy+completed.length+newlyClosed.length,487);assert.equal(groups+completed.length+newlyClosed.length,271);
 assert.equal(literal+needsReview+readingComplete,members);assert.ok(literal>0&&needsReview>0&&readingComplete>0);
});

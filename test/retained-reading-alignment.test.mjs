import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import frames from '../src/public-draft-first-preview.json' with {type:'json'};
import {validateCompletedVisualFrameRecord} from '../src/reviewed-results-pack.mjs';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import data from '../src/public-retained-reading-alignment.json' with {type:'json'};
// Two previously unresolved singleton reading groups are now exact complete
// ordinary visual draft captures. They must not be reintroduced as unresolved
// or reprojected, and the historical target must not be allowed to drift.
const historicalResolved=Object.freeze([
 {edition:'fb13fa4bc3db01823fa9c11b8425efb7b217bf77f2fb5c4f4c368acbede93899',page:1,ordinal:17,targetSHA:'584694d8ce62b121376c61a38b560974de668aa642806eb0ab9c08f85b749540',completedTargetSHA:'584694d8ce62b121376c61a38b560974de668aa642806eb0ab9c08f85b749540'},
 {edition:'fb13fa4bc3db01823fa9c11b8425efb7b217bf77f2fb5c4f4c368acbede93899',page:1,ordinal:22,targetSHA:'be82c89fdb9eb5f9c3230a1c856b76e748566f36d322c829a4c9cf10802eaa84',completedTargetSHA:'e2080fcb7f8e89f7c542e168925e879e46fac754a65f27035f08d6c83460aecf'}
]);
const H=x=>createHash('sha256').update(x).digest('hex');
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
 let legacy=0,members=0,literal=0,needsReview=0,readingComplete=0,groups=0;const completed=[];
 for(const pack of packs){
  const retained=readEarlyBundledDraft({sha:pack.rawSHA,bytes:pack.rawBytes,recipe:pack.recipe});assert.ok(retained,pack.id);
  const out=retained.body,coverage=readRetainedReadingCoverage({edition:pack.rawSHA,body:out});
  legacy+=pack.body.reduce((n,r)=>n+(r.unresolved??[]).filter(Boolean).length,0);members+=coverage.members;literal+=coverage.literal;needsReview+=coverage.readingNeedsReview;readingComplete+=coverage.readingComplete;groups+=coverage.groups;
  assert.ok(coverage.exclusions.every(x=>out[x.section-1].unresolved[x.unit-1]===true));
  assert.equal(new Set(coverage.exclusions.map(x=>x.section+':'+x.unit)).size,coverage.members);
  for(const [i,row] of pack.body.entries())for(const g of readRetainedSourceAlignment({edition:pack.rawSHA,page:i+1,sources:row.lines})){
   if(g.indices.every(k=>row.unresolved?.[k]===true))continue;
   const proof=exactCompletedLegacyGroup(pack,i+1,g);completed.push(proof);
   assert.ok(!coverage.exclusions.some(x=>x.section===i+1&&x.unit===proof.ordinal+1));
  }
 }
 assert.deepEqual(completed,historicalResolved);assert.equal(legacy,485);assert.equal(members,legacy);assert.equal(groups,269);assert.equal(legacy+completed.length,487);assert.equal(groups+completed.length,271);
 assert.equal(literal+needsReview+readingComplete,members);assert.ok(literal>0&&needsReview>0&&readingComplete>0);
});

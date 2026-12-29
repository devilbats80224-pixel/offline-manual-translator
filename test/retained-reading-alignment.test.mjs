import test from 'node:test';
import assert from 'node:assert/strict';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import data from '../src/public-retained-reading-alignment.json' with {type:'json'};
test('all 65 real legacy alignment groups are reading-only once, exact owner sequence retained, no duplicate member targets',async()=>{
 const {projectRetainedDraftAlignment,readRetainedSourceAlignment}=await import('../src/retained-reading-alignment.mjs');
 const byEdition=new Map(packs.map(p=>[p.rawSHA,p]));let groups=0,members=0;
 for(const edition of new Set(data.rows.map(r=>r.edition))){
  const pack=byEdition.get(edition),out=projectRetainedDraftAlignment({edition,body:pack.body});
  for(let i=0;i<pack.pages;i++){
   const old=pack.body[i],next=out[i],matches=readRetainedSourceAlignment({edition,page:i+1,sources:old.lines});groups+=matches.length;
   assert.deepEqual(next.lines,old.lines);assert.equal(next.result.length,old.result.length);
   for(const g of matches){members+=g.indices.length;assert.equal(next.result[g.indices[0]],g.target);for(const k of g.indices.slice(1))assert.equal(next.result[k],'');assert.ok(g.indices.every(k=>next.unresolved[k]===true));assert.equal(g.paintAuthority,false);assert.equal(g.automaticStore,false);}
  }
 }
 assert.equal(groups,65);assert.equal(members,67);
});
test('changed source, partial member override, or previously resolved reading does not use a stale aligned group',async()=>{
 const {projectRetainedDraftAlignment,readRetainedSourceAlignment}=await import('../src/retained-reading-alignment.mjs');
 const g=data.rows.find(r=>r.legacyMembers.length===2),pack=packs.find(p=>p.rawSHA===g.edition),page=g.page,body=pack.body[page-1],a=g.legacyMembers[0].ordinal,b=g.legacyMembers[1].ordinal,changed=body.lines.slice();changed[a]+=' altered';
 assert.equal(readRetainedSourceAlignment({edition:g.edition,page,sources:changed}).length,0);
 const override=projectRetainedDraftAlignment({edition:g.edition,body:pack.body,blocked:(p,i)=>p===page&&i===b});assert.equal(override[page-1].result[a],body.result[a]);assert.equal(override[page-1].result[b],body.result[b]);
 const resolved=pack.body.map((p,i)=>i===page-1?{...p,unresolved:p.unresolved.map((v,k)=>k===b?false:v)}:p);assert.equal(projectRetainedDraftAlignment({edition:g.edition,body:resolved})[page-1].result[a],body.result[a]);
});

test('all 487 legacy unresolved rows have exact retained reading coverage, counted separately from physical placement',async()=>{
 const {readRetainedReadingCoverage}=await import('../src/retained-reading-alignment.mjs'),{readEarlyBundledDraft}=await import('../src/reviewed-results-pack.mjs');
 let legacy=0,members=0,literal=0,needsReview=0,readingComplete=0,groups=0;
 for(const pack of packs){
  const retained=readEarlyBundledDraft({sha:pack.rawSHA,bytes:pack.rawBytes,recipe:pack.recipe});assert.ok(retained,pack.id);
  const out=retained.body,coverage=readRetainedReadingCoverage({edition:pack.rawSHA,body:out});
  legacy+=pack.body.reduce((n,r)=>n+(r.unresolved??[]).filter(Boolean).length,0);members+=coverage.members;literal+=coverage.literal;needsReview+=coverage.readingNeedsReview;readingComplete+=coverage.readingComplete;groups+=coverage.groups;
  assert.ok(coverage.exclusions.every(x=>out[x.section-1].unresolved[x.unit-1]===true));
  assert.equal(new Set(coverage.exclusions.map(x=>x.section+':'+x.unit)).size,coverage.members);
 }
 assert.equal(legacy,487);assert.equal(members,legacy);assert.equal(groups,271);
 assert.equal(literal+needsReview+readingComplete,members);assert.ok(literal>0&&needsReview>0&&readingComplete>0);
});

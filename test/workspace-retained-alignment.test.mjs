import {exactRetiredAuthoredReading} from './retired-authored-frame-fixture.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import {readEarlyBundledDraft} from '../src/reviewed-results-pack.mjs';
import {makeWorkspace,readWorkspace,readReceipt,exportBodyReceipt} from '../src/workspace.mjs';
import {packRepeat} from '../src/repeat-cache.mjs';
import {readRetainedReadingCoverage} from '../src/retained-reading-alignment.mjs';
test('eight actual source-only retained ordinary readings can export and reopen exact workspace data without serializing coverage authority',async()=>{
 const ids=['uic-kla-p7','yale-kla-p7','kla-tencor-utah','kla-arizona-p15','foamtec-33','tel-unity-drm','amat-p5000-arizona-pecvd','foamtec-25'];
 for(const id of ids){
  const p=packs.find(x=>x.id===id),r=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe}),body=r.body;
  const c=readRetainedReadingCoverage({edition:p.rawSHA,body});
  if(c.members>0)assert.throws(()=>readReceipt(body),/段落對不上/u);
  else {
   // New exact source-owned completed snapshots can legitimately retire prior
   // provisional alignments; exporting the remaining plain data must work.
   assert.ok(p.body.some(x=>x.unresolved?.some(Boolean)),id);
   for(const [i,row] of p.body.entries())if(row.unresolved?.some(Boolean)){assert.ok(exactRetiredAuthoredReading(p,i+1,r)||r.completedFramePages.includes(i+1),id+':'+(i+1));assert.ok(!body[i].unresolved.some(Boolean));}
   assert.doesNotThrow(()=>readReceipt(body));assert.ok(!body.some(x=>Object.hasOwn(x,'retainedReadingAlignment')));
  }
  // Byte-accurate header/reading round trip; synthetic one-byte file only
  // here, never interpreted or asserted as the canonical source PDF.
  const source=new File([new Uint8Array([7])],'source.pdf',{type:'application/pdf'});
  const blob=await makeWorkspace([{file:source,sections:body,imageSections:r.images,glossary:''}],'','auto'),restored=await readWorkspace(blob);
  const saved=restored.jobs[0].sections,plain=exportBodyReceipt(body);
  assert.deepEqual(saved,plain);assert.equal(saved.some(x=>Object.hasOwn(x,'retainedReadingAlignment')),false);
  for(let i=0;i<body.length;i++){assert.deepEqual(saved[i].lines,body[i].lines);assert.deepEqual(saved[i].result,body[i].result);assert.deepEqual(saved[i].unresolved,body[i].unresolved);}
  assert.deepEqual(packRepeat(body,r.images).body,plain.map(({lines,...x})=>x));
  assert.equal(new Uint8Array(await restored.jobs[0].file.arrayBuffer())[0],7);
  const forged=structuredClone(body),q=forged.find(x=>x.retainedReadingAlignment);
  if(q){q.retainedReadingAlignment.groups[0].sourceSHA='0'.repeat(64);assert.throws(()=>exportBodyReceipt(forged),/閱讀來源不符/u);}
  else assert.equal(c.members,0);
 }
});

test('workspace source-only group rebind is exact only and cannot restore changed source, resolved current row or overridden owner',async()=>{
 const {restoreRetainedDraftAlignmentPage}=await import('../src/retained-reading-alignment.mjs'),p=packs.find(x=>x.id==='uic-kla-p7'),r=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe});
 // The current exact installed archive has already superseded the provisional
 // reading. Test the actual historical source-only recovery path from its
 // original immutable source receipt, not by making the current archive stale.
 const prior=projectRetainedDraftAlignment({edition:p.rawSHA,body:p.body}),page=prior.findIndex(x=>x.retainedReadingAlignment)+1,live=prior[page-1],stored=exportBodyReceipt(prior)[page-1],i=live.retainedReadingAlignment.groups[0].indices[0];
 assert.ok(r.completedFramePages.includes(page));assert.equal(r.body[page-1].unresolved[i],false);assert.ok(!r.body[page-1].retainedReadingAlignment);
 const current=structuredClone(stored);current.result[i]=current.lines[i];
 const restored=restoreRetainedDraftAlignmentPage({edition:p.rawSHA,page,stored,row:current});assert.equal(restored.result[i],stored.result[i]);assert.equal(restored.unresolved[i],true);assert.ok(restored.retainedReadingAlignment);
 assert.equal(restoreRetainedDraftAlignmentPage({edition:p.rawSHA,page,stored,row:current,blocked:(_p,k)=>k===i}),current);
 const resolved=structuredClone(current);resolved.unresolved[i]=false;assert.equal(restoreRetainedDraftAlignmentPage({edition:p.rawSHA,page,stored,row:resolved}),resolved);
 const changed=structuredClone(current);changed.lines[i]+=' changed';assert.equal(restoreRetainedDraftAlignmentPage({edition:p.rawSHA,page,stored,row:changed}),changed);
 const changedTarget=structuredClone(current);changedTarget.result[i]='使用者已修改';assert.equal(restoreRetainedDraftAlignmentPage({edition:p.rawSHA,page,stored,row:changedTarget}),changedTarget);
});

import reviewed from '../src/reviewed-complete-native-source-groups.json' with {type:'json'};
import {boundedSourceSHA256 as sha} from '../src/bounded-source-sha.mjs';
import {projectRetainedDraftAlignment,projectRetainedDraftAlignmentPage,carryCurrentRetainedDraftAlignmentPage} from '../src/retained-reading-alignment.mjs';
import {readFileSync} from 'node:fs';
async function checkActualNativeWorkspaceCases(cases){
 for(const [id,page,indices,retainedOrdinal] of cases){
  const p=packs.find(x=>x.id===id),pre=projectRetainedDraftAlignment({edition:p.rawSHA,body:p.body}),initial=pre[page-1];
  const native=[...reviewed.pages,...reviewed.sourceShapeVariants].filter(q=>q.edition===p.rawSHA&&q.page===page).flatMap(q=>q.groups).find(g=>JSON.stringify(g.rows.map(m=>m.index))===JSON.stringify(indices)&&g.rows.every(m=>sha(initial.lines[m.index])===m.sourceSHA));
  assert.ok(native,id);assert.ok(initial.retainedReadingAlignment.groups.some(g=>g.indices.includes(retainedOrdinal)),id);
  // Reproduce the actual installed native reader restoring its source-only
  // row(s) for the independently verified complete group (no inferred target).
  const replace=row=>({...row,result:row.result.map((q,i)=>indices.includes(i)?row.lines[i]:q),unresolved:row.unresolved.map((v,i)=>indices.includes(i)?true:v)});
  const stale=replace(initial),old=pre.slice();old[page-1]=stale;assert.throws(()=>exportBodyReceipt(old),/閱讀來源不符/u);
  // Current native owner wins during initial projection, prior exact unrelated
  // retained data is neither erased nor restored over that real owner.
  const blocked=(_p,i)=>indices.includes(i);const planned=projectRetainedDraftAlignmentPage({edition:p.rawSHA,page,row:p.body[page-1],blocked});
  const final=carryCurrentRetainedDraftAlignmentPage({edition:p.rawSHA,page,row:replace(planned),blocked});
  const late=carryCurrentRetainedDraftAlignmentPage({edition:p.rawSHA,page,row:stale,blocked});
  assert.deepEqual(final,late);assert.equal(final.result[retainedOrdinal],final.lines[retainedOrdinal]);assert.equal(final.unresolved[retainedOrdinal],true);
  assert.deepEqual(final.retainedReadingAlignment?.groups??[],initial.retainedReadingAlignment.groups.filter(g=>g.indices.every(i=>!indices.includes(i))));
  const body=pre.slice();body[page-1]=final;const count=readRetainedReadingCoverage({edition:p.rawSHA,body});assert.equal(count.groups,readRetainedReadingCoverage({edition:p.rawSHA,body:pre}).groups-1);
  const file=new File([new Uint8Array([7])],id+'.pdf',{type:'application/pdf'}),blob=await makeWorkspace([{file,sections:body,imageSections:p.images,glossary:''}],'','auto'),saved=(await readWorkspace(blob)).jobs[0];
  assert.deepEqual(saved.sections,exportBodyReceipt(body));assert.deepEqual(saved.sections[page-1].result,final.result);assert.deepEqual(saved.sections[page-1].unresolved,final.unresolved);assert.equal(saved.sections.some(q=>Object.hasOwn(q,'retainedReadingAlignment')),false);
  const forged=structuredClone(initial);forged.retainedReadingAlignment.groups[0].sourceSHA='0'.repeat(64);const invalid=carryCurrentRetainedDraftAlignmentPage({edition:p.rawSHA,page,row:forged,blocked}),bad=pre.slice();bad[page-1]=invalid;assert.equal(invalid,forged);assert.throws(()=>exportBodyReceipt(bad),/閱讀來源不符/u);
 }
}
test('actual Yale and Arizona PECVD native group ownership supersedes stale retained reading before workspace export',async()=>{
 await checkActualNativeWorkspaceCases([['yale-kla-p7',4,[16,17],16],['amat-p5000-arizona-pecvd',3,[2],2]]);
 const app=readFileSync(new URL('../src/app.mjs',import.meta.url),'utf8');const at=app.indexOf('const nativeGroups=installedGroupEdition&&reviewedGroupPlan.canPrepareNativeGroup(s.p)?'),end=app.indexOf('if(!specialPlan.current()||plans.some(x=>!x))',at);assert.ok(at>=0&&end>at);const block=app.slice(at,end);assert.match(block,/projectRetainedDraftAlignmentPage\(\{edition:doc\.fileDigest,page:i\+1,row:prior\.body\[i\],blocked:[\s\S]+?grouped\.has\(k\)/u);assert.match(block,/carryCurrentRetainedDraftAlignmentPage\(\{edition:doc\.fileDigest,page:i\+1,row:/u);
});
test('actual Foamtec-34 two separate native group owners do not retain superseded markers in workspace',async()=>{
 await checkActualNativeWorkspaceCases([['foamtec-34',6,[8,9],9],['foamtec-34',5,[14],14]]);
});
import {projectRequiredTerminology} from '../src/required-chamber-terminology.mjs';
test('actual Foamtec-20 approved current company terminology supersedes stale retained target marker without discarding the new reading',async()=>{
 const p=packs.find(x=>x.id==='foamtec-20'),page=2,ordinal=15,body=projectRetainedDraftAlignment({edition:p.rawSHA,body:p.body}),initial=body[page-1];
 const group=initial.retainedReadingAlignment.groups.find(g=>g.indices.includes(ordinal));assert.ok(group);assert.equal(initial.lines[ordinal],'Fig 2: Foamtec International products in small container of DI water');
 const source=initial.lines[ordinal],oldTarget=initial.result[ordinal],target=projectRequiredTerminology(source,oldTarget,null,{retainHeldReading:true});
 assert.equal(target,'圖 2：放在盛有去離子水的小容器中的豐美國際產品。 水');assert.notEqual(target,oldTarget);assert.equal(sha(oldTarget),group.targetSHA);
 const stale={...initial,result:initial.result.map((v,i)=>i===ordinal?target:v)},before=body.slice();before[page-1]=stale;assert.throws(()=>exportBodyReceipt(before),/閱讀來源不符/u);
 const live=carryCurrentRetainedDraftAlignmentPage({edition:p.rawSHA,page,row:stale});assert.deepEqual(live.lines,stale.lines);assert.deepEqual(live.result,stale.result);assert.deepEqual(live.unresolved,stale.unresolved);assert.equal(live.result[ordinal],target);
 assert.deepEqual(live.retainedReadingAlignment?.groups??[],initial.retainedReadingAlignment.groups.filter(g=>!g.indices.includes(ordinal)));body[page-1]=live;
 assert.equal(readRetainedReadingCoverage({edition:p.rawSHA,body}).groups,5);const file=new File([new Uint8Array([7])],'foamtec-20.pdf',{type:'application/pdf'}),saved=(await readWorkspace(await makeWorkspace([{file,sections:body,imageSections:p.images,glossary:''}],'','auto'))).jobs[0];
 assert.equal(saved.sections[page-1].result[ordinal],target);assert.deepEqual(saved.sections,exportBodyReceipt(body));assert.equal(saved.sections.some(q=>Object.hasOwn(q,'retainedReadingAlignment')),false);
 const imported=await import('../src/retained-reading-alignment.mjs');const restored=imported.restoreRetainedDraftAlignmentPage({edition:p.rawSHA,page,stored:saved.sections[page-1],row:saved.sections[page-1]});assert.equal(restored.result[ordinal],target);assert.ok(!restored.retainedReadingAlignment?.groups.some(g=>g.indices.includes(ordinal)));
});

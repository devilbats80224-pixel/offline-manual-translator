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
  const c=readRetainedReadingCoverage({edition:p.rawSHA,body});assert.ok(c.members>0,id);
  assert.throws(()=>readReceipt(body),/段落對不上/u);
  // Byte-accurate header/reading round trip; synthetic one-byte file only
  // here, never interpreted or asserted as the canonical source PDF.
  const source=new File([new Uint8Array([7])],'source.pdf',{type:'application/pdf'});
  const blob=await makeWorkspace([{file:source,sections:body,imageSections:r.images,glossary:''}],'','auto'),restored=await readWorkspace(blob);
  const saved=restored.jobs[0].sections,plain=exportBodyReceipt(body);
  assert.deepEqual(saved,plain);assert.equal(saved.some(x=>Object.hasOwn(x,'retainedReadingAlignment')),false);
  for(let i=0;i<body.length;i++){assert.deepEqual(saved[i].lines,body[i].lines);assert.deepEqual(saved[i].result,body[i].result);assert.deepEqual(saved[i].unresolved,body[i].unresolved);}
  assert.deepEqual(packRepeat(body,r.images).body,plain.map(({lines,...x})=>x));
  assert.equal(new Uint8Array(await restored.jobs[0].file.arrayBuffer())[0],7);
  const forged=structuredClone(body),q=forged.find(x=>x.retainedReadingAlignment);q.retainedReadingAlignment.groups[0].sourceSHA='0'.repeat(64);
  assert.throws(()=>exportBodyReceipt(forged),/閱讀來源不符/u);
 }
});

test('workspace source-only group rebind is exact only and cannot restore changed source, resolved current row or overridden owner',async()=>{
 const {restoreRetainedDraftAlignmentPage}=await import('../src/retained-reading-alignment.mjs'),p=packs.find(x=>x.id==='uic-kla-p7'),r=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe}),page=r.body.findIndex(x=>x.retainedReadingAlignment)+1,live=r.body[page-1],stored=exportBodyReceipt(r.body)[page-1],i=live.retainedReadingAlignment.groups[0].indices[0];
 const current=structuredClone(stored);current.result[i]=current.lines[i];
 const restored=restoreRetainedDraftAlignmentPage({edition:p.rawSHA,page,stored,row:current});assert.equal(restored.result[i],stored.result[i]);assert.equal(restored.unresolved[i],true);assert.ok(restored.retainedReadingAlignment);
 assert.equal(restoreRetainedDraftAlignmentPage({edition:p.rawSHA,page,stored,row:current,blocked:(_p,k)=>k===i}),current);
 const resolved=structuredClone(current);resolved.unresolved[i]=false;assert.equal(restoreRetainedDraftAlignmentPage({edition:p.rawSHA,page,stored,row:resolved}),resolved);
 const changed=structuredClone(current);changed.lines[i]+=' changed';assert.equal(restoreRetainedDraftAlignmentPage({edition:p.rawSHA,page,stored,row:changed}),changed);
 const changedTarget=structuredClone(current);changedTarget.result[i]='使用者已修改';assert.equal(restoreRetainedDraftAlignmentPage({edition:p.rawSHA,page,stored,row:changedTarget}),changedTarget);
});

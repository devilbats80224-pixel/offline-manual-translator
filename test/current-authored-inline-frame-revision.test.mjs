import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import {createHash} from 'node:crypto';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import manifest from '../src/public-draft-first-preview-manifest.json' with {type:'json'};
import {readEarlyBundledDraft,readBundledCompletedVisualFrame} from '../src/reviewed-results-pack.mjs';
import {readRetainedSearchablePage} from '../src/retained-searchable-archive.mjs';
import {bindCoreDraftRecipe} from '../scripts/core-draft-catalog-pack.mjs';
const H=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
import {currentAuthoredInlineFrameRevisions as scopes,currentAuthoredInlineSourceScope,retiredAuthoredInlineVisualFrame} from '../src/current-authored-inline-frame-revision.mjs';
for(const edition of new Set(scopes.map(x=>x.edition)))test('exact rejected authored source bitmap is not current; approved source reading retained '+edition.slice(0,8),async()=>{
 const pack=packs.find(p=>p.rawSHA===edition),selected=scopes.filter(x=>x.edition===edition),frames=JSON.parse(fs.readFileSync(new URL('../src/'+manifest.shards.find(x=>x.edition===edition).file,import.meta.url)));
 const draft=readEarlyBundledDraft({sha:pack.rawSHA,bytes:pack.rawBytes,recipe:pack.recipe});assert.ok(draft);
 for(const scope of selected){
  const old=frames.find(f=>f.page===scope.page),q=readRetainedSearchablePage(pack,scope.page);assert.equal(H(old),scope.frameSHA);assert.equal(q.proofSHA,scope.proofSHA);assert.equal(old.afterSHA,scope.afterSHA);assert.ok(currentAuthoredInlineSourceScope(pack,scope.page));assert.ok(retiredAuthoredInlineVisualFrame(old,pack,H(old)));
  for(const delta of [{afterSHA:'a'.repeat(64)},{beforeSHA:'a'.repeat(64)},{bodySHA:'a'.repeat(64)},{imageSHA:'a'.repeat(64)},{retainedSearchableProofSHA:'a'.repeat(64)},{sourceOnly:false},{paintAuthority:true}])assert.equal(retiredAuthoredInlineVisualFrame({...old,...delta},pack),false);
  assert.equal(retiredAuthoredInlineVisualFrame(old,{...pack,rawSHA:'a'.repeat(64)}),false);assert.equal(retiredAuthoredInlineVisualFrame(old,pack,'a'.repeat(64)),false);
  assert.equal(draft.completedFramePages.includes(scope.page),false);assert.equal(await readBundledCompletedVisualFrame(draft,scope.page,{current:()=>true,body:draft.body[scope.page-1],image:draft.images[scope.page-1]}),null);
  assert.deepEqual(draft.body[scope.page-1].result,q.body.result);assert.deepEqual(draft.images[scope.page-1].result,q.images.result);
 }
 const unaffected=frames.filter(f=>!selected.some(x=>x.page===f.page));assert.ok(unaffected.length);
 assert.ok(unaffected.every(f=>draft.completedFramePages.includes(f.page)));
 const out=bindCoreDraftRecipe({packs:[pack],frames,manifest:{rows:[{id:pack.id,sha256:pack.rawSHA,bytes:pack.rawBytes,pages:pack.pages}]},recipe:'b'.repeat(64)});
 assert.deepEqual(out.frames.map(f=>f.page),unaffected.map(f=>f.page));
});

test('Fo12 complete approved heater cover reading remains; exact visually rejected archived FTPEN emphasis is not current paint',async()=>{
 const pack=packs.find(p=>p.id==='foamtec-12'),q=readRetainedSearchablePage(pack,1),draft=readEarlyBundledDraft({sha:pack.rawSHA,bytes:pack.rawBytes,recipe:pack.recipe});
 assert.ok(q);assert.equal(q.record.beforeSHA,'69ec0a5459a53814beb76582999ab133ec03436219297f267c467a2f3b3d28cb');assert.equal(q.record.afterSHA,'63da170727a8bce493742e2a3366d54f2b8a79c50a829424af764147ef860a88');
 assert.equal(draft.completedFramePages.includes(1),false);assert.deepEqual(draft.body[0].result,q.body.result);assert.deepEqual(draft.images[0].result,q.images.result);assert.ok(draft.completedFramePages.includes(2));
});

test('Fo03p8 and Fo29p6 retain approved authored semantic reading but retire only exact visually misplaced old bitmap',()=>{
 for(const [id,page,after] of [['foamtec-03',8,'2617d9f7ab6392256444376ff035c49b97162c87f71d342f97d8c10eda0dabc8'],['foamtec-29',6,'bd1c929a4ab552966ef1cab74c38e6331c7a984e90da902a04f5b2b5c1cea1a5']]){
  const pack=packs.find(p=>p.id===id),q=readRetainedSearchablePage(pack,page),draft=readEarlyBundledDraft({sha:pack.rawSHA,bytes:pack.rawBytes,recipe:pack.recipe});
  assert.equal(q.record.afterSHA,after);assert.ok(currentAuthoredInlineSourceScope(pack,page));assert.equal(draft.completedFramePages.includes(page),false);assert.deepEqual(draft.body[page-1].result,q.body.result);assert.deepEqual(draft.images[page-1].result,q.images.result);
 }
});

test('Fo19p6 exact old misplaced real URI underline does not become current bitmap; all approved body and image reading retained',()=>{
 const pack=packs.find(p=>p.id==='foamtec-19'),page=6,q=readRetainedSearchablePage(pack,page),draft=readEarlyBundledDraft({sha:pack.rawSHA,bytes:pack.rawBytes,recipe:pack.recipe});
 assert.equal(q.record.afterSHA,'872f885ce948bc1ba353d430f12a08f11ed11372cbe39d4656762c5a0df251a6');assert.ok(currentAuthoredInlineSourceScope(pack,page));assert.equal(draft.completedFramePages.includes(page),false);assert.deepEqual(draft.body[page-1].result,q.body.result);assert.deepEqual(draft.images[page-1].result,q.images.result);
});

test('Fo27 p2 exact mounted and reopened historical SKU underline defect retires only that old bitmap, never its approved reading',async()=>{
 const pack=packs.find(p=>p.id==='foamtec-27'),page=2,q=readRetainedSearchablePage(pack,page),draft=readEarlyBundledDraft({sha:pack.rawSHA,bytes:pack.rawBytes,recipe:pack.recipe});
 assert.equal(q.record.beforeSHA,'bd5a0e862a78345959c763ff7479d528b65ca16ea1fe20b641ae745763f268ad');assert.equal(q.record.afterSHA,'096e0c85d83f2bf61ccaa82d973cf8a183f4bdee3990fa53a97cfe247571760c');
 assert.ok(currentAuthoredInlineSourceScope(pack,page));assert.equal(draft.completedFramePages.includes(page),false);
 assert.equal(await readBundledCompletedVisualFrame(draft,page,{current:()=>true,body:draft.body[page-1],image:draft.images[page-1]}),null);
 assert.deepEqual(draft.body[page-1].result,q.body.result);assert.deepEqual(draft.images[page-1].result,q.images.result);
 assert.match(draft.body[1].result[8],/HT4536D.*HT4754/u);assert.ok(draft.completedFramePages.includes(1));assert.ok(draft.completedFramePages.includes(3));
});

test('latest independently rejected Fo03 p1 title and Unity p1 BOM frames cannot mask current physical repair',async()=>{
 for(const [id,page,after] of [['foamtec-03',1,'0d37fcf029f16b60510abb7a51f09e49f971fa29b2e9892d14a4c7d39792f94a'],['tel-unity-drm',1,'8d130900861f682b07efe425fa2606de5151d7fe4b0e36250b5d96a6f2d8e2d4']]){
  const pack=packs.find(p=>p.id===id),q=readRetainedSearchablePage(pack,page),draft=readEarlyBundledDraft({sha:pack.rawSHA,bytes:pack.rawBytes,recipe:pack.recipe});
  assert.equal(q.record.afterSHA,after);
  assert.equal(draft.completedFramePages.includes(page),false);
  assert.ok(currentAuthoredInlineSourceScope(pack,page));
  assert.equal(await readBundledCompletedVisualFrame(draft,page,{current:()=>true,body:draft.body[page-1],image:draft.images[page-1]}),null);
  assert.deepEqual(draft.body[page-1].result,q.body.result);assert.deepEqual(draft.images[page-1].result,q.images.result);
  assert.ok(draft.completedFramePages.includes(2));
 }
});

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

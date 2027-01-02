import {currentAuthoredInlineFrameRevisions} from '../src/current-authored-inline-frame-revision.mjs';
import test from 'node:test';import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';import {createHash} from 'node:crypto';
import {readSourcePreviewShards} from '../scripts/source-preview-shards.mjs';import {bindCoreDraftRecipe} from '../scripts/core-draft-catalog-pack.mjs';import {isAuditOnlyRetiredSemanticFrame} from '../scripts/retired-semantic-frame-custody.mjs';import {validateCompletedVisualFrameRecord} from '../src/reviewed-results-pack.mjs';import {readAcceptedPageAssociation} from '../src/reviewed-accepted-page-associations.mjs';
const H=x=>createHash('sha256').update(x).digest('hex');
test('exact retired Fo28 cover remains immutable typed audit evidence and never an active replay',async()=>{
 const packs=JSON.parse(await readFile('src/public-draft-result-pack.json')),manifest=JSON.parse(await readFile('src/public-manual-source-manifest.json')),frames=await readSourcePreviewShards(),pack=packs.find(p=>p.id==='foamtec-28'),record=frames.find(x=>x.edition===pack.rawSHA&&x.page===1),row=record.rows.find(x=>x.rowId===17),recipe='b'.repeat(64);
 assert.equal(H(JSON.stringify(record)),'b42ba6bc477c1b47c425391de9e126bdd21197e03ba50aabe68c30ef6a8be43c');assert.equal(validateCompletedVisualFrameRecord(record,pack),null,'retired source/target cannot be current physical proof');assert.equal(isAuditOnlyRetiredSemanticFrame(record,pack),true);
 const active=bindCoreDraftRecipe({packs,frames,manifest,recipe});assert.equal(active.packs.length,51);assert.equal(active.packs.reduce((n,p)=>n+p.pages,0),384);const frameKey=f=>f.edition+':'+f.schema+':'+f.page,activeKeys=new Set(active.frames.map(frameKey));
 const retired=frames.filter(f=>!activeKeys.has(frameKey(f))).map(f=>[packs.find(p=>p.rawSHA===f.edition).id,f.page,H(JSON.stringify(f))]);
 const semanticRetired=[
 ['foamtec-13',3,'3467860b4111ef6c09e0d33feb171ae3276f37a4457c4356ebbf5f48f3f864a1'],
 ['foamtec-13',4,'bd2f25e05098ea57cd3568f51f8b5ad69afe0cc661550294ddce9957ba07bfea'],
 ['rit-asml',5,'4f790bd866a3460180a21b40c84211071abf6a3bb77f361dc6349ab6827eb1d5'],
 ['uic-kla-p7',1,'d7732364624d1ac0d6994ae5cb26b38818ce22e613a90837473a2e790621bf90'],
 ['uic-kla-p7',2,'17eb47c0ccd7169d3ad9bcbc3d8824a7437f946b301dbcfb5ff069177cb69e51'],
 ['uic-kla-p7',3,'660b84cb6c1bc6a385d68bef4b9de136a2a164e426db95622b64ab925a740d5b'],
 ['uic-kla-p7',4,'25811ce85468ebfa88ff39358aef8ab8608398e8e9c95c8afb16e5346cb4cbc6'],
 ['foamtec-28',1,'b42ba6bc477c1b47c425391de9e126bdd21197e03ba50aabe68c30ef6a8be43c']
 ];const exactAuthored=currentAuthoredInlineFrameRevisions.map(r=>[r.id,r.page,r.frameSHA]);assert.deepEqual(retired.map(JSON.stringify).sort(),[...semanticRetired,...exactAuthored].map(JSON.stringify).sort());assert.equal(active.frames.length,frames.length-retired.length);assert.deepEqual(active.frames.filter(x=>x.edition===pack.rawSHA).map(x=>x.page),[2,3,4,5]);assert.equal(frames.filter(x=>x.edition===pack.rawSHA).length,5);assert.equal(H(JSON.stringify(record)),'b42ba6bc477c1b47c425391de9e126bdd21197e03ba50aabe68c30ef6a8be43c');
 const current=readAcceptedPageAssociation({edition:pack.rawSHA,page:1,kind:'body',source:row.source});assert.equal(current.translation,'作業時間 <1 hour（小時），使用 800 Grit 鑽石研磨墊（Diamond ScrubPAD）、去離子水與 IPA。');assert.notEqual(current.translation,row.translation);assert.equal(current.paintAuthority,false);assert.equal(current.saveAuthority,false);
 for(const wrong of [{...record,afterSHA:'0'.repeat(64)},{...record,beforeSHA:'0'.repeat(64)},{...record,saveAuthority:true},{...record,rows:record.rows.map(r=>r===row?{...row,translation:current.translation}:r)}])assert.equal(isAuditOnlyRetiredSemanticFrame(wrong,pack),false);
 assert.equal(isAuditOnlyRetiredSemanticFrame(record,{...pack,rawBytes:pack.rawBytes+1}),false);assert.equal(isAuditOnlyRetiredSemanticFrame(frames.find(x=>x.edition===pack.rawSHA&&x.page===2),pack),false);
 // Duplicate source record cannot disappear from active transport via retirement.
 assert.throws(()=>bindCoreDraftRecipe({packs,frames:[...frames,record],manifest,recipe}),/unique source frame/);
});

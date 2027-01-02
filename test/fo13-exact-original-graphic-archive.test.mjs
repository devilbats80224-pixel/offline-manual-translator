import test from 'node:test';import assert from 'node:assert/strict';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import * as archive from '../src/reviewed-results-pack.mjs';
import {readExactFo13OriginalGraphicPage} from '../src/fo13-exact-original-graphic-archive.mjs';
import {exportBodyReceipt,exportImageReceipt} from '../src/workspace.mjs';
const p=packs.find(r=>r.id==='foamtec-13');
const prior=()=>archive.readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe});
test('Fo13 unchanged second archive and retired third historical proof retain exact source and readable graphic owners',async()=>{
 const q=prior();assert.deepEqual(q.completedFramePages,[1,2,4,5,6]);
 for(const page of [2]){const i=page-1,body=q.body[i],image=q.images[i],proof=readExactFo13OriginalGraphicPage(p,page);assert.ok(proof);assert.deepEqual(body.lines,p.body[i].lines);assert.deepEqual(body.result,p.body[i].result);
  const f=await archive.readBundledCompletedVisualFrame(q,page,{current:()=>true,body,image});assert.ok(f);assert.equal(f.beforeSHA,proof.record.beforeSHA);assert.equal(f.afterSHA,proof.record.afterSHA);assert.equal(f.graphicRows.length,page===2?6:0);assert.ok(archive.readVerifiedInstalledVisualArchive(f,{page,body,image}));
  assert.ok(proof.record.originalOwners.every(r=>r.changedOutsideKnownRegions===0));assert.deepEqual(proof.record.preservedOriginalUnconfirmedObservations.map(r=>r.literal),page===2?['ye','CH…']:['CH…']);assert.equal(image.unresolved.some(Boolean),false);assert.equal(image.lines.some(x=>x==='CH…'||x==='ye'),false);
  assert.equal(archive.readVerifiedInstalledVisualArchive(f,{page,body,image:structuredClone(image)}),null,'caller copy cannot reacquire custody');
 }
 const p2=q.images[1];assert.deepEqual(p2.lines,['PLASMA','IGNITION','HEAD','TOP','UNIT','BOTTOM']);assert.deepEqual(p2.result,['電漿','點火','頭','上方','單元','下方']);
 const retired=readExactFo13OriginalGraphicPage(p,3);assert.ok(retired);assert.equal(await archive.readBundledCompletedVisualFrame(q,3,{current:()=>true}),null);assert.ok(retired.record.originalOwners.every(o=>o.changedPixels===0));const p3=q.images[2];assert.equal(p3.result[0],'CH…');assert.equal(p3.lines[0],'CH…');assert.ok(readExactFo13OriginalGraphicPage(p,3).record.originalOwners.every(o=>o.changedPixels===0));
});
test('Fo13 genuine ordinary workspace body edit does not rebind other archived page targets or promote unrelated native pages',()=>{
 const q=prior(),sections=structuredClone(p.nativeSkeleton),storedBody=structuredClone(exportBodyReceipt(q.body)),storedImages=structuredClone(exportImageReceipt(q.images)),overrides={body:q.body.map(r=>r.lines.map(()=>null)),images:q.images.map(r=>r.lines.map(()=>null))};storedBody[4].result[8]+='使用者自訂';
 const rows=archive.readCurrentPartialSourceDerivedArchiveWorkspace({prior:q,documentSHA:p.rawSHA,sections,storedBody,storedImages,overrides,blocked:()=>false,current:()=>true});assert.deepEqual(rows.pages,[1,2]);assert.equal(rows.read(2).image,q.images[1]);assert.equal(rows.read(3),null);assert.equal(rows.read(4),null);assert.equal(rows.read(5),null);assert.match(storedBody[4].result[8],/使用者自訂$/);
 const wrong=structuredClone(p);wrong.images[1].result[3]='錯誤';assert.equal(readExactFo13OriginalGraphicPage(wrong,2),null);wrong.images[1]=structuredClone(p.images[1]);wrong.nativeSkeleton[1].units[0].orig='wrong';assert.equal(readExactFo13OriginalGraphicPage(wrong,2),null);
});

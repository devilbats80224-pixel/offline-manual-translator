import test from 'node:test';import assert from 'node:assert/strict';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import {readRetainedSearchablePage} from '../src/retained-searchable-archive.mjs';
const p=packs.find(p=>p.id==='foamtec-03');
test('reuse existing complete page and readable Step 7 with current source photo review',()=>{
 const r=readRetainedSearchablePage(p,3);
 assert.ok(r);assert.equal(r.record.afterSHA,'9d616d6aae1a5cf3b90df76849e62889dc102ac76a8f0249370a4c929584c851');
 assert.equal(r.body.result[r.body.lines.indexOf('Step 7:')],'步驟 7：');
 assert.equal(r.images.imageReview.graphicSourceUnknown,0);
 assert.equal(r.rows.length,r.body.lines.length);assert.equal(r.record.saveAuthority,false);
 const foreign={...p,rawSHA:'f'.repeat(64)};assert.equal(readRetainedSearchablePage(foreign,3),null);
 const changed=structuredClone(p);changed.nativeSkeleton[2].units.find(u=>u.orig==='Step 7:').orig='Step 8:';
 assert.equal(readRetainedSearchablePage(changed,3),null);
});
test('cold bundled actual archive loads the same saved PNG and all selectable rows with no native or Save authority',async()=>{
 const {readEarlyBundledDraft,readBundledCompletedVisualFrame,readVerifiedInstalledVisualArchive}=await import('../src/reviewed-results-pack.mjs');
 const prior=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe});
 assert.ok(prior.completedFramePages.includes(3));const body=prior.body[2],image=prior.images[2];let live=true;
 const f=await readBundledCompletedVisualFrame(prior,3,{body,image,geometry:p.nativeSkeleton[2].view,current:()=>live});
 assert.ok(f?.current());assert.equal(f.afterSHA,'9d616d6aae1a5cf3b90df76849e62889dc102ac76a8f0249370a4c929584c851');assert.equal(f.paintAuthority,false);assert.equal(f.saveAuthority,false);
 assert.equal(f.bodyRows.find(r=>r.source==='Step 7:').translation,'步驟 7：');
 const proof=readVerifiedInstalledVisualArchive(f,{page:3,body,image});assert.ok(proof?.current());assert.equal(proof.bodyMembers.length,body.lines.length);
 live=false;assert.equal(f.current(),false);assert.equal(proof.current(),false);
});
test('both concurrently completed stale-caption pages reopen from the saved actual frames, not the old unresolved receipt',async()=>{
 const {readEarlyBundledDraft,readBundledCompletedVisualFrame,readVerifiedInstalledVisualArchive}=await import('../src/reviewed-results-pack.mjs');
 const cases=[['foamtec-10',7,'2290c4a42f2678c47bd578bbb88b31853bb26873476cd20d9d537fa2130b0e2d'],['foamtec-20',8,'7a95d1766f5d8828b12d18afb83350f537d1c0763d850d46eefb8fb386a178b5']];
 const checked=await Promise.all(cases.map(async([id,figure,expected])=>{const p=packs.find(x=>x.id===id),prior=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe});assert.ok(prior.completedFramePages.includes(4));const body=prior.body[3],image=prior.images[3],frame=await readBundledCompletedVisualFrame(prior,4,{body,image,geometry:p.nativeSkeleton[3].view,current:()=>true});assert.ok(frame?.current());assert.equal(frame.afterSHA,expected);assert.equal(frame.saveAuthority,false);assert.equal(frame.bodyRows.find(r=>r.source==='Fig '+figure+': Pull & twist ScrubDISK® across UltraSOLV® Sponge').translation,'圖 '+figure+'：在 UltraSOLV® 無塵清潔海綿表面拉動並轉動 ScrubDISK® 研磨盤。');assert.ok(readVerifiedInstalledVisualArchive(frame,{page:4,body,image})?.current());return id;}));assert.equal(checked.length,2);
});

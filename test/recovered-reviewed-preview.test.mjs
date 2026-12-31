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
test('four already complete source-photo pages restore actual snapshot in parallel without OCR or source raster equality requirement',async()=>{
 const {readEarlyBundledDraft,readBundledCompletedVisualFrame,readVerifiedInstalledVisualArchive}=await import('../src/reviewed-results-pack.mjs');
 const cases=[['foamtec-06',5,'d39273606cefbd2096d674276e9b0878c31903f6a9f102a8b0a59299326c0fa2'],['foamtec-07',2,'9dd1b6593afcb5b794c83b0ca61b0623dd066950bd886e678093115d35c86f75'],['foamtec-25',8,'4cbd9303c2b422755635f2651205daca2233fec97b57091b3edef83d489b2db0'],['tel-lithius-pm',12,'002d3e770e1484886b2941e9cf89f268eb691565c6f1526fa29ef5e69fe9de60']];
 await Promise.all(cases.map(async([id,page,expected])=>{const p=packs.find(x=>x.id===id),prior=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe}),body=prior.body[page-1],image=prior.images[page-1];assert.ok(prior.completedFramePages.includes(page));assert.equal(image.imageReview.graphicSourceUnknown,0);const f=await readBundledCompletedVisualFrame(prior,page,{body,image,geometry:p.nativeSkeleton[page-1].view,current:()=>true});assert.ok(f?.current());assert.equal(f.afterSHA,expected);const proof=readVerifiedInstalledVisualArchive(f,{page,body,image});assert.ok(proof?.current());assert.equal(proof.bodyMembers.length,body.lines.length);assert.equal(proof.paintAuthority,false);assert.equal(proof.saveAuthority,false);const changed=structuredClone(p);changed.nativeSkeleton[page-1].units[0].orig+=' changed';assert.equal(readRetainedSearchablePage(changed,page),null);const altered=structuredClone(image);altered.imageReview.graphicSourceUnknown=1;assert.equal(readVerifiedInstalledVisualArchive(f,{page,body,image:altered}),null);}));
});
test('three owner-local repairs reopen exact corrected snapshots without rerendering unrelated content',async()=>{
 const {readEarlyBundledDraft,readBundledCompletedVisualFrame,readVerifiedInstalledVisualArchive}=await import('../src/reviewed-results-pack.mjs');
 const cases=[['tel-unity-drm',3,'66a30e5623c192801d7cd74530acdb1a5d77c085ac9ad50db171d333046f8d72',7,/HT4580D-10/],['foamtec-01',8,'0414f8857604146d5c8bb30ce6c3f0b59c53ad1208246657c4156b5658577145',7,/烘烤 4 至 6 小時/],['foamtec-03',2,'5e9eefe337303435fba9141b88a9064b0571e6ddd68e3aab582c1698914885d6',8,/HT9423 CushionPAD/]];
 await Promise.all(cases.map(async([id,page,expected,i,witness])=>{const p=packs.find(x=>x.id===id),prior=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe}),body=prior.body[page-1],image=prior.images[page-1];assert.ok(prior.completedFramePages.includes(page));assert.match(body.result[i],witness);const f=await readBundledCompletedVisualFrame(prior,page,{body,image,geometry:p.nativeSkeleton[page-1].view,current:()=>true});assert.ok(f?.current());assert.equal(f.afterSHA,expected);const proof=readVerifiedInstalledVisualArchive(f,{page,body,image});assert.ok(proof?.current());assert.equal(proof.bodyMembers.length,body.lines.length);assert.equal(proof.paintAuthority,false);assert.equal(proof.saveAuthority,false);const changed=structuredClone(p);changed.nativeSkeleton[page-1].units[i].orig+=' changed';assert.equal(readRetainedSearchablePage(changed,page),null);body.result[i]='異常';assert.equal(proof.current(),false);}));
});
test('split-source Step 11 and figure captions use localized complete snapshots, retaining all actual source owners',async()=>{
 const {readEarlyBundledDraft,readBundledCompletedVisualFrame,readVerifiedInstalledVisualArchive}=await import('../src/reviewed-results-pack.mjs');
 await Promise.all([['foamtec-18',5,'239aa4db70bcc98cac15bfa1da66444f78b0a291e2ff9c592559c291fd6a6b14',14,/備用零件/],['foamtec-20',5,'aa98f60b1a5a5ad0d6a3952dfe00c4d48982e94b3cfd8ac07abdbf4adf98b8a0',13,/ESC 背面/]].map(async([id,page,expected,i,witness])=>{const p=packs.find(x=>x.id===id),prior=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe}),body=prior.body[page-1],image=prior.images[page-1];assert.ok(prior.completedFramePages.includes(page));assert.match(body.result[i],witness);const f=await readBundledCompletedVisualFrame(prior,page,{body,image,geometry:p.nativeSkeleton[page-1].view,current:()=>true});assert.ok(f?.current());assert.equal(f.afterSHA,expected);const proof=readVerifiedInstalledVisualArchive(f,{page,body,image});assert.ok(proof?.current());assert.equal(proof.bodyMembers.length,body.lines.length);assert.equal(proof.paintAuthority,false);assert.equal(proof.saveAuthority,false);const changed=structuredClone(p);changed.nativeSkeleton[page-1].units[i].orig+=' changed';assert.equal(readRetainedSearchablePage(changed,page),null);body.result[i]='異常';assert.equal(proof.current(),false);}));
});
test('actually clipped final caption fragment has no independent reading and does not block the complete existing caption',async()=>{
 const {readEarlyBundledDraft,readBundledCompletedVisualFrame,readVerifiedInstalledVisualArchive}=await import('../src/reviewed-results-pack.mjs');
 const p=packs.find(p=>p.id==='foamtec-22'),page=7,prior=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe}),body=prior.body[page-1],image=prior.images[page-1];assert.ok(prior.completedFramePages.includes(page));assert.equal(body.lines[14],'l t');assert.match(body.result[13],/泵浦板孔洞/);const f=await readBundledCompletedVisualFrame(prior,page,{body,image,geometry:p.nativeSkeleton[page-1].view,current:()=>true});assert.ok(f?.current());assert.equal(f.afterSHA,'f462e6b63a871d15b32d24a2f9a0743ec8cc0a53c62aade548a7b2870c1683c7');const proof=readVerifiedInstalledVisualArchive(f,{page,body,image});assert.ok(proof?.current());assert.equal(proof.bodyMembers.length,14);assert.deepEqual(proof.evidence.concealedBodyOrdinals,[14]);assert.equal(f.bodyRows.some(r=>r.memberOrdinals.includes(14)),false);assert.equal(proof.saveAuthority,false);const changed=structuredClone(p);changed.nativeSkeleton[page-1].units[14].orig='fully readable label';assert.equal(readRetainedSearchablePage(changed,page),null);
});

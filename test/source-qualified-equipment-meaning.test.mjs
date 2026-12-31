import test from 'node:test';
import assert from 'node:assert/strict';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import {projectRequiredTerminology} from '../src/required-chamber-terminology.mjs';
const fixture=(id,page,ordinal)=>{const p=packs.find(x=>x.id===id),b=p.body[page-1];return [b.lines[ordinal],b.result[ordinal],{nativePageLines:p.nativeSkeleton[page-1].units.map(x=>x.orig)}]};
test('maintenance meaning follows the actual source rather than unrelated literal senses',()=>{
 for(const [id,p,n,want] of [['foamtec-07',14,10,'圖 45：擦拭整個冷卻環'],['foamtec-29',1,23,'微粒減少－表現改善'],['tel-lithius-pm',1,6,'消除纖維異常並降低揮發性有機化合物（VOC）濃度']]){
 const [s,t,context]=fixture(id,p,n);
 assert.equal(projectRequiredTerminology(s,t,null,context),want,s);
 assert.equal(projectRequiredTerminology(s,want,null,context),want);
 assert.equal(projectRequiredTerminology(s,t,{userKeys:new Set([n===10?'cool ring':n===23?'particles':'VOC'])},context),t);
 }
});
import {readRecoveredReviewedPreviewPage} from '../src/recovered-reviewed-preview.mjs';
import {readEarlyBundledDraft,readBundledCompletedVisualFrame,readVerifiedInstalledVisualArchive} from '../src/reviewed-results-pack.mjs';
test('cool-ring caption is corrected in real archive while the cropped badge and original numbers stay on the untouched photo',async()=>{
 const p=packs.find(x=>x.id==='foamtec-07'),page=14,q=readRecoveredReviewedPreviewPage(p,page);assert.ok(q);
 assert.equal(q.body.result[10],'圖 45：擦拭整個冷卻環');
 assert.deepEqual(q.record.retainedPartialIdentifier.retainedLiterals,['…NDOR','299']);
 assert.equal(q.images.imageReview.labels,0);
 assert.ok(q.record.cameraLiteralClosure.photos.every(x=>x.changedPixels===0));
 const prior=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe}),body=prior.body[page-1],image=prior.images[page-1],f=await readBundledCompletedVisualFrame(prior,page,{body,image,geometry:p.nativeSkeleton[page-1].view,current:()=>true});
 assert.ok(f?.current());assert.equal(f.afterSHA,'09841bf5dd2a038bc2bc69f793f6db8d71fa2827ea9f95b328fc2bf90616121f');assert.ok(readVerifiedInstalledVisualArchive(f,{page,body,image}));
 const bad=structuredClone(p);bad.images[page-1].lines[1]='300';assert.equal(readRecoveredReviewedPreviewPage(bad,page),null);
});
test('equipment identifier in chamber model field preserves exact original model spelling',()=>{
 const [s,t,ctx]=fixture('foamtec-29',1,9);
 assert.equal(projectRequiredTerminology(s,t,null,ctx),'LAM 9400');
 assert.equal(projectRequiredTerminology(s,t,{userKeys:new Set(['LAM'])},ctx),t);
});
test('LAM cover keeps both actual FEB dates and original model, without creating a translated date or losing any logo reading',async()=>{
 const p=packs.find(x=>x.id==='foamtec-29'),page=1,q=readRecoveredReviewedPreviewPage(p,page);assert.ok(q);assert.equal(q.body.result[9],'LAM 9400');assert.equal(q.body.result[23],'微粒減少－表現改善');assert.equal(q.images.imageReview.labels,3);assert.deepEqual(q.record.retainedGraphicCamera.marks.map(m=>m.literal),['FEB 28 2007','FEB 28 2007']);assert.ok(q.record.retainedGraphicCamera.marks.every(m=>m.sourceStampRGBASHA===m.afterStampRGBASHA&&m.sourcePhotoRGBASHA===m.afterPhotoRGBASHA));assert.ok(!q.images.lines.some(x=>/FEG|FEB/u.test(x)));
 const prior=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe}),body=prior.body[page-1],image=prior.images[page-1],f=await readBundledCompletedVisualFrame(prior,page,{body,image,geometry:p.nativeSkeleton[page-1].view,current:()=>true});assert.ok(f?.current());assert.equal(f.afterSHA,'afa703e00f6a43a7a4545604c370a81ae306217915799223c63b82abc430a2e0');assert.ok(readVerifiedInstalledVisualArchive(f,{page,body,image}));assert.equal(f.graphicRows.length,3);
 const bad=structuredClone(p);bad.images[0].lines[0]='FEB 28 2008';assert.equal(readRecoveredReviewedPreviewPage(bad,1),null);
});
test('an already visible e-chuck caption spanning three actual source rows is reused without redrawing or teaching a detached fragment',async()=>{
 const p=packs.find(x=>x.id==='foamtec-26'),page=5,q=readRecoveredReviewedPreviewPage(p,page);assert.ok(q);assert.deepEqual(q.record.splitCaptionClosure.members,[14,15,16]);assert.ok(q.record.cameraLiteralClosure.photos.every(x=>x.changedPixels===0));
 const prior=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe}),body=prior.body[page-1],image=prior.images[page-1],f=await readBundledCompletedVisualFrame(prior,page,{body,image,geometry:p.nativeSkeleton[page-1].view,current:()=>true});assert.ok(f?.current());assert.equal(f.afterSHA,'93446d8a02aea42f39e709f5b75aefea5bdefc49fc22f945a214dd1a180c7c03');assert.ok(readVerifiedInstalledVisualArchive(f,{page,body,image}));
 const bad=structuredClone(p);bad.nativeSkeleton[page-1].units[16].orig='screw';assert.equal(readRecoveredReviewedPreviewPage(bad,page),null);
});
test('machine summary fields describe the equipment, not hand tools',()=>{
 for(const [n,want]of [[9,'機台：'],[13,'機台零件：']]){
 const [s,t,ctx]=fixture('tel-lithius-pm',1,n);assert.equal(projectRequiredTerminology(s,t,null,ctx),want);
 }
});
test('source-bound Lithius cover wordmark receives three adjacent readings without altering the original logo or equipment photos',async()=>{
 const p=packs.find(x=>x.id==='tel-lithius-pm'),page=1,q=readRecoveredReviewedPreviewPage(p,page);assert.ok(q);assert.equal(q.body.result[9],'機台：');assert.equal(q.body.result[13],'機台零件：');assert.match(q.body.result[6],/VOC.*濃度/);
 assert.equal(q.record.localGraphicReview.schema,'actual-source-bound-adjacent-wordmark-insert-v1');assert.equal(q.images.imageReview.labels,3);assert.equal(q.record.graphics.length,3);assert.ok(q.record.graphics.every(r=>r.insertedFromBlank&&r.originalCropSHA===r.priorCropSHA&&r.priorCropSHA!==r.afterCropSHA));assert.ok(q.record.localGraphicReview.insertedWordmark.preservedOwners.every(o=>o.sourcePhotoRGBASHA===o.afterPhotoRGBASHA));
 const prior=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe}),body=prior.body[page-1],image=prior.images[page-1],f=await readBundledCompletedVisualFrame(prior,page,{body,image,geometry:p.nativeSkeleton[page-1].view,current:()=>true});assert.ok(f?.current());assert.equal(f.afterSHA,'f8e3a343e8596c3be93c0909d4ff703a95bdb0806ee38f5db80b833575e9aebf');assert.ok(readVerifiedInstalledVisualArchive(f,{page,body,image}));assert.equal(f.graphicRows.length,3);
 const bad=structuredClone(p);bad.images[0].lines[0]='other logo';assert.equal(readRecoveredReviewedPreviewPage(bad,1),null);
});
import {validateRetainedCameraFragments} from '../src/retained-camera-literals.mjs';
import cameraSources from '../src/current-photo-source-reading-a1-third.json' with {type:'json'};
test('Fo29 partial actual camera stamps do not become operating text; native row and crowded caption remain readable',async()=>{
 const p=packs.find(x=>x.id==='foamtec-29'),page=9,actual=readRecoveredReviewedPreviewPage(p,page);assert.ok(actual);
 const q=actual.record,source=cameraSources.entries.find(v=>v.edition===q.edition&&v.page===page),camera=q.cameraLiteralClosure,args={q,source,oldImage:p.images[page-1],camera};
 assert.equal(validateRetainedCameraFragments(args),true);assert.deepEqual(actual.images.lines,['MAR 1 2007']);assert.equal(q.retainedCameraFragments.fragments.length,3);assert.ok(q.retainedCameraFragments.fragments.every(x=>x.automaticStore===false));assert.ok(q.localCorrection.proof.changes.some(x=>x.ordinal===7)&&q.localCorrection.proof.changes.some(x=>x.ordinal===11));assert.equal(q.localCorrection.proof.pixelsOutsideOwnersChanged,0);
 for(const mutate of [v=>v.fragments[0].visibleDateFragment='RESET',v=>v.fragments[0].ocrFragment='X',v=>v.fragments[0].assetSHA='f'.repeat(64),v=>v.fragments[0].afterStampRGBASHA='f'.repeat(64)]){const bad=structuredClone(q);mutate(bad.retainedCameraFragments);assert.equal(validateRetainedCameraFragments({...args,q:bad}),false);}
 const changed=structuredClone(p);changed.images[page-1].lines[1]='RESET';assert.equal(readRecoveredReviewedPreviewPage(changed,page),null);
 const prior=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe}),body=prior.body[page-1],image=prior.images[page-1],f=await readBundledCompletedVisualFrame(prior,page,{body,image,geometry:p.nativeSkeleton[page-1].view,current:()=>true});assert.ok(f?.current());assert.equal(f.afterSHA,'1a2baa42a9cdb4fb69e69768a7b6e569c379d80e900919f8d56e25fbe3193172');assert.ok(readVerifiedInstalledVisualArchive(f,{page,body,image}));assert.equal(f.graphicRows.length,0);
});
test('Lithius page 5 reuses the complete native safety note and two actually inspected untouched photographs',async()=>{
 const p=packs.find(x=>x.id==='tel-lithius-pm'),page=5,q=readRecoveredReviewedPreviewPage(p,page);assert.ok(q);assert.match(q.body.result[10],/過量 VOC.*鏡頭.*良率/);assert.equal(q.images.imageReview.labels,0);assert.ok(q.record.cameraLiteralClosure.photos.every(x=>x.changedPixels===0&&x.sourceCropRGBASHA===x.afterCropRGBASHA));assert.equal(q.record.cameraLiteralClosure.photos.length,2);
 const prior=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe}),body=prior.body[page-1],image=prior.images[page-1],f=await readBundledCompletedVisualFrame(prior,page,{body,image,geometry:p.nativeSkeleton[page-1].view,current:()=>true});assert.ok(f?.current());assert.equal(f.afterSHA,'c44c05fc7e62a6eea73ef1f8883caa4359a6ecca396c2ef78d84875feb48a11a');assert.ok(readVerifiedInstalledVisualArchive(f,{page,body,image}));assert.equal(f.bodyRows.length,15);
 const bad=structuredClone(p);bad.images[page-1].lines[0]='new independent text';assert.equal(readRecoveredReviewedPreviewPage(bad,page),null);
});
test('Unity cover reuses separately catalogued actual logo and restores missing linked consumable without guessing source art',async()=>{
 const p=packs.find(x=>x.id==='tel-unity-drm'),page=1,q=readRecoveredReviewedPreviewPage(p,page);assert.ok(q);assert.equal(q.record.localGraphicReview.additionalWordmarkReuse.preservedOwners.length,1);assert.equal(q.record.graphics.length,3);assert.ok(q.record.graphics.every(v=>v.priorCropSHA===v.afterCropSHA&&v.priorCropSHA!==v.originalCropSHA));
 assert.match(q.body.result[19],/HT4754.*無塵清潔海綿/);assert.equal(q.body.result[2],q.body.lines[2]);assert.equal(q.image?.imageReview?.unplaced??q.images.imageReview.unplaced,0);
 const prior=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe}),body=prior.body[page-1],image=prior.images[page-1],f=await readBundledCompletedVisualFrame(prior,page,{body,image,geometry:p.nativeSkeleton[page-1].view,current:()=>true});assert.ok(f?.current());assert.equal(f.afterSHA,'8d130900861f682b07efe425fa2606de5151d7fe4b0e36250b5d96a6f2d8e2d4');assert.ok(readVerifiedInstalledVisualArchive(f,{page,body,image}));assert.equal(f.graphicRows.length,3);
 const bad=structuredClone(p);bad.images[page-1].lines[0]='other artwork';assert.equal(readRecoveredReviewedPreviewPage(bad,page),null);
});
test('WXP cover resolves both physical buffer components, not a proper name or geographical region',()=>{
 const [s,t,context]=fixture('foamtec-19',1,13),want='緩衝模組上蓋與緩衝模組區域';
 assert.equal(projectRequiredTerminology(s,t,null,context),want);
 assert.equal(projectRequiredTerminology(s,'Buffer 上蓋及緩衝區域',null,context),'Buffer 上蓋及緩衝區域');
 assert.equal(projectRequiredTerminology(s,t,null,{nativePageLines:[s,'Person name']}),t);
 assert.equal(projectRequiredTerminology(s,t,{userKeys:new Set(['buffer'])},context),t);
});
test('WXP original cover retains photo and red safety note while correcting the component and readable old/new comparison',async()=>{
 const p=packs.find(x=>x.id==='foamtec-19'),page=1,q=readRecoveredReviewedPreviewPage(p,page);assert.ok(q);
 assert.equal(q.body.result[13],'緩衝模組上蓋與緩衝模組區域');assert.match(q.body.result[20],/H2O2.*高壓電弧.*PPE.*危險化學煙霧.*財物損害/u);assert.equal(q.rows.find(r=>r.rowId===20).boxes.length,4);assert.equal(q.record.localCorrection.proof.groupChanges[0].memberOrdinals.length,3);
 assert.match(q.body.result[25],/HT5790S-25.*高纖無塵布/u);assert.ok(q.record.graphics.every(v=>v.priorCropSHA===v.afterCropSHA&&v.priorCropSHA!==v.originalCropSHA));assert.equal(q.record.localCorrection.proof.pixelsOutsideOwnersChanged,0);
 const prior=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe}),body=prior.body[page-1],image=prior.images[page-1],f=await readBundledCompletedVisualFrame(prior,page,{body,image,geometry:p.nativeSkeleton[page-1].view,current:()=>true});assert.ok(f?.current());assert.equal(f.afterSHA,'1af8dd109dd49a866a0e140eab9819a9236d8c0262a4a3d0ce4980ec6c8c6203');assert.ok(readVerifiedInstalledVisualArchive(f,{page,body,image}));assert.equal(f.graphicRows.length,3);
});
test('wet-strip cover restores all physical consumable rows and keeps camera times as source metadata only',async()=>{
 const p=packs.find(x=>x.id==='foamtec-34'),page=1,q=readRecoveredReviewedPreviewPage(p,page);assert.ok(q);
 const {validateRecoveredPreservedPhotoMetadata}=await import('../src/reviewed-adjacent-graphic-label.mjs'),{default:sources}=await import('../src/current-photo-source-reading-a1-third.json',{with:{type:'json'}}),g=q.record.localGraphicReview,s=sources.entries.find(x=>x.edition===p.rawSHA&&x.page===page);
 const photos=g.preservedPhotoOwners.map(x=>x.framePhotoBox),regions=q.record.localCorrection.proof.changes.map(x=>x.region),args={q:q.record,source:s,photos,regions};assert.equal(validateRecoveredPreservedPhotoMetadata(args),true);
 assert.equal(q.rows.find(x=>x.rowId===16).boxes.length,5);for(const n of [16,17,18,19,20])assert.ok(q.rows.find(x=>x.rowId===n)?.boxes?.length);
 assert.deepEqual(g.preservedCameraTimes.map(x=>x.literal),['3:15PM','8:43PM']);assert.equal(q.images.lines.some(x=>/PM$/u.test(x)),false);
 for(const alter of [v=>v.preservedCameraTimes[0].literal='4:15PM',v=>v.preservedCameraTimes[0].visibleDateFragment='2027',v=>v.preservedCameraTimes[0].automaticStore=true,v=>v.preservedPhotoOwners[0].afterPhotoRGBASHA='0'.repeat(64)]){const bad=structuredClone(q.record);alter(bad.localGraphicReview);assert.equal(validateRecoveredPreservedPhotoMetadata({...args,q:bad}),false);}
 const prior=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe}),body=prior.body[page-1],image=prior.images[page-1],f=await readBundledCompletedVisualFrame(prior,page,{body,image,geometry:p.nativeSkeleton[page-1].view,current:()=>true});assert.ok(f?.current());assert.equal(f.afterSHA,'dd7420fc4a1bc0bfccd7e1d1b5484d65e9ad3dcb3b3c4ac7ad851313dcd60989');assert.ok(readVerifiedInstalledVisualArchive(f,{page,body,image}));assert.equal(f.graphicRows.length,3);
});
test('authored redundant raised Celsius mark is one thermal range, never a letter or extra number; original IPA photo stays unchanged',async()=>{
 const p=packs.find(x=>x.id==='foamtec-30'),page=2,q=readRecoveredReviewedPreviewPage(p,page);assert.ok(q);
 assert.equal(q.body.result[7],'將蝕刻腔室加熱器設定降至 35 至 40 °C。');assert.equal(q.body.result[8],'');assert.equal(q.body.unresolved[8],false);assert.deepEqual(q.rows.find(r=>r.rowId===7).memberOrdinals,[7,8]);assert.equal(q.rows.some(r=>r.rowId===8),false);
 const {readRetainedRedundantCelsiusSource}=await import('../src/retained-native-celsius-source.mjs'),{default:sources}=await import('../src/current-photo-source-reading-a1-third.json',{with:{type:'json'}}),source=sources.entries.find(x=>x.edition===p.rawSHA&&x.page===page),args={q:q.record,source,pack:p};assert.ok(readRetainedRedundantCelsiusSource(args));assert.equal(q.images.imageReview.labels,0);assert.match(q.images.lines[0],/IPA/);
 for(const alter of [v=>v.redundantRaisedCelsiusClosure.rawRuns[1].str='O',v=>v.redundantRaisedCelsiusClosure.rawRuns[1].transform[4]+=2,v=>v.redundantRaisedCelsiusClosure.temperature='50',v=>v.retainedPhotoOcrDispositions.dispositions[2].reason='accepted-word',v=>v.retainedPhotoOcrDispositions.preservedOwners[0].afterPhotoRGBASHA='f'.repeat(64)]){const bad=structuredClone(q.record);alter(bad);assert.equal(readRetainedRedundantCelsiusSource({...args,q:bad}),null);}
 const prior=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe}),body=prior.body[page-1],image=prior.images[page-1],f=await readBundledCompletedVisualFrame(prior,page,{body,image,geometry:p.nativeSkeleton[page-1].view,current:()=>true});assert.ok(f?.current());assert.equal(f.afterSHA,'1c189e4caad580008102405ffe8b6d441d0c1ebece10ffd049d79f08ea8cf281');assert.ok(readVerifiedInstalledVisualArchive(f,{page,body,image}));assert.equal(f.graphicRows.length,0);
});

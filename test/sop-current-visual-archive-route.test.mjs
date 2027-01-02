import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import {readEarlyBundledDraft,readBundledNativeSkeleton} from '../src/reviewed-results-pack.mjs';
import {eligibleFullSopVisualArchive,currentFullSopVisualArchiveFrame} from '../src/sop-current-visual-archive-route.mjs';
import {captureDocumentRenderGeneration} from '../src/current-render-generation.mjs';
import {captureBundledVisualDraftFrameForSave,reservePdfPreviewForSave,collectVisualDraftFramesInOrder} from '../src/pdf-preview-scope.mjs';
import {composeCurrentVisualDraftPdf} from '../src/visual-draft-pdf.mjs';
import {readCurrentFo10Archive,verifyFo10SavedCover} from './current-foam10-archive-proof.mjs';

test('authenticated full-SOP exact Fo10 source has separate visual-only Save; edited/owner/native intents are not admitted',async()=>{
 const p=packs.find(x=>x.id==='foamtec-10'),args={sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe};
 const prior=readEarlyBundledDraft(args),{sections}=await readBundledNativeSkeleton(prior.lazySource,args);
 const doc={fileDigest:p.rawSHA,sections,renderComparison(){throw Error('actual archive should not render');}},job={doc,file:{size:p.rawBytes},sections:prior.body,imageSections:prior.images,bundledDraftPrior:prior,bundledDraftRevision:prior.revision,reviewedPackCheck:'draft',repairs:[],glossary:'terms'};
 const request={job,prior,authenticated:true,defaults:true},eligible=(more={})=>eligibleFullSopVisualArchive({...request,...more});
 assert.equal(eligible(),true);assert.equal(eligible({authenticated:false}),false);assert.equal(eligible({defaults:false}),false);assert.equal(eligible({ownerSession:true}),false);
 for(const variant of [{...job,repairs:[{}]},{...job,sessionContextualEntries:[{}]},{...job,bundledDraftRevision:'wrong'},{...job,sections:job.sections.slice(1)},{...job,sections:job.sections.map((r,i)=>i? r:{...r,nativeStepReadings:[{}]})},{...job,imageSections:job.imageSections.map((r,i)=>i?r:{...r,publicImageSourceReadings:[{}]})}])assert.equal(eligible({job:variant}),false);
 assert.equal(eligible({prior:structuredClone(prior)}),false);
 const generation=captureDocumentRenderGeneration(job,()=>['terms']);assert.ok(generation);
 let live=true;const current=()=>live&&generation.current()&&eligible();
 const reservation=reservePdfPreviewForSave(job,{current},current);assert.ok(reservation);assert.equal(await reservation.ready(),true);
 try{
  const gathered=await collectVisualDraftFramesInOrder({pageCount:sections.length,current,canRenderMissing:()=>false,render:()=>{assert.fail('SOP archive cannot render missing pages');},reuse:async(page,workCurrent)=>{const f=await captureBundledVisualDraftFrameForSave({job,page,reservation,figureRevision:()=>['terms'],workCurrent,protectedSourcePages:[]});return currentFullSopVisualArchiveFrame(f,{job,page})?f:null;}});
  const {frames}=gathered;assert.equal(gathered.workers,0);assert.equal(frames.length,7);assert.ok(frames.every((f,i)=>currentFullSopVisualArchiveFrame(f,{job,page:i+1})));assert.equal(currentFullSopVisualArchiveFrame({...frames[0]},{job,page:1}),false,'caller clone is not a private save snapshot');
  const draft=await composeCurrentVisualDraftPdf({frames,sourceSHA:p.rawSHA,current});assert.equal(draft.visualDraft,true);assert.equal(draft.saveVerified,false);assert.equal(draft.pageCount,7);
  assert.deepEqual(await verifyFo10SavedCover(await readCurrentFo10Archive({sha:p.rawSHA,bytes:p.rawBytes,pages:p.pages,sop:true}),draft.bytes),{rows:31,protectedRows:6});
  live=false;assert.equal(currentFullSopVisualArchiveFrame(frames[0],{job,page:1}),false);
 }finally{reservation.release();}
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
 const preview=app.slice(app.indexOf('async function renderComparisonPage('),app.indexOf('function save(blob,name)'));
 assert.match(preview,/const archiveRoute=!fullSopOffline\|\|authenticatedSopVisualArchiveEligible\(j,p\)/u);
 const save=app.slice(app.indexOf('async function exportResult('),app.indexOf('// not a native placement'));
 assert.ok(save.indexOf('if(fullSopOffline&&authenticatedSopVisualArchiveEligible(j))')>0&&save.indexOf('if(fullSopOffline&&authenticatedSopVisualArchiveEligible(j))')<save.indexOf('const visualCandidate='));
 assert.match(save,/canRenderMissing:\(\)=>false,render:\(\)=>null/u);
 assert.match(save,/frames\.every\(\(f,i\)=>currentFullSopVisualArchiveFrame\(f,\{job:j,page:i\+1\}\)\)/u);
 assert.match(save,/doc\.export\(notes,j\.repairs,null,null,\{signal:[\s\S]+?nativeExplicitSave:true/u);
});

test('authenticated Fo26 archive hold distinguishes session/defaults from exact protected live sibling without weakening acceptance',async()=>{
 const p=packs.find(x=>x.id==='foamtec-26'),args={sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe},prior=readEarlyBundledDraft(args),{sections}=await readBundledNativeSkeleton(prior.lazySource,args),doc={fileDigest:p.rawSHA,sections},job={doc,file:{size:p.rawBytes},sections:prior.body,imageSections:prior.images,bundledDraftPrior:prior,bundledDraftRevision:prior.revision,reviewedPackCheck:'draft'};
 const holds=[],onHold=(reason,page)=>holds.push([reason,page]),run=more=>eligibleFullSopVisualArchive({job,prior,authenticated:true,defaults:true,onHold,...more});
 assert.equal(run({}),true);assert.deepEqual(holds,[]);
 assert.equal(run({authenticated:false}),false);assert.deepEqual(holds.pop(),['sop-session',undefined]);
 assert.equal(run({ownerSession:true}),false);assert.deepEqual(holds.pop(),['sop-owner-session',undefined]);
 assert.equal(run({defaults:false}),false);assert.deepEqual(holds.pop(),['sop-defaults',undefined]);
 const changed={...job,imageSections:job.imageSections.map((r,i)=>i===4?{...r,publicImageSourceReadings:[{}]}:r)};
 assert.equal(run({job:changed}),false);assert.deepEqual(holds.pop(),['eligible-protected-row',5]);
 assert.equal(run({job:changed,page:2}),true);assert.deepEqual(holds,[]);
 assert.equal(run({job:{...job,bundledDraftPrior:null}}),false);assert.deepEqual(holds.pop(),['eligible-prior',undefined]);
});

test('authenticated real partial archive carries only privately issued source-current siblings, never an old missing page',async()=>{
 const {authenticatedPartialSopVisualArchivePlan}=await import('../src/sop-current-visual-archive-route.mjs');
 const p=packs.find(x=>x.id==='foamtec-28'),args={sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe},prior=readEarlyBundledDraft(args),{sections}=await readBundledNativeSkeleton(prior.lazySource,args),doc={fileDigest:p.rawSHA,sections,renderComparison(){assert.fail('current installed sibling must not render');}},job={doc,file:{size:p.rawBytes},sections:prior.body,imageSections:prior.images,bundledDraftPrior:prior,bundledDraftRevision:prior.revision,reviewedPackCheck:'draft',repairs:[],glossary:'terms'};
 const options={job,prior,authenticated:true,defaults:true},plan=authenticatedPartialSopVisualArchivePlan(options);assert.ok(plan);assert.equal(eligibleFullSopVisualArchive(options),false);
 assert.equal(plan.archivePages.length,4);assert.equal(plan.heldPages.length,1);assert.deepEqual([...plan.archivePages,...plan.heldPages].sort((a,b)=>a-b),[1,2,3,4,5]);
 assert.equal(plan.paintAuthority,false);assert.equal(plan.saveAuthority,false);
 for(const bad of [{authenticated:false},{defaults:false},{ownerSession:true},{job:{...job,repairs:[{}]}},{job:{...job,bundledDraftRevision:'other'}},{job:{...job,file:{size:p.rawBytes+1}}},{prior:structuredClone(prior)}])assert.equal(authenticatedPartialSopVisualArchivePlan({...options,...bad}),null);
 const old=prior.completedFramePages;prior.completedFramePages=Object.freeze([...old,plan.heldPages[0]].sort((a,b)=>a-b));assert.equal(authenticatedPartialSopVisualArchivePlan(options),null);prior.completedFramePages=old;
 const generation=captureDocumentRenderGeneration(job,()=>['terms']);assert.ok(generation);let live=true;
 const current=()=>live&&generation.current()&&!!authenticatedPartialSopVisualArchivePlan(options),reservation=reservePdfPreviewForSave(job,{current},current);assert.ok(reservation);assert.equal(await reservation.ready(),true);
 try{
  const collected=await collectVisualDraftFramesInOrder({pageCount:sections.length,pages:plan.archivePages,current,canRenderMissing:()=>false,render:()=>assert.fail('old missing page must never rerender'),reuse:async(page,workCurrent)=>{const f=await captureBundledVisualDraftFrameForSave({job,page,reservation,figureRevision:()=>['terms'],workCurrent,protectedSourcePages:[]});return currentFullSopVisualArchiveFrame(f,{job,page})?f:null;}});
  assert.deepEqual(collected.frames.map(f=>f.page),plan.archivePages);assert.equal(collected.workers,0);
  assert.equal(await captureBundledVisualDraftFrameForSave({job,page:plan.heldPages[0],reservation,figureRevision:()=>['terms'],workCurrent:current,protectedSourcePages:[]}),null);
  live=false;assert.ok(collected.frames.every(f=>f.current()===false));
 }finally{reservation.release();}
});

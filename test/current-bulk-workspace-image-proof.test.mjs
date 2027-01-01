import test from 'node:test';import assert from 'node:assert/strict';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import {publicImageReadingCatalog,publicGraphicSourceUnknown} from '../src/public-technical-image-reading-catalog.mjs';
import {publicTechnicalImageClaims} from '../src/public-technical-image-claim.mjs';
import {readEarlyBundledDraft} from '../src/reviewed-results-pack.mjs';
import {makeWorkspace,readWorkspace} from '../src/workspace.mjs';
import {defaultTerms} from '../src/glossary.mjs';
import {readCurrentFo33WorkspaceGraphicProof,verifyBulkWorkspaceImageReceipt} from './current-bulk-workspace-image-proof.mjs';
const claims=[...publicTechnicalImageClaims,...publicImageReadingCatalog];
const p=packs.find(x=>x.id==='foamtec-33');
const q=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe});
const bulk=claims.filter(c=>c.edition===p.rawSHA&&c.sourceGeometrySHA);
test('current Fo33 graphic source readback supersedes obsolete source-only and unknown conditions without bypassing exact pairs',async()=>{
 const terms=defaultTerms('auto'),file=new File(['isolated receipt serialization only'],'fixture.pdf',{type:'application/pdf'});
 const saved=(await readWorkspace(await makeWorkspace([{file,sections:q.body,imageSections:q.images,glossary:terms,imageGlossary:terms}],terms,'auto'))).jobs[0];
 assert.equal(saved.imageSections.length,13);assert.deepEqual(bulk.map(c=>c.page),[12,6]);
 const args={saved,edition:p.rawSHA,claims:bulk,unknownRows:publicGraphicSourceUnknown};
 // Old CI actually failed this source-only marker rule after the successful download.
 assert.throws(()=>verifyBulkWorkspaceImageReceipt(args),e=>e.archiveFailure?.code==='source-only workspace marker missing or gained placement authority'&&e.archiveFailure.page===12&&e.archiveFailure.actual===0);
 const currentPages=await readCurrentFo33WorkspaceGraphicProof(p);
 assert.deepEqual(verifyBulkWorkspaceImageReceipt({...args,currentPages}),{resolved:2,sourceOnly:0,unknownClosed:2,unknownHeld:0});
 for(const page of [6,12]){const wrong=structuredClone(saved.imageSections);wrong[page-1].result[0]='錯譯';assert.throws(()=>verifyBulkWorkspaceImageReceipt({...args,saved:{imageSections:wrong},currentPages}),e=>e.archiveFailure?.code==='current graphic workspace exact receipt differs'&&e.archiveFailure.page===page);}
 const stale=structuredClone(saved.imageSections);stale[7].imageReview.graphicSourceUnknown=1;assert.throws(()=>verifyBulkWorkspaceImageReceipt({...args,saved:{imageSections:stale},currentPages}),e=>e.archiveFailure?.code==='current graphic workspace exact receipt differs'&&e.archiveFailure.page===8);
});
test('an unrelated source-only reading and held unknown retain earlier obligations',()=>{
 const edition='a'.repeat(64),c={page:1,source:'source',target:'target',sourceReadingBox:[1,1,3,3],rgbaSHA:'b'.repeat(64)},row={lines:[c.source],result:[c.target],publicImageSourceReadings:[{i:0,owner:c.rgbaSHA,box:c.sourceReadingBox}],imageReview:{graphicSourceUnknown:1}},args={saved:{imageSections:[row]},edition,claims:[c],unknownRows:[[edition,1,1]]};
 assert.deepEqual(verifyBulkWorkspaceImageReceipt(args),{resolved:0,sourceOnly:1,unknownClosed:0,unknownHeld:1});
 assert.throws(()=>verifyBulkWorkspaceImageReceipt({...args,saved:{imageSections:[{...row,labelBoxes:[{i:0}]}]}}),e=>e.archiveFailure?.code==='source-only workspace marker missing or gained placement authority');
 assert.throws(()=>verifyBulkWorkspaceImageReceipt({...args,saved:{imageSections:[{...row,imageReview:{graphicSourceUnknown:0}}]}}),e=>e.archiveFailure?.code==='held graphic source unknown count lost');
});

import test from 'node:test';import assert from 'node:assert/strict';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import {readEarlyBundledDraft,readBundledNativeSkeleton,readBundledDraftResult,readBundledCompletedVisualFrame,readVerifiedInstalledVisualArchive} from '../src/reviewed-results-pack.mjs';
import {verifiedCanonicalPublicSourceOrigin} from '../src/verified-public-query.mjs';
import {retainedPreviewPagePlan} from '../src/ordinary-retained-preview-plan.mjs';
import {restoreEarlyArchiveOnCurrentParser,ordinaryEarlyMaterializationHold} from '../src/ordinary-terminal-page-capture.mjs';
test('actual Fo18 exact retained selected p5 has genuine source graph and a held background preparation is terminal, never a fake completed frame',async()=>{
 const p=packs.find(x=>x.id==='foamtec-18'),args={sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe},early=readEarlyBundledDraft(args),native=await readBundledNativeSkeleton(early.lazySource,args);assert.deepEqual(early.completedFramePages,[1,2,3,4,5]);assert.equal(early.paintAuthority,false);assert.equal(early.automaticStore,false);
 const page4=await readBundledCompletedVisualFrame(early,4,{current:()=>true});assert.ok(page4?.current());assert.ok(readVerifiedInstalledVisualArchive(page4,{page:4,body:early.body[3],image:early.images[3]}));assert.equal(page4.saveAuthority,false);
 const plan=retainedPreviewPagePlan({...args,documentPages:p.pages,pages:[5],verifyOrigin:verifiedCanonicalPublicSourceOrigin}),doc={fileDigest:p.rawSHA,sections:native.sections};
 const prior=readBundledDraftResult({source:native.source,origin:verifiedCanonicalPublicSourceOrigin(p.rawSHA,p.rawBytes,p.pages),sections:doc.sections,recipe:p.recipe});assert.ok(prior);let current=true,entry={prior:early,current:()=>current};const job={doc,earlyDraft:entry,retainedPreviewPlan:plan};
 assert.equal(ordinaryEarlyMaterializationHold(job),null);job.doc=null;entry.backgroundHeld=true;entry.materializationHold='source-revision-changed';const held=ordinaryEarlyMaterializationHold(job);assert.deepEqual(held,{complete:[],held:[5],pending:[],persistence:{5:'not-written'},publisher:{},checkpointPublisher:{}});current=false;assert.equal(ordinaryEarlyMaterializationHold(job),null);current=true;
 job.doc=doc;entry.backgroundHeld=false;let attempts=0;assert.equal(await restoreEarlyArchiveOnCurrentParser({job,prior,entry,restore:async(j,r)=>{assert.equal(j.doc,doc);assert.equal(r,prior);if(++attempts===1){j.bundledDraftCheck='source-revision-changed';return false;}return true;}}),true);assert.equal(attempts,2);
 attempts=0;assert.equal(await restoreEarlyArchiveOnCurrentParser({job,prior,entry,restore:async j=>{attempts++;j.bundledDraftCheck='special-source';return false;}}),false);assert.equal(attempts,1);
 attempts=0;assert.equal(await restoreEarlyArchiveOnCurrentParser({job,prior,entry,restore:async j=>{attempts++;j.bundledDraftCheck='source-revision-changed';current=false;return false;}}),false);assert.equal(attempts,1);
});

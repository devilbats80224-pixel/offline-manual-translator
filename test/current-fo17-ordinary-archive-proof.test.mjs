import test from 'node:test';import assert from 'node:assert/strict';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import {fo17OrdinaryArchiveLane,readCurrentFo17OrdinaryArchive} from './current-fo17-ordinary-archive-proof.mjs';
import {readEarlyBundledDraft,readBundledCompletedVisualFrame,readVerifiedInstalledVisualArchive} from '../src/reviewed-results-pack.mjs';
import {assertExactRetiredAuthoredFrame} from './retired-authored-frame-fixture.mjs';
const p=packs.find(x=>x.id==='foamtec-17'),arg={lane:'native-bom-foam17-ordinary',sha:p.rawSHA,bytes:p.rawBytes,pages:p.pages};
test('Fo17 exact source readings remain current; two independently rejected authored physical frames forbid whole archived replay',async()=>{
 assert.equal(fo17OrdinaryArchiveLane('native-bom-foam17-sop',p.rawSHA),false);
 assert.equal(await readCurrentFo17OrdinaryArchive({...arg,lane:'native-bom-foam17-sop'}),null);
 assert.equal(await readCurrentFo17OrdinaryArchive({...arg,sha:'0'.repeat(64)}),null);
 await assert.rejects(readCurrentFo17OrdinaryArchive({...arg,bytes:p.rawBytes+1}));
 const prior=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe});
 assert.deepEqual(prior.completedFramePages,[2,3]);
 for(const page of [1,4])assert.ok(await assertExactRetiredAuthoredFrame(p,page,prior));
 await assert.rejects(readCurrentFo17OrdinaryArchive(arg),/all current Fo17 archive pages/u);
 for(const page of [2,3]){const body=prior.body[page-1],image=prior.images[page-1],f=await readBundledCompletedVisualFrame(prior,page,{body,image,geometry:p.nativeSkeleton[page-1].view,current:()=>true});assert.ok(f?.current());assert.equal(f.paintAuthority,false);assert.equal(f.saveAuthority,false);assert.ok(readVerifiedInstalledVisualArchive(f,{page,body,image})?.current());}
});

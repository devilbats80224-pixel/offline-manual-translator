import test from 'node:test';import assert from 'node:assert/strict';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import frames from '../src/public-draft-first-preview-dbbolcdcdfncfmfhjbcmpmcaoocnkhkoibbnjmoaheoiklnlcllbgocpkcfjhdnj.json' with {type:'json'};
import {currentRitExitRevision as p,currentRitExitSourceOwnerMatches,retiredRitExitVisualFrame} from '../src/current-rit-exit-semantic-revision.mjs';
import {readEarlyBundledDraft,readBundledCompletedVisualFrame} from '../src/reviewed-results-pack.mjs';
import {readAcceptedPageAssociation,readPositiveApprovedSense,acceptedReviewedContextualSeedsForPage} from '../src/reviewed-accepted-page-associations.mjs';
import {readOrdinaryArchiveProjectedGroups} from '../src/ordinary-archive-body.mjs';
import {readRetainedSearchablePage} from '../src/retained-searchable-archive.mjs';
const pack=packs.find(x=>x.rawSHA===p.edition),frame=frames.find(x=>x.edition===p.edition&&x.page===p.page);
test('actual exact RIT old operation is audit-only; both Cancel and Exit are admitted together before a new physical frame',async()=>{
 assert.equal(currentRitExitSourceOwnerMatches(pack),true);assert.equal(retiredRitExitVisualFrame(frame,pack),true);
 const old=readRetainedSearchablePage(pack,p.page);assert.equal(old.body.result[p.ordinal],p.oldTarget);assert.equal(old.proofSHA,p.retainedProofSHA);
 const prior=readEarlyBundledDraft({sha:pack.rawSHA,bytes:pack.rawBytes,recipe:pack.recipe});assert.ok(prior);assert.equal(prior.body[p.page-1].result[p.ordinal],p.translation);assert.deepEqual(prior.body[p.page-1].lines,old.body.lines);assert.deepEqual(prior.body[p.page-1].result.map((v,i)=>[p.ordinal,9,10].includes(i)?null:v),old.body.result.map((v,i)=>[p.ordinal,9,10].includes(i)?null:v));
 assert.equal(prior.body[p.page-1].result[9]+prior.body[p.page-1].result[10],old.body.result[9]);assert.ok(prior.body[p.page-1].result[10].startsWith('以 45 度角'));
 assert.deepEqual(readOrdinaryArchiveProjectedGroups(prior.body[p.page-1]),readOrdinaryArchiveProjectedGroups(old.body).filter(g=>JSON.stringify(g.ordinals)!=='[9,10]'));
 assert.equal(prior.completedFramePages.includes(p.page),false);assert.equal(await readBundledCompletedVisualFrame(prior,p.page,{current:()=>true,body:prior.body[p.page-1],image:prior.images[p.page-1]}),null);
 assert.ok((await readBundledCompletedVisualFrame(prior,4,{current:()=>true,body:prior.body[3],image:prior.images[3]}))?.current());
 const exact=readAcceptedPageAssociation(p),positive=readPositiveApprovedSense(p.source,p);assert.equal(exact.translation,p.translation);assert.equal(positive.translation,p.translation);assert.equal(exact.paintAuthority,false);assert.equal(positive.candidateCount,1);
 assert.notEqual(readPositiveApprovedSense(p.source)?.translation,p.oldTarget);assert.equal(acceptedReviewedContextualSeedsForPage(p.edition,p.page).some(x=>x.unitSha===p.sourceSHA&&x.targetSha===p.priorTargetSHA),false);
 assert.equal(readAcceptedPageAssociation({...p,source:p.source.replace('Exit','Run')}),null);assert.equal(readAcceptedPageAssociation({...p,page:6}),null);
});
test('native source and exactly old source-frame identity are mandatory, unrelated source or frame is never retired',()=>{
 for(const patch of [{afterSHA:'a'.repeat(64)},{retainedSearchableProofSHA:'a'.repeat(64)},{page:6},{bodySHA:'a'.repeat(64)},{rows:frame.rows.map(r=>r.rowId===p.ordinal?{...r,translation:p.translation}:r)}])assert.equal(retiredRitExitVisualFrame({...frame,...patch},pack),false);
 assert.equal(currentRitExitSourceOwnerMatches({...pack,rawSHA:'a'.repeat(64)}),false);
 const bad=structuredClone(pack);bad.nativeSkeleton[4].units[18].orig='Press Cancel';assert.equal(currentRitExitSourceOwnerMatches(bad),false);assert.equal(retiredRitExitVisualFrame(frame,bad),false);
});
test('actual catalog transport drops only the exact retired RIT page frame, preserving original frame bytes in source custody',async()=>{
 const {bindCoreDraftRecipe}=await import('../scripts/core-draft-catalog-pack.mjs'),{createHash}=await import('node:crypto'),H=x=>createHash('sha256').update(x).digest('hex');
 const selected=frames.filter(x=>x.edition===p.edition),before=H(JSON.stringify(frame)),recipe='b'.repeat(64),manifest={rows:[{id:pack.id,sha256:pack.rawSHA,bytes:pack.rawBytes,pages:pack.pages}]};
 const out=bindCoreDraftRecipe({packs:[pack],frames:selected,manifest,recipe});
 assert.equal(out.frames.length,selected.length-1);assert.ok(!out.frames.some(x=>x.page===p.page&&x.schema===frame.schema));assert.equal(H(JSON.stringify(frame)),before);
});

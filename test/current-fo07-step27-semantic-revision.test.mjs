import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import prior from '../src/public-retained-searchable-fo07-six-source-proof.json' with {type:'json'};
import phrases from '../src/public-technical-phrase-pack.json' with {type:'json'};
import {readAcceptedPageAssociation,readPositiveApprovedSense,readTrainedNativeCanonicalTarget,readTrainedNativeCanonicalOrigin,isSupersededCurrentNativeBodyTarget} from '../src/reviewed-accepted-page-associations.mjs';
import {translationIssues} from '../src/translation-quality.mjs';
import {printedNumericInvariant} from '../src/printed-literal-policy.mjs';
import {exactBrandOrder} from '../src/whole-source-operational-screen.mjs';
const H=x=>createHash('sha256').update(x).digest('hex'),edition=prior.edition,page=16,ordinal=4,sourceDoc=packs.find(p=>p.rawSHA===edition),source=sourceDoc.nativeSkeleton[15].units[4].orig,group=prior.pages.find(p=>p.page===page).groups.find(g=>g.ordinals.length===1&&g.ordinals[0]===ordinal);
const targetSHA='63d95dbbac4022075a1574558d9b6917207276e26443d9d9b22983177de1d002',oldSHA='11ecf733f4260d48774681e0b39a45d42c0692a7ff35a9cbd9dd9bea71b33bc1',evidenceSHA='8176c891a2b92c7f5b6ebb57eac7b257fe7f0a67a35cead658f2b5cd7ad4f0b9';
test('exact Fo07 actual prior source and independently reviewed technical target correct the omitted printed MiraWIPE occurrence',async()=>{
 assert.equal(H(source),group.sourceSHA);assert.equal(group.positionProof,'actual-prior-visible-local-target-ink');
 assert.ok(translationIssues(source,group.target,true).includes('changed-trademark'),'actual earlier bitmap is wrong too');
 const phrase=phrases.find(g=>g.group==='fo07-p16-step27'),target=phrase.rows[0].target;
 const {contextualPageDigest}=await import('../src/private-contextual-reviewed-batch.mjs');assert.equal(await contextualPageDigest(sourceDoc.nativeSkeleton[15]),phrase.pageSHA);
 assert.equal(phrase.rows[0].sourceSHA,H(source));assert.equal(H(target),targetSHA);
 assert.equal((source.match(/MiraWIPE®/g)||[]).length,2);assert.equal((target.match(/MiraWIPE®/g)||[]).length,2);
 assert.deepEqual(translationIssues(source,target,true),[]);assert.equal(printedNumericInvariant(source,target).exact,true);assert.equal(exactBrandOrder(source,target),true);
 const a=readAcceptedPageAssociation({edition,page,kind:'body',source}),p=readPositiveApprovedSense(source,{edition,page,kind:'body'});
 assert.equal(a.targetSHA,targetSHA);assert.equal(a.translation,target);assert.equal(a.evidenceSHA,evidenceSHA);assert.equal(p.translation,target);assert.equal(a.paintAuthority,false);assert.equal(a.saveAuthority,false);
 const ref={pairOrdinal:1664,sourceSHA:H(source),targetSHA};assert.equal(readTrainedNativeCanonicalTarget(ref),target);assert.equal(readTrainedNativeCanonicalTarget({...ref,targetSHA:oldSHA}),null);
 assert.equal(readTrainedNativeCanonicalOrigin({...ref,edition,page,role:'body',evidenceSHA}),target);assert.equal(readTrainedNativeCanonicalOrigin({...ref,edition:'0'.repeat(64),page,role:'body',evidenceSHA}),null);
 assert.equal(isSupersededCurrentNativeBodyTarget({edition,page,source,targetSHA:oldSHA}),true);assert.equal(isSupersededCurrentNativeBodyTarget({edition,page:15,source,targetSHA:oldSHA}),false);
 assert.equal(phrases.find(g=>g.group==='fo07-p16-step27').rows[0].targetSHA,targetSHA);
});

test('public build rejects exact native/technical target divergence, not unrelated source scopes',async()=>{
 const {verifyPublicTechnicalNativeAuthority}=await import('../scripts/public-derived-model-release.mjs');
 const target=phrases.find(g=>g.group==='fo07-p16-step27').rows[0].target;
 const sourceSHA=H(source),native={pairs:[{sourceSHA,targetSHA:H(target),translation:target,origins:[{edition,page,kind:'body',evidenceSHA}]}]};
 const exact={edition,page,rows:[{sourceSHA,target,targetSHA:H(target)}]};
 assert.deepEqual(verifyPublicTechnicalNativeAuthority([exact],native),{exact:1,unmatched:0});
 const stale={...exact,rows:[{sourceSHA,target:group.target,targetSHA:H(group.target)}]};
 assert.throws(()=>verifyPublicTechnicalNativeAuthority([stale],native),/exact source target mismatch/);
 assert.deepEqual(verifyPublicTechnicalNativeAuthority([{...stale,page:15}],native),{exact:0,unmatched:1});
 assert.throws(()=>verifyPublicTechnicalNativeAuthority([exact],{pairs:[...native.pairs,...native.pairs]}),/exact source target mismatch/);
});

test('exact old Fo07 bitmap is audit-only while every disjoint retained reading is reused',async()=>{
 const {currentFo07Step27Revision:f,currentFo07Step27SourceOwnerMatches,retiredFo07Step27VisualFrame}=await import('../src/current-fo07-step27-semantic-revision.mjs');
 const {readEarlyBundledDraft}=await import('../src/reviewed-results-pack.mjs');
 const {readRetainedSearchablePage}=await import('../src/retained-searchable-archive.mjs');
 const {default:frames}=await import('../src/public-draft-first-preview.mjs');
 const old=(typeof frames==='function'?frames(edition):frames).find(x=>x.edition===edition&&x.page===page);
 assert.equal(currentFo07Step27SourceOwnerMatches(sourceDoc),true);
 assert.equal(retiredFo07Step27VisualFrame(old,sourceDoc),true);
 assert.equal(retiredFo07Step27VisualFrame({...old,page:15},sourceDoc),false);
 assert.equal(retiredFo07Step27VisualFrame({...old,afterSHA:'0'.repeat(64)},sourceDoc),false);
 const original=readRetainedSearchablePage(sourceDoc,page);assert.equal(original.proofSHA,f.currentRetainedProofSHA);assert.equal(H(original.body.result[ordinal]),f.priorTargetSHA);
 const active=readEarlyBundledDraft({sha:sourceDoc.rawSHA,bytes:sourceDoc.rawBytes,recipe:sourceDoc.recipe});assert.ok(active);
 assert.equal(active.body[page-1].result[ordinal],f.translation);
 assert.deepEqual(active.body[page-1].result.filter((_,i)=>i!==ordinal),original.body.result.filter((_,i)=>i!==ordinal));
 assert.deepEqual(active.images[page-1],original.images);
});

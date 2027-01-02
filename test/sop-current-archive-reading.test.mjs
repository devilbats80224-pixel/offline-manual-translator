import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import {readEarlyBundledDraft,readBundledNativeSkeleton} from '../src/reviewed-results-pack.mjs';
import * as route from '../src/sop-current-visual-archive-route.mjs';
import {hasPublicTechnicalImagePage} from '../src/public-technical-image.mjs';
import {retireCurrentWorkspaceArchiveImagePending} from '../src/ordinary-exact-public-figure-readiness.mjs';
import {detectDocumentProfile} from '../src/document-profile.mjs';
import {defaultTerms} from '../src/glossary.mjs';
import {parseGlossary} from '../src/core.mjs';
import {deriveConsumableTerms,catalogConflict} from '../src/document-consumables.mjs';
import {applyCatalogFacts} from '../src/public-catalog.mjs';
import {reviewedCorpusTerms} from '../src/verified-corpus-terms.mjs';
import {resolveScopedLexicalTerms,scopedLexicalConflict} from '../src/scoped-lexical-resolution.mjs';
import {detectCorrectionScope,fileCorrectionScope} from '../src/translation-memory.mjs';
import {retainedDraftOverridePlan,captureRetainedDamagedSourceDraftPlan} from '../src/retained-draft-local-overrides.mjs';
const H=x=>createHash('sha256').update(x).digest('hex');
const cases=[
 ['kla-tencor-utah',2,17,'3ed107b18b393df6d4626041166932263dbd61b0fbac209f9874e9acb856ef11','f27a68326e032e4ddc28ad9a35638cb8f4d3218d371d7fd906aec3e6390717f9',2],
 ['yale-kla-p7',3,12,'dffc4ac5aa3b79cc452e32333cc9ee77c7f1861aa0c5d6e0c531a34885e77027','09089abdbbfc27930cc4c7f7ac60f3d5d9b302ab0c31973d80a9440939a4406e',1],
 ['uic-kla-p7',1,12,'3f1192b7717a98c2d355fca4db0f9b28dd8c1096404bbee0279f62f80e2754e1','1d56e7aefe76f630e163ddb2b5630e3f0607eb96afa0090eefedc70791c7e052',0],
 ['kla-arizona-p15',4,29,'4dc4bc1d1932b8ad676e726f10ab3fb134857a797bbab5e83c2a67d198181766','132671bcfc0e9f61d22507616ee462105c9fa16ae07e6b85b5a3f6b0df7a297b',0],
 ['amat-p5000-arizona-pecvd',4,4,'23c3b7a4d94fe200a92debba7c493c317d1c741d8ce89cd194770b8f1c3cdc2a','e887913b2b2db4e5970393dc20dd4142fe6c7e91d592818121f9609e996c486f',0]
];
test('authenticated full SOP uses current complete archive readings and refuses intentionally retired UIC pages',async()=>{
 const prepare=route.prepareAuthenticatedFullSopArchiveReading;assert.equal(typeof prepare,'function');
 for(const [id,page,ordinal,sourceSHA,targetSHA,pending] of cases){
  const p=packs.find(q=>q.id===id),args={sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe},prior=readEarlyBundledDraft(args),{sections}=await readBundledNativeSkeleton(prior.lazySource,args);
  const pendingPages=new Set(sections.filter(s=>hasPublicTechnicalImagePage(p.rawSHA,s.p,s.view.rotation)).map(s=>s.p));assert.equal(pendingPages.size,pending);
  const job={doc:{fileDigest:p.rawSHA,sections},file:{size:p.rawBytes},sections:[],imageSections:[],repairs:[],publicTechnicalImagePending:pendingPages};
  let live=true;const current=()=>live;
  const profile=detectDocumentProfile(sections),catalog=applyCatalogFacts(deriveConsumableTerms(sections),sections,[]),reviewed=reviewedCorpusTerms(sections,p.rawSHA);
  const lex=resolveScopedLexicalTerms({defaults:parseGlossary(defaultTerms(profile)),current:parseGlossary(defaultTerms(profile)),catalogue:catalog,reviewed,reviewedAuthoritative:true});
  const scoped=detectCorrectionScope(sections,profile),exactScope=fileCorrectionScope(profile,p.rawSHA),scope=profile==='fab'&&scoped?.includes(':')?scoped:exactScope;
  const overrides=retainedDraftOverridePlan({edition:p.rawSHA,body:prior.body,images:prior.images,terms:lex.terms,corrections:[],scope,exactScope,memory:[]});
  assert.equal(overrides?.changed,0);
  const blocked=source=>Boolean(catalogConflict(source,catalog)||scopedLexicalConflict(source,lex));
  const env={job,prior,authenticated:true,defaults:true,ownerSession:false,overrides,blocked,current};
  const proof=prepare(env);
  if(id==='uic-kla-p7'){assert.equal(proof,null);assert.deepEqual(prior.completedFramePages,[5,6,7]);assert.equal(prior.paintAuthority,false);assert.equal(prior.saveAuthority,undefined);const {readBundledCompletedVisualFrame}=await import('../src/reviewed-results-pack.mjs');for(const n of [1,2,3,4])assert.equal(await readBundledCompletedVisualFrame(prior,n,{current:()=>true}),null);continue;}
  assert.ok(proof?.current(),id);assert.equal(proof.body.length,p.pages);assert.equal(proof.images.length,p.pages);assert.equal(H(proof.body[page-1].lines[ordinal]),sourceSHA);assert.equal(H(proof.body[page-1].result[ordinal]),targetSHA);
  assert.equal(proof.paintAuthority,false);assert.equal(proof.saveAuthority,false);
  const actualSourcePlan=archiveEligible=>captureRetainedDamagedSourceDraftPlan({doc:job.doc,prior,overrides,blocked,current,archiveEligible});
  const old=actualSourcePlan(()=>false);assert.ok(old?.current());assert.equal(old.archive(page),null,'old SOP route cannot select archive');
  const selected=actualSourcePlan(()=>!!proof);assert.ok(selected?.current());for(const s of sections)assert.ok(selected.archive(s.p)?.current());assert.equal(H(selected.archive(page).body.result[ordinal]),targetSHA);
  for(const change of [{authenticated:false},{defaults:false},{ownerSession:true},{prior:structuredClone(prior)},{blocked:()=>true},{job:{...job,file:{size:p.rawBytes+1}}},{job:{...job,sections:[{}]}},{job:{...job,sessionContextualEntries:[{}]}},{job:{...job,doc:{...job.doc,sections:sections.slice(1)}}},{job:{...job,publicTechnicalImagePending:new Set([p.pages+1])}}])assert.equal(prepare({...env,...change}),null,id);
  const changed=structuredClone(overrides);changed.body[0][0]={manual:'改'};assert.equal(prepare({...env,overrides:changed}),null);
  job.sections=proof.body;job.imageSections=proof.images;job.bundledDraftPrior=prior;
  assert.equal(retireCurrentWorkspaceArchiveImagePending({job,prior,workspace:proof,current}),pending);
  assert.equal(job.publicTechnicalImagePending.size,0);assert.ok(proof.current());live=false;assert.equal(proof.current(),false);
 }
});

test('actual SOP reading selects all-page archive preflight only from explicit authenticated full handoff and keeps strict native route',async()=>{
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),start=app.indexOf('async function restoreBundledDraftReading('),end=app.indexOf('async function prepareLazyDraftPage(',start),body=app.slice(start,end);
 assert.match(body,/authenticatedArchiveReading=false/);assert.match(body,/const sopArchiveReading=[\s\S]*?prepareAuthenticatedFullSopArchiveReading\(/);
 assert.match(body,/const visualArchiveEligible=page=>\(!fullSopOffline\|\|!!sopArchiveReading\|\|!!sopArchiveInput&&canPrepareAuthenticatedFullSopArchivePage\(\{\.\.\.sopArchiveInput,page\}\)\)&&!explicitNativeAll&&!exactFigureReadiness\?\.has\(page\)/);assert.match(body,/const sopArchiveInput=authenticatedArchiveReading&&fullSopReceiver&&fullSopOffline&&!syntheticPublic&&!__LITE__&&!explicitNativeAll&&!ordinaryGroupRefresh&&!workspace&&!cancelled/);
 assert.match(body,/if\(sopArchiveReading\)retireCurrentWorkspaceArchiveImagePending\(\{job:j,prior,workspace:sopArchiveReading,current:valid\}\)/);
 const explicit=app.slice(app.indexOf('async function startExplicitFullSopReading('),app.indexOf("$('go').onclick=startExplicitFullSopReading"));assert.match(explicit,/reused=await restoreBundledDraftReading\(j,prior,\{authenticatedArchiveReading:true\}\)/);
 assert.match(body,/if\(archive\?\.current\(\)&&!exactFigureReadiness\?\.has\(s\.p\)\)return \{row:archive\.body,archive,stage:\[\],primary:\[\]/);
});

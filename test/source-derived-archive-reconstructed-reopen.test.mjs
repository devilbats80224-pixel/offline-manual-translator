import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import catalog from '../src/public-reconstructed-body-catalog.json' with {type:'json'};
import {readEarlyBundledDraft,readBundledNativeSkeleton,readCurrentSourceDerivedArchiveRestorePage,readCurrentArchiveCoveredReadings,readCurrentSourceDerivedArchiveWorkspace} from '../src/reviewed-results-pack.mjs';
import {readRetainedSearchablePage} from '../src/retained-searchable-archive.mjs';
import {exportBodyReceipt,exportImageReceipt} from '../src/workspace.mjs';
import {guardDomainSenseDraft} from '../src/domain-candidate-admission.mjs';
const H=s=>createHash('sha256').update(s).digest('hex');

test('Fo10 reopened ordinary archive retires only represented alternate sources; SOP and unrelated readings stay available',async()=>{
 const p=packs.find(x=>x.id==='foamtec-10'),page=7,args={sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe};
 const prior=readEarlyBundledDraft(args),{sections}=await readBundledNativeSkeleton(prior.lazySource,args),body=prior.body[page-1],image=prior.images[page-1],section=sections[page-1];
 const q=readRetainedSearchablePage(p,page);assert.equal(q.proofSHA,'68cc005e2d0c5a90a909309817cb179de72d488f56d2b694e44c1851b9148034');
 const old=catalog.find(x=>x.edition===p.rawSHA&&x.page===page);assert.equal(H(JSON.stringify(old)),'7f991c1c3d24665385585668aafaaf96f1d74b1295de1532a9d489b01d86a1dc');
 // The old source-reader supplies two distinct source/target candidates.
 // Resolve their source strings only against the independently accepted
 // current actual archive rows; no new/source-unknown reading is inferred.
 const readings=old.members.map(m=>{const rows=q.rows.filter(r=>H(r.source)===m.sourceSHA);assert.equal(rows.length,1);assert.equal(H(m.target),m.targetSHA);assert.notEqual(rows[0].translation,m.target);return {source:rows[0].source,target:m.target};});
 const proof={readings,affectedRows:old.affected.map(r=>({index:r.index}))};
 const storedBody=structuredClone(exportBodyReceipt(prior.body)),storedImages=structuredClone(exportImageReceipt(prior.images)),overrides={body:prior.body.map(r=>r.lines.map(()=>null)),images:prior.images.map(r=>r.lines.map(()=>null))};
 let live=true;const workspace=readCurrentSourceDerivedArchiveWorkspace({prior,documentSHA:p.rawSHA,sections,storedBody,storedImages,overrides,blocked:()=>false,current:()=>live});
 assert.ok(workspace?.current());assert.equal(workspace.body[page-1],body);assert.equal(workspace.images[page-1],image);
 const input={prior,documentSHA:p.rawSHA,section,body,image},covered=readCurrentArchiveCoveredReadings(input);
 assert.ok(covered?.current());assert.equal(covered.paintAuthority,false);assert.equal(covered.saveAuthority,false);assert.equal(covered.automaticStore,false);
 for(const r of readings){assert.equal(covered.covers(r.source,r.target),true);assert.equal(covered.covers(r.source+' different source',r.target),false);}
 assert.equal(readCurrentArchiveCoveredReadings({...input,body:structuredClone(body)}),null);
 assert.equal(readCurrentArchiveCoveredReadings({...input,section:structuredClone(section)}),null);
 assert.equal(readCurrentArchiveCoveredReadings({...input,prior:structuredClone(prior)}),null);
 assert.equal(readCurrentArchiveCoveredReadings({...input,image:structuredClone(image)}),null);
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),a=app.indexOf('async function reconstructedBodySection('),b=app.indexOf('function card(',a);assert.ok(a>0&&b>a);
 const bindings={coverageRevision:()=>[1],termsFor:()=>new Map(),memoryScopeFor:()=> 'fab',fileCorrectionScope:()=> 'fab:document-'+p.rawSHA,scopeFor:()=> 'fab',sourceConflictFor:()=>false,findScopedCorrection:()=>null,corrections:[],guardDomainSenseDraft,readPublicReconstructedPrimaryGroups:()=>null,readPublicPrimaryBodyReading:()=>null,readCurrentArchiveCoveredReadings};
 const run=sop=>new Function(...Object.keys(bindings),'const fullSopOffline='+sop+';'+app.slice(a,b)+'return reconstructedBodySection;')(...Object.values(bindings));
 const job={bundledDraftPrior:prior,doc:{fileDigest:p.rawSHA,sections,publicReconstructedBodyReadingAt:x=>x===page?proof:null},sections:workspace.body,imageSections:workspace.images};
 const ordinary=await run(false)(job,body);assert.equal(ordinary===null,true,'ordinary reopened current body already covers both old alternate readings; extra source/target hashes='+JSON.stringify(ordinary?.section.lines.map((x,i)=>[H(x),H(ordinary.section.result[i])])??[]));
 const sop=await run(true)(job,body);assert.deepEqual(sop.section.lines,readings.map(r=>r.source));assert.deepEqual(sop.section.result,readings.map(r=>r.target));
 const foreign={source:'Settings',target:'設定'};proof.readings=[...readings,foreign];const supplemental=await run(false)(job,body);assert.deepEqual(supplemental.section.lines,[foreign.source]);assert.deepEqual(supplemental.section.result,[foreign.target]);
 live=false;assert.equal(covered.current(),false);assert.equal(supplemental.current(),false);assert.equal(readCurrentArchiveCoveredReadings(input),null);
 live=true;assert.equal(covered.current(),false,'observed stale source lease must not revive');
 assert.deepEqual((await run(false)(job,body)).section.lines,[...readings.map(r=>r.source),foreign.source],'without live archive never suppress any alternate');
 const reproof={prior,documentSHA:p.rawSHA,section,bodyOverrides:overrides.body[page-1],imageOverrides:overrides.images[page-1],blocked:()=>true,current:()=>true};assert.equal(readCurrentSourceDerivedArchiveRestorePage(reproof),null,'correction/override cannot mint archive custody');
});

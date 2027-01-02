// Actual original/owner source-only regression for the fast retained draft
// path. Call from the existing hosted fixture with its already parsed PDF.
// No model, OCR, new render, original transfer, or physical Save claim.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import * as semantic from '../src/source-semantic-group.mjs';
import * as coverage from '../src/upload-coverage.mjs';
import * as tech from '../src/public-technical-phrases.mjs';
import * as draft from '../src/reviewed-results-pack.mjs';
import * as core from '../src/core.mjs';
import * as domain from '../src/approved-domain-relations.mjs';
import {defaultTerms} from '../src/glossary.mjs';
import {detectDocumentProfile} from '../src/document-profile.mjs';
import {detectAutomaticMemoryScopeForDocument} from '../src/automatic-translation-memory.mjs';
import {verifiedCanonicalPublicSourceOrigin} from '../src/verified-public-query.mjs';
import {projectRequiredTerminology} from '../src/required-chamber-terminology.mjs';
import {readCassetteFeedLimit} from '../src/procedure-zh.mjs';
import {acceptsApprovedEtchText} from '../src/etch-equipment-terms.mjs';
import {acceptsApprovedBrandText} from '../src/approved-consumable-brands.mjs';
import {reviewedMemoryOverridePresent} from '../src/reviewed-memory-revalidation.mjs';
import {fileCorrectionScope} from '../src/translation-memory.mjs';
import {maintenanceContext} from '../src/translation-quality.mjs';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
const H=x=>createHash('sha256').update(x).digest('hex');
export async function verifyInstalledReviewedNativeRestore({app,doc,source,page,expected}){
 const edition=H(source);assert.equal(doc.fileDigest,edition);
 const sections=doc.sections,profile=detectDocumentProfile(sections),scope=detectAutomaticMemoryScopeForDocument(doc,profile),
  terms=core.parseGlossary(defaultTerms(profile)),revision=['current'],job={doc,profile,automaticScope:scope,sections:[],cassetteFeedContext:null};
 const recipe=packs.find(p=>p.rawSHA===edition)?.recipe,prior=draft.readBundledDraftResult({origin:verifiedCanonicalPublicSourceOrigin(edition,source.length,sections.length),sections,recipe});assert.ok(prior);
 const a=app.indexOf('async function prepareInstalledReviewedNativeGroups('),b=app.indexOf('async function restoreBundledDraftReading(',a);assert.ok(a>=0&&b>a);
 const env={...semantic,...coverage,...tech,...draft,...core,...domain,scopeFor:()=>profile,termsFor:()=>terms,reviewedMemoryOverridePresent,activePrivateEntriesFor:()=>[],memoryScopeFor:()=>profile,fileCorrectionScope,readCassetteFeedLimit,acceptsApprovedEtchText,acceptsApprovedBrandText,projectRequiredTerminology};
 const run=new Function(...Object.keys(env),app.slice(a,b)+'return prepareInstalledReviewedNativeGroups;')(...Object.values(env));
 const s=sections[page-1],lines=s.units.map(u=>u.orig),whole=sections.flatMap(x=>x.units.map(u=>u.orig)),context={nativePageLines:lines,nativeDocumentLines:whole,nativePageUnits:s.units,nativePageView:s.view,nativePageRotation:s.view.rotation,nativeDocumentRef:doc,nativeSectionRef:s,maintenanceContext:maintenanceContext(lines),documentMaintenanceContext:maintenanceContext(whole),automaticMemoryScope:scope,documentDigest:edition,sourcePage:page};
 const proof=coverage.captureImageCoverageContext(doc,page,revision,coverage.captureDocumentSourceContext(doc));assert.ok(proof);
 const input={prior,terms,context,sourceProof:proof,revision,readRevision:()=>revision,current:()=>true,blocked:()=>false,overrides:[],technical:await tech.preparePublicTechnicalPhrasePage(doc,s,{terms}),seeds:new Map()};
 const current=await run(job,s,input);assert.ok(current);
 const singleton=current.readings.filter(q=>q.group.role==='native-reviewed-singleton');
 const actualOrdinals=singleton.map(q=>q.group.members[0].ordinal).sort((a,b)=>a-b),expectedOrdinals=expected.slice().sort((a,b)=>a-b);
 if(JSON.stringify(actualOrdinals)!==JSON.stringify(expectedOrdinals)){
  console.log(JSON.stringify({stage:'installed-reviewed-native-singleton-first-mismatch',page,edition,expected:expectedOrdinals.map(ordinal=>({ordinal,sourceSHA:H(s.units[ordinal].orig)})),actual:current.readings.map(q=>({role:q.group.role,members:q.group.members.map(m=>({page:m.page,ordinal:m.ordinal,sourceSHA:H(sections[m.page-1].units[m.ordinal].orig)})),targetSHA:H(q.reading.text)}))}));
 }
 assert.deepEqual(actualOrdinals,expectedOrdinals,'current exact reviewed singleton(s) must precede retained per-line drafts');
 for(const q of singleton){assert.equal(q.reading.sourceOnly,true);assert.equal(q.reading.paintAuthority,false);assert.ok(q.current()&&semantic.commitContinuedParagraphReading(q.reading,doc,q.current));assert.ok(semantic.continuedParagraphReadingCurrent(q.reading,doc));}
 const forged=await run(job,s,{...input,prior:{...prior}});assert.equal(forged?.readings?.length,0,'copying archived result cannot supply installed custody');
 const blocked=await run(job,s,{...input,overrides:s.units.map(()=>({manual:'synthetic override'}))});assert.equal(blocked?.readings?.length,0,'owner overrides retain precedence');
 return singleton.length;
}

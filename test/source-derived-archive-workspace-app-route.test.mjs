import test from 'node:test';import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import {readBundledDraftResult,readEarlyBundledDraft,readCurrentSourceDerivedArchiveWorkspace,readCurrentPartialSourceDerivedArchiveWorkspace} from '../src/reviewed-results-pack.mjs';
import {verifiedCanonicalPublicSourceOrigin} from '../src/verified-public-query.mjs';
import {exportBodyReceipt,exportImageReceipt} from '../src/workspace.mjs';
const AsyncFunction=Object.getPrototypeOf(async function(){}).constructor;
test('actual addOne exact portable workspace path selects current installed reading before generic per-row restore',async()=>{
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
 const marker='if(!automatic&&!resume&&!fullSopOffline&&!syntheticPublic&&standardDefaults',start=app.indexOf(marker);
 const end=app.indexOf('if(automatic){',start);assert.ok(start>app.indexOf('async function addOne(')&&end>start&&end<app.indexOf('const restoreTerms=receipt.length'));
 const route=app.slice(start,end).trim();
 assert.match(route,/readBundledDraftResult\(/);assert.match(route,/await restoreBundledDraftReading\(j,prior,\{workspace:\{storedBody:receipt,storedImages:imageSections\}\}\)\)return j/);
 const restoreStart=app.indexOf('async function restoreBundledDraftReading('),restoreEnd=app.indexOf('async function prepareLazyDraftPage(',restoreStart),restore=app.slice(restoreStart,restoreEnd);
 assert.ok(restore.indexOf('readCurrentSourceDerivedArchiveWorkspace(')>restore.indexOf('const overrides=retainedDraftOverridePlan('));
 assert.ok(restore.indexOf('readCurrentSourceDerivedArchiveWorkspace(')<restore.indexOf('const plans=await Promise.all('));
 assert.match(restore,/workspace&&!archiveWorkspace\?\.current\(\)\)return false/);assert.match(restore,/workspace&&!archiveWorkspace.current\(\)/);
 const p=packs.find(x=>x.id==='tel-oxs-appnote'),original=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe});
 const stored=structuredClone(exportBodyReceipt(original.body)),images=structuredClone(exportImageReceipt(original.images)),j={doc:{fileDigest:p.rawSHA,sections:structuredClone(p.nativeSkeleton),publicManual:{id:p.id,key:p.edition}},sections:[],imageSections:[]},file={};
 const overrides={body:original.body.map(r=>r.lines.map(()=>null)),images:original.images.map(r=>r.lines.map(()=>null))};
 let invoked=0,partialInvoked=0;
 const scopeDependencies={corrections:[],termsFor:()=>new Map(),memoryScopeFor:()=>'',fileCorrectionScope:()=>'',scopeFor:()=>'',automaticMemory:[],coverageRevision:()=>[],retainedDraftOverridePlan:()=>overrides,memoryOption:{checkbox:{checked:false}},sourceConflictFor:()=>null,findScopedCorrection:()=>null,reviewedMemoryOverridePresent:()=>false,activePrivateEntriesFor:()=>[],readCurrentPartialSourceDerivedArchiveWorkspace:input=>{partialInvoked++;const r=readCurrentPartialSourceDerivedArchiveWorkspace(input);assert.ok(r?.current());assert.equal(r.read(1),null,'edited page stays ordinary');assert.ok(r.read(2)?.current(),'unchanged source page reuses exact current archive');return r;}};
 const run=new AsyncFunction('automatic','resume','fullSopOffline','syntheticPublic','standardDefaults','receipt','imageSections','repairs','glossary','imageGlossary','j','file','activeGlossary','readBundledDraftResult','readOrdinaryPublicLayoutOrigin','document','restoreBundledDraftReading',...Object.keys(scopeDependencies),'let partialWorkspaceArchive=null,partialWorkspacePrior=null;\n'+route+'\nreturn null;');
 const call=(receipt,standardDefaults=true,repairs=[],stamp='default')=>run(false,null,false,false,standardDefaults,receipt,images,repairs,stamp,'default',j,file,()=> 'default',readBundledDraftResult,()=>verifiedCanonicalPublicSourceOrigin(p.rawSHA,p.rawBytes,p.pages),{querySelector:()=>({content:p.recipe})},async(job,prior,{workspace})=>{
  invoked++;const r=readCurrentSourceDerivedArchiveWorkspace({prior,documentSHA:job.doc.fileDigest,sections:job.doc.sections,storedBody:workspace.storedBody,storedImages:workspace.storedImages,overrides,blocked:()=>false,current:()=>true});
  if(!r?.current())return false;job.sections=r.body;job.imageSections=r.images;return true;
 },...Object.values(scopeDependencies));
 assert.equal(await call(stored),j);assert.equal(j.sections[0].result[0],original.body[0].result[0]);assert.notEqual(j.sections[0].result[0],j.sections[0].lines[0]);assert.equal(invoked,1);
 const altered=structuredClone(stored);altered[0].result[0]=altered[0].lines[0];assert.equal(await call(altered),null);assert.equal(invoked,2);assert.equal(partialInvoked,1);
 assert.equal(await call(stored,false),null);assert.equal(await call(stored,true,[{}]),null);assert.equal(await call(stored,true,[],'edited glossary'),null);assert.equal(invoked,2);assert.equal(partialInvoked,1);
});

test('early exact archive stamps the actual source-derived document glossary before portable save',async()=>{
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),start=app.indexOf('const readingBody=projectEarlyTrailingUrlBody(raw.sha,prior.body)'),end=app.indexOf("j.reviewedPackCheck='draft-early';return j;",start);
 assert.ok(start>=0&&end>start);
 const route=app.slice(start,end);assert.match(route,/const profile=detectDocumentProfile\(prior\.body\.map\([\s\S]*?text/);assert.match(route,/j\.profile=profile/);assert.match(route,/j\.glossary=j\.imageGlossary=activeGlossary\(j\)/);
 const {detectDocumentProfile}=await import('../src/document-profile.mjs'),{automaticGlossaryForProfile}=await import('../src/automatic-workflow.mjs'),{defaultTerms}=await import('../src/glossary.mjs');
 for(const id of ['tel-oxs-appnote','asml-cornell-job-programming']){
  const p=packs.find(x=>x.id===id),prior=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe});
  const profile=detectDocumentProfile(prior.body.map(row=>({units:row.lines.map(text=>({text}))})));
  assert.equal(profile,detectDocumentProfile(p.nativeSkeleton));
  const glossary=automaticGlossaryForProfile(profile,defaultTerms('auto'));
  assert.ok(glossary.length);assert.equal(glossary,automaticGlossaryForProfile(detectDocumentProfile(p.nativeSkeleton),defaultTerms('auto')));
 }
});

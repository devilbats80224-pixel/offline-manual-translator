import test from 'node:test';import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import {readEarlyBundledDraft,readCurrentSourceDerivedArchiveWorkspace} from '../src/reviewed-results-pack.mjs';
import {verifiedCanonicalPublicSourceOrigin} from '../src/verified-public-query.mjs';
import {exportBodyReceipt,exportImageReceipt} from '../src/workspace.mjs';
import {compileSourceExtraction} from './source-extraction-closure.mjs';
import {fileCorrectionScope} from '../src/translation-memory.mjs';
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
 let invoked=0;
 const run=await compileSourceExtraction({sourceURL:new URL('../src/app.mjs',import.meta.url),source:app,body:route,async:true,mockImports:['readOrdinaryPublicLayoutOrigin'],prelude:`const {automatic,resume,fullSopOffline,syntheticPublic,standardDefaults,imageSections,repairs,glossary,imageGlossary,j,file,activeGlossary,document,restoreBundledDraftReading,corrections,termsFor,scopeFor,memoryScopeFor,automaticMemory,coverageRevision,memoryOption,sourceConflictFor,activePrivateEntriesFor}=ctx;let receipt=ctx.receipt,partialWorkspaceArchive=null,partialWorkspacePrior=null;`,suffix:`ctx.partial=partialWorkspaceArchive;ctx.prior=partialWorkspacePrior;ctx.receiptAfter=receipt;return null;`});
 let last;
 const call=async(receipt,standardDefaults=true,repairs=[],stamp='default')=>{
  const corrections=[],automaticMemory=[],scope=fileCorrectionScope('fab',p.rawSHA),terms=new Map();
  const ctx={automatic:false,resume:null,fullSopOffline:false,syntheticPublic:false,standardDefaults,receipt,imageSections:images,repairs,glossary:stamp,imageGlossary:'default',j,file,activeGlossary:()=> 'default',readOrdinaryPublicLayoutOrigin:()=>verifiedCanonicalPublicSourceOrigin(p.rawSHA,p.rawBytes,p.pages),document:{querySelector:()=>({content:p.recipe})},corrections,automaticMemory,termsFor:()=>terms,scopeFor:()=> 'fab',memoryScopeFor:()=>scope,coverageRevision:()=>['default'],memoryOption:{checkbox:{checked:false}},sourceConflictFor:()=>null,activePrivateEntriesFor:()=>[],restoreBundledDraftReading:async(job,prior,{workspace})=>{
   invoked++;const r=readCurrentSourceDerivedArchiveWorkspace({prior,documentSHA:job.doc.fileDigest,sections:job.doc.sections,storedBody:workspace.storedBody,storedImages:workspace.storedImages,overrides,blocked:()=>false,current:()=>true});
   if(!r?.current())return false;job.sections=r.body;job.imageSections=r.images;return true;
  }};last=ctx;return run(ctx);
 };
 assert.equal(await call(stored),j);assert.equal(j.sections[0].result[0],original.body[0].result[0]);assert.notEqual(j.sections[0].result[0],j.sections[0].lines[0]);assert.equal(invoked,1);
 const altered=structuredClone(stored);altered[0].result[0]=altered[0].lines[0];assert.equal(await call(altered),null);assert.equal(invoked,2);
 // The new partial branch independently retains only unchanged archived pages;
 // the edited first page still proceeds to the generic per-row restore.
 assert.ok(last.partial?.current());assert.ok(last.partial.pages.length>0);assert.ok(!last.partial.pages.includes(1));assert.equal(last.partial.read(1),null);assert.ok(last.partial.read(last.partial.pages[0])?.current());assert.notEqual(last.receiptAfter,altered);assert.equal(last.receiptAfter[0],altered[0]);const retainedPage=last.partial.pages[0],priorTarget=altered[retainedPage-1].result[0];altered[retainedPage-1].result[0]='異動';assert.equal(last.partial.read(retainedPage),null);altered[retainedPage-1].result[0]=priorTarget;assert.equal(last.partial.read(retainedPage),null);
 assert.equal(await call(stored,false),null);assert.equal(await call(stored,true,[{}]),null);assert.equal(await call(stored,true,[],'edited glossary'),null);assert.equal(invoked,2);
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

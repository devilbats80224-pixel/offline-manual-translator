import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import packs from '../src/public-draft-result-pack.json' with{type:'json'};
import * as readers from '../src/reviewed-results-pack.mjs';
import {exportBodyReceipt,exportImageReceipt} from '../src/workspace.mjs';

test('exact complete portable workspace reuses only the current canonical installed source archive before eager parser',async()=>{
 const prepare=readers.readCompleteCurrentArchiveWorkspaceEarly;
 assert.equal(typeof prepare,'function');
 const p=packs.find(x=>x.id==='yale-kla-p7'),pin={sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe},prior=readers.readEarlyBundledDraft(pin),storedBody=structuredClone(exportBodyReceipt(prior.body)),storedImages=structuredClone(exportImageReceipt(prior.images));
 let current=true,scopeCurrent=true;
 const overrides={body:prior.body.map(r=>r.lines.map(()=>null)),images:prior.images.map(r=>r.lines.map(()=>null))};
 const scope=sections=>({current:()=>scopeCurrent&&sections.length===8,overrides,blocked:()=>false});
 const args={prior,...pin,storedBody,storedImages,current:()=>current,prepareScope:scope};
 const proof=await prepare(args);assert.ok(proof?.current());assert.equal(proof.body[0],prior.body[0]);assert.equal(proof.images[0],prior.images[0]);
 assert.equal(proof.body.length,8);assert.equal(proof.images.length,8);
 assert.equal(proof.body.reduce((n,r)=>n+r.lines.length,0),179);assert.equal(proof.images.reduce((n,r)=>n+r.lines.length,0),105);
 assert.equal(proof.sourceOnly,true);assert.equal(proof.paintAuthority,false);assert.equal(proof.saveAuthority,false);assert.equal(proof.automaticStore,false);
 const changedBody=structuredClone(storedBody);changedBody[0].result[0]+='修改';
 const changedImages=structuredClone(storedImages);changedImages[4].result[0]+='修改';
 for(const mutation of [{sha:'0'.repeat(64)},{bytes:pin.bytes+1},{recipe:'0'.repeat(64)},{prior:structuredClone(prior)},{storedBody:changedBody},{storedImages:changedImages},{storedBody:storedBody.slice(1)},{prepareScope:()=>null},{prepareScope:()=>({...scope([]),current:()=>true,blocked:()=>true})}]){
  assert.equal(await prepare({...args,...mutation}),null);
 }
 scopeCurrent=false;assert.equal(proof.current(),false);scopeCurrent=true;assert.equal(proof.current(),false);
 const second=await prepare(args);assert.ok(second?.current());storedBody[0].result[0]+='修改';assert.equal(second.current(),false);
 storedBody[0].result[0]=prior.body[0].result[0];assert.equal(second.current(),false);
 current=false;assert.equal(await prepare(args),null);
});

test('actual addOne and workspace-open select exact early current receipt without eager parsing, while ordinary fallback stays intact',async()=>{
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
 const start=app.indexOf('async function addOne('),end=app.indexOf('j.doc=await openLayout(',start),route=app.slice(start,end);
 assert.match(route,/workOptions\.workspaceRestore===true/);
 assert.match(route,/readCompleteCurrentArchiveWorkspaceEarly\(/);
 assert.match(route,/if\(automatic\|\|workspaceArchive\?\.current\(\)\)/);
 assert.match(route,/j\.earlyDraft=\{[^}]*workspaceCurrent/);
 assert.ok(end>start);
 const handler=app.slice(app.indexOf("$('workspace-open').onchange"),app.indexOf('if(memoryPending)memoryBootstrap'));
 assert.match(handler,/workspaceRestore:true/);
 assert.match(handler,/restored\?\.earlyDraft\?\.workspaceCurrent\?\.\(\)/);
});

test('actual extracted complete workspace branch returns early on canonical Yale, all changed/foreign inputs reach eager path',async()=>{
 const {defaultTerms}=await import('../src/glossary.mjs'),{detectDocumentProfile}=await import('../src/document-profile.mjs'),{automaticGlossaryForProfile}=await import('../src/automatic-workflow.mjs');
 const {deriveConsumableTerms,catalogConflict}=await import('../src/document-consumables.mjs'),{reviewedCorpusTerms}=await import('../src/verified-corpus-terms.mjs'),{applyCatalogFacts}=await import('../src/public-catalog.mjs');
 const {resolveScopedLexicalTerms,scopedLexicalConflict}=await import('../src/scoped-lexical-resolution.mjs'),{parseGlossary}=await import('../src/core.mjs'),{verifiedPublicSource}=await import('../src/verified-public-query.mjs');
 const {detectCorrectionScope,fileCorrectionScope}=await import('../src/translation-memory.mjs'),{retainedDraftOverridePlan}=await import('../src/retained-draft-local-overrides.mjs');
 const {projectEarlyTrailingUrlBody}=await import('../src/public-trailing-url-host-intent.mjs'),{createOrdinaryExactPublicFigureReadiness}=await import('../src/ordinary-exact-public-figure-readiness.mjs'),{hasOnlyBundledVerifiedContextualMemory}=await import('../src/verified-contextual-backfill.mjs');
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),start=app.indexOf('async function addOne('),begin=app.indexOf('  try{',start)+6,end=app.indexOf('    if(!resume&&j.retainedPreviewPlan)',begin);
 assert.ok(start>=0&&begin>start&&end>begin);
 const route=app.slice(begin,end)+'\nreturn null;';
 const p=packs.find(x=>x.id==='yale-kla-p7'),pin={sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe},prior=readers.readEarlyBundledDraft(pin),profile=detectDocumentProfile(prior.body.map(row=>({units:row.lines.map(text=>({text}))}))),stamp=automaticGlossaryForProfile(profile,defaultTerms('auto'));
 const stored=structuredClone(exportBodyReceipt(prior.body)),images=structuredClone(exportImageReceipt(prior.images));
 const AsyncFunction=Object.getPrototypeOf(async function(){}).constructor,run=new AsyncFunction('env','const {'+[
 'resume','__LITE__','fullSopOffline','syntheticPublic','automatic','nativeHostPreview','file','$','defaultTerms','corrections','memoryOption','hasOnlyBundledVerifiedContextualMemory','automaticMemory','prepareDeferredPdfUpload','j','document','preloadCanonicalInstalledDraftFrames','readEarlyBundledDraft','projectEarlyTrailingUrlBody','detectDocumentProfile','activeGlossary','createOrdinaryExactPublicFigureReadiness','workOptions','receipt','imageSections','repairs','glossary','imageGlossary','readCompleteCurrentArchiveWorkspaceEarly','automaticGlossaryForProfile','deriveConsumableTerms','publicCatalog','reviewedCorpusTerms','resolveScopedLexicalTerms','parseGlossary','verifiedPublicSource','detectCorrectionScope','fileCorrectionScope','retainedDraftOverridePlan','catalogConflict','scopedLexicalConflict','catalogStamp'].join(',')+'}=env;let rawUpload=null;'+route);
 const file={name:'public-yale.pdf',size:pin.bytes};
 const env={resume:null,__LITE__:false,fullSopOffline:false,syntheticPublic:false,automatic:false,nativeHostPreview:null,file,$:id=>({value:id==='profile'?'auto':defaultTerms('auto')}),defaultTerms,corrections:[],memoryOption:{checkbox:{checked:true}},hasOnlyBundledVerifiedContextualMemory,automaticMemory:[],prepareDeferredPdfUpload:async()=>({...pin,token:{}}),document:{querySelector:()=>({content:pin.recipe})},preloadCanonicalInstalledDraftFrames:readers.preloadCanonicalInstalledDraftFrames,readEarlyBundledDraft:readers.readEarlyBundledDraft,projectEarlyTrailingUrlBody,detectDocumentProfile,activeGlossary:j=>automaticGlossaryForProfile(j.profile,defaultTerms('auto')),createOrdinaryExactPublicFigureReadiness,workOptions:{workspaceRestore:true},receipt:stored,imageSections:images,repairs:[],glossary:stamp,imageGlossary:stamp,readCompleteCurrentArchiveWorkspaceEarly:readers.readCompleteCurrentArchiveWorkspaceEarly,automaticGlossaryForProfile,deriveConsumableTerms,publicCatalog:{apply:(terms,sections)=>applyCatalogFacts(terms,sections,[])},reviewedCorpusTerms,resolveScopedLexicalTerms,parseGlossary,verifiedPublicSource,detectCorrectionScope,fileCorrectionScope,retainedDraftOverridePlan,catalogConflict,scopedLexicalConflict,catalogStamp:map=>JSON.stringify([[...map].sort(),[...(map.conflicts??[])].sort()])};
 const call=patch=>run({...env,j:{file,sections:[],storedRecoveryTrace:{route:'manual-enter',receiptPages:0,owners:[]}},...patch});
 const result=await call({});assert.ok(result?.earlyDraft?.workspaceCurrent?.());assert.equal(result.doc,undefined);assert.equal(result.storedRecoveryTrace.route,'early-installed');assert.equal(result.sections.length,8);assert.equal(result.imageSections.length,8);assert.equal(result.glossary,stamp);
 const bad=structuredClone(stored);bad[0].result[0]+='修改';
 for(const patch of [{receipt:bad},{imageSections:images.slice(1)},{glossary:'edited'},{repairs:[{}]},{automaticMemory:[{key:'foreign'}]},{corrections:[{}]},{workOptions:{}},{prepareDeferredPdfUpload:async()=>({...pin,sha:'0'.repeat(64),token:{}})}])assert.equal(await call(patch),null);
});

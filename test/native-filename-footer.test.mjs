import {holdStaleFallbackOwner,revokeStaleFallbackOwnerDrafts,staleFallbackOwnerDraft} from '../src/current-fallback-owner-draft.mjs';
import legacyOfficePins from '../src/legacy-office-pins.json' with {type:'json'};
import legacyXlsCfbPins from '../src/legacy-xls-cfb-pins.json' with {type:'json'};
import {coreDraftCataloguePlugin} from '../scripts/core-draft-catalog-pack.mjs';
import {reviewedMemoryOverridePresent} from '../src/reviewed-memory-revalidation.mjs';
import {fileCorrectionScope} from '../src/translation-memory.mjs';
import {projectRequiredTerminology} from '../src/required-chamber-terminology.mjs';
import {liteCataloguePlugin} from '../scripts/lite-catalog-pack.mjs';
import test from 'node:test';import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';import {readFile} from 'node:fs/promises';import {runInNewContext} from 'node:vm';
import {isOfficeSourceDocument,readOfficeSourceUnit} from "../src/office-source.mjs";
import {boundedSourceSHA256} from '../src/bounded-source-sha.mjs';
import {publicFilenameFooterSource,verifiedPublicFilenameFooterLiteral} from '../src/native-filename-footer.mjs';
import catalog from '../src/native-filename-footer-catalog.json' with {type:'json'};
const H=x=>createHash('sha256').update(x).digest('hex');
test('bounded synchronous shared source digest equals independent SHA256, no over-cap evaluation',()=>{
 for(const s of ['','a','°測試®','x'.repeat(55),'x'.repeat(56),'x'.repeat(64),'x'.repeat(65),'中'.repeat(65536)])assert.equal(boundedSourceSHA256(s),H(s));
 assert.equal(boundedSourceSHA256('x'.repeat(65537)),null);
});
test('exact footer catalogue only admits source plus complete context and real native geometry, not filename shape',()=>{
 assert.equal(catalog.length,113);assert.equal(new Set(catalog.map(r=>r.edition+':'+r.page+':'+r.index)).size,113);
 const metalFooter=catalog.filter(r=>r.document==='foamtec-35');assert.deepEqual(metalFooter.map(r=>[r.page,r.index]),[[1,2],[2,2],[3,2],[4,2]]);assert.equal(new Set(metalFooter.map(r=>r.sourceSHA)).size,1);assert.equal(new Set(metalFooter.map(r=>r.sourceAnchorSHA)).size,1);assert.equal(new Set(metalFooter.map(r=>r.sourceNativeSHA)).size,4);assert.equal(new Set(metalFooter.map(r=>r.nativeGraphSHA)).size,4);
 for(const r of catalog){
  for(const key of ['edition','sourceSHA','pageLinesSHA','prevSHA','nextSHA','boxSHA','sourceGeometrySHA','nativeGraphSHA',...(r.retainedExactSourceOwner?['retainedCaptureSHA']:['sourceNativeSHA','sourceAnchorSHA'])])assert.match(r[key],/^[a-f0-9]{64}$/u);
  for(const source of ['Unknown.doc','Chamber PM.docx','read file.docx before use','File.pdf\n','https://host.test/file.pdf']){
   const context={documentDigest:r.edition,sourcePage:r.page,sourceOrdinal:r.index,nativePageLines:Array(r.count).fill(source)};
   assert.equal(publicFilenameFooterSource(source,context),null);assert.equal(verifiedPublicFilenameFooterLiteral(source,context),false);
  }
 }
});
test('footer source and digest dependencies are in both actual native worker versions and semantic recipe',async()=>{
 const path=x=>readFile(new URL('../'+x,import.meta.url),'utf8'),packager=await path('build.mjs'),first=packager.indexOf('const nativeWorkerFiles='),last=packager.indexOf('const nativePdfWorker=',first);
 const files=['src/native-filename-footer.mjs','src/native-filename-footer-catalog.json','src/bounded-source-sha.mjs'];
 for(const opaque of [false,true]){
  const version=modified=>runInNewContext('(async()=>{'+packager.slice(first,last)+'return nativeWorkerVersion;})()',{nativeWorkerBuild:true,trainedPublic:false,nativeOpaqueReview:opaque,createHash,readFile:async f=>(await path(f))+(modified===f?'\n// changed':'')});
  const before=await version(null);for(const f of files)assert.notEqual(await version(f),before,f);
 }
 assert.match(packager,/'native-filename-footer','bounded-source-sha','native-filename-footer-lite'/);
 assert.match(packager,/nativeFilenameFooterPack=await readFile\('src\/native-filename-footer-catalog\.json'/);
 // Evaluate the actual recipe expression rather than pinning adjacent
 // catalogue ordering; every independent source dependency must perturb it.
 const start=packager.indexOf("const recipe=createHash('sha256').update(JSON.stringify([");const end=packager.indexOf('const auditedLegacyRecipe=',start);assert.ok(start>=0&&end>start);
 const semanticFiles=await Promise.all([path('src/native-filename-footer.mjs'),path('src/bounded-source-sha.mjs')]),footer=await path('src/native-filename-footer-catalog.json'),layout=await path('src/layout.mjs');
 const inputs={trainedNative:false,trainedPublic:false,approvedNativeGroupExtentSHA:"test-current-source-extent",legacyOfficePins,legacyXlsCfbPins,createHash,readFile:async f=>path(f),lite:false,codec:[],mozilla:false,mozillaPins:null,lock:'lock',ocrAssets:[],nativeSerif:'serif',semanticFiles,canonicalFragmentDecoderSHA:'decoder',portions:[],positiveApprovedIndex:'positive',retiredSemanticFrameCustodySHA:createHash('sha256').update(await path('scripts/retired-semantic-frame-custody.mjs')).update(await path('src/current-qualified-semantic-revision-custody.json')).digest('hex'),publicTechnicalPack:'technical',publicReconstructedBodyPack:'reconstructed',reviewedCompleteNativePack:'complete',contextualBackfillPack:'contextual',currentContextualSeedSHA:createHash('sha256').update(await path('src/reviewed-public-contextual-seed.json')).digest('hex'),retiredContextualBundleSHA:createHash('sha256').update(await path('src/retired-bundled-contextual-memory-keys.json')).digest('hex'),nativeFilenameFooterPack:footer,reviewedLegacyProductRolePack:'legacy-product',historicalDraftCatalogueSHA:'historical',exactNaerApproved:'naer',layout,officeStart:layout.indexOf('function zip(buf){'),officePreview:layout.indexOf('  const preview=createOfficeOriginalLayoutPreview('),presentationStart:layout.indexOf('function presentation(buffer)'),presentationPreview:layout.indexOf(' const preview=createOfficeOriginalLayoutPreview('),nativeStart:layout.indexOf('async function pdf(buffer,'),b:layout.indexOf('  async function regionCanvas('),entryStart:layout.indexOf('export async function openLayout(file,progress,'),entryEnd:layout.indexOf('export async function openSopVerifiedRegion(')};
 const recipe=changed=>runInNewContext('(async()=>{'+packager.slice(start,end)+'return recipe;})()',{...inputs,...changed});
 const base=await recipe({});assert.notEqual(await recipe({nativeFilenameFooterPack:footer+'\n'}),base);for(const i of [0,1])assert.notEqual(await recipe({semanticFiles:semanticFiles.map((v,j)=>j===i?v+'\n':v)}),base);
 assert.notEqual(await recipe({reviewedLegacyProductRolePack:'changed'}),base);assert.notEqual(await recipe({retiredSemanticFrameCustodySHA:'changed'}),base);assert.notEqual(await recipe({currentContextualSeedSHA:'changed'}),base);assert.notEqual(await recipe({retiredContextualBundleSHA:'changed'}),base);
});
test('fresh, restore and partial actual app branches preserve original footer without paint/hints and recheck live commit',async()=>{
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
 assert.match(app,/restoreFooterDrafts=sourcePage\.units\.flatMap[\s\S]*?currentFilenameFooter\(j,u,restoredContext,k,restoreTerms\)[\s\S]*?stagedMemory=Boolean\(originalReceipt\.nativeLabelReadings\?\.length\)\|\|reviewedMemory\.actions\.size>0\|\|restoreFooterDrafts\.length>0[\s\S]*?if\(restoreFooterUnits\.has\(u\)\)\{trace\?\.stages\.push\('filename-footer-current'\);continue;\}/);
 assert.match(app,/restoreFooterDrafts\.some\(\(\{current\}\)=>!current\(\)\)[\s\S]*?for\(const \{u,k\} of restoreFooterDrafts\)[\s\S]*?put\(u,null\)/);
 assert.match(app,/if\(currentFilenameFooter\(j,u,renderContext,s\.units\.indexOf\(u\),terms,correctionSnapshot\)\)[\s\S]*?sourceFilenameFooter:true,sourceFooterCurrent\},remembered:null,builtinText:null,autoHit:null/);
 assert.match(app,/if\(currentFilenameFooter\(j,u,partialContext,k,terms\)\)\{[\s\S]*?footerCurrent\.push[\s\S]*?revisedResults\[k\]=u\.text;revisedUnresolved\[k\]=false;stagedPuts\.push\(\(\)=>u\.put\(null\)\);continue;/);
 assert.match(app,/footerCurrent\.some\(check=>!check\(\)\)/);
 assert.doesNotMatch(app,/\$\('learning-collect'\)\.checked/u);
 assert.match(app,/if\(draft\.sourceFilenameFooter\)\{[\s\S]*?u\.put\(null\);\s*\}else if\(draft\.sourceInstitutionHeader\)/u);
 assert.match(app,/if\(draft\.sourceFilenameFooter\)\{[\s\S]*?draft\.sourceFooterCurrent\?\.\(\)[\s\S]*?u\.put\(null\)/);
});
test('actual independent no-model CI resolver excludes full footer data and retains previous no-role behavior',async()=>{
 const fs=await import('node:fs/promises'),path=await import('node:path'),{build}=await import('esbuild');
 const packager=await fs.readFile(new URL('../build.mjs',import.meta.url),'utf8'),start=packager.indexOf('const plugins=lite?'),end=packager.indexOf('const syntheticPublic=',start);
 assert.ok(start>=0&&end>start);
 const pluginsFor=new Function('lite','path','liteCataloguePlugin','coreDraftCataloguePlugin',packager.slice(start,end)+'return plugins;');
 const resolveDir=path.default?.resolve('src')??path.resolve('src');
 const config={stdin:{contents:"import {verifiedPublicFilenameFooterLiteral} from './native-filename-footer.mjs';globalThis.testFooterRole=verifiedPublicFilenameFooterLiteral;",resolveDir},bundle:true,write:false,minify:true,platform:'browser',format:'iife',metafile:true};
 const full=await build({...config,plugins:pluginsFor(false,path.default??path,liteCataloguePlugin,coreDraftCataloguePlugin)});
 const lite=await build({...config,plugins:pluginsFor(true,path.default??path,liteCataloguePlugin,coreDraftCataloguePlugin)});
 const names=x=>Object.keys(x.metafile.inputs);
 assert.ok(names(full).some(x=>x.endsWith('/native-filename-footer-catalog.json')||x.endsWith('native-filename-footer-catalog.json')));
 assert.ok(names(lite).some(x=>x.endsWith('native-filename-footer-lite.mjs')));
 assert.ok(names(lite).every(x=>!x.endsWith('native-filename-footer-catalog.json')&&!x.endsWith('native-filename-footer.mjs')));
 const ctx={};runInNewContext(lite.outputFiles[0].text,ctx);assert.equal(ctx.testFooterRole('Known.docx',{}),false);
});
test('actual fresh page commit never yields between footer proof and result publication',async()=>{
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
 const start=app.indexOf('const contextBatchPage=drafts.some'),end=app.indexOf('if(focus)return entry;',start);
 assert.ok(start>=0&&end>start);
 const overrideStart=app.indexOf('function reviewedMemoryOverride(j,u)'),overrideEnd=app.indexOf('function reviewedMemorySource(',overrideStart);assert.ok(overrideStart>0&&overrideEnd>overrideStart);
 const reviewedMemoryOverride=new Function('reviewedMemoryOverridePresent','corrections','memoryScopeFor','scopeFor','fileCorrectionScope',app.slice(overrideStart,overrideEnd)+'return reviewedMemoryOverride;')(reviewedMemoryOverridePresent,[],()=> 'fab:synthetic',()=> 'fab',fileCorrectionScope);
 const run=new Function('state','isOfficeSourceDocument','readOfficeSourceUnit','reviewedMemoryOverride','projectRequiredTerminology','holdStaleFallbackOwner','revokeStaleFallbackOwnerDrafts','staleFallbackOwnerDraft','return (async()=>{'+`
  let {drafts}=state;const {j,s,signal}=state,lines=[],texts=[],hints=[],unresolved=[];
  const associationToken={},associationRows=state.associationRows;
  const evidence={reviewedCompleteAssociations:state.reviewedCompleteAssociations??null},reviewedCompleteAssociationReadings=state.reviewedCompleteAssociationReadings??new WeakMap();
  let keptOriginal=0,review=false,caution=false;
  const syntheticPublic=false,speculative=false,automaticPage=false,focus=true,i=0,fullSopOffline=false;
  const verifiedPublicSource=()=>false,terms=new Map();
  const clearReviewedContextualNative=()=>{},canonicalMiraWipeReading=(source,target)=>target,guardDomainSenseDraft=(source,a)=>a;
  const proposeNativePaperSafetyLabel=()=>false,exactPrivateSlotsFor=()=>false,recordLearning=()=>{},queuePublicMaintenance=(job,section,rows)=>{if(job!==state.j||section!==state.s||rows!==state.drafts)throw Error('wrong public maintenance scope');state.researchQueued=(state.researchQueued||0)+1;};
  const updateBodyProgress=()=>{};const observeBodyCommitPhase=(phase,page)=>{if(page!==state.s.p)throw Error('wrong page observation');state.phases.push(phase);};
  const $=()=>({checked:false}),setTimeout=f=>{state.yields++;state.live=false;f();};
  `+app.slice(start,end)+'return entry;})()');
 const invoke=state=>run(state,isOfficeSourceDocument,readOfficeSourceUnit,reviewedMemoryOverride,projectRequiredTerminology,holdStaleFallbackOwner,revokeStaleFallbackOwnerDrafts,staleFallbackOwnerDraft);
 const setup=(footer,live=true)=>{
  const puts=[],units=Array.from({length:4},(_,i)=>({text:'source'+i,put:value=>puts.push([i,value])}));
  const state={live,yields:0,puts,phases:[],associationRows:[],signal:{aborted:false},s:{p:1,label:'page',units}};
  state.j={doc:{sections:[state.s]}};
  state.drafts=units.map((u,i)=>({u,a:{text:u.text,caution:false,review:false,...(footer&&i===1?{sourceFilenameFooter:true,sourceFooterCurrent:()=>state.live}:{})},remembered:null,builtinText:null,autoHit:null}));
  return state;
 };
 const current=setup(true);const entry=await invoke(current);assert.equal(current.yields,0);assert.equal(current.live,true);assert.equal(current.puts.length,4);assert.equal(entry.result.length,4);assert.equal(current.associationRows.length,4);assert.ok(current.associationRows.every(r=>r.disposition==='not-verified'));
 const stale=setup(true,false);await assert.rejects(invoke(stale),/頁尾來源已變更/);assert.equal(stale.puts.length,0);assert.equal(stale.associationRows.length,0);
 const aborted=setup(true);aborted.signal.aborted=true;await assert.rejects(invoke(aborted),/頁尾來源已變更/);assert.equal(aborted.puts.length,0);
 const moved=setup(true);[moved.s.units[1],moved.s.units[2]]=[moved.s.units[2],moved.s.units[1]];await assert.rejects(invoke(moved),/頁尾來源已變更/);assert.equal(moved.puts.length,0);
 const combined=setup(true);combined.drafts[2].reviewedMemoryCurrent=()=>combined.live;const combinedEntry=await invoke(combined);assert.equal(combinedEntry.result.length,4);assert.equal(combined.yields,0);assert.equal(combined.puts.length,4);
 const staleMemory=setup(true);staleMemory.drafts[2].reviewedMemoryCurrent=()=>false;await assert.rejects(invoke(staleMemory),/已核對譯文來源已變動/);assert.equal(staleMemory.puts.length,0);
 const normal=setup(false);await invoke(normal);assert.equal(normal.yields,1);assert.equal(normal.puts.length,4);
});

test('four retained exact recurring footer source graphs require their own native owner rather than translation or arbitrary filename',async()=>{
 const {screenReading}=await import('../src/upload-coverage.mjs'),{default:manuals}=await import('../src/public-draft-result-pack.json',{with:{type:'json'}}),{recordNativeItemOwnership}=await import('../src/native-item-ownership.mjs'),{printedLiteralPolicy}=await import('../src/printed-literal-policy.mjs'),{renderText}=await import('../src/core.mjs');
 const m=manuals.find(x=>x.id==='foamtec-33'),pins=catalog.filter(r=>r.retainedExactSourceOwner===true);assert.deepEqual(pins.map(r=>r.page),[3,4,9,10]);
 for(const pin of pins){
  // Existing actual retained original source/geometry; controlled synthetic
  // native owner receipt only for source-policy regression. The public
  // original-source fixture separately verifies the real raw item in CI.
  const s=structuredClone(m.nativeSkeleton[pin.page-1]),u=s.units[pin.index],[b]=u.boxes,source=u.orig,ctx={documentDigest:m.rawSHA,sourcePage:pin.page,sourceOrdinal:pin.index,nativePageLines:s.units.map(x=>x.orig),nativePageUnits:s.units,nativePageRotation:s.view.rotation,nativePageView:s.view,nativeSectionRef:s};
  assert.ok(publicFilenameFooterSource(source,ctx));assert.equal(verifiedPublicFilenameFooterLiteral(source,ctx),false,'copied retained geometry alone is not authority');
  const item={str:source,dir:'ltr',transform:[b.h,0,0,b.h,b.x,b.y],width:b.w,height:b.h,hasEOL:true,fontName:b.styleRuns[0].fontName};
  recordNativeItemOwnership({items:[item]},s,new Map([[b,[0]]]));assert.equal(verifiedPublicFilenameFooterLiteral(source,ctx),true);
  assert.equal(printedLiteralPolicy(source,ctx).preserve,true);assert.equal(screenReading(source,source.replace('Valve','閥'),ctx).state,'quality-screen');assert.equal(screenReading(source,source,ctx).state,'exact-printed-literal');assert.equal((await renderText(source,new Map(),()=>assert.fail('filename requires no provider'),ctx)).text,source);
  assert.equal(verifiedPublicFilenameFooterLiteral(source,{...ctx,documentDigest:'0'.repeat(64)}),false);
  assert.equal(verifiedPublicFilenameFooterLiteral(source,{...ctx,sourcePage:pin.page+1}),false);
  assert.equal(verifiedPublicFilenameFooterLiteral(source+' updated',ctx),false);
  b.y+=1;assert.equal(verifiedPublicFilenameFooterLiteral(source,ctx),false);
 }
});

test('same-edition recurring footer source can use another independently verified page with actual current native owner',async()=>{
 const {default:manuals}=await import('../src/public-draft-result-pack.json',{with:{type:'json'}}),{readEarlyBundledDraft,readBundledNativeSkeleton}=await import('../src/reviewed-results-pack.mjs'),{recordNativeItemOwnership,bindNativeItemOwnershipDocument}=await import('../src/native-item-ownership.mjs'),{screenReading}=await import('../src/upload-coverage.mjs'),{renderText}=await import('../src/core.mjs'),{printedLiteralPolicy}=await import('../src/printed-literal-policy.mjs');
 const m=manuals.find(x=>x.id==='tel-unity-drm'),prior=readEarlyBundledDraft({sha:m.rawSHA,bytes:m.rawBytes,recipe:m.recipe}),{sections}=await readBundledNativeSkeleton(prior.lazySource,{sha:m.rawSHA,bytes:m.rawBytes,recipe:m.recipe}),s=sections[0],i=2,u=s.units[i],[b]=u.boxes,source=u.orig;
 const priorPin=catalog.find(r=>r.document===m.id&&r.page===4);assert.equal(H(source),priorPin.sourceSHA);assert.equal(H(JSON.stringify([[b.x,b.y,b.w,b.h,b.noOverlay===true]])),priorPin.boxSHA);assert.equal(catalog.some(r=>r.document===m.id&&r.page===1),false);
 // Current source/box is from actual retained original extraction. The
 // isolated test recreates a controlled synthetic private raw receipt;
 // production requires the live native parser's document/owner binding.
 const doc={fileDigest:m.rawSHA,sections,nativeSourceItemAt:bindNativeItemOwnershipDocument(sections,m.rawSHA)},ctx={nativeDocumentRef:doc,documentDigest:m.rawSHA,sourcePage:1,sourceOrdinal:i,nativePageLines:s.units.map(u=>u.orig),nativePageUnits:s.units,nativePageView:s.view,nativePageRotation:s.view.rotation,nativeSectionRef:s};
 assert.equal(verifiedPublicFilenameFooterLiteral(source,ctx),false,'copied source graph alone cannot establish literal role');
 const raw={items:[{str:source,dir:'ltr',transform:[b.h,0,0,b.h,b.x,b.y],width:b.w,height:b.h,hasEOL:true,fontName:b.styleRuns[0].fontName}]};recordNativeItemOwnership(raw,s,new Map([[b,[0]]]));
 assert.equal(verifiedPublicFilenameFooterLiteral(source,ctx),true);
 const wrong=source.replace('Chamber','腔室');assert.equal(screenReading(source,wrong,ctx).state,'quality-screen');assert.equal(screenReading(source,source,ctx).state,'exact-printed-literal');assert.equal(printedLiteralPolicy(source,ctx).role,'verified-public-filename-footer');assert.equal((await renderText(source,new Map(),()=>assert.fail('no model for literal'),ctx)).text,source);
 assert.equal(verifiedPublicFilenameFooterLiteral('Open '+source,ctx),false);assert.equal(printedLiteralPolicy('Open '+source,ctx).approved,false);assert.equal(verifiedPublicFilenameFooterLiteral(source,{...ctx,nativeDocumentRef:null}),false);assert.equal(verifiedPublicFilenameFooterLiteral(source,{...ctx,documentDigest:'0'.repeat(64)}),false);
 assert.equal(verifiedPublicFilenameFooterLiteral(source,{...ctx,sourcePage:2}),false);
 const {inspectOrdinaryVisualPage}=await import('../src/ordinary-visual-completion.mjs');
 // Same retained original source and the actual unchanged filename shape
 // from current rendered page. The existing fixture's private owner
 // receipt is reused, without reparsing or rendering a different page.
 const body={lines:ctx.nativePageLines.slice(),result:ctx.nativePageLines.slice()},image={lines:[],result:[]},frame={page:1,sourceSHA:m.rawSHA,current:()=>true,rows:[{rowId:i,source,translation:source,boxes:[[136,1130,335,1146]]}],layout:[],overflow:[]};
 // Other untranslated / unplaced content remains held; only this exact
 // current printed filename leaves the reading hold.
 const without=inspectOrdinaryVisualPage({page:1,frame,body,image,nativeSection:s});assert.ok(without.evidence.bodyReadingHeld.includes(i));
 const good=inspectOrdinaryVisualPage({page:1,frame,body,image,nativeSection:s,nativeDocumentRef:doc});assert.ok(!good.evidence.bodyReadingHeld.includes(i));assert.equal(good.complete,false);assert.ok(good.current());
 assert.ok(inspectOrdinaryVisualPage({page:1,frame:{...frame,sourceSHA:'0'.repeat(64)},body,image,nativeSection:s,nativeDocumentRef:doc}).evidence.bodyReadingHeld.includes(i));
 const changed={...body,result:body.result.map((v,n)=>n===i?wrong:v)},altered={...frame,rows:[{...frame.rows[0],translation:wrong}]};
 assert.ok(inspectOrdinaryVisualPage({page:1,frame:altered,body:changed,image,nativeSection:s,nativeDocumentRef:doc}).evidence.bodyReadingHeld.includes(i));
 const other=s.units[3].boxes[0],oldX=other.x,oldY=other.y;other.x=b.x;other.y=b.y;assert.equal(verifiedPublicFilenameFooterLiteral(source,ctx),false,'foreign coincident source must hold');other.x=oldX;other.y=oldY;
 b.y+=1;assert.equal(verifiedPublicFilenameFooterLiteral(source,ctx),false);assert.equal(good.current(),false);
});

test('quoted printed filename is one protected span, never an exemption for the enclosing instruction',async()=>{
 const {tokens,protect}=await import('../src/core.mjs'),{printedLiteralPolicy,printedNumericInvariant}=await import('../src/printed-literal-policy.mjs');
 const filename='TEL Unity 2 DRM Chamber PM 110310.docx',source='Open "'+filename+'" after the chamber cools.',target='腔室冷卻後，開啟「'+filename+'」。',terms=new Map([['chamber','腔室']]);
 const spans=tokens(source,terms),one=spans.find(s=>s.printedFilename);
 assert.equal(one?.old,filename);assert.equal(one.value,filename);assert.equal(spans.filter(s=>s.start>=one.start&&s.end<=one.end).length,1);
 assert.ok(protect(source,terms).seq.some(([,value])=>value===filename));assert.equal(printedLiteralPolicy(source).approved,false);
 assert.equal(printedNumericInvariant(source,target).exact,true);assert.equal(printedNumericInvariant(source,target.replace('Chamber','腔室')).exact,false);assert.equal(printedNumericInvariant(source,target+filename).exact,false);
});

test('optional recurring document owner must return no match before independent legacy footer remap',async()=>{
 const app=await readFile(new URL('../src/native-filename-footer.mjs',import.meta.url),'utf8'),start=app.indexOf('const own='),end=app.indexOf('\nconst dense=',start),a=app.indexOf('function recurringNativeFooter('),b=app.indexOf('export function verifiedPublicFilenameFooterLiteral(',a);assert.ok(start>=0&&end>start&&a>=0&&b>a);
 const run=new Function(app.slice(start,end)+'\n'+app.slice(a,b)+'\nreturn recurringNativeFooter;')(),source='Invented source.docx',lines=[source],units=[{orig:source,text:source}],view={},section={p:1,units,view},context={documentDigest:'a'.repeat(64),sourcePage:1,sourceOrdinal:0,nativeSectionRef:section,nativePageUnits:units,nativePageLines:lines,nativePageView:view};
 // No document, and a document without sections, are not recurring-owner
 // authority. They must not throw and prevent the independent legacy path.
 assert.equal(run(source,context),false);
 assert.equal(run(source,{...context,nativeDocumentRef:{fileDigest:context.documentDigest}}),false);
 assert.equal(verifiedPublicFilenameFooterLiteral(source,context),false,'unproved synthetic source still cannot admit');
});

test('ordinary blocked-group footer checks never reprove a full native legacy page unless the exact edition/source has footer authority',async()=>{
 const {default:manuals}=await import('../src/public-draft-result-pack.json',{with:{type:'json'}});
 const approved=manuals.find(m=>m.id==='tel-unity-drm'),p=catalog.find(r=>r.document===approved.id&&r.page===4);
 const possible=approved.body[p.page-1].lines.find(s=>H(s)===p.sourceSHA);assert.ok(possible);
 const code=(await readFile(new URL('../src/native-filename-footer.mjs',import.meta.url),'utf8')).replace(/^import .*;$/gm,'').replaceAll('export function ','function ');
 let legacyCalls=0;
 const verify=new Function('catalog','sha','nativeItemOwnershipForPage','captureNativeItemOwnershipRowForDocument','readNativeSeedLegacyOwnerMap',code+'return verifiedPublicFilenameFooterLiteral;')(catalog,H,()=>null,()=>null,()=>{legacyCalls++;return null;});
 // Use the current same-edition source plus many genuinely unrelated
 // body owners. The copied source skeleton is deliberately non-authority.
 const lines=[...approved.body[p.page-1].lines.filter(s=>s!==possible),possible,'Other unknown manual.pdf'];
 const units=lines.map(s=>({orig:s,text:s})),view={rotation:0},section={p:4,units,view},doc={fileDigest:p.edition,sections:[null,null,null,section]},ctx={documentDigest:p.edition,sourcePage:4,nativePageLines:lines,nativePageUnits:units,nativePageRotation:0,nativePageView:view,nativeSectionRef:section,nativeDocumentRef:doc};
 const unknown=lines.flatMap((s,i)=>s!==possible&&!catalog.some(r=>r.edition===p.edition&&r.sourceSHA===H(s))?[i]:[]);
 assert.ok(unknown.length>0);
 for(let cycle=0;cycle<4;cycle++)for(const i of unknown)assert.equal(verify(lines[i],{...ctx,sourceOrdinal:i}),false);
 assert.equal(legacyCalls,0,'irrelevant owners must not trigger repeated full page legacy/source reproof');
 const i=lines.indexOf(possible);assert.equal(verify(possible,{...ctx,sourceOrdinal:i}),false);assert.equal(legacyCalls,1,'positive source identity still invokes actual legacy proof and cannot approve copied geometry');
 assert.equal(verify(possible,{...ctx,documentDigest:'f'.repeat(64),sourceOrdinal:i}),false);assert.equal(legacyCalls,1,'foreign edition has no authority or legacy graph work');
});

test('Fo28 page2 same independently reviewed original footer survives the actual sixteen-unit native regrouping',async()=>{
 const {default:packs}=await import('../src/public-draft-result-pack.json',{with:{type:'json'}}),p=packs.find(x=>x.id==='foamtec-28'),s=p.nativeSkeleton[1],lines=s.units.map(u=>u.orig),i=3,source=lines[i],context={documentDigest:p.rawSHA,sourcePage:2,sourceOrdinal:i,nativePageLines:lines,nativePageUnits:s.units,nativePageRotation:s.view.rotation,nativePageView:s.view};
 assert.equal(lines.length,16);assert.equal(publicFilenameFooterSource(source,context)?.sourceSHA,'6d79f60ff6300033748b33e0606e85e32d079979ac1cb917023cfabf99316327');assert.equal(verifiedPublicFilenameFooterLiteral(source,context),true);
 const other=structuredClone(s.units);other[i].boxes[0].x+=1;assert.equal(verifiedPublicFilenameFooterLiteral(source,{...context,nativePageUnits:other}),false);assert.equal(verifiedPublicFilenameFooterLiteral(source,{...context,documentDigest:'a'.repeat(64)}),false);assert.equal(verifiedPublicFilenameFooterLiteral('Open '+source,context),false);assert.equal(verifiedPublicFilenameFooterLiteral(source,{...context,nativePageLines:lines.map((x,j)=>j===4?x+' altered':x)}),false);
});

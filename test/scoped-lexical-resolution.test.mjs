import {hasCurrentApprovedNativeWholeRecipe} from '../src/approved-native-group-source.mjs';
import {ordinarySourceStage} from '../src/ordinary-source-stage-diagnostic.mjs';
import {currentOrdinaryCompleteSupplementGroups} from '../src/ordinary-complete-supplement-source.mjs';
import {captureNativeOwnedOrdinaryLineMemberships} from '../src/native-item-ownership.mjs';
import {currentApprovedCommittedParagraphReading} from '../src/source-semantic-group.mjs';
import {captureCurrentLocalMultilineReadings} from '../src/pdf-local-multiline-preview.mjs';
import {readNativeRunInCelsiusPhysicalGroup} from '../src/native-run-in-celsius-source.mjs';
import {captureOrdinaryDraftNativeOwner,captureOrdinarySingleLineDraftNativeOwner,readOrdinaryDraftNativeOwner,bindOrdinaryAdaptiveCoverOperation} from '../src/ordinary-native-draft-owner.mjs';
import {matchesBundledApprovedCompleteNativeProse} from '../src/reviewed-pair-bundled.mjs';
import {fileCorrectionScope,findScopedCorrection,isReviewedCorrection} from '../src/translation-memory.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {resolveScopedLexicalTerms,scopedLexicalConflict,scopedLexicalRevision,captureScopedLexicalInputCurrent,captureScopedLexicalResultCurrent} from '../src/scoped-lexical-resolution.mjs';
import {renderText,tokens,parseGlossary} from '../src/core.mjs';
import {defaultTerms as actualDefaultTerms} from '../src/glossary.mjs';
const defaults=new Map([['head','頭'],['transfer head','搬送頭'],['wafer cassette','晶圓盒'],['target','靶材'],['mirawipe','高纖無塵布']]);
test('independently verified scoped phrase outranks a starter default and keeps longest first',async()=>{
 const r=resolveScopedLexicalTerms({defaults,current:defaults,reviewed:new Map([['transfer head','搬送器頭部']])});
 assert.deepEqual(tokens('transfer head',r.terms).map(x=>[x.old,x.value]),[['transfer head','搬送器頭部']]);
 const rendered=await renderText('transfer head',r.terms,()=>assert.fail('known narrow label uses no model'));
 assert.equal(rendered.text,'搬送器頭部');
});
test('preserve approved fixed terminology, explicit user overrides, and both same-sense cassette variants',()=>{
 const current=new Map(defaults);
 current.set('target','使用者的標靶');
 const r=resolveScopedLexicalTerms({defaults,current,catalogue:new Map([['wafer cassette','晶圓匣'],['mirawipe','舊詞'],['target','物件']]),reviewed:new Map([['wafer cassette','晶圓盒']])});
 assert.equal(r.terms.get('wafer cassette'),'晶圓盒');
 assert.equal(r.terms.get('mirawipe'),'高纖無塵布');
 assert.equal(r.terms.get('target'),'使用者的標靶');
 assert.equal(r.conflicts.size,0);
});
test('conflicting independently scoped evidence is held; cache revision changes; similar longer spelling is not hit',()=>{
 const r=resolveScopedLexicalTerms({defaults,current:defaults,catalogue:new Map([['transfer head','搬送器']]),reviewed:new Map([['transfer head','磁頭']])});
 assert.equal(scopedLexicalConflict('The transfer head is marked.',r),'transfer head');
 assert.equal(scopedLexicalConflict('The transfer headband is marked.',r),null);
 assert.equal(r.terms.has('transfer head'),false);
 assert.match(scopedLexicalRevision,/^scoped-lexical-precedence-v\d+$/u);
});
import {readFile} from 'node:fs/promises';
test('standalone, native, and OCR paths use scoped resolution before stale cache or inference',async()=>{
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
 assert.match(app,/const termsFor=\(j,stamp=activeGlossary\(j\)\)=>[\s\S]*?resolveScopedLexicalTerms\(/u);
 const native=app.slice(app.indexOf('async function preparePageRelations'), app.indexOf('function scanImageRange'));
 const ocr=app.slice(app.indexOf('async function translateImages'));
 for(const src of [native,ocr]){
  assert.match(src,/scopedLexicalConflict\(/u);
  assert.match(src,/exactVerifiedEquipmentLabel\(/u);
 }
 assert.match(native,/const cacheStamp=JSON.stringify\(\[scopedLexicalRevision,/u);
 assert.match(native,/remembered!==null\?.*?lexicalLabel\?.*?builtinText!==null\?/u);
});

test('reviewed terms without authenticated source identity cannot overturn an existing default',()=>{
 const reviewed=new Map([['transfer head','未核實磁頭'],['paper cassette','紙匣']]);
 const r=resolveScopedLexicalTerms({defaults,current:defaults,reviewed,reviewedAuthoritative:false});
 assert.equal(r.terms.get('transfer head'),'搬送頭');
 assert.equal(r.conflicts.size,0);
});

test('adaptive lexical seal proves exact unchanged inputs, not merely a same-size map or cached result',()=>{
 const make=()=>{
  const catalogue=new Map([['target','靶材']]),reviewed=new Map([['head','搬送頭']]);
  Object.defineProperty(catalogue,'conflicts',{value:new Set()});
  Object.defineProperty(catalogue,'identityBySku',{value:new Map([['test',{family:'test',grit:'',display:'樣本'}]])});
  const input={profile:'fab',defaults:'target = 靶材',current:'target = 靶材',edition:'fixture',reviewedAuthoritative:true,catalogue,reviewed};
  return {input,seal:captureScopedLexicalInputCurrent(()=>({...input}))};
 };
 for(const mutate of [
  x=>{x.profile='litho';},x=>{x.current='target = 標靶';},x=>{x.edition='foreign';},x=>{x.reviewedAuthoritative=false;},
  x=>{x.catalogue.set('target','標靶');},x=>{x.reviewed.set('head','其他');},x=>{x.catalogue=new Map(x.catalogue);},
  x=>{x.catalogue.conflicts.add('target');},x=>{x.catalogue.identityBySku.get('test').family='other';},
  x=>{Object.defineProperty(x.catalogue,'get',{value:()=>null});}
 ]){
  const {input,seal}=make();assert.equal(seal(),true);mutate(input);assert.equal(seal(),false);assert.equal(seal(),false);
 }
 const {input,seal}=make(),before=resolveScopedLexicalTerms({defaults,current:defaults,catalogue:input.catalogue,reviewed:input.reviewed,reviewedAuthoritative:true});
 for(let i=0;i<20;i++)assert.equal(seal(),true);
 const after=resolveScopedLexicalTerms({defaults,current:defaults,catalogue:input.catalogue,reviewed:input.reviewed,reviewedAuthoritative:true});
 assert.deepEqual([...before.terms],[...after.terms]);assert.deepEqual([...before.userKeys],[...after.userKeys]);assert.deepEqual([...before.conflicts],[...after.conflicts]);
 input.reviewed.set('head','其他');assert.equal(seal(),false);input.reviewed.set('head','搬送頭');assert.equal(seal(),false);
 let getters=0;const foreign=make().input;foreign.catalogue=new Map();Object.defineProperty(foreign.catalogue,'conflicts',{get(){getters++;return new Set();},configurable:true});
 assert.equal(captureScopedLexicalInputCurrent(()=>foreign),null);assert.equal(getters,0);
});

test('adaptive actual cover uses a single resolver for an unchanged session and rejects observed lexical drift',async()=>{
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),a=app.indexOf('const ordinaryAdaptivePreviewCovers='),b=app.indexOf('function prepareReviewedDamagedExportCover',a);
 assert.ok(a>=0&&b>a);
 const source='Synthetic source',target='完整譯文',mark={primaryOnly:true,nativeOnly:false,text:target},unit={orig:source,text:source,tr:null},section={units:[unit]},body={lines:[source],result:[target]},catalogue=new Map([['target','靶材']]),reviewed=new Map();
 const j={profile:'fab',glossary:'target = 靶材',docConsumables:catalogue,reviewedTerms:reviewed,doc:{fileDigest:'current-edition',sections:[section],prepareOrdinaryAdaptiveParagraphPreview:()=>{}},sections:[body]};
 const resolve=()=>({target,variant:false}),defaultText=()=>j.glossary,active=x=>x.glossary,verified=()=>true;
 let resolutions=0;const termsFor=x=>{resolutions++;return resolveScopedLexicalTerms({defaults,current:defaults,catalogue:x.docConsumables,reviewed:x.reviewedTerms}).terms;};
 const make=new Function('ordinarySourceStage','currentOrdinaryCompleteSupplementGroups','fullSopOffline','currentApprovedCommittedParagraphReading','captureOrdinarySingleLineDraftNativeOwner','captureCurrentLocalMultilineReadings','resolvePublisherResidueToolCommittedTarget','readPublicPrimaryBodyReading','termsFor','captureScopedLexicalInputCurrent','captureScopedLexicalResultCurrent','defaultTerms','activeGlossary','verifiedPublicSource','maintenanceRenderingContext','chamberScopeFor','documentMaintenanceFor','__LITE__','nativeParagraphReadings','matchesBundledApprovedCompleteNativeProse','readNativeRunInCelsiusPhysicalGroup','captureOrdinaryDraftNativeOwner','captureNativeOwnedOrdinaryLineMemberships','readOrdinaryDraftNativeOwner','bindOrdinaryAdaptiveCoverOperation','coverageRevision','memoryScopeFor','fileCorrectionScope','scopeFor','reviewedMemoryOverride','sourceConflictFor','findScopedCorrection','isReviewedCorrection','corrections',app.slice(a,b)+'return prepareOrdinaryAdaptivePreviewCover;');
 const cover=make(ordinarySourceStage,currentOrdinaryCompleteSupplementGroups,false,currentApprovedCommittedParagraphReading,captureOrdinarySingleLineDraftNativeOwner,captureCurrentLocalMultilineReadings,resolve,()=>mark,termsFor,captureScopedLexicalInputCurrent,captureScopedLexicalResultCurrent,defaultText,active,verified,()=>({}),()=>null,()=>null,false,new WeakMap(),matchesBundledApprovedCompleteNativeProse,readNativeRunInCelsiusPhysicalGroup,captureOrdinaryDraftNativeOwner,captureNativeOwnedOrdinaryLineMemberships,readOrdinaryDraftNativeOwner,bindOrdinaryAdaptiveCoverOperation,()=>['same-current-terms'],()=> 'fab',fileCorrectionScope,()=> 'fab',()=>false,()=>false,findScopedCorrection,isReviewedCorrection,[]);
 const trace=[];const selected=cover(j,1,'mobile',phase=>trace.push(phase));assert.deepEqual(trace,['adaptive-cover-group-records-absent']);assert.ok(selected);for(let i=0;i<30;i++)assert.equal(selected.current(),true);
 assert.equal(resolutions,1);
 selected.terms.set('target','不符');assert.equal(selected.current(),false);selected.terms.set('target','靶材');assert.equal(selected.current(),false);
 const fresh=cover(j,1,'mobile');assert.ok(fresh);catalogue.set('target','標靶');assert.equal(fresh.current(),false);catalogue.set('target','靶材');assert.equal(fresh.current(),false);
 const recovered=cover(j,1,'mobile');assert.ok(recovered);assert.equal(recovered.current(),true);
 // Unsupported metadata retains the existing full resolver, never a cached result.
 const odd=new Map(catalogue);Object.defineProperty(odd,'unknown',{value:true});j.docConsumables=odd;
 assert.equal(recovered.current(),false);const before=resolutions,fallback=cover(j,1,'mobile');assert.ok(fallback);assert.equal(fallback.current(),true);assert.ok(resolutions>before+1);
});

test('adaptive intrinsic result seal refuses iterator/getter aliases and terminal lexical drift',()=>{
 const result=()=>resolveScopedLexicalTerms({defaults,current:defaults,catalogue:new Map(),reviewed:new Map()});
 const r=result(),m=r.terms,key=Symbol('document-scoped-terms');Object.defineProperty(m,key,{value:r});
 const seal=captureScopedLexicalResultCurrent(m);assert.ok(seal);assert.equal(seal(),true);
 let getters=0;Object.defineProperty(m,Symbol.iterator,{get(){getters++;return Map.prototype.entries;},configurable:true});
 assert.equal(seal(),false);delete m[Symbol.iterator];assert.equal(seal(),false);assert.equal(getters,0);
 const n=result();Object.defineProperty(n.terms,key,{value:n});const s=captureScopedLexicalResultCurrent(n.terms);assert.equal(s(),true);
 n.conflicts.add('head');assert.equal(s(),false);n.conflicts.delete('head');assert.equal(s(),false);
 const catalogue=new Map(),input={profile:'fab',defaults:'test',current:'test',edition:'test',reviewedAuthoritative:true,catalogue,reviewed:new Map()};
 let reads=0;const live=captureScopedLexicalInputCurrent(()=>{if(++reads===3)catalogue.set('target','其他');return input;});
 assert.equal(live(),false);catalogue.clear();assert.equal(live(),false);
});

test('actual damaged main-body policy avoids repeated full resolver, retaining exact term/catalog/revision mutation fences',async()=>{
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),a=app.indexOf('function mainBodyProjection('),b=app.indexOf('// Capture all independently active body owners',a);assert.ok(a>=0&&b>a);
 const glossary=actualDefaultTerms('fab'),body={label:'page',lines:['Native source'],result:['Native source'],unresolved:[true]},records=new WeakMap([[body,[{}]]]),corrections=[],active=[],section={label:'page',p:1,units:[]};
 const doc={fileDigest:'current-edition',sections:[section]},j={doc,sections:[body],profile:'fab',automaticScope:'fab',docConsumables:new Map([['target','靶材']]),reviewedTerms:new Map(),sessionContextualEntries:[],glossary};
 let resolutions=0,rev=1,terms;const termsFor=x=>{resolutions++;return terms=resolveScopedLexicalTerms({defaults:parseGlossary(glossary),current:parseGlossary(x.glossary),catalogue:x.docConsumables,reviewed:x.reviewedTerms,reviewedAuthoritative:true}).terms;};
 let splitCalls=0;
 const deps={nativeParagraphReadings:new WeakMap(),nativeSplitClipReadings:records,memoryPending:false,hasCurrentApprovedNativeWholeRecipe,prepareNativeMainBodyProjection:x=>x.splitProjection,prepareNativeReviewedSplitBodyProjection:x=>{splitCalls++;return {current:x.current,terms:x.terms};},termsFor,coverageRevision:()=>[rev],scopeFor:x=>x.profile,memoryScopeFor:x=>x.profile,fileCorrectionScope:()=> 'exact',activePrivateEntriesFor:()=>active,corrections,reviewedMemoryOverride:()=>false,sourceConflictFor:()=>false,reviewedMemoryOverridePresent:()=>false,findScopedCorrection:()=>null,captureScopedLexicalInputCurrent,captureScopedLexicalResultCurrent,defaultTerms:()=>glossary,activeGlossary:x=>x.glossary,verifiedPublicSource:()=>true};
 const main=new Function(...Object.keys(deps),app.slice(a,b)+'return mainBodyProjection;')(...Object.values(deps));
 let view=main(j,body);assert.ok(view);for(let i=0;i<64;i++)assert.equal(view.current(),true);assert.equal(resolutions,1);assert.equal(splitCalls,1);
 // Same-object exact source and result mutations revoke, restoration cannot revive.
 j.docConsumables.set('target','標靶');assert.equal(view.current(),false);j.docConsumables.set('target','靶材');assert.equal(view.current(),false);
 view=main(j,body);assert.ok(view.current());view.terms.set('target','錯誤');assert.equal(view.current(),false);view.terms.set('target','靶材');assert.equal(view.current(),false);
 view=main(j,body);assert.ok(view.current());j.glossary='wafer = 晶圓';assert.equal(view.current(),false);j.glossary=glossary;assert.equal(view.current(),false);
 view=main(j,body);assert.ok(view.current());rev++;assert.equal(view.current(),false);
 view=main(j,body);assert.ok(view.current());corrections.push({scope:'exact',source:'Native source',translation:'另一譯文'});assert.equal(view.current(),false);corrections.pop();assert.equal(view.current(),false);
 const odd=new Map(j.docConsumables);Object.defineProperty(odd,'unknown',{value:true});j.docConsumables=odd;const before=resolutions;view=main(j,body);assert.ok(view.current());assert.ok(view.current());assert.equal(resolutions,before+3,'unsupported lexical input retains old resolver path');
});

test('actual per-job lexical resolver shares exact immutable result between body, graphic and learning consumers',async()=>{
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),a=app.indexOf("const lexicalResolutionKey=Symbol('document-scoped-terms')"),b=app.indexOf('// The lookup has already validated',a);assert.ok(a>=0&&b>a);
 const base=actualDefaultTerms('fab'),other=actualDefaultTerms('litho');
 let resolutions=0;
 const deps={parseGlossary,defaultTerms:actualDefaultTerms,activeGlossary:j=>j.glossary,verifiedPublicSource:()=>false,captureScopedLexicalInputCurrent,captureScopedLexicalResultCurrent,resolveScopedLexicalTerms:x=>{resolutions++;return resolveScopedLexicalTerms(x);}};
 const resolve=new Function(...Object.keys(deps),app.slice(a,b)+'return termsFor;')(...Object.values(deps));
 const job={doc:{fileDigest:'a'.repeat(64)},profile:'fab',glossary:base,docConsumables:new Map(),reviewedTerms:new Map()};
 const direct=resolveScopedLexicalTerms({defaults:parseGlossary(base),current:parseGlossary(base),catalogue:job.docConsumables,reviewed:job.reviewedTerms,reviewedAuthoritative:false});
 const shared=resolve(job);assert.deepEqual([...shared],[...direct.terms]);assert.equal(shared.size,direct.terms.size);assert.ok(shared.size>=700);
 const originalCurrent=captureScopedLexicalResultCurrent(shared);assert.ok(originalCurrent());
 const body=resolve(job),figure=resolve(job),learning=resolve(job);assert.equal(resolutions,1);assert.equal(body,shared);assert.equal(figure,shared);assert.equal(learning,shared);
 for(let i=0;i<300;i++)assert.equal(resolve(job),shared);assert.equal(resolutions,1);
 const group={...job,doc:{fileDigest:'b'.repeat(64)},profile:'litho',glossary:other,docConsumables:new Map(),reviewedTerms:new Map()};const foreign=resolve(group);assert.notEqual(foreign,shared);assert.equal(resolutions,2);assert.equal(resolve(group),foreign);assert.equal(resolve(job),shared);
 job.glossary=[...new Map([...parseGlossary(base),['wafer','自訂晶圓']])].map(([k,v])=>k+' = '+v).join('\n');const custom=resolve(job);assert.notEqual(custom,shared);assert.equal(custom.get('wafer'),'自訂晶圓');assert.equal(resolve(group),foreign);
 job.glossary=base;const restored=resolve(job);assert.notEqual(restored,custom);assert.deepEqual([...restored],[...direct.terms]);
 job.docConsumables.set('test-specific-part','本地料件');const catalogued=resolve(job);assert.notEqual(catalogued,restored);assert.equal(catalogued.get('test-specific-part'),'本地料件');assert.equal(resolve(group),foreign);
 job.automaticScope='fab:equipment-a';const scoped=resolve(job);assert.notEqual(scoped,catalogued);job.automaticScope='fab:equipment-b';const nextScope=resolve(job);assert.notEqual(nextScope,scoped);assert.deepEqual([...nextScope],[...scoped]);
 const ownCurrent=captureScopedLexicalResultCurrent(nextScope);nextScope.set('wafer','惡意更改');const rebuilt=resolve(job);assert.notEqual(rebuilt,nextScope);assert.equal(rebuilt.get('wafer'),restored.get('wafer'));assert.equal(ownCurrent(),false);
 nextScope.set('wafer',rebuilt.get('wafer'));assert.equal(ownCurrent(),false);
 const unusual=new Map(job.docConsumables);Object.defineProperty(unusual,'unknown',{value:true});job.docConsumables=unusual;const fallback=resolve(job);assert.notEqual(resolve(job),fallback);
});

test('immutable lithography defaults are composed once even through repeated exact lexical current guards',async()=>{
 // Separate module instance so the first cold call is independently counted.
 const {defaultTerms,fabGlossary,lithographyGlossary}=await import('../src/glossary.mjs?immutable-defaults-regression');
 const extra=new Map(lithographyGlossary.split('\n').filter(x=>x.includes(' = ')).map(l=>[l.split(' = ')[0].toLowerCase(),l]));
 const expected=fabGlossary.split('\n').filter(x=>!x.includes(' = ')||!extra.has(x.split(' = ')[0].toLowerCase())).join('\n')+'\n\n'+lithographyGlossary;
 const originalSplit=String.prototype.split;let builds=0,baseSplits=0;
 const profile={profile:'litho',current:expected,edition:'actual-profile',reviewedAuthoritative:true,catalogue:new Map([['target','靶材']]),reviewed:new Map([['head','搬送頭']])};
 try{
  String.prototype.split=function(...args){if(String(this)===lithographyGlossary&&args[0]==='\n')builds++;if(String(this)===fabGlossary&&args[0]==='\n')baseSplits++;return originalSplit.apply(this,args);};
  const read=()=>({...profile,defaults:defaultTerms(profile.profile)});
  const seal=captureScopedLexicalInputCurrent(read);assert.ok(seal);
  for(let i=0;i<50;i++){assert.equal(defaultTerms('litho'),expected);assert.equal(seal(),true);}
  assert.equal(defaultTerms('fab'),fabGlossary);assert.equal(defaultTerms('auto'),fabGlossary);
  assert.equal(builds,1,'unchanged module-owned lithography defaults must not be rebuilt in current guards');
  assert.equal(baseSplits,1);
  profile.current=expected+'\ncustom term = 使用者用語';assert.equal(seal(),false);
  profile.current=expected;assert.equal(seal(),false,'observed user-input drift stays revoked');
  const next=captureScopedLexicalInputCurrent(read);assert.equal(next(),true);profile.profile='fab';assert.equal(next(),false);profile.profile='litho';assert.equal(next(),false);
  const third=captureScopedLexicalInputCurrent(read);assert.equal(third(),true);profile.reviewed.set('head','其他');assert.equal(third(),false);profile.reviewed.set('head','搬送頭');assert.equal(third(),false);
  assert.equal(defaultTerms('litho'),expected);assert.equal(builds,1);assert.equal(baseSplits,1);
 }finally{String.prototype.split=originalSplit;}
});

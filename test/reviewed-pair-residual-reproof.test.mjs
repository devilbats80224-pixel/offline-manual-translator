import {coreDraftCataloguePlugin} from '../scripts/core-draft-catalog-pack.mjs';
import test from 'node:test';import assert from 'node:assert/strict';import {createHash} from 'node:crypto';
import {reproveResidualRelation,reprovePriorityRelation} from '../scripts/reviewed-pair-source-reproof.mjs';
import {bundledResidualSourcePins,bundledResidualSourceReproofSHA,bundledResidualRoleProof} from '../src/reviewed-pair-bulk-residual-pins.mjs';
import {bundledReviewedPairIndex,bundledReviewedPairSourcePins,bundledReviewedPairRoleProof} from '../src/reviewed-pair-bundled.mjs';
import {safeLabels,parseGlossary} from '../src/core.mjs';import {defaultTerms} from '../src/glossary.mjs';
const H=s=>createHash('sha256').update(s).digest('hex'),J=x=>H(JSON.stringify(x));
test('existing closed-label and Step role readers admit exact target without promoting to complete prose',async()=>{
 const terms=parseGlossary(defaultTerms('fab'));let calls=0;
 for(const [source,state,role] of [['This Document For Reference Only','typed-label-verified','document-reference-disclaimer'],['Step 1:','structural-role-verified','printed-step-heading']]){
  const context={profile:'fab',documentScope:null,nativePageLines:[source],maintenanceContext:true},target=safeLabels(source,{maintenanceContext:true});
  const legacy=await reprovePriorityRelation(source,H(target),terms,context,()=>calls++);assert.ok(legacy===null||legacy.state==='context-verified-relation');
  const exact=await reproveResidualRelation(source,H(target),terms,context,()=>calls++);assert.equal(exact?.state,state);assert.equal(exact.role,role);assert.equal(exact.text,target);
  assert.equal(await reproveResidualRelation(source,H('錯誤'),terms,context,()=>calls++),null);
 }
 assert.equal(calls,0);
 assert.equal(await reproveResidualRelation('Use https://example.invalid',H('使用'),terms,{profile:'fab'},()=>calls++),null);
 assert.equal(calls,0);
});
test('residual hash-only records additive with exact prior1462, active role proof only from exact bundled row',async()=>{
 const pins=bundledReviewedPairSourcePins(),ix=await bundledReviewedPairIndex();
 assert.equal(pins.length,1971);assert.equal(J(pins.slice(-3)),'0df2318c75d9d5ef6c6a709051a30cd27bfd7af77ab0f963298237d329b73c2b');assert.ok(pins.slice(-3).every(r=>r.state==='approved-complete'&&H(r.target)===r.targetSHA&&r.reviewEvidenceSHA==='1b2c4a974d6a6e67acb65bae26adbb69521fca0778973a0acbd722eb88aadbbb'));assert.equal(J(pins.slice(0,1462)),'c018b33da8561fefb71dfa76b3a1ad2ebd82ca38643510fb0bb9a8e2482324ec');
 assert.equal(J(bundledResidualSourcePins),'3fb0f5963d457106060c3b3c6d37d8c323cb5681e0d4c61d08850423285ead9f');
 assert.equal(bundledResidualSourceReproofSHA,'026256e627d51e6f9a6d8b774376e725a3eaae73da5fb4696fb95dc5318b41d9');
 assert.equal(bundledResidualSourcePins.length,244);assert.deepEqual(Object.fromEntries(['context-verified-relation','typed-role-verified','typed-label-verified','structural-role-verified'].map(state=>[state,bundledResidualSourcePins.filter(r=>r.state===state).length])),{'context-verified-relation':8,'typed-role-verified':12,'typed-label-verified':212,'structural-role-verified':12});
 assert.ok(bundledResidualSourcePins.every(r=>r.target===null&&Object.isFrozen(r)&&r.reviewEvidenceSHA==='97af6af316b30c31ff53055e3d025e53f9d047461ba4dc618a43b13b0585f4c2'));
 const rolePins=bundledResidualSourcePins.filter(r=>['typed-role-verified','typed-label-verified'].includes(r.state));
 assert.ok(rolePins.every(r=>bundledResidualRoleProof(r.contextSHA)&&bundledReviewedPairRoleProof(r)&&bundledReviewedPairRoleProof({...r,targetSHA:H('foreign')})===null));
 assert.equal(new Set(pins.map(r=>r.edition+':'+r.page+':'+r.ordinal)).size,1971);
 assert.deepEqual(ix,{records:1971,held:0,sourceKeys:709,contextKeys:1333,conflicts:0,automaticStore:false,paintAuthority:false});
 assert.equal(pins.filter(r=>r.state==='source-only').length,7);
});

test('five exact existing structural headings add 83 context-only associations, no invented translation',async()=>{
 const {bundledClosedLabelSourcePins,bundledClosedLabelSourceReproofSHA}=await import('../src/reviewed-pair-closed-label-source-pins.mjs');
 const {exactReviewedClosedLabel}=await import('../src/reviewed-pair-role-reproof.mjs');
 const {reproveContextBatchRelation}=await import('../src/reviewed-pair-app-bridge.mjs');
 const pins=bundledReviewedPairSourcePins();
 assert.equal(J(pins.slice(0,1706)),'9c544c1207f9818a3d1b56699da2e0de4c57316cb54b2e31be0d0acc0f65aebf');
 assert.equal(J(bundledClosedLabelSourcePins),'76fc190d4357402e7dd2efe97726aecebe019193b7bbd98a223829b2f3606e21');
 assert.equal(bundledClosedLabelSourceReproofSHA,'2867d40c03ef90acecdd9cca7cdaf997a8698937d7bf389d4553fcb481754276');
 assert.equal(bundledClosedLabelSourcePins.length,83);assert.ok(bundledClosedLabelSourcePins.every(r=>r.target===null&&r.state==='typed-label-verified'&&bundledReviewedPairRoleProof(r)?.roleReader==='safeLabels'));
 assert.equal(new Set(bundledClosedLabelSourcePins.map(r=>r.role)).size,5);
 const examples=[['Vacuum Chamber Process Residue:','vacuum-residue-heading'],['VACUUM CHAMBER PM TECHNIQUE','vacuum-maintenance-method-heading'],['PROCESS INDUCED RESIDUE','process-residue-heading'],['Title: ASML Stepper','asml-stepper-title'],['Vacuum Chamber Components:','vacuum-components-heading']];
 let calls=0;const terms=parseGlossary(defaultTerms('fab'));
 for(const [source,role] of examples){
  const target=safeLabels(source),context={profile:'fab',documentScope:null,nativePageLines:[source],maintenanceContext:true};
  assert.ok(target);assert.equal(exactReviewedClosedLabel(source,target,role),true);
  for(const bad of ['Verify '+source,source+' before removal',source+' 123'])assert.equal(exactReviewedClosedLabel(bad,target,role),false);
  assert.equal(exactReviewedClosedLabel(source,'錯誤',role),false);assert.equal(exactReviewedClosedLabel(source,target,'objective-heading'),false);
  const result=await reproveResidualRelation(source,H(target),terms,context,()=>calls++);
  assert.equal(result?.role,role);assert.equal(result?.state,'typed-label-verified');
  const r=bundledClosedLabelSourcePins.find(x=>x.role===role);
  assert.equal(r.sourceSHA,H(source));assert.equal(r.targetSHA,H(target));const record=r;
  assert.equal(await reproveContextBatchRelation(source,record.targetSHA,terms,context,record),target);
  assert.equal(await reproveContextBatchRelation(source,H('錯誤'),terms,context,{...record,targetSHA:H('錯誤')}),null);
 }
 assert.equal(calls,0);
});
test('the independent no-model CI fixture omits only the two new source record cohorts, full package retains both',async()=>{
 const {readFile}=await import('node:fs/promises'),{resolve}=await import('node:path');
 const build=await readFile(new URL('../build.mjs',import.meta.url),'utf8'),start=build.indexOf('const plugins=lite?'),end=build.indexOf('const syntheticPublic=',start);
 assert.ok(start>=0&&end>start);assert.match(build,/if\(process.argv.includes\('--lite'\)\)\{[^\n]*await buildRetainedLiteLane\(\)/u);assert.match(build,/const lite=process.argv.includes\('--ci-test-fixture'\)/u);
 const make=new Function('lite','path','liteCataloguePlugin','coreDraftCataloguePlugin',build.slice(start,end)+'return plugins;');
 assert.deepEqual(make(false,{resolve},()=>({}),coreDraftCataloguePlugin).map(p=>p.name),['core-lossless-draft-reading-catalogue']);
 const routes=[],loads=[];make(true,{resolve},()=>({}),coreDraftCataloguePlugin)[0].setup({onResolve:(k,v)=>routes.push([k,v]),onLoad:(k,v)=>loads.push([k,v])});
 const entry=routes.find(([k])=>k.filter.test('./reviewed-pair-occurrence-source-pins.mjs'));
 assert.ok(entry);assert.equal(entry[1]({resolveDir:resolve('foreign'),path:'./reviewed-pair-occurrence-source-pins.mjs'}),undefined);
 const q=entry[1]({resolveDir:resolve('src'),path:'./reviewed-pair-occurrence-source-pins.mjs'});
 assert.equal(q.namespace,'ci-only-review-pins');const output=loads.find(([k])=>k.namespace===q.namespace)[1]();
 const code=output.contents.replace(/export const /gu,'const '),empty=new Function(code+'return {bundledOccurrenceSourcePins,bundledOccurrenceRoleProof};')();
 assert.deepEqual(empty.bundledOccurrenceSourcePins,[]);assert.equal(empty.bundledOccurrenceRoleProof('foreign'),null);
 const closed=await readFile(new URL('../src/reviewed-pair-closed-label-source-pins.mjs',import.meta.url),'utf8');assert.match(closed,/__LITE__\?\[\]:Object.freeze/u);
});

test('complete labeled recovery time uses existing exact reading, preserves ordered duration/unit, not generic numeric role',async()=>{
 const {bundledRecoveryTimeSourcePins,bundledRecoveryTimeReproofSHA}=await import('../src/reviewed-pair-recovery-time-source-pins.mjs');
 const {exactReviewedClosedLabel}=await import('../src/reviewed-pair-role-reproof.mjs');
 const source='Recovery time: 2 to 4 hours.',target=safeLabels(source),role='recovery-time-label',context={profile:'fab',documentScope:null,nativePageLines:[source],maintenanceContext:true};
 assert.ok(target);assert.equal(exactReviewedClosedLabel(source,target,role),true);
 for(const x of ['2 to 4 hours.','Recovery time: 2 to 4 hours. before restart','Interval: 2 to 4 hours.'])assert.equal(exactReviewedClosedLabel(x,target,role),false);
 assert.equal(exactReviewedClosedLabel(source,safeLabels('Recovery time: 4 to 2 hours.'),role),false);
 assert.equal(exactReviewedClosedLabel(source,safeLabels('Recovery time: 2 to 4 minutes.'),role),false);
 assert.equal(exactReviewedClosedLabel(source,target,'objective-heading'),false);
 let provider=0;const d=await reproveResidualRelation(source,H(target),parseGlossary(defaultTerms('fab')),context,()=>provider++);
 assert.equal(provider,0);assert.equal(d?.role,role);assert.equal(d?.state,'typed-label-verified');
 assert.equal(bundledRecoveryTimeSourcePins.length,2);assert.equal(bundledRecoveryTimeReproofSHA,'ba9e34ca99274904bc33d1ece97ec99a85aa8607f53ba768119bec934ceef8a5');
 assert.ok(bundledRecoveryTimeSourcePins.every(r=>r.target===null&&r.role===role&&bundledReviewedPairRoleProof(r)?.roleReader==='safeLabels'));
});

test('two finite complete equipment nouns preserve current literal and meaning; no other glossary promotion',async()=>{
 const {bundledEquipmentNounSourcePins,bundledEquipmentNounReproofSHA}=await import('../src/reviewed-pair-equipment-noun-source-pins.mjs');
 const {exactReviewedEquipmentNoun}=await import('../src/reviewed-pair-role-reproof.mjs');const {exactVerifiedEquipmentLabel}=await import('../src/verified-equipment-lexical-labels.mjs');
 const {reproveContextBatchRelation}=await import('../src/reviewed-pair-app-bridge.mjs');
 const terms=parseGlossary(defaultTerms('fab'));let provider=0;
 for(const [source,role] of [['Vacuum Chamber','vacuum-chamber-noun'],['Wafer','wafer-workpiece-noun']]){
  const target=exactVerifiedEquipmentLabel(source,terms,[]),context={profile:'fab',documentScope:null,nativePageLines:[source],maintenanceContext:true};
  assert.ok(target);assert.equal(exactReviewedEquipmentNoun(source,target,role,terms,[]),true);
  for(const bad of [source+' removal','Inspect '+source,source+' 123','Cassette','Process Chamber'])assert.equal(exactReviewedEquipmentNoun(bad,target,role,terms,[]),false);
  assert.equal(exactReviewedEquipmentNoun(source,'錯誤',role,terms,[]),false);assert.equal(exactReviewedEquipmentNoun(source,target,'objective-heading',terms,[]),false);
  const override=new Map(terms);override.userKeys=new Set([source.toLowerCase()]);override.set(source.toLowerCase(),'不相符');assert.equal(exactReviewedEquipmentNoun(source,target,role,override,[]),false);
  const draft=await reproveResidualRelation(source,H(target),terms,context,()=>provider++);assert.equal(draft?.role,role);assert.equal(draft?.state,'typed-label-verified');
  const variants=[source,source.toUpperCase(),source.toLowerCase(),source+':',source.toUpperCase()+':',source.toLowerCase()+':'];const record=bundledEquipmentNounSourcePins.find(r=>r.role===role);const original=variants.find(s=>H(s)===record.sourceSHA);assert.ok(original);
  const live=exactVerifiedEquipmentLabel(original,terms,[]),historical=role==='vacuum-chamber-noun'?'真空腔室（Vacuum Chamber）：':'晶圓（Wafer）';
  assert.equal(H(historical),record.targetSHA,'historical proof unchanged');assert.equal(live,role==='vacuum-chamber-noun'?'真空腔室：':'晶圓');assert.notEqual(H(live),record.targetSHA);
  assert.equal(await reproveContextBatchRelation(original,record.targetSHA,terms,{...context,nativePageLines:[original]},record),live,'old immutable pin is checked; the current plain label must be separately reproduced across the real profile readers');
  assert.equal(await reproveContextBatchRelation(original,H(live),terms,{...context,nativePageLines:[original]},record),null,'caller cannot substitute a new digest for the original reviewed pin');
  const currentDraft=await reproveResidualRelation(original,H(live),terms,{...context,nativePageLines:[original]},()=>provider++);assert.equal(currentDraft?.role,role);assert.equal(currentDraft?.state,'typed-label-verified');
  assert.equal(await reproveContextBatchRelation(original,record.targetSHA,override,{...context,nativePageLines:[original]},record),null);
 }
 assert.equal(provider,0);assert.equal(bundledEquipmentNounSourcePins.length,27);assert.equal(bundledEquipmentNounReproofSHA,'d1e903b115c47b07bb571e2072df7b22b3e6899179aea1de24399509d790ad14');
 assert.ok(bundledEquipmentNounSourcePins.every(r=>r.target===null&&bundledReviewedPairRoleProof(r)?.roleReader==='exactVerifiedEquipmentLabel'));
});

test('finite navigation roles require exact existing reader and printed identity without action authority',async()=>{
 const {readNavigation}=await import('../src/core.mjs'),{exactReviewedNavigationLabel}=await import('../src/reviewed-pair-role-reproof.mjs');
 const {bundledNavigationSourcePins,bundledNavigationReproofSHA}=await import('../src/reviewed-pair-navigation-source-pins.mjs');
 const pins=bundledReviewedPairSourcePins(),terms=parseGlossary(defaultTerms('fab'));let calls=0;
 assert.equal(J(pins.slice(0,1706)),'9c544c1207f9818a3d1b56699da2e0de4c57316cb54b2e31be0d0acc0f65aebf');
 assert.equal(J(bundledNavigationSourcePins),'81c9df149f95dcd771a55de803200e693670b25bf58cab22104e1a40f9e4f86a');
 assert.equal(bundledNavigationReproofSHA,'7057b2c85108d0a12792077adabdab090f151005c0be08b6a39f8462ed8267bf');
 assert.equal(bundledNavigationSourcePins.length,41);assert.ok(bundledNavigationSourcePins.every(r=>r.target===null&&Object.isFrozen(r)&&bundledReviewedPairRoleProof(r)?.roleReader==='readNavigation'&&bundledReviewedPairRoleProof({...r,targetSHA:H('foreign')})===null));
 assert.deepEqual(Object.fromEntries(['navigation-printed-revision','navigation-equipment-heading','navigation-numbered-section','navigation-figure-caption','navigation-control-label'].map(role=>[role,bundledNavigationSourcePins.filter(r=>r.role===role).length])),{'navigation-printed-revision':7,'navigation-equipment-heading':6,'navigation-numbered-section':12,'navigation-figure-caption':10,'navigation-control-label':6});
 for(const [s,role] of [['Stylus Force','navigation-control-label'],['Revision A1-ABC','navigation-printed-revision'],['KLA-Tencor Profilometer SOP','navigation-equipment-heading'],['1. Scope','navigation-numbered-section'],['Fig 2: XY Window','navigation-figure-caption']]){
  const t=readNavigation(s);assert.ok(exactReviewedNavigationLabel(s,t,role));assert.equal(exactReviewedNavigationLabel(s,t+'錯誤',role),false);assert.equal(exactReviewedNavigationLabel(s,t,'complete-native-prose'),false);
  const c={profile:'fab',documentScope:null,nativePageLines:[s],maintenanceContext:true},v=await reproveResidualRelation(s,H(t),terms,c,()=>calls++);
  assert.equal(v?.state,'typed-label-verified');assert.equal(v?.role,role);assert.equal(v?.roleProof?.roleReader,'readNavigation');
  assert.equal(await reproveResidualRelation(s,H('錯誤'),terms,c,()=>calls++),null);
 }
 for(const s of ['Fig 2: Remove the cover','2. Remove the shield','Position the probe','Revision A1-ABC or later','KLA-Tencor Profilometer SOP then operate'])assert.equal(exactReviewedNavigationLabel(s,readNavigation(s),'navigation-figure-caption'),false);
 assert.equal(exactReviewedNavigationLabel('Revision A1-ABC',readNavigation('Revision A1-ABD'),'navigation-printed-revision'),false);
 assert.equal(exactReviewedNavigationLabel('Fig 2: XY Window',readNavigation('Fig 3: XY Window'),'navigation-figure-caption'),false);
 assert.equal(calls,0);
});

test('complete residual native audit admits only six existing finite role pins, preserves prior1921',async()=>{
 const {bundledFinalFiniteSourcePins,bundledFinalFiniteReproofSHA}=await import('../src/reviewed-pair-final-finite-source-pins.mjs');
 const pins=bundledReviewedPairSourcePins();
 assert.equal(J(pins.slice(0,1921)),'78fa10f32310d57447d01401f9a287395d6f5383c1326931060caae66bc48c1a');
 assert.equal(J(bundledFinalFiniteSourcePins),'9b1113ac6a1bd2b3bbd742835998247674e3b97e62d889429103f9d9bfdb6f47');
 assert.equal(bundledFinalFiniteReproofSHA,'5233de909abacfa94f54d168dd647a967667f65b6b6d3b4b313f7fb9557d4bd3');
 assert.equal(bundledFinalFiniteSourcePins.length,6);
 assert.deepEqual(Object.fromEntries(['process-residue-heading','recovery-time-label','navigation-numbered-section'].map(role=>[role,bundledFinalFiniteSourcePins.filter(r=>r.role===role).length])),{'process-residue-heading':1,'recovery-time-label':3,'navigation-numbered-section':2});
 for(const r of bundledFinalFiniteSourcePins){
  assert.equal(r.target,null);assert.ok(Object.isFrozen(r));assert.equal(r.state,'typed-label-verified');
  assert.equal(bundledReviewedPairRoleProof(r)?.roleReader,r.role==='navigation-numbered-section'?'readNavigation':'safeLabels');
  assert.equal(bundledReviewedPairRoleProof({...r,sourceSHA:H('wrong')}),null);assert.equal(bundledReviewedPairRoleProof({...r,targetSHA:H('foreign')}),null);
 }
});

test('independently cross-reviewed context label cohort preserves all1927 earlier pins and exact receipt identity',async()=>{
 const {bundledContextualLabelSourcePins,bundledContextualLabelReproofSHAs,bundledContextualLabelPeerSHAs}=await import('../src/reviewed-pair-contextual-label-source-pins.mjs'),pins=bundledReviewedPairSourcePins();
 assert.equal(J(pins.slice(0,1927)),'d3bdfd292d8e435c71bb89fec1e501a6bd463370cc98ddde6631b62c4d2cfaac');
 assert.equal(J(bundledContextualLabelSourcePins),'3f92d46eebf5ac571b1a9715a1c583496462956b0b4f312e470d149d739c64d2');
 assert.deepEqual(bundledContextualLabelReproofSHAs,['9b30da94ee6058c583d0c28dfec62bff4535e3c30635f538651149fcde52a321','9918ff4170e8cf864621d464f174944aeddb53bdcbdcb2301e9c64a361ca5c04']);
 assert.deepEqual(bundledContextualLabelPeerSHAs,['c422c9cc4177f2955ae03ba669a7620bd723224fb275a408a04d2be1e6a9d2e5','f4e51d67810d5b15da7896a1c96ad8a4a823780397a806620f4d5425c833d5b8','385d37759b16a467f6c3de975d4d251d967a7b93deaeff1dfa0fda283c7c2ce6','c6d902b4c0aedc202f2a8defc1fabe869d77b3ef96b9be3b80ecba43b82cdc92','cf8c3a0b7e04bb1d45afbfe9f40213f8a5f3fe96c9903ebe3337fd124e5545b3']);
 assert.equal(bundledContextualLabelSourcePins.length,14);assert.equal(new Set(bundledContextualLabelSourcePins.map(r=>r.role)).size,8);
 for(const r of bundledContextualLabelSourcePins){
  assert.equal(r.target,null);assert.ok(Object.isFrozen(r));assert.equal(r.state,'typed-label-verified');
  assert.deepEqual(bundledReviewedPairRoleProof(r),{roleReader:'readReviewedContextualLabel',readerContextDependent:true,profilesReproved:['fab','litho']});
  assert.equal(bundledReviewedPairRoleProof({...r,contextSHA:H('foreign')}),null);assert.equal(bundledReviewedPairRoleProof({...r,targetSHA:H('different')}),null);
 }
});

// Current lexical supersession is finite and preserves the old source review
// hashes. It cannot turn a copied text/target or fabricated document into a
// reviewed relation. The actual original native occurrence is exercised by
// the public-source aggregate and its exact sourceNative/geometry/anchor pins.
test('finite current lexical successors keep immutable historical target and require actual native custody',async()=>{
 const {currentReviewedLexicalTargetSHA,proveCurrentReviewedLexicalTarget}=await import('../src/reviewed-current-lexical-target.mjs'),{bundledEquipmentNounSourcePins:pins}=await import('../src/reviewed-pair-equipment-noun-source-pins.mjs');
 for(const pin of pins){const target=pin.role==='vacuum-chamber-noun'?'真空腔室：':'晶圓';assert.equal(currentReviewedLexicalTargetSHA(pin),H(target));assert.notEqual(pin.targetSHA,H(target));assert.equal(currentReviewedLexicalTargetSHA({...pin,targetSHA:H(target)}),null);assert.equal(currentReviewedLexicalTargetSHA({...pin,edition:'a'.repeat(64)}),null);const source=pin.role==='vacuum-chamber-noun'?'Vacuum Chamber:':'Wafer',unit={orig:source,text:source},section={p:pin.page,units:Array.from({length:pin.ordinal},(_,i)=>i===pin.ordinal-1?unit:{}),view:{clone(){return {scale:2}},viewBox:[0,0,612,792],rotation:0}},doc={fileDigest:pin.edition,sections:Array.from({length:pin.page},(_,i)=>i===pin.page-1?section:{p:i+1,units:[]})};assert.equal(await proveCurrentReviewedLexicalTarget(pin,doc,unit,target,new Map()),null);}
 const fo27=bundledReviewedPairSourcePins().find(p=>p.edition.startsWith('9c0cd91')&&p.page===5&&p.ordinal===8);assert.equal(fo27.targetSHA,'651c02fc94906643f77815d95b4e20380424a3e7ee293ce38cfd9f2f0fec591f');assert.equal(currentReviewedLexicalTargetSHA(fo27),'46a2bbb75442bc0eb0b41cda62e91ca231b6a8329b4b014fee30b0d5f992655f');assert.equal(currentReviewedLexicalTargetSHA({...fo27,ordinal:9}),null);
});

test('all exact historical verified grade relations reuse the current printed grade without weakening provenance',async()=>{
 const {currentReviewedLexicalTargetSHA}=await import('../src/reviewed-current-lexical-target.mjs');
 const {repairPrintedAbrasiveGrades}=await import('../src/printed-abrasive-grade.mjs');
 const {default:packs}=await import('../src/public-draft-result-pack.json',{with:{type:'json'}});
 const {renderText,parseGlossary,verifyAutomaticRelation,verifySavedProcedure}=await import('../src/core.mjs');
 const {defaultTerms}=await import('../src/glossary.mjs');
 const byEdition=new Map(packs.map(p=>[p.rawSHA,p]));let checked=0;
 for(const pin of bundledReviewedPairSourcePins()){
  if(!['verified-relation','context-verified-relation'].includes(pin.state))continue;
  const body=byEdition.get(pin.edition)?.body?.[pin.page-1],s=body?.lines?.[pin.ordinal-1],old=body?.result?.[pin.ordinal-1];
  if(typeof s!=='string'||typeof old!=='string'||H(s)!==pin.sourceSHA||H(old)!==pin.targetSHA)continue;
  const target=repairPrintedAbrasiveGrades(s,old);if(target===old)continue;
  const terms=parseGlossary(defaultTerms(pin.profile)),ctx={profile:pin.profile,documentScope:pin.scope,maintenanceContext:true,nativePageLines:body.lines};
  let provider=0;const result=await renderText(s,terms,()=>{provider++;throw Error('no new translation');},ctx);
  assert.equal(provider,0);assert.equal(result.text,target);assert.equal(await (pin.state==='verified-relation'?verifyAutomaticRelation:verifySavedProcedure)(s,target,terms,ctx),true);
  assert.equal(currentReviewedLexicalTargetSHA(pin),H(target));assert.equal(currentReviewedLexicalTargetSHA({...pin,sourceSHA:H('different')}),null);
  assert.equal(currentReviewedLexicalTargetSHA({...pin,targetSHA:H(target)}),null);checked++;
 }
 assert.equal(checked,5);
});

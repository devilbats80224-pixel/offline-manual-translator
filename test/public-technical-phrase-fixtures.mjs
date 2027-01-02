import {verifyActualAdaptiveParagraphStyleFixture} from './pdf-adaptive-paragraph-style-source-fixture.mjs';
import {verifyDeterministicProtectedSourceFixture} from './deterministic-protected-source-fixture.mjs';
import {verifyDisjointIccRasterSourceFixture} from './native-disjoint-icc-raster-source-fixture.mjs';
import {verifyReviewedSingletonPhysicalSourceFixture} from './native-reviewed-singleton-physical-source-fixture.mjs';
import {verifyReviewedCrossPageSource} from './reviewed-cross-page-source-fixture.mjs';
import {verifyNativeRasterHeadingReproofSource} from './native-raster-heading-reproof-source-fixture.mjs';
import {verifyPreservedRasterResourceSource} from './preserved-raster-resource-source-fixture.mjs';
import {verifyProtectedOperationalFixture} from './protected-operational-relations-fixture.mjs';
import {verifyReviewedPairAppPublicFixture} from './reviewed-pair-app-public-fixture.mjs';
import {verifyReviewedFallbackScopedGlossaryFixture} from './reviewed-fallback-scoped-glossary-fixture.mjs';
import {verifyApprovedMultilineCompleteFixture} from './reviewed-approved-multiline-complete-fixture.mjs';
import {compileReconstructedFixture} from './source-extraction-closure.mjs';
import {verifyContextualEmphasisSourceFixture} from './contextual-emphasis-source-fixture.mjs';
import {verifyReviewedPairSourceFixture,verifyNovelReviewedPairPdf} from './reviewed-pair-source-fixture.mjs';
import {recoveryScopes,verifyRecoverySourceFixture} from './wipe-recovery-procedure-source-fixture.mjs';
import {scrubScopes,verifyScrubSourceFixture} from './scrub-sequence-condition-source-fixture.mjs';
import {wettingScopes,verifyWettingSourceFixture} from './wetting-rinsing-drying-source-fixture.mjs';
import {outcomeScopes,verifyConsumableOutcomeSourceFixture} from './consumable-outcome-source-fixture.mjs';
import {wipeScopes,verifyAdditionalFinalWipeSourceFixture} from './additional-final-wipe-source-fixture.mjs';
import {verifyPublicCompleteProcedureFixture} from './public-complete-procedure-fixture.mjs';
import {verifyRitAlignmentFiveSource} from './rit-alignment-five-source-fixture.mjs';
import {verifyRitP7CurrentWholeSource} from './rit-p7-current-whole-source-fixture.mjs';
import {verifyRitReticleUnloadSource} from './rit-reticle-unload-source-fixture.mjs';
import {verifyAtomicPrimaryNativeSource} from './atomic-primary-native-source-fixture.mjs';
import {verifyFo32CompleteConditionFixture} from './fo32-complete-condition-fixture.mjs';
import {verifyFo11DegreeSupplementFixture} from './fo11-degree-supplement-fixture.mjs';
import {verifyRitAsmlReferenceRoleFixture} from './rit-asml-reference-role-fixture.mjs';
import {verifyKlaUtahBoldSourceFixture} from './kla-utah-bold-source-fixture.mjs';
import {verifyKlaUtahRecipeReferenceFixture} from './kla-utah-recipe-reference-fixture.mjs';
import {verifyFo14FinalWipeSourceFixture} from './fo14-final-wipe-source-fixture.mjs';
import {verifyNonChineseCompleteSourceFixture,completeNonChineseSourceEdition} from './nonchinese-complete-source-fixture.mjs';
import {verifyYaleInkDiagnosticSource} from './yale-ink-diagnostic-source-fixture.mjs';
import {verifyNativeResetInkGroupSource} from './native-reset-ink-group-source-fixture.mjs';
import {verifyReviewedMemorySourceFixture} from './reviewed-memory-source-fixture.mjs';
import {verifyCornellReviewedPage} from './cornell-held20-source-fixture.mjs';
import {verifyFo10FourWholeReadings} from './fo10-four-whole-source-fixture.mjs';
import {verifyTrailingUrlSourceFixture} from './native-trailing-url-source-fixture.mjs';
import {verifyYaleGroupedReadingPage} from './yale-grouped-reading-fixture.mjs';
import {verifyReviewedNativeOcrFixture} from './reviewed-native-ocr-fixture.mjs';
import {verifyRitInstitutionHeaderFixture} from './rit-institution-header-fixture.mjs';
import {verifyPublicPrimaryBodyFixture} from './public-primary-body-fixture.mjs';
import {verifyLegacyCompletePrimaryBodyFixture} from './legacy-complete-primary-body-fixture.mjs';
import {verifyLegacyCompleteNativeGroupsFixture} from './legacy-complete-native-groups-fixture.mjs';
import {verifyReviewedSharedCorrectedOperations} from './reviewed-shared-corrected-operations-fixture.mjs';
import {verifyLegacyPrimarySingleLayoutFixture} from './legacy-primary-single-layout-fixture.mjs';
import {verifyLegacyPrimaryMultilineLayoutFixture} from './legacy-primary-multiline-layout-fixture.mjs';
import {verifyFo17PartialNativeFixture} from './fo17-partial-native-structure.mjs';
import {verifyRotatedFlatnessFixture} from './rotated-native-flatness-fixture.mjs';
import {verifyNativeSplitClipSourceFixture,verifyNativeSplitClipRuntimeFixture} from './native-split-clip-source-fixture.mjs';
import {verifyAdjacentLogicalSourceFixture} from './native-logical-adjacent-source-fixture.mjs';
import {verifyNativeLogicalRoleSourceFixture} from './native-logical-role-source-fixture.mjs';
import {verifyExpandedDamagedGlyphFixture} from './native-damaged-ligature-expanded-fixture.mjs';
import {verifyNativeDamagedLigatureSourceFixture,verifyNativeDamagedLigatureRuntimeFixture} from './native-damaged-ligature-source-fixture.mjs';
import {verifyRetainedDamagedDraftSourceFixture} from './retained-damaged-draft-source-fixture.mjs';
import {verifyNativeReviewedDamagedPhysicalSourceFixture} from './native-reviewed-damaged-physical-source-fixture.mjs';
import {verifyNativeReviewedReconstructedRestoreFixture} from './native-reviewed-reconstructed-restore-fixture.mjs';
import {verifyClosedNativeFragmentSourceFixture} from './native-closed-fragment-source-fixture.mjs';
import {verifyNativeOcrLineDuplicateFixture} from './native-ocr-line-duplicate-source-fixture.mjs';
import {verifyNativeLayeredTitleLiteralFixture} from './native-layered-equipment-title-fixture.mjs';
import {verifyNativeOldProcedureCellFixture} from './native-old-procedure-cell-fixture.mjs';
import {verifyNativeRepeatedGlyphLogicalSourceFixture,verifyNativeRepeatedGlyphRuntimeFixture} from './native-repeated-glyph-logical-source-fixture.mjs';
import {verifyRotatedNativeAsciiSpaceFixture} from './rotated-native-ascii-space-fixture.mjs';
import {verifyNativeContinuedParagraphFixture} from './native-continued-paragraph-fixture.mjs';
import {verifyNativeParagraphPhysicalSourceFixture} from './native-paragraph-physical-source-fixture.mjs';
// Run only against the separately pinned public fixture repository, not an
// arbitrary user folder. It emits counts/digests, never the original text.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile,lstat,realpath} from 'node:fs/promises';
import path from 'node:path';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {extractNativePdfPageText} from '../src/native-page-text.mjs';
import {renderText,verifySavedProcedure,parseGlossary} from '../src/core.mjs';
import {defaultTerms} from '../src/glossary.mjs';
import {detectDocumentProfile} from '../src/document-profile.mjs';
import {deriveConsumableTerms,catalogConflict} from '../src/document-consumables.mjs';
import {applyCatalogFacts} from '../src/public-catalog.mjs';
import {reviewedCorpusTerms} from '../src/verified-corpus-terms.mjs';
import {verifiedPublicSource} from '../src/verified-public-query.mjs';
import {resolveScopedLexicalTerms,scopedLexicalConflict} from '../src/scoped-lexical-resolution.mjs';
import {preparePublicTechnicalPhrasePage,publicTechnicalPhraseReading,publicTechnicalPhraseForSource,publicTechnicalPhraseStats} from '../src/public-technical-phrases.mjs';
import pack from '../src/public-technical-phrase-pack.json' with {type:'json'};
import {publicReconstructedBodyPages,preparePublicReconstructedBodyReading,readPublicReconstructedBodyReading} from '../src/public-reconstructed-body-reading.mjs';
import reconstructedCatalog from '../src/public-reconstructed-body-catalog.json' with {type:'json'};
import reviewedComplete from '../src/reviewed-complete-native-source-groups.json' with {type:'json'};
import {verifyReviewedCompleteNativeSource} from './reviewed-complete-native-source-fixture.mjs';
import {translationIssues} from '../src/translation-quality.mjs';
import {guardDomainSenseDraft,admitsDomainSentence} from '../src/domain-candidate-admission.mjs';
import {printedLiteralPolicy,printedNumericInvariant,printedNumericTokens} from '../src/printed-literal-policy.mjs';
import {reviewedMemoryOverridePresent} from '../src/reviewed-memory-revalidation.mjs';
import {nativeItemOwnershipForPage} from '../src/native-item-ownership.mjs';
import footerCatalog from '../src/native-filename-footer-catalog.json' with {type:'json'};
import {verifiedPublicFilenameFooterLiteral} from '../src/native-filename-footer.mjs';
import {screenReading} from '../src/upload-coverage.mjs';
import {publicTechnicalImageClaim,publicTechnicalImageClaims} from '../src/public-technical-image-claim.mjs';
import {publicImageReadingCatalog} from '../src/public-technical-image-reading-catalog.mjs';
import {createCanvas} from '@napi-rs/canvas';
import {publicCompositedSourceClaims} from '../src/public-composited-source-claims.mjs';
import {readCanonicalReviewedCompositedBatch,verifiedCompositedWitness} from '../src/public-composited-source-reader.mjs';
import {verifyFo13NativeOmission} from './fo13-two-line-native-omission-fixture.mjs';
import {exactReviewedImageOwnerClaim,readCanonicalReviewedImageOwnerBatch} from '../src/reviewed-image-owner-canonical.mjs';
import {verifyGraphicFragmentSourceFixture} from './graphic-fragment-source-fixture.mjs';
import {verifyContinuousGraphicStripSourceFixture} from './continuous-graphic-strip-source-fixture.mjs';
import {proveTelAppnoteResources} from './tel-appnote-resource-proof.mjs';
import {proveTelSeventhOwner} from './tel-seventh-owner-proof.mjs';
import {proveTelCompositeBinding} from './tel-composite-binding-proof.mjs';
const H=x=>createHash('sha256').update(x).digest('hex');
const root=await realpath(process.argv[2]??'');
const manifest=await readFile(path.join(root,'manifest.json'));
assert.equal(H(manifest),'18712042fed9d8f5d6cf903f365b2892f6be934f14910747b55de0e0e0e498a5','fixed public originals required');
const {hostedPairSourceParallelReady,startReviewedPairSourceChild}=await import('./parallel-reviewed-pair-source.mjs');
const pairSourceChild=hostedPairSourceParallelReady()?startReviewedPairSourceChild(root):null;
try{
console.log(JSON.stringify({stage:'reviewed-pair-source-schedule',mode:pairSourceChild?'parallel':'serial'}));
console.log(JSON.stringify({currentAcceptedNativeOwnerPriority:await (await import('./current-accepted-native-owner-priority-fixture.mjs')).verifyCurrentAcceptedNativeOwnerPriority(root)}));
console.log(JSON.stringify({deterministicProtectedSource:await verifyDeterministicProtectedSourceFixture(root)}));
console.log(JSON.stringify({nativeRasterHeadingReproofSource:await verifyNativeRasterHeadingReproofSource(root)}));
console.log(JSON.stringify({preservedRasterResourceSource:await verifyPreservedRasterResourceSource(root)}));
const protectedOperational=await verifyProtectedOperationalFixture(root);assert.equal(protectedOperational.positive,7);console.log(JSON.stringify({protectedOperational}));
const reviewedPairSource=await verifyReviewedPairSourceFixture(root);assert.equal(reviewedPairSource.actualVerifiedRelations,0);assert.equal(reviewedPairSource.actualExactSourceReadings,2);console.log(JSON.stringify({reviewedPairSource}));
const novelReviewedPair=await verifyNovelReviewedPairPdf();assert.equal(novelReviewedPair.novelActualPdf,1);console.log(JSON.stringify({novelReviewedPair}));
const nativeOcrProof=await verifyReviewedNativeOcrFixture(root);console.log(JSON.stringify({nativeOcrProof}));
const ritHeaderProof=await verifyRitInstitutionHeaderFixture(root);console.log(JSON.stringify({ritHeaderProof}));
console.log(JSON.stringify({yaleInkDiagnosticSource:await verifyYaleInkDiagnosticSource(root)}));
console.log(JSON.stringify({nativeResetInkGroupSource:await verifyNativeResetInkGroupSource(root)}));
console.log(JSON.stringify({contextualEmphasisSource:await verifyContextualEmphasisSourceFixture(root)}));
console.log(JSON.stringify({approvedMultilineComplete:await verifyApprovedMultilineCompleteFixture(root)}));
console.log(JSON.stringify({legacyCompletePrimaryBody:await verifyLegacyCompletePrimaryBodyFixture(root)}));
console.log(JSON.stringify({legacyCompleteNativeGroups:await verifyLegacyCompleteNativeGroupsFixture(root)}));
console.log(JSON.stringify({reviewedSharedCorrectedOperations:await verifyReviewedSharedCorrectedOperations(root)}));
console.log(JSON.stringify({legacyPrimarySingleLayout:await verifyLegacyPrimarySingleLayoutFixture(root)}));
console.log(JSON.stringify({legacyPrimaryMultilineLayout:await verifyLegacyPrimaryMultilineLayoutFixture(root)}));
const continuedParagraphProof=await verifyNativeContinuedParagraphFixture(root);assert.equal(continuedParagraphProof.coveredOriginalHeldRows,10);console.log(JSON.stringify({continuedParagraphProof}));
const paragraphPhysicalSource=await verifyNativeParagraphPhysicalSourceFixture(root);assert.equal(paragraphPhysicalSource.groups,2);assert.equal(paragraphPhysicalSource.physicalAcceptance,'held');console.log(JSON.stringify({paragraphPhysicalSource}));
const singletonPhysicalSource=await verifyReviewedSingletonPhysicalSourceFixture(root);assert.equal(singletonPhysicalSource.groups,4);assert.equal(singletonPhysicalSource.held,2);assert.equal(singletonPhysicalSource.physicalAcceptance,'held');console.log(JSON.stringify({singletonPhysicalSource}));
const singletonIccRasterSource=await verifyDisjointIccRasterSourceFixture(root);assert.equal(singletonIccRasterSource.rasterProofs,2);assert.equal(singletonIccRasterSource.omissionProofs,1);assert.equal(singletonIccRasterSource.physicalAcceptance,'held');console.log(JSON.stringify({singletonIccRasterSource}));
const flatnessProof=await verifyRotatedFlatnessFixture(root);assert.equal(flatnessProof.positive,7);assert.equal(flatnessProof.terminalCursor.positive,11);console.log(JSON.stringify({rotatedFlatness:flatnessProof}));
console.log(JSON.stringify({nativeSplitClipSource:await verifyNativeSplitClipSourceFixture(root)}));
console.log(JSON.stringify({adjacentLogicalSource:await verifyAdjacentLogicalSourceFixture(root)}));
const logicalRoles=process.env.NATIVE_LOGICAL_ROLE_HOSTED_PHYSICAL==='1'
 ?await (await import('./native-logical-role-hosted-physical.mjs')).withNativeLogicalRoleHostedPhysical(options=>verifyNativeLogicalRoleSourceFixture(root,options))
 :await verifyNativeLogicalRoleSourceFixture(root);
console.log(JSON.stringify({reviewedLogicalRoles:logicalRoles}));
const {verifyChunkedNativeResourcePreservationFixture,verifyFo17ChunkedResourceFixture}=await import('./native-chunked-resource-preservation-fixture.mjs');
console.log(JSON.stringify({chunkedNativeResource:await verifyChunkedNativeResourcePreservationFixture(root),fo17ChunkedNativeResource:await verifyFo17ChunkedResourceFixture(root)}));
console.log(JSON.stringify({retainedDamagedDraftSource:await verifyRetainedDamagedDraftSourceFixture(root)}));
console.log(JSON.stringify({nativeDamagedLigatureSource:await verifyNativeDamagedLigatureSourceFixture(root)}));
console.log(JSON.stringify({nativeSplitClipRuntime:await verifyNativeSplitClipRuntimeFixture(root)}));
console.log(JSON.stringify({nativeDamagedLigatureRuntime:await verifyNativeDamagedLigatureRuntimeFixture(root)}));
console.log(JSON.stringify({nativeReviewedDamagedPhysicalSource:await verifyNativeReviewedDamagedPhysicalSourceFixture(root)}));
console.log(JSON.stringify({nativeReviewedReconstructedRestore:await verifyNativeReviewedReconstructedRestoreFixture(root)}));
console.log(JSON.stringify({closedNativeFragmentSource:await verifyClosedNativeFragmentSourceFixture(root)}));
console.log(JSON.stringify({nativeOcrLineDuplicate:await verifyNativeOcrLineDuplicateFixture(root)}));
console.log(JSON.stringify({nativeLayeredTitleLiteral:await verifyNativeLayeredTitleLiteralFixture(root)}));
console.log(JSON.stringify({nativeOldProcedureCell:await verifyNativeOldProcedureCellFixture(root)}));
console.log(JSON.stringify({nativeDamagedLigatureExpanded:await verifyExpandedDamagedGlyphFixture(root)}));
console.log(JSON.stringify({nativeRepeatedGlyphLogicalSource:await verifyNativeRepeatedGlyphLogicalSourceFixture(root)}));
console.log(JSON.stringify({nativeRepeatedGlyphRuntime:await verifyNativeRepeatedGlyphRuntimeFixture(root)}));
console.log(JSON.stringify({rotatedAsciiSpaceSource:await verifyRotatedNativeAsciiSpaceFixture(root)}));
const klaBold=await verifyKlaUtahBoldSourceFixture(root);assert.equal(klaBold.positive,6);console.log(JSON.stringify({klaBold}));
const registry=JSON.parse(manifest).rows;
if(!pairSourceChild)console.log(JSON.stringify({reviewedPairAppSource:await verifyReviewedPairAppPublicFixture(root)}));
if(!pairSourceChild)console.log(JSON.stringify({reviewedFallbackScopedGlossary:await verifyReviewedFallbackScopedGlossaryFixture(root)}));
const fixtures=await realpath(path.join(root,'fixtures'));
console.log(JSON.stringify({reviewedMemorySource:await verifyReviewedMemorySourceFixture(root)}));
console.log(JSON.stringify({trailingUrlSource:await verifyTrailingUrlSourceFixture(root)}));
console.log(JSON.stringify({continuousGraphicStripSource:await verifyContinuousGraphicStripSourceFixture(root)}));
console.log(JSON.stringify({graphicFragmentSource:await verifyGraphicFragmentSourceFixture(root)}));
const telPath=path.join(fixtures,'tel-oxs-appnote.pdf');
assert.equal(await realpath(telPath),telPath);
const telInput=await readFile(telPath),telResourceProof=await proveTelAppnoteResources(telInput),telCompositeBinding=await proveTelCompositeBinding(telInput);
console.log(JSON.stringify({telResourceProof,telCompositeBinding}));
const telSeventhOwner=await proveTelSeventhOwner(new Uint8Array(telInput));assert.equal(telSeventhOwner.groups,7);assert.equal(telSeventhOwner.selected,13);assert.equal(telSeventhOwner.nonselected,26);assert.equal(telSeventhOwner.paintAuthority,false);console.log(JSON.stringify({telSeventhOwner}));
let reviewedGroupAssociations={known:0,active:0,held:0,preprovider:0,provider:0,negatives:0,priorNoGroup:0,sourceContextHeld:0,currentTermConflict:0,wholeQualityHeld:0,currentContextHeld:0,memberProviderMiss:0};
let adaptiveStyleSourceChecks=0;
let reviewedNativeSingletons=0,reviewedCrossPageGroups=0,reviewedCompleteGroups=0,reviewedCompleteMembers=0,recoveryGroups=0,scrubGroups=0,wettingGroups=0,consumableOutcomeGroups=0,additionalWipeGroups=0,fo14FinalWipeGroups=0,nonChineseCompleteGroups=0,klaUtahRecipeReference=0,ritAsmlReferenceRoles=0,fo11DegreeSupplement=0,fo32CompleteCondition=0,positions=0,groups=0,negatives=0,model=0,reconstructedAffected=0,reconstructedMembers=0,ritReticleUnloadGroups=0,ritAlignmentFiveReadings=0,yaleGroupedReadings=0,fo10WholeReadings=0,cornellHeldReadings=0,lithiusLiteralRows=0,lithiusMixedRows=0,filenameFooters=0;
const newCompleteSourceGroups=new Map([['foamtec-13-exact-source-review-5-9',1]]);
const verifiedNewCompleteSourceGroups=new Set();let completeProcedureRows=0;let fo26WholeCaption=0;let sharedPmRecommendations=0;
const provider=()=>{model++;throw Error('unexpected provider');};
const footerAppSource=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
const footerAppStart=footerAppSource.indexOf('function currentFilenameFooter('),footerAppEnd=footerAppSource.indexOf('function maintenanceRenderingContext(',footerAppStart);
assert.ok(footerAppStart>=0&&footerAppEnd>footerAppStart);
const footerAppGuard=new Function('corrections','verifiedPublicFilenameFooterLiteral','sourceConflictFor','findScopedCorrection','memoryScopeFor','fileCorrectionScope','scopeFor','activeGlossary','reviewedMemoryOverridePresent',footerAppSource.slice(footerAppStart,footerAppEnd)+'return {currentFilenameFooter,captureFilenameFooterCurrent};');

for(const edition of [...new Set([...pack.map(g=>g.edition),...publicReconstructedBodyPages.map(g=>g.edition),...footerCatalog.map(g=>g.edition)])]){
 const m=registry.find(r=>r.sha256===edition),g=pack.filter(p=>p.edition===edition);
 assert.ok(m&&/^[a-z0-9-]+$/.test(m.id));
 const p=path.join(fixtures,m.id+'.pdf');assert.equal(await realpath(p),p);
 const st=await lstat(p),bytes=await readFile(p);assert.ok(st.isFile()&&!st.isSymbolicLink());assert.equal(bytes.length,m.bytes);assert.equal(H(bytes),edition);
 const task=getDocument({data:new Uint8Array(bytes),isEvalSupported:false,disableFontFace:true,useSystemFonts:false,verbosity:VerbosityLevel.ERRORS});
 try{
  const pdf=await task.promise;assert.equal(pdf.numPages,m.pages);
  const doc={fileDigest:edition,sections:Array.from({length:m.pages},(_,i)=>({p:i+1}))};
  // All existing singleton pins must use the real layout native/scanned
  // document contract and current scope, including genuinely null scopes.
  if(reviewedComplete.pages.some(q=>q.edition===edition))doc.scannedPages=[];
  const bom=g.find(x=>x.group==='fo09-p1-complete-bom');
  const loaded=new Map(),crossRawPages=new Map(),fo13Primary=edition==='fb13fa4bc3db01823fa9c11b8425efb7b217bf77f2fb5c4f4c368acbede93899',reviewedProcedurePrimaryPage=new Map([['6b257c08507a149d252142216543f372a3c835b7af2f9fb9fba6625834a596e7',3],['9cc7212b1dedfa326e8af25b61a2944b3e675587e27ac4bf5da8cdf9694a41ac',5]]).get(edition),fo14CaptionPrimary=edition==='6b257c08507a149d252142216543f372a3c835b7af2f9fb9fba6625834a596e7',ocrPrimary=new Map([["e0d1ddd1ce70631d6b9eec37859238098472c962a8028444de849a10c5d07acf",[5,4,"b9ca42d0d48d396d82ea045f3d6eedf300684ecdb3d21c364987b9895b9b3154","76907a1ac23764bfefce11a1ec022662d44df7d2461e97482fd73cdfd326db2b"]],["40328dda117a2b4d8c16b962d95bfd19b81482e5a6d7b556da4692ab63972589",[1,8,"d4327f5b2426e44b791156f66d922652087b1703ea01b5fe3dce14d22510ee2b","f66200d80a1ba93481c09da29593e15e7da756d13e39db494c5dd486d52db7f7"]],["5964baa3d9536310530967c455013af7833e6d3edd608b4b9112623cdd044931",[1,6,"f7d4153898680447da7ce206c48b0cd66e95f93efb16614e619a49c230b673b7","63ded5e99827adf664388348efa3356ed3001c53db0504ebd3457fc58e7fcc61"]]]).get(edition),unityAtomic=edition==='5f4259f3ac252a76195ab765034c46370c07c71a645c0828a7129cd0d799f630',lithiusRoleEdition=edition==='1e08aa896827a0c5a06e2613b4bb6e219e44bd714dcf86987429a4cc84d64122';
  if(reviewedComplete.pages.some(p=>p.edition===edition)||recoveryScopes.some(q=>q.edition===edition)||scrubScopes.some(q=>q.edition===edition)||wettingScopes.some(q=>q.edition===edition)||outcomeScopes.some(q=>q.edition===edition)||wipeScopes.some(q=>q.edition===edition)||completeNonChineseSourceEdition(edition)||edition==='f534328bd2d1f3bbb1f85bcb0f025110e3f38e5dc238742ef100488ecfe1a793'||reconstructedCatalog.some(x=>x.edition===edition&&x.referenceModelSuffix)||g.some(x=>x.completeProcedure)||bom||fo13Primary||reviewedProcedurePrimaryPage||fo14CaptionPrimary||ocrPrimary||unityAtomic||lithiusRoleEdition||edition==='00f31ba740ad48291f44630b04535e649f3be106ac801ed7151176736abeb042'){
   // Actual untouched native source for every page of this one edition:
   // exercise the same fresh document-scoped lexical resolution that can
   // veto an otherwise valid complete group in the ordinary/SOP writer.
   for(let page=1;page<=m.pages;page++){
    const pg=await pdf.getPage(page);
    try{const raw=await pg.getTextContent(),section=(await extractNativePdfPageText({pg,raw,view:pg.getViewport({scale:1}),p:page,OPS})).section;if(Array.isArray(doc.scannedPages)&&!raw.items.some(x=>x.str?.trim()))doc.scannedPages.push(page);loaded.set(page,section);doc.sections[page-1]=section;if(reviewedComplete.crossPageGroups?.some(g=>g.edition===edition&&(g.left.page===page||g.right.page===page)))crossRawPages.set(page,raw);}
    finally{pg.cleanup();}
   }
  }
  if(m.id==='rit-asml')assert.equal(verifyRitP7CurrentWholeSource(doc),3,'three current source groups');
  if(crossRawPages.size){const result=await verifyReviewedCrossPageSource({source:new Uint8Array(bytes),doc,rawPages:crossRawPages});assert.equal(result.groups,3);reviewedCrossPageGroups+=result.groups;negatives+=result.negatives;}
  // Actual repeated manufacturer headers and mixed rows in this fixed
  // public edition: literal identity only, never a procedure or paint grant.
  if(lithiusRoleEdition){
   const source='TEL LITHIUS CLEANTRACK',bad='TEL 利硫磷清潔軌道',scope='printed-equipment-model-identity';
   const terms=parseGlossary(defaultTerms(detectDocumentProfile(doc.sections)));terms.set(source.toLowerCase(),bad);
   for(const section of doc.sections){
    const nativePageLines=section.units.map(u=>u.text);
    for(const [index,u] of section.units.entries()){
     if(!u.text.includes(source))continue;
     assert.equal(u.orig,u.text);
     const draft=guardDomainSenseDraft(u.text,{text:bad,verifiedProcedure:true});
     assert.equal(draft.text,u.text);assert.equal(draft.verifiedProcedure,false);assert.equal(admitsDomainSentence(u.text,bad),false);assert.ok(translationIssues(u.text,bad).includes(scope));negatives++;
     if(u.text===source){
      lithiusLiteralRows++;assert.equal(H(source),'0ee3be66b835822376b5ce0a066481787daf6893c0f618e9b1698a3f29aa5b1b');assert.equal(u.boxes.length,1);
      assert.ok(section.p===1?[2,4,10].includes(index):index===2);
      assert.equal(draft.untranslated,false);
      const fresh=await renderText(u.text,terms,provider,{documentDigest:edition,sourcePage:section.p,nativePageLines,maintenanceContext:true});
      assert.equal(fresh.text,u.text);assert.notEqual(fresh.verifiedProcedure,true);assert.equal(fresh.review,false);
      assert.equal(screenReading(u.text,fresh.text).state,'exact-printed-literal');assert.equal(screenReading(u.text,bad).state,'quality-screen');
     }else{
      lithiusMixedRows++;assert.equal(printedLiteralPolicy(u.text).approved,false);assert.equal(draft.untranslated,true);assert.equal(screenReading(u.text,u.text).state,'unchanged-needs-role-review');
     }
    }
   }
  }
  if(bom){
   const catalogue=applyCatalogFacts(deriveConsumableTerms(doc.sections),doc.sections,[]);
   const defaults=parseGlossary(defaultTerms(detectDocumentProfile(doc.sections)));
   const reviewed=reviewedCorpusTerms(doc.sections,doc.fileDigest);
   const resolve=reviewed=>resolveScopedLexicalTerms({defaults,current:defaults,catalogue,reviewed,reviewedAuthoritative:!!verifiedPublicSource(doc.fileDigest)});
   const conflict=(u,resolution)=>Boolean(catalogConflict(u.text,catalogue)??scopedLexicalConflict(u.text,resolution));
   const s=doc.sections[0],legacy=new Map(reviewed);legacy.set('ht4790-5','UltraSOLV® 無塵布');
   const old=resolve(legacy),fixed=resolve(reviewed);
   assert.equal(scopedLexicalConflict(s.units[22].text,old),'ht4790-5');
   const held=await preparePublicTechnicalPhrasePage(doc,s,{overridden:u=>conflict(u,old)});
   const current=await preparePublicTechnicalPhrasePage(doc,s,{overridden:u=>conflict(u,fixed)});
   for(const r of bom.rows){
    assert.equal(publicTechnicalPhraseReading(held,s.units[r.index]),null);
    assert.equal(publicTechnicalPhraseReading(current,s.units[r.index])?.targetSHA,r.targetSHA);
   }
   const overridden=await preparePublicTechnicalPhrasePage(doc,s,{overridden:u=>u===s.units[22]||conflict(u,fixed)});
   for(const r of bom.rows)assert.equal(publicTechnicalPhraseReading(overridden,s.units[r.index]),null);
   negatives+=bom.rows.length*2;
  }
  const sourceProofPages=publicReconstructedBodyPages.filter(x=>x.edition===edition).map(x=>x.page);
  const footerProofPages=footerCatalog.filter(x=>x.edition===edition).map(x=>x.page);
  for(const page of [...new Set([...g.map(x=>x.page),...sourceProofPages,...footerProofPages])]){
   const pg=await pdf.getPage(page);
   try{
    const raw=loaded.has(page)&&!sourceProofPages.includes(page)?null:await pg.getTextContent();
    const s=loaded.get(page)??(await extractNativePdfPageText({pg,raw,view:pg.getViewport({scale:1}),p:page,OPS})).section;
    if(edition==='e0d1ddd1ce70631d6b9eec37859238098472c962a8028444de849a10c5d07acf'&&page===5){
     const styleProof=await verifyActualAdaptiveParagraphStyleFixture(s.units[4].orig);assert.equal(styleProof.checks,5);console.log(JSON.stringify({adaptiveStyleSourceProof:styleProof}));adaptiveStyleSourceChecks++;
    }
    doc.sections[page-1]=s;
    for(const footer of footerCatalog.filter(x=>x.edition===edition&&x.page===page)){
     const u=s.units[footer.index],context={documentDigest:edition,sourcePage:page,sourceOrdinal:footer.index,nativePageLines:s.units.map(v=>v.text),nativePageUnits:s.units,nativePageRotation:s.view.rotation,nativePageView:s.view,nativeSectionRef:s};
     assert.equal(H(u.text),footer.sourceSHA);assert.ok(verifiedPublicFilenameFooterLiteral(u.text,context));
     // The newly proven recurring filename has one exact independently
     // extracted original raw span on every page, not a translated heading.
     if(['foamtec-35','foamtec-20','foamtec-32','foamtec-33','tel-unity-drm','amat-wxp-wxz-correct'].includes(footer.document)||footer.document==='foamtec-34'&&[5,6].includes(footer.page)){
      const rawFooter=raw??await pg.getTextContent(),viewport=pg.getViewport({scale:2});
      const native=rawFooter.items.filter(i=>typeof i.str==='string'&&i.str.trim()).map(i=>{
       const x=i.transform[4],y=i.transform[5],w=i.width,h=i.height,points=[[x,y],[x+w,y],[x,y+h],[x+w,y+h]].map(([a,b])=>viewport.convertToViewportPoint(a,b));
       const pixelBox=[Math.min(...points.map(p=>p[0])),Math.min(...points.map(p=>p[1])),Math.max(...points.map(p=>p[0])),Math.max(...points.map(p=>p[1]))];
       return {text:i.str,x,y,w,h,pixelBox,upright:Math.abs(i.transform[1])<.02&&Math.abs(i.transform[2])<.02&&i.transform[0]>0&&i.transform[3]>0};
      });
      const matches=native.flatMap((item,index)=>item.upright&&item.text===u.orig?[index]:[]);assert.equal(matches.length,1);const i=matches[0],item=native[i];
      assert.equal(H(JSON.stringify([pg.view,pg.rotate])),footer.sourceGeometrySHA);
      if(footer.retainedExactSourceOwner===true){
       const [box]=u.boxes;assert.equal(item.x,box.x);assert.equal(item.y,box.y);assert.equal(item.w,box.w);assert.equal(item.h,box.h);
       assert.match(footer.retainedCaptureSHA,/^[0-9a-f]{64}$/u);
      }else{
       assert.equal(H(JSON.stringify(native)),footer.sourceNativeSHA);
       assert.equal(H(JSON.stringify({start:i,end:i,itemsSha:H(JSON.stringify([item])),boxes:[[item.x,item.y,item.w,item.h]]})),footer.sourceAnchorSHA);
      }
     }

     assert.ok(printedLiteralPolicy(u.text,context).approved);
     const corrections=[],job={doc:{...doc,renderComparison:true},docConsumables:null};context.nativeDocumentRef=job.doc;context.nativeSectionRef=s;
     let conflict=false,override=false,glossary='original';
     const {currentFilenameFooter:appGuard,captureFilenameFooterCurrent:bind}=footerAppGuard(corrections,verifiedPublicFilenameFooterLiteral,()=>conflict,()=>override?'override':null,()=> 'scope',()=> 'file',()=> 'fab',()=>glossary,reviewedMemoryOverridePresent);
     assert.equal(appGuard(job,u,context,footer.index,new Map(),corrections),true);
     conflict=true;assert.equal(appGuard(job,u,context,footer.index,new Map(),corrections),false);conflict=false;
     override=true;assert.equal(appGuard(job,u,context,footer.index,new Map(),corrections),false);override=false;
     corrections.push({scope:'file',source:u.text,translation:'rejected override'});assert.equal(appGuard(job,u,context,footer.index,new Map(),corrections),false);corrections.pop();negatives++;
     assert.equal(appGuard(job,u,context,footer.index,new Map(),[]),false);
     const terms=new Map(),check=bind(job,u,context,footer.index,terms,corrections);assert.ok(check());
     glossary='new';assert.equal(check(),false);glossary='original';terms.set('x','y');assert.equal(check(),false);terms.clear();
     job.docConsumables={};assert.equal(check(),false);job.docConsumables=null;
     let getterReads=0;const badContext={...context};Object.defineProperty(badContext,'nativePageView',{get(){getterReads++;return s.view;}});
     assert.equal(appGuard(job,u,badContext,footer.index,terms,corrections),false);assert.equal(getterReads,0);negatives+=7;
     assert.equal(screenReading(u.text,u.text,context).state,'exact-printed-literal');
     const r=await renderText(u.text,new Map(),provider,context);assert.equal(r.text,u.text);assert.equal(r.review,false);assert.equal(!!r.verifiedProcedure,false);
     assert.equal(await verifySavedProcedure(u.text,u.text,new Map(),context),false);
     assert.equal(screenReading(u.text,u.text+' changed',context).state,'quality-screen');
     for(const bad of [{...context,documentDigest:'0'.repeat(64)},{...context,sourcePage:page+1},{...context,sourceOrdinal:footer.index+1},{...context,nativePageRotation:90},{...context,nativePageUnits:null}]){
      assert.equal(verifiedPublicFilenameFooterLiteral(u.text,bad),false);negatives++;
     }
     assert.equal(verifiedPublicFilenameFooterLiteral(u.text+' instructions',context),false);negatives++;
     if(footer.trailingPrintedPage!==undefined){assert.equal(verifiedPublicFilenameFooterLiteral(u.text.replace(/\d$/u,'9'),context),false);negatives++;}
     const box=u.boxes[0],old=box.y;box.y+=.01;assert.equal(verifiedPublicFilenameFooterLiteral(u.text,context),false);box.y=old;negatives++;
     const height=s.view.height;s.view.height*=2;assert.equal(verifiedPublicFilenameFooterLiteral(u.text,context),false);assert.equal(check(),false);s.view.height=height;negatives+=2;
     const neighbor=s.units[footer.index-1].boxes[0],x=neighbor.x,y=neighbor.y;neighbor.x=box.x;neighbor.y=box.y;assert.equal(verifiedPublicFilenameFooterLiteral(u.text,context),false);assert.equal(check(),false);neighbor.x=x;neighbor.y=y;negatives+=2;
     const n=context.nativePageLines[footer.index-1];context.nativePageLines[footer.index-1]=n+' changed';assert.equal(verifiedPublicFilenameFooterLiteral(u.text,context),false);context.nativePageLines[footer.index-1]=n;negatives++;
     filenameFooters++;
    }
    if(sourceProofPages.includes(page)){
     const args={source:new Uint8Array(bytes),edition,pageCount:pdf.numPages,raw,section:s,sections:doc.sections};
     const token=await preparePublicReconstructedBodyReading(args),proof=readPublicReconstructedBodyReading(token);
     assert.ok(proof,'exact source-only reconstruction');
     assert.equal(proof.paintAuthority,false);assert.equal(proof.ownerApproved,false);assert.equal(proof.automaticStore,false);
     for(const row of proof.readings){assert.equal(H(row.source),row.sourceSHA);if(row.target!==null)assert.equal(H(row.target),row.targetSHA);else assert.match(row.retainTargetSHA,/^[a-f0-9]{64}$/);}
     if(['foamtec-31','foamtec-32'].includes(m.id)&&page===1){
      const reviewed=proof.readings.filter(row=>row.sourceSHA==='ba080cfd11ae0711f0e386a25aab288dd4761e963b7f3d7ea195cc157c07d356');
      assert.equal(reviewed.length,1);const row=reviewed[0];assert.equal(row.targetSHA,'bbdde476560126ceca651d45d5c6d9a32a0e02f81f62ef141a2bbef0057d4e4f');
      const nativePageLines=s.units.map(u=>u.orig),context={nativePageLines,maintenanceContext:true};
      const shared=await renderText(row.source,new Map(),provider,context);
      assert.equal(shared.text,row.target);assert.equal(shared.verifiedProcedure,true);assert.equal(shared.review,false);
      assert.equal(await verifySavedProcedure(row.source,row.target,new Map(),context),true);
      assert.equal(nativePageLines.filter(line=>line===row.source).length,1);
      sharedPmRecommendations++;
     }
     const completeReviewed=await verifyReviewedCompleteNativeSource({doc,args,proof});
     for(const k of Object.keys(reviewedGroupAssociations))reviewedGroupAssociations[k]+=completeReviewed.associations[k];
     reviewedNativeSingletons+=completeReviewed.singletons;reviewedCompleteGroups+=completeReviewed.groups;reviewedCompleteMembers+=completeReviewed.members;negatives+=completeReviewed.negatives;
     reconstructedAffected+=proof.affected-completeReviewed.newAffected;reconstructedMembers+=proof.readings.length-completeReviewed.groups;
     const ritReticle=await verifyRitReticleUnloadSource({doc,args,token,proof,entry:reconstructedCatalog.find(x=>x.edition===edition&&x.page===page)});ritReticleUnloadGroups+=ritReticle.groups;negatives+=ritReticle.negatives;
     const atomicPrimary=await verifyAtomicPrimaryNativeSource({args,entry:reconstructedCatalog.find(x=>x.edition===edition&&x.page===page)});assert.equal(atomicPrimary.groups,ritReticle.groups);negatives+=atomicPrimary.negatives;
     const ritAlignment=await verifyRitAlignmentFiveSource({doc,args,token,proof,entry:reconstructedCatalog.find(x=>x.edition===edition&&x.page===page)});ritAlignmentFiveReadings+=ritAlignment.groups;negatives+=ritAlignment.negatives;
     if(m.id==='foamtec-32'&&page===5){
      const result=await verifyFo32CompleteConditionFixture({doc,args,token,proof});
      fo32CompleteCondition+=result.groups;negatives+=result.negatives;
     }
     if(m.id==='rit-asml'&&page===1){
      const result=await verifyRitAsmlReferenceRoleFixture({doc,args,token,proof});
      ritAsmlReferenceRoles+=result.groups;negatives+=result.negatives;
     }
     if(m.id==='kla-tencor-utah'&&page===2){
      const result=await verifyKlaUtahRecipeReferenceFixture({doc,args,token,proof});
      klaUtahRecipeReference+=result.groups;negatives+=result.negatives;
     }
     const outcomeProof=await verifyConsumableOutcomeSourceFixture({doc,args,token,proof});consumableOutcomeGroups+=outcomeProof.groups;negatives+=outcomeProof.negatives;
     const recoveryProof=await verifyRecoverySourceFixture({doc,args,token,proof});recoveryGroups+=recoveryProof.groups;negatives+=recoveryProof.negatives;
     const scrubProof=await verifyScrubSourceFixture({doc,args,token,proof});scrubGroups+=scrubProof.groups;negatives+=scrubProof.negatives;
     const wettingProof=await verifyWettingSourceFixture({doc,args,token,proof});wettingGroups+=wettingProof.groups;negatives+=wettingProof.negatives;
     const wipeProof=await verifyAdditionalFinalWipeSourceFixture({doc,args,token,proof});additionalWipeGroups+=wipeProof.groups;negatives+=wipeProof.negatives;
     const completeNonChinese=await verifyNonChineseCompleteSourceFixture({doc,args,token,proof});
     nonChineseCompleteGroups+=completeNonChinese.groups;negatives+=completeNonChinese.negatives;
     const fo14FinalWipe=await verifyFo14FinalWipeSourceFixture({doc,args,token,proof});fo14FinalWipeGroups+=fo14FinalWipe.groups;negatives+=fo14FinalWipe.negatives;
     if(m.id==='foamtec-26'&&page===5){
      assert.equal(proof.affected,4);assert.equal(proof.readings.length,2);
      assert.deepEqual(proof.affectedRows.map(x=>x.index),[9,14,15,16]);const whole=proof.readings.find(r=>r.targetSHA==='0ea5b2949cbd8faad7dbd0d0c05717b645a700e9bcae0ad278a82da8fc5c89f2');
      assert.equal(whole.targetSHA,'0ea5b2949cbd8faad7dbd0d0c05717b645a700e9bcae0ad278a82da8fc5c89f2');
      assert.ok(printedNumericInvariant(whole.source,whole.target).exact);assert.deepEqual(translationIssues(whole.source,whole.target,true),[]);
      assert.equal(whole.paintAuthority,false);assert.equal(whole.ownerApproved,false);assert.equal(whole.automaticStore,false);
      const adjacent=s.units[17],old=adjacent.text;adjacent.text=adjacent.orig='Foreign next caption';
      assert.equal(readPublicReconstructedBodyReading(token),null);assert.equal(await preparePublicReconstructedBodyReading(args),null);
      adjacent.text=adjacent.orig=old;negatives+=2;fo26WholeCaption++;
     }
     const yaleProof=await verifyYaleGroupedReadingPage({args,token,proof,entry:reconstructedCatalog.find(x=>x.edition===edition&&x.page===page)});
     yaleGroupedReadings+=yaleProof.groups;negatives+=yaleProof.negatives;
     const fo10Proof=await verifyFo10FourWholeReadings({args,token,proof,entry:reconstructedCatalog.find(x=>x.edition===edition&&x.page===page)});
     fo10WholeReadings+=fo10Proof.groups;negatives+=fo10Proof.negatives;
     const legacyCornellEntry=reconstructedCatalog.find(x=>x.edition===edition&&x.page===page);
     if(legacyCornellEntry){const cornellProof=await verifyCornellReviewedPage({doc,args,token,proof,entry:legacyCornellEntry});cornellHeldReadings+=cornellProof.groups;negatives+=cornellProof.negatives;}
     const atomic=proof.readings.find(r=>r.sourceSHA==='61bb1bffde83ddbc7f4fb47f9454fa002b26f827a5c458801153514469447bb2');
     if(atomic){
      assert.equal(proof.readings.length,1);assert.equal(proof.affectedRows.length,3);
      assert.equal(atomic.targetSHA,'7f36a6dcaacc8a291669d5c65ee0e416f38e673fea0909a6e13a355d3f2ccec9');assert.doesNotMatch(atomic.target,/金屬拉鏈/u);
      for(const {index} of proof.affectedRows){const u=s.units[index],old=u.orig;u.orig='foreign';assert.equal(readPublicReconstructedBodyReading(token),null);assert.equal(await preparePublicReconstructedBodyReading(args),null);u.orig=old;negatives+=2;}
     }
     if(edition==='fb13fa4bc3db01823fa9c11b8425efb7b217bf77f2fb5c4f4c368acbede93899'&&page===2){
      const primary=reconstructedCatalog.find(x=>x.edition===edition&&x.page===page);assert.equal(primary.primaryGroups?.length,1);
      const catalogue=applyCatalogFacts(deriveConsumableTerms(doc.sections),doc.sections,[]),defaults=parseGlossary(defaultTerms(detectDocumentProfile(doc.sections))),reviewed=reviewedCorpusTerms(doc.sections,edition);
      const resolved=resolveScopedLexicalTerms({defaults,current:defaults,catalogue,reviewed,reviewedAuthoritative:!!verifiedPublicSource(edition)});
      const conflict=u=>Boolean(catalogConflict(u.text,catalogue)??scopedLexicalConflict(u.text,resolved));
      assert.equal(conflict(s.units[12]),false);assert.deepEqual(translationIssues(proof.readings[0].source,proof.readings[0].target,true),[]);
      assert.equal(await verifyPublicPrimaryBodyFixture(doc,s,token,primary),1);
      assert.equal(proof.readings[0].sourceSHA,'977bd0dff6e1eb5972f7b9c366939c2c3a418a9695734033eb91688d92b3f008');
      assert.equal(proof.readings[0].targetSHA,'58c3a5911ab38ab2947216ac5a481d994b150e2187c33042ade9a14ba480544e');
      assert.equal(proof.paintAuthority,false);
     }
     if(page===reviewedProcedurePrimaryPage){
      const primary=reconstructedCatalog.find(x=>x.edition===edition&&x.page===page);assert.equal(primary.primaryGroups?.length,1);
      const expected=edition==='6b257c08507a149d252142216543f372a3c835b7af2f9fb9fba6625834a596e7'?['c88cd7382eb11b6b9f893f99b96de5a03a61d86355d437b68fcd6265d911bad0']:['cc54ff7c4017a83b2575b7f060a1b643a7e84ca19e14243e4d6120effe52e59f','c74ffc9a77ea69cd878baa2b8e9604b61cc44c6ad624ef6432c6e60675eae4e1'];
      assert.equal(primary.affected.length,expected.length);assert.deepEqual(primary.primaryGroups[0].rows.map(r=>r.targetSHA),expected);
      assert.equal(proof.readings[0].targetSHA,expected.length===1?expected[0]:'99c0da7474ca4c5858ba8a5438cede214e61b1a8a1f429b58ff79f9d41017b1d');
      assert.deepEqual(translationIssues(proof.readings[0].source,proof.readings[0].target,true),[]);
      const catalogue=applyCatalogFacts(deriveConsumableTerms(doc.sections),doc.sections,[]),defaults=parseGlossary(defaultTerms(detectDocumentProfile(doc.sections))),reviewed=reviewedCorpusTerms(doc.sections,edition);
      const resolved=resolveScopedLexicalTerms({defaults,current:defaults,catalogue,reviewed,reviewedAuthoritative:!!verifiedPublicSource(edition)});
      for(const r of primary.primaryGroups[0].rows){
       const unit=s.units[r.index];assert.equal(H(unit.text),r.sourceSHA);
       assert.equal(Boolean(catalogConflict(unit.text,catalogue)??scopedLexicalConflict(unit.text,resolved)),false);
       assert.deepEqual(translationIssues(unit.text,r.target,true),[]);
      }
      assert.equal(await verifyPublicPrimaryBodyFixture(doc,s,token,primary),expected.length);
      assert.equal(proof.paintAuthority,false);
     }
     if(fo14CaptionPrimary&&[5,6,7,8].includes(page)){
      const primary=reconstructedCatalog.find(x=>x.edition===edition&&x.page===page),index=new Map([[5,12],[6,10],[7,10],[8,18]]).get(page);
      assert.equal(primary.primaryGroups?.length,1);assert.equal(primary.primaryGroups[0].rows.length,1);assert.equal(primary.affected.length,1);
      const r=primary.primaryGroups[0].rows[0];assert.equal(r.index,index);assert.equal(r.literal,false);
      assert.equal(r.sourceSHA,'4d745a714164f1b46bfa8dccd3c471f32952b3eb781b9fc1d9119f4bf8dd3939');
      assert.equal(r.targetSHA,'3a146d30e34e937e42cd17c908f4cb91a8dffe248f4d7ec061a0f66e46bddbbd');assert.equal(proof.readings[0].targetSHA,r.targetSHA);
      const catalogue=applyCatalogFacts(deriveConsumableTerms(doc.sections),doc.sections,[]),defaults=parseGlossary(defaultTerms(detectDocumentProfile(doc.sections))),reviewed=reviewedCorpusTerms(doc.sections,edition);
      const resolved=resolveScopedLexicalTerms({defaults,current:defaults,catalogue,reviewed,reviewedAuthoritative:!!verifiedPublicSource(edition)});
      const u=s.units[index];assert.equal(H(u.text),r.sourceSHA);
      assert.equal(Boolean(catalogConflict(u.text,catalogue)??scopedLexicalConflict(u.text,resolved)),false);assert.deepEqual(translationIssues(u.text,r.target,true),[]);
      assert.equal(await verifyPublicPrimaryBodyFixture(doc,s,token,primary,{supplementalExpected:primary.finalWipeSupplement?[primary.finalWipeSupplement.target]:[]}),1);assert.equal(proof.paintAuthority,false);
     }
     // Three already-reviewed, complete single native source members had
     // only supplemental readings. Exercise the real exact primary path.
     if(ocrPrimary&&page===ocrPrimary[0]){
      const primary=reconstructedCatalog.find(x=>x.edition===edition&&x.page===page),[,index,sourceSHA,targetSHA]=ocrPrimary;
      assert.equal(primary.primaryGroups?.length,1);assert.equal(primary.primaryGroups[0].rows.length,1);assert.equal(primary.affected.length,1);
      const r=primary.primaryGroups[0].rows[0],u=s.units[index];assert.equal(r.index,index);assert.equal(r.literal,false);
      assert.equal(r.sourceSHA,sourceSHA);assert.equal(r.targetSHA,targetSHA);assert.equal(H(u.text),sourceSHA);assert.equal(proof.readings[0].targetSHA,targetSHA);
      const catalogue=applyCatalogFacts(deriveConsumableTerms(doc.sections),doc.sections,[]),defaults=parseGlossary(defaultTerms(detectDocumentProfile(doc.sections))),reviewed=reviewedCorpusTerms(doc.sections,edition);
      const resolved=resolveScopedLexicalTerms({defaults,current:defaults,catalogue,reviewed,reviewedAuthoritative:!!verifiedPublicSource(edition)});
      assert.equal(Boolean(catalogConflict(u.text,catalogue)??scopedLexicalConflict(u.text,resolved)),false);assert.deepEqual(translationIssues(u.text,r.target,true),[]);
      assert.equal(await verifyPublicPrimaryBodyFixture(doc,s,token,primary),1);
      assert.equal(proof.paintAuthority,false);assert.equal(proof.ownerApproved,false);assert.equal(proof.automaticStore,false);
     }
     // The prior independently reviewed continuation is integral to this
     // complete instruction. Both source/target rows must commit together.
     if(unityAtomic&&page===3){
      const primary=reconstructedCatalog.find(x=>x.edition===edition&&x.page===page),group=primary.primaryGroups[0];
      assert.equal(primary.primaryGroups.length,1);assert.deepEqual(group.rows.map(r=>r.index),[8,9]);assert.deepEqual(group.joiners,[' ']);
      assert.equal(proof.readings.filter(r=>!r.reviewedCompleteNativeGroup).length,1);assert.deepEqual(proof.affectedRows.map(r=>r.index),[8,9,11]);
      assert.equal(proof.readings[0].sourceSHA,'0d039d81aab54b52b07e3bab57cbe229c2741da92dfe24f749978e3f2dcf0bd6');assert.equal(proof.readings[0].targetSHA,'98fe3c00447f08b4db64a4bf653cbc14f98d1e94d0086005ed97e6622a24a337');
      const catalogue=applyCatalogFacts(deriveConsumableTerms(doc.sections),doc.sections,[]),defaults=parseGlossary(defaultTerms(detectDocumentProfile(doc.sections))),reviewed=reviewedCorpusTerms(doc.sections,edition);
      const resolved=resolveScopedLexicalTerms({defaults,current:defaults,catalogue,reviewed,reviewedAuthoritative:!!verifiedPublicSource(edition)});
      assert.deepEqual(translationIssues(proof.readings[0].source,proof.readings[0].target,true),[]);
      for(const r of group.rows){const u=s.units[r.index];assert.equal(H(u.text),r.sourceSHA);assert.equal(Boolean(catalogConflict(u.text,catalogue)??scopedLexicalConflict(u.text,resolved)),false);assert.deepEqual(translationIssues(u.text,r.target,true),[]);}
      assert.equal(await verifyPublicPrimaryBodyFixture(doc,s,token,primary,{supplementalExpected:proof.readings.filter(r=>r.reviewedCompleteNativeGroup).map(r=>r.target)}),2);
      // Neither a forged, removed or duplicated continuation nor a different
      // edition can preserve the complete native source token.
      for(const r of group.rows){const u=s.units[r.index],old=u.orig;u.orig='foreign';assert.equal(readPublicReconstructedBodyReading(token),null);assert.equal(await preparePublicReconstructedBodyReading(args),null);u.orig=old;negatives+=2;}
      const removed=s.units.splice(9,1)[0];assert.equal(readPublicReconstructedBodyReading(token),null);assert.equal(await preparePublicReconstructedBodyReading(args),null);s.units.splice(9,0,removed);negatives+=2;
      const first=s.units[8];s.units[8]=s.units[9];assert.equal(readPublicReconstructedBodyReading(token),null);assert.equal(await preparePublicReconstructedBodyReading(args),null);s.units[8]=first;negatives+=2;
      assert.equal(await preparePublicReconstructedBodyReading({...args,edition:'0'.repeat(64)}),null);negatives++;
      assert.equal(proof.paintAuthority,false);assert.equal(proof.ownerApproved,false);assert.equal(proof.automaticStore,false);
     }
     // Previously unresolved mixed model/prose: only the exact independently
     // reviewed complete native member can become a primary reading.
     const lithiusPrimary=lithiusRoleEdition?new Map([[1,[[24,"143a7ddebb0e73f890a2dcc0a9faa621ef60076e962bca1c16e4c086d91256db","ea9203076466701a7c12f179d9b1e9b32dcc75d4d6f4d59a9bf662735b439fa6"]]],[2,[[3,"bf149f31ec6999a227d4d9adc2da3fbd87bebe82e9f96afca7a5d7d95f997c3b","4d722adea6374d88162939e2a981f6a440a7b82a39e6a203dc7aac1ca1f85744"]]],[3,[[3,"a2b9c05328618bc53cf85d326b7f2bb249bb63c293a603c67d0b4c94a648f592","84a687e703eeca2123ce6b0ee2f76e4b23f41e84d0fbccde910b694624644c0a"]]],[9,[[5,"dcc8d6fd2e497d623ea3a215a2d89a402c3a007e82e8e9f018042bc6d1dad4dc","50cb79605fe17000b25c688b437033f9cebac0e785537a68a79ab8a230c4a36d"]]],[12,[[11,"ae162b23e77316f69990d0ef96beee71b8ee819884943df8f5890a75e8545c9e","f9135cfb11ca8cd6fd858b0609cdeccf323ed6348ef417c686a5f43c466573e5"]]],[13,[[7,"b3e5bd5f4a41e7646ed8e6626ddd90c34dc28b318361f701ed8782c96f386b89","4cdc1a053e50681546adc9f22cbb687103cfa7f7966750073e3072f5f6376316"]]],[15,[[9,"f5c4f6d9f72500f9814f25fd8608cf650384736120166dd0617c2c4813874618","23ec3718bec0faa0c4425de18d39b622e8f4507c1573b0c43db1acefb9141070"]]],[16,[[12,"799e9712432c20af7fcf04dbda82a38e6fe1672709a2683c2f9c3a68cbe92c22","a808226e9a3038a33e33ed34c6caf612693aecdf04155db41af9cc723c06b912"],[8,"8c75f43d18b5c9e075ad35f7d51c7efffdad98ff541579358006a28e53098593","8a2ba6c22e9d15808fa38b32b64cf64d997310684c942ee54f735f7dc1df2eaa"]]]]).get(page):null;
     if(lithiusPrimary){
      const primary=reconstructedCatalog.find(x=>x.edition===edition&&x.page===page);
      assert.equal(primary.primaryGroups.length,lithiusPrimary.length);assert.equal(primary.affected.length,lithiusPrimary.length);
      const catalogue=applyCatalogFacts(deriveConsumableTerms(doc.sections),doc.sections,[]),defaults=parseGlossary(defaultTerms(detectDocumentProfile(doc.sections))),reviewed=reviewedCorpusTerms(doc.sections,edition);
      const resolved=resolveScopedLexicalTerms({defaults,current:defaults,catalogue,reviewed,reviewedAuthoritative:!!verifiedPublicSource(edition)});
      let primaryToken=token;
      for(const [member,[index,sourceSHA,targetSHA]] of lithiusPrimary.entries()){
       const group=primary.primaryGroups[member],r=group.rows[0],u=s.units[index];
       assert.equal(group.member,member);assert.equal(group.rows.length,1);assert.equal(r.index,index);assert.equal(r.literal,false);
       assert.equal(H(u.text),sourceSHA);assert.equal(r.sourceSHA,sourceSHA);assert.equal(r.targetSHA,targetSHA);assert.equal(proof.readings[member].targetSHA,targetSHA);
       assert.equal(Boolean(catalogConflict(u.text,catalogue)??scopedLexicalConflict(u.text,resolved)),false);assert.deepEqual(translationIssues(u.text,r.target,true),[]);
       if((page===1&&index===24)||(page===16&&index===8)){
        const old=u.orig;u.orig='foreign';assert.equal(readPublicReconstructedBodyReading(token),null);assert.equal(await preparePublicReconstructedBodyReading(args),null);u.orig=old;
        const other=s.units[index-1];[s.units[index-1],s.units[index]]=[u,other];assert.equal(readPublicReconstructedBodyReading(token),null);assert.equal(await preparePublicReconstructedBodyReading(args),null);[s.units[index-1],s.units[index]]=[other,u];
        assert.equal(await preparePublicReconstructedBodyReading({...args,edition:'0'.repeat(64)}),null);
        // The observed mutation intentionally revokes reviewed supplements
        // on this old token. Restoration of bytes cannot revive it. Mint
        // a new exact source token only after all original rows are restored.
        assert.ok(!readPublicReconstructedBodyReading(token)?.readings.some(r=>r.reviewedCompleteNativeGroup));
        primaryToken=await preparePublicReconstructedBodyReading(args);assert.ok(primaryToken);
        const revalidated=readPublicReconstructedBodyReading(primaryToken);assert.ok(revalidated);
        assert.deepEqual(revalidated.readings.filter(r=>r.reviewedCompleteNativeGroup).map(r=>r.targetSHA),proof.readings.filter(r=>r.reviewedCompleteNativeGroup).map(r=>r.targetSHA));
        negatives+=7;
       }
      }
      assert.equal(await verifyPublicPrimaryBodyFixture(doc,s,primaryToken,primary,{supplementalExpected:proof.readings.filter(r=>r.reviewedCompleteNativeGroup).map(r=>r.target)}),lithiusPrimary.length);
      assert.equal(proof.paintAuthority,false);assert.equal(proof.ownerApproved,false);assert.equal(proof.automaticStore,false);
     }
     const numericBOM=['055856c92056b76851d49f2ca0d54e52104967bdfb3f41f4062098bb4cd91e39','da6e0490784f56777ec6ae6275dee72acaa074d0554eeaffaf82fa67a25bb680','74e5101041acbe79c79ffbb571f20b04756fec4f42e5b6223520d47c49321e03'].includes(edition)&&page===1;
     if(numericBOM){
      const primary=reconstructedCatalog.find(x=>x.edition===edition&&x.page===page);
      const supplementalExpected=[primary.supplementalNativeGroup?.target,primary.fo11WipeSupplement?.target,primary.fo11NitrideSupplement?.target].filter(x=>typeof x==='string');
      assert.equal(await verifyPublicPrimaryBodyFixture(doc,s,token,primary,{supplementalExpected}),primary.affected.length);
      if(edition==='055856c92056b76851d49f2ca0d54e52104967bdfb3f41f4062098bb4cd91e39'){
       const result=await verifyFo11DegreeSupplementFixture({doc,args,token,proof});
       fo11DegreeSupplement+=result.groups;negatives+=result.negatives;
      }
      if(edition==='da6e0490784f56777ec6ae6275dee72acaa074d0554eeaffaf82fa67a25bb680'){const structural=await verifyFo17PartialNativeFixture(new Uint8Array(bytes));assert.equal(structural.positive,1);negatives+=structural.negative;}
      const numbers=x=>x.normalize('NFKC').match(/[-+−]?\d+(?:[.,]\d+)*/gu)?.map(v=>v.replace('−','-'))??[];
      for(const r of proof.readings){assert.deepEqual(numbers(r.source),numbers(r.target));assert.deepEqual(translationIssues(r.source,r.target,true),[]);assert.equal(guardDomainSenseDraft(r.source,{text:r.target}).issue??null,null);}
      // Every affected physical row, including left quantity and right
      // description/continuation, is independently integral to the group.
      for(const {index} of proof.affectedRows){
       const u=s.units[index],text=u.text,orig=u.orig;u.text=u.orig='999 '+orig;
       assert.equal(readPublicReconstructedBodyReading(token),null);assert.equal(await preparePublicReconstructedBodyReading(args),null);u.text=text;u.orig=orig;negatives+=2;
      }
      const a=proof.affectedRows[0].index,b=proof.affectedRows[1]?.index??Math.max(0,a-1);
      [s.units[a],s.units[b]]=[s.units[b],s.units[a]];assert.equal(readPublicReconstructedBodyReading(token),null);assert.equal(await preparePublicReconstructedBodyReading(args),null);[s.units[a],s.units[b]]=[s.units[b],s.units[a]];negatives+=2;
      const changed=new Uint8Array(bytes);changed[0]^=1;assert.equal(await preparePublicReconstructedBodyReading({...args,source:changed}),null);negatives++;
      // Test exact existing digest verifier with a deliberately changed
      // target under the original pinned hash. This is not an admission API.
      const altered=JSON.parse(JSON.stringify(reconstructedCatalog)),alteredGroup=altered.find(q=>q.edition===edition&&q.page===page);alteredGroup.members[0].target+=' 999';
      const compile=await compileReconstructedFixture();
      const bad=compile(altered).preparePublicReconstructedBodyReading;
      assert.equal(await bad(args),null);negatives++;
     }
     const x=raw.items[0].transform,old=x[4];x[4]+=.0001;
     assert.equal(readPublicReconstructedBodyReading(token),null);x[4]=old;negatives++;
     const pending=preparePublicReconstructedBodyReading(args);x[4]+=.001;assert.equal(await pending,null);x[4]=old;negatives++;
     assert.equal(await preparePublicReconstructedBodyReading({...args,edition:'0'.repeat(64)}),null);negatives++;
     // New exact source-context cases: correction of extracted ligature/
     // raised glyph, adjacent action context, and an explicitly incomplete
     // safety sentence may not admit a fabricated live source or edition.
     const newContext=['6b257c08507a149d252142216543f372a3c835b7af2f9fb9fba6625834a596e7','c044b568e506cb860df010c9dc283fcc44587e9f0a73510e56ed851748ec69fe','9cc7212b1dedfa326e8af25b61a2944b3e675587e27ac4bf5da8cdf9694a41ac','fb13fa4bc3db01823fa9c11b8425efb7b217bf77f2fb5c4f4c368acbede93899'].includes(edition);
     if(newContext){
      const item=raw.items.find(q=>q.str.includes('�'))??raw.items.find(q=>q.str==='o')??raw.items.find(q=>q.str.trim());
      const original=item.str;item.str=original.includes('�')?original.replace('�','x'):original+'x';
      assert.equal(readPublicReconstructedBodyReading(token),null);assert.equal(await preparePublicReconstructedBodyReading(args),null);item.str=original;negatives+=2;
      const adjacent=s.units.find((_,i)=>!proof.affectedRows.some(r=>r.index===i)),beforeText=adjacent.text,beforeOrig=adjacent.orig;
      adjacent.text=adjacent.orig='Foreign adjacent source';assert.equal(readPublicReconstructedBodyReading(token),null);assert.equal(await preparePublicReconstructedBodyReading(args),null);adjacent.text=beforeText;adjacent.orig=beforeOrig;negatives+=2;
      const changed=new Uint8Array(bytes);changed[0]^=1;assert.equal(await preparePublicReconstructedBodyReading({...args,source:changed}),null);negatives++;
      assert.ok(readPublicReconstructedBodyReading(await preparePublicReconstructedBodyReading(args)),'exact context restored');
     }
    }
    const groupsHere=g.filter(q=>q.page===page);if(!groupsHere.length)continue;
    const token=await preparePublicTechnicalPhrasePage(doc,s);
    assert.ok(token,'actual exact native source group proof');
    const context={documentDigest:edition,sourcePage:page,nativePageLines:s.units.map(u=>u.text),publicTechnicalToken:token};
    for(const group of groupsHere){
     if(group.completeProcedure){
      const catalogue=applyCatalogFacts(deriveConsumableTerms(doc.sections),doc.sections,[]);
      const defaults=parseGlossary(defaultTerms(detectDocumentProfile(doc.sections)));
      const reviewed=reviewedCorpusTerms(doc.sections,doc.fileDigest);
      const resolution=resolveScopedLexicalTerms({defaults,current:defaults,catalogue,reviewed,reviewedAuthoritative:!!verifiedPublicSource(doc.fileDigest)});
      const lexicalConflict=u=>Boolean(catalogConflict(u.text,catalogue)??scopedLexicalConflict(u.text,resolution));
      completeProcedureRows+=await verifyPublicCompleteProcedureFixture(doc,s,group,lexicalConflict);
      negatives+=group.rows.length+2;
     }
     if(newCompleteSourceGroups.has(group.group)){
      assert.equal(group.rows.length,newCompleteSourceGroups.get(group.group));
      assert.ok(!verifiedNewCompleteSourceGroups.has(group.group));
      const sources=group.rows.map(r=>s.units[r.index].text),targets=group.rows.map(r=>r.target);
      assert.ok(group.rows.every((r,i)=>!i||r.index===group.rows[i-1].index+1));
      assert.ok(printedNumericInvariant(sources.join(' '),targets.join('')).exact);
      assert.deepEqual(translationIssues(sources.join(' '),targets.join(''),true),[]);
      verifiedNewCompleteSourceGroups.add(group.group);
     }
     for(const r of group.rows){
      const unit=s.units[r.index],reading=publicTechnicalPhraseReading(token,unit);
      if(r.nativeOwner){
       const owner=nativeItemOwnershipForPage(s)?.rows[r.index];
       assert.equal(owner?.role,'native-extraction-source-items-only');
       assert.equal(owner?.sourceSHA,r.sourceSHA);assert.equal(owner?.geometrySHA,r.nativeOwner.geometrySHA);
       assert.deepEqual(owner?.indices,r.nativeOwner.indices);
       const copied={...s,units:s.units.slice()},other={...doc,sections:doc.sections.slice()};other.sections[page-1]=copied;
       assert.equal(publicTechnicalPhraseReading(await preparePublicTechnicalPhrasePage(other,copied),unit),null);
       const override=new Map([['polyester','自訂材料']]);Object.defineProperty(override,'userKeys',{value:new Set(['polyester'])});
       assert.equal(publicTechnicalPhraseReading(await preparePublicTechnicalPhrasePage(doc,s,{terms:override}),unit),null);
       const mutable=new Map();Object.defineProperty(mutable,'userKeys',{value:new Set()});
       const termToken=await preparePublicTechnicalPhrasePage(doc,s,{terms:mutable});
       assert.ok(publicTechnicalPhraseReading(termToken,unit));mutable.userKeys.add('polyester');
       assert.equal(publicTechnicalPhraseReading(termToken,unit),null);mutable.userKeys.clear();
       assert.equal(publicTechnicalPhraseReading(termToken,unit),null,'observed user override cannot revive token');
       const correct=new Map(r.nativeOwner.terms);
       const activeToken=await preparePublicTechnicalPhrasePage(doc,s,{terms:correct});
       assert.ok(publicTechnicalPhraseReading(activeToken,unit));
       correct.set('cmp pedestal','錯誤');assert.equal(publicTechnicalPhraseReading(activeToken,unit),null);
       correct.set('cmp pedestal','CMP 承座');assert.equal(publicTechnicalPhraseReading(activeToken,unit),null);
       const newToken=await preparePublicTechnicalPhrasePage(doc,s,{terms:correct});
       assert.ok(publicTechnicalPhraseReading(newToken,unit));
       const direct=new Map([['cmp pedestal','錯誤']]);
       assert.equal(publicTechnicalPhraseForSource(newToken,unit.text,context,direct),null);
       assert.equal(publicTechnicalPhraseReading(newToken,unit),null,'direct conflicting terms revoke same token');
       const sameValue=new Map(r.nativeOwner.terms);Object.defineProperty(sameValue,'userKeys',{value:new Set(['cmp pedestal'])});
       assert.equal(publicTechnicalPhraseReading(await preparePublicTechnicalPhrasePage(doc,s,{terms:sameValue}),unit),null);
       const geometryToken=await preparePublicTechnicalPhrasePage(doc,s,{terms:correct}),box=unit.boxes[0],x=box.x;box.x=x+.1;
       assert.equal(publicTechnicalPhraseReading(geometryToken,unit),null);box.x=x;
       assert.equal(publicTechnicalPhraseReading(geometryToken,unit),null);
       let blockedNow=false;const overrideToken=await preparePublicTechnicalPhrasePage(doc,s,{terms:correct,overridden:u=>u===unit&&blockedNow});
       assert.ok(publicTechnicalPhraseReading(overrideToken,unit));blockedNow=true;assert.equal(publicTechnicalPhraseReading(overrideToken,unit),null);
       blockedNow=false;assert.equal(publicTechnicalPhraseReading(overrideToken,unit),null);
       const foreignTermsToken=await preparePublicTechnicalPhrasePage(doc,s,{terms:correct});
       assert.equal(publicTechnicalPhraseForSource(foreignTermsToken,unit.text,context,override),null);
       const oldContext={...context,publicTechnicalToken:null,maintenanceContext:true},closedTerms=parseGlossary(defaultTerms('fab'));let oldCalls=0;
       const old=await renderText(unit.text,closedTerms,()=>{oldCalls++;return null;},oldContext);
       assert.notEqual(H(old.text),r.targetSHA);assert.ok(oldCalls>0);
       const fresh=await renderText(unit.text,closedTerms,provider,{...oldContext,publicTechnicalToken:token});
       assert.equal(H(fresh.text),r.targetSHA);assert.equal(fresh.sourceOnlyCandidate,true);assert.equal(fresh.verifiedProcedure,false);negatives+=15;
      }
      assert.equal(H(unit.text),r.sourceSHA);assert.equal(reading?.targetSHA,r.targetSHA);
      if(s.units.filter(u=>u.text===unit.text).length===1){
       const result=await renderText(unit.text,new Map(),provider,context);
       assert.equal(H(result.text),r.targetSHA);assert.equal(result.verifiedProcedure,false);assert.equal(result.sourceOnlyCandidate,true);
       assert.equal(await verifySavedProcedure(unit.text,result.text,new Map(),context),false,'not owner/procedure authority');
      }else{
       // A repeated physical source fragment is only readable via the bound
       // actual unit identity (the ordinary/SOP page writer uses this route).
       // Never broaden the context-only API to choose another occurrence.
       assert.equal(group.raisedDegree,true,'only reviewed repeated degree glyphs use physical identity');
       assert.equal(unit.text,'o');assert.equal(r.target,'°');
       assert.equal(publicTechnicalPhraseForSource(token,unit.text,context),null);
       assert.equal(reading.ownerApproved,false);assert.equal(reading.paintAuthority,false);
      }
      assert.equal(publicTechnicalPhraseReading(token,{...unit}),null);negatives++;positions++;
     }
     const blocked=await preparePublicTechnicalPhrasePage(doc,s,{overridden:u=>u===s.units[group.rows[0].index]});
     for(const r of group.rows)assert.equal(publicTechnicalPhraseReading(blocked,s.units[r.index]),null);
     negatives+=group.rows.length;groups++;
    }
    const u=s.units[0],box=u.boxes[0],old=box.x;
    box.x+=.0001;assert.equal(publicTechnicalPhraseReading(token,s.units[groupsHere[0].rows[0].index]),null);box.x=old;negatives++;
    assert.equal(await preparePublicTechnicalPhrasePage({...doc,fileDigest:'0'.repeat(64)},s),null);negatives++;
    const pending=preparePublicTechnicalPhrasePage(doc,s);box.x+=.1;assert.equal(await pending,null);box.x=old;negatives++;
   }finally{pg.cleanup();}
  }
 }finally{await task.destroy();}
}
const open=(data,options)=>getDocument({data,isEvalSupported:false,disableFontFace:true,useSystemFonts:false,verbosity:VerbosityLevel.ERRORS,...options});
const fo13NativeProof=await verifyFo13NativeOmission({source:new Uint8Array(await readFile(path.join(fixtures,'foamtec-13.pdf'))),open,OPS});
console.log(JSON.stringify({fo13NativeProof}));
let canonicalImageOwners=0;
const allImageClaims=[...publicTechnicalImageClaims,...publicImageReadingCatalog.filter(c=>!c.proofKind)];
for(const edition of [...new Set(allImageClaims.map(c=>c.edition))]){
 const file=registry.find(r=>r.sha256===edition),imageBytes=await readFile(path.join(fixtures,file.id+'.pdf')),expected=allImageClaims.filter(c=>c.edition===edition);
 assert.equal(H(imageBytes),edition);
 const proved=await readCanonicalReviewedImageOwnerBatch({source:new Uint8Array(imageBytes),edition,open,OPS});
 assert.equal(proved.length,expected.length);
 for(const c of expected){const hit=proved.find(x=>exactReviewedImageOwnerClaim(x,c));assert.equal(hit?.rgbaSHA,c.rgbaSHA);assert.equal(hit?.regionRGBAsha,c.regionRGBAsha);assert.deepEqual(hit?.regionPixels,c.regionPixels);if(c.contextProof){assert.deepEqual(hit?.contextProof,c.contextProof);assert.deepEqual(hit?.sourceAliases,c.sourceAliases);assert.equal(exactReviewedImageOwnerClaim(hit,{...c,contextProof:{...c.contextProof,rgbaSHA:'0'.repeat(64)}}),false);assert.equal(exactReviewedImageOwnerClaim(hit,{...c,contextProof:{...c.contextProof,box:c.contextProof.box.map(v=>v+.1)}}),false);negatives+=2;}if(c.compactPaint){assert.deepEqual(hit?.compactPaint,c.compactPaint);assert.equal(H(Uint8Array.from(hit.compactBackdrop)),c.compactPaint.edgeSHA);}}
 canonicalImageOwners+=proved.length;
 // Exact new labels additionally fail if the native text owner intersects
 // the reviewed subcrop, even when the real original and all image hashes
 // are kept. Existing separate claims in the same edition remain unchanged.
 for(const c of expected.filter(x=>x.nativeRegionClear)){
  const overlapOpen=(data,options)=>{
   const actual=open(data,options);
   return {destroy:()=>actual.destroy(),promise:actual.promise.then(doc=>({getPage:async page=>{
    const pg=await doc.getPage(page);
    if(page!==c.page)return pg;
    const read=pg.getTextContent.bind(pg);
    pg.getTextContent=async()=>{const q=await read();return {...q,items:[...q.items,{str:'synthetic-owner-conflict',width:1,height:1,transform:[1,0,0,1,c.sourceReadingBox[0],c.sourceReadingBox[1]]}]};};
    return pg;
   }}))};
  };
  const held=await readCanonicalReviewedImageOwnerBatch({source:new Uint8Array(imageBytes),edition,open:overlapOpen,OPS});
  assert.deepEqual(held.map(x=>x).sort((a,b)=>a.page-b.page),proved.filter(x=>!exactReviewedImageOwnerClaim(x,c)).map(x=>x).sort((a,b)=>a.page-b.page));
  assert.equal(exactReviewedImageOwnerClaim(proved.find(x=>exactReviewedImageOwnerClaim(x,c)),{...c,nativeRegionClear:false}),false);
  negatives+=2;
 }
 const corrupted=new Uint8Array(imageBytes);corrupted[100]^=1;
 assert.deepEqual(await readCanonicalReviewedImageOwnerBatch({source:corrupted,edition,open,OPS}),[]);negatives++;
}
assert.equal(canonicalImageOwners,73);
let compositedImageOwners=0;
for(const edition of [...new Set(publicCompositedSourceClaims.map(c=>c.edition))]){
 const file=registry.find(r=>r.sha256===edition),imageBytes=new Uint8Array(await readFile(path.join(fixtures,file.id+'.pdf'))),expected=publicCompositedSourceClaims.filter(c=>c.edition===edition);
 assert.equal(H(imageBytes),edition);const p=await readCanonicalReviewedCompositedBatch({source:imageBytes,edition,open,OPS,createCanvas});assert.equal(p.length,expected.length);
 for(const c of expected){const hit=p.find(x=>x.sourceSHA===c.sourceSHA);assert.ok(verifiedCompositedWitness(hit,c));assert.equal(verifiedCompositedWitness({...hit,compositeWitness:{...hit.compositeWitness,composedSHA:'0'.repeat(64)}},c),false);assert.equal(verifiedCompositedWitness({...hit,proofKind:'opaque'},c),false);negatives+=2;}
 const corrupt=imageBytes.slice();corrupt[100]^=1;assert.deepEqual(await readCanonicalReviewedCompositedBatch({source:corrupt,edition,open,OPS,createCanvas}),[]);negatives++;
 // Actual original pixels changed by exactly one channel: proof must fail
 // even though the source edition and every owner/strip hash remain exact.
 let canvasCalls=0;const driftCanvas=(w,h)=>{const canvas=createCanvas(w,h);if(canvasCalls++%3===0){const ctx=canvas.getContext('2d'),raw=ctx.getImageData.bind(ctx);ctx.getImageData=(...args)=>{const image=raw(...args);image.data[0]^=1;return image;};}return canvas;};
 assert.deepEqual(await readCanonicalReviewedCompositedBatch({source:imageBytes,edition,open,OPS,createCanvas:driftCanvas}),[]);assert.ok(canvasCalls>0);negatives++;
 compositedImageOwners+=p.length;
}
assert.equal(adaptiveStyleSourceChecks,1);assert.equal(sharedPmRecommendations,2);assert.equal(consumableOutcomeGroups,3);assert.equal(additionalWipeGroups,15);assert.equal(fo14FinalWipeGroups,5);assert.equal(nonChineseCompleteGroups,4);assert.equal(klaUtahRecipeReference,1);assert.equal(ritAsmlReferenceRoles,1);assert.equal(fo11DegreeSupplement,1);assert.equal(fo32CompleteCondition,1);assert.equal(completeProcedureRows,15);assert.equal(filenameFooters,109);assert.deepEqual([...verifiedNewCompleteSourceGroups].sort(),[...newCompleteSourceGroups.keys()].sort());assert.equal(compositedImageOwners,6);assert.equal(lithiusLiteralRows,19);assert.equal(lithiusMixedRows,2);assert.equal(reconstructedAffected,226);assert.equal(reconstructedMembers,164);assert.equal(reviewedGroupAssociations.known,65);assert.equal(reviewedGroupAssociations.active+reviewedGroupAssociations.held,reviewedGroupAssociations.known);assert.ok(reviewedGroupAssociations.active>=45,'previously proved source coverage must not regress');assert.ok(reviewedGroupAssociations.preprovider>=17,'previously proved pre-provider groups must not regress');assert.equal(reviewedGroupAssociations.provider,0);assert.ok(reviewedGroupAssociations.negatives>=190);assert.equal(reviewedGroupAssociations.sourceContextHeld+reviewedGroupAssociations.currentTermConflict+reviewedGroupAssociations.wholeQualityHeld+reviewedGroupAssociations.currentContextHeld,reviewedGroupAssociations.held);assert.equal(reviewedNativeSingletons,18);assert.equal(reviewedCrossPageGroups,3);assert.equal(reviewedCompleteGroups,83);assert.equal(reviewedCompleteMembers,130);assert.equal(recoveryGroups,17);assert.equal(scrubGroups,19);assert.equal(wettingGroups,14);assert.equal(ritReticleUnloadGroups,1);assert.equal(ritAlignmentFiveReadings,5);assert.equal(fo26WholeCaption,1);assert.equal(cornellHeldReadings,16);assert.equal(yaleGroupedReadings,9);assert.equal(fo10WholeReadings,4);assert.equal(positions,publicTechnicalPhraseStats.positions);assert.equal(groups,publicTechnicalPhraseStats.groups);assert.equal(model,0);
if(pairSourceChild)console.log(JSON.stringify({reviewedPairAppSource:await pairSourceChild.finish()}));
console.log(JSON.stringify({scope:'actual fixed public native originals, shared renderer source reading only, no application/visual/owner claim',positions,groups,reconstructedAffected,reconstructedMembers,reviewedGroupAssociations,reviewedNativeSingletons,reviewedCrossPageGroups,reviewedCompleteGroups,reviewedCompleteMembers,sharedPmRecommendations,recoveryGroups,scrubGroups,wettingGroups,consumableOutcomeGroups,additionalWipeGroups,fo14FinalWipeGroups,nonChineseCompleteGroups,klaUtahRecipeReference,ritAsmlReferenceRoles,fo11DegreeSupplement,fo32CompleteCondition,ritReticleUnloadGroups,ritAlignmentFiveReadings,yaleGroupedReadings,fo10WholeReadings,cornellHeldReadings,fo26WholeCaption,filenameFooters,editions:publicTechnicalPhraseStats.editions,negatives,canonicalImageOwners,compositedImageOwners,model,ownerImported:false,visualAccepted:false}));

}finally{await pairSourceChild?.close();}

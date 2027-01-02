import {readFreshReviewedUISourceCells,hasCurrentFreshReviewedGraphicLiteral} from '../src/fresh-reviewed-graphic-source.mjs';
import {readApprovedArchivedUiRoleRepairs} from '../src/ordinary-reviewed-retained-group.mjs';
import {sourceBoundReviewedOperationalContinuation} from '../src/ordinary-reviewed-operational-continuation.mjs';
import {isCurrentRetainedOrdinaryGroup} from '../src/retained-reading-alignment.mjs';
import {currentApprovedSeparateWholeVisualReading} from '../src/ordinary-complete-supplement-source.mjs';
import {captureCompactBodyUnresolved} from '../src/ordinary-reviewed-retained-group.mjs';
import {readComparisonFigureCaption} from '../src/supply-labels.mjs';
import {readPublisherWaferProcessRunPair,readPublisherEquipmentUiRelation,sourceBoundPublisherSplitReading,sourceBoundPublisherHardwareCaptionContinuation} from '../src/publisher-equipment-ui-relations.mjs';
import {nativeRaisedDegreeGroups} from '../src/native-raised-degree-groups.mjs';
import {ordinaryExactGraphicFragmentCoverage} from '../src/exact-graphic-fragment-intake.mjs';
import {nativeItemOwnershipForPage} from '../src/native-item-ownership.mjs';
import {boundedSourceSHA256 as sourceHash} from '../src/bounded-source-sha.mjs';
import {currentNativeRaisedCelsiusLiteral} from '../src/native-raised-degree-groups.mjs';
import {projectRequiredTerminology} from '../src/required-chamber-terminology.mjs';
import {hasCurrentBundledPrintedImageLiteral,hasCurrentBundledInlineControlReading} from '../src/public-embedded-image-draft-reading.mjs';
import {hasCurrentReviewedCameraLiteralReading} from '../src/retrospective-photo-reading.mjs';
import test from 'node:test';import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';
import * as visual from '../src/ordinary-visual-completion.mjs';
import {printedNumericInvariant,printedLiteralPolicy} from '../src/printed-literal-policy.mjs';
import {translationIssues,maintenanceContext} from '../src/translation-quality.mjs';
import {approvedBrandTerm,acceptsApprovedBrandText} from '../src/approved-consumable-brands.mjs';
import {conditionScreen} from '../src/whole-source-operational-screen.mjs';
import {readVerifiedInstalledVisualArchive} from '../src/reviewed-results-pack.mjs';
const sha=c=>c.repeat(64),make=()=>{let active=true,count=0;const frame={partial:true,page:3,sourceSHA:sha('a'),sourceOnly:true,saveVerified:false,pngSHA:sha('b'),originalPNGSHA:sha('c'),canvasWidth:928,canvasHeight:1200,rows:[{}],layout:[{},{}],overflow:[{}],current:()=>{count++;return active;}};return {frame,p:3,edition:sha('a'),retire:()=>{active=false;},count:()=>count};};
test('partial snapshot reports only genuine bounded capture metadata, never final status or private contents',()=>{
 const x=make();assert.equal(typeof visual.ordinaryVisualPartialEvidence,'function','a partial observation must not trigger final page inspection');
 const e=visual.ordinaryVisualPartialEvidence(x.p,x.frame,x.edition,22.4,[{stage:'ordinary-start',elapsedMs:0}]);
 assert.deepEqual(e,{page:3,elapsedMs:22,rendered:true,partial:true,assessment:'pending-final',sourceSHA:sha('a'),pngSHA:sha('b'),originalPNGSHA:sha('c'),width:928,height:1200,capturedSearchRows:1,capturedLayoutRows:2,capturedOverflowRows:1,stages:[{stage:'ordinary-start',elapsedMs:0}]});
 for(const key of ['bodyUnresolved','imageUnresolved','bodyReadingHeld','imageReadingHeld','bodyPlacementMissing','imagePlacementMissing','holds','complete','archiveCurrent','saveVerified'])assert.ok(!Object.hasOwn(e,key),key);
 assert.equal(x.count(),1,'one existing frame-current check, no second byte seal traversal');
 for(const mutate of [f=>f.page=4,f=>f.sourceSHA=sha('d'),f=>f.partial=false,f=>delete f.pngSHA,f=>delete f.layout,f=>f.rows=[],f=>f.canvasWidth=0,f=>f.canvasHeight=-1,f=>f.canvasHeight=1.5,f=>f.canvasHeight=Number.MAX_SAFE_INTEGER+1,f=>{f.canvasWidth=Number.MAX_SAFE_INTEGER;f.canvasHeight=2;},f=>f.sourceOnly=false,f=>f.saveVerified=true]){const v=make();mutate(v.frame);assert.equal(visual.ordinaryVisualPartialEvidence(v.p,v.frame,v.edition,1),null);}
 // Large representable metadata is valid; this is not a pixel allocation or final acceptance.
 const large=make();large.frame.canvasHeight=1e7;const metadata=visual.ordinaryVisualPartialEvidence(large.p,large.frame,large.edition,1);assert.equal(metadata?.height,1e7);assert.equal(metadata.assessment,'pending-final');assert.equal(metadata.partial,true);assert.equal(Object.hasOwn(metadata,'complete'),false);assert.equal(Object.hasOwn(metadata,'saveVerified'),false);
 x.retire();assert.equal(visual.ordinaryVisualPartialEvidence(x.p,x.frame,x.edition,1),null);
});
test('instrumented current source: repeated partial progress never examines semantic owners or numeric/figure coverage; terminal inspect still does exactly once',async()=>{
 const code=await readFile(new URL('../src/ordinary-visual-completion.mjs',import.meta.url),'utf8'),a=code.indexOf('const visualNorm='),b=code.indexOf('export function ordinaryVisualStageEvidence',a);let full=0;
 const api=new Function('printedNumericInvariant','printedLiteralPolicy','translationIssues','maintenanceContext','approvedBrandTerm','acceptsApprovedBrandText','conditionScreen','readVerifiedInstalledVisualArchive','ordinaryExactGraphicFragmentCoverage','nativeItemOwnershipForPage','sourceHash','currentNativeRaisedCelsiusLiteral','projectRequiredTerminology','hasCurrentFreshReviewedGraphicLiteral','hasCurrentBundledPrintedImageLiteral','hasCurrentBundledInlineControlReading','hasCurrentReviewedCameraLiteralReading','readComparisonFigureCaption','readPublisherWaferProcessRunPair','readPublisherEquipmentUiRelation','sourceBoundPublisherSplitReading','sourceBoundPublisherHardwareCaptionContinuation','nativeRaisedDegreeGroups','captureCompactBodyUnresolved','readApprovedArchivedUiRoleRepairs','sourceBoundReviewedOperationalContinuation','isCurrentRetainedOrdinaryGroup','currentApprovedSeparateWholeVisualReading','readFreshReviewedUISourceCells','observeFull',code.slice(a,b).replace(/\bexport (?=function|const)/gu,'').replace(/function ordinaryVisualBlockStatus\([^\n]*\)\{/u,match=>match+'observeFull();')+'\nreturn {partial:ordinaryVisualPartialEvidence,final:inspectOrdinaryVisualPage};')(printedNumericInvariant,printedLiteralPolicy,translationIssues,maintenanceContext,approvedBrandTerm,acceptsApprovedBrandText,conditionScreen,readVerifiedInstalledVisualArchive,ordinaryExactGraphicFragmentCoverage,nativeItemOwnershipForPage,sourceHash,currentNativeRaisedCelsiusLiteral,projectRequiredTerminology,hasCurrentFreshReviewedGraphicLiteral,hasCurrentBundledPrintedImageLiteral,hasCurrentBundledInlineControlReading,hasCurrentReviewedCameraLiteralReading,readComparisonFigureCaption,readPublisherWaferProcessRunPair,readPublisherEquipmentUiRelation,sourceBoundPublisherSplitReading,sourceBoundPublisherHardwareCaptionContinuation,nativeRaisedDegreeGroups,captureCompactBodyUnresolved,readApprovedArchivedUiRoleRepairs,sourceBoundReviewedOperationalContinuation,isCurrentRetainedOrdinaryGroup,currentApprovedSeparateWholeVisualReading,readFreshReviewedUISourceCells,()=>full++);
 const x=make();const trap={get source(){throw Error('partial must not read source');},get translation(){throw Error('partial must not read target');}};x.frame.rows=[trap];x.frame.layout=[trap];x.frame.overflow=[trap];
 for(let i=0;i<3;i++){assert.ok(api.partial(x.p,x.frame,x.edition,i));}assert.equal(full,0);
 const body={lines:['Use 15 mm.'],result:['使用 15 mm。'],unresolved:[false]},image={lines:[],result:[],unresolved:[]},frame={...x.frame,partial:false,rows:[{rowId:0,source:body.lines[0],translation:body.result[0],boxes:[[0,0,10,10]]}],layout:[],overflow:[]};
 assert.equal(api.final({page:x.p,frame,body,image}).complete,true);assert.equal(full,1);
 assert.equal(api.final({page:x.p,frame:{...frame,partial:true},body,image}).complete,false);assert.equal(full,2,'terminal partial fallback is not treated as final complete');
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),start=app.indexOf('onProgress:async frame=>'),end=app.indexOf('},workerObserve:',start);assert.ok(start>0&&end>start);
 const partial=app.slice(start,end);assert.match(partial,/ordinaryVisualPartialEvidence\(/);assert.doesNotMatch(partial,/captureOrdinaryVisualReadingBody|captureOrdinarySupplementVisualBody|readCurrentRetainedOrdinaryGroups|ordinaryVisualPageEvidence\(|q\.complete\.add|publicTechnicalImagePending/);
 const final=app.slice(app.indexOf('},onPage:async(item,frame',end),app.indexOf('},current:',app.indexOf('},onPage:async(item,frame',end))>0?app.indexOf('},current:',app.indexOf('},onPage:async(item,frame',end)):undefined);assert.match(final,/inspectOrdinaryVisualPage\(/);
});

test('the changed-source preflight joins existing source preparation once and keeps the actual first held phase',async()=>{
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),a=app.indexOf('let repairedCurrent=0'),b=app.indexOf('observe({stage:',a);assert.ok(a>=0&&b>a);
 const source=app.slice(a,b);assert.match(source,/sourcePrepared=false/u);assert.match(source,/sourcePrepared=await ensureOrdinaryVisualSource\(j,doc,page\)/u);assert.match(source,/!sourcePrepared&&!await ensureOrdinaryVisualSource\(j,doc,page\)/u);assert.match(source,/preflight-source-held/u);
});

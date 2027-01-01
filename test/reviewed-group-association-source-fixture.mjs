// Exact source-only readback and actual app pre-provider/card seams. No
// inference, native painting, new corpus data or reusable artifact writes.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {prepareNativeParagraphPhysicalSource,nativeParagraphPhysicalSourceCurrent,prepareReviewedCompleteGroupEmphasis,reviewedCompleteGroupEmphasisCurrent,reviewedNativeEmphasisBoundary,prepareReviewedCompleteGroupTargetFlow,reviewedCompleteGroupTargetFlowCurrent,prepareReviewedCompleteGroupSourceWire,reviewedCompleteGroupSourceWire} from '../src/native-paragraph-physical-source.mjs';
import {prepareDisplayBoundPageOmission,reviewedCompleteRawSlotChunks} from '../src/pdf-native-scoped-omission.mjs';
import {bindNativeParagraphPhysicalReading,nativeParagraphPhysicalReadingCurrent,reviewedCompleteGroupPhysicalTokenLocation,createReviewedCompleteGroupPageCollection,createReviewedSingletonPageCollection} from '../src/native-paragraph-physical-runtime.mjs';
import {prepareReviewedCompleteGroupWorkerSource,readReviewedCompleteGroupWorkerSource,proveReviewedCompleteGroupSourceRequest} from '../src/native-reviewed-singleton-worker-source.mjs';
import {createNativePdfWorkerClient,readReviewedCompleteGroupWorkerReceipt,readReviewedCompleteGroupTransportReply,isNativeWorkerReceipt} from '../src/pdf-native-worker-boundary.mjs';
import {bindNativeWorkerPreparation} from '../src/pdf-native-browser-worker-client.mjs';
import {readFile} from 'node:fs/promises';
import {lookupVerifiedContextualGroupMemory} from '../src/verified-contextual-memory.mjs';
import {bindNativeItemOwnershipDocument} from '../src/native-item-ownership.mjs';
import {nativeSemanticGroupsForPage,nativeSemanticGroupCurrent,reviewedNumberedParagraphPrefix,reviewedLetterParagraphPrefix,screenReviewedSingleMemberMainRole,currentApprovedCommittedParagraphReading,completeParagraphParts,completeParagraphSentences,compatibleReviewedParagraphTerms,prepareReviewedCompleteNativeAssociations,reviewedNativeCompleteGroupsForPage,preferReviewedNativeCompleteOverlap,reviewedNativeCompleteGroupTarget,reviewedShortStepTarget,translateNativeContinuedParagraph,commitContinuedParagraphReading,continuedParagraphReadingCurrent} from '../src/source-semantic-group.mjs';
import {detectDocumentProfile} from '../src/document-profile.mjs';
import {detectAutomaticMemoryScopeForDocument,captureAutomaticMemberMemory,serializeAutomaticMemory} from '../src/automatic-translation-memory.mjs';
import {parseGlossary,nativeParagraphMemberEstablished,splitLong,renderText} from '../src/core.mjs';
import {defaultTerms} from '../src/glossary.mjs';
import {maintenanceContext} from '../src/translation-quality.mjs';
import {applyCatalogFacts} from '../src/public-catalog.mjs';
import {deriveConsumableTerms} from '../src/document-consumables.mjs';
import {reviewedCorpusTerms,verifiedReviewedCorpusLexicalOccurrence} from '../src/verified-corpus-terms.mjs';
import {resolveScopedLexicalTerms} from '../src/scoped-lexical-resolution.mjs';
import {captureImageCoverageContext,captureDocumentSourceContext,pageSourceContextCurrent} from '../src/upload-coverage.mjs';
import {acceptsApprovedBrandText} from '../src/approved-consumable-brands.mjs';
import {acceptsApprovedEtchText} from '../src/etch-equipment-terms.mjs';
import {readPublicReconstructedPrimaryGroups,readReviewedCompleteNativeGroup,readReviewedCompleteNativeSingleton} from '../src/public-reconstructed-body-reading.mjs';
import {readPublicPrimaryBodyReading} from '../src/public-technical-phrases.mjs';
import {reviewedMemoryOverridePresent} from '../src/reviewed-memory-revalidation.mjs';
import {guardDomainSenseDraft} from '../src/domain-candidate-admission.mjs';
import {sealTranslationAssociationPage,readTranslationAssociationEvidence,historyAssociationEvidence,historyAssociationTargetsMatch,translationAssociationProposalCurrent,liveWholeHistoryEvidenceCurrent,currentNativeWholeContextualLearningRows} from '../src/translation-time-association.mjs';
import {makeDocumentHistory} from '../src/document-history.mjs';
import {verifyNativeMainBodyProjectionSource,verifyNativeMainBodyRestoreSource} from './native-main-body-projection-source-fixture.mjs';
import {prepareNativeMainBodyProjection,nativeMainBodyProjectionRevoked} from '../src/native-main-body-projection.mjs';
import {prepareClosedPublisherCaptionGroup,closedPublisherCaptionMember,prepareReviewedClosedFragmentGroup} from '../src/native-closed-caption-group.mjs';
const H=x=>createHash('sha256').update(x).digest('hex'),app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
const start=app.indexOf('async function paragraphDraft(u,lane)'),end=app.indexOf('async function resolveDraft(u,lane)',start);
const selectStart=app.indexOf('        const reviewedCompleteAssociations='),selectEnd=app.indexOf('        const rawEnabled=',selectStart);
const cardStart=app.indexOf('async function reconstructedBodySection('),cardEnd=app.indexOf('function card(',cardStart);
assert.ok(start>0&&end>start&&selectStart>0&&selectEnd>selectStart&&cardStart>0&&cardEnd>cardStart);
const choose=new Function('bindings','return (async()=>{const {syntheticPublic,__LITE__,alternatePageContext,scopeFor,j,coverageDoc,index,terms,batchContextCurrent,selectionCurrent,logicalGroupSourceBlocked,prepareReviewedCompleteNativeAssociations,nativeSemanticGroupsForPage,completeParagraphParts,reviewedShortStepTarget,reviewedNativeSingletonGroupsForPage,reviewedNativeCompleteGroupsForPage,preferReviewedNativeCompleteOverlap,automaticMemory,serializeAutomaticMemory,batchCurrent,pageSourceContextCurrent,coverageRevision,sourceConflictFor,catalog,paragraphBlocked,nativeParagraphMemberEstablished,completeParagraphSentences,splitLong,renderContext,currentAutomaticHit,s,findScopedCorrection,correctionSnapshot,scope,exactScope,prepareClosedPublisherCaptionGroup,closedPublisherCaptionMember,prepareReviewedClosedFragmentGroup}=bindings;'+app.slice(selectStart,selectEnd)+'return {reviewedCompleteAssociations,paragraphGroups};})();');
// This reviewed-source fixture isolates the approved group path without a retained historical draft.
const run=new Function('bindings','const {paragraphByUnit,paragraphPromises,coverageRevision,j,signal,coverageDoc,index,s,automaticRevision,terms,batchTerms,batchSession,batchSessionState,captureAutomaticMemberMemory,serializeAutomaticMemory,pageSourceContextCurrent,memoryOption,lookupVerifiedContextualGroupMemory,logicalGroupSourceBlocked,alternatePageContext,paragraphBlocked,currentAutomaticHit,nativeParagraphMemberEstablished,splitLong,completeParagraphParts,completeParagraphSentences,closedPublisherCaptionMember,translateNativeContinuedParagraph,maintenance,renderText,translateDraft,requestMeta,renderContext,acceptsApprovedEtchText,acceptsApprovedBrandText}=bindings;let automaticMemory=bindings.automaticMemory;const historicalDraftPage=null;'+app.slice(start,end)+'return paragraphDraft;');
import {reviewedNativeSingletonGroupsForPage} from '../src/source-semantic-group.mjs';
// Exact independently approved current whole-source target; historical pins
// retain their own source evidence and must not force older wording back.
export function currentGroupExpectation(pin,g){
 if(pin.edition==='27a4f231981ad978c7444bee3bb00f7639e58ea40c6e3ae715046323bec72b1b'&&pin.page===1&&pin.nativeSHA==='e661ef4f5fa7b327daeb84684031066c4e18369cf125a9c46385a0a2ff4664c9'&&g.sourceSHA==='383cd47b7ac3315b0c9c6f4a038bff06db0c822a90bb267e0c414b5d22eaa6ce'&&g.targetSHA==='bc550a4c2e3ba583c78b9ca8b9fbe675162e13bd3165cc64aa73dc7c8fc2baa8')
  return {...g,targetSHA:'1dc13fb61dff2b7b3ecfad6ace47e2a0ef9a3fd5eb52293b6e552ff41177f44f'};
 return g;
}
export async function verifyReviewedGroupAssociations(doc,pin,proof,sourceBytes,onExactGroupFlow=null){
 const wanted=pin.groups.filter(g=>(!g.beforeProvider||g.associationSourceGlossary)&&!g.singletonBeforeProvider).map(g=>currentGroupExpectation(pin,g)),stats={known:wanted.length,active:0,held:0,preprovider:0,provider:0,negatives:0,priorNoGroup:0,sourceContextHeld:0,currentTermConflict:0,wholeQualityHeld:0,currentContextHeld:0,memberProviderMiss:0};
 if(!wanted.length)return stats;
 const coverageDoc={...doc,renderComparison(){},nativeSourceItemAt:bindNativeItemOwnershipDocument(doc.sections,doc.fileDigest),publicReconstructedBodyReadingAt:p=>p===pin.page?proof:null};
 const index=pin.page-1,s=coverageDoc.sections[index],profile=detectDocumentProfile(coverageDoc.sections),scope=detectAutomaticMemoryScopeForDocument(coverageDoc,profile);
 const defaults=parseGlossary(defaultTerms(profile)),terms=resolveScopedLexicalTerms({defaults,current:defaults,catalogue:applyCatalogFacts(deriveConsumableTerms(coverageDoc.sections),coverageDoc.sections,[]),reviewed:reviewedCorpusTerms(coverageDoc.sections,doc.fileDigest),reviewedAuthoritative:true}).terms;
 const nativePageLines=s.units.map(u=>u.text),nativeDocumentLines=doc.sections.slice(0,2).flatMap(s=>s.units.map(u=>u.text)),adjacent=offset=>{const s=doc.sections[index+offset];return s?{page:s.p,lines:s.units.map(u=>u.text)}:null;};
 const renderContext={nativePageLines,nativeDocumentLines,nativeAdjacentPageLines:{prev:adjacent(-1),next:adjacent(1)},maintenanceContext:maintenanceContext(nativePageLines),documentMaintenanceContext:maintenanceContext(nativeDocumentLines),sourcePage:pin.page,documentScope:scope,documentDigest:doc.fileDigest,nativeDocumentRef:coverageDoc,nativeSectionRef:s,nativePageUnits:s.units,nativePageRotation:s.view.rotation,nativePageView:s.view};
 const revision=['current-reviewed-groups'],docSource=captureDocumentSourceContext(coverageDoc),alternatePageContext=captureImageCoverageContext(coverageDoc,pin.page,revision,docSource);assert.ok(alternatePageContext);
 let blocked=null,live=true;const logicalGroupSourceBlocked=source=>source===blocked,j={doc:coverageDoc,profile,automaticScope:scope,sessionContextualEntries:[]};
 const selection=({blockedMember=null,establishedMember=null,reuseMember=null}={})=>choose({syntheticPublic:false,__LITE__:false,alternatePageContext,scopeFor:()=>profile,j,coverageDoc,index,terms,batchContextCurrent:()=>live,selectionCurrent:()=>live,logicalGroupSourceBlocked,prepareReviewedCompleteNativeAssociations,nativeSemanticGroupsForPage,completeParagraphParts,reviewedShortStepTarget,reviewedNativeSingletonGroupsForPage,reviewedNativeCompleteGroupsForPage,preferReviewedNativeCompleteOverlap,automaticMemory:[],serializeAutomaticMemory,batchCurrent:()=>live,pageSourceContextCurrent,coverageRevision:()=>revision,sourceConflictFor:()=>false,catalog:null,paragraphBlocked:u=>u===blockedMember,nativeParagraphMemberEstablished:(source,...args)=>source===establishedMember?.text?true:nativeParagraphMemberEstablished(source,...args),completeParagraphSentences,splitLong,renderContext,currentAutomaticHit:async u=>u===reuseMember?{text:"fixture existing relation"}:null,s,findScopedCorrection:()=>null,correctionSnapshot:new Map(),scope,exactScope:scope,prepareClosedPublisherCaptionGroup,closedPublisherCaptionMember,prepareReviewedClosedFragmentGroup});
 const {reviewedCompleteAssociations:lookup,paragraphGroups}=await selection();assert.ok(lookup);assert.equal(lookup.known.length,wanted.length);
 if(doc.fileDigest==='00f31ba740ad48291f44630b04535e649f3be106ac801ed7151176736abeb042'&&pin.page===3){
  const group=reviewedNativeCompleteGroupsForPage(coverageDoc,index,lookup).find(g=>H(g.source)==='29584747f0809da3580e14b2013c3b584184a15703b985c3c13a344ae9d6f0ac');
  assert.deepEqual(group?.members.map(m=>m.ordinal),[1,2]);assert.equal(H(reviewedNativeCompleteGroupTarget(group,coverageDoc).text),'af1f2797e17ed764fea1ee40055206c3759f656e41c2433bbfd4ba4084a5095d');
  const open=(data,extra={})=>getDocument({data,disableFontFace:true,useSystemFonts:false,isEvalSupported:false,verbosity:VerbosityLevel.ERRORS,...extra});
  const args={source:sourceBytes,sourceSha:doc.fileDigest,doc:coverageDoc,group,open,OPS};
  const targets=group.members.flatMap(m=>s.units[m.ordinal].boxes.map(b=>({original:b.text,scope:[b.x,b.y-b.h*.22,b.x+b.w,b.y+b.h*.88]}))),oldStages=[];
  assert.equal(await prepareDisplayBoundPageOmission({source:sourceBytes,sourceSha:doc.fileDigest,open,OPS,pageNumber:3,targets,displayRotation:0,onStage:q=>oldStages.push(q)}),null);assert.equal(oldStages.at(-1),'raw-slot-budget');
  const plan=await prepareNativeParagraphPhysicalSource(args);assert.ok(plan);assert.deepEqual(plan.members,[1,2]);assert.equal(plan.rawItemCount,16);assert.equal(plan.lines.length,12);assert.deepEqual(plan.protectedConflicts,[]);assert.equal(plan.omitted.binding.rawSlotCount,266);assert.deepEqual(plan.omitted.binding.rawSlotChunkCounts,[192,74]);assert.equal(plan.omitted.binding.operators,71);assert.equal(plan.omitted.binding.sha,'40cec00ed347005573dc3e9377e8018d5c61d43772519926f3011f6867251d67');assert.equal(plan.sourceOnly,true);assert.equal(plan.paintAuthority,false);assert.equal(plan.physicalAcceptance,'held');assert.ok(nativeParagraphPhysicalSourceCurrent(plan));
  const left={text:'X',bounds:[0,0,10,12]},right={text:'TEST',bounds:[10,0,34,12]};assert.equal(reviewedNativeEmphasisBoundary(left,right,12),false);assert.equal(reviewedNativeEmphasisBoundary(left,{...right,bounds:[13,0,37,12]},12),true);assert.equal(reviewedNativeEmphasisBoundary({...left,text:'X '},right,12),true);assert.equal(reviewedNativeEmphasisBoundary(left,{...right,bounds:[13,1,37,13]},12),false);
  const emphasis=await prepareReviewedCompleteGroupEmphasis({plan,source:sourceBytes,open,OPS});assert.ok(emphasis);assert.equal(emphasis.styleTranscriptSHA,'df7bff66436998bf27c3b863c5e8b37353adb559b5c4163acdf7344e6a260aff');assert.deepEqual(emphasis.mapped.map(r=>[r.line,r.ops.length,r.sourceSHA,r.targetSHA,r.start,r.end]),[[1,9,'60bc2fe465f79997bb81e81064bf73c11262577b13ac4132d189a659b5d9ec33','1be4ce297aeb5313cc340f0284fbd4b2c8a0f2a51494c443f438dd1a7f6f9b80',37,68],[6,6,'de6d8ad5b07d038e8c3ec155d9a3a101c7d1c6be5e80f456cea1fcf86abfbac9','7d1b4bc1b9e5e4e06befd97fa6ea7f413dbb8053bf0efd44f23756b1003582de',216,252]]);
  const target=reviewedNativeCompleteGroupTarget(group,coverageDoc).text;assert.equal(emphasis.segments.map(r=>target.slice(r.start,r.end)).join(''),target);assert.ok(emphasis.segments.every(r=>H(target.slice(r.start,r.end))===r.sha));assert.deepEqual(emphasis.segments.map(r=>r.bold),[false,true,false,true,false]);assert.equal(emphasis.fontAuthority,false);assert.equal(emphasis.paintAuthority,false);assert.equal(emphasis.physicalAcceptance,'held');assert.equal(reviewedCompleteGroupEmphasisCurrent(emphasis),true);assert.equal(reviewedCompleteGroupEmphasisCurrent({...emphasis}),false);
  // The source-only wire binds a complete member set, never one synthetic
  // ordinal. Independently re-open original bytes and reconstruct all
  // approved current source/term/target/style evidence in a fresh realm.
  const wire=prepareReviewedCompleteGroupSourceWire(emphasis,1);assert.ok(wire);assert.deepEqual(wire.members,[1,2]);assert.deepEqual(reviewedCompleteGroupSourceWire(JSON.parse(JSON.stringify(wire))),wire);assert.equal(prepareReviewedCompleteGroupSourceWire({...emphasis},1),null);
  if(onExactGroupFlow===null){
   const version='b'.repeat(64),foreignClient=createNativePdfWorkerClient({version,start:()=>({postMessage(message,transfer){const m=structuredClone(message,{transfer});m.replyPort.postMessage({kind:'reviewed-complete-group-source-proof',version,nonce:(m.nonce[0]==='f'?'0':'f')+m.nonce.slice(1),wire:m.wire,sourceOnly:true,paintAuthority:false,physicalAcceptance:'held'});m.replyPort.close();},terminate(){}})});
   assert.equal(await foreignClient.rebindCompleteGroupSource({source:sourceBytes,wire,emphasis,revision:wire.revision,current:()=>true}),null);
   const abortEmphasis=await prepareReviewedCompleteGroupEmphasis({plan,source:sourceBytes,open,OPS});assert.ok(abortEmphasis);const abortWire=prepareReviewedCompleteGroupSourceWire(abortEmphasis,2),controller=new AbortController();let abortPosted=0,abortClosed=0;
   let malformedStarts=0,malformedTimers=0,malformedMethods=0;
   const malformedClient=createNativePdfWorkerClient({version,start:()=>{malformedStarts++;return null;}});
   const fakeMethods={aborted:false,addEventListener(){malformedMethods++;throw Error('fake');},removeEventListener(){malformedMethods++;throw Error('fake');}};
   const overriddenSignal=new AbortController().signal;Object.defineProperty(overriddenSignal,'addEventListener',{value:fakeMethods.addEventListener});Object.defineProperty(overriddenSignal,'removeEventListener',{value:fakeMethods.removeEventListener});
   const overriddenAborted=new AbortController().signal;Object.defineProperty(overriddenAborted,'aborted',{get(){malformedMethods++;return false;}});
   const rawTimer=globalThis.setTimeout;globalThis.setTimeout=(...args)=>{malformedTimers++;return rawTimer(...args);};
   try{for(const signal of [{aborted:false},fakeMethods,Object.create(AbortSignal.prototype),overriddenSignal,overriddenAborted,null,false])assert.equal(await malformedClient.rebindCompleteGroupSource({source:sourceBytes,wire:abortWire,emphasis:abortEmphasis,revision:2,current:()=>true,signal}),null);}
   finally{globalThis.setTimeout=rawTimer;}
   assert.equal(malformedStarts,0);assert.equal(malformedTimers,0);assert.equal(malformedMethods,0);
   const abortClient=createNativePdfWorkerClient({version,start:()=>({postMessage(message,transfer){abortPosted++;const m=structuredClone(message,{transfer});controller.abort();m.replyPort.postMessage({kind:'reviewed-complete-group-source-proof',version,nonce:m.nonce,wire:m.wire,sourceOnly:true,paintAuthority:false,physicalAcceptance:'held'});m.replyPort.close();},terminate(){abortClosed++;throw Error('controlled cleanup');}})});
   assert.equal(await abortClient.rebindCompleteGroupSource({source:sourceBytes,wire:abortWire,emphasis:abortEmphasis,revision:2,current:()=>true,signal:controller.signal}),null);assert.equal(abortPosted,1);assert.equal(abortClosed,1);
   const startAbortEmphasis=await prepareReviewedCompleteGroupEmphasis({plan,source:sourceBytes,open,OPS});assert.ok(startAbortEmphasis);const startAbortWire=prepareReviewedCompleteGroupSourceWire(startAbortEmphasis,3),startAbort=new AbortController();let startAbortClosed=0,startAbortPosted=0;
   const startAbortClient=createNativePdfWorkerClient({version,start:()=>{startAbort.abort();return {postMessage(){startAbortPosted++;},terminate(){startAbortClosed++;}};}});
   assert.equal(await startAbortClient.rebindCompleteGroupSource({source:sourceBytes,wire:startAbortWire,emphasis:startAbortEmphasis,revision:3,current:()=>true,signal:startAbort.signal}),null);assert.equal(startAbortClosed,1);assert.equal(startAbortPosted,0);
   const reboundArgs={source:sourceBytes,wire,open,OPS,current:()=>true},phases=[];let reboundLive=true;
   const rebound=await prepareReviewedCompleteGroupWorkerSource({...reboundArgs,current:()=>reboundLive,onStage:q=>phases.push(q)}),bound=readReviewedCompleteGroupWorkerSource(rebound);assert.ok(bound);assert.deepEqual(phases,['wire','native','source-proof','context','member-preflight','reading','source-plan','emphasis']);assert.deepEqual(bound.wire,wire);assert.equal(H(bound.target),wire.targetSHA);assert.equal(bound.plan.omitted.binding.sha,wire.sourcePlanSHA);assert.equal(bound.emphasis.styleTranscriptSHA,wire.styleTranscriptSHA);assert.equal(bound.paintAuthority,false);assert.equal(bound.physicalAcceptance,'held');assert.equal(readReviewedCompleteGroupWorkerSource({...rebound}),null);reboundLive=false;assert.equal(readReviewedCompleteGroupWorkerSource(rebound),null);reboundLive=true;assert.equal(readReviewedCompleteGroupWorkerSource(rebound),null);
   for(const bad of [{...wire,members:[1,1]},{...wire,members:[1,3]},{...wire,extra:true},{...wire,scopes:[wire.scopes[0],wire.scopes[0]]},{...wire,revision:0}])assert.equal(reviewedCompleteGroupSourceWire(bad),null);
   assert.equal(await prepareReviewedCompleteGroupWorkerSource({...reboundArgs,wire:{...wire,targetSHA:'a'.repeat(64)}}),null);assert.equal(await prepareReviewedCompleteGroupWorkerSource({...reboundArgs,wire:{...wire,members:[2,3]}}),null);const foreign=sourceBytes.slice();foreign[0]^=1;assert.equal(await prepareReviewedCompleteGroupWorkerSource({...reboundArgs,source:foreign}),null);
   let still=true;assert.equal(await prepareReviewedCompleteGroupWorkerSource({...reboundArgs,current:()=>still,onStage:q=>{if(q==='native')still=false;}}),null);
   const decorated=sourceBytes.slice();let getterReads=0,decoratedStage=false,afterStageCalls=0;assert.equal(await prepareReviewedCompleteGroupWorkerSource({...reboundArgs,source:decorated,current:()=>{if(decoratedStage&&++afterStageCalls===2)delete decorated.length;return true;},onStage:q=>{if(q==='native'){decoratedStage=true;Object.defineProperty(decorated,'length',{configurable:true,get(){getterReads++;return sourceBytes.length;}});}}}),null);assert.equal(getterReads,0);assert.equal(afterStageCalls,1);delete decorated.length;
   const padded=new Uint8Array(sourceBytes.length+1),unaligned=padded.subarray(1);unaligned.set(sourceBytes);const offsetBound=await prepareReviewedCompleteGroupWorkerSource({...reboundArgs,source:unaligned});assert.ok(readReviewedCompleteGroupWorkerSource(offsetBound));assert.deepEqual(readReviewedCompleteGroupWorkerSource(offsetBound).wire,wire);

   const override=prepareReviewedCompleteNativeAssociations(coverageDoc,index,{profile,scope,terms,current:()=>true,blocked:()=>true});assert.ok(override);assert.equal(reviewedNativeCompleteGroupsForPage(coverageDoc,index,override).length,0);
  }
  let flow;
  if(onExactGroupFlow===null){
  // A font-independent synthetic contract only: no signed Serif face,
  // glyph rendering, pixel witness or carrier/Save authority is implied.
  const measured=new Set(),measure=(text,size,traits)=>{assert.equal(traits.family,'Noto Serif CJK TC');assert.equal(traits.italic,false);measured.add(traits.bold);const width=[...text].reduce((n,ch)=>n+(/\p{Script=Han}/u.test(ch)?size:size*.55),0);return {width,left:0,right:width,ascent:size*.7,descent:size*.15,carrier:width};};
  const flowArgs={emphasis,measure,current:()=>true};flow=prepareReviewedCompleteGroupTargetFlow(flowArgs);assert.ok(flow);assert.deepEqual([...measured].sort(),[false,true]);assert.deepEqual(flow.members,[1,2]);assert.equal(flow.targetSHA,emphasis.targetSHA);assert.equal(flow.rows.length,12);assert.equal(flow.rows.filter(r=>r.used).length,10);assert.equal(flow.rows.filter(r=>!r.used).length,2);assert.ok(flow.rows.flatMap(r=>r.runs).every(r=>r.size===11.5));assert.ok(flow.rows.every((r,i)=>r.line===i&&JSON.stringify(r.scope)===JSON.stringify(plan.scopes[i])&&r.used===Boolean(r.runs.length)));
  assert.equal(flow.rows.map(r=>target.slice(r.start,r.end)).join(''),target);assert.deepEqual(flow.rows.flatMap(r=>r.runs).filter(r=>r.bold).map(r=>[r.start,r.end,r.sha]),emphasis.mapped.map(r=>[r.start,r.end,r.targetSHA]));assert.equal(flow.fontAuthority,false);assert.equal(flow.paintAuthority,false);assert.equal(flow.physicalAcceptance,'held');assert.ok(reviewedCompleteGroupTargetFlowCurrent(flow));assert.equal(reviewedCompleteGroupTargetFlowCurrent({...flow}),false);assert.equal(reviewedCompleteGroupTargetFlowCurrent({...flow,rows:[flow.rows[0],...flow.rows]}),false);
  assert.equal(prepareReviewedCompleteGroupTargetFlow({...flowArgs,emphasis:{...emphasis,targetSHA:'a'.repeat(64)}}),null);assert.equal(prepareReviewedCompleteGroupTargetFlow({...flowArgs,measure:(text,size,traits)=>traits.bold?null:measure(text,size,traits)}),null);
  assert.equal(prepareReviewedCompleteGroupTargetFlow({...flowArgs,measure:()=>({width:10000,left:0,right:10000,ascent:8,descent:1,carrier:10000})}),null);
  assert.equal(prepareReviewedCompleteGroupTargetFlow({...flowArgs,measure:()=>({width:0,left:0,right:0,ascent:1,descent:1,carrier:0})}),null);
  let fitLive=true;assert.equal(prepareReviewedCompleteGroupTargetFlow({...flowArgs,current:()=>fitLive,measure:(...args)=>{fitLive=false;return measure(...args);}}),null);
  let getterReads=0;assert.equal(prepareReviewedCompleteGroupTargetFlow({...flowArgs,measure:(...args)=>{const m=measure(...args);Object.defineProperty(m,'width',{get(){getterReads++;return getterReads<=2?10:NaN;}});return m;}}),null);assert.equal(getterReads,0);
  let callbackLive=true,callbackCalls=0;assert.equal(prepareReviewedCompleteGroupTargetFlow({...flowArgs,current:()=>callbackLive,measure:(...args)=>{callbackLive=++callbackCalls!==1;return measure(...args);}}),null);assert.equal(callbackCalls,1);

  }else{assert.equal(typeof onExactGroupFlow,'function');flow=await onExactGroupFlow({plan,emphasis,target});assert.ok(reviewedCompleteGroupTargetFlowCurrent(flow));}
  assert.equal(await prepareReviewedCompleteGroupEmphasis({plan:{...plan},source:sourceBytes,open,OPS}),null);const wrong=sourceBytes.slice();wrong[0]^=1;assert.equal(await prepareReviewedCompleteGroupEmphasis({plan,source:wrong,open,OPS}),null);
  // The ordinary source cap is unchanged; neither a foreign group nor an
  // independently established member can enter the new source-only lane.
  assert.equal(await prepareNativeParagraphPhysicalSource({...args,group:{...group}}),null);
  const unit=s.units[2],before=unit.tr;unit.tr='已獨立翻譯';assert.equal(await prepareNativeParagraphPhysicalSource(args),null);assert.equal(nativeParagraphPhysicalSourceCurrent(plan),false);unit.tr=before;assert.equal(nativeParagraphPhysicalSourceCurrent(plan),false);assert.equal(reviewedCompleteGroupEmphasisCurrent(emphasis),false);assert.equal(reviewedCompleteGroupTargetFlowCurrent(flow),false);assert.equal(prepareReviewedCompleteGroupSourceWire(emphasis,1),null);
  const slots=Array.from({length:266},(_,i)=>({from:i*4,to:i*4+3,k:'TJ'})),partition=reviewedCompleteRawSlotChunks(slots,1100,266);assert.deepEqual(partition.map(c=>c.length),[192,74]);assert.deepEqual(partition.flat().map(r=>r[0]),slots.map((_,i)=>i));
  const duplicate=slots.slice();duplicate[192]={...duplicate[191]};assert.equal(reviewedCompleteRawSlotChunks(duplicate,1100,266),null);assert.equal(reviewedCompleteRawSlotChunks(slots.filter((_,i)=>i!==192),1100,266),null);const foreign=slots.slice();foreign[192]={...foreign[192],k:'foreign'};assert.equal(reviewedCompleteRawSlotChunks(foreign,1100,266),null);assert.equal(reviewedCompleteRawSlotChunks(Array.from({length:333},(_,i)=>({from:i*4,to:i*4+3,k:'TJ'})),1400,333),null);
 }
 for(const h of lookup.held){const key={'source-context-held':'sourceContextHeld','current-term-conflict':'currentTermConflict','whole-quality-held':'wholeQualityHeld','current-context-held':'currentContextHeld'}[h.reason];assert.ok(key);stats[key]++;}
 // Actual previously shadowed reviewed whole source, with the original
 // generic proper subset still independently valid. Neither a foreign
 // object nor any established extra member may displace that subset.
 if(doc.fileDigest==='fb13fa4bc3db01823fa9c11b8425efb7b217bf77f2fb5c4f4c368acbede93899'&&pin.page===1){
  const generic=nativeSemanticGroupsForPage(coverageDoc,index).find(g=>H(g.source)==='1223098a3bbf2d9b5d71e3ac8b5532860bdffa181454ca04682a4be43f680ae1');
  const complete=paragraphGroups.find(g=>H(g.source)==='a0a867cdbcabb0ad5c74714098801fa710b88ad1cb2adf31ba69a7997816cd61');
  assert.deepEqual(generic?.members.map(m=>m.ordinal),[17,18]);assert.deepEqual(complete?.members.map(m=>m.ordinal),[16,17,18]);assert.equal(complete.role,'native-reviewed-complete-reading');assert.ok(!paragraphGroups.some(g=>H(g.source)===H(generic.source)));
  for(const opts of [{blockedMember:s.units[16]},{establishedMember:s.units[16]},{reuseMember:s.units[16]}]){const held=await selection(opts);assert.ok(held.paragraphGroups.some(g=>H(g.source)===H(generic.source)));assert.ok(!held.paragraphGroups.some(g=>H(g.source)===H(complete.source)));}
  const foreign=[{...generic}];let attempted=0;await preferReviewedNativeCompleteOverlap(coverageDoc,index,foreign,lookup,async()=>{attempted++;return true;});assert.equal(attempted,0);assert.equal(foreign.length,1);assert.notEqual(foreign[0],complete);
  let foreignReads=0;const untrusted=[{get members(){foreignReads++;return generic.members;}}];await preferReviewedNativeCompleteOverlap(coverageDoc,index,untrusted,lookup,async()=>{attempted++;return true;});assert.equal(foreignReads,0);assert.equal(attempted,0);
  class ForeignList extends Array{splice(){foreignReads++;throw Error('foreign dispatch');}}const custom=new ForeignList(generic);await preferReviewedNativeCompleteOverlap(coverageDoc,index,custom,lookup,async()=>{attempted++;return true;});assert.equal(foreignReads,0);assert.equal(attempted,0);assert.equal(custom[0],generic);

  const old=[generic];await preferReviewedNativeCompleteOverlap(coverageDoc,index,old,lookup,async()=>false);assert.equal(old[0],generic);
  const ambiguous=[generic,generic];await preferReviewedNativeCompleteOverlap(coverageDoc,index,ambiguous,lookup,async()=>{attempted++;return true;});assert.equal(attempted,0);assert.deepEqual(ambiguous,[generic,generic]);
  const separate=(await selection({blockedMember:s.units[16]})).reviewedCompleteAssociations,stale=[generic];
  await preferReviewedNativeCompleteOverlap(coverageDoc,index,stale,separate,async()=>{blocked=complete.source;return true;});blocked=null;assert.equal(stale[0],generic);assert.equal(separate.active[0].current(),false);

 }
 const candidates=paragraphGroups.filter(g=>g.role==='native-reviewed-complete-reading');
 if(doc.fileDigest==='311eb23235d25c57912cfc20ee2da7ae811d9ce074e8abdb2bb16e2fa25973d9'&&pin.page===7){const preference=lookup.active.find(r=>r.reading.sourceSHA==='480a3830f5007fbd29c8f9b9337fbe39586e5fa5afe2a340081e5d0df8725a28');assert.ok(preference?.current());assert.equal(H(preference.text),'8ee445256888f7f4e7eced01ad528310e7c8472b9719cb08578dc3ee92bb44f3');assert.ok(!preference.paintAuthority&&!preference.automaticStore);}
 const memory=[],session=j.sessionContextualEntries;
 let rawEntries=[];
 const makeCard=()=>new Function('bindings','const {memoryPending,coverageRevision,termsFor,memoryScopeFor,fileCorrectionScope,scopeFor,sourceConflictFor,findScopedCorrection,corrections,guardDomainSenseDraft,readPublicReconstructedPrimaryGroups,readReviewedCompleteNativeGroup,readReviewedCompleteNativeSingleton,readPublicPrimaryBodyReading,continuedParagraphReadingCurrent,reviewedNativeCompleteGroupTarget,compatibleReviewedParagraphTerms,prepareReviewedCompleteNativeAssociations,reviewedMemoryOverridePresent,activePrivateEntriesFor,nativeSelectionEpoch,prepareNativeMainBodyProjection,nativeMainBodyProjectionRevoked}=bindings;'+app.slice(cardStart,cardEnd)+'return {reconstruct:reconstructedBodySection,paragraph:nativeParagraphSection,put:(body,associations,readings)=>{reviewedCompleteAssociationReadings.set(body,associations);nativeParagraphReadings.set(body,readings);}};')({memoryPending:false,coverageRevision:()=>revision,termsFor:()=>terms,memoryScopeFor:()=>scope,fileCorrectionScope:()=>'exact',scopeFor:()=>profile,sourceConflictFor:()=>false,findScopedCorrection:()=>null,corrections:[],guardDomainSenseDraft,readPublicReconstructedPrimaryGroups,readReviewedCompleteNativeGroup,readReviewedCompleteNativeSingleton,readPublicPrimaryBodyReading,continuedParagraphReadingCurrent,reviewedNativeCompleteGroupTarget,compatibleReviewedParagraphTerms,prepareReviewedCompleteNativeAssociations,reviewedMemoryOverridePresent,activePrivateEntriesFor:()=>rawEntries,nativeSelectionEpoch:1,prepareNativeMainBodyProjection,nativeMainBodyProjectionRevoked});
 const body={label:s.label,lines:s.units.map(u=>u.text),result:s.units.map(u=>u.orig),unresolved:s.units.map(()=>true)},job={...j,sections:[body]},readings=[];
 for(const g of wanted){
  const source=g.rows.map(r=>s.units[r.index].text).join(' ');assert.equal(H(source),g.sourceSHA);const reading=proof.readings.find(r=>r.sourceSHA===g.sourceSHA&&r.targetSHA===g.targetSHA);assert.ok(reading);
  const association=lookup.active.find(r=>r.reading===reading);if(!association){stats.held++;continue;}
  assert.ok(association.current());assert.equal(H(association.text),g.targetSHA);assert.ok(!association.paintAuthority&&!association.automaticStore);stats.active++;
  const native=candidates.find(r=>r.source===source&&r.members.length===g.rows.length&&r.members.every((m,i)=>m.ordinal===g.rows[i].index));
  const numberedExpected=new Map([
   ['69e484cd2d1142b43268e0984c4379d368273d031ea9fa2b2db3f6967d5235ce','6.4.4 '],
   ['480a3830f5007fbd29c8f9b9337fbe39586e5fa5afe2a340081e1a579bd6213bf8','6.4.11 '],
   ['cd0920620eb2deccec1d24e8ff1f34a9d5bd4c1ef58e7960368b68e174a6753c','6.7.1 '],
   ['c33a92bdcf69136973e25b819178a1a2eca778b5f912fc184bdb37ff24852833','6.9.1 '],
   ['aa5425d98b6058b1709158294050255126f6fe13396b78595e4163e79383a3aa','16. '],
   ['00bf74660885a0827ff579ccd47c0b4181c55053253a7268f84566122baa5347','f. '],
   ['1f63787528a1c5467f43895e41433b7b4199265834e1374c1749693f167d6adf','a.) '],
  ]).get(g.sourceSHA);
  if(numberedExpected){
   assert.ok(native,'actual printed numbered group must enter current complete source selector');
   assert.equal(completeParagraphParts(source),null,'original ordinary prose grammar was RED');
   const syntax=/^[a-z]/u.test(numberedExpected)?reviewedLetterParagraphPrefix:reviewedNumberedParagraphPrefix;
   assert.equal(syntax(source,association.text),numberedExpected);
   assert.equal(syntax(source,'999. '+association.text.slice(numberedExpected.length)),null);
   if(syntax===reviewedLetterParagraphPrefix){
    const next=s.units[g.rows.at(-1).index+1],first=s.units[g.rows[0].index],last=s.units[g.rows.at(-1).index];
    assert.ok(next.text.startsWith(String.fromCharCode(numberedExpected.charCodeAt(0)+1)+numberedExpected.slice(1)));
    assert.ok(Math.abs(first.boxes[0].x-next.boxes[0].x)<=.1&&first.boxes[0].y>last.boxes.at(-1).y&&last.boxes.at(-1).y>next.boxes[0].y);
   }
   assert.equal(nativeSemanticGroupCurrent({...native},coverageDoc),false);
   assert.equal(nativeSemanticGroupCurrent(native,{...coverageDoc}),false);
   const blockedLookup=prepareReviewedCompleteNativeAssociations(coverageDoc,index,{profile,scope,terms,current:()=>true,blocked:t=>t===s.units[g.rows[0].index].text});
   assert.ok(!reviewedNativeCompleteGroupsForPage(coverageDoc,index,blockedLookup).some(x=>x.source===source));
  }
  if(g.singleMemberMainRole){
   assert.ok(native,'explicit single-member reviewed complete main role must enter actual selector');
   assert.equal(native.members.length,1);assert.equal(screenReviewedSingleMemberMainRole(source,association.text,g.singleMemberMainRole),true);
   assert.equal(screenReviewedSingleMemberMainRole(source,'999. '+association.text,g.singleMemberMainRole),false);
   assert.equal(nativeSemanticGroupCurrent({...native},coverageDoc),false);
   assert.equal(nativeSemanticGroupCurrent(native,{...coverageDoc}),false);
   const blockedLookup=prepareReviewedCompleteNativeAssociations(coverageDoc,index,{profile,scope,terms,current:()=>true,blocked:t=>t===source});
   assert.ok(!reviewedNativeCompleteGroupsForPage(coverageDoc,index,blockedLookup).some(x=>x.source===source));
  }
  const noteExpected=g.sourceSHA==='eb8f567aa74c10ca53110a6b925e5489d3fed4b345d1353e3c2f1a15a9e0abba';
  if(noteExpected){assert.ok(native,'exact canonical complete NOTE enters current source selection');assert.equal(g.targetSHA,'931bfa4a1e6435f67b5b4e3d9e194ec14c48d53db16c67ae402f06c795985cf0');}
  if(!native)continue;
  const members=native.members.map(m=>s.units[m.ordinal]);
  const noteArgs={doc:coverageDoc,group:native,context:renderContext,terms,current:()=>association.current()},caption=noteExpected?await prepareReviewedClosedFragmentGroup(noteArgs):null;
  if(noteExpected){
   const label=await renderText(members[0].text,terms,()=>{throw Error('current NOTE label cannot infer');},renderContext);
   assert.equal(label.text,'備註：');assert.ok(association.text.startsWith(label.text));assert.ok(caption?.current());
   assert.equal(closedPublisherCaptionMember(caption,members[0]),true);assert.ok(members.slice(1).every(u=>!closedPublisherCaptionMember(caption,u)));
   assert.equal(closedPublisherCaptionMember({...caption},members[0]),false);
   assert.equal(await prepareReviewedClosedFragmentGroup({...noteArgs,group:{...native}}),null);
   assert.equal(await prepareReviewedClosedFragmentGroup({...noteArgs,context:{...renderContext,nativePageLines:renderContext.nativePageLines.map((x,i)=>i===native.members[0].ordinal?'WARNING:':x)}}),null);
   const sameValue=new Map(terms);Object.defineProperty(sameValue,'userKeys',{value:new Set(['note'])});
   assert.equal((await renderText(members[0].text,sameValue,()=>{throw Error('same-value NOTE cannot infer');},renderContext)).text,'備註：');
   assert.equal(await prepareReviewedClosedFragmentGroup({...noteArgs,terms:sameValue}),null);
   const explicit=prepareReviewedCompleteNativeAssociations(coverageDoc,index,{profile,scope,terms:sameValue,current:()=>true,blocked:()=>false});
   assert.ok(!explicit?.active.some(x=>x.source===source));assert.ok(!reviewedNativeCompleteGroupsForPage(coverageDoc,index,explicit).some(x=>x.source===source));
   const malformed=new Map(terms);let getterReads=0;Object.defineProperty(malformed,'userKeys',{get(){getterReads++;return new Set();}});
   assert.equal(await prepareReviewedClosedFragmentGroup({...noteArgs,terms:malformed}),null);
   const malformedLookup=prepareReviewedCompleteNativeAssociations(coverageDoc,index,{profile,scope,terms:malformed,current:()=>true,blocked:()=>false});
   assert.ok(!malformedLookup?.active.some(x=>x.source===source));assert.equal(getterReads,0);
   const emptyKey=new Map(terms);Object.defineProperty(emptyKey,'userKeys',{value:new Set([''])});
   assert.equal(await prepareReviewedClosedFragmentGroup({...noteArgs,terms:emptyKey}),null);
   const currentTerms=new Map(terms),users=new Set();Object.defineProperty(currentTerms,'userKeys',{value:users});
   const newLookup=prepareReviewedCompleteNativeAssociations(coverageDoc,index,{profile,scope,terms:currentTerms,current:()=>true,blocked:()=>false}),newGroup=reviewedNativeCompleteGroupsForPage(coverageDoc,index,newLookup).find(x=>x.source===source);
   const freshNote=await prepareReviewedClosedFragmentGroup({...noteArgs,group:newGroup,terms:currentTerms});assert.ok(freshNote?.current());
   users.add('note');assert.equal(freshNote.current(),false);users.delete('note');assert.equal(freshNote.current(),false);assert.equal(nativeSemanticGroupCurrent(newGroup,coverageDoc),false);

  }
  const map=new Map(members.map(u=>[u,{group:native,members,shortCurrent:()=>association.current(),caption}]));
  // The actual ordinary/SOP paragraph seam independently rejects established
  // member paths and uses this whole source only when no provider is needed.
  let memberProviderMiss=0;const preflight=async(source,...args)=>{const hit=await nativeParagraphMemberEstablished(source,...args);if(!hit&&members.some(u=>u.text===source))memberProviderMiss++;return hit;};
  const draft=run({paragraphByUnit:map,paragraphPromises:new Map(),coverageRevision:()=>revision,j,signal:{aborted:false},coverageDoc,index,s,automaticRevision:revision.slice(),terms,batchTerms:JSON.stringify([...terms]),batchSession:session,batchSessionState:JSON.stringify(session),automaticMemory:memory,captureAutomaticMemberMemory,serializeAutomaticMemory,pageSourceContextCurrent,memoryOption:{checkbox:{checked:true}},lookupVerifiedContextualGroupMemory,logicalGroupSourceBlocked,alternatePageContext,paragraphBlocked:()=>false,currentAutomaticHit:async()=>null,nativeParagraphMemberEstablished:preflight,splitLong,completeParagraphParts,completeParagraphSentences,closedPublisherCaptionMember,translateNativeContinuedParagraph,maintenance:renderContext.maintenanceContext,renderText,translateDraft:()=>{stats.provider++;throw Error('reviewed association must not infer');},requestMeta:()=>null,renderContext,acceptsApprovedEtchText,acceptsApprovedBrandText});
  const result=[];for(const u of members)result.push(await draft(u,0));
  if(noteExpected)assert.ok(result.every(v=>v?.nativeParagraph),'exact canonical note dependent label must not block complete source');
  if(numberedExpected)assert.equal(result.every(v=>v===undefined),g.sourceSHA==='c33a92bdcf69136973e25b819178a1a2eca778b5f912fc184bdb37ff24852833','independent member precedence remains distinct');
  if(g.singleMemberMainRole)assert.ok(result.every(v=>v?.nativeParagraph),'explicit current one-member body must commit');
  if(result.every(v=>v===undefined))continue;
  assert.ok(result.every(v=>v?.nativeParagraph===result[0].nativeParagraph&&v.a.untranslated&&v.u.tr===null));
  const v=result[0],whole=v.nativeParagraph;assert.equal(H(whole.text),g.targetSHA);assert.equal(whole.paintAuthority,false);assert.equal(whole.automaticMemory,false);
  assert.ok(commitContinuedParagraphReading(whole,coverageDoc,v.paragraphReadCurrent));assert.ok(continuedParagraphReadingCurrent(whole,coverageDoc));readings.push(whole);stats.preprovider++;stats.memberProviderMiss+=memberProviderMiss;
  await verifyNativeMainBodyProjectionSource({doc:coverageDoc,section:s,reading:whole,sourceBytes});
  if(g.singleMemberMainRole){
   const approved=currentApprovedCommittedParagraphReading(whole,coverageDoc,pin.page);assert.equal(approved?.singleMemberMainRole,g.singleMemberMainRole);assert.deepEqual(approved.ordinals,[g.rows[0].index]);
   const ordinaryJob={...j,sessionContextualEntries:undefined};
   const ordinaryDraft=run({paragraphByUnit:map,paragraphPromises:new Map(),coverageRevision:()=>revision,j:ordinaryJob,signal:{aborted:false},coverageDoc,index,s,automaticRevision:revision.slice(),terms,batchTerms:JSON.stringify([...terms]),batchSession:undefined,batchSessionState:'null',automaticMemory:memory,captureAutomaticMemberMemory,serializeAutomaticMemory,pageSourceContextCurrent,memoryOption:{checkbox:{checked:true}},lookupVerifiedContextualGroupMemory,logicalGroupSourceBlocked,alternatePageContext,paragraphBlocked:()=>false,currentAutomaticHit:async()=>null,nativeParagraphMemberEstablished,splitLong,completeParagraphParts,completeParagraphSentences,closedPublisherCaptionMember,translateNativeContinuedParagraph,maintenance:renderContext.maintenanceContext,renderText,translateDraft:()=>{stats.provider++;throw Error('reviewed association must not infer');},requestMeta:()=>null,renderContext,acceptsApprovedEtchText,acceptsApprovedBrandText});
   const ordinary=await ordinaryDraft(members[0],0);assert.ok(ordinary?.nativeParagraph&&ordinary.a.untranslated&&ordinary.u.tr===null);assert.equal(H(ordinary.nativeParagraph.text),g.targetSHA);assert.ok(commitContinuedParagraphReading(ordinary.nativeParagraph,coverageDoc,ordinary.paragraphReadCurrent));
   await verifyNativeMainBodyProjectionSource({doc:coverageDoc,section:s,reading:ordinary.nativeParagraph,sourceBytes});
   for(const mode of [true,false]){const restored=await verifyNativeMainBodyRestoreSource({doc:coverageDoc,section:s,reading:whole,sourceBytes,ordinary:mode});assert.deepEqual(restored,{restored:true,physical:'held',sourceSHA:g.sourceSHA,targetSHA:g.targetSHA});}
  }
  if(numberedExpected||noteExpected){
   const reopened=await verifyNativeMainBodyRestoreSource({doc:coverageDoc,section:s,reading:whole,sourceBytes,appSource:app,ordinary:true});
   assert.deepEqual(reopened,{restored:true,physical:'held',sourceSHA:g.sourceSHA,targetSHA:g.targetSHA});
  }
  if(doc.fileDigest==='00f31ba740ad48291f44630b04535e649f3be106ac801ed7151176736abeb042'&&pin.page===3){
   // Actual committed whole reading and exact extracted app/layout source-
   // only registration methods, not a fabricated group or first ordinal.
   const entry={lines:s.units.map(u=>u.text),result:s.units.map(u=>u.orig),unresolved:s.units.map((_,i)=>whole.members.some(m=>m.ordinal===i))},jj={doc:coverageDoc,sections:[entry]},records=new WeakMap([[entry,[whole]]]),collection=createReviewedCompleteGroupPageCollection(),singleton=createReviewedSingletonPageCollection();
   const appStart=app.indexOf('const nativeParagraphPhysicalTokens=new WeakMap()'),appEnd=app.indexOf('const nativeSplitClipReadings=',appStart);assert.ok(appStart>=0&&appEnd>appStart);
   const bridge=new Function('nativeParagraphReadings','bindNativeParagraphPhysicalReading','nativeParagraphPhysicalReadingCurrent',app.slice(appStart,appEnd)+'return {registerNativeParagraphPhysicalReadings,nativeParagraphPhysicalReadingsFor,nativeCompleteGroupPhysicalReadingsFor:typeof nativeCompleteGroupPhysicalReadingsFor==="function"?nativeCompleteGroupPhysicalReadingsFor:null};')(records,bindNativeParagraphPhysicalReading,nativeParagraphPhysicalReadingCurrent);
   const layout=await readFile(new URL('../src/layout.mjs',import.meta.url),'utf8'),layoutStart=layout.indexOf('    registerNativeCompleteGroupReadings(body,tokens)'),layoutEnd=layout.indexOf('    nativeSplitClipCandidatesAt(',layoutStart);assert.ok(layoutStart>=0&&layoutEnd>layoutStart);
   const version='a'.repeat(64);let starts=0,posted=0,selected=true;
   assert.match(app,/nativePdfWorkerReplacement\.rebindCompleteGroupSource=nativePdfWorker\.rebindCompleteGroupSource/u);
   const rawProducer=createNativePdfWorkerClient({version,start:()=>{starts++;return {postMessage(message,transfer){posted++;const packet=structuredClone(message,{transfer});void (async()=>{const reply=await proveReviewedCompleteGroupSourceRequest(packet,{version,replyPort:packet.replyPort,open:(data,extra={})=>getDocument({data,disableFontFace:true,useSystemFonts:false,isEvalSupported:false,verbosity:VerbosityLevel.ERRORS,...extra}),OPS});try{packet.replyPort.postMessage(reply);}finally{packet.replyPort.close();}})();},terminate(){}};}});
   const producer=bindNativeWorkerPreparation(rawProducer,()=>selected);
   const methods=new Function('reviewedCompleteGroupPages','inventoryEdition','documentBuffer','pdfjs','pipePDF','preparedCompleteGroupFontSources','preparedCompleteGroupWorkerRequests','nativeReplacementProducer','readReviewedCompleteGroupWorkerReceipt','result','acquireReviewedNativeSerifFonts','return {'+layout.slice(layoutStart,layoutEnd)+'};')(collection,doc.fileDigest,sourceBytes,{getDocument,OPS},()=>({disableFontFace:true,useSystemFonts:false,isEvalSupported:false,verbosity:VerbosityLevel.ERRORS}),new WeakSet(),new WeakSet(),producer,readReviewedCompleteGroupWorkerReceipt,coverageDoc,(await import('../src/native-reviewed-serif-fonts.mjs')).acquireReviewedNativeSerifFonts);
   const previous=new Map(Object.keys(methods).map(k=>[k,Object.getOwnPropertyDescriptor(coverageDoc,k)]));Object.assign(coverageDoc,methods);
   try{
    bridge.registerNativeParagraphPhysicalReadings(jj,entry);const tokens=bridge.nativeCompleteGroupPhysicalReadingsFor?.(jj,entry);assert.ok(tokens&&tokens.length===1);assert.equal(bridge.nativeParagraphPhysicalReadingsFor(jj,entry),null);assert.equal(bridge.nativeCompleteGroupPhysicalReadingsFor({...jj},entry),null);assert.equal(bridge.nativeCompleteGroupPhysicalReadingsFor({...jj,doc:{...coverageDoc}},entry),null);
    const physical=tokens[0],loc=reviewedCompleteGroupPhysicalTokenLocation(physical,coverageDoc);assert.deepEqual(loc?.members,[1,2]);assert.equal(loc.targetSHA,g.targetSHA);assert.equal(loc.edition,doc.fileDigest);assert.equal(singleton.register(coverageDoc,entry,tokens),false);
    const replayCollection=createReviewedCompleteGroupPageCollection();assert.ok(replayCollection.register(coverageDoc,entry,tokens));assert.ok(replayCollection.clear(coverageDoc,entry));assert.equal(replayCollection.register(coverageDoc,entry,tokens),false);
    const freshToken=bindNativeParagraphPhysicalReading({doc:coverageDoc,reading:whole,body:entry,current:()=>true});assert.ok(freshToken);const freshBatch=Object.freeze([freshToken]);assert.equal(replayCollection.register(coverageDoc,entry,Object.freeze([freshToken,freshToken])),false);assert.ok(replayCollection.register(coverageDoc,entry,freshBatch));assert.equal(replayCollection.register(coverageDoc,entry,tokens),false);

    const snapshot=coverageDoc.captureNativeCompleteGroupRenderState([3,4]);assert.equal(snapshot(),true);
    const prepared=await coverageDoc.prepareNativeCompleteGroupReadingSource([3],()=>true);assert.ok(prepared?.current());assert.equal(prepared.groups.length,1);assert.deepEqual(prepared.groups[0].wire.members,[1,2]);assert.equal(prepared.groups[0].wire.targetSHA,g.targetSHA);assert.equal(prepared.groups[0].wire.sourcePlanSHA,'40cec00ed347005573dc3e9377e8018d5c61d43772519926f3011f6867251d67');assert.equal(prepared.groups[0].wire.styleTranscriptSHA,'df7bff66436998bf27c3b863c5e8b37353adb559b5c4163acdf7344e6a260aff');assert.equal(prepared.paintAuthority,false);assert.equal(prepared.physicalAcceptance,'held');await (await import('./native-reviewed-serif-lease-fixture.mjs')).verifyReviewedSerifLeaseLifecycle(prepared.groups[0].emphasis,live=>coverageDoc.leaseNativeCompleteGroupFonts(prepared,live));assert.equal(await coverageDoc.leaseNativeCompleteGroupFonts({...prepared},()=>true),null);assert.equal(await coverageDoc.leaseNativeCompleteGroupFonts.call({...coverageDoc},prepared,()=>true),null);
    const group=prepared.groups[0],workerInput={source:sourceBytes,wire:group.wire,emphasis:group.emphasis,revision:prepared.revision,current:()=>prepared.current()};
    selected=false;assert.equal(await producer.rebindCompleteGroupSource(workerInput),null);selected=true;const abort=new AbortController();abort.abort();assert.equal(await producer.rebindCompleteGroupSource({...workerInput,signal:abort.signal}),null);assert.equal(await producer.rebindCompleteGroupSource({...workerInput,wire:{...group.wire,members:[1,3]}}),null);assert.equal(await producer.rebindCompleteGroupSource({...workerInput,emphasis:{...group.emphasis}}),null);assert.equal(starts,0);
    const nonce='b'.repeat(32),reply={kind:'reviewed-complete-group-source-proof',version,nonce,wire:group.wire,sourceOnly:true,paintAuthority:false,physicalAcceptance:'held'},expected={wire:group.wire,nonce,version};
    assert.deepEqual(readReviewedCompleteGroupTransportReply(reply,expected),group.wire);
    for(const bad of [{...reply,nonce:'c'.repeat(32)},{...reply,version:'c'.repeat(64)},{...reply,wire:{...group.wire,members:[2,3]}},{...reply,wire:{...group.wire,revision:group.wire.revision+1}},{...reply,wire:{...group.wire,targetSHA:'f'.repeat(64)}},{...reply,kind:'singleton-scoped-reviewed'},{...reply,bytes:new Uint8Array(1)},{...reply,paintAuthority:true}])assert.equal(readReviewedCompleteGroupTransportReply(bad,expected),null);
    assert.equal(await coverageDoc.rebindNativeCompleteGroupReadingSource({...prepared},()=>true),null);
    let transportLive=true;const rebound=await coverageDoc.rebindNativeCompleteGroupReadingSource(prepared,()=>transportLive);assert.ok(rebound?.current());assert.equal(rebound.receipts.length,1);const receipt=rebound.receipts[0],workerProof=readReviewedCompleteGroupWorkerReceipt(receipt);assert.deepEqual(workerProof.wire,group.wire);assert.equal(workerProof.paintAuthority,false);assert.equal(workerProof.physicalAcceptance,'held');assert.equal(isNativeWorkerReceipt(receipt),false);assert.equal(readReviewedCompleteGroupWorkerReceipt({...receipt}),null);assert.equal(starts,1);assert.equal(posted,1);
    assert.equal(await coverageDoc.rebindNativeCompleteGroupReadingSource(prepared,()=>true),null);assert.equal(await producer.rebindCompleteGroupSource(workerInput),null);assert.equal(posted,1);transportLive=false;assert.equal(rebound.current(),false);assert.equal(readReviewedCompleteGroupWorkerReceipt(receipt),null);transportLive=true;assert.equal(rebound.current(),false);assert.equal(readReviewedCompleteGroupWorkerReceipt(receipt),null);
    assert.equal(collection.register(coverageDoc,entry,Object.freeze([physical,physical])),false);assert.equal(collection.register({...coverageDoc},entry,tokens),false);assert.equal(collection.register(coverageDoc,{...entry},tokens),false);assert.equal(collection.register(coverageDoc,entry,[physical]),false);assert.equal(collection.register(coverageDoc,entry,Object.freeze([{...physical}])),false);
    assert.equal(collection.captureOnly(coverageDoc,[3,3],()=>true),null);assert.equal(collection.captureOnly(coverageDoc,[4],()=>true),null);assert.equal(collection.captureOnly(coverageDoc,[3],()=>false),null);assert.ok(prepared.current());
    const newer=collection.captureOnly(coverageDoc,[3],()=>true);assert.ok(newer?.current());assert.equal(prepared.current(),false);
    let attempts=0;const neverOpen=()=>{attempts++;throw Error('invalid or repeated source capture may not open');};assert.equal(await newer.prepare({source:sourceBytes,sourceSha:'0'.repeat(64),open:neverOpen,OPS}),null);assert.equal(await newer.prepare({source:sourceBytes,sourceSha:doc.fileDigest,open:neverOpen,OPS}),null);assert.equal(attempts,0);
    const foreignReading={...whole,group:{...whole.group,role:'native-reviewed-singleton'}};records.set(entry,[whole,foreignReading]);bridge.registerNativeParagraphPhysicalReadings(jj,entry);assert.equal(bridge.nativeCompleteGroupPhysicalReadingsFor(jj,entry),null);assert.equal(newer.current(),false);assert.equal(snapshot(),false);
    records.set(entry,[whole]);bridge.registerNativeParagraphPhysicalReadings(jj,entry);const fresh=bridge.nativeCompleteGroupPhysicalReadingsFor(jj,entry),liveState=coverageDoc.captureNativeCompleteGroupRenderState([3]);assert.ok(fresh?.length===1);assert.equal(liveState(),true);
    const v=entry.result[1];entry.result[1]='fixture changed original member';assert.equal(liveState(),false);assert.equal(bridge.nativeCompleteGroupPhysicalReadingsFor(jj,entry),null);entry.result[1]=v;assert.equal(liveState(),false);assert.equal(bridge.nativeCompleteGroupPhysicalReadingsFor(jj,entry),null);
   }finally{for(const [k,d] of previous)if(d)Object.defineProperty(coverageDoc,k,d);else delete coverageDoc[k];}
  }
  // The original ordinary selector excluded this exact group and left all
  // members on the original independent fallback; never count a prior hit.
  const old=nativeSemanticGroupsForPage(coverageDoc,index,{includeReviewedShortSteps:true}).filter(g=>g.role==='native-continued-paragraph'&&completeParagraphParts(g.source)||g.role==='native-reviewed-short-step'&&reviewedShortStepTarget(g,coverageDoc,{profile,scope}));
  assert.ok(!old.some(g=>g.source===source&&g.members.length===members.length&&g.members.every((m,i)=>m.ordinal===native.members[i].ordinal)));stats.priorNoGroup++;
 }
 const view=makeCard();view.put(body,lookup,readings);const card=await view.reconstruct(job,body),paragraph=view.paragraph(job,body,{excludeSingleton:true});
 // Actual Fo05 incomplete objective + independently established CMP
 // equipment label: enable the exact approved whole card without taking
 // either member's physical or individual reading authority.
 if(doc.fileDigest==='165a2166ea9a43845734524ad03aeea8474becbdb2cded4d0d540d30cae1e48b'&&pin.page===1){
  const sourceSHA='d9e47ffce241b31fb4f40c5cbbdf147e49783147864967c574d9f4a58075a0c4',targetSHA='ce017722fbc54d7d3f632eee5572a1e1e7dc547f0bfa2a48fa0e18c9459c70d5';
  const group=lookup.active.find(a=>a.reading.sourceSHA===sourceSHA);
  assert.ok(group?.current());assert.equal(H(group.text),targetSHA);assert.deepEqual(group.ordinals,[4,5]);assert.ok(!group.paintAuthority&&!group.automaticStore);
  assert.ok(!candidates.some(g=>H(g.source)===sourceSHA),'existing independent member and unfinished fragment keep old row routes');
  const member=await renderText(s.units[5].text,terms,()=>{throw Error('established individual member cannot infer');},renderContext);
  assert.equal(H(member.text),'fd478611f5596478aa94e29280992fd5a856a601584afcbdd371d24930721206');assert.ok(member.verifiedProcedure);
  const bodyWithMember={...body,result:body.result.slice(),unresolved:body.unresolved.slice()};bodyWithMember.result[5]=member.text;bodyWithMember.unresolved[5]=false;
  const unchanged=JSON.stringify(bodyWithMember),ordinary={...job,sections:[bodyWithMember]},sop={...job,sessionContextualEntries:[],sections:[bodyWithMember]};
  const ordinaryView=makeCard();ordinaryView.put(bodyWithMember,lookup,[]);const a=await ordinaryView.reconstruct(ordinary,bodyWithMember);
  const b=await makeCard().reconstruct(sop,bodyWithMember);
  for(const view of [a,b]){assert.ok(view?.current());assert.equal(view.section.result.map(H).filter(h=>h===targetSHA).length,1);}
  assert.equal(JSON.stringify(bodyWithMember),unchanged);assert.equal(bodyWithMember.result[4],s.units[4].text);assert.equal(bodyWithMember.unresolved[4],true);assert.equal(bodyWithMember.result[5],member.text);assert.equal(bodyWithMember.unresolved[5],false);
  assert.ok(s.units.every(u=>u.tr===null));
  assert.equal(verifiedReviewedCorpusLexicalOccurrence(doc.sections,doc.fileDigest,1,'oxide slurry','氧化物研磨液'),'amat-cmp-tungsten-oxide');
  assert.equal(verifiedReviewedCorpusLexicalOccurrence(doc.sections,doc.fileDigest,4,'oxide slurry','氧化物研磨液'),'amat-cmp-tungsten-oxide');
  assert.equal(verifiedReviewedCorpusLexicalOccurrence(doc.sections,doc.fileDigest,2,'oxide slurry','氧化物研磨液'),null);
  assert.equal(verifiedReviewedCorpusLexicalOccurrence(doc.sections,'f'.repeat(64),1,'oxide slurry','氧化物研磨液'),null);
  assert.equal(verifiedReviewedCorpusLexicalOccurrence(doc.sections,doc.fileDigest,1,'oxide slurry','其他用語'),null);
  const edited=new Map(terms);edited.set('oxide slurry','其他研磨液');Object.defineProperty(edited,'userKeys',{value:new Set(['oxide slurry'])});
  const sameValueOverride=new Map(terms);Object.defineProperty(sameValueOverride,'userKeys',{value:new Set(['oxide slurry'])});
  for(const currentTerms of [edited,sameValueOverride]){
   const refused=prepareReviewedCompleteNativeAssociations(coverageDoc,index,{profile,scope,terms:currentTerms,current:()=>true,blocked:()=>false});assert.ok(!refused?.active.some(x=>x.reading.sourceSHA===sourceSHA));
  }
  const refused=prepareReviewedCompleteNativeAssociations(coverageDoc,index,{profile,scope,terms,current:()=>true,blocked:t=>t===s.units[5].text});assert.ok(!refused?.active.some(x=>x.reading.sourceSHA===sourceSHA));
 }
 const visible=[...(card?.section.result??[]),...(paragraph?.section.result??[])].map(H);
 for(const a of lookup.active)assert.equal(visible.filter(x=>x===a.reading.targetSHA).length,1,'one exact current source reading; no duplicate per physical member');
 for(const g of wanted.filter(g=>!lookup.active.some(a=>a.reading.targetSHA===g.targetSHA)))assert.ok(!visible.includes(g.targetSHA),'incompatible current relation held');
 // Source-proven original current group: previously the translation-time
 // evidence had only individual unresolved rows. Seal the actual approved
 // whole target separately without putting Chinese into a physical row.
 let historyCustody=null;const entries=coverageDoc.sections.map(p=>p===s?body:{label:p.label,lines:p.units.map(u=>u.text),result:p.units.map(u=>u.text)});
 const rows=s.units.map((unit,i)=>Object.freeze({unit,source:body.lines[i],target:body.result[i],disposition:'untranslated'}));
 const args={doc:coverageDoc,section:s,entry:body,rows,token:alternatePageContext,revision,readRevision:()=>revision,current:()=>live,verify:()=>{throw Error('group receipt never infers');}};
 assert.equal(await sealTranslationAssociationPage(args),true);
 const originalEvidence=readTranslationAssociationEvidence(coverageDoc,entries);assert.equal(originalEvidence.length,1);assert.equal(originalEvidence[0].whole,undefined);
 assert.equal(await sealTranslationAssociationPage({...args,approvedAssociations:lookup,committedReadings:readings}),true);
 const evidence=readTranslationAssociationEvidence(coverageDoc,entries),whole=evidence[0]?.whole??[];
 assert.equal(whole.length,lookup.active.length);
 for(const a of lookup.active){
  const g=whole.find(x=>x.targetSHA===a.reading.targetSHA&&x.sourceSHA===a.reading.sourceSHA);assert.ok(g);
  assert.deepEqual(g.members.map(m=>m.ordinal),a.ordinals);assert.ok(g.members.every(m=>m.sourceSHA===H(s.units[m.ordinal].text)));
  assert.equal(g.automaticStore,false);assert.equal(g.paintAuthority,false);assert.equal(g.state,'approved-current-whole-reading');
  assert.equal(translationAssociationProposalCurrent({doc:coverageDoc,entry:body,page:s.p,ordinal:a.ordinals[0],source:a.source,target:a.text}),false);
 }
 if(doc.fileDigest==='00f31ba740ad48291f44630b04535e649f3be106ac801ed7151176736abeb042'&&pin.page===3){
  const {prepareVerifiedContextualGroupLearning,lookupVerifiedContextualGroupMemory,readVerifiedContextualLearning}=await import('../src/verified-contextual-memory.mjs');
  const {learnVerifiedContextualTranslations,readAutomaticMemory}=await import('../src/automatic-translation-memory.mjs');
  const knownSource='29584747f0809da3580e14b2013c3b584184a15703b985c3c13a344ae9d6f0ac';
  const native=reviewedNativeCompleteGroupsForPage(coverageDoc,index,lookup).find(g=>H(g.source)===knownSource);
  const candidate=currentNativeWholeContextualLearningRows(coverageDoc,body,s.p).find(g=>H(g.source)===knownSource);
  assert.ok(candidate?.approved);assert.deepEqual(candidate.ordinals,[1,2]);assert.ok(candidate.approvedTermsCurrent(terms));
  const input={doc:coverageDoc,page:s.p,ordinals:candidate.ordinals,source:candidate.source,nativeGroup:native,profile,terms,context:renderContext,sourceProof:alternatePageContext,readRevision:()=>revision,current:()=>live,blocked:()=>false};
  const learned=await prepareVerifiedContextualGroupLearning(input,{body,target:candidate.target});assert.ok(learned);assert.ok(readVerifiedContextualLearning(learned));
  const memory=learnVerifiedContextualTranslations([],[learned,learned]);assert.equal(memory.length,1);
  const reopened=readAutomaticMemory(serializeAutomaticMemory(memory));assert.equal((await lookupVerifiedContextualGroupMemory(reopened,input))?.text,candidate.target);
  const changed=new Map(terms);const relevant=[...terms].find(([k])=>candidate.source.toLowerCase().includes(k.toLowerCase()));assert.ok(relevant);changed.set(relevant[0],'不相容的術語');
  assert.equal(candidate.approvedTermsCurrent(changed),false);assert.equal(await prepareVerifiedContextualGroupLearning({...input,terms:changed},{body,target:candidate.target}),null);
  assert.equal(await lookupVerifiedContextualGroupMemory(reopened,{...input,nativeGroup:{...native}}),null);
  assert.equal(await prepareVerifiedContextualGroupLearning(input,{body:{...body},target:candidate.target}),null);
  assert.equal(await prepareVerifiedContextualGroupLearning({...input,ordinals:[2,1]},{body,target:candidate.target}),null);
 }
 if(whole.length){
  assert.deepEqual(historyAssociationEvidence(evidence,coverageDoc.fileDigest,entries),evidence);
  const stored={docs:new Map(),meta:new Map()},history=makeDocumentHistory(async(_mode,fn)=>fn({get:(s,k)=>structuredClone(stored[s].get(k)),all:s=>[...stored[s].values()].map(v=>structuredClone(v)),put:(s,k,v)=>stored[s].set(k,structuredClone(v))}));
  const identity={key:H('reviewed group fixture'),fileDigest:coverageDoc.fileDigest,recipe:H('reviewed whole relation fixture')};
  const input={...identity,name:'synthetic-receipt.pdf',type:'pdf',completed:true,status:'draft',body:entries,associationEvidence:evidence};historyCustody={history,input,stored};
  const forged=structuredClone(evidence);forged[0].whole[0].targetSHA='e'.repeat(64);
  assert.equal(liveWholeHistoryEvidenceCurrent(forged,coverageDoc.fileDigest,entries),false);
  assert.equal(liveWholeHistoryEvidenceCurrent(evidence,coverageDoc.fileDigest,entries.slice()),false);
  for(const invalid of [forged,structuredClone(evidence)])await assert.rejects(history.save({...input,associationEvidence:invalid},{generation:0,associationCurrent:()=>true}),TypeError);
  assert.equal(stored.docs.size,0);
  assert.equal((await history.save(input,{generation:0,associationCurrent:()=>JSON.stringify(readTranslationAssociationEvidence(coverageDoc,entries))===JSON.stringify(evidence)})).saved,true);
  const saved=(await history.get(identity)).record;
  assert.deepEqual(saved.associationEvidence,evidence);assert.ok(saved.body.every(p=>!Object.hasOwn(p,'lines')));
  assert.equal(await historyAssociationTargetsMatch(evidence,saved.body,entries),true);
  const badEntries=structuredClone(entries);badEntries[index].lines[whole[0].members[0].ordinal]='different source';
  assert.equal(await historyAssociationTargetsMatch(evidence,saved.body,badEntries),false);
  const bad=structuredClone(evidence);bad[0].whole[0].members[0].sourceSHA='f'.repeat(64);
  assert.equal(historyAssociationEvidence(bad,coverageDoc.fileDigest,entries),undefined);
  const priorStore=JSON.stringify([...stored.docs.values()]),changedBody=structuredClone(entries);
  changedBody[index].result[0]='其他尚待核對的譯文';
  await assert.rejects(history.save({...input,body:changedBody,associationEvidence:bad},{generation:0,associationCurrent:()=>true}),TypeError);
  assert.equal(JSON.stringify([...stored.docs.values()]),priorStore);
  const overlapping=structuredClone(evidence);overlapping[0].whole.push({...overlapping[0].whole[0],targetSHA:'e'.repeat(64)});
  assert.equal(historyAssociationEvidence(overlapping,coverageDoc.fileDigest,entries),undefined);
  assert.ok(!JSON.stringify(saved.associationEvidence).includes(lookup.active[0].source));
  assert.ok(!JSON.stringify(saved.associationEvidence).includes(lookup.active[0].text));
  assert.deepEqual(readTranslationAssociationEvidence(coverageDoc,structuredClone(entries)),[]);
 }
 // A structurally identical caller object and changed target have no
 // original private approval; neither may create a group receipt.
 const copied={...lookup,active:lookup.active.map(a=>({...a,text:'其他譯文'}))};
 assert.equal(await sealTranslationAssociationPage({...args,approvedAssociations:copied,committedReadings:readings.map(r=>({...r}))}),true);
 assert.equal(readTranslationAssociationEvidence(coverageDoc,entries)[0].whole,undefined);
 assert.equal(await sealTranslationAssociationPage({...args,approvedAssociations:lookup,committedReadings:readings}),true);
 if(lookup.active.length){
  const fresh=(await selection()).reviewedCompleteAssociations,a=fresh.active[0];
  assert.equal(await sealTranslationAssociationPage({...args,approvedAssociations:fresh}),true);
  blocked=a.source;
  assert.ok(!(readTranslationAssociationEvidence(coverageDoc,entries)[0]?.whole??[]).some(g=>g.targetSHA===a.reading.targetSHA));
  blocked=null;
  assert.ok(!(readTranslationAssociationEvidence(coverageDoc,entries)[0]?.whole??[]).some(g=>g.targetSHA===a.reading.targetSHA));
 }
 // A restored body has no batch receipt. Current exact active targets
 // remain visible, whereas every already-held target must stay absent.
 const restored=makeCard(),restoredCard=await restored.reconstruct(job,body),restoredTargets=(restoredCard?.section.result??[]).map(H);
 for(const a of lookup.active)assert.ok(restoredTargets.includes(a.reading.targetSHA),'current restored association reproof');
 for(const g of wanted.filter(g=>!lookup.active.some(a=>a.reading.targetSHA===g.targetSHA)))assert.ok(!restoredTargets.includes(g.targetSHA),'restored held target must not fall back');
 if(lookup.active.length){
  const a=lookup.active[0];
  rawEntries=[{scope:'exact',source:a.source,translation:'其他'}];
  assert.equal(restoredCard.current(),false);
  const corrected=await makeCard().reconstruct(job,body);
  assert.ok(!(corrected?.section.result??[]).map(H).includes(a.reading.targetSHA),'raw active correction holds restored association');
  rawEntries=[];assert.equal(restoredCard.current(),false);
  const fresh=await makeCard().reconstruct(job,body);
  assert.ok((fresh?.section.result??[]).map(H).includes(a.reading.targetSHA));
 }
 assert.ok(s.units.every(u=>u.tr===null));assert.deepEqual(body.lines,body.result);
 if(lookup.active.length){
  const fresh=(await selection()).reviewedCompleteAssociations,one=fresh.active[0];assert.ok(one?.current());
  blocked=one.source;assert.equal(one.current(),false);blocked=null;assert.equal(one.current(),false);stats.negatives+=2;
  const foreign=prepareReviewedCompleteNativeAssociations({...coverageDoc,fileDigest:'f'.repeat(64)},index,{profile,scope,terms,current:()=>true,blocked:()=>false});assert.equal(foreign?.active.length??0,0);stats.negatives++;
  const stale=(await selection()).reviewedCompleteAssociations,f=stale.active[0],old=terms.get('chamber');
  assert.equal(await sealTranslationAssociationPage({...args,approvedAssociations:stale}),true);
  const stamped=readTranslationAssociationEvidence(coverageDoc,entries);assert.ok(stamped[0]?.whole?.length);
  assert.equal(liveWholeHistoryEvidenceCurrent(stamped,coverageDoc.fileDigest,entries),true);
  terms.set('chamber','其他');assert.equal(f.current(),false);assert.equal(liveWholeHistoryEvidenceCurrent(stamped,coverageDoc.fileDigest,entries),false);
  if(historyCustody){const {history,input,stored}=historyCustody,prior=JSON.stringify([...stored.docs.values()]);await assert.rejects(history.save({...input,associationEvidence:stamped},{generation:0,associationCurrent:()=>true}),TypeError);assert.equal(JSON.stringify([...stored.docs.values()]),prior);}
  if(old===undefined)terms.delete('chamber');else terms.set('chamber',old);
  assert.equal(f.current(),false);assert.equal(liveWholeHistoryEvidenceCurrent(stamped,coverageDoc.fileDigest,entries),false);stats.negatives+=2;
 }
 assert.equal(stats.provider,0);
 return stats;
}

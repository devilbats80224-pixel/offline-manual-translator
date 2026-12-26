// Exact source-only readback and actual app pre-provider/card seams. No
// inference, native painting, new corpus data or reusable artifact writes.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {bindNativeItemOwnershipDocument} from '../src/native-item-ownership.mjs';
import {nativeSemanticGroupsForPage,completeParagraphParts,completeParagraphSentences,compatibleReviewedParagraphTerms,prepareReviewedCompleteNativeAssociations,reviewedNativeCompleteGroupsForPage,reviewedNativeCompleteGroupTarget,reviewedShortStepTarget,translateNativeContinuedParagraph,commitContinuedParagraphReading,continuedParagraphReadingCurrent} from '../src/source-semantic-group.mjs';
import {detectDocumentProfile} from '../src/document-profile.mjs';
import {detectAutomaticMemoryScopeForDocument,captureAutomaticMemberMemory,serializeAutomaticMemory} from '../src/automatic-translation-memory.mjs';
import {parseGlossary,nativeParagraphMemberEstablished,splitLong,renderText} from '../src/core.mjs';
import {defaultTerms} from '../src/glossary.mjs';
import {maintenanceContext} from '../src/translation-quality.mjs';
import {applyCatalogFacts} from '../src/public-catalog.mjs';
import {deriveConsumableTerms} from '../src/document-consumables.mjs';
import {reviewedCorpusTerms} from '../src/verified-corpus-terms.mjs';
import {resolveScopedLexicalTerms} from '../src/scoped-lexical-resolution.mjs';
import {captureImageCoverageContext,captureDocumentSourceContext,pageSourceContextCurrent} from '../src/upload-coverage.mjs';
import {acceptsApprovedBrandText} from '../src/approved-consumable-brands.mjs';
import {acceptsApprovedEtchText} from '../src/etch-equipment-terms.mjs';
import {readPublicReconstructedPrimaryGroups,readReviewedCompleteNativeGroup,readReviewedCompleteNativeSingleton} from '../src/public-reconstructed-body-reading.mjs';
import {readPublicPrimaryBodyReading} from '../src/public-technical-phrases.mjs';
import {reviewedMemoryOverridePresent} from '../src/reviewed-memory-revalidation.mjs';
import {guardDomainSenseDraft} from '../src/domain-candidate-admission.mjs';
const H=x=>createHash('sha256').update(x).digest('hex'),app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');
const start=app.indexOf('async function paragraphDraft(u,lane)'),end=app.indexOf('async function resolveDraft(u,lane)',start);
const selectStart=app.indexOf('        const reviewedCompleteAssociations='),selectEnd=app.indexOf('        const paragraphMemory=',selectStart);
const cardStart=app.indexOf('async function reconstructedBodySection('),cardEnd=app.indexOf('function card(',cardStart);
assert.ok(start>0&&end>start&&selectStart>0&&selectEnd>selectStart&&cardStart>0&&cardEnd>cardStart);
const choose=new Function('bindings','const {syntheticPublic,__LITE__,alternatePageContext,scopeFor,j,coverageDoc,index,terms,batchContextCurrent,nativeSelectionEpoch,batchSelectionEpoch,logicalGroupSourceBlocked,prepareReviewedCompleteNativeAssociations,nativeSemanticGroupsForPage,completeParagraphParts,reviewedShortStepTarget,reviewedNativeSingletonGroupsForPage,reviewedNativeCompleteGroupsForPage}=bindings;'+app.slice(selectStart,selectEnd)+'return {reviewedCompleteAssociations,paragraphGroups};');
const run=new Function('bindings','const {paragraphByUnit,paragraphPromises,coverageRevision,j,signal,coverageDoc,index,s,automaticRevision,terms,batchTerms,batchSession,batchSessionState,paragraphMemory,paragraphMemoryStamp,captureAutomaticMemberMemory,serializeAutomaticMemory,pageSourceContextCurrent,alternatePageContext,paragraphBlocked,currentAutomaticHit,nativeParagraphMemberEstablished,splitLong,completeParagraphParts,completeParagraphSentences,translateNativeContinuedParagraph,maintenance,renderText,translateDraft,requestMeta,renderContext,acceptsApprovedEtchText,acceptsApprovedBrandText}=bindings;let automaticMemory=bindings.automaticMemory;'+app.slice(start,end)+'return paragraphDraft;');
import {reviewedNativeSingletonGroupsForPage} from '../src/source-semantic-group.mjs';
export async function verifyReviewedGroupAssociations(doc,pin,proof){
 const wanted=pin.groups.filter(g=>!g.beforeProvider&&!g.singletonBeforeProvider),stats={known:wanted.length,active:0,held:0,preprovider:0,provider:0,negatives:0,priorNoGroup:0,sourceContextHeld:0,currentTermConflict:0,wholeQualityHeld:0,currentContextHeld:0,memberProviderMiss:0};
 if(!wanted.length)return stats;
 const coverageDoc={...doc,renderComparison(){},nativeSourceItemAt:bindNativeItemOwnershipDocument(doc.sections,doc.fileDigest),publicReconstructedBodyReadingAt:p=>p===pin.page?proof:null};
 const index=pin.page-1,s=coverageDoc.sections[index],profile=detectDocumentProfile(coverageDoc.sections),scope=detectAutomaticMemoryScopeForDocument(coverageDoc,profile);
 const defaults=parseGlossary(defaultTerms(profile)),terms=resolveScopedLexicalTerms({defaults,current:defaults,catalogue:applyCatalogFacts(deriveConsumableTerms(coverageDoc.sections),coverageDoc.sections,[]),reviewed:reviewedCorpusTerms(coverageDoc.sections,doc.fileDigest),reviewedAuthoritative:true}).terms;
 const nativePageLines=s.units.map(u=>u.text),nativeDocumentLines=doc.sections.slice(0,2).flatMap(s=>s.units.map(u=>u.text)),adjacent=offset=>{const s=doc.sections[index+offset];return s?{page:s.p,lines:s.units.map(u=>u.text)}:null;};
 const renderContext={nativePageLines,nativeDocumentLines,nativeAdjacentPageLines:{prev:adjacent(-1),next:adjacent(1)},maintenanceContext:maintenanceContext(nativePageLines),documentMaintenanceContext:maintenanceContext(nativeDocumentLines),sourcePage:pin.page,documentScope:scope,documentDigest:doc.fileDigest,nativeDocumentRef:coverageDoc,nativeSectionRef:s,nativePageUnits:s.units,nativePageRotation:s.view.rotation,nativePageView:s.view};
 const revision=['current-reviewed-groups'],docSource=captureDocumentSourceContext(coverageDoc),alternatePageContext=captureImageCoverageContext(coverageDoc,pin.page,revision,docSource);assert.ok(alternatePageContext);
 let blocked=null,live=true;const logicalGroupSourceBlocked=source=>source===blocked,j={doc:coverageDoc,profile,automaticScope:scope,sessionContextualEntries:[]};
 const selection=()=>choose({syntheticPublic:false,__LITE__:false,alternatePageContext,scopeFor:()=>profile,j,coverageDoc,index,terms,batchContextCurrent:()=>live,nativeSelectionEpoch:1,batchSelectionEpoch:1,logicalGroupSourceBlocked,prepareReviewedCompleteNativeAssociations,nativeSemanticGroupsForPage,completeParagraphParts,reviewedShortStepTarget,reviewedNativeSingletonGroupsForPage,reviewedNativeCompleteGroupsForPage});
 const {reviewedCompleteAssociations:lookup,paragraphGroups}=selection();assert.ok(lookup);assert.equal(lookup.known.length,wanted.length);
 for(const h of lookup.held){const key={'source-context-held':'sourceContextHeld','current-term-conflict':'currentTermConflict','whole-quality-held':'wholeQualityHeld','current-context-held':'currentContextHeld'}[h.reason];assert.ok(key);stats[key]++;}
 const candidates=paragraphGroups.filter(g=>g.role==='native-reviewed-complete-reading');
 const memory=[],session=j.sessionContextualEntries;
 let rawEntries=[];
 const makeCard=()=>new Function('bindings','const {memoryPending,coverageRevision,termsFor,memoryScopeFor,fileCorrectionScope,scopeFor,sourceConflictFor,findScopedCorrection,corrections,guardDomainSenseDraft,readPublicReconstructedPrimaryGroups,readReviewedCompleteNativeGroup,readReviewedCompleteNativeSingleton,readPublicPrimaryBodyReading,continuedParagraphReadingCurrent,reviewedNativeCompleteGroupTarget,compatibleReviewedParagraphTerms,prepareReviewedCompleteNativeAssociations,reviewedMemoryOverridePresent,activePrivateEntriesFor,nativeSelectionEpoch}=bindings;'+app.slice(cardStart,cardEnd)+'return {reconstruct:reconstructedBodySection,paragraph:nativeParagraphSection,put:(body,associations,readings)=>{reviewedCompleteAssociationReadings.set(body,associations);nativeParagraphReadings.set(body,readings);}};')({memoryPending:false,coverageRevision:()=>revision,termsFor:()=>terms,memoryScopeFor:()=>scope,fileCorrectionScope:()=>'exact',scopeFor:()=>profile,sourceConflictFor:()=>false,findScopedCorrection:()=>null,corrections:[],guardDomainSenseDraft,readPublicReconstructedPrimaryGroups,readReviewedCompleteNativeGroup,readReviewedCompleteNativeSingleton,readPublicPrimaryBodyReading,continuedParagraphReadingCurrent,reviewedNativeCompleteGroupTarget,compatibleReviewedParagraphTerms,prepareReviewedCompleteNativeAssociations,reviewedMemoryOverridePresent,activePrivateEntriesFor:()=>rawEntries,nativeSelectionEpoch:1});
 const body={label:s.label,lines:s.units.map(u=>u.text),result:s.units.map(u=>u.orig),unresolved:s.units.map(()=>true)},job={...j,sections:[body]},readings=[];
 for(const g of wanted){
  const source=g.rows.map(r=>s.units[r.index].text).join(' ');assert.equal(H(source),g.sourceSHA);const reading=proof.readings.find(r=>r.sourceSHA===g.sourceSHA&&r.targetSHA===g.targetSHA);assert.ok(reading);
  const association=lookup.active.find(r=>r.reading===reading);if(!association){stats.held++;continue;}
  assert.ok(association.current());assert.equal(H(association.text),g.targetSHA);assert.ok(!association.paintAuthority&&!association.automaticStore);stats.active++;
  const native=candidates.find(r=>r.source===source&&r.members.length===g.rows.length&&r.members.every((m,i)=>m.ordinal===g.rows[i].index));
  if(!native)continue;
  const members=native.members.map(m=>s.units[m.ordinal]),map=new Map(members.map(u=>[u,{group:native,members,shortCurrent:()=>association.current()}]));
  // The actual ordinary/SOP paragraph seam independently rejects established
  // member paths and uses this whole source only when no provider is needed.
  let memberProviderMiss=0;const preflight=async(source,...args)=>{const hit=await nativeParagraphMemberEstablished(source,...args);if(!hit&&members.some(u=>u.text===source))memberProviderMiss++;return hit;};
  const draft=run({paragraphByUnit:map,paragraphPromises:new Map(),coverageRevision:()=>revision,j,signal:{aborted:false},coverageDoc,index,s,automaticRevision:revision.slice(),terms,batchTerms:JSON.stringify([...terms]),batchSession:session,batchSessionState:JSON.stringify(session),automaticMemory:memory,paragraphMemory:memory,paragraphMemoryStamp:serializeAutomaticMemory(memory),captureAutomaticMemberMemory,serializeAutomaticMemory,pageSourceContextCurrent,alternatePageContext,paragraphBlocked:()=>false,currentAutomaticHit:async()=>null,nativeParagraphMemberEstablished:preflight,splitLong,completeParagraphParts,completeParagraphSentences,translateNativeContinuedParagraph,maintenance:renderContext.maintenanceContext,renderText,translateDraft:()=>{stats.provider++;throw Error('reviewed association must not infer');},requestMeta:()=>null,renderContext,acceptsApprovedEtchText,acceptsApprovedBrandText});
  const result=[];for(const u of members)result.push(await draft(u,0));
  if(result.every(v=>v===undefined))continue;
  assert.ok(result.every(v=>v?.nativeParagraph===result[0].nativeParagraph&&v.a.untranslated&&v.u.tr===null));
  const v=result[0],whole=v.nativeParagraph;assert.equal(H(whole.text),g.targetSHA);assert.equal(whole.paintAuthority,false);assert.equal(whole.automaticMemory,false);
  assert.ok(commitContinuedParagraphReading(whole,coverageDoc,v.paragraphReadCurrent));assert.ok(continuedParagraphReadingCurrent(whole,coverageDoc));readings.push(whole);stats.preprovider++;stats.memberProviderMiss+=memberProviderMiss;
  // The original ordinary selector excluded this exact group and left all
  // members on the original independent fallback; never count a prior hit.
  const old=nativeSemanticGroupsForPage(coverageDoc,index,{includeReviewedShortSteps:true}).filter(g=>g.role==='native-continued-paragraph'&&completeParagraphParts(g.source)||g.role==='native-reviewed-short-step'&&reviewedShortStepTarget(g,coverageDoc,{profile,scope}));
  assert.ok(!old.some(g=>g.source===source&&g.members.length===members.length&&g.members.every((m,i)=>m.ordinal===native.members[i].ordinal)));stats.priorNoGroup++;
 }
 const view=makeCard();view.put(body,lookup,readings);const card=await view.reconstruct(job,body),paragraph=view.paragraph(job,body,{excludeSingleton:true});
 const visible=[...(card?.section.result??[]),...(paragraph?.section.result??[])].map(H);
 for(const a of lookup.active)assert.equal(visible.filter(x=>x===a.reading.targetSHA).length,1,'one exact current source reading; no duplicate per physical member');
 for(const g of wanted.filter(g=>!lookup.active.some(a=>a.reading.targetSHA===g.targetSHA)))assert.ok(!visible.includes(g.targetSHA),'incompatible current relation held');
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
  const fresh=selection().reviewedCompleteAssociations,one=fresh.active[0];assert.ok(one?.current());
  blocked=one.source;assert.equal(one.current(),false);blocked=null;assert.equal(one.current(),false);stats.negatives+=2;
  const foreign=prepareReviewedCompleteNativeAssociations({...coverageDoc,fileDigest:'f'.repeat(64)},index,{profile,scope,terms,current:()=>true,blocked:()=>false});assert.equal(foreign?.active.length??0,0);stats.negatives++;
  const f=selection().reviewedCompleteAssociations.active[0],old=terms.get('chamber');terms.set('chamber','其他');assert.equal(f.current(),false);if(old===undefined)terms.delete('chamber');else terms.set('chamber',old);assert.equal(f.current(),false);stats.negatives+=2;
 }
 assert.equal(stats.provider,0);
 return stats;
}

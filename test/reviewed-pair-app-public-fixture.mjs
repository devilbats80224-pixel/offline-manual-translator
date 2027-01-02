import currentContextSuccessors from '../src/reviewed-current-context-successors.json'with{type:'json'};
// Native-only fixed-source proof of the actual bundled application bridge.
// No browser, inference transport, protected output or manual upload.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile,lstat,realpath} from 'node:fs/promises';
import path from 'node:path';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {extractNativePdfPageText,readNativeSeedLegacyOwnerMap} from '../src/native-page-text.mjs';
import {parseGlossary,renderText} from '../src/core.mjs';
import historicalBackfill from '../src/verified-contextual-backfill.json' with {type:'json'};
import {projectRequiredTerminology} from '../src/required-chamber-terminology.mjs';
import acceptedPagePack from '../src/reviewed-accepted-page-associations.json' with {type:'json'};
import acceptedPositiveIndex from '../src/positive-approved-semantic-reference-index.json' with {type:'json'};
import {prepareAcceptedNativeBodyPage,readPositiveApprovedSense} from '../src/reviewed-accepted-page-associations.mjs';
import {defaultTerms} from '../src/glossary.mjs';
import {maintenanceContext} from '../src/translation-quality.mjs';
import {detectDocumentProfile} from '../src/document-profile.mjs';
import {detectAutomaticMemoryScope} from '../src/automatic-translation-memory.mjs';
import {detectDocumentChamber} from '../src/chamber-context.mjs';
import {cassetteFeedProcedureContext} from '../src/procedure-zh.mjs';
import {verifiedPublicSource} from '../src/verified-public-query.mjs';
import {deriveConsumableTerms,catalogConflict} from '../src/document-consumables.mjs';
import {applyCatalogFacts} from '../src/public-catalog.mjs';
import {reviewedCorpusTerms} from '../src/verified-corpus-terms.mjs';
import {resolveScopedLexicalTerms,scopedLexicalConflict} from '../src/scoped-lexical-resolution.mjs';
import {reviewedTargetFallbackPins} from '../src/reviewed-pair-reviewed-target-fallback-pins.mjs';
import {verifiedPriorTargetOccurrence} from '../src/reviewed-pair-reviewed-target-fallback.mjs';
import {contextualSemanticPageDigest} from '../src/semantic-contextual-review-contract.mjs';
import {captureReviewedPairDocument,lookupReviewedPairs,beginReviewedPairCommit} from '../src/reviewed-pair-index.mjs';
import {bundledApprovedCompletePins,approvedCompleteMultilineProof} from '../src/reviewed-pair-approved-complete-pins.mjs';
import {bundledOccurrenceSourcePins} from '../src/reviewed-pair-occurrence-source-pins.mjs';
import {exactJoinedOccurrenceAnchor} from '../scripts/reviewed-pair-occurrence-reproof.mjs';
import {bundledContextualLabelSourcePins} from '../src/reviewed-pair-contextual-label-source-pins.mjs';
import {bundledFinalFiniteSourcePins} from '../src/reviewed-pair-final-finite-source-pins.mjs';
import {bundledNavigationSourcePins} from '../src/reviewed-pair-navigation-source-pins.mjs';
import {currentReviewedLexicalTargetSHA,proveCurrentReviewedLexicalTarget} from '../src/reviewed-current-lexical-target.mjs';
import {bundledEquipmentNounSourcePins} from '../src/reviewed-pair-equipment-noun-source-pins.mjs';
import {bundledRecoveryTimeSourcePins} from '../src/reviewed-pair-recovery-time-source-pins.mjs';
import {bundledClosedLabelSourcePins} from '../src/reviewed-pair-closed-label-source-pins.mjs';
import {nativeItems,exactSourceAnchor} from '../scripts/reviewed-pair-source-reproof.mjs';
import {bundledResidualSourcePins} from '../src/reviewed-pair-bulk-residual-pins.mjs';
import {bundledBulkSourcePins} from '../src/reviewed-pair-bulk-source-pins.mjs';
import {bundledReviewedPairIndex,bundledReviewedPairSourcePins} from '../src/reviewed-pair-bundled.mjs';
import {prepareContextBatchPage,contextBatchDraft,prepareReviewedConflictAssociation,beginReviewedConflictAssociationCommit} from '../src/reviewed-pair-app-bridge.mjs';
import {resolveSourceConflictDraft} from '../src/source-conflict-reading.mjs';
import {resolvedRpsEdition,verifyResolvedRpsContext} from './current-rps-resolved-context-fixture.mjs';
import {makeDocumentHistory} from '../src/document-history.mjs';
import {captureImageCoverageContext,captureDocumentSourceContext} from '../src/upload-coverage.mjs';
import {bindNativeItemOwnershipDocument} from '../src/native-item-ownership.mjs';
import {installVerifiedContextualBackfill} from '../src/verified-contextual-backfill.mjs';
import {lookupVerifiedContextualMemory} from '../src/verified-contextual-memory.mjs';
import {readAutomaticMemory,serializeAutomaticMemory} from '../src/automatic-translation-memory.mjs';
import {createDurableMemory} from '../src/local-durable-memory.mjs';
import {sealTranslationAssociationPage,readTranslationAssociationEvidence,translationAssociationProposalCurrent,historyAssociationEvidence,liveWholeHistoryEvidenceCurrent} from '../src/translation-time-association.mjs';
import {verifyReviewedNativeParagraphSource} from './reviewed-native-paragraph-source-fixture.mjs';
import {reviewedNativeParagraphPins} from '../src/reviewed-native-paragraph-pins.mjs';
const H=x=>createHash('sha256').update(x).digest('hex'),J=x=>H(JSON.stringify(x));
// Only prose can move from a historical deterministic route to independently
// authenticated current native source-only text. Typed labels/roles retain
// their own distinct authority gates.
export function historicalSourceOnlyProseState(r){return ['verified-relation','context-verified-relation'].includes(r?.state)||r?.state==='page-local-context-verified'&&r.role==='complete-native-prose';}
export function selectReviewedPairFixtureOwnerGraph(section,records){
 const matches=s=>records.every(r=>s.units[r.ordinal-1]&&H(s.units[r.ordinal-1].orig)===r.sourceSHA);
 if(matches(section))return {section,legacy:null};
 const legacy=readNativeSeedLegacyOwnerMap(section);
 assert.ok(records.length&&legacy?.current()&&matches(legacy.legacy),'reviewed catalogue must match exact current or parser-authenticated historical owner graph');
 return {section:legacy.legacy,legacy};
}
// Historical V3 review binds the entire page, not only the selected row.
// Exact parser-authenticated old page proof may be needed even when the
// selected original ordinal remains unchanged in the current graph.
export async function selectReviewedPairFixturePageGraph(section,records,pageDigests=[]){
 const selected=selectReviewedPairFixtureOwnerGraph(section,records);
 if(!pageDigests.length)return selected;
 const digest=await contextualSemanticPageDigest(selected.section);
 if(pageDigests.every(h=>h===digest))return selected;
 const legacy=readNativeSeedLegacyOwnerMap(section);
 assert.ok(legacy?.current()&&records.every(r=>legacy.legacy.units[r.ordinal-1]&&H(legacy.legacy.units[r.ordinal-1].orig)===r.sourceSHA),'historical review requires a parser-authenticated page graph');
 const oldDigest=await contextualSemanticPageDigest(legacy.legacy);
 assert.ok(legacy.current()&&pageDigests.every(h=>h===oldDigest),'historical V3 page digest must match the actual original owner graph');
 return {section:legacy.legacy,legacy};
}
export async function verifyReviewedConflictRelation({app,index,doc,section,unit,record,terms,context,conflict,conflicts,commitPair}){
 const ordinal=record.ordinal-1,source=unit.orig;assert.equal(H(source),record.sourceSHA);
 let provider=0,live=true,blocked=false,overrideConflict=false;
 const begin=app.indexOf('          if(conflict){\n            const held=knownPrivateHold(u);'),end=app.indexOf('          const technical=publicTechnicalPhraseReading(publicTechnical,u);',begin);
 assert.ok(begin>=0&&end>begin);
 const j={doc,profile:record.profile},jobs=[j],actualConflict=new Function('b',
  'const {conflict,u,knownPrivateHold,readPrintedConflict,catalog,terms,translateDraft,lane,requestMeta,renderContext,syntheticPublic,alternatePageContext,scopeFor,j,batchOwnerOverridden,prepareReviewedConflictAssociation,batchIndex,coverageDoc,batchCurrent,nativeSelectionEpoch,batchSelectionEpoch,jobs,batchContextCurrent,sourceConflictFor,fullSopOffline}=b;return(async()=>{'+app.slice(begin,end)+'})();');
 const resolved=await actualConflict({conflict:conflict(),u:unit,knownPrivateHold:()=>null,readPrintedConflict:(s,_catalog,t,translate,c)=>resolveSourceConflictDraft(s,t,conflicts,translate,c),
  catalog:null,terms,translateDraft:()=>{provider++;throw Error('Exact reviewed conflict must not infer');},lane:0,requestMeta:()=>null,renderContext:context,
  syntheticPublic:false,alternatePageContext:true,scopeFor:()=>record.profile,j,batchOwnerOverridden:()=>blocked,prepareReviewedConflictAssociation,batchIndex:index,coverageDoc:doc,
  batchCurrent:()=>live,nativeSelectionEpoch:1,batchSelectionEpoch:1,jobs,batchContextCurrent:()=>live,sourceConflictFor:()=>overrideConflict?null:conflict(),fullSopOffline:true});
 const draft=resolved.a,relation=resolved.reviewedConflictAssociation;
 if(draft.untranslated||draft.verifiedProcedure!==true||H(draft.text)!==record.targetSHA)return {active:0,provider};
 assert.equal(provider,0);assert.equal(draft.review,true);assert.equal(draft.sourceConflict,true);
 const args={doc,unit,draft,terms,context,current:()=>live,committedCurrent:()=>live,blocked:()=>blocked,conflict:()=>overrideConflict?null:conflict()};
 assert.ok(relation?.current());assert.equal(H(relation.receipt.text),record.targetSHA);
 assert.equal(await prepareReviewedConflictAssociation(index,{...args,draft:{...draft,text:'其他譯文'}}),null);
 assert.equal(await prepareReviewedConflictAssociation(index,{...args,blocked:()=>true}),null);
 assert.equal(await prepareReviewedConflictAssociation(index,{...args,conflict:()=>null}),null);
 const overrideTerms=new Map(terms);Object.defineProperty(overrideTerms,'userKeys',{value:new Set([source.split(/\s+/u).find(s=>/[A-Za-z]/u.test(s)).toLowerCase()])});
 assert.equal(await prepareReviewedConflictAssociation(index,{...args,terms:overrideTerms}),null);
 const rev=['reviewed-conflict'],token=captureImageCoverageContext(doc,section.p,rev),entry={label:section.label,lines:section.units.map(u=>u.orig),result:section.units.map(u=>u===unit?draft.text:u.orig),review:true},old=unit.tr,rows=[];
 if(!commitPair){
  const start=app.indexOf('          const pairCommit=associationToken'),end=app.indexOf('          if(draft.sourceFilenameFooter)',start),rowStart=app.indexOf('           const committedPair=disposition==='),rowEnd=app.indexOf('\n          }',rowStart);
  commitPair=new Function('associationToken','syntheticPublic','reviewedPairReceipt','associationDoc','u','a','evidence','beginReviewedPairCommit','placed','associationRows','disposition','reviewedConflictAssociation','beginReviewedConflictAssociationCommit','immediateOwnerReceipt',app.slice(start,end)+'if(placed){u.put(a.text);pairPlaced=true;}'+app.slice(rowStart,rowEnd));
 }
 try{
  commitPair(token,false,null,doc,unit,draft,{},beginReviewedPairCommit,false,rows,'existing-reviewed-conflict-context',relation,beginReviewedConflictAssociationCommit);
  assert.ok(rows[0]?.proofCurrent());assert.equal(rows[0].disposition,'existing-reviewed-conflict-context');assert.equal(unit.tr,old);
  const all=section.units.map(u=>Object.freeze(u===unit?rows[0]:{unit:u,source:u.orig,target:u.orig,disposition:'untranslated'})),entries=doc.sections.map(s=>s===section?entry:{label:s.label,lines:s.units.map(u=>u.orig),result:s.units.map(u=>u.orig)});
  assert.equal(await sealTranslationAssociationPage({doc,section,entry,rows:all,token,revision:rev,readRevision:()=>rev,current:()=>true,verify:()=>false}),true);
  const forgedEntry={...entry},forged=all.map((r,i)=>i===ordinal?Object.freeze({...r,proofCurrent:()=>true}):r);
  assert.equal(await sealTranslationAssociationPage({doc,section,entry:forgedEntry,rows:forged,token,revision:rev,readRevision:()=>rev,current:()=>true,verify:()=>false}),true);
  assert.equal(readTranslationAssociationEvidence(doc,entries.map(e=>e===entry?forgedEntry:e))[0].rows[ordinal].state,'target-reproof-held');
  const replayed={...entry};assert.equal(await sealTranslationAssociationPage({doc,section,entry:replayed,rows:all,token,revision:rev,readRevision:()=>rev,current:()=>true,verify:()=>false}),true);
  assert.equal(readTranslationAssociationEvidence(doc,entries.map(e=>e===entry?replayed:e))[0].rows[ordinal].state,'target-reproof-held');
  const evidence=readTranslationAssociationEvidence(doc,entries);assert.equal(evidence[0].rows[ordinal].state,'existing-reviewed-conflict-context');assert.equal(evidence[0].rows[ordinal].targetSHA,record.targetSHA);
  assert.equal(liveWholeHistoryEvidenceCurrent(evidence,doc.fileDigest,entries),true);
  assert.equal(liveWholeHistoryEvidenceCurrent(structuredClone(evidence),doc.fileDigest,entries),false);
  assert.equal(translationAssociationProposalCurrent({doc,entry,page:section.p,ordinal,source,target:draft.text}),false);
  const stores={docs:new Map(),meta:new Map()},history=makeDocumentHistory(async(_mode,fn)=>fn({get:(s,k)=>structuredClone(stores[s].get(k)),all:s=>[...stores[s].values()].map(v=>structuredClone(v)),put:(s,k,v)=>stores[s].set(k,structuredClone(v))}));
  const identity={key:H('reviewed-conflict-'+section.p),fileDigest:doc.fileDigest,recipe:H('source-role receipt')};
  const input={...identity,name:'synthetic-history.pdf',type:'pdf',completed:true,status:'draft',body:entries,associationEvidence:evidence};
  assert.equal((await history.save(input,{generation:0,associationCurrent:()=>true})).saved,true);
  assert.deepEqual((await history.get(identity)).record.associationEvidence,evidence);
  const savedBytes=JSON.stringify([...stores.docs.values()]);
  await assert.rejects(history.save({...input,associationEvidence:structuredClone(evidence)},{generation:0,associationCurrent:()=>true}),TypeError);
  assert.equal(JSON.stringify([...stores.docs.values()]),savedBytes);
  overrideConflict=true;assert.equal(rows[0].proofCurrent(),false);assert.equal(liveWholeHistoryEvidenceCurrent(evidence,doc.fileDigest,entries),false);
  overrideConflict=false;assert.equal(rows[0].proofCurrent(),false);
  await assert.rejects(history.save(input,{generation:0,associationCurrent:()=>true}),TypeError);assert.equal(JSON.stringify([...stores.docs.values()]),savedBytes);
 }finally{if(unit.tr!==old)unit.put(old);}
 return {active:1,provider,review:true,automaticStore:false,paintAuthority:false};
}
export async function verifyCornellRegroupedApprovedNote({r,doc,u,receipt}){
     const {approvedCompleteContextAlias}=await import('../src/reviewed-approved-native-context-alias.mjs');
     const currentHash='70479f0aadea15f45aa5bf96d5b68dbdab5cd067a417fb0d194d23d92895e494';
     assert.equal(receipt.contextSHA,currentHash);assert.equal(receipt.text,r.target);assert.ok(receipt.current());
     assert.ok(/^Important:/iu.test(u.orig)&&/substrates?/iu.test(u.orig)&&/Focus\/Dose Matrix/u.test(u.orig)&&/Exposure Array/u.test(u.orig));
     assert.ok(receipt.text.includes('測試所用的基板必須與產品基板相同')&&receipt.text.includes('實際元件製程')&&receipt.text.includes('解析度測試圖樣光罩')&&receipt.text.includes('受測層實際要使用的光罩'));
     const proof=await approvedCompleteContextAlias(r,doc,u,currentHash);assert.ok(proof?.current());
     assert.equal(await approvedCompleteContextAlias(r,doc,u,'0'.repeat(64)),null);
     assert.equal(await approvedCompleteContextAlias({...r,targetSHA:'0'.repeat(64)},doc,u,currentHash),null);
     assert.equal(await approvedCompleteContextAlias(r,{...doc,fileDigest:'0'.repeat(64)},u,currentHash),null);
     const cloned={...doc,sections:doc.sections.map(s=>({...s,units:s.units.map(v=>({...v,boxes:v.boxes.map(b=>({...b}))}))}))};
     assert.equal(await approvedCompleteContextAlias(r,cloned,cloned.sections[11].units[0],currentHash),null);
     const earlier=doc.sections[10],unitsBefore=earlier.units;
     try{earlier.units=unitsBefore.slice();earlier.units[earlier.units.length-1]={...unitsBefore.at(-1)};assert.equal(proof.current(),false);}finally{earlier.units=unitsBefore;}
     assert.equal(proof.current(),false);
     // The parser's legacy lease is sticky by design; use the alias proof
     // without mutating the live fixture's native owner graph elsewhere.
}
export async function verifyReviewedPairAppPublicFixture(root,{occurrenceOnly=false,precisionOnly=false,closedOnly=false,newOnly=false,recoveryOnly=false,equipmentOnly=false,navigationOnly=false,finalFiniteOnly=false,contextualLabelOnly=false,approvedCompleteOnly=false}={}){
 const manifest=await readFile(path.join(root,'manifest.json'));
 assert.equal(H(manifest),'18712042fed9d8f5d6cf903f365b2892f6be934f14910747b55de0e0e0e498a5');
 const registry=JSON.parse(manifest).rows,fixtureRoot=await realpath(path.join(root,'fixtures')),allPins=bundledReviewedPairSourcePins(),priorPins=allPins.filter(r=>!approvedCompleteMultilineProof(r)),pins=approvedCompleteOnly?bundledApprovedCompletePins.filter(r=>!approvedCompleteMultilineProof(r)):contextualLabelOnly?bundledContextualLabelSourcePins:finalFiniteOnly?bundledFinalFiniteSourcePins:navigationOnly?bundledNavigationSourcePins:equipmentOnly?bundledEquipmentNounSourcePins:recoveryOnly?bundledRecoveryTimeSourcePins:newOnly?[...bundledOccurrenceSourcePins,...bundledClosedLabelSourcePins,...bundledRecoveryTimeSourcePins,...bundledEquipmentNounSourcePins,...bundledNavigationSourcePins,...bundledFinalFiniteSourcePins,...bundledContextualLabelSourcePins]:closedOnly?bundledClosedLabelSourcePins:precisionOnly?bundledOccurrenceSourcePins.slice(55):occurrenceOnly?bundledOccurrenceSourcePins:priorPins,index=await bundledReviewedPairIndex();
 assert.ok(index);assert.equal(allPins.length,1971);assert.equal(priorPins.length,1967);assert.equal(index.records,allPins.length);assert.equal(index.held,0);
 const fallbackKeys=new Set(reviewedTargetFallbackPins.map(r=>r.key)),fallbackFields=['edition','page','ordinal','sourceSHA','targetSHA','target','sourceNativeSHA','sourceGeometrySHA','nativeAnchorSHA','contextSHA','profile','scope','role','state','reviewEvidenceSHA'];
 const isFallback=r=>fallbackKeys.has(J(fallbackFields.map(k=>r[k])));
 let fallbackHits=0,fallbackNegative=0,reviewedConflictContextHits=0;const fallbackModes={ordinary:0,sop:0};
 let reviewedWholeParagraphs=null,resolvedRpsContext=null;
 let pages=0,hits=0,exactSourceOnlyHits=0,exactSourceOnlyBulk=0,exactSourceOnlyResidual=0,exactSourceOnlyRevised=0,held=0,negatives=0,novel=0,bulkHits=0,residualHits=0,occurrenceHits=0,closedHits=0,recoveryHits=0,equipmentHits=0,navigationHits=0,finalFiniteHits=0,contextualLabelHits=0;
 const acceptedOrigins=new Map();assert.equal(acceptedPositiveIndex.associationLedgerSHA,acceptedPagePack.ledgerSHA);
 for(const pair of acceptedPagePack.pairs)for(const origin of pair.origins)if(origin.kind==='body'){const key=[origin.edition,origin.page,pair.sourceSHA].join(':'),existing=acceptedOrigins.get(key)??[];existing.push({pair,origin});acceptedOrigins.set(key,existing);}
 const currentApprovedSourceOnly=new Set(),approvedComplete=new Set(bundledApprovedCompletePins),approvedCompleteModeHits={ordinary:0,sop:0};let approvedCompleteHits=0,approvedSourceOnlyHits=0,approvedCompleteNegatives=0,newApprovedNegatives=0;
 const contextualLabel=new Set(bundledContextualLabelSourcePins),contextualLabelRoles=new Set(),contextualLabelModeHits={ordinary:0,sop:0};
 const finalFinite=new Set(bundledFinalFiniteSourcePins),finalFiniteRoles=new Set(),finalFiniteModeHits={ordinary:0,sop:0};
 const navigation=new Set(bundledNavigationSourcePins),navigationRoles=new Set(),navigationModeHits={ordinary:0,sop:0};
 const equipment=new Set(bundledEquipmentNounSourcePins),equipmentRoles=new Set(),equipmentModeHits={ordinary:0,sop:0};
 const recovery=new Set(bundledRecoveryTimeSourcePins),recoveryRoles=new Set(),recoveryModeHits={ordinary:0,sop:0};
 const closed=new Set(bundledClosedLabelSourcePins),closedRoles=new Set(),closedModeHits={ordinary:0,sop:0};
 const occurrence=new Set(bundledOccurrenceSourcePins),occurrenceStates=new Set(),occurrenceModeHits={ordinary:0,sop:0};
 const residual=new Set(bundledResidualSourcePins),residualStates=new Set(),residualModeHits={ordinary:0,sop:0};
 const bulk=new Set(bundledBulkSourcePins),bulkStates=new Set(),bulkModeHits={ordinary:0,sop:0};
 const newStates=new Set(),modeHits={ordinary:0,sop:0};
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),start=app.indexOf('const batchDraft=(u,canonical=null)=>'),end=app.indexOf('const syntheticRows=',start);
 const fallbackStart=app.indexOf('if(!abrasiveBath&&!nativeObjective&&remembered===null&&!lexicalLabel&&builtinText===null&&autoHit===null&&!controlledDraft&&!panelLabel){'),fallbackEnd=app.indexOf('let a=abrasiveBath',fallbackStart);
 assert.ok(start>=0&&end>start&&fallbackStart>=0&&fallbackEnd>fallbackStart);
 const invoke=new Function('batchReadings','batchOverridden','contextBatchDraft','u','provider',
  'const abrasiveBath=null,nativeObjective=null,remembered=null,lexicalLabel=null,builtinText=null,autoHit=null,controlledDraft=null,panelLabel=null;'+app.slice(start,end)+app.slice(fallbackStart,fallbackEnd)+'return provider();');
 // Actual app begin and row-observation handoff, with original native
 // unit.put only when the existing layout path would allow it.
 const commitStart=app.indexOf('          const pairCommit=associationToken'),commitEnd=app.indexOf('          if(draft.sourceFilenameFooter)',commitStart),rowStart=app.indexOf('           const committedPair=disposition==='),rowEnd=app.indexOf('\n          }',rowStart);
 assert.ok(commitStart>0&&commitEnd>commitStart&&rowStart>commitEnd&&rowEnd>rowStart);
 const commitPair=new Function('associationToken','syntheticPublic','reviewedPairReceipt','associationDoc','u','a','evidence','beginReviewedPairCommit','placed','associationRows','disposition','reviewedConflictAssociation','beginReviewedConflictAssociationCommit','immediateOwnerReceipt',
  'const priorSeedReceipt=null;'+app.slice(commitStart,commitEnd)+'if(placed){u.put(a.text);pairPlaced=true;}'+app.slice(rowStart,rowEnd));
 let committedContextRows=0,oldPlacementHeld=0,commitNegatives=0,fallbackCommitObserved=0,reloadedLookup=0,durableContextRows=0,durableContextDocuments=0,durableContextPages=0,durableSameCallbackNegative=0,durableCrossCallbackNegative=0,durablePostPutNegative=0;
 const newEvidence=new Set(['8a2dd9720cf6662450b0b39cda6f1e70be944d013356c28760f9b13c9ab44aae','7e039ad183e378946c5d3e1c219284d57a6f09bfe64e0f12da7636d4de5c34da']);
 let historicalContextualBackfill=0,legacyOwnerMapped=0,legacyOwnerHeld=0,currentMappedAssociationHits=0,currentMappedAssociationHeld=0;
 for(const edition of new Set(pins.map(r=>r.edition))){
  const m=registry.find(r=>r.sha256===edition);
  assert.ok(m&&/^[a-z0-9-]+$/.test(m.id));const p=path.join(fixtureRoot,m.id+'.pdf');
  assert.equal(await realpath(p),p);const st=await lstat(p);assert.ok(st.isFile()&&!st.isSymbolicLink());
  const bytes=await readFile(p);assert.equal(bytes.length,m.bytes);assert.equal(H(bytes),edition);
  const task=getDocument({data:new Uint8Array(bytes),isEvalSupported:false,disableFontFace:true,useSystemFonts:false,verbosity:VerbosityLevel.ERRORS});
  const sections=[],currentSections=[],currentLegacyMaps=new Map(),occurrenceNative=new Map();
  try{const pdf=await task.promise;assert.equal(pdf.numPages,m.pages);
   for(let page=1;page<=pdf.numPages;page++){
    const pg=await pdf.getPage(page),raw=await pg.getTextContent(),{section}=await extractNativePdfPageText({pg,raw,view:pg.getViewport({scale:1}),p:page,OPS});currentSections.push(section);
    // The existing catalogue is a prior exact native-owner edition, not
    // permission to index the same ordinal after source normalization
    // legitimately joined neighboring prose. Recover only the parser's
    // authentic historic owner graph; retain full historical fixture scope.
    const pagePins=pins.filter(r=>r.edition===edition&&r.page===page),pageDigests=pagePins.filter(isFallback).map(r=>reviewedTargetFallbackPins.find(p=>p.key===J(fallbackFields.map(k=>r[k]))).pageSHA);
    const selected=await selectReviewedPairFixturePageGraph(section,pagePins,pageDigests);if(selected.legacy)currentLegacyMaps.set(page,selected.legacy);sections.push(selected.section);pages++;
    if([...pins.filter(r=>currentReviewedLexicalTargetSHA(r)),...bundledApprovedCompletePins,...bundledOccurrenceSourcePins,...bundledClosedLabelSourcePins,...bundledRecoveryTimeSourcePins,...bundledEquipmentNounSourcePins,...bundledNavigationSourcePins,...bundledFinalFiniteSourcePins,...bundledContextualLabelSourcePins].some(r=>r.edition===edition&&r.page===page)){const items=nativeItems(raw,pg.getViewport({scale:2}));occurrenceNative.set(page,{items,native:J(items),geometry:J([pg.view,pg.rotate])});}
   }
  }finally{await task.destroy();}
  const doc={fileDigest:edition,sections,renderComparison(){},nativeSourceItemAt:bindNativeItemOwnershipDocument(sections,edition)},profile=detectDocumentProfile(sections),scope=detectAutomaticMemoryScope(sections);
  // Current page/source is separately proved; historical records never
  // count as current hits just because their exact old receipt still works.
  const currentDoc={...doc,sections:currentSections,nativeSourceItemAt:bindNativeItemOwnershipDocument(currentSections,edition)};
  if(edition===resolvedRpsEdition&&[3,4,5].every(page=>pins.some(r=>r.edition===edition&&r.page===page&&isFallback(r))))resolvedRpsContext=await verifyResolvedRpsContext({edition,sections:currentSections});
  // The historical physical source projection is still validated below.
  // Independently prove all current contextual target successors on the
  // actual current parser-owned source graph, using the same initial reads.
  const currentSuccessorPins=pins.filter(r=>r.edition===edition&&currentContextSuccessors.some(q=>q.recordSHA===J(r)));
  if(currentSuccessorPins.length){
   const currentProfile=detectDocumentProfile(currentSections),currentScope=detectAutomaticMemoryScope(currentSections),currentDocumentLines=currentSections.slice(0,2).flatMap(s=>s.units.map(u=>u.orig)),currentTerms=parseGlossary(defaultTerms(currentProfile));
   for(const page of new Set(currentSuccessorPins.map(r=>r.page))){
    const currentSection=currentSections[page-1],currentUnits=currentSection.units,currentLines=currentUnits.map(u=>u.orig),adjacent=offset=>{const part=currentSections[page-1+offset];return part?{page:part.p,lines:part.units.map(u=>u.orig)}:null;};
    const context={nativePageLines:currentLines,nativeAdjacentPageLines:{prev:adjacent(-1),next:adjacent(1)},chamberScope:currentProfile==='fab'?detectDocumentChamber(currentSections,currentProfile)?.scope??null:null,cassetteFeedContext:cassetteFeedProcedureContext(currentSections,verifiedPublicSource(edition)),documentDigest:edition,sourcePage:page,nativeDocumentRef:currentDoc,nativeSectionRef:currentSection,nativePageUnits:currentUnits,nativePageRotation:currentSection.view.rotation,nativePageView:currentSection.view,nativeDocumentLines:currentDocumentLines,maintenanceContext:maintenanceContext(currentLines),documentMaintenanceContext:maintenanceContext(currentDocumentLines),documentScope:currentScope};
    const selected=currentSuccessorPins.filter(r=>r.page===page),receipts=await prepareContextBatchPage(index,{doc:currentDoc,units:selected.map(r=>currentUnits[r.ordinal-1]),current:()=>true,terms:currentTerms,context,overridden:()=>false});
    for(const r of selected){const successor=currentContextSuccessors.find(q=>q.recordSHA===J(r)),u=currentUnits[r.ordinal-1],receipt=receipts.get(u);
     assert.equal(H(u.orig),r.sourceSHA);assert.ok(receipt?.current(),'exact current context successor '+edition.slice(0,8)+':'+page+':'+r.ordinal);assert.equal(receipt.contextSHA,successor.contextSHA);assert.equal(H(receipt.text),successor.targetSHA);assert.equal(receipt.priorTargetSHA,r.targetSHA);assert.equal(receipt.automaticStore,false);assert.equal(receipt.paintAuthority,false);
    }
   }
  }
  if(reviewedNativeParagraphPins.some(p=>p.edition===edition))reviewedWholeParagraphs=await verifyReviewedNativeParagraphSource(currentDoc,app,bytes);
  for(const [page,mapping] of currentLegacyMaps){
   const currentSection=currentSections[page-1],oldSection=sections[page-1];
   const currentUnits=currentSection.units,currentLines=currentUnits.map(u=>u.orig),currentProfile=detectDocumentProfile(currentSections),currentScope=detectAutomaticMemoryScope(currentSections),currentDocumentLines=currentSections.slice(0,2).flatMap(s=>s.units.map(u=>u.orig)),currentDefaults=parseGlossary(defaultTerms(currentProfile));
   const actualCatalogue=applyCatalogFacts(deriveConsumableTerms(currentSections),currentSections,[]),actualTerms=resolveScopedLexicalTerms({defaults:currentDefaults,current:currentDefaults,catalogue:actualCatalogue,reviewed:reviewedCorpusTerms(currentSections,edition),reviewedAuthoritative:!!verifiedPublicSource(edition)});
   const adjacent=offset=>{const part=currentSections[page-1+offset];return part?{page:part.p,lines:part.units.map(u=>u.orig)}:null;};
   const currentContext={nativePageLines:currentLines,nativeAdjacentPageLines:{prev:adjacent(-1),next:adjacent(1)},chamberScope:currentProfile==='fab'?detectDocumentChamber(currentSections,currentProfile)?.scope??null:null,cassetteFeedContext:cassetteFeedProcedureContext(currentSections,verifiedPublicSource(edition)),documentDigest:edition,sourcePage:page,nativeDocumentRef:currentDoc,nativeSectionRef:currentSection,nativePageUnits:currentUnits,nativePageRotation:currentSection.view?.rotation,nativePageView:currentSection.view,nativeDocumentLines:currentDocumentLines,maintenanceContext:maintenanceContext(currentLines),documentMaintenanceContext:maintenanceContext(currentDocumentLines),documentScope:currentScope};
   const currentReceipts=await prepareContextBatchPage(index,{doc:currentDoc,units:currentUnits,current:()=>mapping.current(),terms:actualTerms.terms,context:currentContext,overridden:u=>Boolean(catalogConflict(u.text,actualCatalogue)??scopedLexicalConflict(u.text,actualTerms))});
   for(const [u,receipt] of currentReceipts){assert.ok(currentUnits.includes(u)&&receipt.unit===u&&receipt.current());assert.equal(receipt.sourceSHA,H(u.orig));assert.equal(receipt.targetSHA,H(receipt.text));assert.equal(receipt.automaticStore,false);assert.equal(receipt.paintAuthority,false);}

   for(const r of pins.filter(r=>r.edition===edition&&r.page===page)){
    const old=oldSection.units[r.ordinal-1];assert.ok(old,'historical exact owner exists '+edition.slice(0,8)+':'+page+':'+r.ordinal);assert.equal(H(old.orig),r.sourceSHA);
    const mapped=mapping.map([r.ordinal-1]);
    if(mapped){const fresh=currentSection.units[mapped[0]];assert.ok(fresh&&fresh!==old&&mapping.current());assert.equal(H(fresh.orig),r.sourceSHA);assert.deepEqual(fresh.boxes.map(({x,y,w,h})=>[x,y,w,h]),old.boxes.map(({x,y,w,h})=>[x,y,w,h]));legacyOwnerMapped++;
     const receipt=currentReceipts.get(fresh),target=currentReviewedLexicalTargetSHA(r)??r.targetSHA;
     if(receipt?.current()&&receipt.contextSHA===r.contextSHA&&receipt.targetSHA===target)currentMappedAssociationHits++;
     else currentMappedAssociationHeld++; // Changed current context/role is never inferred from the old physical position.
    }
    else {const token=captureReviewedPairDocument(currentDoc,{current:()=>mapping.current()});assert.ok(token);assert.equal(await lookupReviewedPairs(index,token,[old],{verifyRelation:async()=>null}),null,'merged legacy owner is not a current document member');legacyOwnerHeld++;}
   }
  }
  const terms=parseGlossary(defaultTerms(profile)),documentLines=sections.slice(0,2).flatMap(s=>s.units.map(u=>u.orig));
  const approvedCatalogue=pins.some(r=>r.edition===edition&&(approvedComplete.has(r)||isFallback(r)))?applyCatalogFacts(deriveConsumableTerms(sections),sections,[]):null;
  const currentApprovedTerms=approvedCatalogue?resolveScopedLexicalTerms({defaults:terms,current:terms,catalogue:approvedCatalogue,reviewed:reviewedCorpusTerms(sections,edition),reviewedAuthoritative:!!verifiedPublicSource(edition)}):null;
  const chamberScope=profile==='fab'?detectDocumentChamber(sections,profile)?.scope??null:null,cassetteFeedContext=cassetteFeedProcedureContext(sections,verifiedPublicSource(edition));
  const durableEntries=sections.map(s=>({label:s.label,lines:s.units.map(u=>u.orig),result:s.units.map(u=>u.orig)})),durablePublished=[],durableProofRows=[];let durableLive=true,durableMutation=null;
  for(const page of new Set(pins.filter(r=>r.edition===edition).map(r=>r.page))){
   const records=pins.filter(r=>r.edition===edition&&r.page===page),section=sections[page-1],units=section.units,lines=units.map(u=>u.orig);
   const adjacent=offset=>{const part=sections[page-1+offset];return part?{page:part.p,lines:part.units.map(u=>u.orig)}:null;};
   const context={nativePageLines:lines,nativeAdjacentPageLines:{prev:adjacent(-1),next:adjacent(1)},chamberScope,cassetteFeedContext,documentDigest:edition,sourcePage:page,nativeDocumentRef:doc,nativeSectionRef:section,nativePageUnits:units,nativePageRotation:section.view?.rotation,nativePageView:section.view,nativeDocumentLines:documentLines,maintenanceContext:maintenanceContext(lines),documentMaintenanceContext:maintenanceContext(documentLines),documentScope:scope};
   const args={doc,units,current:()=>true,terms,context,overridden:()=>false},receipts=await prepareContextBatchPage(index,args);
   // Reuse this already-opened exact original, never another extraction.
   // The existing 421-row historical seed must cold-read the selected MIT
   // complete procedure on the true current native owner, not just hash
   // metadata or a newly generated same-product history record.
   const historical=records.find(r=>r.sourceSHA==='b085f039c8ab3db284e2963f8f53d1fcdde7a34d886216fbacaf45dfdf2c6ba3'&&r.contextSHA==='a40de41d38d4a7d19be1572eb5adcd7f28e114fff4fb1d4e0804d7eb9be6c589');
   if(historical){
    const original={...doc,nativeSourceItemAt:bindNativeItemOwnershipDocument(sections,edition)},revision=['prior-context-backfill'],unit=units[historical.ordinal-1];
    let durable,writes=0;const move=async update=>{if(update){const next=update(durable);if(next!==undefined){durable=structuredClone(next);writes++;}}return structuredClone(durable);};
    const make=()=>createDurableMemory({move,seed:()=>({automatic:serializeAutomaticMemory([]),corrections:'',glossary:''}),validate:x=>x});
    const first=make(),initial=await first.start(),seeded=await installVerifiedContextualBackfill(first,initial,{allowed:()=>true});assert.equal(seeded?.report.inserted,421);assert.equal(writes,2);
    const cold=make(),restored=await cold.start(),stored=readAutomaticMemory(restored.data.automatic),sourceProof=captureImageCoverageContext(original,page,revision,captureDocumentSourceContext(original));
    const input={doc:original,page,unit,profile,terms,context:{...context,nativeDocumentRef:original,automaticMemoryScope:scope},sourceProof,readRevision:()=>revision,current:()=>true,blocked:()=>false};
    const exact=await lookupVerifiedContextualMemory(stored,input);assert.ok(exact?.current());assert.equal(H(exact.text),historical.targetSHA);assert.equal(await lookupVerifiedContextualMemory(stored,{...input,blocked:()=>true}),null);
    historicalContextualBackfill++;
   }
   // Ordinary/SOP use the actual resolved document catalogue, not the
   // bare-default fixture terms. Verify the same independently reviewed
   // occurrence under that context without another original-source read.
   const actualApproved=records.some(r=>approvedComplete.has(r))?await prepareContextBatchPage(index,{...args,terms:currentApprovedTerms.terms,overridden:u=>Boolean(catalogConflict(u.text,approvedCatalogue)??scopedLexicalConflict(u.text,currentApprovedTerms))}):null;
   // One real prior-target fallback occurrence on an already loaded page
   // exercises the same exact post-placement transition. Keep the separate
   // original fallback gate and explicitly control only deterministic miss.
   const fallbackCommitPin=!fallbackCommitObserved&&allPins.find(r=>r.edition===edition&&r.page===page&&isFallback(r));
   if(fallbackCommitPin){
    const u=units[fallbackCommitPin.ordinal-1],before=u.tr,token=captureReviewedPairDocument(doc,{current:()=>true}),hits=await lookupReviewedPairs(index,token,[u],{verifyRelation:async()=>null}),hit=hits?.[0];
    assert.ok(hit?.reviewedFallback);assert.equal(H(hit.text),fallbackCommitPin.targetSHA);
    const finish=beginReviewedPairCommit(hit,{doc,unit:u,target:hit.text,current:()=>true});assert.ok(finish);
    try{u.put(hit.text);const committed=finish({placed:true});assert.ok(committed?.current());assert.equal(hit.current(),false);assert.equal(committed.current(),true);u.put(before);assert.equal(committed.current(),false);u.put(hit.text);assert.equal(committed.current(),false);fallbackCommitObserved++;}
    finally{u.put(before);}
   }
   const fallbackRows=records.filter(isFallback);
   if(currentApprovedTerms)for(const r of fallbackRows){
    const u=units[r.ordinal-1],claim=catalogConflict(u.text,approvedCatalogue)??scopedLexicalConflict(u.text,currentApprovedTerms);
    if(!claim)continue;
    // Existing reviewed exact source-conflict output only; no provider,
    // fresh target drafting, corrected catalogue mapping or placement grant.
    reviewedConflictContextHits+=(await verifyReviewedConflictRelation({app,index,doc,section,unit:u,record:r,terms:currentApprovedTerms.terms,context,conflict:()=>catalogConflict(u.text,approvedCatalogue)??scopedLexicalConflict(u.text,currentApprovedTerms),conflicts:new Set([...(approvedCatalogue.conflicts??[]),...currentApprovedTerms.conflicts]),commitPair})).active;
   }
   if(fallbackRows.length){
    const selected=fallbackRows.map(r=>units[r.ordinal-1]),token=captureReviewedPairDocument(doc,{current:()=>true});assert.ok(token);
    // The real native source graph, actual bundled prior review and existing
    // lookup; only the deterministic miss is controlled to exercise fallback.
    const fallbackReceipts=await lookupReviewedPairs(index,token,selected,{verifyRelation:async()=>null});assert.ok(fallbackReceipts);
    const recovered=new Map(fallbackReceipts.map(r=>[r.unit,r]));
    for(const r of fallbackRows){
     const u=units[r.ordinal-1],prior=await verifiedPriorTargetOccurrence(r,doc,u);assert.ok(prior&&prior.current(),'exact prior V3 review must match native current source');assert.equal(H(prior.text),r.targetSHA);
     const hit=recovered.get(u);assert.ok(hit);assert.equal(hit.reviewedFallback,true);assert.equal(hit.state,'approved-complete');assert.equal(hit.automaticStore,false);assert.equal(hit.paintAuthority,false);assert.equal(contextBatchDraft(hit,u).a.verifiedProcedure,false);
     for(const mode of ['ordinary','sop']){let provider=0;const result=await invoke(recovered,()=>false,contextBatchDraft,u,()=>{provider++;return null;});assert.equal(provider,0);assert.equal(H(result.a.text),r.targetSHA);assert.equal(result.a.verifiedProcedure,false);fallbackModes[mode]++;}
     if(fallbackHits===0){assert.equal(await verifiedPriorTargetOccurrence(r,{...doc,fileDigest:'e'.repeat(64)},u),null);fallbackNegative++;
      const clone={...doc,sections:sections.map(s=>({...s,units:s.units.map(v=>({...v,boxes:v.boxes.map(b=>({...b}))}))}))};assert.equal(await verifiedPriorTargetOccurrence(r,clone,clone.sections[page-1].units[r.ordinal-1]),null);fallbackNegative++;
      assert.throws(()=>invoke(recovered,v=>v===u,contextBatchDraft,u,()=>null),/已核對句庫/u);fallbackNegative++;
      assert.equal(contextBatchDraft(hit,u,'不同的現行規則'),null);fallbackNegative++;
     }
     fallbackHits++;
    }
   }
   for(const r of records){
    const u=units[r.ordinal-1];assert.equal(H(u.orig),r.sourceSHA);if(approvedComplete.has(r))assert.equal(H(r.target),r.targetSHA);else assert.equal(r.target,null);if(r.profile!==null){assert.equal(r.profile,profile);assert.equal(r.scope,scope);}
    const receipt=receipts.get(u);
    if(r.state==='source-only'){assert.equal(receipt,undefined);held++;continue;}
    const exactOrigin=acceptedOrigins.get([r.edition,r.page,r.sourceSHA].join(':')),approvedSuccessor=approvedComplete.has(r)&&r.role==='complete-native-prose'&&exactOrigin?.length===1&&exactOrigin[0].pair.targetSHA!==r.targetSHA;
    if(!receipt&&(historicalSourceOnlyProseState(r)||approvedSuccessor)&&!occurrence.has(r)){
     // Current exact native ownership supersedes the historical general
     // route only when an independently approved current source-origin
     // target is proven by current source geometry and no-model output.
     const input={doc,section,terms,context,current:()=>true,blocked:()=>false,ordinals:[r.ordinal-1]};
     const approved=prepareAcceptedNativeBodyPage(input).get(u);
     assert.ok(approved?.current(),'active relation or exact current source receipt required '+r.edition.slice(0,8)+':'+r.page+':'+r.ordinal);
     const lineage=acceptedOrigins.get([r.edition,r.page,r.sourceSHA].join(':'));assert.equal(lineage?.length,1,'unique approved original occurrence required');
     const {pair,origin}=lineage[0];assert.equal(pair.targetSHA,H(pair.translation));assert.equal(approved.targetSHA,pair.targetSHA);assert.equal(approved.evidenceSHA,origin.evidenceSHA);assert.equal(origin.kind,'body');
     const positive=readPositiveApprovedSense(u.orig,{edition:r.edition,page:r.page,kind:'body'});assert.equal(positive?.scope,'exact-source-origin');assert.equal(positive.targetSHA,pair.targetSHA);assert.equal(positive.sourceOnly,true);assert.equal(positive.automaticStore,false);
     const lexicalSuccessor=currentReviewedLexicalTargetSHA(r);let expected=lexicalSuccessor??r.targetSHA;
     assert.equal(approved.sourceSHA,r.sourceSHA);
     if(lexicalSuccessor){const projected=await proveCurrentReviewedLexicalTarget(r,doc,u,approved.text,terms);assert.ok(projected?.current());assert.equal(projected.targetSHA,expected);assert.equal(projected.priorTargetSHA,r.targetSHA);}
     else if(H(approved.text)!==r.targetSHA){
      // A retained historical target can have a current mandatory lexical
      // projection (e.g. generic Chamber → 腔室), but no arbitrary new wording.
      const prior=historicalBackfill.rows.filter(x=>['edition','page','ordinal','sourceSHA','targetSHA','contextSHA','reviewEvidenceSHA'].every(k=>x[k]===r[k]));
      if(prior.length===1&&H(prior[0].translation)===r.targetSHA&&projectRequiredTerminology(u.orig,prior[0].translation,terms)===approved.text){expected=H(approved.text);}
      else {expected=pair.targetSHA;exactSourceOnlyRevised++;} // independent current accepted origin, not generic reproof
     }
     assert.equal(H(approved.text),expected);
     assert.equal(approved.sourceOnly,true);assert.equal(approved.automaticStore,false);assert.equal(approved.paintAuthority,false);assert.equal(approved.saveAuthority,false);
     let provider=0;const rendered=await renderText(u.orig,terms,()=>{provider++;throw Error('Exact reading must not infer');},{...context,sourceOrdinal:r.ordinal-1});
     assert.equal(provider,0);assert.equal(H(rendered.text),expected);assert.equal(Boolean(rendered.issue||rendered.untranslated),false);
     const begin=app.indexOf('          const acceptedBody=acceptedBodyReadings.get(u);'),end=app.indexOf('          const recoveredHistorical=',begin);assert.ok(begin>=0&&end>begin);
     const select=new Function('acceptedBodyReadings','u','conflict','preserveInstruction','const fullRawDrafts=new Map();'+app.slice(begin,end));const actual=select(new Map([[u,approved]]),u,false,()=>false);
     assert.equal(H(actual.a.text),expected);assert.equal(actual.a.sourceOnlyCandidate,true);assert.equal(actual.a.verifiedProcedure,false);assert.equal(actual.autoHit,null);assert.ok(actual.fallbackCurrent());assert.equal(select(new Map([[u,approved]]),u,true,()=>false),undefined);
     assert.equal(prepareAcceptedNativeBodyPage({...input,current:()=>false}).has(u),false);
     assert.equal(prepareAcceptedNativeBodyPage({...input,blocked:()=>true}).has(u),false);
     assert.equal(prepareAcceptedNativeBodyPage({...input,context:{...context,documentDigest:'e'.repeat(64)}}).has(u),false);
     if(approvedSuccessor){
      // The archived pin remains the independent source anchor, not a
      // requirement to reproduce obsolete wording or claim generic memory.
      const native=occurrenceNative.get(page);assert.equal(native.native,r.sourceNativeSHA);assert.equal(native.geometry,r.sourceGeometrySHA);assert.equal(exactSourceAnchor(native.items,u.orig),r.nativeAnchorSHA);
      assert.notEqual(expected,r.targetSHA);assert.equal(H(r.target),r.targetSHA);
      approvedSourceOnlyHits++;currentApprovedSourceOnly.add(r);
      for(const mode of ['ordinary','sop']){const candidate=select(new Map([[u,approved]]),u,false,()=>false);assert.equal(H(candidate.a.text),expected);assert.equal(candidate.a.verifiedProcedure,false);assert.equal(candidate.autoHit,null);assert.ok(candidate.fallbackCurrent());approvedCompleteModeHits[mode]++;}
      if(bundledApprovedCompletePins.indexOf(r)>=18){
       assert.equal(prepareAcceptedNativeBodyPage({...input,blocked:v=>v===u}).has(u),false);newApprovedNegatives++;
       assert.equal(select(new Map([[u,approved]]),u,true,()=>false),undefined);newApprovedNegatives++;
       const first=u.boxes[0],x=first.x;try{first.x=x+1;assert.equal(approved.current(),false);assert.equal(prepareAcceptedNativeBodyPage(input).has(u),false);newApprovedNegatives++;}finally{first.x=x;}
       assert.equal(approved.current(),false);newApprovedNegatives++;
       const renewed=prepareAcceptedNativeBodyPage(input).get(u);assert.ok(renewed?.current());assert.equal(renewed.targetSHA,expected);
      }
     }
     exactSourceOnlyHits++;if(bulk.has(r))exactSourceOnlyBulk++;if(residual.has(r))exactSourceOnlyResidual++;continue;
    }
    assert.ok(receipt,'active native relation must hit '+r.edition.slice(0,8)+':'+r.page+':'+r.ordinal+':'+r.state);
    if(r.edition==='5b3e3c74885d505247a36a98916158e555458e61ebc71aae0d40313e8023fbe7'&&r.page===3&&[8,10].includes(r.ordinal)){
     const {proveCurrentClosedLabelAlias}=await import('../src/reviewed-current-closed-label-alias.mjs');
     assert.notEqual(receipt.contextSHA,r.contextSHA);assert.equal(H(receipt.text),r.targetSHA);assert.ok(receipt.current());
     assert.ok(proveCurrentClosedLabelAlias(r,doc,u,receipt.contextSHA)?.current());
     assert.equal(proveCurrentClosedLabelAlias(r,{...doc,fileDigest:'f'.repeat(64)},u,receipt.contextSHA),null);
     assert.equal(proveCurrentClosedLabelAlias(r,doc,u,'0'.repeat(64)),null);
     assert.equal(proveCurrentClosedLabelAlias({...r,role:'named-equipment-procedure-title'},doc,u,receipt.contextSHA),null);
    }
    // The current Fo35 logical grouping does not change the independently
    // re-proved closed header/operation label source or meaning. A current
    // context receipt must be distinct from its historical context hash.
    if(r.edition==='fc1db5e63dbbd88707c247779d1a218aec441c8764069e7e9646553e3f3d0e1f'&&r.page===1&&[6,14,19].includes(r.ordinal)&&r.state==='typed-label-verified'){
     assert.notEqual(receipt.contextSHA,r.contextSHA);assert.equal(H(receipt.text),r.targetSHA);assert.ok(receipt.current());assert.equal(receipt.automaticStore,false);assert.equal(receipt.paintAuthority,false);if(r.ordinal===19){assert.equal(u.orig,'Time:');assert.match(receipt.text,/^時間\s*[:：]$/u);const {reproveContextBatchRelation}=await import('../src/reviewed-pair-app-bridge.mjs');assert.equal(await reproveContextBatchRelation(u.orig,r.targetSHA,terms,{...context,nativePageLines:['Time:']},r),null);}
    }
    if(r.edition==='6b257c08507a149d252142216543f372a3c835b7af2f9fb9fba6625834a596e7'&&r.page===3&&r.ordinal===6&&r.role==='document-section-heading'){
     const {proveCurrentClosedLabelAlias}=await import('../src/reviewed-current-closed-label-alias.mjs');
     assert.equal(u.orig,'4.0 Cleaning Process');assert.equal(receipt.text,'4.0 清潔流程');assert.notEqual(receipt.contextSHA,r.contextSHA);
     const proof=proveCurrentClosedLabelAlias(r,doc,u,receipt.contextSHA);assert.ok(proof?.current());assert.equal(proof.automaticStore,false);
     assert.equal(proveCurrentClosedLabelAlias({...r,role:'complete-native-prose'},doc,u,receipt.contextSHA),null);
     assert.equal(proveCurrentClosedLabelAlias(r,{...doc,fileDigest:'f'.repeat(64)},u,receipt.contextSHA),null);
     assert.equal(proveCurrentClosedLabelAlias(r,doc,u,'0'.repeat(64)),null);
    }
    if(r.edition==='5b3e3c74885d505247a36a98916158e555458e61ebc71aae0d40313e8023fbe7'&&r.page===1&&r.ordinal===15&&r.role==='document-section-heading'){
     const {proveCurrentClosedLabelAlias}=await import('../src/reviewed-current-closed-label-alias.mjs');
     assert.equal(u.orig,'DEFINITIONS');assert.equal(receipt.text,'名詞定義');assert.notEqual(receipt.contextSHA,r.contextSHA);
     const proof=proveCurrentClosedLabelAlias(r,doc,u,receipt.contextSHA);assert.ok(proof?.current());assert.equal(proof.automaticStore,false);
     assert.equal(proveCurrentClosedLabelAlias({...r,role:'complete-native-prose'},doc,u,receipt.contextSHA),null);
     assert.equal(proveCurrentClosedLabelAlias(r,{...doc,fileDigest:'f'.repeat(64)},u,receipt.contextSHA),null);
     assert.equal(proveCurrentClosedLabelAlias(r,doc,u,'0'.repeat(64)),null);
    }
    if(r.edition.startsWith('6b257c08507a149d')&&r.page===3&&r.ordinal===11&&r.state==='approved-complete'){
     assert.equal(receipt.contextSHA,r.contextSHA);assert.equal(H(receipt.text),r.targetSHA);assert.ok(receipt.current());
     const {readNativeSeedLegacyOwnerMap}=await import('../src/native-page-text.mjs');const {contextualPageDigest}=await import('../src/private-contextual-reviewed-batch.mjs');const {approvedCompletePageSHA}=await import('../src/reviewed-pair-approved-complete-pins.mjs');
     const map=readNativeSeedLegacyOwnerMap(doc.sections[page-1]);assert.ok(map?.current());assert.deepEqual(map.map([10]),[10]);assert.equal(await contextualPageDigest(map.legacy),approvedCompletePageSHA(r));assert.notEqual(await contextualPageDigest(doc.sections[page-1]),approvedCompletePageSHA(r));
     const cloned={...doc,sections:doc.sections.map(s=>({...s,units:s.units.map(v=>({...v,boxes:v.boxes.map(b=>({...b}))}))}))};const clonedSection=cloned.sections[page-1],clonedUnit=clonedSection.units[10];
     const rejected=await prepareContextBatchPage(index,{...args,doc:cloned,units:clonedSection.units,context:{...context,nativeDocumentRef:cloned,nativeSectionRef:clonedSection,nativePageUnits:clonedSection.units}});assert.equal(rejected.has(clonedUnit),false);
    }
    if(r.edition==='00f31ba740ad48291f44630b04535e649f3be106ac801ed7151176736abeb042'&&r.page===12&&r.ordinal===1&&r.state==='approved-complete')await verifyCornellRegroupedApprovedNote({r,doc,u,receipt});
    const contextSuccessor=currentContextSuccessors.find(s=>s.recordSHA===J(r));
    const currentTargetSHA=contextSuccessor&&receipt.contextSHA!==contextSuccessor.contextSHA?null:currentReviewedLexicalTargetSHA(r),expectedTargetSHA=currentTargetSHA??r.targetSHA;
    if(r.page===1&&r.role==='vacuum-chamber-noun'&&['fc1db5e63dbbd88707c247779d1a218aec441c8764069e7e9646553e3f3d0e1f','40328dda117a2b4d8c16b962d95bfd19b814cace4ca0a4451d2b436721e4d00bb'].includes(r.edition)){assert.notEqual(receipt.contextSHA,r.contextSHA);assert.equal(receipt.text,'真空腔室：');}
    const draft=contextBatchDraft(receipt,u);assert.equal(H(draft.a.text),expectedTargetSHA);
    if(currentTargetSHA){
     assert.equal(receipt.targetSHA,currentTargetSHA);assert.equal(receipt.priorTargetSHA,r.targetSHA);assert.notEqual(receipt.reviewEvidenceSHA,r.reviewEvidenceSHA);assert.ok(receipt.current());
     const native=occurrenceNative.get(page);assert.equal(native.native,r.sourceNativeSHA);assert.equal(native.geometry,r.sourceGeometrySHA);assert.equal(exactSourceAnchor(native.items,u.orig),r.nativeAnchorSHA);
     const foreign={...doc,fileDigest:'e'.repeat(64)};const rejected=await prepareContextBatchPage(index,{...args,doc:foreign,units:[u],context:{...context,documentDigest:foreign.fileDigest,nativeDocumentRef:foreign}});assert.equal(rejected.has(u),false);
     const override=new Map(terms);override.userKeys=new Set([r.role==='wafer-workpiece-noun'?'wafer':/\bGrit\b/iu.test(u.orig)?'grit':/\bchamber\b/iu.test(u.orig)?'chamber':/\bSTATS\b/iu.test(u.orig)?'stats':'recipe']);override.set([...override.userKeys][0],'其他');assert.equal((await prepareContextBatchPage(index,{...args,units:[u],terms:override})).has(u),false);
    }
    assert.equal(draft.a.pageBoundRecovery,true);assert.equal(receipt.automaticStore,false);assert.equal(receipt.paintAuthority,false);hits++;
    if((bulk.has(r)||residual.has(r))&&receipt.reviewedFallback){
     const prior=await verifiedPriorTargetOccurrence(r,doc,u);assert.ok(prior?.current());assert.equal(H(prior.text),r.targetSHA);assert.equal(receipt.state,'approved-complete');assert.equal(draft.a.verifiedProcedure,false);
    }
    if(bulk.has(r)){
     bulkHits++;assert.equal(draft.a.verifiedProcedure,!receipt.reviewedFallback);
     if(!bulkStates.has(r.state)){
      bulkStates.add(r.state);
      for(const mode of ['ordinary','sop']){
       assert.match(app,mode==='sop'?/translateJobs\(\[job\],\{focusPage:page\}\)/u:/async function runBatch\(eligible\)[\s\S]*?translateJobs\(/u);
       let provider=0;const resolved=await invoke(receipts,()=>false,contextBatchDraft,u,()=>{provider++;return null;});
       assert.equal(provider,0);assert.equal(H(resolved.a.text),r.targetSHA);bulkModeHits[mode]++;
       assert.throws(()=>invoke(receipts,v=>v===u,contextBatchDraft,u,()=>{provider++;return null;}),/已核對句庫/u);assert.equal(provider,0);
      }
      const overridden=await prepareContextBatchPage(index,{...args,overridden:v=>v===u});assert.equal(overridden.has(u),false);
     }
    }
    if(residual.has(r)){
     residualHits++;assert.equal(draft.a.verifiedProcedure,!receipt.reviewedFallback&&['context-verified-relation','typed-role-verified'].includes(r.state));
     if(!residualStates.has(r.state)){
      residualStates.add(r.state);
      for(const mode of ['ordinary','sop']){
       assert.match(app,mode==='sop'?/translateJobs\(\[job\],\{focusPage:page\}\)/u:/async function runBatch\(eligible\)[\s\S]*?translateJobs\(/u);
       let provider=0;const resolved=await invoke(receipts,()=>false,contextBatchDraft,u,()=>{provider++;return null;});
       assert.equal(provider,0);assert.equal(H(resolved.a.text),r.targetSHA);residualModeHits[mode]++;
       assert.throws(()=>invoke(receipts,v=>v===u,contextBatchDraft,u,()=>{provider++;return null;}),/已核對句庫/u);assert.equal(provider,0);
      }
      const overridden=await prepareContextBatchPage(index,{...args,overridden:v=>v===u});assert.equal(overridden.has(u),false);
     }
    }
    if(approvedComplete.has(r)){
     const actual=actualApproved.get(u);assert.ok(actual?.current());assert.equal(H(actual.text),r.targetSHA);assert.equal(actual.automaticStore,false);assert.equal(actual.paintAuthority,false);
     const native=occurrenceNative.get(page);assert.equal(native.native,r.sourceNativeSHA);assert.equal(native.geometry,r.sourceGeometrySHA);assert.equal(exactSourceAnchor(native.items,u.orig),r.nativeAnchorSHA);
     approvedCompleteHits++;assert.equal(draft.a.verifiedProcedure,false);
     if(bundledApprovedCompletePins.indexOf(r)>=18){
      const override=await prepareContextBatchPage(index,{...args,overridden:v=>v===u});assert.equal(override.has(u),false);newApprovedNegatives++;
      assert.equal(contextBatchDraft(receipt,u,'不相符的現行規則'),null);newApprovedNegatives++;
      const first=u.boxes[0],x=first.x;try{first.x=x+1;assert.equal(receipt.current(),false);const drifted=await prepareContextBatchPage(index,args);assert.equal(drifted.has(u),false);newApprovedNegatives++;}finally{first.x=x;}
      assert.equal(receipt.current(),false);newApprovedNegatives++;
      // The original live proof is sticky-revoked after observed source drift;
      // a fresh exact current occurrence (same source, no prior cache) can reprove.
      const renewed=await prepareContextBatchPage(index,args);assert.ok(renewed.get(u)?.current(),'restored source relation must reprove '+r.edition.slice(0,8)+':'+r.page+':'+r.ordinal+':'+r.state);assert.equal(H(renewed.get(u).text),r.targetSHA);receipts.set(u,renewed.get(u));
     }
     if(approvedCompleteHits<=2){
      const placed=approvedCompleteHits===1,oldTr=u.tr;let running=true,policy=true;
      const exact=await prepareContextBatchPage(index,{...args,current:()=>running});const hit=exact.get(u);assert.ok(hit);assert.equal(H(hit.text),r.targetSHA);
      const entry={lines:units.map(v=>v.orig),result:units.map(v=>v===u?hit.text:v.orig)},revision=['exact-reviewed-commit'],token=captureImageCoverageContext(doc,page,revision);
      const associationRows=[];
      try{
       commitPair(token,false,hit,doc,u,contextBatchDraft(hit,u).a,{association:{pairCommitCurrent:()=>policy}},beginReviewedPairCommit,placed,associationRows,'existing-reviewed-context');
       const row=associationRows[0];assert.equal(row.source,u.orig);assert.equal(row.target,hit.text);assert.ok(row.proofCurrent());
       const makeRows=proof=>units.map(v=>Object.freeze(v===u?{...row,proofCurrent:proof}:{unit:v,source:v.orig,target:v.orig,disposition:'untranslated'}));
       const oldEntry={lines:[...entry.lines],result:[...entry.result]};
       if(placed){assert.equal(hit.current(),false);assert.equal(await sealTranslationAssociationPage({doc,section,entry:oldEntry,rows:makeRows(hit.current),token,revision,readRevision:()=>revision,current:()=>true,verify:()=>false}),true);
        assert.equal(readTranslationAssociationEvidence(doc,Array.from({length:page},(_,i)=>i===page-1?oldEntry:{}))[0].rows[r.ordinal-1].state,'target-reproof-held');oldPlacementHeld++;}
       assert.equal(await sealTranslationAssociationPage({doc,section,entry,rows:makeRows(row.proofCurrent),token,revision,readRevision:()=>revision,current:()=>true,verify:()=>false}),true);
       // End the active translation job; no fresh provider or duplicate
       // context-free memory write is needed for this exact bundled pair.
       running=false;const outputs=Array.from({length:page},(_,i)=>i===page-1?entry:{}),evidence=readTranslationAssociationEvidence(doc,outputs);
       assert.equal(evidence.length,1);const recorded=evidence[0].rows[r.ordinal-1];assert.equal(recorded.state,'existing-reviewed-context');assert.equal(recorded.sourceSHA,r.sourceSHA);assert.equal(recorded.targetSHA,r.targetSHA);
       assert.deepEqual(historyAssociationEvidence(evidence,edition,outputs),evidence);assert.equal(translationAssociationProposalCurrent({doc,entry,page,ordinal:r.ordinal-1,source:u.orig,target:hit.text}),false);
       assert.equal(beginReviewedPairCommit(hit,{doc,unit:u,target:hit.text,current:()=>true}),null);commitNegatives++;
       assert.deepEqual(readTranslationAssociationEvidence({...doc},outputs),[]);commitNegatives++;
       policy=false;assert.deepEqual(readTranslationAssociationEvidence(doc,outputs),[]);policy=true;assert.deepEqual(readTranslationAssociationEvidence(doc,outputs),[]);commitNegatives++;
       committedContextRows++;
      }finally{u.put(oldTr);}
      // Fresh document identity, original native source, and bundled index:
      // no retained history receipt or durable automatic key is needed.
      const reloaded={...doc},freshMap=await prepareContextBatchPage(index,{...args,doc:reloaded,context:{...context,nativeDocumentRef:reloaded}}),freshHit=freshMap.get(u);
      assert.ok(freshHit&&freshHit!==hit);assert.equal(H(freshHit.text),r.targetSHA);assert.equal(freshHit.automaticStore,false);reloadedLookup++;
     }
     if(approvedCompleteHits===1){
      const foreign={...doc,fileDigest:'e'.repeat(64)};
      const foreignReceipts=await prepareContextBatchPage(index,{...args,doc:foreign,context:{...context,documentDigest:foreign.fileDigest,nativeDocumentRef:foreign}});
      assert.equal(foreignReceipts.has(u),false);approvedCompleteNegatives++;
      const clone={...doc,sections:sections.map(s=>({...s,units:s.units.map(v=>({...v,boxes:v.boxes.map(b=>({...b}))}))}))};
      const cloneUnit=clone.sections[page-1].units[r.ordinal-1],cloneUnits=clone.sections[page-1].units;
      const noOwner=await prepareContextBatchPage(index,{...args,doc:clone,units:cloneUnits,context:{...context,nativeDocumentRef:clone,nativeSectionRef:clone.sections[page-1],nativePageUnits:cloneUnits}});
      assert.equal(noOwner.has(cloneUnit),false);approvedCompleteNegatives++;
      const override=await prepareContextBatchPage(index,{...args,overridden:v=>v===u});assert.equal(override.has(u),false);approvedCompleteNegatives++;
      assert.equal(contextBatchDraft(receipt,u,'不同的現行規則'),null);approvedCompleteNegatives++;
     }

     for(const mode of ['ordinary','sop']){
      assert.match(app,mode==='sop'?/translateJobs\(\[job\],\{focusPage:page\}\)/u:/async function runBatch\(eligible\)[\s\S]*?translateJobs\(/u);
      let provider=0;const resolved=await invoke(receipts,()=>false,contextBatchDraft,u,()=>{provider++;return null;});
      assert.equal(provider,0);assert.equal(H(resolved.a.text),r.targetSHA);approvedCompleteModeHits[mode]++;
      assert.throws(()=>invoke(receipts,v=>v===u,contextBatchDraft,u,()=>{provider++;return null;}),/已核對句庫/u);assert.equal(provider,0);
     }
    }
    if(closed.has(r)||recovery.has(r)||equipment.has(r)||navigation.has(r)||finalFinite.has(r)||contextualLabel.has(r)){
     const source=occurrenceNative.get(page);assert.equal(source.native,r.sourceNativeSHA);assert.equal(source.geometry,r.sourceGeometrySHA);assert.equal(exactSourceAnchor(source.items,u.orig),r.nativeAnchorSHA);
     const contextLabel=contextualLabel.has(r),finite=finalFinite.has(r),navigated=navigation.has(r),recovered=recovery.has(r),equipped=equipment.has(r),roleSet=contextLabel?contextualLabelRoles:finite?finalFiniteRoles:navigated?navigationRoles:equipped?equipmentRoles:recovered?recoveryRoles:closedRoles,roleModeHits=contextLabel?contextualLabelModeHits:finite?finalFiniteModeHits:navigated?navigationModeHits:equipped?equipmentModeHits:recovered?recoveryModeHits:closedModeHits;if(contextLabel)contextualLabelHits++;else if(finite)finalFiniteHits++;else if(navigated)navigationHits++;else if(equipped)equipmentHits++;else if(recovered)recoveryHits++;else closedHits++;assert.equal(draft.a.verifiedProcedure,false);
     if(!roleSet.has(r.role)){
      roleSet.add(r.role);
      for(const mode of ['ordinary','sop']){
       assert.match(app,mode==='sop'?/translateJobs\(\[job\],\{focusPage:page\}\)/u:/async function runBatch\(eligible\)[\s\S]*?translateJobs\(/u);
       let provider=0;const resolved=await invoke(receipts,()=>false,contextBatchDraft,u,()=>{provider++;return null;});
       assert.equal(provider,0);assert.equal(H(resolved.a.text),expectedTargetSHA);roleModeHits[mode]++;
       assert.throws(()=>invoke(receipts,v=>v===u,contextBatchDraft,u,()=>{provider++;return null;}),/已核對句庫/u);assert.equal(provider,0);
      }
      const overridden=await prepareContextBatchPage(index,{...args,overridden:v=>v===u});assert.equal(overridden.has(u),false);
     }
    }
    if(occurrence.has(r)){
     const source=occurrenceNative.get(page);assert.equal(source.native,r.sourceNativeSHA);assert.equal(source.geometry,r.sourceGeometrySHA);
     assert.equal(exactJoinedOccurrenceAnchor(source.items,u,units),r.nativeAnchorSHA);
     occurrenceHits++;assert.equal(draft.a.verifiedProcedure,!receipt.reviewedFallback&&['context-verified-relation','typed-role-verified'].includes(r.state));
     if(!occurrenceStates.has(r.state)){
      occurrenceStates.add(r.state);
      for(const mode of ['ordinary','sop']){
       assert.match(app,mode==='sop'?/translateJobs\(\[job\],\{focusPage:page\}\)/u:/async function runBatch\(eligible\)[\s\S]*?translateJobs\(/u);
       let provider=0;const resolved=await invoke(receipts,()=>false,contextBatchDraft,u,()=>{provider++;return null;});
       assert.equal(provider,0);assert.equal(H(resolved.a.text),r.targetSHA);occurrenceModeHits[mode]++;
       assert.throws(()=>invoke(receipts,v=>v===u,contextBatchDraft,u,()=>{provider++;return null;}),/已核對句庫/u);assert.equal(provider,0);
      }
      const overridden=await prepareContextBatchPage(index,{...args,overridden:v=>v===u});assert.equal(overridden.has(u),false);
     }
    }
    if(newEvidence.has(r.reviewEvidenceSHA)){
     assert.equal(draft.a.verifiedProcedure,r.state==='context-verified-relation');
     if(!newStates.has(r.state)){
      newStates.add(r.state);
      for(const mode of ['ordinary','sop']){
       assert.match(app,mode==='sop'?/translateJobs\(\[job\],\{focusPage:page\}\)/u:/async function runBatch\(eligible\)[\s\S]*?translateJobs\(/u);
       let calls=0;const resolved=await invoke(receipts,()=>false,contextBatchDraft,u,()=>{calls++;return null;});
       assert.equal(calls,0);assert.equal(H(resolved.a.text),r.targetSHA);modeHits[mode]++;
       assert.throws(()=>invoke(receipts,v=>v===u,contextBatchDraft,u,()=>{calls++;return null;}),/已核對句庫/u);assert.equal(calls,0);negatives++;
      }
      const overridden=await prepareContextBatchPage(index,{...args,overridden:v=>v===u});assert.equal(overridden.has(u),false);negatives++;
      const altered={...doc,fileDigest:'d'.repeat(64),sections:sections.map(s=>({...s,units:s.units.map(v=>({...v,boxes:v.boxes.map(b=>({...b}))}))}))};
      const alteredUnits=altered.sections[page-1].units,position=r.ordinal-1,neighbor=alteredUnits[position>0?position-1:position+1];
      assert.ok(neighbor);neighbor.orig+=' context changed';neighbor.text=neighbor.orig;
      const alteredArgs={...args,doc:altered,units:alteredUnits,context:{...context,documentDigest:altered.fileDigest,nativeSectionRef:altered.sections[page-1],nativeDocumentRef:altered,nativePageUnits:alteredUnits,nativePageLines:alteredUnits.map(v=>v.orig)}};
      const wrong=await prepareContextBatchPage(index,alteredArgs);assert.equal(wrong.has(alteredUnits[position]),false);negatives++;
     }
    }
   }
   if(approvedCompleteOnly){
    // Fresh actual page proof after the earlier deliberate revocation tests.
    // Unplaced still supplies the exact approved complete reading, not paint.
    const exact=await prepareContextBatchPage(index,{...args,terms:currentApprovedTerms.terms,overridden:u=>Boolean(catalogConflict(u.text,approvedCatalogue)??scopedLexicalConflict(u.text,currentApprovedTerms))});
    const selected=records.filter(r=>approvedComplete.has(r)),entry=durableEntries[page-1],revision=['exact durable reviewed context'],token=captureImageCoverageContext(doc,page,revision),matched=new Map();
    for(const pin of selected){
     const u=units[pin.ordinal-1],hit=exact.get(u);if(currentApprovedSourceOnly.has(pin)){assert.equal(hit,undefined);continue;}assert.ok(hit?.current());assert.equal(hit.targetSHA,pin.targetSHA);const expectedContext=pin.edition.startsWith('00f31ba7')&&pin.page===12&&pin.ordinal===1?'70479f0aadea15f45aa5bf96d5b68dbdab5cd067a417fb0d194d23d92895e494':pin.contextSHA;assert.equal(hit.contextSHA,expectedContext);
     const rows=[];commitPair(token,false,hit,doc,u,contextBatchDraft(hit,u).a,{association:{pairCommitCurrent:()=>{durableMutation?.(page,pin.ordinal-1);return durableLive;}}},beginReviewedPairCommit,false,rows,'existing-reviewed-context');
     assert.ok(rows[0].proofCurrent());entry.result[pin.ordinal-1]=hit.text;matched.set(u,rows[0]);
     durablePublished.push({page,ordinal:pin.ordinal-1,sourceSHA:pin.sourceSHA,targetSHA:pin.targetSHA,contextSHA:expectedContext,reviewEvidenceSHA:pin.reviewEvidenceSHA});
    }
    const rows=units.map(u=>matched.has(u)?{...matched.get(u)}:Object.freeze({unit:u,source:u.orig,target:u.orig,disposition:'untranslated'}));
    if(matched.size)durableProofRows.push({page,ordinal:rows.findIndex(r=>r.disposition==='existing-reviewed-context'),row:rows.find(r=>r.disposition==='existing-reviewed-context')});
    assert.equal(await sealTranslationAssociationPage({doc,section,entry,rows,token,revision,readRevision:()=>revision,current:()=>durableLive,verify:()=>false}),true);
   }
   if(!approvedCompleteOnly&&!contextualLabelOnly&&!finalFiniteOnly&&!navigationOnly&&!equipmentOnly&&!recoveryOnly&&!newOnly&&!closedOnly&&!occurrenceOnly&&!novel&&[...receipts.values()].some(r=>r.state!=='approved-complete'&&!r.priorTargetSHA)){
    // A distinct document with genuinely identical source context must
    // qualify without borrowing the first document's physical coordinates.
    // Use a different edition with cloned source rows/coordinates; its own
    // live graph is captured independently (no fabricated product fixture).
    const other={...doc,fileDigest:'e'.repeat(64),sections:sections.map(s=>({...s,units:s.units.map(u=>({...u,boxes:u.boxes.map(b=>({...b}))}))}))};
    const otherUnits=other.sections[page-1].units;
    const original=[...receipts.values()].find(r=>r.state!=='approved-complete'&&!r.priorTargetSHA),position=units.indexOf(original.unit);
    otherUnits[position].boxes[0].x+=2; // independently bound synthetic different physical geometry
    const nextArgs={...args,doc:other,units:otherUnits,context:{...context,documentDigest:other.fileDigest,nativeDocumentRef:other,nativeSectionRef:other.sections[page-1],nativePageUnits:otherUnits}};
    const fresh=await prepareContextBatchPage(index,nextArgs);
    const candidate=fresh.get(otherUnits[position]);
    assert.ok(candidate&&candidate.unit!==original.unit&&candidate.targetSHA===original.targetSHA);novel++;
    otherUnits[position].boxes[0].x+=1;assert.equal(candidate.current(),false);assert.equal(original.current(),true);negatives++;
    const needed=await prepareContextBatchPage(index,{...args,overridden:u=>u===original.unit});assert.equal(needed.has(original.unit),false);negatives++;
   }
  }
  if(approvedCompleteOnly){
   const evidence=readTranslationAssociationEvidence(doc,durableEntries);
   const stored=evidence.flatMap(p=>p.rows.filter(r=>r.reviewedContext).map(r=>({page:p.page,ordinal:r.ordinal,sourceSHA:r.sourceSHA,targetSHA:r.targetSHA,...r.reviewedContext})));
   assert.deepEqual(stored,durablePublished.sort((a,b)=>a.page-b.page||a.ordinal-b.ordinal));
   assert.equal(new Set(stored.map(r=>r.page+':'+r.ordinal)).size,stored.length);
   if(!stored.length){assert.equal(durableProofRows.length,0);continue;}
   let armWrite=false,afterWrite=false;
   const stores={docs:new Map(),meta:new Map()},history=makeDocumentHistory(async(_mode,fn)=>fn({get:(s,k)=>structuredClone(stores[s].get(k)),all:s=>[...stores[s].values()].map(v=>structuredClone(v)),put:(s,k,v)=>{stores[s].set(k,structuredClone(v));if(s==='docs'&&armWrite)afterWrite=true;}}));
   const identity={key:H('reviewed complete durable '+edition),fileDigest:edition,recipe:H('exact context test')};
   const input={...identity,name:'synthetic-history.pdf',type:'pdf',completed:true,status:'draft',body:durableEntries,associationEvidence:evidence};
   const save=()=>history.save(input,{generation:0,associationCurrent:()=>durableLive});
   assert.equal((await save()).saved,true);assert.deepEqual((await history.get(identity)).record.associationEvidence,evidence);
   assert.equal((await save()).saved,true);assert.equal(stores.docs.size,1);
   await assert.rejects(history.save({...input,associationEvidence:structuredClone(evidence)},{generation:0,associationCurrent:()=>true}),TypeError);
   const first=durableProofRows[0],last=durableProofRows.at(-1),proofRow=first.row,proof=proofRow.proofCurrent;
   const cross=durableSameCallbackNegative>0&&durableCrossCallbackNegative===0&&last.page!==first.page;
   const trigger=cross?last:first;
   if(cross||durableSameCallbackNegative===0){
    let mutations=0;
    durableMutation=(page,ordinal)=>{if(page===trigger.page&&ordinal===trigger.ordinal){mutations++;proofRow.proofCurrent=()=>true;}};
    assert.equal(liveWholeHistoryEvidenceCurrent(evidence,edition,durableEntries),false,'callback changed exact branded proof during read');
    assert.ok(mutations>0);durableMutation=null;proofRow.proofCurrent=proof;
    assert.equal(liveWholeHistoryEvidenceCurrent(evidence,edition,durableEntries),false,'observed callback replacement must remain revoked after restore');
    if(cross)durableCrossCallbackNegative++;else durableSameCallbackNegative++;
   }else if(durablePostPutNegative===0&&durableSameCallbackNegative&&durableCrossCallbackNegative){
    let mutations=0;
    armWrite=true;
    durableMutation=()=>{if(afterWrite){mutations++;proofRow.proofCurrent=()=>true;}};
    await assert.rejects(save(),TypeError);assert.equal(afterWrite,true);assert.ok(mutations>0);
    durableMutation=null;armWrite=false;proofRow.proofCurrent=proof;
    assert.equal(liveWholeHistoryEvidenceCurrent(evidence,edition,durableEntries),false);
    durablePostPutNegative++;
   }else{
    proofRow.proofCurrent=()=>true;
    assert.equal(liveWholeHistoryEvidenceCurrent(evidence,edition,durableEntries),false);proofRow.proofCurrent=proof;
    assert.equal(liveWholeHistoryEvidenceCurrent(evidence,edition,durableEntries),false);
   }
   durableLive=false;assert.equal(liveWholeHistoryEvidenceCurrent(evidence,edition,durableEntries),false);
   durableLive=true;assert.equal(liveWholeHistoryEvidenceCurrent(evidence,edition,durableEntries),false);
   await assert.rejects(save(),TypeError);
   assert.deepEqual((await history.get(identity)).record.associationEvidence,evidence);
   durableContextRows+=stored.length;durableContextDocuments++;durableContextPages+=evidence.length;
  }
 }
 if(approvedCompleteOnly){assert.equal(hits+approvedSourceOnlyHits,26);assert.equal(held,0);assert.equal(approvedCompleteHits+approvedSourceOnlyHits,26);assert.deepEqual(approvedCompleteModeHits,{ordinary:26,sop:26});assert.equal(approvedCompleteNegatives,4);assert.equal(newApprovedNegatives,32);assert.equal(committedContextRows,2);assert.equal(oldPlacementHeld,1);assert.equal(commitNegatives,6);assert.equal(fallbackCommitObserved,1);assert.equal(reloadedLookup,2);assert.equal(durableContextRows,26-approvedSourceOnlyHits);assert.equal(durableSameCallbackNegative,1);assert.equal(durableCrossCallbackNegative,1);assert.equal(durablePostPutNegative,1);return {legacyOwnerMapped,legacyOwnerHeld,currentMappedAssociationHits,currentMappedAssociationHeld,durableSameCallbackNegative,durableCrossCallbackNegative,durablePostPutNegative,durableContextRows,durableContextDocuments,durableContextPages,sourcePages:pages,approvedCompleteHits,approvedSourceOnlyHits,approvedCompleteModeHits,approvedCompleteNegatives,newApprovedNegatives,committedContextRows,oldPlacementHeld,commitNegatives,fallbackCommitObserved,reloadedLookup,automaticStore:false,paintAuthority:false};}
 if(contextualLabelOnly){assert.equal(hits,14);assert.equal(held,0);assert.equal(contextualLabelHits,14);assert.equal(contextualLabelRoles.size,8);assert.deepEqual(contextualLabelModeHits,{ordinary:8,sop:8});return {legacyOwnerMapped,legacyOwnerHeld,currentMappedAssociationHits,currentMappedAssociationHeld,sourcePages:pages,contextualLabelHits,contextualLabelModeHits,automaticStore:false,paintAuthority:false};}
 if(finalFiniteOnly){assert.equal(hits,6);assert.equal(held,0);assert.equal(finalFiniteHits,6);assert.equal(finalFiniteRoles.size,3);assert.deepEqual(finalFiniteModeHits,{ordinary:3,sop:3});return {legacyOwnerMapped,legacyOwnerHeld,currentMappedAssociationHits,currentMappedAssociationHeld,sourcePages:pages,finalFiniteHits,finalFiniteModeHits,automaticStore:false,paintAuthority:false};}
 if(navigationOnly){assert.equal(hits,41);assert.equal(held,0);assert.equal(navigationHits,41);assert.equal(navigationRoles.size,5);assert.deepEqual(navigationModeHits,{ordinary:5,sop:5});return {legacyOwnerMapped,legacyOwnerHeld,currentMappedAssociationHits,currentMappedAssociationHeld,sourcePages:pages,navigationHits,navigationModeHits,automaticStore:false,paintAuthority:false};}
 if(equipmentOnly){assert.equal(hits,27);assert.equal(held,0);assert.equal(equipmentHits,27);assert.equal(equipmentRoles.size,2);assert.deepEqual(equipmentModeHits,{ordinary:2,sop:2});return {legacyOwnerMapped,legacyOwnerHeld,currentMappedAssociationHits,currentMappedAssociationHeld,sourcePages:pages,equipmentHits,equipmentModeHits,automaticStore:false,paintAuthority:false};}
 if(recoveryOnly){assert.equal(hits,2);assert.equal(held,0);assert.equal(recoveryHits,2);assert.equal(recoveryRoles.size,1);assert.deepEqual(recoveryModeHits,{ordinary:1,sop:1});return {legacyOwnerMapped,legacyOwnerHeld,currentMappedAssociationHits,currentMappedAssociationHeld,sourcePages:pages,recoveryHits,recoveryModeHits,automaticStore:false,paintAuthority:false};}
 if(newOnly){assert.equal(hits,235);assert.equal(held,0);assert.equal(occurrenceHits,62);assert.equal(occurrenceStates.size,4);assert.deepEqual(occurrenceModeHits,{ordinary:4,sop:4});assert.equal(closedHits,83);assert.equal(closedRoles.size,5);assert.deepEqual(closedModeHits,{ordinary:5,sop:5});assert.equal(recoveryHits,2);assert.deepEqual(recoveryModeHits,{ordinary:1,sop:1});assert.equal(equipmentHits,27);assert.deepEqual(equipmentModeHits,{ordinary:2,sop:2});assert.equal(navigationHits,41);assert.equal(navigationRoles.size,5);assert.deepEqual(navigationModeHits,{ordinary:5,sop:5});assert.equal(finalFiniteHits,6);assert.equal(finalFiniteRoles.size,3);assert.deepEqual(finalFiniteModeHits,{ordinary:3,sop:3});assert.equal(contextualLabelHits,14);assert.equal(contextualLabelRoles.size,8);assert.deepEqual(contextualLabelModeHits,{ordinary:8,sop:8});return {legacyOwnerMapped,legacyOwnerHeld,currentMappedAssociationHits,currentMappedAssociationHeld,sourcePages:pages,occurrenceHits,occurrenceModeHits,closedHits,closedModeHits,recoveryHits,recoveryModeHits,equipmentHits,equipmentModeHits,navigationHits,navigationModeHits,finalFiniteHits,finalFiniteModeHits,contextualLabelHits,contextualLabelModeHits,automaticStore:false,paintAuthority:false};}
 if(closedOnly){assert.equal(hits,83);assert.equal(held,0);assert.equal(closedHits,83);assert.equal(closedRoles.size,5);assert.deepEqual(closedModeHits,{ordinary:5,sop:5});return {legacyOwnerMapped,legacyOwnerHeld,currentMappedAssociationHits,currentMappedAssociationHeld,sourcePages:pages,closedHits,closedModeHits,automaticStore:false,paintAuthority:false};}
 if(precisionOnly){assert.equal(hits,7);assert.equal(held,0);assert.equal(occurrenceHits,7);assert.equal(occurrenceStates.size,2);assert.deepEqual(occurrenceModeHits,{ordinary:2,sop:2});return {legacyOwnerMapped,legacyOwnerHeld,currentMappedAssociationHits,currentMappedAssociationHeld,sourcePages:pages,occurrenceHits,occurrenceModeHits,closedHits,closedModeHits,automaticStore:false,paintAuthority:false};}
 if(occurrenceOnly){assert.equal(hits,62);assert.equal(held,0);assert.equal(occurrenceHits,62);assert.equal(occurrenceStates.size,4);assert.deepEqual(occurrenceModeHits,{ordinary:4,sop:4});return {legacyOwnerMapped,legacyOwnerHeld,currentMappedAssociationHits,currentMappedAssociationHeld,sourcePages:pages,occurrenceHits,occurrenceModeHits,closedHits,closedModeHits,automaticStore:false,paintAuthority:false};}
 assert.equal(novel,1);assert.equal(newStates.size,3);assert.deepEqual(modeHits,{ordinary:3,sop:3});assert.equal(negatives,14);assert.equal(hits+exactSourceOnlyHits+held,pins.length);
 assert.equal(held,pins.filter(r=>r.state==='source-only').length,'held source-only never becomes a successful lookup');
 assert.equal(hits+exactSourceOnlyHits,pins.filter(r=>r.state!=='source-only').length);assert.equal(hits+exactSourceOnlyHits,1960);assert.equal(reviewedWholeParagraphs?.groups,10);assert.equal(reviewedWholeParagraphs?.members,13);assert.equal(reviewedWholeParagraphs?.legacyMembers,22);assert.equal(reviewedWholeParagraphs?.archivePages,7);assert.equal(reviewedWholeParagraphs?.provider,0);assert.equal(reviewedWholeParagraphs?.sourceOnly,true);assert.equal(reviewedWholeParagraphs?.paintAuthority,false);assert.equal(reviewedWholeParagraphs?.automaticStore,false);assert.equal(reviewedWholeParagraphs?.route,'current-source-reviewed-archive');assert.equal(fallbackHits,147);assert.equal(reviewedConflictContextHits,0);assert.deepEqual(resolvedRpsContext,{owners:3,provider:0,wrongScopeNegatives:9,contextNegatives:6,genuineConflict:1});assert.deepEqual(fallbackModes,{ordinary:147,sop:147});assert.equal(fallbackNegative,4);assert.equal(approvedCompleteHits+approvedSourceOnlyHits,26);assert.deepEqual(approvedCompleteModeHits,{ordinary:26,sop:26});assert.equal(approvedCompleteNegatives,4);assert.equal(newApprovedNegatives,32);assert.equal(committedContextRows,2);assert.equal(oldPlacementHeld,1);assert.equal(commitNegatives,6);assert.equal(fallbackCommitObserved,1);assert.equal(reloadedLookup,2);assert.equal(held,7);assert.equal(bulkHits+exactSourceOnlyBulk,302);assert.equal(bulkStates.size,2);assert.deepEqual(bulkModeHits,{ordinary:2,sop:2});assert.equal(residualHits+exactSourceOnlyResidual,244);assert.equal(residualStates.size,4);assert.deepEqual(residualModeHits,{ordinary:4,sop:4});assert.equal(occurrenceHits,62);assert.equal(occurrenceStates.size,4);assert.deepEqual(occurrenceModeHits,{ordinary:4,sop:4});assert.equal(closedHits,83);assert.equal(closedRoles.size,5);assert.deepEqual(closedModeHits,{ordinary:5,sop:5});assert.equal(recoveryHits,2);assert.deepEqual(recoveryModeHits,{ordinary:1,sop:1});assert.equal(equipmentHits,27);assert.deepEqual(equipmentModeHits,{ordinary:2,sop:2});assert.equal(navigationHits,41);assert.equal(navigationRoles.size,5);assert.deepEqual(navigationModeHits,{ordinary:5,sop:5});assert.equal(finalFiniteHits,6);assert.equal(finalFiniteRoles.size,3);assert.deepEqual(finalFiniteModeHits,{ordinary:3,sop:3});assert.equal(contextualLabelHits,14);assert.equal(contextualLabelRoles.size,8);assert.deepEqual(contextualLabelModeHits,{ordinary:8,sop:8});
 assert.equal(historicalContextualBackfill,1);
 return {historicalContextualBackfill,sourcePages:pages,hashOnlyRecords:pins.length-approvedCompleteHits-approvedSourceOnlyHits,approvedCompleteHits,approvedSourceOnlyHits,approvedCompleteModeHits,committedContextRows,oldPlacementHeld,commitNegatives,fallbackCommitObserved,reloadedLookup,fallbackHits,fallbackModes,fallbackNegative,reviewedConflictContextHits,resolvedRpsContext,reviewedWholeParagraphs,actualLookups:hits,exactSourceOnlyHits,exactSourceOnlyBulk,exactSourceOnlyResidual,exactSourceOnlyRevised,held,novel,negatives,modeHits,bulkHits,bulkModeHits,residualHits,residualModeHits,occurrenceHits,occurrenceModeHits,closedHits,closedModeHits,recoveryHits,recoveryModeHits,equipmentHits,equipmentModeHits,navigationHits,navigationModeHits,finalFiniteHits,finalFiniteModeHits,contextualLabelHits,contextualLabelModeHits,automaticStore:false,paintAuthority:false};
}
if(process.argv[1]&&await realpath(process.argv[1])===await realpath(new URL(import.meta.url).pathname))console.log(JSON.stringify(await verifyReviewedPairAppPublicFixture(await realpath(process.argv[2]??''),{occurrenceOnly:process.argv[3]==='--occurrence-only',precisionOnly:process.argv[3]==='--precision-only',closedOnly:process.argv[3]==='--closed-only',newOnly:process.argv[3]==='--new-only',recoveryOnly:process.argv[3]==='--recovery-only',equipmentOnly:process.argv[3]==='--equipment-only',navigationOnly:process.argv[3]==='--navigation-only',finalFiniteOnly:process.argv[3]==='--final-finite-only',contextualLabelOnly:process.argv[3]==='--contextual-label-only'})));

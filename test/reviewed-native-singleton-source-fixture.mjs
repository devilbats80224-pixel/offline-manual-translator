import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {denseOwnDataArray} from '../src/source-graphic-inventory.mjs';
import {boundedSourceSHA256} from '../src/bounded-source-sha.mjs';
import {domainCandidateIndex} from '../src/domain-candidate-admission.mjs';
import {nativeSemanticGroupsForPage,reviewedNativeSingletonGroupsForPage,nativeSemanticGroupCurrent,reviewedShortStepTarget,translateNativeContinuedParagraph,completeParagraphParts,completeParagraphSentences,commitContinuedParagraphReading,continuedParagraphReadingCurrent,currentApprovedCommittedParagraphReading} from '../src/source-semantic-group.mjs';
import {bindNativeItemOwnershipDocument} from '../src/native-item-ownership.mjs';
import {parseGlossary,nativeParagraphMemberEstablished,splitLong,renderText} from '../src/core.mjs';
import {defaultTerms} from '../src/glossary.mjs';
import {resolveScopedLexicalTerms,scopedLexicalConflict} from '../src/scoped-lexical-resolution.mjs';
import {applyCatalogFacts} from '../src/public-catalog.mjs';
import {deriveConsumableTerms,catalogConflict} from '../src/document-consumables.mjs';
import {reviewedCorpusTerms} from '../src/verified-corpus-terms.mjs';
import {verifiedPublicSource} from '../src/verified-public-query.mjs';
import {acceptsApprovedEtchText} from '../src/etch-equipment-terms.mjs';
import {acceptsApprovedBrandText} from '../src/approved-consumable-brands.mjs';
import {captureDocumentSourceContext,captureImageCoverageContext,pageSourceContextCurrent} from '../src/upload-coverage.mjs';
import {captureAutomaticMemberMemory,serializeAutomaticMemory,detectAutomaticMemoryScopeForDocument} from '../src/automatic-translation-memory.mjs';
import {detectDocumentProfile} from '../src/document-profile.mjs';
import {maintenanceContext} from '../src/translation-quality.mjs';
import {readPublicReconstructedPrimaryGroups,readReviewedCompleteNativeGroup,readReviewedCompleteNativeSingleton} from '../src/public-reconstructed-body-reading.mjs';
import {readPublicPrimaryBodyReading} from '../src/public-technical-phrases.mjs';
import {nativeMainBodyProjectionRevoked,prepareNativeMainBodyProjection} from '../src/native-main-body-projection.mjs';
import {verifyNativeMainBodyProjectionSource,verifyNativeMainBodyRestoreSource} from './native-main-body-projection-source-fixture.mjs';
import {guardDomainSenseDraft} from '../src/domain-candidate-admission.mjs';
const H=x=>createHash('sha256').update(x).digest('hex');
// Current independently pinned terminology targets; the historical catalogue
// hash remains unchanged and is still checked by the source owner proof.
const activeTargetSHA=new Map([
 ['99dcb1e06c4faa35dbcb13b0ec04e5317de3d69419221e931fbc845a19fe539c','53b534d3b266f99de4485951401b7491b4b83e634a53836ed80e5801a623d6e9'],
 ['6ed6e31a93a1f88573d5c94b8e4f4bcbde0ba9e81168d8eba9b10ba8f81dcabf','ddd8c5a009731a8a7a3c9e5f144d7ab4cb08ed6ff09eaec031e16ed21a85d107'],
 ['67260e0c74b5c05a432728baac2e658d42d4d60d21e2d1452300b853dd52b448','9b61c4c6b9903bfdf25f89f58f1aa17cf332aa033900bad2494332e9d27fe45a'],
 ['0be3f5de4a4873808841ffefa8a25e8b36a489f254a96191df113d198fa5a6bd','9b61c4c6b9903bfdf25f89f58f1aa17cf332aa033900bad2494332e9d27fe45a'],
 ['3003b06ea32729c9e74405153da57251d60f20169d53dc951fbcc41c0413b16a','8a6d38be71cb1f1384592b641282b5279f7f119f9f71cba0280a2f8cb62d5f4d'],
 ['e9cdc2d6135f6fb555e70d0ef3fbef10039c822c30972c81cac399ccf0723967','b73a76700cd88d7811f479b453e276adf8756be7c66a642c9f30cc593f76cc60'],
 ['52c1b974c531e65487877e5ed9b8b5ce86bbd174cdf6a1ba8d6f151a368a4026','3fa96b753ef20bcfb41bd45fb337e8b6947631e7c9ccad2c4e1d02add9883169'],
 ['5a9ebd786d2f23ee2cb2d26135daad5c7119e54ba4f6b87896c0eb3554bc350a','c18c66c3c37acc53cec5a1c1f024b26ac66624d0f7dccc04cb1c9f8a41ce3aaf']
]);
const expectedActiveTarget=g=>activeTargetSHA.get(g.targetSHA)??g.targetSHA;
export async function verifyReviewedSingletonSource(doc,app,proof,pin,{onCommitted,onCommittedBatch,ownedDocument,sourceBytes}={}){
 const expected=pin.groups.filter(g=>g.singletonBeforeProvider);if(!expected.length)return {groups:0,negatives:0};
 const owned=ownedDocument??{...doc,renderComparison(){},nativeSourceItemAt:bindNativeItemOwnershipDocument(doc.sections,doc.fileDigest),publicReconstructedBodyReadingAt:p=>p===pin.page?proof:null},index=pin.page-1,s=owned.sections[index];
 assert.equal(owned.sections,doc.sections);assert.equal(owned.fileDigest,doc.fileDigest);assert.equal(owned.publicReconstructedBodyReadingAt(pin.page),proof);
 const profile=detectDocumentProfile(owned.sections),scope=detectAutomaticMemoryScopeForDocument(owned,profile),groups=reviewedNativeSingletonGroupsForPage(owned,index,{profile,scope});
 assert.equal(groups.length,expected.length);
 if(expected.some(g=>g.singletonBeforeProvider.scope?.includes(':edition-local-'))){
  assert.ok(Array.isArray(owned.scannedPages));assert.equal(scope,profile+':edition-local-'+doc.fileDigest);assert.equal(owned.scannedPages.length,0);
  assert.equal(reviewedNativeSingletonGroupsForPage(owned,index,{profile,scope:null}).length,0);
  assert.equal(reviewedNativeSingletonGroupsForPage(owned,index,{profile,scope:profile+':edition-local-'+'0'.repeat(64)}).length,0);
  assert.equal(reviewedNativeSingletonGroupsForPage({...owned,fileDigest:'0'.repeat(64)},index,{profile,scope}).length,0);
  const scans=owned.scannedPages,stale=reviewedNativeSingletonGroupsForPage(owned,index,{profile,scope});owned.scannedPages=[1];assert.equal(reviewedNativeSingletonGroupsForPage(owned,index,{profile,scope}).length,0);assert.ok(stale.every(g=>!nativeSemanticGroupCurrent(g,owned)));owned.scannedPages=scans;assert.ok(stale.every(g=>!nativeSemanticGroupCurrent(g,owned)));assert.equal(reviewedNativeSingletonGroupsForPage(owned,index,{profile,scope}).length,expected.length);
  const emptyRefGroups=reviewedNativeSingletonGroupsForPage(owned,index,{profile,scope});owned.scannedPages=[];assert.ok(emptyRefGroups.every(g=>!nativeSemanticGroupCurrent(g,owned)));owned.scannedPages=scans;assert.ok(emptyRefGroups.every(g=>!nativeSemanticGroupCurrent(g,owned)));
  delete owned.scannedPages;try{assert.equal(reviewedNativeSingletonGroupsForPage(owned,index,{profile,scope}).length,0);}finally{owned.scannedPages=scans;}
  // The edition-local scope includes the complete native document, not only
  // this selected page. Observe nonselected source drift before restoring it.
  const otherSection=owned.sections.find((section,i)=>i!==index&&section.units.length);assert.ok(otherSection);
  const otherUnit=otherSection.units[0],oldText=otherUnit.text,staleGraph=reviewedNativeSingletonGroupsForPage(owned,index,{profile,scope});
  try{otherUnit.text=oldText+'Ω';assert.equal(detectAutomaticMemoryScopeForDocument(owned,profile),null);assert.equal(reviewedNativeSingletonGroupsForPage(owned,index,{profile,scope}).length,0);assert.ok(staleGraph.every(g=>!nativeSemanticGroupCurrent(g,owned)));}finally{otherUnit.text=oldText;}
  assert.ok(staleGraph.every(g=>!nativeSemanticGroupCurrent(g,owned)));assert.equal(reviewedNativeSingletonGroupsForPage(owned,index,{profile,scope}).length,expected.length);
 }
 const other=nativeSemanticGroupsForPage(owned,index,{includeReviewedShortSteps:true}).filter(g=>g.role==='native-continued-paragraph'&&completeParagraphParts(g.source)||g.role==='native-reviewed-short-step'&&reviewedShortStepTarget(g,owned,{profile,scope}));
 assert.ok(groups.every(g=>!other.some(o=>o.members.some(m=>m.page===pin.page&&m.ordinal===g.members[0].ordinal))));
 const baseline=parseGlossary(defaultTerms(profile)),catalogue=applyCatalogFacts(deriveConsumableTerms(owned.sections),owned.sections,[]),resolved=resolveScopedLexicalTerms({defaults:baseline,current:baseline,catalogue,reviewed:reviewedCorpusTerms(owned.sections,owned.fileDigest),reviewedAuthoritative:!!verifiedPublicSource(owned.fileDigest)}),terms=resolved.terms;
 const nativePageLines=s.units.map(u=>u.text),nativeDocumentLines=owned.sections.slice(0,2).flatMap(x=>x.units.map(u=>u.text)),docSource=captureDocumentSourceContext(owned);assert.ok(docSource);
 const context={nativePageLines,nativeDocumentLines,documentScope:scope,documentDigest:owned.fileDigest,sourcePage:pin.page,maintenanceContext:maintenanceContext(nativePageLines),documentMaintenanceContext:maintenanceContext(nativeDocumentLines),nativeDocumentRef:owned,nativeSectionRef:s,nativePageUnits:s.units,nativePageRotation:s.view.rotation,nativePageView:s.view,nativeAdjacentPageLines:{previous:index>0?{page:pin.page-1,lines:owned.sections[index-1].units.map(u=>u.text)}:null,next:index+1<owned.sections.length?{page:pin.page+1,lines:owned.sections[index+1].units.map(u=>u.text)}:null}};
 const start=app.indexOf('async function paragraphDraft(u,lane)'),end=app.indexOf('async function resolveDraft(u,lane)',start),gateStart=app.indexOf("const shortCurrent=['native-reviewed-short-step','native-reviewed-singleton'].includes(g.role)"),gateEnd=app.indexOf('\n',gateStart);assert.ok(start>0&&end>start&&gateStart>0&&gateEnd>gateStart);
 assert.ok(app.includes('reviewedNativeSingletonGroupsForPage(coverageDoc,index,{profile:j.profile,scope:j.automaticScope})'));
 // Actual page selector honors user-selected profile independently of
 // detected document profile. Both use the same exact original pin.
 const selectStart=app.indexOf("if(!syntheticPublic&&!__LITE__&&alternatePageContext&&scopeFor(j)===j.profile)for(const g of reviewedNativeSingletonGroupsForPage"),selectEnd=app.indexOf('\n',selectStart);assert.ok(selectStart>0&&selectEnd>selectStart);
 const select=new Function('syntheticPublic','__LITE__','alternatePageContext','scopeFor','j','reviewedNativeSingletonGroupsForPage','coverageDoc','index','paragraphGroups',app.slice(selectStart,selectEnd)+';return paragraphGroups;');
 const selectedJob={profile,automaticScope:scope};
 assert.equal(select(false,false,true,()=>profile,selectedJob,reviewedNativeSingletonGroupsForPage,owned,index,[]).length,expected.length);
 assert.equal(select(false,false,true,()=>profile==='fab'?'litho':'fab',selectedJob,reviewedNativeSingletonGroupsForPage,owned,index,[]).length,0);
 // This reviewed-source fixture isolates the approved group path without a retained historical draft.
 const run=new Function('bindings','const {paragraphByUnit,paragraphPromises,coverageRevision,j,signal,coverageDoc,index,s,automaticRevision,terms,batchTerms,batchSession,batchSessionState,paragraphMemory,paragraphMemoryStamp,captureAutomaticMemberMemory,serializeAutomaticMemory,pageSourceContextCurrent,alternatePageContext,paragraphBlocked,currentAutomaticHit,nativeParagraphMemberEstablished,splitLong,completeParagraphParts,completeParagraphSentences,translateNativeContinuedParagraph,maintenance,renderText,translateDraft,requestMeta,renderContext,acceptsApprovedEtchText,acceptsApprovedBrandText}=bindings;let automaticMemory=bindings.automaticMemory;const historicalDraftPage=null;'+app.slice(start,end)+'return paragraphDraft;');
 const makeGate=new Function('g','members','logicalGroupSourceBlocked','findScopedCorrection','correctionSnapshot','scope','exactScope',app.slice(gateStart,gateEnd)+'return shortCurrent;');
 let provider=0,negatives=1+(expected.some(g=>g.singletonBeforeProvider.scope?.includes(':edition-local-'))?14:0);
 for(const group of groups){
  const ordinal=group.members[0].ordinal,u=s.units[ordinal],g=expected.find(g=>g.rows[0].index===ordinal);assert.equal(H(group.source),g.sourceSHA);assert.equal(Boolean(catalogConflict(u.text,catalogue)??scopedLexicalConflict(u.text,resolved)),false);
  for(const sop of [false,true]){
   const revision=['fixed-native-source'],memory=[],session=sop?[]:undefined,token=captureImageCoverageContext(owned,pin.page,revision,docSource),j={doc:owned,profile,automaticScope:scope,sessionContextualEntries:session};assert.ok(token);
   let ownerBlocked=false;
   const build=({effectiveTerms=terms,hit=null,blocked=false}={})=>run({paragraphByUnit:new Map([[u,{group,members:[u],shortCurrent:makeGate(group,[u],()=>ownerBlocked,()=>null,[],scope,'exact')}]]),paragraphPromises:new Map(),coverageRevision:()=>revision,j,signal:{aborted:false},coverageDoc:owned,index,s,automaticRevision:revision.slice(),terms:effectiveTerms,batchTerms:JSON.stringify([...effectiveTerms]),batchSession:session,batchSessionState:JSON.stringify(session??null),automaticMemory:memory,paragraphMemory:memory,paragraphMemoryStamp:serializeAutomaticMemory(memory),captureAutomaticMemberMemory,serializeAutomaticMemory,pageSourceContextCurrent,alternatePageContext:token,paragraphBlocked:()=>blocked,currentAutomaticHit:async()=>hit,nativeParagraphMemberEstablished,splitLong,completeParagraphParts,completeParagraphSentences,translateNativeContinuedParagraph,maintenance:context.maintenanceContext,renderText,translateDraft:async()=>{provider++;throw Error('reviewed singleton must not call inference');},requestMeta:()=>null,renderContext:context,acceptsApprovedEtchText,acceptsApprovedBrandText});
   const v=await build()(u,0);assert.ok(v?.nativeParagraph);
   const reading=v.nativeParagraph;assert.equal(H(reading.text),expectedActiveTarget(g));assert.equal(v.a.text,u.orig);assert.equal(v.a.untranslated,true);assert.equal(reading.paintAuthority,false);assert.equal(reading.automaticMemory,false);assert.equal(u.tr,null);
   assert.ok(commitContinuedParagraphReading(reading,owned,v.paragraphReadCurrent));assert.ok(continuedParagraphReadingCurrent(reading,owned));
   const body={label:s.label,lines:s.units.map(x=>x.text),result:s.units.map(x=>x.text),unresolved:s.units.map(x=>x===u)},job={doc:owned,sections:[body],profile,automaticScope:scope};
   if(onCommitted)await onCommitted({doc:owned,body,job,reading,mode:sop?'sop':'ordinary',ordinal,page:pin.page});
   if(sourceBytes&&!onCommitted){
    const approved=currentApprovedCommittedParagraphReading(reading,owned,pin.page);assert.equal(approved?.singleMemberMainRole,'reviewed-native-singleton-v1');
    await verifyNativeMainBodyProjectionSource({doc:owned,section:s,reading,sourceBytes,appSource:app});
    if(!sop){const restored=await verifyNativeMainBodyRestoreSource({doc:owned,section:s,reading,sourceBytes,appSource:app,ordinary:true});assert.deepEqual(restored,{restored:true,physical:'held',sourceSHA:g.sourceSHA,targetSHA:expectedActiveTarget(g)});}
   }

   const a=app.indexOf('async function reconstructedBodySection('),b=app.indexOf('function card(',a),bindings={memoryPending:false,coverageRevision:()=>revision,termsFor:()=>terms,memoryScopeFor:()=>scope,fileCorrectionScope:()=>'document-scope',scopeFor:()=>profile,sourceConflictFor:()=>false,findScopedCorrection:()=>null,corrections:[],guardDomainSenseDraft,readPublicReconstructedPrimaryGroups,readReviewedCompleteNativeGroup,readReviewedCompleteNativeSingleton,readPublicPrimaryBodyReading,continuedParagraphReadingCurrent,nativeMainBodyProjectionRevoked,prepareNativeMainBodyProjection};
   const displays=new Function(...Object.keys(bindings),app.slice(a,b)+'return {reconstruct:reconstructedBodySection,paragraph:nativeParagraphSection,put:(body,r)=>nativeParagraphReadings.set(body,[r])};')(...Object.values(bindings));displays.put(body,reading);
   const combined=await displays.reconstruct(job,body);assert.ok(!combined||!combined.section.result.includes(reading.text));assert.deepEqual(displays.paragraph(job,body,{singletonOnly:true}).section.result,[reading.text]);negatives++;
   assert.equal(await build({hit:{text:'已有核准內容'}})(u,0),undefined);negatives++;
   ownerBlocked=true;assert.equal(await build()(u,0),undefined);ownerBlocked=false;negatives++;
   const altered=new Map(terms),word=group.source.match(/[A-Za-z]{3,}/u)[0].toLowerCase();altered.set(word,'測試術語');assert.equal(await build({effectiveTerms:altered})(u,0),undefined);negatives++;
   const sameValue=new Map(terms);Object.defineProperty(sameValue,'userKeys',{value:new Set([word])});
   assert.equal(await build({effectiveTerms:sameValue})(u,0),undefined);

   const glossaryPins=g.singletonBeforeProvider.sourceGlossary;
   if(glossaryPins){
    // Actual document-derived approved term values, not a user baseline.
    const sourceModule=await readFile(new URL('../src/source-semantic-group.mjs',import.meta.url),'utf8'),gstart=sourceModule.indexOf('function reviewedSingletonSourceGlossary('),gend=sourceModule.indexOf('// Source-only pre-provider reading.',gstart);assert.ok(gstart>0&&gend>gstart);
    const own=(v,k)=>{const d=v&&Object.getOwnPropertyDescriptor(v,k);return d&&Object.hasOwn(d,'value')?d.value:undefined;};
    const bindings={own,verifiedPublicSource,denseOwnDataArray,parseGlossary,defaultTerms,domainCandidateIndex,applyCatalogFacts,deriveConsumableTerms,reviewedCorpusTerms,resolveScopedLexicalTerms,boundedSourceSHA256};
    const check=new Function(...Object.keys(bindings),sourceModule.slice(gstart,gend)+'return reviewedSingletonSourceGlossary;')(...Object.values(bindings));
    assert.ok(check(owned,profile,group.source,g.target,terms,glossaryPins)?.current());
    for(const pin of glossaryPins){
     const key=[...terms.keys()].find(k=>H(k)===pin.keySHA);assert.ok(key);const core=terms.get(key).split('（',1)[0].trim();assert.equal(H(core),pin.targetTermSHA);
     assert.equal(check(owned,profile,group.source,g.target.replace(core,'其他'),terms,glossaryPins),null);negatives++;
     const changed=new Map(terms);changed.set(key,'自訂不同術語');assert.equal(await build({effectiveTerms:changed})(u,0),undefined);changed.delete(key);assert.equal(await build({effectiveTerms:changed})(u,0),undefined);negatives+=2;
    }
   }

   revision.push('changed');assert.equal(continuedParagraphReadingCurrent(reading,owned),false);revision.pop();assert.equal(continuedParagraphReadingCurrent(reading,owned),false);negatives++;
  }
 }
 // Actual simultaneous page reading/commit seam. Same job/revision,
 // exact multi-member paragraph scheduler, one untouched physical body.
 if(onCommittedBatch&&groups.length>1)for(const sop of [false,true]){
  const revision=['fixed-native-source-batch'],memory=[],session=sop?[]:undefined,sourceToken=captureImageCoverageContext(owned,pin.page,revision,docSource),j={doc:owned,profile,automaticScope:scope,sessionContextualEntries:session};
  const all=reviewedNativeSingletonGroupsForPage(owned,index,{profile,scope});
  const paragraphs=new Map(all.map(group=>{const u=s.units[group.members[0].ordinal];return [u,{group,members:[u],shortCurrent:makeGate(group,[u],()=>false,()=>null,[],scope,'exact')}];}));
  const draft=run({paragraphByUnit:paragraphs,paragraphPromises:new Map(),coverageRevision:()=>revision,j,signal:{aborted:false},coverageDoc:owned,index,s,automaticRevision:revision.slice(),terms,batchTerms:JSON.stringify([...terms]),batchSession:session,batchSessionState:JSON.stringify(session??null),automaticMemory:memory,paragraphMemory:memory,paragraphMemoryStamp:serializeAutomaticMemory(memory),captureAutomaticMemberMemory,serializeAutomaticMemory,pageSourceContextCurrent,alternatePageContext:sourceToken,paragraphBlocked:()=>false,currentAutomaticHit:async()=>null,nativeParagraphMemberEstablished,splitLong,completeParagraphParts,completeParagraphSentences,translateNativeContinuedParagraph,maintenance:context.maintenanceContext,renderText,translateDraft:async()=>{provider++;throw Error('reviewed singleton batch must not call inference');},requestMeta:()=>null,renderContext:context,acceptsApprovedEtchText,acceptsApprovedBrandText});
  const results=[];for(const u of paragraphs.keys()){const v=await draft(u,0);assert.ok(v?.nativeParagraph&&v.a.untranslated&&u.tr===null);results.push(v);}
  for(const v of results)assert.ok(commitContinuedParagraphReading(v.nativeParagraph,owned,v.paragraphReadCurrent));
  const body={label:s.label,lines:s.units.map(u=>u.text),result:s.units.map(u=>u.text),unresolved:s.units.map(u=>paragraphs.has(u))},job={doc:owned,sections:[body],profile,automaticScope:scope};
  await onCommittedBatch({doc:owned,body,job,readings:results.map(v=>v.nativeParagraph),mode:sop?'sop':'ordinary',page:pin.page});
  assert.ok(results.every(v=>continuedParagraphReadingCurrent(v.nativeParagraph,owned)));
 }
 assert.equal(provider,0);return {groups:groups.length,negatives};
}

// Exact original source, whole reviewed relation and actual app group branch.
// No model, browser, storage, placement or claim of complete physical reading.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {nativeSemanticGroupsForPage,reviewedShortStepTarget,translateNativeContinuedParagraph,completeParagraphParts,completeParagraphSentences,commitContinuedParagraphReading,continuedParagraphReadingCurrent,prepareReviewedCompleteNativeAssociations} from '../src/source-semantic-group.mjs';
import {bindNativeItemOwnershipDocument} from '../src/native-item-ownership.mjs';
import {parseGlossary,nativeParagraphMemberEstablished,splitLong,renderText} from '../src/core.mjs';
import {defaultTerms} from '../src/glossary.mjs';
import {resolveScopedLexicalTerms} from '../src/scoped-lexical-resolution.mjs';
import {acceptsApprovedEtchText} from '../src/etch-equipment-terms.mjs';
import {acceptsApprovedBrandText} from '../src/approved-consumable-brands.mjs';
import {captureDocumentSourceContext,captureImageCoverageContext,pageSourceContextCurrent} from '../src/upload-coverage.mjs';
import {captureAutomaticMemberMemory,serializeAutomaticMemory,detectAutomaticMemoryScopeForDocument} from '../src/automatic-translation-memory.mjs';
import {detectDocumentProfile} from '../src/document-profile.mjs';
import {applyCatalogFacts} from '../src/public-catalog.mjs';
import {deriveConsumableTerms} from '../src/document-consumables.mjs';
import {reviewedCorpusTerms} from '../src/verified-corpus-terms.mjs';
import {reviewedMemoryOverridePresent} from '../src/reviewed-memory-revalidation.mjs';
import {guardDomainSenseDraft} from '../src/domain-candidate-admission.mjs';
import {readPublicReconstructedPrimaryGroups,readReviewedCompleteNativeGroup} from '../src/public-reconstructed-body-reading.mjs';
import {readPublicPrimaryBodyReading} from '../src/public-technical-phrases.mjs';
import {maintenanceContext} from '../src/translation-quality.mjs';
const H=x=>createHash('sha256').update(x).digest('hex');
export async function verifyReviewedShortStepSource(doc,app,proof,pin){
 const owned={...doc,renderComparison(){},nativeSourceItemAt:bindNativeItemOwnershipDocument(doc.sections,doc.fileDigest),publicReconstructedBodyReadingAt:p=>p===pin.page?proof:null};
 const profile=detectDocumentProfile(owned.sections),scope=detectAutomaticMemoryScopeForDocument(owned,profile);
 const index=pin.page-1,s=owned.sections[index],expected=pin.groups.filter(g=>g.rows.length===2),all=nativeSemanticGroupsForPage(owned,index,{includeReviewedShortSteps:true}),groups=all.filter(g=>g.role==='native-reviewed-short-step'&&reviewedShortStepTarget(g,owned,{profile,scope}));
 assert.equal(nativeSemanticGroupsForPage(owned,index).some(g=>g.role==='native-reviewed-short-step'),false,'no prior coverage change');
 if(pin.page!==1){assert.equal(groups.length,0);return {groups:0,negatives:1};}
 assert.equal(groups.length,1);assert.equal(all.filter(g=>g.role==='native-reviewed-short-step'&&!reviewedShortStepTarget(g,owned,{profile,scope})).length,6);
 const baseline=parseGlossary(defaultTerms(profile)),terms=resolveScopedLexicalTerms({defaults:baseline,current:baseline,catalogue:applyCatalogFacts(deriveConsumableTerms(owned.sections),owned.sections,[]),reviewed:reviewedCorpusTerms(owned.sections,owned.fileDigest),reviewedAuthoritative:true}).terms,docSource=captureDocumentSourceContext(owned);
 assert.equal(scope,profile+':edition-local-'+owned.fileDigest);assert.equal(terms.get('exit load lock'),'出口裝載室');assert.equal(terms.get('resist strip'),'去光阻');assert.equal(terms.get('dry surface passivation'),'乾式表面鈍化');assert.ok(docSource);
 const nativePageLines=s.units.map(u=>u.text),nativeDocumentLines=owned.sections.slice(0,2).flatMap(x=>x.units.map(u=>u.text)),revision=['fixed-native-source'],memory=[],token=captureImageCoverageContext(owned,pin.page,revision,docSource);assert.ok(token);
 const renderContext={nativePageLines,nativeDocumentLines,documentScope:scope,documentDigest:owned.fileDigest,sourcePage:pin.page,maintenanceContext:maintenanceContext(nativePageLines),documentMaintenanceContext:maintenanceContext(nativeDocumentLines),nativeDocumentRef:owned,nativeSectionRef:s,nativePageUnits:s.units,nativePageRotation:s.view.rotation,nativePageView:s.view};
 const start=app.indexOf('async function paragraphDraft(u,lane)'),end=app.indexOf('async function resolveDraft(u,lane)',start);assert.ok(start>=0&&end>start);
 // This reviewed-source fixture isolates the approved group path without a retained historical draft.
 const run=new Function('bindings','const {paragraphByUnit,paragraphPromises,coverageRevision,j,signal,coverageDoc,index,s,automaticRevision,terms,batchTerms,batchSession,batchSessionState,paragraphMemory,paragraphMemoryStamp,captureAutomaticMemberMemory,serializeAutomaticMemory,pageSourceContextCurrent,alternatePageContext,paragraphBlocked,currentAutomaticHit,nativeParagraphMemberEstablished,splitLong,completeParagraphParts,completeParagraphSentences,translateNativeContinuedParagraph,maintenance,renderText,translateDraft,requestMeta,renderContext,acceptsApprovedEtchText,acceptsApprovedBrandText}=bindings;let automaticMemory=bindings.automaticMemory;const historicalDraftPage=null;'+app.slice(start,end)+'return paragraphDraft;');
 const gateStart=app.indexOf("const shortCurrent=['native-reviewed-short-step','native-reviewed-singleton'].includes(g.role)"),gateEnd=app.indexOf('\n',gateStart);assert.ok(gateStart>0&&gateEnd>gateStart);
 const makeShortCurrent=new Function('g','members','logicalGroupSourceBlocked','findScopedCorrection','correctionSnapshot','scope','exactScope',app.slice(gateStart,gateEnd)+'return shortCurrent;');
 let provider=0,admitted=0,held=0,negatives=0,admittedGroups=[];
 for(const g of groups){const p=expected.find(x=>x.sourceSHA===H(g.source));assert.ok(p);const members=g.members.map(m=>s.units[m.ordinal]);const make=({changedTerms=terms,blocked=false,hit=null,groupOverride=false,memberOverride=false,sop=false,session=sop?[]:undefined}={})=>run({paragraphByUnit:new Map(members.map(u=>[u,{group:g,members,shortCurrent:makeShortCurrent(g,members,source=>groupOverride&&source===g.source||memberOverride&&source===members[0].text,()=>null,[],scope,'exact')}])),paragraphPromises:new Map(),coverageRevision:()=>revision,j:{doc:owned,profile,automaticScope:scope,sessionContextualEntries:session},signal:{aborted:false},coverageDoc:owned,index,s,automaticRevision:revision.slice(),terms:changedTerms,batchTerms:JSON.stringify([...changedTerms]),batchSession:session,batchSessionState:JSON.stringify(session??null),automaticMemory:memory,paragraphMemory:memory,paragraphMemoryStamp:serializeAutomaticMemory(memory),captureAutomaticMemberMemory,serializeAutomaticMemory,pageSourceContextCurrent,alternatePageContext:token,paragraphBlocked:()=>blocked,currentAutomaticHit:async()=>hit,nativeParagraphMemberEstablished,splitLong,completeParagraphParts,completeParagraphSentences,translateNativeContinuedParagraph,maintenance:renderContext.maintenanceContext,renderText,translateDraft:async()=>{provider++;throw Error('reviewed short step must not call inference');},requestMeta:()=>null,renderContext,acceptsApprovedEtchText,acceptsApprovedBrandText});
  const draft=make(),values=await Promise.all(members.map(u=>draft(u,0))),reading=values[0]?.nativeParagraph;
  if(!reading){assert.ok(values.every(v=>v===undefined));held++;continue;}
  assert.equal(H(reading.text),p.targetSHA);assert.ok(reading.reviewedWholeParagraph);assert.equal(reading.paintAuthority,false);assert.equal(reading.automaticMemory,false);assert.ok(values.every((v,i)=>v.nativeParagraph===reading&&v.a.text===members[i].text&&v.a.untranslated));assert.ok(members.every(u=>u.tr===null));
  const sopDraft=make({sop:true}),sopValues=await Promise.all(members.map(u=>sopDraft(u,0))),sopReading=sopValues[0]?.nativeParagraph;assert.ok(sopReading&&H(sopReading.text)===p.targetSHA&&sopValues.every(v=>v.nativeParagraph===sopReading&&v.a.untranslated));assert.ok(commitContinuedParagraphReading(sopReading,owned,sopValues[0].paragraphReadCurrent));assert.ok(continuedParagraphReadingCurrent(sopReading,owned));
  assert.ok(commitContinuedParagraphReading(reading,owned,values[0].paragraphReadCurrent));assert.ok(continuedParagraphReadingCurrent(reading,owned));admitted++;admittedGroups.push(g.members.map(m=>m.ordinal));
  const body={label:s.label,lines:s.units.map(u=>u.text),result:s.units.map(u=>u.text),unresolved:s.units.map(u=>members.includes(u))},job={doc:owned,sections:[body],profile,automaticScope:scope};let override=null;
  const {sealTranslationAssociationPage,readTranslationAssociationEvidence}=await import('../src/translation-time-association.mjs');
  const entries=owned.sections.map(x=>x===s?body:{}),rows=s.units.map((unit,i)=>Object.freeze({unit,source:body.lines[i],target:body.result[i],disposition:'untranslated'}));
  assert.equal(await sealTranslationAssociationPage({doc:owned,section:s,entry:body,rows,token,revision,readRevision:()=>revision,current:()=>true,verify:()=>false,committedReadings:[reading]}),true);
  const whole=readTranslationAssociationEvidence(owned,entries)[0]?.whole;
  assert.equal(whole?.length,1);assert.equal(whole[0].sourceSHA,p.sourceSHA);assert.equal(whole[0].targetSHA,p.targetSHA);
  assert.deepEqual(whole[0].members.map(m=>m.ordinal),g.members.map(m=>m.ordinal));
  assert.equal(whole[0].automaticStore,false);assert.equal(whole[0].paintAuthority,false);
  const a=app.indexOf('async function reconstructedBodySection('),b=app.indexOf('function card(',a),displayBindings={coverageRevision:()=>revision,termsFor:()=>terms,memoryScopeFor:()=>scope,fileCorrectionScope:()=>'document-scope',scopeFor:()=>profile,memoryPending:false,nativeSelectionEpoch:1,activePrivateEntriesFor:()=>[],reviewedMemoryOverridePresent,prepareReviewedCompleteNativeAssociations,sourceConflictFor:()=>false,findScopedCorrection:(_c,_scope,source)=>source===override?'owner correction':null,corrections:[],guardDomainSenseDraft,readPublicReconstructedPrimaryGroups,readReviewedCompleteNativeGroup,readPublicPrimaryBodyReading,continuedParagraphReadingCurrent};
  const displays=new Function(...Object.keys(displayBindings),app.slice(a,b)+'return {reconstruct:reconstructedBodySection,paragraph:nativeParagraphSection,put:(body,r)=>nativeParagraphReadings.set(body,[r])};')(...Object.values(displayBindings));displays.put(body,reading);
  // The five other MIT whole readings are not current associations under
  // this source-only short-step context. No supplemental card should leak
  // them; the exact committed short reading remains visible exactly once.
  const combined=await displays.reconstruct(job,body);assert.equal(combined,null);assert.deepEqual(displays.paragraph(job,body).section.result,[reading.text]);
  override=s.units[pin.groups[0].rows[0].index].text;assert.equal(await displays.reconstruct(job,body),null);assert.deepEqual(displays.paragraph(job,body).section.result,[reading.text]);negatives++;

  assert.equal(reviewedShortStepTarget(g,owned,{profile,scope:'foreign-scope'}),null);assert.equal(reviewedShortStepTarget(g,owned,{profile:profile==='fab'?'litho':'fab',scope}),null);negatives+=2;
  assert.equal(reviewedShortStepTarget(g,{...owned,publicReconstructedBodyReadingAt:()=>({...proof})},{profile,scope}),null);negatives++;
  assert.equal(reviewedShortStepTarget(g,owned,{profile,scope:null}),null);negatives++;
  const changed=new Map(terms);changed.set('wafer','自訂測試字詞');assert.equal(await make({changedTerms:changed})(members[0],0),undefined);negatives++;
  for(const key of ['exit load lock','resist strip','dry surface passivation']){const edited=new Map(terms);edited.set(key,'自訂測試字詞');assert.equal(await make({changedTerms:edited})(members[0],0),undefined);const same=new Map(terms);Object.defineProperty(same,'userKeys',{value:new Set([key])});assert.equal(await make({changedTerms:same})(members[0],0),undefined);negatives+=2;}
  assert.equal(await make({hit:{text:'已有核准內容'}})(members[0],0),undefined);negatives++;
  assert.equal(await make({groupOverride:true})(members[0],0),undefined);negatives++;
  assert.equal(await make({memberOverride:true})(members[0],0),undefined);negatives++;
  const userKeys=terms.userKeys;assert.ok(userKeys instanceof Set);userKeys.add('exit load lock');assert.equal(continuedParagraphReadingCurrent(sopReading,owned),false);userKeys.delete('exit load lock');assert.equal(continuedParagraphReadingCurrent(sopReading,owned),false);negatives++;
  revision.push('changed');assert.equal(continuedParagraphReadingCurrent(reading,owned),false);revision.pop();assert.equal(continuedParagraphReadingCurrent(reading,owned),false);negatives++;
 }
 assert.equal(provider,0);assert.equal(negatives,17);assert.equal(admitted,1);assert.equal(held,0);return {groups:groups.length,admitted,held,provider,negatives,admittedGroups};
}

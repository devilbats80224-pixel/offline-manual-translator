import {verifyCornellCurrentParagraphArchive} from './cornell-current-paragraph-archive-proof.mjs';
// Actual exact public-source whole paragraph, existing shared app branch.
// Source extraction only, no model, browser, source publication or paint.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile,realpath} from 'node:fs/promises';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {extractNativePdfPageText} from '../src/native-page-text.mjs';
import {bindNativeItemOwnershipDocument} from '../src/native-item-ownership.mjs';
import {nativeSemanticGroupsForPage,translateNativeContinuedParagraph,completeParagraphParts,completeParagraphSentences,commitContinuedParagraphReading,continuedParagraphReadingCurrent} from '../src/source-semantic-group.mjs';
import {reviewedNativeParagraphPins} from '../src/reviewed-native-paragraph-pins.mjs';
import {parseGlossary,nativeParagraphMemberEstablished,splitLong,renderText} from '../src/core.mjs';
import {defaultTerms} from '../src/glossary.mjs';
import {resolveScopedLexicalTerms,scopedLexicalConflict} from '../src/scoped-lexical-resolution.mjs';
import {deriveConsumableTerms,catalogConflict} from '../src/document-consumables.mjs';
import {applyCatalogFacts} from '../src/public-catalog.mjs';
import {reviewedCorpusTerms} from '../src/verified-corpus-terms.mjs';
import {verifiedPublicSource} from '../src/verified-public-query.mjs';
import {makeWorkspace,readWorkspace} from '../src/workspace.mjs';
import {prepareReviewedCompleteNativeAssociations,reviewedNativeCompleteGroupsForPage,reviewedPinnedParagraphCandidatesForPage} from '../src/source-semantic-group.mjs';
import {prepareClosedPublisherCaptionGroup,closedPublisherCaptionMember,prepareReviewedClosedFragmentGroup} from '../src/native-closed-caption-group.mjs';
import {readPublicPrimaryBodyReading} from '../src/public-technical-phrases.mjs';
import {reviewedMemoryOverridePresent} from '../src/reviewed-memory-revalidation.mjs';
import {detectAutomaticMemoryScopeForDocument} from '../src/automatic-translation-memory.mjs';
import {acceptsApprovedEtchText} from '../src/etch-equipment-terms.mjs';
import {acceptsApprovedBrandText} from '../src/approved-consumable-brands.mjs';
import {captureDocumentSourceContext,captureImageCoverageContext,pageSourceContextCurrent} from '../src/upload-coverage.mjs';
import {captureAutomaticMemberMemory,serializeAutomaticMemory,detectAutomaticMemoryScope} from '../src/automatic-translation-memory.mjs';
import {detectDocumentProfile} from '../src/document-profile.mjs';
import {maintenanceContext} from '../src/translation-quality.mjs';
import {prepareNativeMainBodyProjection} from '../src/native-main-body-projection.mjs';
const H=x=>createHash('sha256').update(x).digest('hex');
export async function verifyReviewedNativeParagraphSource(doc,app,sourceBytes){
 const pins=reviewedNativeParagraphPins.filter(r=>r.edition===doc.fileDigest);if(!pins.length)return {groups:0,members:0,provider:0,negatives:0};
 const owned={...doc,nativeSourceItemAt:bindNativeItemOwnershipDocument(doc.sections,doc.fileDigest)};
 if(pins.length===10&&pins.some(r=>!nativeSemanticGroupsForPage(owned,r.page-1).some(g=>g.role==='native-continued-paragraph'&&H(g.source)===r.sourceSHA)))return verifyCornellCurrentParagraphArchive(owned,pins,sourceBytes);
 const start=app.indexOf('async function paragraphDraft(u,lane)'),end=app.indexOf('async function resolveDraft(u,lane)',start);assert.ok(start>=0&&end>start);
 const run=new Function('bindings','const {paragraphByUnit,paragraphPromises,coverageRevision,j,signal,coverageDoc,index,s,automaticRevision,terms,batchTerms,batchSession,batchSessionState,paragraphMemory,paragraphMemoryStamp,captureAutomaticMemberMemory,serializeAutomaticMemory,pageSourceContextCurrent,alternatePageContext,paragraphBlocked,currentAutomaticHit,nativeParagraphMemberEstablished,splitLong,completeParagraphParts,completeParagraphSentences,translateNativeContinuedParagraph,maintenance,renderText,translateDraft,requestMeta,renderContext,acceptsApprovedEtchText,acceptsApprovedBrandText}=bindings;let automaticMemory=bindings.automaticMemory;'+app.slice(start,end)+'return paragraphDraft;');
 const profile=detectDocumentProfile(owned.sections),scope=detectAutomaticMemoryScopeForDocument(owned,profile),baseline=parseGlossary(defaultTerms(profile)),facts=applyCatalogFacts(deriveConsumableTerms(owned.sections),owned.sections,[]),resolved=resolveScopedLexicalTerms({defaults:baseline,current:baseline,catalogue:facts,reviewed:reviewedCorpusTerms(owned.sections,owned.fileDigest),reviewedAuthoritative:!!verifiedPublicSource(owned.fileDigest)}),terms=resolved.terms,docSource=captureDocumentSourceContext(owned);assert.equal(profile,'litho');assert.ok(docSource);
 let groups=0,membersCount=0,provider=0,negatives=0,lastGroup,lastReading;const conditionalFindModes=[],freshReadings=[];
 for(const pin of pins){
  const candidates=nativeSemanticGroupsForPage(owned,pin.page-1).filter(g=>g.role==='native-continued-paragraph'&&H(g.source)===pin.sourceSHA);assert.equal(candidates.length,1);const group=candidates[0],section=owned.sections[pin.page-1],members=group.members.map(m=>section.units[m.ordinal]);
  assert.deepEqual(group.members.map(m=>m.ordinal+1),pin.members.map(m=>m.ordinal));assert.equal(group.sourceProvenance,'native-item-bound');
  const memory=[],revision=['fixed-native-source'],token=captureImageCoverageContext(owned,pin.page,revision,docSource),nativePageLines=section.units.map(u=>u.text),nativeDocumentLines=owned.sections.slice(0,2).flatMap(s=>s.units.map(u=>u.text));assert.ok(token);
  const adjacent=delta=>{const s=owned.sections[pin.page-1+delta];return s?{page:s.p,lines:s.units.map(u=>u.text)}:null;};
  const renderContext={nativePageLines,nativeDocumentLines,nativeAdjacentPageLines:{prev:adjacent(-1),next:adjacent(1)},documentScope:scope,documentDigest:owned.fileDigest,sourcePage:pin.page,maintenanceContext:maintenanceContext(nativePageLines),documentMaintenanceContext:maintenanceContext(nativeDocumentLines),nativeDocumentRef:owned,nativeSectionRef:section,nativePageUnits:section.units,nativePageRotation:section.view.rotation,nativePageView:section.view};
  const bindings={paragraphByUnit:new Map(members.map(u=>[u,{group,members}])),paragraphPromises:new Map(),coverageRevision:()=>revision,j:{doc:owned,profile,automaticScope:scope},signal:{aborted:false},coverageDoc:owned,index:pin.page-1,s:section,automaticRevision:revision.slice(),terms,batchTerms:JSON.stringify([...terms]),batchSession:undefined,batchSessionState:'null',automaticMemory:memory,paragraphMemory:memory,paragraphMemoryStamp:serializeAutomaticMemory(memory),captureAutomaticMemberMemory,serializeAutomaticMemory,pageSourceContextCurrent,alternatePageContext:token,paragraphBlocked:()=>false,currentAutomaticHit:async()=>null,nativeParagraphMemberEstablished,splitLong,completeParagraphParts,completeParagraphSentences,translateNativeContinuedParagraph,maintenance:renderContext.maintenanceContext,renderText,translateDraft:async()=>{provider++;throw Error('reviewed paragraph must not call inference');},requestMeta:()=>null,renderContext,acceptsApprovedEtchText,acceptsApprovedBrandText};
  const draft=run(bindings),values=await Promise.all(members.map(u=>draft(u,0)));const read=values[0]?.nativeParagraph;
  assert.ok(read&&read.reviewedWholeParagraph===true,'reviewed whole source must recover through actual app '+pin.sourceSHA.slice(0,8));assert.equal(H(read.text),pin.targetSHA);assert.equal(read.paintAuthority,false);assert.equal(read.automaticMemory,false);assert.ok(values.every((v,i)=>v.nativeParagraph===read&&v.u===members[i]&&v.a.untranslated===true&&v.a.text===members[i].text));assert.ok(members.every(u=>u.tr===null));assert.equal(provider,0);
  assert.ok(commitContinuedParagraphReading(read,owned,values[0].paragraphReadCurrent));assert.ok(continuedParagraphReadingCurrent(read,owned));
  const body={label:section.label,lines:section.units.map(u=>u.text),result:section.units.map(u=>u.orig),unresolved:section.units.map(u=>members.includes(u))},raw=JSON.stringify(body),projected=prepareNativeMainBodyProjection({doc:owned,body,records:[read],current:()=>true});
  assert.ok(projected?.current(),'independently pinned committed paragraph must appear in main BODY');assert.equal(projected.result[group.members[0].ordinal],pin.target);assert.equal(projected.groups[0].priorReviewedParagraphRole,'reviewed-native-paragraph-v1');assert.equal(projected.result.filter(x=>x===pin.target).length,1);assert.equal(JSON.stringify(body),raw);assert.ok(group.members.slice(1).every(m=>projected.result[m.ordinal]===''));assert.equal(prepareNativeMainBodyProjection({doc:owned,body,records:[{...read}],current:()=>true}),null);freshReadings.push(read);
  if(pin.sourceSHA==='c3062879b15dbf906f789cbe4a6ef988b2dbd7933140da6c65a7897cfb488f66'){
   assert.notEqual(H(read.text),'202eecc59ee021df10fe8d73f9e71aa6d9324e201e92defa10e7df047aebace2');
   assert.equal(bindings.j.sessionContextualEntries,undefined);conditionalFindModes.push('ordinary');
   // Same actual shared paragraph branch, distinct SOP session and request
   // cache with no private or durable memory. Do not simulate model success.
   const session=[],sop={...bindings,paragraphPromises:new Map(),j:{...bindings.j,sessionContextualEntries:session},batchSession:session,batchSessionState:JSON.stringify(session)};
   const sd=run(sop),sv=await Promise.all(members.map(u=>sd(u,0))),sr=sv[0]?.nativeParagraph;
   assert.ok(sr&&sr!==read&&sr.reviewedWholeParagraph===true);assert.equal(H(sr.text),pin.targetSHA);assert.ok(sv.every((v,i)=>v.nativeParagraph===sr&&v.u===members[i]&&v.a.untranslated===true&&v.a.text===members[i].text));assert.equal(provider,0);assert.equal(sr.paintAuthority,false);assert.equal(sr.automaticMemory,false);
   assert.ok(commitContinuedParagraphReading(sr,owned,sv[0].paragraphReadCurrent));assert.ok(continuedParagraphReadingCurrent(sr,owned));conditionalFindModes.push('sop-session');
   const changed=new Map(terms);changed.set('chuck','測試不同夾盤術語');let blockedCalls=0;
   assert.equal(await translateNativeContinuedParagraph(group,owned,{current:()=>true,reviewedTerms:changed,reviewedProfile:profile,translate:async()=>{blockedCalls++;return null;}}),null);assert.ok(blockedCalls>=1);negatives++;
   assert.ok(members.every(u=>u.tr===null));
  }
  if(groups===0){
   // A changed relevant term is not replaced by the old reviewed target.
   const changed=new Map(terms);changed.set('wafer','測試自訂詞');let calls=0;
   const bad=await translateNativeContinuedParagraph(group,owned,{current:()=>true,reviewedTerms:changed,reviewedProfile:profile,translate:async()=>{calls++;return null;}});assert.equal(bad,null);assert.equal(calls,1);negatives++;
   const foreign={...owned,fileDigest:'0'.repeat(64)};assert.equal(await translateNativeContinuedParagraph(group,foreign,{current:()=>true,reviewedTerms:terms,reviewedProfile:profile,translate:async()=>{throw Error('foreign inference');}}),null);negatives++;
   assert.equal(await translateNativeContinuedParagraph(group,owned,{current:()=>false,reviewedTerms:terms,reviewedProfile:profile,translate:async()=>{throw Error('stale inference');}}),null);negatives++;
  }
  groups++;membersCount+=members.length;lastGroup=group;lastReading=read;
 }
 const lastMember=lastGroup.members.at(-1),lastSection=owned.sections[lastMember.page-1],neighbor=lastSection.units[lastMember.ordinal+1]??owned.sections[lastMember.page]?.units?.[0];assert.ok(neighbor);const text=neighbor.text;neighbor.text=text+' drift';try{assert.equal(continuedParagraphReadingCurrent(lastReading,owned),false);}finally{neighbor.text=text;}assert.equal(continuedParagraphReadingCurrent(lastReading,owned),false);negatives++;
 assert.equal(groups,10);assert.equal(membersCount,22);assert.equal(provider,0);assert.equal(negatives,5);assert.deepEqual(conditionalFindModes,['ordinary','sop-session']);const reopen=await verifyPinnedParagraphMainReopen({doc:owned,app,sourceBytes,readings:freshReadings});assert.deepEqual(reopen,{ordinary:10,sop:10,independentHeld:true,correctionHeld:true});return {groups,members:membersCount,provider,negatives,conditionalFindModes,reopen,sourceOnly:true,paintAuthority:false,automaticStore:false};
}

// One original binary reopen for all groups, not one source re-extraction
// per paragraph. Reprove the exact current source and both ordinary/SOP
// session paths using the actual app restore/main functions.
async function verifyPinnedParagraphMainReopen({doc,app,sourceBytes,readings}){
 assert.equal(H(sourceBytes),doc.fileDigest);
 const bodies=doc.sections.map(s=>({label:s.label,lines:s.units.map(u=>u.text),result:s.units.map(u=>u.orig),unresolved:s.units.map((_,i)=>readings.some(r=>r.members.some(m=>m.page===s.p&&m.ordinal===i)))}));
 const workspace=await makeWorkspace([{file:new File([sourceBytes],'source.pdf',{type:'application/pdf'}),sections:bodies}],'','litho'),saved=await readWorkspace(workspace),bytes=new Uint8Array(await saved.jobs[0].file.arrayBuffer());
 assert.equal(H(bytes),doc.fileDigest);assert.deepEqual(saved.jobs[0].sections.map(b=>[b.lines,b.result,b.unresolved]),bodies.map(b=>[b.lines,b.result,b.unresolved]));
 const task=getDocument({data:bytes.slice(),disableFontFace:true,useSystemFonts:false,isEvalSupported:false,verbosity:VerbosityLevel.ERRORS});
 try{
  const pdf=await task.promise,sections=[],scannedPages=[];for(let p=1;p<=pdf.numPages;p++){const pg=await pdf.getPage(p),raw=await pg.getTextContent();if(!raw.items.some(x=>x.str?.trim()))scannedPages.push(p);sections.push((await extractNativePdfPageText({pg,raw,view:pg.getViewport({scale:1}),p,OPS})).section);pg.cleanup();}
  const d={fileDigest:doc.fileDigest,sections,scannedPages,renderComparison(){throw Error('no physical grant');},nativeSourceItemAt:bindNativeItemOwnershipDocument(sections,doc.fileDigest)};
  const profile=detectDocumentProfile(sections),scope=detectAutomaticMemoryScopeForDocument(d,profile),defaults=parseGlossary(defaultTerms(profile)),facts=applyCatalogFacts(deriveConsumableTerms(sections),sections,[]),resolved=resolveScopedLexicalTerms({defaults,current:defaults,catalogue:facts,reviewed:reviewedCorpusTerms(sections,d.fileDigest),reviewedAuthoritative:!!verifiedPublicSource(d.fileDigest)}),terms=resolved.terms;
  const start=app.indexOf('async function restoreMainBodyGroups('),end=app.indexOf('// The complete reading spans',start);assert.ok(start>=0&&end>start);
  const nativeParagraphReadings=new WeakMap(),nativeParagraphAttempts=new WeakMap(),reviewedCompleteAssociationReadings=new WeakMap(),revision=['actual pinned original reopen'];let blocked=null;
  const context=(doc,index)=>{const native=doc.sections[index],nativePageLines=native.units.map(u=>u.text),nativeDocumentLines=sections.slice(0,2).flatMap(s=>s.units.map(u=>u.text)),adjacent=offset=>{const s=sections[index+offset];return s?{page:s.p,lines:s.units.map(u=>u.text)}:null;};return {nativePageLines,nativeDocumentLines,nativeAdjacentPageLines:{prev:adjacent(-1),next:adjacent(1)},maintenanceContext:maintenanceContext(nativePageLines),documentMaintenanceContext:maintenanceContext(nativeDocumentLines),sourcePage:index+1,documentScope:scope,documentDigest:d.fileDigest,nativeDocumentRef:d,nativeSectionRef:native,nativePageUnits:native.units,nativePageRotation:native.view.rotation,nativePageView:native.view};};
  const bindings={scopeFor:()=>profile,memoryPending:false,termsFor:()=>terms,coverageRevision:()=>revision,memoryScopeFor:()=>profile,fileCorrectionScope:()=>profile+':exact',activePrivateEntriesFor:()=>[],captureImageCoverageContext,pageSourceContextCurrent,sourceConflictFor:source=>source===blocked||Boolean(catalogConflict(source,facts)??scopedLexicalConflict(source,resolved)),reviewedMemoryOverridePresent,corrections:[],findScopedCorrection:()=>null,prepareReviewedCompleteNativeAssociations,reviewedNativeCompleteGroupsForPage,reviewedPinnedParagraphCandidatesForPage,maintenanceRenderingContext:context,chamberScopeFor:()=>null,documentMaintenanceFor:()=>false,readPublicPrimaryBodyReading,completeParagraphSentences,splitLong,nativeParagraphMemberEstablished,prepareClosedPublisherCaptionGroup,closedPublisherCaptionMember,prepareReviewedClosedFragmentGroup,memoryOption:{checkbox:{checked:true}},automaticMemory:[],captureAutomaticMemberMemory,translateNativeContinuedParagraph,acceptsApprovedEtchText,acceptsApprovedBrandText,commitContinuedParagraphReading,continuedParagraphReadingCurrent,nativeParagraphReadings,nativeParagraphAttempts,reviewedCompleteAssociationReadings,registerNativeParagraphPhysicalReadings:(_j,_b,options)=>assert.equal(options.excludePinned,true)};
  const restore=new Function(...Object.keys(bindings),app.slice(start,end)+'return restoreMainBodyGroups;')(...Object.values(bindings));
  const counts={ordinary:0,sop:0};
  for(const mode of Object.keys(counts)){
   const rows=structuredClone(saved.jobs[0].sections),j={doc:d,sections:rows,profile,automaticScope:scope,docConsumables:facts,sessionContextualEntries:mode==='sop'?[]:undefined};
   for(const row of rows){const page=sections.find(s=>s.label===row.label).p,expected=readings.filter(r=>r.members[0].page===page);if(!expected.length)continue;
    const before=JSON.stringify(row);await restore(j,row);const records=nativeParagraphReadings.get(row)??[],projection=prepareNativeMainBodyProjection({doc:d,body:row,records,current:()=>true});assert.ok(projection?.current());assert.equal(projection.groups.length,expected.length);
    for(const reading of expected){const group=projection.groups.find(g=>g.sourceSHA===H(reading.source));assert.ok(group);assert.equal(group.priorReviewedParagraphRole,'reviewed-native-paragraph-v1');assert.equal(group.targetSHA,H(reading.text));assert.equal(projection.result[group.members[0].ordinal-1],reading.text);counts[mode]++;}
    assert.equal(JSON.stringify(row),before);assert.ok(sections[page-1].units.every(u=>u.tr===null));
   }
  }
  const first=readings[0],page=first.members[0].page,i=first.members[0].ordinal,other=structuredClone(saved.jobs[0].sections[page-1]),j={doc:d,sections:[other],profile,automaticScope:scope,docConsumables:facts,sessionContextualEntries:[]};
  other.result[i]='使用者已翻譯';other.unresolved[i]=false;const before=JSON.stringify(other);await restore(j,other,new Set([sections[page-1].units[i]]));assert.equal(JSON.stringify(other),before);assert.ok(!(nativeParagraphReadings.get(other)??[]).some(r=>r.source===first.source));
  const corrected=structuredClone(saved.jobs[0].sections[page-1]);j.sections=[corrected];blocked=sections[page-1].units[i].text;await restore(j,corrected);assert.ok(!(nativeParagraphReadings.get(corrected)??[]).some(r=>r.source===first.source));blocked=null;
  return {...counts,independentHeld:true,correctionHeld:true};
 }finally{await task.destroy();}
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){const root=await realpath(process.argv[2]),manifest=await readFile(resolve(root,'manifest.json'));assert.equal(H(manifest),'18712042fed9d8f5d6cf903f365b2892f6be934f14910747b55de0e0e0e498a5');const m=JSON.parse(manifest).rows.find(r=>r.id==='asml-cornell-stepper-training'),bytes=new Uint8Array(await readFile(resolve(root,'fixtures',m.id+'.pdf')));assert.equal(H(bytes),m.sha256);assert.equal(bytes.length,m.bytes);const task=getDocument({data:bytes.slice(),isEvalSupported:false,disableFontFace:true,useSystemFonts:false,verbosity:VerbosityLevel.ERRORS});try{const pdf=await task.promise,sections=[];for(let page=1;page<=pdf.numPages;page++){const pg=await pdf.getPage(page),raw=await pg.getTextContent();sections.push((await extractNativePdfPageText({pg,raw,view:pg.getViewport({scale:1}),p:page,OPS})).section);}const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');console.log(JSON.stringify(await verifyReviewedNativeParagraphSource({fileDigest:m.sha256,sections,renderComparison(){}},app,bytes)));}finally{await task.destroy();}}

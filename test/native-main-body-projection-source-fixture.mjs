import {hasCurrentApprovedNativeWholeRecipe} from '../src/approved-native-group-source.mjs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {prepareNativeMainBodyProjection,nativeMainBodyProjectionRevoked} from '../src/native-main-body-projection.mjs';
import {continuedParagraphReadingCurrent,currentApprovedCommittedParagraphReading} from '../src/source-semantic-group.mjs';
import {makeWorkspace,readWorkspace} from '../src/workspace.mjs';
const H=s=>createHash('sha256').update(s).digest('hex');
// Existing actual source fixture supplies a genuinely committed reviewed
// group; no fabricated brand, new provider, raw publication or paint.
export async function verifyNativeMainBodyProjectionSource({doc,section,reading,sourceBytes,appSource=null}){
 const approved=currentApprovedCommittedParagraphReading(reading,doc,section.p);
 if(!['native-reviewed-complete-reading','native-reviewed-singleton'].includes(reading.group.role)||reading.members.length>5||reading.members.length<2&&!approved?.singleMemberMainRole)return;
 const indices=reading.members.map(m=>m.ordinal),body={label:section.label,lines:section.units.map(u=>u.text),result:section.units.map(u=>u.orig),unresolved:section.units.map((_,i)=>indices.includes(i))};
 const before=JSON.stringify(body),args={doc,body,records:[reading],current:()=>true};
 const projection=prepareNativeMainBodyProjection(args);assert.ok(projection?.current());
 assert.deepEqual(projection.raw,body.result);assert.equal(projection.result[indices[0]],reading.text);
 assert.ok(indices.slice(1).every(i=>projection.result[i]===''));assert.equal(projection.result.filter(v=>v===reading.text).length,1);
 assert.deepEqual(projection.groups,[{members:indices.map(i=>({page:section.p,ordinal:i+1})),sourceSHA:H(reading.source),targetSHA:H(reading.text),...(projection.groups[0].closedFragmentRole?{closedFragmentRole:projection.groups[0].closedFragmentRole}:{}),...(approved?.singleMemberMainRole?{singleMemberMainRole:approved.singleMemberMainRole}:{})}]);
 assert.equal(JSON.stringify(body),before);assert.ok(indices.every(i=>section.units[i].tr===null));
 if(reading.group.role==='native-reviewed-singleton'){
  const sourceApp=appSource??await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),a=sourceApp.indexOf('function hideReviewedCrossPageCard('),z=sourceApp.indexOf('function refreshReviewedCrossPageCards(',a),q=sourceApp.indexOf('function nativeParagraphSection('),r=sourceApp.indexOf('// Main BODY',q);
  assert.ok(a>=0&&z>a&&q>=0&&r>q);
  const sideBody=structuredClone(body),sideJob={doc,sections:[sideBody]},sideRecords=new WeakMap([[sideBody,[reading]]]),mountedMain=new Map(),sideCards=new Map();
  const node=()=>({hidden:false,dataset:{},children:[],replaceChildren(...children){this.children=children;},append(...children){this.children.push(...children);}});
  const api=new Function('current','nativeParagraphReadings','nativeMainBodyProjectionRevoked','continuedParagraphReadingCurrent','memoryPending','visibleNativeMainBodyCards','visibleReviewedCrossPageCards','document',sourceApp.slice(q,r)+sourceApp.slice(a,z)+'return {mountReviewedSingletonCard,refreshReviewedCrossPageCard};')(sideJob,sideRecords,nativeMainBodyProjectionRevoked,continuedParagraphReadingCurrent,false,mountedMain,sideCards,{createElement:node});
  const el=node();api.mountReviewedSingletonCard(el,sideJob,sideBody);const side=el.children[0],record=sideCards.get(side);assert.equal(side.hidden,false);
  const main=prepareNativeMainBodyProjection({doc,body:sideBody,records:[reading],current:()=>true});assert.ok(main?.current());
  mountedMain.set({}, {j:sideJob,body:{...sideBody},projection:main});api.refreshReviewedCrossPageCard(record);assert.equal(side.hidden,false,'foreign mounted body must not suppress');
  mountedMain.clear();mountedMain.set({}, {j:sideJob,body:sideBody,projection:main});api.refreshReviewedCrossPageCard(record);assert.equal(side.hidden,true,'current exact main must suppress previously visible singleton side');
  mountedMain.clear();api.refreshReviewedCrossPageCard(record);assert.equal(side.hidden,false,'without a main mount the current singleton fallback stays visible');
  mountedMain.set({}, {j:sideJob,body:sideBody,projection:main});const old=sideBody.result[indices[0]];sideBody.result[indices[0]]='foreign';assert.equal(main.current(),false);api.refreshReviewedCrossPageCard(record);assert.equal(side.hidden,true);
  sideBody.result[indices[0]]=old;mountedMain.clear();api.refreshReviewedCrossPageCard(record);assert.equal(side.hidden,true,'revoked body cannot revive supplemental after ABA');
 }

 assert.equal(prepareNativeMainBodyProjection({...args,doc:{...doc}}),null);
 assert.equal(prepareNativeMainBodyProjection({...args,records:[{...reading}]}),null);
 assert.equal(prepareNativeMainBodyProjection({...args,records:[reading,{...reading}]}),null);
 const old=body.result[indices[0]];body.result[indices[0]]='獨立正文';assert.equal(projection.current(),false);body.result[indices[0]]=old;assert.equal(projection.current(),false);assert.equal(prepareNativeMainBodyProjection(args),null);
 let live=true;const freshBody=structuredClone(body),fresh=prepareNativeMainBodyProjection({...args,body:freshBody,current:()=>live});assert.ok(fresh?.current());live=false;assert.equal(fresh.current(),false);live=true;assert.equal(fresh.current(),false);
 // Exact real app DOM-writing functions, controlled slots only. No browser
 // object or native placement is fabricated; the proof is a real committed
 // original source group supplied by the mandatory native source fixture.
 const uiBody=structuredClone(body),job={doc,sections:[uiBody]},records=new WeakMap([[uiBody,Object.freeze([reading])]]);
 const app=appSource??await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),start=app.indexOf('function mainBodyProjection('),end=app.indexOf('async function restoreMainBodyGroups(',start);assert.ok(start>=0&&end>start);
 const api=new Function('nativeParagraphReadings','nativeSplitClipReadings','memoryPending','prepareNativeMainBodyProjection','hasCurrentApprovedNativeWholeRecipe','current',app.slice(start,end)+'return {refreshMainBodyProjection,clearMainBodyProjection};')(records,new WeakMap(),false,prepareNativeMainBodyProjection,hasCurrentApprovedNativeWholeRecipe,job);
 const pre={textContent:uiBody.result.join('\n'),dataset:{}},note={hidden:true},slot={j:job,body:uiBody,pre,note,projection:null};
 assert.ok(!pre.textContent.includes(reading.text));assert.ok(api.refreshMainBodyProjection(slot)?.current());
 assert.ok(pre.textContent.includes(reading.text));assert.equal(pre.textContent.split(reading.text).length,2);assert.deepEqual(JSON.parse(pre.dataset.nativeBodyResults),uiBody.result);assert.deepEqual(JSON.parse(pre.dataset.nativeBodyGroups),projection.groups);assert.equal(note.hidden,false);
 uiBody.result[indices[0]]='另一筆正文';assert.equal(api.refreshMainBodyProjection(slot),null);assert.equal(pre.textContent,uiBody.result.join('\n'));assert.equal(note.hidden,true);assert.equal(pre.dataset.nativeBodyGroups,undefined);
 uiBody.result[indices[0]]=old;assert.equal(api.refreshMainBodyProjection(slot),null);assert.ok(!pre.textContent.includes(reading.text));
 // Re-render the actual supplementary selector after observed ABA. Only
 // that exact body+committed reading is revoked; another fresh body stays
 // eligible, and current source-domain reading authority is not changed.
 const a=app.indexOf('function nativeParagraphSection('),z=app.indexOf('// Main BODY',a);assert.ok(a>=0&&z>a);
 const supplemental=new Function('nativeParagraphReadings','memoryPending','continuedParagraphReadingCurrent','nativeMainBodyProjectionRevoked',app.slice(a,z)+'return nativeParagraphSection;')(records,false,continuedParagraphReadingCurrent,nativeMainBodyProjectionRevoked);
 assert.equal(nativeMainBodyProjectionRevoked(uiBody,reading),true);assert.equal(supplemental(job,uiBody),null);
 const another=structuredClone(body),anotherJob={doc,sections:[another]};records.set(another,Object.freeze([reading]));
 assert.equal(nativeMainBodyProjectionRevoked(another,reading),false);assert.ok(supplemental(anotherJob,another)?.current());assert.ok(continuedParagraphReadingCurrent(reading,doc));
 const saved=await makeWorkspace([{file:new File([sourceBytes],'source.pdf',{type:'application/pdf'}),sections:[body]}],'','fab');
 const reopened=await readWorkspace(saved);assert.deepEqual(reopened.jobs[0].sections[0].result,body.result);assert.deepEqual(reopened.jobs[0].sections[0].unresolved,body.unresolved);
 assert.equal(H(new Uint8Array(await reopened.jobs[0].file.arrayBuffer())),doc.fileDigest);
 // The raw snapshot has no projected target / authority and can't project
 // without a new genuine current reviewed transaction for this document.
 assert.equal(prepareNativeMainBodyProjection({...args,body:reopened.jobs[0].sections[0],records:[]}),null);
}

// Actual binary workspace reopen: the original PDF is independently parsed
// again and its current scoped association is reminted by the real app
// function. No saved projection, provider or native painting is accepted.
export async function verifyNativeMainBodyRestoreSource({doc,section,reading,sourceBytes,appSource=null,ordinary=true,expectGroup=true}){
 const {getDocument,OPS,VerbosityLevel}=await import('pdfjs-dist/legacy/build/pdf.mjs');
 const {extractNativePdfPageText}=await import('../src/native-page-text.mjs'),{bindNativeItemOwnershipDocument}=await import('../src/native-item-ownership.mjs');
 const {preparePublicReconstructedBodyReading,readPublicReconstructedBodyReading}=await import('../src/public-reconstructed-body-reading.mjs');
 const {parseGlossary,nativeParagraphMemberEstablished,splitLong}=await import('../src/core.mjs'),{defaultTerms}=await import('../src/glossary.mjs');
 const {detectDocumentProfile}=await import('../src/document-profile.mjs'),{detectAutomaticMemoryScopeForDocument,captureAutomaticMemberMemory}=await import('../src/automatic-translation-memory.mjs');
 const {deriveConsumableTerms,catalogConflict}=await import('../src/document-consumables.mjs'),{applyCatalogFacts}=await import('../src/public-catalog.mjs');
 const {reviewedCorpusTerms}=await import('../src/verified-corpus-terms.mjs'),{verifiedPublicSource}=await import('../src/verified-public-query.mjs'),{resolveScopedLexicalTerms,scopedLexicalConflict}=await import('../src/scoped-lexical-resolution.mjs');
 const {captureImageCoverageContext,pageSourceContextCurrent}=await import('../src/upload-coverage.mjs'),{reviewedMemoryOverridePresent}=await import('../src/reviewed-memory-revalidation.mjs');
 const {readPublicPrimaryBodyReading}=await import('../src/public-technical-phrases.mjs'),{maintenanceContext}=await import('../src/translation-quality.mjs');
 const {acceptsApprovedEtchText}=await import('../src/etch-equipment-terms.mjs'),{acceptsApprovedBrandText}=await import('../src/approved-consumable-brands.mjs');
 const {prepareReviewedCompleteNativeAssociations,reviewedNativeCompleteGroupsForPage,reviewedNativeSingletonGroupsForPage,reviewedPinnedParagraphCandidatesForPage,completeParagraphSentences,translateNativeContinuedParagraph,commitContinuedParagraphReading,continuedParagraphReadingCurrent}=await import('../src/source-semantic-group.mjs');
 const {prepareClosedPublisherCaptionGroup,closedPublisherCaptionMember,prepareReviewedClosedFragmentGroup}=await import('../src/native-closed-caption-group.mjs');
 const indices=reading.members.map(m=>m.ordinal),body={label:section.label,lines:section.units.map(u=>u.text),result:section.units.map(u=>u.orig),unresolved:section.units.map((_,i)=>indices.includes(i))};
 const saved=await makeWorkspace([{file:new File([sourceBytes],'source.pdf',{type:'application/pdf'}),sections:[body]}],'','fab'),workspace=await readWorkspace(saved),bytes=new Uint8Array(await workspace.jobs[0].file.arrayBuffer());
 assert.equal(H(bytes),doc.fileDigest);const task=getDocument({data:bytes.slice(),disableFontFace:true,useSystemFonts:false,isEvalSupported:false,verbosity:VerbosityLevel.ERRORS});
 try{
  const pdf=await task.promise,sections=[],raws=[],scannedPages=[];for(let p=1;p<=pdf.numPages;p++){const pg=await pdf.getPage(p),raw=await pg.getTextContent();if(!raw.items.some(x=>x.str?.trim()))scannedPages.push(p);raws.push(raw);sections.push((await extractNativePdfPageText({pg,raw,view:pg.getViewport({scale:1}),p,OPS})).section);pg.cleanup();}
  const page=section.p,native=sections[page-1],token=await preparePublicReconstructedBodyReading({source:bytes,edition:doc.fileDigest,pageCount:pdf.numPages,raw:raws[page-1],section:native,sections});assert.ok(token);
  const reopenedDoc={fileDigest:doc.fileDigest,sections,...(reading.members.length===1?{scannedPages}:{}),renderComparison(){throw Error('no physical grant');},nativeSourceItemAt:bindNativeItemOwnershipDocument(sections,doc.fileDigest),publicReconstructedBodyReadingAt:p=>p===page?readPublicReconstructedBodyReading(token):null};assert.notEqual(reopenedDoc,doc);
  const profile=detectDocumentProfile(sections),scope=detectAutomaticMemoryScopeForDocument(reopenedDoc,profile),defaults=parseGlossary(defaultTerms(profile)),facts=applyCatalogFacts(deriveConsumableTerms(sections),sections,[]),resolved=resolveScopedLexicalTerms({defaults,current:defaults,catalogue:facts,reviewed:reviewedCorpusTerms(sections,doc.fileDigest),reviewedAuthoritative:reading.members.length===1?!!verifiedPublicSource(doc.fileDigest):true}),terms=resolved.terms;
  const nativeParagraphReadings=new WeakMap(),nativeParagraphAttempts=new WeakMap(),reviewedCompleteAssociationReadings=new WeakMap(),row=workspace.jobs[0].sections[0],job={doc:reopenedDoc,sections:[row],profile,automaticScope:scope,docConsumables:facts,sessionContextualEntries:[]},revision=['exact restored source'];let blocked=null;
  const nativePageLines=native.units.map(u=>u.text),nativeDocumentLines=sections.slice(0,2).flatMap(s=>s.units.map(u=>u.text)),adjacent=offset=>{const s=sections[page-1+offset];return s?{page:s.p,lines:s.units.map(u=>u.text)}:null;};
  const context={nativePageLines,nativeDocumentLines,nativeAdjacentPageLines:{prev:adjacent(-1),next:adjacent(1)},maintenanceContext:maintenanceContext(nativePageLines),documentMaintenanceContext:maintenanceContext(nativeDocumentLines),sourcePage:page,documentScope:scope,documentDigest:doc.fileDigest,nativeDocumentRef:reopenedDoc,nativeSectionRef:native,nativePageUnits:native.units,nativePageRotation:native.view.rotation,nativePageView:native.view};
  const app=appSource??await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),start=app.indexOf('async function restoreMainBodyGroups('),end=app.indexOf('// The complete reading spans',start);assert.ok(start>=0&&end>start);
  let restoredPhysicalAttempts=0,restoredRegistration=()=>{};
  if(reading.group.role==='native-reviewed-singleton'){
   const a=app.indexOf('function registerNativeParagraphPhysicalReadings('),z=app.indexOf('function nativeCompleteGroupPhysicalReadingsFor(',a);assert.ok(a>=0&&z>a);
   reopenedDoc.prepareNativeParagraphReadingSource=()=>null;
   restoredRegistration=new Function('nativeParagraphReadings','nativeParagraphPhysicalTokens','nativeCompleteGroupPhysicalTokens','bindNativeParagraphPhysicalReading',app.slice(a,z)+'return registerNativeParagraphPhysicalReadings;')(nativeParagraphReadings,new WeakMap(),new WeakMap(),()=>{restoredPhysicalAttempts++;return null;});
  }
  const bindings={scopeFor:()=>profile,memoryPending:false,termsFor:()=>terms,coverageRevision:()=>revision,memoryScopeFor:()=>profile,fileCorrectionScope:()=>profile+':exact',activePrivateEntriesFor:()=>[],captureImageCoverageContext,pageSourceContextCurrent,sourceConflictFor:source=>source===blocked||Boolean(catalogConflict(source,facts)??scopedLexicalConflict(source,resolved)),reviewedMemoryOverridePresent,corrections:[],findScopedCorrection:()=>null,prepareReviewedCompleteNativeAssociations,reviewedNativeCompleteGroupsForPage,reviewedNativeSingletonGroupsForPage,reviewedPinnedParagraphCandidatesForPage,maintenanceRenderingContext:()=>context,chamberScopeFor:()=>null,documentMaintenanceFor:()=>false,readPublicPrimaryBodyReading,completeParagraphSentences,splitLong,nativeParagraphMemberEstablished,prepareClosedPublisherCaptionGroup,closedPublisherCaptionMember,prepareReviewedClosedFragmentGroup,memoryOption:{checkbox:{checked:ordinary}},automaticMemory:[],captureAutomaticMemberMemory,translateNativeContinuedParagraph,acceptsApprovedEtchText,acceptsApprovedBrandText,commitContinuedParagraphReading,continuedParagraphReadingCurrent,nativeParagraphReadings,nativeParagraphAttempts,reviewedCompleteAssociationReadings,registerNativeParagraphPhysicalReadings:restoredRegistration};
  const restore=new Function(...Object.keys(bindings),app.slice(start,end)+'return restoreMainBodyGroups;')(...Object.values(bindings));await restore(job,row);
  const records=nativeParagraphReadings.get(row)??[],fresh=records.find(r=>r.source===reading.source&&r.text===reading.text);
  assert.equal(!!fresh,expectGroup);assert.deepEqual(row.result,body.result);assert.deepEqual(row.unresolved,body.unresolved);assert.ok(native.units.every(u=>u.tr===null));
  if(fresh&&reading.group.role==='native-reviewed-singleton'){
   assert.equal(restoredPhysicalAttempts,0,'newly restored singleton must not enter physical registration');
   restoredRegistration(job,row);assert.equal(restoredPhysicalAttempts,1,'ordinary existing native singleton registration path is unchanged');
  }

  if(fresh){const projected=prepareNativeMainBodyProjection({doc:reopenedDoc,body:row,records,current:()=>true});assert.ok(projected?.current());assert.equal(projected.result[indices[0]],reading.text);assert.ok(indices.slice(1).every(i=>projected.result[i]===''));
   // New current manual correction and ABA cannot resurrect the same reading.
   blocked=native.units[indices[0]].text;assert.equal(projected.current(),false);blocked=null;assert.equal(projected.current(),false);
   const wrong=structuredClone(row);job.sections=[wrong];blocked=native.units[indices[0]].text;await restore(job,wrong);assert.ok(!nativeParagraphReadings.has(wrong));blocked=null;
   if(H(reading.source)==='eb8f567aa74c10ca53110a6b925e5489d3fed4b345d1353e3c2f1a15a9e0abba'){
    // Existing independently translated or user-corrected label is not a
    // raw dependent label. Reopen must preserve it exactly, even when it
    // is canonical, and must not mint a whole-reading projection.
    for(const text of ['備註：','使用者自訂：']){
     const priorLabel=structuredClone(row);priorLabel.result[indices[0]]=text;priorLabel.unresolved[indices[0]]=false;
     const before=JSON.stringify(priorLabel);job.sections=[priorLabel];await restore(job,priorLabel);
     assert.equal(JSON.stringify(priorLabel),before);assert.ok(!nativeParagraphReadings.has(priorLabel));
    }
    const inherited=structuredClone(row),before=JSON.stringify(inherited);job.sections=[inherited];
    await restore(job,inherited,new Set([native.units[indices[0]]]));
    assert.equal(JSON.stringify(inherited),before);assert.ok(!nativeParagraphReadings.has(inherited));
   }
  }
  return {restored:!!fresh,physical:'held',sourceSHA:H(reading.source),targetSHA:H(reading.text)};
 }finally{await task.destroy();}
}

export async function verifyClosedCaptionAppFreshSource({doc,section,reading,terms,profile,scope,appSource=null}){
 const core=await import('../src/core.mjs'),groups=await import('../src/source-semantic-group.mjs'),{prepareClosedPublisherCaptionGroup,closedPublisherCaptionMember,hasClosedPublisherCaptionSource}=await import('../src/native-closed-caption-group.mjs');
 const {captureImageCoverageContext,pageSourceContextCurrent}=await import('../src/upload-coverage.mjs'),{captureAutomaticMemberMemory,serializeAutomaticMemory}=await import('../src/automatic-translation-memory.mjs'),{maintenanceContext}=await import('../src/translation-quality.mjs');
 const {acceptsApprovedBrandText}=await import('../src/approved-consumable-brands.mjs'),{acceptsApprovedEtchText}=await import('../src/etch-equipment-terms.mjs'),{reviewedMemoryOverridePresent}=await import('../src/reviewed-memory-revalidation.mjs');
 const page=section.p,index=page-1,revision=['caption role'],token=captureImageCoverageContext(doc,page,revision),memory=[],session=[],j={doc,profile,automaticScope:scope,sessionContextualEntries:session,docConsumables:null};
 const nativePageLines=section.units.map(u=>u.text),nativeDocumentLines=doc.sections.slice(0,2).flatMap(s=>s.units.map(u=>u.text)),renderContext={nativePageLines,nativeDocumentLines,maintenanceContext:maintenanceContext(nativePageLines),documentMaintenanceContext:maintenanceContext(nativeDocumentLines),sourcePage:page,documentScope:scope,documentDigest:doc.fileDigest,nativeDocumentRef:doc,nativeSectionRef:section,nativePageUnits:section.units,nativePageRotation:section.view.rotation,nativePageView:section.view};
 const lookup=groups.prepareReviewedCompleteNativeAssociations(doc,index,{profile,scope,terms,current:()=>true,blocked:()=>false}),group=groups.reviewedNativeCompleteGroupsForPage(doc,index,lookup).find(g=>g.source===reading.source);assert.ok(group);
 const caption=prepareClosedPublisherCaptionGroup({doc,group,context:renderContext,current:()=>true});assert.ok(caption?.current());assert.ok(hasClosedPublisherCaptionSource(section));
 const members=group.members.map(m=>section.units[m.ordinal]);assert.deepEqual(caption.units,members);
 // Actual prior deterministic members all return established, but the
 // final fragment is not a standalone complete translation.
 for(const u of members)assert.equal(await core.nativeParagraphMemberEstablished(u.text,terms,renderContext),true);
 assert.ok(!/\p{Script=Han}/u.test(caption.targets.at(-1))&&caption.targets.at(-2).endsWith('（e-')&&caption.targets.at(-1)==='chuck）');
 assert.equal(closedPublisherCaptionMember({...caption},members[0]),false);
 assert.equal(prepareClosedPublisherCaptionGroup({doc,group:{...group},context:renderContext,current:()=>true}),null);
 const wrongLines=nativePageLines.slice();wrongLines[group.members.at(-1).ordinal+1]='Foreign caption';assert.equal(prepareClosedPublisherCaptionGroup({doc,group,context:{...renderContext,nativePageLines:wrongLines},current:()=>true}),null);
 const app=appSource??await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),start=app.indexOf('async function paragraphDraft(u,lane)'),end=app.indexOf('async function resolveDraft(u,lane)',start);
 const keys={paragraphByUnit:new Map(members.map(u=>[u,{group,members,shortCurrent:()=>true,caption}])),paragraphPromises:new Map(),coverageRevision:()=>revision,j,signal:{aborted:false},coverageDoc:doc,index,s:section,automaticRevision:revision,terms,batchTerms:JSON.stringify([...terms]),batchSession:session,batchSessionState:JSON.stringify(session),automaticMemory:memory,paragraphMemory:memory,paragraphMemoryStamp:serializeAutomaticMemory(memory),captureAutomaticMemberMemory,serializeAutomaticMemory,pageSourceContextCurrent,alternatePageContext:token,paragraphBlocked:()=>false,currentAutomaticHit:async()=>null,nativeParagraphMemberEstablished:core.nativeParagraphMemberEstablished,splitLong:core.splitLong,completeParagraphSentences:groups.completeParagraphSentences,translateNativeContinuedParagraph:groups.translateNativeContinuedParagraph,maintenance:renderContext.maintenanceContext,renderText:core.renderText,translateDraft:()=>{throw Error('Caption role must not infer');},requestMeta:()=>null,renderContext,acceptsApprovedEtchText,acceptsApprovedBrandText,closedPublisherCaptionMember};
 const draft=new Function(...Object.keys(keys),app.slice(start,end)+'return paragraphDraft;')(...Object.values(keys));
 const rows=[];for(const u of members)rows.push(await draft(u,0));assert.ok(rows.every(x=>x?.nativeParagraph===rows[0].nativeParagraph&&x.a.untranslated&&x.a.text===x.u.text));assert.equal(rows[0].nativeParagraph.text,reading.text);assert.ok(groups.commitContinuedParagraphReading(rows[0].nativeParagraph,doc,rows[0].paragraphReadCurrent));
 const body={label:section.label,lines:nativePageLines,result:nativePageLines.slice(),unresolved:section.units.map((_,i)=>group.members.some(m=>m.ordinal===i))},projection=prepareNativeMainBodyProjection({doc,body,records:[rows[0].nativeParagraph],current:()=>true});assert.ok(projection?.current());assert.equal(projection.result[group.members[0].ordinal],reading.text);assert.ok(group.members.slice(1).every(m=>projection.result[m.ordinal]===''));
 // Actual workspace pre-loop plan accepts only all raw unresolved members
 // or all exact legacy split fragments. Independent/current manual wins.
 const planStart=app.indexOf('async function restoreClosedCaptionPlan('),planEnd=app.indexOf('function mainBodyProjection(',planStart);let blocked=null;
 const planBindings={memoryPending:false,scopeFor:()=>profile,hasClosedPublisherCaptionSource,memoryScopeFor:()=>profile,fileCorrectionScope:()=>profile+':exact',sourceConflictFor:t=>t===blocked,reviewedMemoryOverridePresent,corrections:[],activePrivateEntriesFor:()=>[],findScopedCorrection:()=>null,prepareReviewedCompleteNativeAssociations:groups.prepareReviewedCompleteNativeAssociations,reviewedNativeCompleteGroupsForPage:groups.reviewedNativeCompleteGroupsForPage,prepareClosedPublisherCaptionGroup,memoryOption:{checkbox:{checked:true}},captureAutomaticMemberMemory,automaticMemory:memory};
 const plan=new Function(...Object.keys(planBindings),app.slice(planStart,planEnd)+'return restoreClosedCaptionPlan;')(...Object.values(planBindings));
 const args=[j,doc,section,body,renderContext,terms,()=>true,()=>false],raw=await plan(...args);assert.ok(raw?.current());
 const fragments=structuredClone(body);group.members.forEach((m,i)=>{fragments.result[m.ordinal]=caption.targets[i];fragments.unresolved[m.ordinal]=false;});
 assert.ok((await plan(j,doc,section,fragments,renderContext,terms,()=>true,()=>false))?.current());fragments.result[group.members[0].ordinal]+='異動';assert.equal(await plan(j,doc,section,fragments,renderContext,terms,()=>true,()=>false),null);
 assert.equal(await plan(j,doc,section,body,renderContext,terms,()=>true,u=>u===members[1]),null);
 blocked=members[2].text;assert.equal(raw.current(),false);blocked=null;assert.equal(raw.current(),false);
 return {fresh:true,physical:'held',sourceSHA:H(reading.source),targetSHA:H(reading.text)};
}

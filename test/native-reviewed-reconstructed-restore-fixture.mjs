import {hasCurrentApprovedNativeWholeRecipe} from '../src/approved-native-group-source.mjs';
// Exact original TEL OXS restore: the original damaged heading causes both
// actual maintenance heuristics to be false. Use only real reviewed native
// glyph inputs and current lexical policy, never model or physical paint.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {extractNativePdfPageText} from '../src/native-page-text.mjs';
import {captureSplitClipNativePage,bindSplitClipNativePage,prepareSplitClipNativeInputs,readSplitClipNativeInput,readSplitClipLogicalDraft,readSplitClipLogicalOutcome,translateSplitClipLogicalInput,prepareOrdinaryExactRecoveredRoleReading} from '../src/native-split-clip-runtime.mjs';
import {restoreReconstructedReadingPage,captureReviewedReconstructedTermIntent} from '../src/reconstructed-history-reading.mjs';
import {singleReadingPins,currentCatalogueReadingPins} from '../src/reviewed-reconstructed-reading-pins.mjs';
import {reviewedReconstructedSingle} from '../src/reviewed-reconstructed-reading.mjs';
import {readPositiveApprovedSense} from '../src/reviewed-accepted-page-associations.mjs';
import retainedPacks from '../src/public-draft-result-pack.json' with {type:'json'};
import {readRetainedSearchablePage} from '../src/retained-searchable-archive.mjs';
import {parseGlossary,nativeParagraphMemberEstablished,renderText} from '../src/core.mjs';
import {expandedDamagedGroups} from './native-damaged-ligature-expanded-groups.mjs';
import {preparePublicReconstructedBodyReading,readPublicReconstructedBodyReading,readPublicReconstructedPrimaryGroups,sealPublicReconstructedBodyDocument} from '../src/public-reconstructed-body-reading.mjs';
import {readAdjacentLogicalDraft,readAdjacentLogicalIntactMember,prepareAdjacentLogicalReading,translateAdjacentLogicalReading} from '../src/native-split-clip-runtime.mjs';
import {defaultTerms} from '../src/glossary.mjs';
import {detectDocumentProfile} from '../src/document-profile.mjs';
import {detectAutomaticMemoryScopeForDocument} from '../src/automatic-translation-memory.mjs';
import {deriveConsumableTerms,catalogConflict} from '../src/document-consumables.mjs';
import {applyCatalogFacts} from '../src/public-catalog.mjs';
import {reviewedCorpusTerms} from '../src/verified-corpus-terms.mjs';
import {resolveScopedLexicalTerms,scopedLexicalConflict,captureScopedLexicalInputCurrent,captureScopedLexicalResultCurrent} from '../src/scoped-lexical-resolution.mjs';
import {verifiedPublicSource} from '../src/verified-public-query.mjs';
import {maintenanceContext} from '../src/translation-quality.mjs';
import {compatibleReviewedParagraphTerms} from '../src/source-semantic-group.mjs';
import {prepareNativeReviewedSplitBodyProjection,prepareNativeReviewedSplitAssociationProjection,readNativeReviewedSplitBodyProjection,nativeReviewedSplitBodyProjectionRevoked} from '../src/native-reviewed-split-body-projection.mjs';
import {prepareNativeMainBodyProjection,readNativeMainBodyProjection} from '../src/native-main-body-projection.mjs';
import {makeWorkspace,readWorkspace} from '../src/workspace.mjs';
import {makeDocumentHistory} from '../src/document-history.mjs';
import {reviewedMemoryOverridePresent} from '../src/reviewed-memory-revalidation.mjs';
import {findScopedCorrection,fileCorrectionScope} from '../src/translation-memory.mjs';
import {captureImageCoverageContext} from '../src/upload-coverage.mjs';
import {sealTranslationAssociationPage,readTranslationAssociationEvidence,historyAssociationEvidence,liveWholeHistoryEvidenceCurrent,translationAssociationProposalCurrent} from '../src/translation-time-association.mjs';
const H=x=>createHash('sha256').update(x).digest('hex');
const expected=[[0,4,5,11],[0,3,4,5,8],[0,2,4,5],[0,2,3,4,5],[0,2,3,4],[0,2,6],[0,5,7,11]];
async function verifySplitVisible({doc,terms,profile,scope,catalogue,resolved,rev,app,body,section,records,mode,expectedTargets,expectedMembers=null}){
 const start=app.indexOf('function mainBodyProjection('),end=app.indexOf('function mountMainBodyProjection(',start);assert.ok(start>=0&&end>start);
   const nativeParagraphReadings=new WeakMap(),nativeSplitClipReadings=new WeakMap([[body,Object.freeze(records.map(Object.freeze))]]),j={doc,sections:[body],profile,automaticScope:scope,docConsumables:catalogue,sessionContextualEntries:[]},corrections=[],active=[];
   const api=new Function('nativeParagraphReadings','nativeSplitClipReadings','memoryPending','prepareNativeMainBodyProjection','hasCurrentApprovedNativeWholeRecipe','prepareNativeReviewedSplitBodyProjection','current','termsFor','coverageRevision','scopeFor','memoryScopeFor','fileCorrectionScope','activePrivateEntriesFor','corrections','reviewedMemoryOverride','sourceConflictFor','reviewedMemoryOverridePresent','findScopedCorrection','captureScopedLexicalInputCurrent','captureScopedLexicalResultCurrent','defaultTerms','activeGlossary','verifiedPublicSource',app.slice(start,end)+'return {mainBodyProjection,refreshMainBodyProjection,clearMainBodyProjection};')(
    nativeParagraphReadings,nativeSplitClipReadings,false,prepareNativeMainBodyProjection,hasCurrentApprovedNativeWholeRecipe,prepareNativeReviewedSplitBodyProjection,j,()=>terms,()=>rev,()=>profile,()=>profile,fileCorrectionScope,()=>active,corrections,()=>false,(source)=>catalogConflict(source,catalogue)??scopedLexicalConflict(source,resolved),reviewedMemoryOverridePresent,findScopedCorrection,captureScopedLexicalInputCurrent,captureScopedLexicalResultCurrent,defaultTerms,()=>undefined,verifiedPublicSource);
   const before=JSON.stringify([body.lines,body.result,body.unresolved]),pre={textContent:body.result.join('\n'),dataset:{},isConnected:true},note={hidden:true},slot={j,body,pre,note,projection:null},projection=api.refreshMainBodyProjection(slot);
   assert.ok(projection?.current(),mode+' current projection');assert.deepEqual(JSON.parse(pre.dataset.nativeBodyResults),body.result);const markers=JSON.parse(pre.dataset.nativeBodySplitGroups);assert.equal(markers.length,expectedTargets.length);
   for(const [index,targetSHA] of expectedTargets){const m=markers.find(m=>m.members[0].ordinal===index+1);assert.ok(m);assert.equal(m.targetSHA,targetSHA);assert.equal(m.members[0].originalSourceSHA,H(body.lines[index]));assert.equal(H(projection.result[index]),targetSHA);assert.equal(section.units[index].tr,null);if(expectedMembers){const memberOrdinals=expectedMembers.get(index);assert.deepEqual(m.members.map(x=>x.ordinal-1),memberOrdinals);for(const i of memberOrdinals.slice(1)){assert.equal(projection.result[i],'');assert.equal(section.units[i].tr,null);}}}
   assert.deepEqual(projection.groups,[]);assert.equal(JSON.stringify([body.lines,body.result,body.unresolved]),before);assert.equal(pre.textContent,projection.result.join('\n'));assert.equal(note.hidden,false);
   const observationStart=app.indexOf('function nativeSplitMainObservation('),observationEnd=app.indexOf('// Only visible left-boundary slots',observationStart);assert.ok(observationStart>0&&observationEnd>observationStart);
   const observe=new Function('current','visibleNativeMainBodyCards','readNativeMainBodyProjection','activeCrossMainBodies','activeCrossMainPairs','readCrossPageMainProjection',app.slice(observationStart,observationEnd)+'return nativeSplitMainObservation;')(j,new Map([[pre,slot]]),readNativeMainBodyProjection,new Set(),new Set(),()=>null);
   assert.deepEqual(observe(j),markers);const marker=pre.dataset.nativeBodySplitGroups;pre.dataset.nativeBodySplitGroups='[]';assert.deepEqual(observe(j),[]);pre.dataset.nativeBodySplitGroups=marker;assert.deepEqual(observe(j),markers);
   const direct=prepareNativeReviewedSplitBodyProjection({doc,body,records:nativeSplitClipReadings.get(body),terms,current:()=>true,blocked:()=>false});assert.ok(direct?.current());assert.equal(readNativeReviewedSplitBodyProjection({...direct},{doc,body}),null);
   const entries=doc.sections.map(s=>s===section?body:{label:s.label,lines:s.units.map(u=>u.text),result:s.units.map(u=>u.text)}),rows=section.units.map((unit,i)=>Object.freeze({unit,source:body.lines[i],target:body.result[i],disposition:body.unresolved?.[i]===true?'untranslated':'source-only'}));
   const associationArgs={doc,section,entry:body,rows,token:captureImageCoverageContext(doc,section.p,rev),revision:rev,readRevision:()=>rev,current:()=>true,verify:()=>{throw Error('logical relation cannot infer');}};
   const retainedOnly=records.flatMap(r=>{const group=r.logicalOwner?.group,draft=group?readAdjacentLogicalDraft(group,doc):r.token&&readSplitClipLogicalDraft(r.token,doc,section.p,section.units[r.ordinal]);if(draft?.reviewedRelation?.retainedReadingOnly!==true||group&&records.find(x=>x.logicalOwner?.group===group)!==r)return [];return [{ordinal:r.ordinal,draft,members:group?records.filter(x=>x.logicalOwner?.group===group).map(x=>x.ordinal):[r.ordinal]}];}),expectedWhole=expectedTargets.length-retainedOnly.length;
   let associationLive=true;const associationView=prepareNativeReviewedSplitAssociationProjection({doc,body,records:nativeSplitClipReadings.get(body),terms,current:()=>associationLive,blocked:()=>false});if(expectedWhole)assert.ok(associationView?.current());else assert.equal(associationView,null,'already approved exact source has no new generic association');
   assert.equal(await sealTranslationAssociationPage(associationArgs),true);assert.equal(readTranslationAssociationEvidence(doc,entries)[0]?.whole,undefined);
   assert.equal(await sealTranslationAssociationPage({...associationArgs,splitProjection:{...direct}}),true);assert.equal(readTranslationAssociationEvidence(doc,entries)[0]?.whole,undefined);
   assert.equal(await sealTranslationAssociationPage({...associationArgs,splitProjection:associationView}),true);
   const associations=readTranslationAssociationEvidence(doc,entries),whole=associations[0]?.whole??[];
   for(const r of retainedOnly){const current=r.draft,positive=readPositiveApprovedSense(r.members.map(i=>body.lines[i]).join(' '),{edition:doc.fileDigest,page:section.p,kind:r.members.length>1?'body-group':'body'});assert.equal(positive?.scope,'exact-source-origin');assert.equal(positive.targetSHA,current.targetSHA);assert.equal(whole.some(w=>w.members.some(m=>m.ordinal===r.ordinal)),false);}
   assert.equal(whole.length,expectedWhole,'exact complete reviewed logical main must seal independently from held physical members, excluding already approved source-only readings from generic learning');
   for(const marker of markers.filter(m=>!retainedOnly.some(r=>m.members.some(x=>x.ordinal===r.ordinal+1)))){const r=whole.find(x=>x.sourceSHA===marker.sourceSHA&&x.targetSHA===marker.targetSHA);assert.ok(r);assert.equal(r.state,'approved-current-whole-reading');assert.equal(r.sourceRole,'reviewed-damaged-logical-reading');assert.deepEqual(r.members,marker.members.map(m=>({ordinal:m.ordinal-1,sourceSHA:m.originalSourceSHA})));assert.equal(r.automaticStore,false);assert.equal(r.paintAuthority,false);assert.equal(translationAssociationProposalCurrent({doc,entry:body,page:section.p,ordinal:r.members[0].ordinal,source:body.lines[r.members[0].ordinal],target:projection.result[r.members[0].ordinal]}),false);}
   if(expectedWhole){
   assert.deepEqual(historyAssociationEvidence(associations,doc.fileDigest,entries),associations);assert.equal(liveWholeHistoryEvidenceCurrent(associations,doc.fileDigest,entries),true);assert.equal(liveWholeHistoryEvidenceCurrent(structuredClone(associations),doc.fileDigest,entries),false);
   const malformed=structuredClone(associations);malformed[0].whole[0].sourceRole='foreign';assert.equal(historyAssociationEvidence(malformed,doc.fileDigest,entries),undefined);
   const stored={docs:new Map(),meta:new Map()},history=makeDocumentHistory(async(_mode,fn)=>fn({get:(s,k)=>structuredClone(stored[s].get(k)),all:s=>[...stored[s].values()].map(v=>structuredClone(v)),put:(s,k,v)=>stored[s].set(k,structuredClone(v))}));
   const identity={key:H('reviewed logical '+section.p),fileDigest:doc.fileDigest,recipe:H('reviewed logical exact association')};
   const input={...identity,name:'synthetic-receipt.pdf',type:'pdf',completed:true,status:'draft',body:entries,associationEvidence:associations};
   assert.equal((await history.save(input,{generation:0,associationCurrent:()=>liveWholeHistoryEvidenceCurrent(associations,doc.fileDigest,entries)})).saved,true);
   const saved=(await history.get(identity)).record;assert.deepEqual(saved.associationEvidence,associations);assert.ok(saved.body.every(p=>!Object.hasOwn(p,'lines')));

   associationLive=false;assert.equal(readTranslationAssociationEvidence(doc,entries)[0]?.whole,undefined);assert.equal(liveWholeHistoryEvidenceCurrent(associations,doc.fileDigest,entries),false);associationLive=true;assert.equal(associationView.current(),false);assert.ok(direct.current());assert.ok(projection.current(),'association-only stale observer must not revoke main display');
   }else {assert.equal(readTranslationAssociationEvidence(doc,entries)[0]?.whole,undefined);assert.ok(direct.current());assert.ok(projection.current(),'already approved source still displays without duplicate association');}

   const splitStart=app.indexOf('function nativeSplitClipSection('),splitEnd=app.indexOf('function nativeParagraphSection(',splitStart);assert.ok(splitStart>0&&splitEnd>splitStart);
   const fallback=()=>new Function('j','body','nativeSplitClipReadings','readSplitClipNativeInput','termsFor','readSplitClipLogicalDraft','readAdjacentLogicalIntactMember','nativeReviewedSplitBodyProjectionRevoked',app.slice(splitStart,splitEnd)+'return nativeSplitClipSection(j,body);')(j,body,nativeSplitClipReadings,readSplitClipNativeInput,()=>terms,readSplitClipLogicalDraft,readAdjacentLogicalIntactMember,nativeReviewedSplitBodyProjectionRevoked);
   const asideStart=app.indexOf('  if(j){\n   const groups=[...new Set((nativeSplitClipReadings.get(s)'),asideEnd=app.indexOf('  // Fresh committed attempt metadata',asideStart);
   assert.ok(asideStart>0&&asideEnd>asideStart);
   const adjacentFallback=()=>{const nodes=[],createElement=()=>({dataset:{},children:[],append(...x){this.children.push(...x);}});new Function('j','s','nativeSplitClipReadings','readAdjacentLogicalDraft','document','el','main','nativeReviewedSplitBodyProjectionRevoked',app.slice(asideStart,asideEnd))(j,body,nativeSplitClipReadings,readAdjacentLogicalDraft,{createElement},{append:x=>nodes.push(x)},null,nativeReviewedSplitBodyProjectionRevoked);return nodes;};
   return {api,slot,projection,fallback,adjacentFallback};
  }
export async function verifyTelReviewedReconstructedRestoreFixture(root,{appSource=null}={}){
 const manifest=await readFile(path.join(root,'manifest.json'));assert.equal(H(manifest),'18712042fed9d8f5d6cf903f365b2892f6be934f14910747b55de0e0e0e498a5');
 const id='tel-oxs-appnote',bytes=new Uint8Array(await readFile(path.join(root,'fixtures',id+'.pdf'))),edition=H(bytes),meta=JSON.parse(manifest).rows.find(r=>r.id===id);assert.equal(edition,meta.sha256);assert.equal(bytes.length,meta.bytes);
 const pins=singleReadingPins.filter(r=>r[0]===edition),sections=[],candidates=new Map(),base={useSystemFonts:false,isEvalSupported:false,verbosity:VerbosityLevel.ERRORS},task=getDocument({...base,data:bytes.slice()});
 let opens=0,closes=0,restored=0,negatives=0,visibleFresh=0,visibleReopened=0;const heldReasons=[];
 try{const pdf=await task.promise;assert.equal(pdf.numPages,7);
  for(let p=1;p<=pdf.numPages;p++){const pg=await pdf.getPage(p),raw=await pg.getTextContent(),{section}=await extractNativePdfPageText({pg,raw,view:pg.getViewport({scale:1}),p,OPS});sections.push(section);const candidate=captureSplitClipNativePage({section,items:raw.items,list:await pg.getOperatorList(),OPS});assert.ok(candidate);candidates.set(p,candidate);}
  const doc={fileDigest:edition,sections,scannedPages:[],renderComparison(){throw Error('no paint');}},profile=detectDocumentProfile(sections),scope=detectAutomaticMemoryScopeForDocument(doc,profile),defaults=parseGlossary(defaultTerms(profile)),catalogue=applyCatalogFacts(deriveConsumableTerms(sections),sections,[]),resolved=resolveScopedLexicalTerms({defaults,current:defaults,catalogue,reviewed:reviewedCorpusTerms(sections,edition),reviewedAuthoritative:!!verifiedPublicSource(edition)}),terms=resolved.terms,rev=['actual false maintenance restore'],documentLines=sections.slice(0,2).flatMap(s=>s.units.map(u=>u.text));
  assert.equal(pins.length,29);
  const bodyEntries=sections.map(s=>({label:s.label,lines:s.units.map(u=>u.text),result:s.units.map(u=>u.text),unresolved:s.units.map((_,i)=>pins.some(r=>r[1]===s.p&&r[2]===i))}));
  const workspace=await makeWorkspace([{file:new File([bytes],id+'.pdf',{type:'application/pdf'}),sections:bodyEntries}],'','fab'),reopened=await readWorkspace(workspace),reopenedEntries=reopened.jobs[0].sections;
  assert.equal(H(new Uint8Array(await reopened.jobs[0].file.arrayBuffer())),edition);assert.deepEqual(reopenedEntries.map(s=>[s.lines,s.result,s.unresolved]),bodyEntries.map(s=>[s.lines,s.result,s.unresolved]));
  const app=appSource??await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');

  for(const [p,candidate] of candidates){const section=sections[p-1],lines=section.units.map(u=>u.text),adjacent=offset=>{const s=sections[p-1+offset];return s?{page:s.p,lines:s.units.map(u=>u.text)}:null;},context={documentDigest:edition,sourcePage:p,nativePageLines:lines,nativeDocumentLines:documentLines,nativeAdjacentPageLines:{prev:adjacent(-1),next:adjacent(1)},maintenanceContext:maintenanceContext(lines),documentMaintenanceContext:maintenanceContext(documentLines),documentScope:scope};
   assert.equal(context.maintenanceContext||context.documentMaintenanceContext,false);
   assert.ok(bindSplitClipNativePage(candidate,doc,edition));const tokens=await prepareSplitClipNativeInputs({candidate,doc,section,edition,source:bytes,OPS,revision:rev,readRevision:()=>rev,current:()=>true,open(data,extra){opens++;const t=getDocument({...base,...extra,data});return{promise:t.promise,destroy(){closes++;return t.destroy()}}}});
   const byUnit=new Map();for(const t of tokens)for(const u of section.units)if(readSplitClipNativeInput(t,doc,p,u))byUnit.set(u,t);
   const pagePins=pins.filter(r=>r[1]===p),held=new Set(pagePins.map(r=>r[2])),stored=reopenedEntries[p-1];assert.equal(JSON.stringify(stored.lines),JSON.stringify(lines));
   let denied=null;const blocked=(u,s)=>u===denied||Boolean(catalogConflict(s,catalogue)??scopedLexicalConflict(s,resolved)),args={doc,section,byUnit,owners:new Map(),terms,context,stored,current:()=>true,storedCurrent:()=>true,blocked,blockedIntact:async()=>null};
   if(p===1){
    const wrong={...context,nativeAdjacentPageLines:{...context.nativeAdjacentPageLines,next:{...context.nativeAdjacentPageLines.next,page:p}}};
    assert.equal((await restoreReconstructedReadingPage({...args,context:wrong})).records.length,0);negatives++;
    denied=section.units[pagePins[0][2]];const noStored={...stored,unresolved:stored.unresolved.map(()=>false)};
    assert.equal((await restoreReconstructedReadingPage({...args,stored:noStored})).records.length,0);denied=null;negatives++;
   }
   const report=await restoreReconstructedReadingPage(args);assert.deepEqual(report.records.map(r=>r.ordinal).sort((a,b)=>a-b),expected[p-1]);
   for(const r of report.records){const d=readSplitClipLogicalDraft(r.token,doc,p,section.units[r.ordinal]),prior=pagePins.find(q=>q[2]===r.ordinal),cataloguePin=currentCatalogueReadingPins.find(q=>q.edition===edition&&q.page===p&&q.ordinal===r.ordinal&&q.sourceSHA===r.sourceSHA);assert.ok(d?.reviewedRelation);const sourceOnly=d.reviewedRelation?.retainedReadingOnly===true,positive=sourceOnly&&readPositiveApprovedSense(lines[r.ordinal],{edition,page:p,kind:'body'});if(sourceOnly){assert.equal(positive?.scope,'exact-source-origin');assert.equal(d.targetSHA,positive.targetSHA);}else assert.equal(d.targetSHA,cataloguePin?.targetSHA??(edition.startsWith('74e510')&&p===1&&r.ordinal===5?'f5d7402fe866a9f5aa8c1be168a549747db53606bb374f54987f26f68dc732cd':edition.startsWith('74e510')&&p===1&&r.ordinal===0?'426e981b8f93136da615f417fa6fef272694f40432373063a4564c4321c97d22':prior[5]));assert.equal(d.automaticStore,false);assert.equal(d.paintAuthority,false);assert.equal(section.units[r.ordinal].tr,null);restored++;}
   for(const pin of pagePins.filter(r=>!expected[p-1].includes(r[2]))){const u=section.units[pin[2]],token=byUnit.get(u),proof=readSplitClipNativeInput(token,doc,p,u),out=readSplitClipLogicalOutcome(token,doc,p,u),prior=proof&&reviewedReconstructedSingle({edition,page:p,ordinal:pin[2],originalSourceSHA:proof.originalSourceSHA,source:proof.source});heldReasons.push({page:p,ordinal:pin[2]+1,state:blocked(u,proof?.source??u.orig)?'active-source-conflict':!prior?'source-role-held':out?.state??'no-current-review'});}
   const targetPairs=report.records.map(r=>[r.ordinal,readSplitClipLogicalDraft(r.token,doc,p,section.units[r.ordinal]).targetSHA]);
   const restoredView=await verifySplitVisible({doc,terms,profile,scope,catalogue,resolved,rev,app,body:stored,section,records:report.records,mode:'reopened',expectedTargets:targetPairs});visibleReopened+=targetPairs.length;
   // Fresh source tokens independently reopened from the same original.
   const freshTokens=await prepareSplitClipNativeInputs({candidate,doc,section,edition,source:bytes,OPS,revision:rev,readRevision:()=>rev,current:()=>true,open(data,extra){opens++;const t=getDocument({...base,...extra,data});return{promise:t.promise,destroy(){closes++;return t.destroy()}}}}),freshRecords=[];
   for(const [i,targetSHA] of targetPairs){const u=section.units[i],token=freshTokens.find(t=>readSplitClipNativeInput(t,doc,p,u)),q=readSplitClipNativeInput(token,doc,p,u);assert.ok(q);const old=report.records.find(r=>r.ordinal===i),restoredDraft=readSplitClipLogicalDraft(old.token,doc,p,u),sourceOnly=restoredDraft.reviewedRelation?.retainedReadingOnly===true,current=()=>true,retained=sourceOnly?prepareOrdinaryExactRecoveredRoleReading({token,doc,page:p,unit:u,terms,context,current,blocked}):null;if(sourceOnly)assert.ok(retained?.current());const draft=await translateSplitClipLogicalInput(token,doc,p,u,{terms,context,current,translate:()=>{throw Error('fresh approved source must not infer');},...(retained?{ordinaryRetainedReading:true,requiredRetainedReading:retained}:{})});assert.equal(draft?.targetSHA,targetSHA);freshRecords.push({token,page:p,ordinal:i,source:q.source,sourceSHA:q.sourceSHA,logicalOwner:null});}
   const freshBody=structuredClone(bodyEntries[p-1]),freshView=await verifySplitVisible({doc,terms,profile,scope,catalogue,resolved,rev,app,body:freshBody,section,records:freshRecords,mode:'fresh',expectedTargets:targetPairs});visibleFresh+=targetPairs.length;
   if(p===1){const i=targetPairs[0][0],original=freshBody.result[i];freshBody.result[i]='另一個正文';const remaining=freshView.api.refreshMainBodyProjection(freshView.slot);assert.ok(remaining?.current());assert.equal(remaining.result[i],'另一個正文');assert.equal(remaining.splitGroups.length,targetPairs.length-1);assert.ok(!remaining.splitGroups.some(g=>g.members.some(m=>m.ordinal===i+1)));freshBody.result[i]=original;const again=freshView.api.refreshMainBodyProjection(freshView.slot);assert.ok(again?.current());assert.equal(again.result[i],original);assert.equal(again.splitGroups.length,targetPairs.length-1);
    const oldRecord=freshRecords.find(r=>r.ordinal===i),oldDraft=readSplitClipLogicalDraft(oldRecord.token,doc,p,section.units[i]);assert.ok(oldDraft,'old native draft itself remains current; only committed body authority revoked');
    assert.equal(nativeReviewedSplitBodyProjectionRevoked(freshBody,oldRecord.token),true);const fallback=freshView.fallback();assert.ok(fallback?.current());assert.ok(!fallback.targets.some(t=>t&&H(t)===oldDraft.targetSHA));assert.ok(fallback.targets.some(t=>t&&H(t)===targetPairs[1][1]));
    negatives+=4;}
   if(p===4){
    // Both historically held complete notes now use current approved
    // source-only readings; IPA expansion is optional, not a reason to
    // retranslate or suppress an independently approved whole note.
    for(const i of [4,5]){
     const r=freshRecords.find(v=>v.ordinal===i),u=section.units[i],d=readSplitClipLogicalDraft(r.token,doc,p,u),approved=readPositiveApprovedSense(u.orig,{edition,page:p,kind:'body'});
     assert.equal(approved?.scope,'exact-source-origin');assert.equal(d?.targetSHA,approved.targetSHA);
     assert.equal(d.reviewedRelation.retainedReadingOnly,true);assert.equal(d.automaticStore,false);assert.equal(d.paintAuthority,false);
     if(i===4){assert.match(d.text,/IPA/);assert.doesNotMatch(d.text,/異丙醇/);assert.match(d.text,/HT4580D-10-1.*HT4754/u);}
     else assert.match(d.text,/100%.*角落與狹窄區域/u);
    }
    const ipaRow=freshRecords.find(r=>r.ordinal===4),ipaUnit=section.units[4],before=JSON.stringify([...terms]);
    terms.userKeys.add('IPA');assert.equal(JSON.stringify([...terms]),before);
    assert.equal(readSplitClipLogicalDraft(ipaRow.token,doc,p,ipaUnit),null);
    assert.equal(prepareOrdinaryExactRecoveredRoleReading({token:ipaRow.token,doc,page:p,unit:ipaUnit,terms,context,current:()=>true,blocked}),null);
    terms.userKeys.delete('IPA');assert.equal(readSplitClipLogicalDraft(ipaRow.token,doc,p,ipaUnit),null);negatives+=3;
    const actual=report.records.find(r=>r.ordinal===5).source;assert.ok(actual.includes('areas')&&actual.includes('100%'));
    for(const key of ['area','100%']){
     const controlled=new Map([[key,'既有相同值']]);controlled.userKeys=new Set();
     const check=captureReviewedReconstructedTermIntent(controlled,actual);assert.ok(check?.());const before=JSON.stringify([...controlled]);
     controlled.userKeys.add(key);assert.equal(JSON.stringify([...controlled]),before);assert.equal(check(),false);
     controlled.userKeys.delete(key);assert.equal(check(),false);assert.ok(captureReviewedReconstructedTermIntent(controlled,actual)?.());negatives+=2;
    }
    for(const bad of ['', ' ', 1]){const controlled=new Map();controlled.userKeys=new Set([bad]);assert.equal(captureReviewedReconstructedTermIntent(controlled,actual),null);negatives++;}
   }
   if(p===1){
    const chosen=report.records.slice(1).find(r=>[...terms.keys()].some(k=>(' '+r.source.toLowerCase().replace(/[^a-z0-9]+/gu,' ').trim()+' ').includes(' '+k.toLowerCase().replace(/[^a-z0-9]+/gu,' ').trim()+' ')));assert.ok(chosen);
    const key=[...terms.keys()].find(k=>(' '+chosen.source.toLowerCase().replace(/[^a-z0-9]+/gu,' ').trim()+' ').includes(' '+k.toLowerCase().replace(/[^a-z0-9]+/gu,' ').trim()+' ')),u2=section.units[chosen.ordinal],before=JSON.stringify([...terms]);
    terms.userKeys.add(key);assert.equal(JSON.stringify([...terms]),before);assert.equal(readSplitClipLogicalDraft(chosen.token,doc,p,u2),null);terms.userKeys.delete(key);assert.equal(readSplitClipLogicalDraft(chosen.token,doc,p,u2),null);negatives+=2;
    const r=report.records[0],u=section.units[r.ordinal];denied=u;assert.equal(readSplitClipLogicalDraft(r.token,doc,p,u),null);denied=null;assert.equal(readSplitClipLogicalDraft(r.token,doc,p,u),null);negatives+=2;}
  }
  assert.equal(restored,29);assert.deepEqual(heldReasons,[]);assert.equal(opens,14);assert.equal(closes,opens);assert.equal(visibleFresh,29);assert.equal(visibleReopened,29);return {actualApprovedRestored:restored,visibleFresh,visibleReopened,known:29,heldReasons,negatives,provider:0,physicalAcceptance:'held'};
 }finally{await task.destroy();}
}

export async function verifyFo14ReviewedAdjacentMainFixture(root,{appSource=null,resourceCheck=()=>true}={}){
 const manifest=await readFile(path.join(root,'manifest.json')),meta=JSON.parse(manifest).rows.find(r=>r.id==='foamtec-14'),bytes=new Uint8Array(await readFile(path.join(root,'fixtures',meta.id+'.pdf'))),edition=H(bytes);assert.equal(H(manifest),'18712042fed9d8f5d6cf903f365b2892f6be934f14910747b55de0e0e0e498a5');assert.equal(edition,meta.sha256);assert.equal(bytes.length,meta.bytes);assert.ok(resourceCheck());
 const app=appSource??await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),groups=expandedDamagedGroups.filter(r=>r[3]),singles=singleReadingPins.filter(r=>r[0]===edition),base={useSystemFonts:false,isEvalSupported:false,verbosity:VerbosityLevel.ERRORS},task=getDocument({...base,data:bytes.slice()}),sections=[],candidates=new Map(),rawPages=new Map();let complete=0,visible=0,members=0,negatives=0,coexistence=0,singleVisible=0,singleIndependent=0,groupNegative=false;const singleHeld=[];assert.equal(singles.length,27);
 try{const pdf=await task.promise;
  for(let p=1;p<=pdf.numPages;p++){assert.ok(resourceCheck(),'source resource held');const pg=await pdf.getPage(p),raw=await pg.getTextContent(),{section}=await extractNativePdfPageText({pg,raw,view:pg.getViewport({scale:1}),p,OPS});sections.push(section);rawPages.set(p,raw);if(groups.some(r=>r[0]===p)||singles.some(r=>r[1]===p)){const candidate=captureSplitClipNativePage({section,items:raw.items,list:await pg.getOperatorList(),OPS});assert.ok(candidate);candidates.set(p,candidate);}pg.cleanup();}
  const doc={fileDigest:edition,sections,scannedPages:[],renderComparison(){throw Error('no paint');}},profile=detectDocumentProfile(sections),scope=detectAutomaticMemoryScopeForDocument(doc,profile),defaults=parseGlossary(defaultTerms(profile)),catalogue=applyCatalogFacts(deriveConsumableTerms(sections),sections,[]),resolved=resolveScopedLexicalTerms({defaults,current:defaults,catalogue,reviewed:reviewedCorpusTerms(sections,edition),reviewedAuthoritative:!!verifiedPublicSource(edition)}),terms=resolved.terms,rev=['actual current Fo14 complete adjacent'],documentLines=sections.slice(0,2).flatMap(s=>s.units.map(u=>u.text));
  // Rebind an old ordinal only if the exact original source hash is unique
  // on the actual current edition/page and its current source origin is
  // approved. The old ordinal remains audit history, not a placement rule.
  const currentSingles=singles.map(pin=>{const s=sections[pin[1]-1];if(s.units[pin[2]]&&H(s.units[pin[2]].orig)===pin[3])return pin;
   const matches=s.units.map((u,i)=>H(u.orig)===pin[3]?i:-1).filter(i=>i>=0);assert.equal(matches.length,1,`unique current Fo14 source owner for page ${pin[1]}`);const ordinal=matches[0],approved=readPositiveApprovedSense(s.units[ordinal].orig,{edition,page:pin[1],kind:'body'});assert.equal(approved?.scope,'exact-source-origin');assert.ok(approved.targetSHA);return [pin[0],pin[1],ordinal,...pin.slice(3)];});
  const bodies=sections.map(s=>({label:s.label,lines:s.units.map(u=>u.text),result:s.units.map(u=>u.orig),unresolved:s.units.map((_,i)=>groups.some(r=>r[0]===s.p&&r[4].some(m=>m[0]===i))||currentSingles.some(r=>r[1]===s.p&&r[2]===i))}));
  // Historical logical groups must not override complete independent current
  // approved source members. Verify the real current no-inference render route
  // on each exact original source before treating an old group as superseded.
  const independentCurrentGroups=new Set(),independentCurrentMembers=new Map();
  for(const row of groups){const [page,first,,,memberRows]=row,s=sections[page-1];const approvals=memberRows.map(([ordinal])=>readPositiveApprovedSense(s.units[ordinal].orig,{edition,page,kind:'body'}));
   if(!approvals.every(a=>a?.scope==='exact-source-origin'&&a.translation))continue;
   for(const [i,[ordinal]] of memberRows.entries()){const u=s.units[ordinal],approved=approvals[i],current=await renderText(u.orig,terms,()=>{throw Error('current exact source must not infer');},{maintenanceContext:maintenanceContext(s.units.map(v=>v.text)),documentMaintenanceContext:maintenanceContext(documentLines),documentDigest:edition,sourcePage:page,documentScope:scope});assert.equal(current.text,approved.translation);assert.notEqual(current.untranslated,true);bodies[page-1].result[ordinal]=current.text;bodies[page-1].unresolved[ordinal]=false;independentCurrentMembers.set(`${page}:${ordinal}`,current.text);}
   independentCurrentGroups.add(row);}
  // When a current authenticated source archive has genuinely split a
  // historic combined group into exact current rows, preserve the real
  // source-bound split (including a separately approved member), not the
  // obsolete combined row count/placement. No physical Save grant.
  let archiveSplitGroups=0;const retainedPack=retainedPacks.find(r=>r.rawSHA===edition);
  for(const group of groups){if(independentCurrentGroups.has(group))continue;const [page,,,,memberRows]=group,s=sections[page-1],ids=memberRows.map(r=>r[0]);
   const approvals=ids.map(i=>readPositiveApprovedSense(s.units[i].orig,{edition,page,kind:'body'}));if(!approvals.some(a=>a?.scope==='exact-source-origin'))continue;
   const q=retainedPack&&readRetainedSearchablePage(retainedPack,page);if(!q?.body||JSON.stringify(q.body.lines)!==JSON.stringify(s.units.map(u=>u.orig)))continue;
   const rows=q.rows.filter(r=>r.memberOrdinals?.some(i=>ids.includes(i)));if(rows.length<2||JSON.stringify(rows.flatMap(r=>r.memberOrdinals))!==JSON.stringify(ids)||ids.some(i=>q.body.unresolved?.[i]===true))continue;
   if(!rows.every(r=>r.source===r.memberOrdinals.map(i=>s.units[i].orig).join(' ')&&r.translation===q.body.result[r.memberOrdinals[0]]&&r.memberOrdinals.slice(1).every(i=>q.body.result[i]==='')))continue;
   if(!ids.some((i,k)=>approvals[k]?.scope==='exact-source-origin'&&rows.some(r=>r.memberOrdinals.length===1&&r.memberOrdinals[0]===i&&H(r.translation)===approvals[k].targetSHA)))continue;
   for(const i of ids){bodies[page-1].result[i]=q.body.result[i];bodies[page-1].unresolved[i]=false;independentCurrentMembers.set(`${page}:${i}`,q.body.result[i]);}
   independentCurrentGroups.add(group);archiveSplitGroups++;}
  const independentSection=sections[2],independentToken=await preparePublicReconstructedBodyReading({source:bytes,edition,pageCount:pdf.numPages,raw:rawPages.get(3),section:independentSection,sections});assert.ok(independentToken);assert.ok(sealPublicReconstructedBodyDocument(independentToken,sections));
  const primary=readPublicReconstructedPrimaryGroups(readPublicReconstructedBodyReading(independentToken),{edition,section:independentSection,sections});assert.ok(primary?.length);
  const independent=primary.flatMap(g=>g.rows).find(r=>r.index===11);assert.ok(independent&&!groups.some(r=>r[0]===3&&r[4].some(m=>m[0]===independent.index))&&H(independentSection.units[independent.index].orig)===independent.sourceSHA);
  bodies[2].result[independent.index]=independent.target;bodies[2].unresolved[independent.index]=false;
  const workspace=await makeWorkspace([{file:new File([bytes],meta.id+'.pdf',{type:'application/pdf'}),sections:bodies}],'',profile),reopened=await readWorkspace(workspace),reopenedEntries=reopened.jobs[0].sections;
  assert.equal(H(new Uint8Array(await reopened.jobs[0].file.arrayBuffer())),edition);assert.deepEqual(reopenedEntries.map(s=>[s.lines,s.result,s.unresolved]),bodies.map(s=>[s.lines,s.result,s.unresolved]));
  for(const [p,candidate] of candidates){assert.ok(resourceCheck(),'source resource held');const section=sections[p-1],lines=section.units.map(u=>u.text),adjacent=offset=>{const s=sections[p-1+offset];return s?{page:s.p,lines:s.units.map(u=>u.text)}:null;},context={documentDigest:edition,sourcePage:p,nativePageLines:lines,nativeDocumentLines:documentLines,nativeAdjacentPageLines:{prev:adjacent(-1),next:adjacent(1)},maintenanceContext:maintenanceContext(lines),documentMaintenanceContext:maintenanceContext(documentLines),documentScope:scope};
   assert.ok(bindSplitClipNativePage(candidate,doc,edition));const tokens=await prepareSplitClipNativeInputs({candidate,doc,section,edition,source:bytes,OPS,revision:rev,readRevision:()=>rev,current:()=>true,open(data,extra){const t=getDocument({...base,...extra,data});return{promise:t.promise,destroy(){return t.destroy()}}}});
   const byUnit=new Map();for(const t of tokens)for(const u of section.units)if(readSplitClipNativeInput(t,doc,p,u))byUnit.set(u,t);
   const expected=groups.filter(r=>r[0]===p&&!independentCurrentGroups.has(r)),pageSingles=currentSingles.filter(r=>r[1]===p),stored=reopenedEntries[p-1],blocked=(u,s)=>Boolean(catalogConflict(s,catalogue)??scopedLexicalConflict(s,resolved)),blockedIntact=async us=>{if(us.some(u=>blocked(u,u.text)))return null;for(const u of us)if(await nativeParagraphMemberEstablished(u.text,terms,context))return null;return()=>true;};
   const report=await restoreReconstructedReadingPage({doc,section,byUnit,owners:new Map(),terms,context,stored,current:()=>true,storedCurrent:()=>true,blocked,blockedIntact});
   for(const [key,target] of independentCurrentMembers){const [page,ordinal]=key.split(':').map(Number);if(page===p){assert.equal(stored.result[ordinal],target);assert.equal(stored.unresolved[ordinal],false);assert.ok(!report.records.some(r=>r.ordinal===ordinal),'independent exact current source must not be overwritten');}}
   const tokensG=[...new Set(report.records.map(r=>r.logicalOwner?.group).filter(Boolean))],pairs=[],expectedMembers=new Map();assert.equal(tokensG.length,expected.length,`Fo14 current logical source groups page ${p}; expected owner ordinals ${expected.map(r=>r[1]).join(',')}; recovered group count ${tokensG.length}`);
   for(const [_,first,sourceSHA,priorSHA,memberRows] of expected){const g=tokensG.find(g=>g.sourceSHA===sourceSHA),draft=readAdjacentLogicalDraft(g,doc),pin=currentCatalogueReadingPins.find(q=>q.edition===edition&&q.page===p&&q.ordinal===first&&q.sourceSHA===sourceSHA);assert.ok(draft?.reviewedRelation);const current=readPositiveApprovedSense(memberRows.map(m=>stored.lines[m[0]]).join(' '),{edition,page:p,kind:'body-group'});assert.equal(draft.targetSHA,current?.scope==='exact-source-origin'?current.targetSHA:(pin?.targetSHA??priorSHA));pairs.push([first,draft.targetSHA]);expectedMembers.set(first,memberRows.map(m=>m[0]));complete++;members+=memberRows.length;}
   const adjacentCount=pairs.length;
   for(const pin of pageSingles){const i=pin[2],u=section.units[i],token=byUnit.get(u),q=token&&readSplitClipNativeInput(token,doc,p,u);assert.equal(H(u.orig),pin[3]);assert.ok(q&&q.kind==='damaged-ligature'&&q.sourceSHA===pin[4]);const exactCurrent=readPositiveApprovedSense(u.orig,{edition,page:p,kind:'body'}),reviewedCurrent=reviewedReconstructedSingle({edition,page:p,ordinal:i,originalSourceSHA:q.originalSourceSHA,source:q.source});assert.ok(reviewedCurrent||exactCurrent?.scope==='exact-source-origin'&&exactCurrent.targetSHA);
    const r=report.records.find(x=>!x.logicalOwner?.group&&x.ordinal===i);
    if(p===3&&i===independent.index){assert.ok(!r);assert.equal(stored.result[i],independent.target);singleIndependent++;continue;}
    if(blocked(u,u.orig)||blocked(u,q.source)){assert.ok(!r);singleHeld.push([p,i+1,'active-source-conflict']);continue;}
    const cataloguePin=currentCatalogueReadingPins.find(x=>x.edition===edition&&x.page===p&&x.ordinal===i&&x.sourceSHA===q.sourceSHA);
    if(!cataloguePin&&exactCurrent?.scope!=='exact-source-origin'&&!compatibleReviewedParagraphTerms(terms,profile,q.source)){assert.ok(!r);assert.equal(readSplitClipLogicalOutcome(token,doc,p,u)?.state,'active-override-or-source-conflict-held');singleHeld.push([p,i+1,'current-term-held']);continue;}
    const d=r&&readSplitClipLogicalDraft(r.token,doc,p,u);assert.ok(d?.reviewedRelation,'exact current compatible singleton must be present');assert.equal(d.targetSHA,exactCurrent?.scope==='exact-source-origin'?exactCurrent.targetSHA:(cataloguePin?.targetSHA??pin[5]));assert.equal(d.reviewedRelation.sourceSHA,pin[4]);pairs.push([i,d.targetSHA]);expectedMembers.set(i,[i]);singleVisible++;
   }
   const displayed=await verifySplitVisible({doc,terms,profile,scope,catalogue,resolved,rev,app,body:stored,section,records:report.records,mode:'current exact adjacent and singleton originals',expectedTargets:pairs,expectedMembers});visible+=adjacentCount;
   if(p===3){assert.equal(displayed.projection.raw[independent.index],independent.target);assert.equal(displayed.projection.result[independent.index],independent.target);assert.ok(!displayed.projection.splitGroups.some(g=>g.members.some(m=>m.ordinal===independent.index+1)));coexistence++;}
   const raw=JSON.stringify(stored),first=report.records[0],foreign=report.records.filter(r=>r!==first),view=prepareNativeReviewedSplitBodyProjection({doc,body:stored,records:foreign,terms,current:()=>true,blocked:()=>false});
   assert.ok(!view?.splitGroups.some(g=>g.members.some(m=>m.ordinal===first.ordinal+1)));assert.equal(JSON.stringify(stored),raw);negatives++;
   if(!groupNegative&&tokensG.length){
    groupNegative=true;const record=report.records.find(r=>r.logicalOwner?.group),group=record.logicalOwner.group,i=record.ordinal,original=stored.result[i],draft=readAdjacentLogicalDraft(group,doc);assert.ok(draft);
    stored.result[i]='新的獨立正文';const remaining=displayed.api.refreshMainBodyProjection(displayed.slot);assert.ok(!remaining?.splitGroups.some(g=>g.members.some(m=>m.ordinal===i+1)));stored.result[i]=original;assert.ok(!displayed.api.refreshMainBodyProjection(displayed.slot)?.splitGroups.some(g=>g.members.some(m=>m.ordinal===i+1)));
    assert.equal(nativeReviewedSplitBodyProjectionRevoked(stored,group),true);assert.equal(readAdjacentLogicalDraft(group,doc),draft.reviewedRelation.retainedReadingOnly?null:draft,'current retained group is revoked by independently changed body; historic source proof alone remains immutable');
    assert.equal(displayed.adjacentFallback().length,0);assert.ok(!displayed.fallback()?.targets.some(t=>t&&H(t)===draft.targetSHA));negatives+=4;
   }
  }
  assert.equal(complete+independentCurrentGroups.size,groups.length);assert.equal(visible,complete);assert.ok(independentCurrentGroups.size>0);assert.equal(groupNegative,true);assert.equal(coexistence,1);assert.equal(singleVisible+singleHeld.length+singleIndependent,27);assert.equal(singleIndependent,1);return {actualCompleteAdjacentGroups:complete,actualVisibleMainGroups:visible,independentCurrentGroups:independentCurrentGroups.size,independentCurrentMembers:independentCurrentMembers.size,archiveSplitGroups,members,coexistence,singleKnown:27,singleVisible,singleHeld,singleIndependent,provider:0,negatives,physicalAcceptance:'held'};
 }finally{await task.destroy();}
}
export async function verifyNativeReviewedReconstructedRestoreFixture(root,options={}){
 const tel=await verifyTelReviewedReconstructedRestoreFixture(root,options),adjacent=await verifyFo14ReviewedAdjacentMainFixture(root,options);
 return {...tel,adjacent};
}

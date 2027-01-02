import {createReviewedDamagedHostCollection,readReviewedDamagedHostBoundCarrier,renderReviewedDamagedHostPreview,saveReviewedDamagedHost} from '../src/native-reviewed-damaged-host.mjs';
import {captureReviewedPairDocument,lookupReviewedPairs,beginReviewedPairCommit,buildReviewedPairIndex} from '../src/reviewed-pair-index.mjs';
import {bundledReviewedPairIndex,bundledReviewedPairSourcePins,readCurrentReviewedPairPhysicalCandidate} from '../src/reviewed-pair-bundled.mjs';
import {captureReviewedFallbackGlossary} from '../src/reviewed-pair-app-bridge.mjs';
import {prepareReviewedDamagedOrdinaryCombinedOmission,readReviewedDamagedCombinedVisibility} from '../src/native-logical-role-page-omission.mjs';
// Actual current reviewed TEL split singleton source geometry. Independent
// original native glyph/raw ownership only, no renderer, no claim of paint.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {extractNativePdfPageText} from '../src/native-page-text.mjs';
import {bindNativeItemOwnershipDocument} from '../src/native-item-ownership.mjs';
import {captureSplitClipNativePage,bindSplitClipNativePage,prepareSplitClipNativeInputs,readSplitClipNativeInput,readSplitClipLogicalDraft} from '../src/native-split-clip-runtime.mjs';
import {restoreReconstructedReadingPage} from '../src/reconstructed-history-reading.mjs';
import {prepareNativeReviewedSplitBodyProjection} from '../src/native-reviewed-split-body-projection.mjs';
import {prepareNativeMainBodyProjection} from '../src/native-main-body-projection.mjs';
import {captureNativeReviewedDamagedPhysicalIntent,prepareNativeReviewedDamagedPhysicalSource,readNativeReviewedDamagedPhysicalSource,readNativeReviewedDamagedOriginalInspection} from '../src/native-reviewed-damaged-physical-source.mjs';
import {prepareReviewedLogicalRolePageOmission,nativeLogicalRolePageOmissionCurrent,nativeReviewedDamagedPageOmissionCurrent,prepareBoundedReviewedDamagedNeighbourVisibility,readNativeLogicalRolePaintInputs,captureReviewedDamagedAuthoredInkRows,readReviewedDamagedAuthoredInkRows,reviewedDamagedAuthoredInkRowsCurrent} from '../src/native-logical-role-page-omission.mjs';
import {parseGlossary} from '../src/core.mjs';
import {defaultTerms} from '../src/glossary.mjs';
import {detectDocumentProfile} from '../src/document-profile.mjs';
import {detectAutomaticMemoryScopeForDocument} from '../src/automatic-translation-memory.mjs';
import {deriveConsumableTerms,catalogConflict} from '../src/document-consumables.mjs';
import {applyCatalogFacts} from '../src/public-catalog.mjs';
import {reviewedCorpusTerms} from '../src/verified-corpus-terms.mjs';
import {resolveScopedLexicalTerms,scopedLexicalConflict} from '../src/scoped-lexical-resolution.mjs';
import {verifiedPublicSource} from '../src/verified-public-query.mjs';
import {maintenanceContext} from '../src/translation-quality.mjs';
import {readAcceptedPageAssociation,readPositiveApprovedSense} from '../src/reviewed-accepted-page-associations.mjs';
const H=x=>createHash('sha256').update(x).digest('hex'),expectedReading='4.0 清潔程序（續）',expected=H(expectedReading),historical='840da00e46dccc43b718961c4a9164ddabe8ada2d25029c0653f86562c153a1d',rawSHA='b69cf21fc422c69259c184ac4ce6f7e94b2e7d16c75fcb578785c79efb7ca4ba',logicalSHA='20b18654e88835414fb04e7856cdde69303a1e87207c58170d515d7df9c2f0e5';
const currentHeadingEvidence=new Map([[3,'95a9ff4f7e263dbd6e9bae4333b18ebb7b6d685c557287344f082bfc4f72566d'],[4,'057c21f3eef18e434eb03b7f5e2aa2f153ccd74512c378f013e270230bdd109d'],[5,'60d2028b1d6cbc0c6daa59d798804fa9faf88da06728be61d31a74767456cfc5'],[6,'b0961c1022de4d54e80143726fc875121f944fa902e8b3ef0bfb2f8e04a90100']]);
export async function verifyNativeReviewedDamagedPhysicalSourceFixture(root,{firstPhysical,combinedPhysical}={}){
 const manifest=await readFile(path.join(root,'manifest.json'));assert.equal(H(manifest),'18712042fed9d8f5d6cf903f365b2892f6be934f14910747b55de0e0e0e498a5');
 const id='tel-oxs-appnote',source=new Uint8Array(await readFile(path.join(root,'fixtures',id+'.pdf'))),edition=H(source),meta=JSON.parse(manifest).rows.find(r=>r.id===id);assert.equal(edition,meta.sha256);assert.equal(source.length,meta.bytes);
 const pages=[3,4,5,6],sections=[],candidates=new Map(),base={useSystemFonts:false,isEvalSupported:false,verbosity:VerbosityLevel.ERRORS},task=getDocument({...base,data:source.slice()});
 let confirmed=0,omitted=0,negatives=0,opens=0,closes=0;
 try{const pdf=await task.promise;
  for(let p=1;p<=pdf.numPages;p++){const pg=await pdf.getPage(p),raw=await pg.getTextContent(),{section}=await extractNativePdfPageText({pg,raw,view:pg.getViewport({scale:1}),p,OPS});sections.push(section);if(pages.includes(p))candidates.set(p,captureSplitClipNativePage({section,items:raw.items,list:await pg.getOperatorList(),OPS}));}
  const doc={fileDigest:edition,sections,scannedPages:[],renderComparison(){throw Error('no paint');},nativeSourceItemAt:bindNativeItemOwnershipDocument(sections,edition)},profile=detectDocumentProfile(sections),scope=detectAutomaticMemoryScopeForDocument(doc,profile),defaults=parseGlossary(defaultTerms(profile)),catalogue=applyCatalogFacts(deriveConsumableTerms(sections),sections,[]),resolved=resolveScopedLexicalTerms({defaults,current:defaults,catalogue,reviewed:reviewedCorpusTerms(sections,edition),reviewedAuthoritative:!!verifiedPublicSource(edition)}),terms=resolved.terms,revision=['exact source geometry'],documentLines=sections.slice(0,2).flatMap(s=>s.units.map(u=>u.text)),open=(data,extra={})=>{opens++;const t=getDocument({...base,...extra,data});return{promise:t.promise,destroy(){closes++;return t.destroy()}}};
  for(const [p,candidate] of candidates){const section=sections[p-1],lines=section.units.map(u=>u.text),adjacent=offset=>{const s=sections[p-1+offset];return s?{page:s.p,lines:s.units.map(u=>u.text)}:null;},context={documentDigest:edition,sourcePage:p,nativePageLines:lines,nativeDocumentLines:documentLines,nativeAdjacentPageLines:{prev:adjacent(-1),next:adjacent(1)},maintenanceContext:maintenanceContext(lines),documentMaintenanceContext:maintenanceContext(documentLines),documentScope:scope};
   assert.ok(bindSplitClipNativePage(candidate,doc,edition));const tokens=await prepareSplitClipNativeInputs({candidate,doc,section,edition,source,OPS,revision,readRevision:()=>revision,current:()=>true,open});
   const byUnit=new Map();for(const t of tokens)for(const u of section.units)if(readSplitClipNativeInput(t,doc,p,u))byUnit.set(u,t);
   const body={label:section.label,lines:lines.slice(),result:lines.slice(),unresolved:lines.map((_,i)=>i===2)},blocked=(u,s)=>Boolean(catalogConflict(s,catalogue)??scopedLexicalConflict(s,resolved));
   let ordinary=null,approved=null,currentPair=null;
   if(p===3){
    ordinary=section.units[3];const index=await bundledReviewedPairIndex(),initial=captureReviewedPairDocument(doc,{current:()=>true});assert.ok(initial);
    const hits=await lookupReviewedPairs(index,initial,[ordinary],{terms,verifyRelation:async()=>null,verifyFallbackPolicy:source=>captureReviewedFallbackGlossary(source,terms,profile)});approved=hits?.find(q=>q.targetSHA==='a1a8a04ec0e191be9b505d3174feb4746cf5ed62ea98dd363f93d81d80b1de88');assert.ok(approved);
    const finish=beginReviewedPairCommit(approved,{doc,unit:ordinary,target:approved.text,current:()=>true});assert.ok(finish);ordinary.put(approved.text);assert.ok(finish({placed:true}));body.result[3]=approved.text;body.unresolved[3]=false;
    const committed=captureReviewedPairDocument(doc,{current:()=>true}),currentHits=await lookupReviewedPairs(index,committed,[ordinary],{terms,verifyRelation:async()=>null,verifyFallbackPolicy:source=>captureReviewedFallbackGlossary(source,terms,profile)});currentPair=currentHits?.find(q=>q.targetSHA===approved.targetSHA);assert.ok(await readCurrentReviewedPairPhysicalCandidate(currentPair,{doc,unit:ordinary,target:approved.text,terms}));
    assert.equal(await readCurrentReviewedPairPhysicalCandidate({...currentPair},{doc,unit:ordinary,target:approved.text,terms}),null);assert.equal(await readCurrentReviewedPairPhysicalCandidate(currentPair,{doc,unit:ordinary,target:'其他譯文',terms}),null);negatives+=2;
    const pinned=bundledReviewedPairSourcePins().find(r=>r.edition===edition&&r.page===p&&r.ordinal===4&&r.targetSHA===approved.targetSHA),injected=await buildReviewedPairIndex([pinned],{verifyReview:r=>r.state,verifyApprovedOccurrence:()=>()=>true});
    const injectedHits=await lookupReviewedPairs(injected,captureReviewedPairDocument(doc,{current:()=>true}),[ordinary],{terms,verifyRelation:async()=>null,verifyFallbackPolicy:source=>captureReviewedFallbackGlossary(source,terms,profile)});assert.ok(injectedHits?.length);assert.equal(await readCurrentReviewedPairPhysicalCandidate(injectedHits[0],{doc,unit:ordinary,target:approved.text,terms}),null);
    const defaultHits=await lookupReviewedPairs(index,captureReviewedPairDocument(doc,{current:()=>true}),[ordinary],{terms,verifyRelation:async()=>null});assert.ok(defaultHits?.length);assert.equal(await readCurrentReviewedPairPhysicalCandidate(defaultHits[0],{doc,unit:ordinary,target:approved.text,terms}),null);negatives+=2;
    const exactTargetArgs={doc,unit:ordinary,target:approved.text,terms},pairGuard=await readCurrentReviewedPairPhysicalCandidate(currentPair,exactTargetArgs),termKey=[...terms.keys()].find(k=>k&&ordinary.orig.toLowerCase().includes(k.toLowerCase()));assert.ok(termKey);
    const oldTerm=terms.get(termKey);terms.set(termKey,oldTerm+'異');assert.equal(pairGuard.current(),false);terms.set(termKey,oldTerm);assert.equal(pairGuard.current(),false);negatives++;
    const refresh=async()=> (await lookupReviewedPairs(index,captureReviewedPairDocument(doc,{current:()=>true}),[ordinary],{terms,verifyRelation:async()=>null,verifyFallbackPolicy:source=>captureReviewedFallbackGlossary(source,terms,profile)}))?.find(q=>q.targetSHA===approved.targetSHA);
    currentPair=await refresh();assert.ok(await readCurrentReviewedPairPhysicalCandidate(currentPair,exactTargetArgs));
    const keys=terms.userKeys;if(keys instanceof Set){const guard=await readCurrentReviewedPairPhysicalCandidate(currentPair,exactTargetArgs);keys.add(termKey);assert.equal(guard.current(),false);keys.delete(termKey);assert.equal(guard.current(),false);negatives++;currentPair=await refresh();assert.ok(await readCurrentReviewedPairPhysicalCandidate(currentPair,exactTargetArgs));}

   }
   const r=await restoreReconstructedReadingPage({doc,section,byUnit,owners:new Map(),terms,context,stored:body,current:()=>true,storedCurrent:()=>true,blocked,blockedIntact:async()=>null});assert.deepEqual(r.records.map(r=>r.ordinal),[2]);const heading=section.units[2],restored=readSplitClipLogicalDraft(r.records[0].token,doc,p,heading),origin=readAcceptedPageAssociation({edition,page:p,kind:'body',source:heading.orig}),positive=readPositiveApprovedSense(heading.orig,{edition,page:p,kind:'body'});assert.equal(H(heading.orig),rawSHA);assert.equal(r.records[0].sourceSHA,logicalSHA);assert.equal(origin?.sourceSHA,rawSHA);assert.equal(origin?.evidenceSHA,currentHeadingEvidence.get(p));assert.equal(positive?.scope,'exact-source-origin');assert.equal(positive?.targetSHA,expected);assert.equal(origin?.translation,expectedReading);assert.notEqual(expected,historical);assert.equal(restored?.targetSHA,expected);assert.notEqual(restored?.targetSHA,historical);assert.equal(readAcceptedPageAssociation({edition:'0'.repeat(64),page:p,kind:'body',source:heading.orig}),null);assert.equal(readAcceptedPageAssociation({edition,page:99,kind:'body',source:heading.orig}),null);assert.equal(readAcceptedPageAssociation({edition,page:p,kind:'body',source:heading.orig+'!' }),null);negatives+=3;
   const split=prepareNativeReviewedSplitBodyProjection({doc,body,records:r.records,terms,current:()=>true,blocked}),view=prepareNativeMainBodyProjection({doc,body,records:[],current:()=>true,splitProjection:split});assert.ok(view?.current());const ordinals=[2],intent=captureNativeReviewedDamagedPhysicalIntent({doc,body,view,ordinals,current:()=>true});assert.ok(intent);
   const hostCollection=createReviewedDamagedHostCollection();let hostLive=true,openCalls=0;
   assert.equal(hostCollection.register(doc,body,{...view},async()=>null),false);
   assert.equal(hostCollection.register(doc,{...body},view,async()=>null),false);
   assert.equal(hostCollection.register(doc,body,view,async()=>null),true);assert.equal(hostCollection.currentView(doc,body,view),true);assert.equal(hostCollection.currentView(doc,body,{...view}),false);assert.equal(readReviewedDamagedHostBoundCarrier({host:{},source},doc,source),null);
   const hostIntent=hostCollection.capture(doc,[p],()=>hostLive);
   assert.ok(hostIntent);assert.deepEqual(hostIntent.ordinals,[2]);assert.equal(hostCollection.capture(doc,[p,p],()=>true),null);
   assert.equal(hostIntent.matchesCover({page:p,view:{...view},current:()=>true}),false);
   assert.equal(hostIntent.matchesCover({page:p,view,current:()=>true}),true);
   assert.equal(await hostIntent.prepare({source,sourceSha:edition,ordinaryOrdinals:[1,3],open:()=>{openCalls++;}}),null);
   let getterCalls=0;const badSelected=[p];Object.defineProperty(badSelected,'map',{get(){getterCalls++;throw Error('getter');}});
   assert.equal(hostCollection.capture(doc,badSelected,()=>true),null);
   const badOrdinary=[];Object.defineProperty(badOrdinary,'some',{get(){getterCalls++;throw Error('getter');}});
   assert.equal(await hostIntent.prepare({source,sourceSha:edition,ordinaryOrdinals:badOrdinary,open:()=>{openCalls++;}}),null);
   Object.defineProperty(source,'slice',{configurable:true,get(){getterCalls++;throw Error('getter');}});
   try{assert.equal(await hostIntent.prepare({source,sourceSha:edition,ordinaryOrdinals:[],open:()=>{openCalls++;}}),null);}finally{delete source.slice;}
   const badCover={page:p,view};Object.defineProperty(badCover,'current',{get(){getterCalls++;throw Error('getter');}});assert.equal(hostIntent.matchesCover(badCover),false);assert.equal(getterCalls,0);
   const rawBefore=body.result[2];let restoreDuringCurrent=false;
   const abaView=prepareNativeMainBodyProjection({doc,body,records:[],current:()=>{if(restoreDuringCurrent)body.result[2]=rawBefore;return true;},splitProjection:split});
   assert.ok(abaView);body.result[2]=rawBefore+'Ω';restoreDuringCurrent=true;
   assert.equal(createReviewedDamagedHostCollection().register(doc,body,abaView,async()=>null),false);body.result[2]=rawBefore;

   assert.equal(openCalls,0);
   assert.equal(await renderReviewedDamagedHostPreview({prepared:{current:()=>true}}),null);assert.equal(await saveReviewedDamagedHost({prepared:{current:()=>true}}),null);
   hostLive=false;assert.equal(hostIntent.current(),false);hostLive=true;assert.equal(hostIntent.current(),false);
   const opensBeforeProof=opens,proof=await prepareNativeReviewedDamagedPhysicalSource({intent,source,open,OPS,current:()=>true,reuseOriginalInspection:true});assert.ok(proof,p);assert.equal(opens-opensBeforeProof,1);const original=readNativeReviewedDamagedOriginalInspection(proof,{intent,source,open,OPS});assert.ok(original,p);assert.equal(original.pages,sections.length);assert.equal(original.lines[0].ordinal,2);assert.equal(readNativeReviewedDamagedOriginalInspection({...proof},{intent,source,open,OPS}),null);assert.equal(readNativeReviewedDamagedOriginalInspection(proof,{intent,source:source.slice(),open,OPS}),null);assert.equal(readNativeReviewedDamagedOriginalInspection(proof,{intent,source,open:()=>null,OPS}),null);original.lines[0].lines[0].original="foreign";assert.notEqual(readNativeReviewedDamagedOriginalInspection(proof,{intent,source,open,OPS}).lines[0].lines[0].original,"foreign");negatives+=3;assert.equal(readNativeReviewedDamagedPhysicalSource(proof,{intent,source}),proof);assert.equal(proof.targets[0].targetSHA,expected);assert.equal(proof.targets[0].ordinal,2);assert.equal(proof.targets[0].scopes.length,1);assert.equal(proof.paintAuthority,false);assert.equal(proof.physicalAcceptance,'held');confirmed++;
   let mutateOnCurrent=null;const args={source,sourceSha:edition,pageNumber:p,ordinals,open,OPS,current:()=>{mutateOnCurrent?.();return true;},reviewedDamagedSource:proof,reviewedDamagedIntent:intent};
   const opensBeforeOmission=opens,result=await prepareReviewedLogicalRolePageOmission(args);assert.ok(result,p);assert.equal(opens-opensBeforeOmission,2,"same original private extraction reused; hidden and clean each independently opened");assert.ok(await nativeLogicalRolePageOmissionCurrent(result,source));assert.equal(result.binding.sourceOnly,true);assert.equal(result.binding.paintAuthority,false);const groups=await readNativeLogicalRolePaintInputs(result,source,open,OPS);assert.equal(groups?.length,1);assert.equal(groups[0].targetSHA,expected);assert.equal(H(groups[0].target),expected);omitted++;
   if(p===4){let calls=0;Object.defineProperty(result.bytes.buffer,'resizable',{configurable:true,get(){calls++;throw Error('must not invoke');}});assert.equal(await nativeReviewedDamagedPageOmissionCurrent(result,source),false);assert.equal(calls,0);delete result.bytes.buffer.resizable;assert.equal(await nativeReviewedDamagedPageOmissionCurrent(result,source),false);negatives++;}
   if(p===3){
    if(firstPhysical)await firstPhysical({source,omission:result,open,OPS});
    const neighbour=section.units[3];assert.equal(H(neighbour.orig),'6c23f8160981657e51aa292d3f9b7960af1661c2e19ef1eea647f49405aafc3b');
    const neighbourTargets=neighbour.boxes.map(b=>({scope:[b.x,b.y-b.h*.22,b.x+b.w,b.y+b.h],original:neighbour.boxes.length===1?neighbour.orig:b.text}));assert.equal(neighbourTargets.length,3);
    const neighbourArgs={damagedOmission:result,original:source,pageNumber:p,targets:neighbourTargets,open,OPS,current:()=>true};
    const originalNeighbour=await prepareBoundedReviewedDamagedNeighbourVisibility({...neighbourArgs,source,sourceSha:edition});assert.ok(originalNeighbour);assert.equal(originalNeighbour.selectedOperatorGroups.flat().length,4);
    const cleanNeighbour=await prepareBoundedReviewedDamagedNeighbourVisibility({...neighbourArgs,source:result.bytes,sourceSha:result.binding.sha});assert.ok(cleanNeighbour);assert.deepEqual(cleanNeighbour.selectedRawSHAs,originalNeighbour.selectedRawSHAs);assert.ok(originalNeighbour.current()&&cleanNeighbour.current());assert.ok(!originalNeighbour.selectedOperatorGroups.flat().some(i=>result.binding.selectedOperatorGroups.flat().includes(i)));
    const combinedArgs={damagedOmission:result,original:source,neighbour:originalNeighbour,cleanNeighbour,receipt:currentPair,doc,unit:ordinary,target:approved.text,terms,open,OPS,current:()=>true};
    const combined=await prepareReviewedDamagedOrdinaryCombinedOmission(combinedArgs);assert.ok(combined);assert.deepEqual(combined.binding.ordinals,[2,3]);assert.equal(combined.binding.selectedOperatorGroups.flat().length,5);
    const both=await readNativeLogicalRolePaintInputs(combined,source,open,OPS);assert.ok(both);assert.deepEqual(both.map(g=>g.targetSHA),[expected,approved.targetSHA]);assert.equal(both[1].emphasis?.spanSHA,'a6f962f5ea9bd4013ba09b8b5e30b4c4e8cdd885c23ed8c11fd0a36be3ce9745');assert.ok(await readReviewedDamagedCombinedVisibility(combined,source));
    if(combinedPhysical)await combinedPhysical({source,omission:combined,open,OPS});
    assert.equal(await prepareReviewedDamagedOrdinaryCombinedOmission({...combinedArgs,receipt:{...currentPair}}),null);negatives++;

    assert.equal(await prepareBoundedReviewedDamagedNeighbourVisibility({...neighbourArgs,damagedOmission:{...result},source,sourceSha:edition}),null);negatives++;
    assert.equal(await prepareBoundedReviewedDamagedNeighbourVisibility({...neighbourArgs,targets:neighbourTargets.slice(0,2),source,sourceSha:edition}),null);negatives++;

    const g=groups[0],l=g.lines[0],rows=[{ordinal:g.ordinal,box:l.scope.slice(),localized:g.target,placement:{...l.placement},ink:l.ink,traits:{...l.traits},createCanvas(){throw Error('source-only authored ink must not paint');}}];
    const data={groups,rows,omission:result,source},readArgs={rows,omissionPdf:result.bytes,omissionSha:result.binding.sha,pageNumber:p};
    assert.equal(await captureReviewedDamagedAuthoredInkRows({...data,groups:groups.slice()}),null);
    assert.equal(await captureReviewedDamagedAuthoredInkRows({...data,rows:[{...rows[0],ink:'#123456'}]}),null);
    assert.equal(await captureReviewedDamagedAuthoredInkRows({...data,rows:[{...rows[0],localized:'異常'}]}),null);
    assert.equal(await captureReviewedDamagedAuthoredInkRows({...data,rows:[{...rows[0],retainedNativeLiteral:true}]}),null);
    const ink=await captureReviewedDamagedAuthoredInkRows(data);assert.ok(ink);assert.equal(reviewedDamagedAuthoredInkRowsCurrent(ink),true);assert.equal(await readReviewedDamagedAuthoredInkRows(ink,readArgs),true);
    assert.equal(await readReviewedDamagedAuthoredInkRows({...ink},readArgs),false);
    assert.equal(await readReviewedDamagedAuthoredInkRows(ink,{...readArgs,rows:rows.slice()}),false);
    const originalInk=rows[0].ink;rows[0].ink='#123456';assert.equal(await readReviewedDamagedAuthoredInkRows(ink,readArgs),false);rows[0].ink=originalInk;assert.equal(await readReviewedDamagedAuthoredInkRows(ink,readArgs),false);assert.equal(reviewedDamagedAuthoredInkRowsCurrent(ink),false);negatives+=8;
    for(const change of [{reviewedDamagedSource:{...proof}},{reviewedDamagedIntent:{...intent}},{pageNumber:4},{ordinals:[1]},{reviewedDamagedSource:null}])assert.equal(await prepareReviewedLogicalRolePageOmission({...args,...change}),null);negatives+=5;
    assert.equal(captureNativeReviewedDamagedPhysicalIntent({doc,body,view:{...view},ordinals,current:()=>true}),null);
    assert.equal(captureNativeReviewedDamagedPhysicalIntent({doc,body,view,ordinals:[1],current:()=>true}),null);
    assert.equal(readNativeReviewedDamagedPhysicalSource({...proof},{intent,source}),null);
    assert.equal(readNativeReviewedDamagedPhysicalSource(proof,{intent,source:source.slice()}),null);
    const wrong=source.slice();wrong[0]^=1;assert.equal(await prepareNativeReviewedDamagedPhysicalSource({intent,source:wrong,open,OPS,current:()=>true}),null);
    const freshGroups=await readNativeLogicalRolePaintInputs(result,source,open,OPS);assert.ok(freshGroups);
    const originalByte=result.bytes[0];let currentCalls=0;mutateOnCurrent=()=>{if(++currentCalls===2)result.bytes[0]^=1;};
    assert.equal(await nativeReviewedDamagedPageOmissionCurrent(result,source),false);assert.equal(currentCalls,2);assert.notEqual(result.bytes[0],originalByte);mutateOnCurrent=null;result.bytes[0]=originalByte;assert.equal(await nativeReviewedDamagedPageOmissionCurrent(result,source),false);negatives++;
    let sourceCalls=0;Object.defineProperty(source,'slice',{configurable:true,get(){sourceCalls++;throw Error('must not invoke');}});assert.equal(readNativeReviewedDamagedPhysicalSource(proof,{intent,source}),null);assert.equal(sourceCalls,0);delete source.slice;assert.equal(readNativeReviewedDamagedPhysicalSource(proof,{intent,source}),null);assert.equal(readNativeReviewedDamagedOriginalInspection(proof,{intent,source,open,OPS}),null);negatives++;
    assert.equal(originalNeighbour.current(),false);assert.equal(cleanNeighbour.current(),false);assert.equal(await nativeReviewedDamagedPageOmissionCurrent(combined,source),false);
    const old=body.result[2];body.result[2]='其他正文';assert.equal(readNativeReviewedDamagedPhysicalSource(proof,{intent,source}),null);body.result[2]=old;assert.equal(readNativeReviewedDamagedPhysicalSource(proof,{intent,source}),null);assert.equal(await nativeLogicalRolePageOmissionCurrent(result,source),false);negatives+=8;
   }
  }
  assert.equal(confirmed,4);assert.equal(opens,closes);return {actualSourceGeometry:confirmed,actualNumericOmissions:omitted,negatives,sourceOnly:true,paintAuthority:false,physicalAcceptance:'held'};
 }finally{await task.destroy();}
}

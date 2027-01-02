import {preparePublicReconstructedBodyReading,readPublicReconstructedBodyReading,sealPublicReconstructedBodyDocument} from '../src/public-reconstructed-body-reading.mjs';
import {preparePublicTechnicalPhrasePage,publicTechnicalPhraseReading,commitPublicPrimaryBodyReadings,readPublicPrimaryBodyReading} from '../src/public-technical-phrases.mjs';
import {prepareDualBomMarkerPlan,dualBomCellScopes,exactDualBomScopes} from '../src/public-dual-bom-descriptor.mjs';
import {completePreparedNativePlacements} from '../src/protected-native-prepared-artifact.mjs';
import {printedLiteralPolicy} from '../src/printed-literal-policy.mjs';
// Actual owner-authorized publisher source, metadata only: no paint/model.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {pdfDirectSourceSession,beginPdfUploadIdentity} from '../src/pdf-preview-session.mjs';
import {readAdaptiveUploadSourcePage,createAdaptivePreviewSourceSession,acquireAdaptivePreviewSourcePage,closeAdaptivePreviewSourceSession} from '../src/adaptive-preview-source-session.mjs';
import {bindNativeItemOwnershipDocument,nativeOwnedPrimaryLineIndicesForDocument,nativeItemOwnershipForDocument} from '../src/native-item-ownership.mjs';
import {prepareAcceptedNativeBodyPage,readAcceptedNativeBodyOccurrence,readAcceptedPageAssociation} from '../src/reviewed-accepted-page-associations.mjs';
import {captureOrdinaryVisualLogicalSourceTranscript,prepareProtectedSupplementOriginalOmission} from '../src/pdf-native-scoped-omission.mjs';
import {prepareProtectedNativeApprovedSourcePlan,readProtectedNativeApprovedSourceReceipt} from '../src/protected-native-approved-source-plan.mjs';
import {readCurrentApprovedNativeWholeGroups} from '../src/approved-native-group-source.mjs';
import {matchRecoveredPhysicalLineShows} from '../src/native-recovered-line-matching.mjs';
import {resolveOrdinaryWholeShowLine} from '../src/ordinary-rendered-page-preview.mjs';
import {parseGlossary} from '../src/core.mjs';
import {defaultTerms} from '../src/glossary.mjs';
import {currentApprovedNativeTargetGeometry} from '../src/ordinary-exact-recovered-visual.mjs';
import {mergeProtectedSupplementEdits,protectedSupplementSearchableDelta} from '../src/protected-supplement-preview-save.mjs';
import {PDFDocument,PDFName,PDFArray,PDFRawStream,decodePDFRawStream} from 'pdf-lib';
const source=new Uint8Array(await readFile(process.argv[2])),H=b=>createHash('sha256').update(b).digest('hex'),edition=H(source);
assert.equal(edition,'055856c92056b76851d49f2ca0d54e52104967bdfb3f41f4062098bb4cd91e39');
const identity=beginPdfUploadIdentity(source);assert.equal(await identity.digest,edition);
const opens={total:0,paint:0};const open=(data,extra={})=>{opens.total++;return getDocument({data:new Uint8Array(data),disableFontFace:true,fontExtraProperties:true,useSystemFonts:false,verbosity:VerbosityLevel.ERRORS,isEvalSupported:false,...extra});};
const direct=pdfDirectSourceSession({open:()=>open(source),sourceBytes:source,readEdition:()=>edition,uploadIdentity:identity.token,openSource:open});
let token,durablePlan,duplicate,changedUnit;try{await direct.withDocument(async(pdf,lease)=>{
 const sections=[{p:1}],doc={fileDigest:edition,sections,scannedPages:[],renderComparison(){throw Error('source-only fixture cannot paint');}};
 const initial=await readAdaptiveUploadSourcePage({directLease:lease,source,edition,page:1,sections,OPS});assert.ok(initial?.retained);sections[0]=initial.extracted.section;doc.nativeSourceItemAt=bindNativeItemOwnershipDocument(sections,edition);
 const section=sections[0],units=section.units,page=await pdf.getPage(1),terms=parseGlossary(defaultTerms('fab')),context={nativeDocumentRef:doc,nativeSectionRef:section,nativePageUnits:units,nativePageView:section.view,nativePageRotation:section.view.rotation,documentDigest:edition,sourcePage:1,nativePageLines:units.map(u=>u.orig)};
 assert.equal(units.length,32);const missing=[0,1,2,7,8,9,10,11,12,13,14,17,22,26,27,29,30,31],args={doc,section,terms,context,current:()=>true,blocked:()=>false,ordinals:missing};
 const plan=prepareAcceptedNativeBodyPage(args);console.log('SOURCE_APPROVED_OCCURRENCES',JSON.stringify({expected:missing,actual:[...plan.values()].map(r=>r.ordinal)}));
 const native=nativeItemOwnershipForDocument(doc,1);console.log('SOURCE_MISSING_OWNER_ROLES',JSON.stringify(missing.filter(n=>!plan.has(units[n])).map(n=>({ordinal:n,role:native?.rows[n]?.role,indices:native?.rows[n]?.indices,oriented:native?.rows[n]?.oriented,sourceSHA:native?.rows[n]?.sourceSHA,primary:!!nativeOwnedPrimaryLineIndicesForDocument(doc,1,n),boxKeys:Object.keys(units[n].boxes[0]),special:units[n].boxes[0].proof??null,noOverlay:units[n].boxes[0].noOverlay,unitKeys:Object.keys(units[n])}))));
 const part=plan.get(units[29]);assert.equal(part?.target,'HT1700 及 HT1701');assert.equal(part.closedSourceRelation,'publisher-part-conjunction');assert.equal(part.evidenceSHA,'f0865ac82d71cc78b8a1a0eee2331c11e8a0bcbf92c9bb35dbb6bd95ae45dc98');assert.ok(readAcceptedNativeBodyOccurrence(part,{doc,section}));
 const geometry=[...plan.values()].filter(r=>r.ordinal!==29).map(r=>currentApprovedNativeTargetGeometry(r,{doc,section,viewport:page.getViewport({scale:1})}));assert.equal(geometry.length,17);assert.ok(geometry.every(v=>Array.isArray(v)&&v.length));assert.equal(currentApprovedNativeTargetGeometry({...plan.get(units[0])},{doc,section,viewport:page.getViewport({scale:1})}),null);assert.equal(currentApprovedNativeTargetGeometry(part,{doc,section,viewport:page.getViewport({scale:1})}),null);
 console.log('SOURCE_CURRENT_GEOMETRY',JSON.stringify({knownTargetGeometry:geometry.length,partCurrentVacancyRequired:true,paintAuthority:false}));
 const a=plan.get(units[14]),b=plan.get(units[17]);assert.equal(a.sourceSHA,b.sourceSHA);assert.equal(a.targetSHA,b.targetSHA);assert.notEqual(a.nativeOwner.geometrySHA,b.nativeOwner.geometrySHA);assert.ok(!a.nativeOwner.indices.some(n=>b.nativeOwner.indices.includes(n)));assert.ok(readAcceptedNativeBodyOccurrence(a,{doc,section}));assert.equal(readAcceptedNativeBodyOccurrence({...a},{doc,section}),null);
 const one=prepareAcceptedNativeBodyPage({...args,ordinals:[14]});assert.ok(one.get(units[14])?.current(),'all repeated occurrences checked even if only one requested');
 const partialAdmission=prepareAcceptedNativeBodyPage({...args,blocked:u=>u===units[17]});assert.ok(partialAdmission.get(units[14])?.current());assert.equal(partialAdmission.has(units[17]),false);
 token=createAdaptivePreviewSourceSession({doc,source,page:1,edition,open,OPS,directLease:lease,borrowedPage:page,ordinaryVisual:true});const acquired=await acquireAdaptivePreviewSourcePage(token,{doc,source,page:1,edition});assert.ok(acquired?.current());
 const trace=captureOrdinaryVisualLogicalSourceTranscript(acquired.page,acquired.list,OPS,acquired);assert.ok(trace?.out?.length);
 const owners=[],targets=[],fail=[];
 for(const r of plan.values()){
  const m=r.nativePhysical??nativeOwnedPrimaryLineIndicesForDocument(doc,1,r.ordinal);assert.ok(m?.current());const memberTargets=[],physical=r.nativePhysical,physicalLines=physical?physical.rows:r.unit.boxes;
  for(const [k,line] of physicalLines.entries()){
   if(physical){const matches=matchRecoveredPhysicalLineShows(trace.out,line.scope,line.text,{microIdentity:true});if(matches?.length!==1){fail.push([r.ordinal,k]);continue;}memberTargets.push({ordinal:r.ordinal,scope:line.scope,original:line.text,shows:matches[0].map(i=>trace.out[i].i)});continue;}
   const scope=[line.x,line.y-line.h*.22,line.x+line.w,line.y+line.h*.88],match=resolveOrdinaryWholeShowLine({rows:trace.out,scope,line,raw:acquired.raw.items,indices:m.lines[k].indices,view:acquired.view.viewBox});
   if(!match){fail.push([r.ordinal,k]);continue;}
   memberTargets.push({ordinal:r.ordinal,scope:match.scope,original:line.text,shows:match.shows.map(s=>s.i)});
  }
  if(memberTargets.length!==physicalLines.length)continue;
  owners.push({ordinals:[r.ordinal],source:r.source,target:r.target,authority:r,current:r.current});targets.push(...memberTargets);
 }
 console.log('SOURCE_NATIVE_LINE_PLAN',JSON.stringify({owners:owners.map(r=>r.ordinals[0]),targets:targets.length,shows:targets.flatMap(r=>r.shows).length,failed:fail,originalParserOpens:opens.total,paint:opens.paint}));
 assert.equal(plan.size,missing.length);assert.equal(owners.length,missing.length);assert.equal(new Set(targets.flatMap(t=>t.shows)).size,targets.flatMap(t=>t.shows).length);
 // Include the already independently confirmed whole source group in the
 // same original-stream transaction. Strict BOM and unrelated source
 // remain unselected; no separate group/individual source omission.
 const group=readCurrentApprovedNativeWholeGroups(doc,1).find(g=>H(g.expectedTarget)==='e68f1cd822b38d15d1c3756c74ba22d124af6c04149636952b125eea674a4088');assert.ok(group?.current());
 for(const ordinal of group.ordinals){const m=nativeOwnedPrimaryLineIndicesForDocument(doc,1,ordinal);assert.ok(m?.current());for(const [k,line] of units[ordinal].boxes.entries()){
  const scope=[line.x,line.y-line.h*.22,line.x+line.w,line.y+line.h*.88],match=resolveOrdinaryWholeShowLine({rows:trace.out,scope,line,raw:acquired.raw.items,indices:m.lines[k].indices,view:acquired.view.viewBox});assert.ok(match);targets.push({ordinal,scope:match.scope,original:line.text,shows:match.shows.map(s=>s.i)});
 }}
 owners.push({ordinals:group.ordinals,source:group.source,target:group.expectedTarget,current:group.current});owners.sort((a,b)=>a.ordinals[0]-b.ordinals[0]);targets.sort((a,b)=>a.ordinal-b.ordinal);
 const body={lines:units.map(u=>u.orig),result:units.map(u=>plan.get(u)?.target??u.orig),unresolved:units.map(u=>!plan.has(u))},requiredOrdinals=owners.flatMap(o=>o.ordinals);
 const preparedPlan=await prepareProtectedNativeApprovedSourcePlan({doc,section,body,terms,context,source,sourceSession:token,OPS,current:()=>true,blocked:()=>false,requiredOrdinals});
 assert.ok(preparedPlan?.current(),'actual full approved source/roles plan');assert.deepEqual(preparedPlan.receipt.ordinals,requiredOrdinals);assert.deepEqual(preparedPlan.receipt.targets.filter(t=>t.ordinal!==29),targets.filter(t=>t.ordinal!==29));const partial=preparedPlan.receipt.owners.find(o=>o.ordinals[0]===29);assert.equal(partial.paintTarget,'及');assert.deepEqual(partial.partialSource.full.shows,targets.find(t=>t.ordinal===29).shows);assert.deepEqual(partial.partialSource.retained.map(r=>r.text.trim()),['HT1700','HT1701']);assert.equal(partial.partialSource.replace.text.trim(),'and');assert.equal(preparedPlan.receipt.targets.find(t=>t.ordinal===29).shows.length,1);assert.equal(preparedPlan.styles.size,owners.length);assert.equal([...preparedPlan.styles.values()].flat(2).length,targets.flatMap(t=>t.shows).length-2);assert.ok(preparedPlan.receipt.current());durablePlan=preparedPlan;duplicate=a;changedUnit=units[17];console.log('SOURCE_PREPARED_NATIVE_PLAN',JSON.stringify({owners:preparedPlan.receipt.ordinals.length,sourceShows:targets.flatMap(t=>t.shows).length,omittedShows:preparedPlan.receipt.targets.flatMap(t=>t.shows).length,styles:preparedPlan.styles.size,foreignScopes:preparedPlan.foreignScopes.length,paintAuthority:false}));
 assert.equal(new Set(targets.flatMap(t=>t.shows)).size,targets.flatMap(t=>t.shows).length);assert.equal(owners.flatMap(r=>r.ordinals).length,22);
 // Real primary markers and exact source-native descriptor returned by
 // the same production source path, plus actual accepted 22 owner groups.
 // Public BOM worker display descriptors intentionally carry no used bit.
 const primaryRaw=await preparePublicReconstructedBodyReading({source:source.slice(),edition,pageCount:pdf.numPages,raw:acquired.raw,section,sections});assert.ok(primaryRaw);assert.ok(sealPublicReconstructedBodyDocument(primaryRaw,sections));doc.publicReconstructedBodyReadingAt=()=>readPublicReconstructedBodyReading(primaryRaw);
 const phraseToken=await preparePublicTechnicalPhrasePage(doc,section),primaryRows=units.flatMap(u=>{const reading=publicTechnicalPhraseReading(phraseToken,u);return reading?.primaryOnly?[{u,reading}]:[]});assert.equal(primaryRows.length,6);assert.ok(commitPublicPrimaryBodyReadings(phraseToken,primaryRows));
 const nativeBom=prepareDualBomMarkerPlan({edition,section,read:readPublicPrimaryBodyReading});assert.ok(nativeBom?.current());const strictScopes=dualBomCellScopes();assert.ok(exactDualBomScopes(strictScopes));
 const displayRows=nativeBom.rows.map((r,i)=>({unit:units[r.rowIndex],scope:strictScopes[i],translation:r.localized,kind:r.kind,current:nativeBom.current,retained:nativeBom.retained}));assert.deepEqual(displayRows.map(r=>units.indexOf(r.unit)),[16,19]);assert.ok(displayRows.every(r=>r.used===undefined));
 const vp=page.getViewport({scale:1200/acquired.view.height}),pix=q=>{const a=vp.convertToViewportPoint(q[0],q[3]),b=vp.convertToViewportPoint(q[2],q[1]);return[Math.floor(a[0]),Math.floor(a[1]),Math.ceil(b[0]),Math.ceil(b[1])];},strictPixelRanges=strictScopes.map(pix);
 const literalOrdinals=units.flatMap((u,i)=>!requiredOrdinals.includes(i)&&!displayRows.some(r=>r.unit===u)&&printedLiteralPolicy(u.orig,{...context,sourceOrdinal:i}).approved?[i]:[]);assert.deepEqual(literalOrdinals,[15,18,20,21,23,24,25,28]);
 const placements=preparedPlan.owners.map(o=>({rowId:o.ordinals[0],memberOrdinals:o.ordinals,source:o.source,translation:o.target,boxes:preparedPlan.targets.filter(t=>o.ordinals.includes(t.ordinal)).map(t=>t.scope)})),regionRows=units.map((u,i)=>({rowId:i,source:u.orig,boxes:u.boxes.map(b=>pix([b.x,b.y-b.h*.22,b.x+b.w,b.y+b.h*.88]))}));
 const coverageArgs={section,displayRows,strictPixelRanges,strictCurrent:nativeBom.current,prepared:{current:preparedPlan.current,placements},literalUnits:new Set(literalOrdinals.map(i=>units[i])),rows:regionRows,project:pix};assert.equal(completePreparedNativePlacements({...coverageArgs,strictCurrent:()=>false}),null);const coverage=completePreparedNativePlacements(coverageArgs);assert.ok(coverage);assert.deepEqual(coverage.flatMap(r=>r.memberOrdinals??[r.rowId]).sort((a,b)=>a-b),units.map((_,i)=>i));assert.deepEqual(coverage.slice(0,2).map(r=>r.boxes[0]),strictPixelRanges);
 console.log('SOURCE_ACTUAL_PREPARED_UI_COVERAGE',JSON.stringify({actualStrictSourceMarkers:primaryRows.length,actualStrictRowOrdinals:displayRows.map(r=>units.indexOf(r.unit)),usedMaskPresent:displayRows.some(r=>r.used!==undefined),actualSourceOwnerCount:requiredOrdinals.length,literalOrdinals,completeOwners:coverage.flatMap(r=>r.memberOrdinals??[r.rowId]).length,staleStrictRejected:true,paint:0}));
 const receipt=preparedPlan.receipt;assert.equal(readProtectedNativeApprovedSourceReceipt({...receipt}),null);const branded=readProtectedNativeApprovedSourceReceipt(receipt);assert.ok(branded?.logicalCurrent());assert.equal(branded.logicalCurrent,preparedPlan.logicalCurrent);
 let nested=0;const stage=[],output=await prepareProtectedSupplementOriginalOmission({source,sourceSha:edition,receipt,open,OPS,current:()=>{nested++;return preparedPlan.logicalCurrent();},onStage:x=>stage.push(x)});
 console.log('SOURCE_NATIVE_COMBINED_OMISSION',JSON.stringify({ok:!!output,operators:output?.binding?.operators,streams:output?.binding?.changedStreams,last:stage.slice(-12),paint:opens.paint,nestedLogicalChecks:nested}));
 assert.ok(output,'all available exact native source owner lines one actual source omission: '+stage.at(-1));assert.ok(stage.includes('numeric-omission-exact-advance-first'),'actual protected source must use exact native advance first');assert.equal(stage.includes('numeric-omission-exact-advance'),false,'no rounded duplicate output');assert.equal(output.binding.changedStreams,1);assert.equal(output.binding.operators,254);assert.ok(output.binding.protectedSupplementSearchDelta.original.length>output.binding.protectedSupplementSearchDelta.omitted.length);assert.equal(output.binding.protectedSupplementSearchDelta.normalization,'pdfjs-default');
 if(process.argv[3]){
  const strictBytes=new Uint8Array(await readFile(process.argv[3]));assert.equal(H(strictBytes),'c25ca169c2306935f49238b9246e2f8c9bb26c8eb290f54e5c7dd054a2ac076a');
  const N=PDFName.of,refs=p=>{const x=p.node.get(N('Contents'));return x instanceof PDFArray?x.asArray():[x];},raw=(d,r)=>{const o=d.context.lookup(r);return o instanceof PDFRawStream?decodePDFRawStream(o).decode():null;},load=b=>PDFDocument.load(b,{updateMetadata:false}),[src,strict,clean]=await Promise.all([load(source),load(strictBytes),load(output.bytes)]);
  const originalRaw=raw(src,refs(src.getPage(0))[0]),cleanRaw=raw(clean,refs(clean.getPage(0))[0]),candidates=refs(strict.getPage(0)).flatMap(ref=>{const s=raw(strict,ref),merged=s&&mergeProtectedSupplementEdits(originalRaw,s,cleanRaw,output.binding.protectedSupplementEdits);return merged?[{ref,merged}]:[];});assert.equal(candidates.length,1,'one same source strict content stream');const chosen=candidates[0];
  const allHashes=d=>new Map(d.context.enumerateIndirectObjects().filter(([,o])=>o instanceof PDFRawStream).map(([r,o])=>[String(r),H(o.getContents())])),beforeHashes=allHashes(strict);strict.context.assign(chosen.ref,strict.context.flateStream(chosen.merged));const mergedBytes=new Uint8Array(await strict.save({useObjectStreams:false})),merged=await load(mergedBytes),afterHashes=allHashes(merged);assert.ok([...beforeHashes].every(([ref,h])=>ref===String(chosen.ref)||afterHashes.get(ref)===h));
  const readRows=async bytes=>{const t=open(bytes);try{const d=await t.promise,p=await d.getPage(1),text=await p.getTextContent();return text.items.filter(r=>typeof r.str==='string'&&r.str.trim()).map(r=>[r.str,r.transform,r.width,r.height]);}finally{await t.destroy();}};
  const prior=await readRows(strictBytes),after=await readRows(mergedBytes),delta=output.binding.protectedSupplementSearchDelta,expect=protectedSupplementSearchableDelta(delta.original,delta.omitted),actual=protectedSupplementSearchableDelta(prior,after);assert.ok(expect&&actual);assert.deepEqual(actual,expect,'strict actual native retained source/search delta');
  console.log('SOURCE_STRICT_COMBINED_MERGE',JSON.stringify({strictSHA:H(strictBytes),omittedSHA:H(output.bytes),mergedSHA:H(mergedBytes),nativeStreamsUnchanged:beforeHashes.size-1,exactSourceOwnerDelta:true,paint:0}));
 }
 const oldPartial=receipt.targets.map(r=>r.ordinal===29?{...r,shows:partial.partialSource.full.shows}:r);assert.equal(await prepareProtectedSupplementOriginalOmission({source,sourceSha:edition,receipt:{...receipt,targets:oldPartial},open,OPS,current:receipt.current}),null);
 const swap=receipt.targets.map(r=>r.ordinal===14?{...r,ordinal:17}:r.ordinal===17?{...r,ordinal:14}:r);assert.equal(await prepareProtectedSupplementOriginalOmission({source,sourceSha:edition,receipt:{...receipt,targets:swap},open,OPS,current:receipt.current}),null,'identical text does not permit replacing physical occurrence');
  });}finally{if(token)await closeAdaptivePreviewSourceSession(token);await direct.close();}
 assert.ok(durablePlan.logicalCurrent());assert.ok(durablePlan.receipt.current(),'sealed exact source reading must survive temporary parser close');assert.equal(durablePlan.current(),false,'temporary scene capability must close');
 const x=changedUnit.boxes[0].x;changedUnit.boxes[0].x=x+1;assert.equal(durablePlan.logicalCurrent(),false);assert.equal(duplicate.current(),false);assert.equal(durablePlan.receipt.current(),false);changedUnit.boxes[0].x=x;assert.equal(durablePlan.logicalCurrent(),false);assert.equal(duplicate.current(),false);
 console.log('SOURCE_PREPARED_NATIVE_CUSTODY',JSON.stringify({sourceAfterParserClose:true,liveSceneAfterClose:false,changedSourceHeld:true}));

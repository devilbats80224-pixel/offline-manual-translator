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
import {resolveScopedLexicalTerms} from '../src/scoped-lexical-resolution.mjs';
import {acceptsApprovedEtchText} from '../src/etch-equipment-terms.mjs';
import {acceptsApprovedBrandText} from '../src/approved-consumable-brands.mjs';
import {captureDocumentSourceContext,captureImageCoverageContext,pageSourceContextCurrent} from '../src/upload-coverage.mjs';
import {captureAutomaticMemberMemory,serializeAutomaticMemory,detectAutomaticMemoryScope} from '../src/automatic-translation-memory.mjs';
import {detectDocumentProfile} from '../src/document-profile.mjs';
import {maintenanceContext} from '../src/translation-quality.mjs';
const H=x=>createHash('sha256').update(x).digest('hex');
export async function verifyReviewedNativeParagraphSource(doc,app){
 const pins=reviewedNativeParagraphPins.filter(r=>r.edition===doc.fileDigest);if(!pins.length)return {groups:0,members:0,provider:0,negatives:0};
 const owned={...doc,nativeSourceItemAt:bindNativeItemOwnershipDocument(doc.sections,doc.fileDigest)};
 const start=app.indexOf('async function paragraphDraft(u,lane)'),end=app.indexOf('async function resolveDraft(u,lane)',start);assert.ok(start>=0&&end>start);
 const run=new Function('bindings','const {paragraphByUnit,paragraphPromises,coverageRevision,j,signal,coverageDoc,index,s,automaticRevision,terms,batchTerms,batchSession,batchSessionState,paragraphMemory,paragraphMemoryStamp,captureAutomaticMemberMemory,serializeAutomaticMemory,pageSourceContextCurrent,alternatePageContext,paragraphBlocked,currentAutomaticHit,nativeParagraphMemberEstablished,splitLong,completeParagraphParts,completeParagraphSentences,translateNativeContinuedParagraph,maintenance,renderText,translateDraft,requestMeta,renderContext,acceptsApprovedEtchText,acceptsApprovedBrandText}=bindings;let automaticMemory=bindings.automaticMemory;'+app.slice(start,end)+'return paragraphDraft;');
 const profile=detectDocumentProfile(owned.sections),scope=detectAutomaticMemoryScope(owned.sections),baseline=parseGlossary(defaultTerms(profile)),terms=resolveScopedLexicalTerms({defaults:baseline,current:baseline,catalogue:new Map(),reviewed:new Map()}).terms,docSource=captureDocumentSourceContext(owned);assert.equal(profile,'litho');assert.ok(docSource);
 let groups=0,membersCount=0,provider=0,negatives=0,lastGroup,lastReading;const conditionalFindModes=[];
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
 assert.equal(groups,10);assert.equal(membersCount,22);assert.equal(provider,0);assert.equal(negatives,5);assert.deepEqual(conditionalFindModes,['ordinary','sop-session']);return {groups,members:membersCount,provider,negatives,conditionalFindModes,sourceOnly:true,paintAuthority:false,automaticStore:false};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){const root=await realpath(process.argv[2]),manifest=await readFile(resolve(root,'manifest.json'));assert.equal(H(manifest),'18712042fed9d8f5d6cf903f365b2892f6be934f14910747b55de0e0e0e498a5');const m=JSON.parse(manifest).rows.find(r=>r.id==='asml-cornell-stepper-training'),bytes=new Uint8Array(await readFile(resolve(root,'fixtures',m.id+'.pdf')));assert.equal(H(bytes),m.sha256);assert.equal(bytes.length,m.bytes);const task=getDocument({data:bytes,isEvalSupported:false,disableFontFace:true,useSystemFonts:false,verbosity:VerbosityLevel.ERRORS});try{const pdf=await task.promise,sections=[];for(let page=1;page<=pdf.numPages;page++){const pg=await pdf.getPage(page),raw=await pg.getTextContent();sections.push((await extractNativePdfPageText({pg,raw,view:pg.getViewport({scale:1}),p:page,OPS})).section);}const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8');console.log(JSON.stringify(await verifyReviewedNativeParagraphSource({fileDigest:m.sha256,sections,renderComparison(){}},app)));}finally{await task.destroy();}}

// Independent original-byte source/target reconstruction for a hash-only
// reviewed singleton worker request. No user correction is read or learned.
// Host live committed context is still mandatory before any later admission.
import {reviewedSingletonWireRequest} from './native-reviewed-singleton-wire.mjs';
import {extractNativePdfPageText} from './native-page-text.mjs';
import {bindNativeItemOwnershipDocument} from './native-item-ownership.mjs';
import {preparePublicReconstructedBodyReading,readPublicReconstructedBodyReading} from './public-reconstructed-body-reading.mjs';
import {reviewedNativeSingletonGroupsForPage,translateNativeContinuedParagraph,commitContinuedParagraphReading} from './source-semantic-group.mjs';
import {parseGlossary} from './core.mjs';
import {defaultTerms} from './glossary.mjs';
import {detectDocumentProfile} from './document-profile.mjs';
import {detectAutomaticMemoryScopeForDocument} from './automatic-translation-memory.mjs';
import {resolveScopedLexicalTerms,scopedLexicalConflict} from './scoped-lexical-resolution.mjs';
import {applyCatalogFacts} from './public-catalog.mjs';
import {deriveConsumableTerms,catalogConflict} from './document-consumables.mjs';
import {reviewedCorpusTerms} from './verified-corpus-terms.mjs';
import {verifiedPublicSource} from './verified-public-query.mjs';
import {maintenanceContext} from './translation-quality.mjs';
import {bindNativeParagraphPhysicalReading,prepareReviewedSingletonCarrierInput,prepareReviewedSingletonJointCarrierInput,prepareReviewedSingletonCarrierWire} from './native-paragraph-physical-runtime.mjs';
import {fastExactPhysicalSourceBytesEqual} from './native-paragraph-physical-source.mjs';
import {boundedSourceSHA256} from './bounded-source-sha.mjs';
const hash=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),x=>x.toString(16).padStart(2,'0')).join(''),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export async function prepareReviewedSingletonWorkerSource({source,sourceSha,scopedPage,open,OPS,signal,onStage}={}){
 let task;const stage=s=>{try{onStage?.(s);}catch{}};
 try{
  stage('wire');
  const wire=reviewedSingletonWireRequest(sourceSha,scopedPage);
  if(!wire||!(source instanceof Uint8Array)||Object.getPrototypeOf(source)!==Uint8Array.prototype||source.length<14||source.length>8*1024*1024||typeof open!=='function'||!OPS||signal?.aborted||await hash(source)!==sourceSha)return null;
  const sealed=source.slice();let valid=true;const live=()=>{try{return valid=valid&&!signal?.aborted&&source.length===sealed.length&&(fastExactPhysicalSourceBytesEqual(source,sealed)??Uint8Array.prototype.every.call(sealed,(v,i)=>source[i]===v));}catch{return valid=false;}};
  if(!live())return null;
  task=open(sealed.slice());const pdf=await task.promise;
  if(pdf.numPages>24||pdf.numPages<wire.pageNumber||!live())return null;
  stage('native');const sections=[],scannedPages=[],p=wire.pageNumber;let selectedRaw;
  for(let i=1;i<=pdf.numPages;i++){
   const page=await pdf.getPage(i),raw=await page.getTextContent(),{section}=await extractNativePdfPageText({pg:page,raw,view:page.getViewport({scale:1}),p:i,OPS});if(!live())return null;if(!raw.items.some(x=>x.str?.trim()))scannedPages.push(i);
   if(i===p){selectedRaw=raw;if(!same(page.view,wire.view)||page.rotate!==0)return null;}sections.push(section);
  }
  const doc={fileDigest:sourceSha,sections,scannedPages,renderComparison(){},nativeSourceItemAt:bindNativeItemOwnershipDocument(sections,sourceSha)},section=sections[p-1];
  stage('source-proof');const token=await preparePublicReconstructedBodyReading({source:sealed,edition:sourceSha,pageCount:pdf.numPages,raw:selectedRaw,section,sections});
  if(!token||!live())return null;doc.publicReconstructedBodyReadingAt=n=>n===p?readPublicReconstructedBodyReading(token):null;
  stage('context');const profile=detectDocumentProfile(sections),scope=detectAutomaticMemoryScopeForDocument(doc,profile),groups=reviewedNativeSingletonGroupsForPage(doc,p-1,{profile,scope});
  const baseline=parseGlossary(defaultTerms(profile)),catalogue=applyCatalogFacts(deriveConsumableTerms(sections),sections,[]),resolved=resolveScopedLexicalTerms({defaults:baseline,current:baseline,catalogue,reviewed:reviewedCorpusTerms(sections,sourceSha),reviewedAuthoritative:!!verifiedPublicSource(sourceSha)}),terms=resolved.terms;
  const nativePageLines=section.units.map(u=>u.text),nativeDocumentLines=sections.slice(0,2).flatMap(s=>s.units.map(u=>u.text));
  const context={nativePageLines,nativeDocumentLines,documentScope:scope,documentDigest:sourceSha,sourcePage:p,maintenanceContext:maintenanceContext(nativePageLines),documentMaintenanceContext:maintenanceContext(nativeDocumentLines),nativeDocumentRef:doc,nativeSectionRef:section,nativePageUnits:section.units,nativePageRotation:section.view.rotation,nativePageView:section.view,nativeAdjacentPageLines:{previous:p>1?{page:p-1,lines:sections[p-2].units.map(u=>u.text)}:null,next:p<sections.length?{page:p+1,lines:sections[p].units.map(u=>u.text)}:null}};
  stage('reading');const readings=[];
  for(const row of wire.nativeSingleton.rows){
   const group=groups.find(g=>g.members[0].ordinal===row.ordinal);if(!group||boundedSourceSHA256(group.source)!==row.sourceSHA||catalogConflict(group.source,catalogue)||scopedLexicalConflict(group.source,resolved)||!live())return null;
   const reading=await translateNativeContinuedParagraph(group,doc,{current:live,translate:()=>{throw Error('worker source review must not infer');},maintenance:context.maintenanceContext,reviewedTerms:terms,reviewedProfile:profile,reviewedScope:scope,reviewedContext:context});
   if(!reading||reading.reviewedWholeParagraph!==true||boundedSourceSHA256(reading.text)!==row.targetSHA||!live()||!commitContinuedParagraphReading(reading,doc,live))return null;
   readings.push(reading);
  }
  stage('reading-commit');const body={lines:nativePageLines,result:nativePageLines.slice(),unresolved:nativePageLines.map((_,i)=>readings.some(r=>r.members[0].ordinal===i))},inputs=[];
  for(const reading of readings){
   const bodyToken=bindNativeParagraphPhysicalReading({doc,reading,body,current:live});
   const input=bodyToken&&await prepareReviewedSingletonCarrierInput({token:bodyToken,doc,source,sourceSha,open,OPS,signal});if(!input||!live())return null;inputs.push(input);
  }
  stage('physical-input');const input=inputs.length===1?inputs[0]:await prepareReviewedSingletonJointCarrierInput({inputs,source,open,OPS,signal});
  stage('wire-reproof');if(!input||!live()){stage('wire-input-held');return null;}const current=prepareReviewedSingletonCarrierWire(input,source,wire.nativeSingleton.revision);
  if(!current){stage('wire-current-held');return null;}
  if(!same(current,wire)){
   if(current.nativeSingleton.cleanSHA!==wire.nativeSingleton.cleanSHA)stage('wire-clean-sha');
   else if(!same(current.nativeSingleton.rows.map(r=>r.styleSHA),wire.nativeSingleton.rows.map(r=>r.styleSHA)))stage('wire-style-sha');
   else if(!same(current.nativeSingleton.rows.map(r=>r.rawSHA),wire.nativeSingleton.rows.map(r=>r.rawSHA)))stage('wire-raw-sha');
   else stage('wire-other');
   return null;
  }
  await task.destroy();task=null;return live()?input:null;
 }catch{return null;}finally{await task?.destroy().catch(()=>{});}
}

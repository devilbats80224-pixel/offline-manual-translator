// Independent original-byte source/target reconstruction for a hash-only
// reviewed singleton worker request. No user correction is read or learned.
// Host live committed context is still mandatory before any later admission.
import {reviewedSingletonWireRequest} from './native-reviewed-singleton-wire.mjs';
import {extractNativePdfPageText} from './native-page-text.mjs';
import {bindNativeItemOwnershipDocument} from './native-item-ownership.mjs';
import {preparePublicReconstructedBodyReading,readPublicReconstructedBodyReading} from './public-reconstructed-body-reading.mjs';
import {reviewedNativeSingletonGroupsForPage,translateNativeContinuedParagraph,commitContinuedParagraphReading,prepareReviewedCompleteNativeAssociations,reviewedNativeCompleteGroupsForPage,reviewedNativeCompleteGroupTarget,completeParagraphSentences} from './source-semantic-group.mjs';
import {parseGlossary,nativeParagraphMemberEstablished,splitLong} from './core.mjs';
import {defaultTerms} from './glossary.mjs';
import {detectDocumentProfile} from './document-profile.mjs';
import {detectAutomaticMemoryScopeForDocument} from './automatic-translation-memory.mjs';
import {resolveScopedLexicalTerms,scopedLexicalConflict} from './scoped-lexical-resolution.mjs';
import {applyCatalogFacts} from './public-catalog.mjs';
import {deriveConsumableTerms,catalogConflict} from './document-consumables.mjs';
import {reviewedCorpusTerms} from './verified-corpus-terms.mjs';
import {verifiedPublicSource} from './verified-public-query.mjs';
import {maintenanceContext} from './translation-quality.mjs';
import {bindNativeParagraphPhysicalReading,nativeParagraphPhysicalReadingCurrent,prepareReviewedSingletonCarrierInput,prepareReviewedSingletonJointCarrierInput,prepareReviewedSingletonCarrierWire} from './native-paragraph-physical-runtime.mjs';
import {fastExactPhysicalSourceBytesEqual,reviewedCompleteGroupSourceWire,prepareReviewedCompleteGroupSourceWire,prepareNativeParagraphPhysicalSource,prepareReviewedCompleteGroupEmphasis,reviewedCompleteGroupEmphasisCurrent} from './native-paragraph-physical-source.mjs';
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

// Separate original-only group rebind shared by the forthcoming browser/
// worker source path. No singleton protocol changes or provider/learning/
// rendering authority. The host must still retain a live exact group lease.
const completeGroupTyped=Object.getPrototypeOf(Uint8Array.prototype),groupLength=Object.getOwnPropertyDescriptor(completeGroupTyped,'length').get,groupByteLength=Object.getOwnPropertyDescriptor(completeGroupTyped,'byteLength').get,groupBuffer=Object.getOwnPropertyDescriptor(completeGroupTyped,'buffer').get,groupOffset=Object.getOwnPropertyDescriptor(completeGroupTyped,'byteOffset').get,groupResizable=Object.getOwnPropertyDescriptor(ArrayBuffer.prototype,'resizable')?.get;
function fixedReviewedGroupSourceShape(value){
 try{
  if(!(value instanceof Uint8Array)||Object.getPrototypeOf(value)!==Uint8Array.prototype||!ArrayBuffer.isView(value)||['length','byteLength','byteOffset','buffer','slice','constructor'].some(k=>Object.hasOwn(value,k)))return null;
  const length=groupLength.call(value),byteLength=groupByteLength.call(value),buffer=groupBuffer.call(value),offset=groupOffset.call(value);
  if(!(buffer instanceof ArrayBuffer)||Object.getPrototypeOf(buffer)!==ArrayBuffer.prototype||groupResizable?.call(buffer)!==false||length!==byteLength||length<14||length>8*1024*1024||!Number.isSafeInteger(offset))return null;
  return {length,buffer,offset};
 }catch{return null;}
}
const sameGroupSourceShape=(a,b)=>!!a&&!!b&&a.length===b.length&&a.offset===b.offset&&a.buffer===b.buffer;
const completeGroupWorkerSources=new WeakMap();
export function readReviewedCompleteGroupWorkerSource(token){
 const r=completeGroupWorkerSources.get(token);
 try{return r?.current()===true?Object.freeze({plan:r.plan,emphasis:r.emphasis,target:r.target,wire:r.wire,current:r.current,sourceOnly:true,paintAuthority:false,physicalAcceptance:'held'}):null;}catch{return null;}
}
export async function prepareReviewedCompleteGroupWorkerSource({source,wire:request,open,OPS,signal,current=()=>false,onStage}={}){
 let task;const stage=s=>{try{onStage?.(s);}catch{}};
 try{
  const wire=reviewedCompleteGroupSourceWire(request),shape=fixedReviewedGroupSourceShape(source);
  if(!wire||!shape||typeof open!=='function'||!OPS||typeof current!=='function'||current()!==true||signal?.aborted||!sameGroupSourceShape(shape,fixedReviewedGroupSourceShape(source)))return null;
  const sealed=new Uint8Array(shape.length);Uint8Array.prototype.set.call(sealed,source);
  let valid=true;const live=()=>{if(!valid)return false;try{
   if(current()!==true||signal?.aborted||!same(reviewedCompleteGroupSourceWire(request),wire)||!sameGroupSourceShape(shape,fixedReviewedGroupSourceShape(source)))return valid=false;
   return valid=fastExactPhysicalSourceBytesEqual(source,sealed)??Uint8Array.prototype.every.call(sealed,(v,i)=>source[i]===v);
  }catch{return valid=false;}};
  stage('wire');if(!live()||await hash(sealed)!==wire.edition||!live())return null;
  task=open(sealed.slice());const pdf=await task.promise,p=wire.page;
  if(pdf.numPages>24||pdf.numPages<p||!live())return null;
  stage('native');const sections=[],scannedPages=[];let selectedRaw;
  for(let i=1;i<=pdf.numPages;i++){
   const page=await pdf.getPage(i),raw=await page.getTextContent(),{section}=await extractNativePdfPageText({pg:page,raw,view:page.getViewport({scale:1}),p:i,OPS});if(!live())return null;
   if(!raw.items.some(x=>x.str?.trim()))scannedPages.push(i);
   if(i===p){selectedRaw=raw;if(!same(page.view,wire.view)||page.rotate!==0)return null;}sections.push(section);
  }
  const doc={fileDigest:wire.edition,sections,scannedPages,renderComparison(){},nativeSourceItemAt:bindNativeItemOwnershipDocument(sections,wire.edition)},section=sections[p-1];
  stage('source-proof');const token=await preparePublicReconstructedBodyReading({source:sealed,edition:wire.edition,pageCount:pdf.numPages,raw:selectedRaw,section,sections});
  if(!token||!live())return null;doc.publicReconstructedBodyReadingAt=n=>n===p?readPublicReconstructedBodyReading(token):null;
  stage('context');const profile=detectDocumentProfile(sections),scope=detectAutomaticMemoryScopeForDocument(doc,profile),baseline=parseGlossary(defaultTerms(profile)),catalogue=applyCatalogFacts(deriveConsumableTerms(sections),sections,[]),resolved=resolveScopedLexicalTerms({defaults:baseline,current:baseline,catalogue,reviewed:reviewedCorpusTerms(sections,wire.edition),reviewedAuthoritative:!!verifiedPublicSource(wire.edition)}),terms=resolved.terms;
  const blocked=s=>Boolean(catalogConflict(s,catalogue)||scopedLexicalConflict(s,resolved));
  const associations=prepareReviewedCompleteNativeAssociations(doc,p-1,{profile,scope,terms,current:live,blocked}),groups=reviewedNativeCompleteGroupsForPage(doc,p-1,associations),matches=groups.filter(g=>same(g.members.map(m=>m.ordinal),wire.members)&&boundedSourceSHA256(g.source)===wire.sourceSHA);
  if(matches.length!==1||!live())return null;const group=matches[0],prior=reviewedNativeCompleteGroupTarget(group,doc);
  if(!prior?.current()||boundedSourceSHA256(prior.text)!==wire.targetSHA)return null;
  const nativePageLines=section.units.map(u=>u.text),nativeDocumentLines=sections.slice(0,2).flatMap(s=>s.units.map(u=>u.text)),adjacent=n=>sections[p-1+n]?{page:p+n,lines:sections[p-1+n].units.map(u=>u.text)}:null;
  const context={nativePageLines,nativeDocumentLines,documentScope:scope,documentDigest:wire.edition,sourcePage:p,maintenanceContext:maintenanceContext(nativePageLines),documentMaintenanceContext:maintenanceContext(nativeDocumentLines),nativeDocumentRef:doc,nativeSectionRef:section,nativePageUnits:section.units,nativePageRotation:section.view.rotation,nativePageView:section.view,nativeAdjacentPageLines:{prev:adjacent(-1),next:adjacent(1)}};
  stage('member-preflight');
  for(const m of group.members){const unit=section.units[m.ordinal],s=unit?.text,parts=(s?.length>550?completeParagraphSentences(s):null)??splitLong(s);
   if(!unit||unit.tr!==null||blocked(s)||await nativeParagraphMemberEstablished(s,terms,context)||!live())return null;
   if(parts.length>1){let established=true;for(const part of parts){if(!await nativeParagraphMemberEstablished(part,terms,context)){established=false;break;}if(!live())return null;}if(established||!live())return null;}
  }
  stage('reading');const reading=await translateNativeContinuedParagraph(group,doc,{current:live,translate:()=>{throw Error('reviewed group source must not infer');},maintenance:context.maintenanceContext,reviewedTerms:terms,reviewedProfile:profile,reviewedScope:scope,reviewedContext:context});
  if(!reading||reading.reviewedWholeParagraph!==true||boundedSourceSHA256(reading.text)!==wire.targetSHA||!live()||!commitContinuedParagraphReading(reading,doc,live))return null;
  const body={lines:nativePageLines,result:nativePageLines.slice(),unresolved:nativePageLines.map((_,i)=>wire.members.includes(i))},bodyToken=bindNativeParagraphPhysicalReading({doc,reading,body,current:live});
  if(!bodyToken||!nativeParagraphPhysicalReadingCurrent(bodyToken)||!live())return null;
  stage('source-plan');const plan=await prepareNativeParagraphPhysicalSource({source,sourceSha:wire.edition,doc,group,open,OPS,signal});
  if(!plan||!live())return null;
  stage('emphasis');const emphasis=await prepareReviewedCompleteGroupEmphasis({plan,source,open,OPS,signal});
  if(!emphasis||!live()||!same(prepareReviewedCompleteGroupSourceWire(emphasis,wire.revision),wire))return null;
  await task.destroy();task=null;
  const still=()=>{try{return live()&&nativeParagraphPhysicalReadingCurrent(bodyToken)&&reviewedCompleteGroupEmphasisCurrent(emphasis);}catch{return false;}};
  if(!still())return null;const result=Object.freeze({});completeGroupWorkerSources.set(result,{plan,emphasis,target:reading.text,wire,current:still});return readReviewedCompleteGroupWorkerSource(result)?result:null;
 }catch{return null;}finally{await task?.destroy().catch(()=>{});}
}

// Exact one-shot worker request. The outer worker owns the private reply
// port and serial admission; this helper returns only a closed hash recipe.
export async function proveReviewedCompleteGroupSourceRequest(data,{version,replyPort,open,OPS}={}){
 try{
  const names=['kind','version','nonce','source','wire','replyPort'],fields={};
  if(!data||Object.getPrototypeOf(data)!==Object.prototype||Reflect.ownKeys(data).length!==names.length)return null;
  for(const k of names){const d=Object.getOwnPropertyDescriptor(data,k);if(!d||!Object.hasOwn(d,'value'))return null;fields[k]=d.value;}
  const {kind,nonce,source}=fields,wire=reviewedCompleteGroupSourceWire(fields.wire);
  if(kind!=='reviewed-complete-group-source'||typeof version!=='string'||!(/^[a-f0-9]{64}$/u.test(version))||fields.version!==version||typeof nonce!=='string'||!(/^[0-9a-f]{32}$/u.test(nonce))||!replyPort||fields.replyPort!==replyPort||!wire)return null;
  let valid=true;const current=()=>{if(!valid)return false;try{
   return valid=Object.getPrototypeOf(data)===Object.prototype&&Reflect.ownKeys(data).length===names.length&&names.every(k=>{const d=Object.getOwnPropertyDescriptor(data,k);return d&&Object.hasOwn(d,'value')&&d.value===fields[k];})&&same(reviewedCompleteGroupSourceWire(fields.wire),wire);
  }catch{return valid=false;}};
  const rebound=await prepareReviewedCompleteGroupWorkerSource({source,wire,open,OPS,current}),proof=readReviewedCompleteGroupWorkerSource(rebound);
  if(!proof?.current()||!current()||!same(proof.wire,wire)||proof.paintAuthority!==false||proof.physicalAcceptance!=='held')return null;
  return Object.freeze({kind:'reviewed-complete-group-source-proof',version,nonce,wire:proof.wire,sourceOnly:true,paintAuthority:false,physicalAcceptance:'held'});
 }catch{return null;}
}

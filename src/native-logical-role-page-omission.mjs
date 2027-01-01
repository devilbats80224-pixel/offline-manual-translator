import {recoveredMaintenanceStructuredFieldLabels} from './recovered-maintenance-reading.mjs';
import {sourceGraphicInventory} from './source-graphic-inventory.mjs';
import {rasterBounds} from './pdf-image-bounds.mjs';
import {adjacentOperatorSnapshot} from './rotated-native-frame.mjs';
import {reviewedFixedBytes,copyReviewedFixedBytes,equalReviewedFixedBytes} from './native-reviewed-fixed-bytes.mjs';
// Separate source-only bounded page-stream transaction. The full-file 8 MiB
// ordinary omission/worker limit is unchanged. Independently verify the
// larger immutable original for resource preservation, decode only this
// selected page under the existing content/slot budgets, then prove exact
// native omission. No foreground paint, export or automatic memory grant.
import {PDFDocument,PDFName,PDFArray,PDFRef,PDFRawStream} from 'pdf-lib';
import {readNativeReviewedDamagedPhysicalSource,readNativeReviewedDamagedOriginalInspection,reviewedDamagedSourceSharesCurrent} from './native-reviewed-damaged-physical-source.mjs';
import {reviewedLogicalRolePins,reviewedLogicalRoleTargets} from './logical-role-source-pins.mjs';
import {extractNativePdfPageText,readNativeSeedLegacyOwnerMap} from './native-page-text.mjs';
import {sourceInkFont} from './native-artwork-source.mjs';
import {readRetainedNativeUltraSolvBom} from './supply-labels.mjs';
import {nativeItemOwnershipForPage,nativeOwnedLineIndicesForPage} from './native-item-ownership.mjs';
import {recoverNativeDamagedLigatureSource} from './native-damaged-ligature-source.mjs';
import {reviewedLogicalRoleGeometryCensus} from './native-logical-role-clip-geometry.mjs';
import {readBoundedNativeContentStream} from './pdf-native-resource-witness.mjs';
import {captureBoundedNativeLogicalOmissionTranscript,captureBoundedNativeLogicalStyleTranscript,reviewedSingletonSelectedRawSHAs} from './pdf-native-scoped-omission.mjs';
import {proveBoundedNativePageGraphPreservation,prepareReviewedOmissionGraphSession} from './native-original-resource-preservation.mjs';
import {tokenize,quotedShowOps} from './pdf-native-row-span-pilot.mjs';
import {boundedSourceSHA256 as sha} from './bounded-source-sha.mjs';
import {planAdaptivePdfParagraph,prepareAdaptiveParagraphVacancy,prepareAdaptiveParagraphPixelOccupancy} from './pdf-paragraph-reflow.mjs';
import {readReviewedVisiblePreviewFrameGeometry} from './pdf-native-display-replacement.mjs';
const N=PDFName.of,utf=new TextEncoder(),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),raw=b=>Array.from(b,c=>String.fromCharCode(c)).join(''),bytes=s=>Uint8Array.from(s,c=>c.charCodeAt(0));
const hash=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),x=>x.toString(16).padStart(2,'0')).join('');
const normal=s=>s.normalize('NFC').replace(/\s/gu,''),inside=(a,b,e=0)=>a[0]>=b[0]-e&&a[1]>=b[1]-e&&a[2]<=b[2]+e&&a[3]<=b[3]+e;
const plainBytes=v=>v instanceof Uint8Array&&Object.getPrototypeOf(v)===Uint8Array.prototype&&!['length','buffer','byteLength','byteOffset','slice','constructor'].some(k=>Object.hasOwn(v,k))&&v.buffer instanceof ArrayBuffer&&v.buffer.resizable!==true;
const equalBytes=(a,b)=>plainBytes(a)&&a.length===b.length&&Uint8Array.prototype.every.call(b,(v,i)=>a[i]===v);
const dense=a=>Array.isArray(a)&&Object.getPrototypeOf(a)===Array.prototype&&Reflect.ownKeys(a).length===a.length+1&&Array.from({length:a.length},(_,i)=>Object.hasOwn(Object.getOwnPropertyDescriptor(a,String(i))??{},'value')).every(Boolean);
const MAX_CONTENT=65536,MAX_SLOTS=192,MAX_SOURCE=16*1024*1024;
// Exact whole actual normalized raw-source and renderer transcript alignment.
// Only exact native line item ownership may select complete show operators;
// no operator may cross a foreign raw owner. Source omission evidence only,
// never physical/paint authority.
export function compileExactNativeOwnedShowTranscript(items,out){
 try{
  if(!dense(items)||!dense(out)||!items.length||!out.length)return null;
  const get=(o,k)=>{const d=Object.getOwnPropertyDescriptor(o,k);if(d&&!Object.hasOwn(d,'value'))throw Error('native-show-data');return d?.value;};
  const raw=items.map(r=>{const t=get(r,'str');if(t!==undefined&&typeof t!=='string')throw Error('native-show-text');return t??'';});
  const shown=out.map((r,i)=>{const t=get(r,'text'),op=get(r,'i'),eligible=get(r,'eligible');if(typeof t!=='string'||!Number.isSafeInteger(op)||op<0||i&&op<=get(out[i-1],'i')||typeof eligible!=='boolean')throw Error('native-show-proof');return t;});
  if(raw.reduce((n,t)=>n+t.length,0)>MAX_CONTENT||shown.reduce((n,t)=>n+t.length,0)>MAX_CONTENT)return null;
  const spans=(parts,transform=normal)=>{let at=0;return parts.map(t=>{const text=transform(t),start=at;at+=text.length;return {start,end:at,text};});};
  const native=spans(raw),originalShows=spans(shown),rawText=native.map(x=>x.text).join(''),showText=originalShows.map(x=>x.text).join('');
  const sameStream=rawText===showText&&rawText===normal(raw.join(''))&&showText===normal(shown.join(''));
  let mismatch=rawText.length===showText.length?0:null;if(mismatch!==null)for(let i=0;i<rawText.length;i++)if(rawText[i]!==showText[i])mismatch++;
  // Closed diagnostic remains separate from actual line authority.
  // Only the specifically observed authored show ligatures below can
  // establish a complete exact source transcript, never arbitrary NFKC.
  const aliasCensus=()=>{
   const glyphs=['ﬀ','ﬁ','ﬂ','ﬃ','ﬄ','ﬅ','ﬆ'],expanded=['ff','fi','fl','ffi','ffl','st','st'];
   const counts=t=>{const n=new Array(glyphs.length+4).fill(0);for(const c of t){const i=glyphs.indexOf(c);if(i>=0)n[i]++;else if(c==='�')n[7]++;else if(c==='µ')n[8]++;else if(c==='μ')n[9]++;else if(c==='\u00ad')n[10]++;}return Object.freeze(n);};
   const expand=t=>t.replace(/[ﬀ-ﬆ]/gu,c=>expanded[glyphs.indexOf(c)]),micro=t=>t.replace(/(?<=\d)µm(?=$|[^\p{L}\p{N}])/gu,'μm');
   const a=expand(rawText),b=expand(showText);
   return Object.freeze({rawLength:rawText.length,showLength:showText.length,rawClasses:counts(rawText),showClasses:counts(showText),ligatureExpandedEquivalent:a===b,numericMicroEquivalent:micro(rawText)===micro(showText),combinedEquivalent:micro(a)===micro(b)});
  };
  // Actual reviewed TEL source extraction has expanded ASCII letters in
  // the native items, while the authored show stream retains ff/fi/ffi
  // presentation glyphs. Apply only these exact observed codepoints on
  // the show side, and require the *entire* original normalized source
  // stream to equal the expanded show stream. Other Unicode differences
  // (including replacement chars, other ligatures and units) remain exact.
  const expandObservedShow=t=>t.replace(/[\uFB00\uFB01\uFB03]/gu,c=>c==='\uFB00'?'ff':c==='\uFB01'?'fi':'ffi');
  const ligatureExpansionUsed=!sameStream&&/[\uFB00\uFB01\uFB03]/u.test(showText)&&!/[\uFB00-\uFB06]/u.test(rawText)&&rawText===normal(raw.join(''))&&showText===normal(shown.join(''))&&expandObservedShow(showText)===rawText;
  const shows=ligatureExpansionUsed?spans(shown,t=>expandObservedShow(normal(t))):originalShows;
  const diagnostics=Object.freeze({streamEquivalent:sameStream,streamLengthEqual:rawText.length===showText.length,streamMismatchCount:mismatch,...(!sameStream?{aliasCensus:aliasCensus()}: {}),...(ligatureExpansionUsed?{ligatureExpansionUsed:true}:{})});
  if(!rawText||!sameStream&&!ligatureExpansionUsed||shows.map(r=>r.text).join('')!==rawText)return Object.freeze({diagnostics,line:()=>null});
  const line=(indices,original)=>{
   if(!dense(indices)||!indices.length||indices.some((n,i)=>!Number.isSafeInteger(n)||n<0||n>=native.length||!native[n].text||i&&n<=indices[i-1])||typeof original!=='string')return null;
   const start=native[indices[0]].start,end=native[indices.at(-1)].end,owner=new Set(indices),needle=normal(original);
   if(!needle||native.slice(indices[0],indices.at(-1)+1).some((r,i)=>r.text&&!owner.has(indices[0]+i))||rawText.slice(start,end)!==needle)return null;
   const chosen=shows.flatMap((span,i)=>span.text&&span.start<end&&span.end>start?[i]:[]);
   if(!chosen.length||shows[chosen[0]].start!==start||shows[chosen.at(-1)].end!==end||chosen.some(i=>get(out[i],'eligible')!==true))return null;
   return Object.freeze({indexes:Object.freeze(chosen),offset:start,sourceOnly:true,...(ligatureExpansionUsed?{ligatureExpansionUsed:true}:{})});
  };
  return Object.freeze({diagnostics,line});
 }catch{return null;}
}
async function content(doc,pageNumber){
 const leaf=doc.getPage(pageNumber-1).node,value=leaf.get(N('Contents')),resolved=value instanceof PDFRef?doc.context.lookup(value):value,refs=resolved instanceof PDFArray?resolved.asArray():[value];
 if(!refs.length||refs.length>8||refs.some(r=>!(r instanceof PDFRef)||!(doc.context.lookup(r) instanceof PDFRawStream))||new Set(refs.map(String)).size!==refs.length)return null;
 let length=0;const parts=[];
 for(const ref of refs){const b=await readBoundedNativeContentStream(doc.context.lookup(ref));if(!b||length+b.length>MAX_CONTENT)return null;parts.push({ref,offset:length,length:b.length,text:raw(b)});length+=b.length;}
 return {leaf,value,resolved,refs,parts,text:parts.map(p=>p.text).join('')};
}
// Private one-use input belongs to this transaction's original parse.
// It is consumed for hidden generation only, never for derivative proof,
// clean generation, or caller-supplied documents.
const originalOmissionWriters=new WeakMap();
function captureOriginalOmissionWriter({sealed,pageNumber,sourceSha,live,doc,c}){
 const token=Object.freeze({});originalOmissionWriters.set(token,{sealed,pageNumber,sourceSha,live,doc,c});return token;
}
async function stage({sealed,pageNumber,expectedText,edits,sourceSha,live,graphSession=null,originalWriter,onWriteStage}){
 if(!live())return null;
 let doc,c;
 if(originalWriter!==undefined){
  const r=originalOmissionWriters.get(originalWriter);if(!r||r.sealed!==sealed||r.pageNumber!==pageNumber||r.sourceSha!==sourceSha||r.live!==live||r.c.text!==expectedText)return null;
  originalOmissionWriters.delete(originalWriter);doc=r.doc;c=r.c;
 }else{doc=await PDFDocument.load(sealed,{updateMetadata:false,throwOnInvalidObject:true});c=await content(doc,pageNumber);}
 if(!c||c.text!==expectedText||!live())return null;
 onWriteStage?.(originalWriter!==undefined?'omission-hidden-writer-reused':'omission-hidden-writer-reopened');
 const sorted=edits.slice().sort((a,b)=>a.from-b.from),byPart=new Map();
 for(const [i,e] of sorted.entries()){
  if(!Number.isSafeInteger(e.from)||!Number.isSafeInteger(e.to)||e.from<0||e.to<=e.from||e.to>c.text.length||i&&sorted[i-1].to>e.from||typeof e.value!=='string'||!e.value.length)return null;
  const parts=c.parts.flatMap((p,k)=>{const start=Math.max(e.from,p.offset),end=Math.min(e.to,p.offset+p.length);return start<end?[{k,from:start-p.offset,to:end-p.offset}]:[];});
  if(!parts.length||parts.length>2||parts.reduce((n,p)=>n+p.to-p.from,0)!==e.to-e.from)return null;
  for(const [j,p] of parts.entries()){const list=byPart.get(p.k)??[];list.push({...p,value:j===0?e.value:''});byPart.set(p.k,list);}
 }
 let expected=c.text;for(const e of sorted.toReversed())expected=expected.slice(0,e.from)+e.value+expected.slice(e.to);
 if(expected.length>MAX_CONTENT)return null;
 const refs=c.refs.slice();
 for(const [k,partEdits] of byPart){let t=c.parts[k].text;for(const e of partEdits.sort((a,b)=>b.from-a.from))t=t.slice(0,e.from)+e.value+t.slice(e.to);if(!t.length||t.length>MAX_CONTENT)return null;refs[k]=doc.context.register(doc.context.flateStream(bytes(t)));}
 c.leaf.set(N('Contents'),c.resolved instanceof PDFArray?(c.value instanceof PDFRef?doc.context.register(doc.context.obj(refs)):doc.context.obj(refs)):refs[0]);
 const result=await doc.save({useObjectStreams:false});if(!live())return null;onWriteStage?.('omission-hidden-written');
 let preservation;
 if(graphSession)preservation=await graphSession.prove(result,expected);
 else{
  const reopened=await PDFDocument.load(result,{updateMetadata:false,throwOnInvalidObject:true}),check=await content(reopened,pageNumber);
  if(!check||check.text!==expected||!live())return null;
  preservation=await proveBoundedNativePageGraphPreservation({source:sealed,sourceSha,candidate:result,selectedPage:pageNumber,current:live});
 }
 return preservation?.selectedContentReferencesChanged===byPart.size&&live()?{bytes:result,preservation}:null;
}
async function inspect(open,OPS,source,pageNumber,withSource=false,rawSeal=false){
 let task;
 try{
  // Browser PDF.js defaults disableFontFace to false (Node defaults true).
  // Exact reviewed damaged glyph paths require authored embedded outlines.
  // Reopen every raw-sealed native proof in the same explicit proof mode;
  // ordinary document display and nonreviewed reads remain unchanged.
  const sealRaw=rawSeal||!!withSource?.reviewed;task=open(source.slice(),...(sealRaw?[{disableFontFace:true,fontExtraProperties:true}]:[]));const pdf=await task.promise,page=await pdf.getPage(pageNumber),list=await page.getOperatorList(),raw=await page.getTextContent(),transcript=captureBoundedNativeLogicalOmissionTranscript(page,list,OPS);
  if(!transcript||!dense(list.fnArray)||!dense(raw.items))return null;
  const rawOperatorList=sealRaw?adjacentOperatorSnapshot(list)?.list:null;if(sealRaw&&!rawOperatorList)return null;
  const items=raw.items.filter(x=>typeof x.str==='string').map(x=>[x.str,x.transform,x.width,x.height]);
  if(!withSource)return {transcript,items,view:page.view,rotation:page.rotate,pages:pdf.numPages,...(rawSeal?{rawOperatorList}:{})};
  const {section}=await extractNativePdfPageText({pg:page,raw,view:page.getViewport({scale:1}),p:pageNumber,OPS}),annotations=await page.getAnnotations({intent:'any'});
  const owners=nativeItemOwnershipForPage(section)?.rows;
  if(!owners||annotationCountInvalid(annotations))return null;
  const privateTargets=withSource.reviewed?.targets;
  const pins=privateTargets?privateTargets.map(t=>({ordinal:t.ordinal,pageSHA:withSource.reviewed.pageSHA,members:[t],proofRawIndices:t.proofRawIndices,operators:t.operators,targetSHA:t.targetSHA,privateTarget:t})):reviewedLogicalRolePins.filter(p=>p.page===pageNumber&&p.members.length===1&&p.edition===withSource.sourceSha&&withSource.ordinals.includes(p.ordinal)),targets=[];
  const ownedTranscript=privateTargets?compileExactNativeOwnedShowTranscript(raw.items,transcript.out):null;
  if(pins.length!==withSource.ordinals.length)return null;
  for(const pin of pins){
   const unit=section.units[pin.ordinal],owner=owners[pin.ordinal],m=pin.members[0];
   if(!unit||owner?.role!=='native-extraction-source-items-only'||unit.orig!==unit.text||sha(unit.orig)!==m.originalSourceSHA||owner.geometrySHA!==m.geometrySHA||!same(owner.indices,m.rawIndices)||
      !same(unit.boxes.map(b=>[b.x,b.y,b.w,b.h,b.noOverlay===true]),m.boxes))return null;
   const proof=recoverNativeDamagedLigatureSource({section,unit,raw,list,OPS,resolveFont:id=>page.commonObjs.get(id),resolvePath:(f,c)=>page.commonObjs.get(f.loadedName+'_path_'+c)?.path});
   if(!proof||sha(proof.source)!==m.logicalSourceSHA||!same([...new Set(proof.occurrences.map(x=>x.rawIndex))],pin.proofRawIndices)||!same([...new Set(proof.occurrences.map(x=>x.operator))],pin.operators))return null;
   const geometry=reviewedLogicalRoleGeometryCensus({section,raw,list,OPS,memberOrdinals:[pin.ordinal],annotationCount:annotations.length,selectedOperators:pin.privateTarget?pin.operators:null});
   if(!geometry||geometry.conflicts.length||geometry.scopes.length!==unit.boxes.length)return null;
   if(pin.privateTarget&&(!same(geometry.scopes,pin.privateTarget.scopes)||!same(geometry.protectedSource,pin.privateTarget.protectedSource)||!same(geometry.background??null,pin.privateTarget.background??null)))return null;
   const target=pin.privateTarget?pin.privateTarget.target:reviewedLogicalRoleTargets[pin.targetSHA];if(typeof target!=='string'||sha(target)!==pin.targetSHA)return null;
   const lineMembership=pin.privateTarget?nativeOwnedLineIndicesForPage(section,pin.ordinal,raw):null;
   targets.push({ordinal:pin.ordinal,operatorIndices:pin.operators,rawIndices:owner.indices,target,targetSHA:pin.targetSHA,...(pin.privateTarget?{originalSourceSHA:m.originalSourceSHA,logicalSource:proof.source,logicalSourceSHA:m.logicalSourceSHA}:{}),protectedSource:geometry.protectedSource,...(geometry.background?{background:geometry.background}:{}),lines:unit.boxes.map((b,i)=>({original:b.text,scope:geometry.scopes[i],placement:{x:b.x,y:b.y,size:b.h},...(pin.privateTarget?{exactOwnedShow:lineMembership&&ownedTranscript?.line(lineMembership[i],b.text),ownedShowDiagnostics:ownedTranscript?.diagnostics??null}: {})}))});
  }
  const pageDigest=s=>sha(JSON.stringify(s.units.map(u=>[u.text,u.boxes.map(b=>[b.x,b.y,b.w,b.h].map(n=>Math.round(n*1000))),u.boxes.map(b=>b.noOverlay===true)])));
  const pageSha=pageDigest(section);
  if(pins.some(p=>p.pageSHA!==pageSha)){
   // A public historical source-only pin may predate an unrelated,
   // parser-authenticated native grouping improvement. The current rows
   // already proved exact source, geometry, raw indices and operators above;
   // require the whole historical page digest and the parser's exact
   // unchanged-owner mapping into these same selected current ordinals.
   // Private reviewed intent must still bind the actual current page.
   if(privateTargets)return null;
   const historical=readNativeSeedLegacyOwnerMap(section);
   if(!historical?.current())return null;
   const historicalPageSha=pageDigest(historical.legacy);
   if(pins.some(p=>p.pageSHA!==historicalPageSha||!same(historical.map([p.ordinal]),[p.ordinal]))||!historical.current())return null;
  }
  return {transcript,items,view:page.view,rotation:page.rotate,pages:pdf.numPages,targets,...(sealRaw?{rawOperatorList}:{})};
 }catch{return null;}finally{await task?.destroy().catch(()=>{});}
}
const annotationCountInvalid=a=>!Array.isArray(a)||a.length!==0;
const withoutIndex=({i,...r})=>r,proofs=new WeakMap();
export async function nativeLogicalRolePageOmissionCurrent(result,source){
 const r=proofs.get(result);if(!r||!r.valid||source!==r.source)return false;
 try{
  if(!r.reviewed)return r.valid=r.live()&&await hash(result.bytes)===result.binding.sha&&r.live();
  // Private reviewed output was independently hashed against its frozen
  // binding at mint. Exact complete equality to that inaccessible sealed
  // copy proves the same bytes; retain the async and terminal checks rather
  // than dispatching a redundant full-file SHA on every paint checkpoint.
  if(!equalReviewedFixedBytes(result.bytes,r.sealedReviewedOutput)||!r.live()||!r.valid||!equalReviewedFixedBytes(result.bytes,r.sealedReviewedOutput))return r.valid=false;
  await Promise.resolve();
  return r.valid=r.valid&&equalReviewedFixedBytes(result.bytes,r.sealedReviewedOutput)&&r.live()&&r.valid&&equalReviewedFixedBytes(result.bytes,r.sealedReviewedOutput);
 }catch{return r.valid=false;}
}
export async function prepareReviewedLogicalRolePageOmission({source,sourceSha,pageNumber,ordinals,open,OPS,current=()=>false,reviewedDamagedSource,reviewedDamagedIntent,onHold,onStage}={}){
 // Record actual monotonic subphase times privately, with no extra
 // external callbacks inside a source proof. Flush the bounded trace once
 // at the terminal boundary, then recheck current before any success.
 const trace=[],note=phase=>{if(typeof onStage==='function'&&trace.length<12)trace.push(Object.freeze({phase,at:Math.floor(performance.now())}));};
 const flush=()=>{if(trace.length){try{onStage?.('omission-subphases',Object.freeze(trace.slice()));}catch{}trace.length=0;}};
 const hold=(stage,ordinal,detail)=>{flush();try{onHold?.(stage,ordinal,detail);}catch{}return null;};
 try{
  const privateRequested=reviewedDamagedSource!==undefined||reviewedDamagedIntent!==undefined;
  if(!(privateRequested?reviewedFixedBytes(source):plainBytes(source))||source.length<1||!privateRequested&&source.length>MAX_SOURCE||!/^[a-f0-9]{64}$/u.test(sourceSha??'')||!Number.isSafeInteger(pageNumber)||pageNumber<1||!privateRequested&&pageNumber>24||!dense(ordinals)||!ordinals.length||!privateRequested&&ordinals.length>4||ordinals.some((n,i)=>!Number.isSafeInteger(n)||n<0||i&&n<=ordinals[i-1])||typeof open!=='function'||!OPS||typeof current!=='function')return hold('omission-input');
  const sealed=privateRequested?copyReviewedFixedBytes(source):source.slice(),selectedOrdinals=ordinals.slice();let valid=true;
  const sameOrdinals=()=>dense(ordinals)&&same(ordinals,selectedOrdinals),sameReviewedInput=()=>equalReviewedFixedBytes(source,sealed)&&sameOrdinals();
  const reviewed=privateRequested?readNativeReviewedDamagedPhysicalSource(reviewedDamagedSource,{intent:reviewedDamagedIntent,source}):null;if(privateRequested&&(!reviewed||!sameReviewedInput()))return hold('omission-input-proof');
  if(privateRequested&&(!reviewed||reviewed.sourceSha!==sourceSha||reviewed.page!==pageNumber||!same(reviewed.targets.map(t=>t.ordinal),selectedOrdinals)))return hold('omission-owner-binding');
  const sameHost=privateRequested&&reviewedDamagedSourceSharesCurrent(reviewedDamagedSource,{intent:reviewedDamagedIntent,source,current});
  const live=()=>{try{
   if(!valid)return false;
   if(!privateRequested)return valid=current()===true&&equalBytes(source,sealed)&&dense(ordinals)&&same(ordinals,selectedOrdinals);
   // The exact same-host private source proof independently compares its
   // source before and after this exact callback. Our local sealed copy
   // is never passed to that callback. Compare its entire bytes once
   // after the private fence; still bracket the local ordinal identity.
   if(sameHost)return valid=sameOrdinals()&&readNativeReviewedDamagedPhysicalSource(reviewedDamagedSource,{intent:reviewedDamagedIntent,source})===reviewed&&sameReviewedInput();
   return valid=sameReviewedInput()&&current()===true&&sameReviewedInput()&&readNativeReviewedDamagedPhysicalSource(reviewedDamagedSource,{intent:reviewedDamagedIntent,source})===reviewed&&sameReviewedInput();
  }catch{return valid=false;}};
  if(!live()||await hash(sealed)!==sourceSha||!live())return hold('omission-current');note('omission-input-current');
  const pdf=await PDFDocument.load(sealed,{updateMetadata:false,throwOnInvalidObject:true}),c=await content(pdf,pageNumber);if(!c||!live())return hold('omission-content');note('omission-content-ready');
  const tokens=tokenize(c.text),slots=tokens&&quotedShowOps(tokens);if(!slots?.length||!privateRequested&&slots.length>MAX_SLOTS||tokens.some(t=>["'",'"','Tr'].includes(t.word)))return hold('omission-slots');
  const original=reviewed?readNativeReviewedDamagedOriginalInspection(reviewedDamagedSource,{intent:reviewedDamagedIntent,source,open,OPS}):null;
  let before=null;
  if(original){
   const ownedTranscript=compileExactNativeOwnedShowTranscript(original.rawItems,original.transcript.out);
   const targets=reviewed.targets.map((t,i)=>{const o=original.lines[i];return {ordinal:t.ordinal,operatorIndices:t.operators,rawIndices:t.rawIndices,target:t.target,targetSHA:t.targetSHA,originalSourceSHA:t.originalSourceSHA,logicalSource:o.logicalSource,logicalSourceSHA:t.logicalSourceSHA,protectedSource:t.protectedSource,...(t.background?{background:t.background}:{}),lines:o.lines.map(l=>({original:l.original,scope:l.scope,placement:l.placement,exactOwnedShow:l.membership&&ownedTranscript?.line(l.membership,l.original),ownedShowDiagnostics:ownedTranscript?.diagnostics??null}))};});
   before={transcript:original.transcript,items:original.items,view:original.view,rotation:original.rotation,pages:original.pages,targets,rawOperatorList:original.rawOperatorList};
  }else before=await inspect(open,OPS,sealed,pageNumber,{sourceSha,ordinals:selectedOrdinals,reviewed});
  if(!before||!live()||before.rotation!==0||before.transcript.modes.length||before.transcript.out.length!==slots.length)return hold('omission-original-transcript');note(original?'omission-original-reused':'omission-original-reopened');
  const out=before.transcript.out,string=normal(before.items.map(x=>x[0]).join('')),runText=normal(out.map(r=>r.text).join('')),selected=[],ranges=[],selectedRaw=new Set(),selectedGroups=[];
  for(const target of before.targets){
   const groupOperators=[],lineOperators=[];
   for(const line of target.lines){
    const needle=normal(line.original),matches=[];if(needle.length<2||line.original.length>300||!inside(line.scope,before.view))return hold('omission-line-scope',target.ordinal);
    for(let start=0;start<out.length;start++){
     if(!normal(out[start].text)||!out[start].eligible||!inside(out[start].bounds,line.scope,.25))continue;
     let reading='';const group=[];
     for(let j=start;j<Math.min(out.length,start+24);j++){
      const r=out[j],part=normal(r.text);if(!part)continue;
      if(!r.eligible||!inside(r.bounds,line.scope,.25))break;reading+=part;group.push(j);
      if(reading===needle){matches.push(group);break;}if(!needle.startsWith(reading))break;
     }
    }
    const exact=reviewed&&line.exactOwnedShow;
    if(exact&&matches.length===1&&!same(matches[0],exact.indexes))return hold('omission-line-source-show-conflict',target.ordinal);
    if(!exact&&matches.length!==1)return hold('omission-line-unique-show',target.ordinal,{oldMatchCount:matches.length,ownedTranscript:line.ownedShowDiagnostics??null});
    const g=exact?exact.indexes:matches[0];
    if(reviewed){
     const q=line.scope,overshoot=g.reduce((n,i)=>{const b=out[i].bounds;return Math.max(n,q[0]-b[0],q[1]-b[1],b[2]-q[2],b[3]-q[3]);},0);
     if(!Number.isFinite(overshoot)||overshoot<0)return hold('omission-line-scope',target.ordinal);
     line.ownedShowEvidence=Object.freeze({exactOwner:!!exact,oldMatchCount:matches.length,operatorCount:g.length,sourceScopeOvershoot:overshoot,sourceOnly:true,...(exact?.ligatureExpansionUsed?{ligatureExpansionUsed:true}:{})});
    }
    if(g.some(i=>selected.includes(i))||out.some((r,i)=>!g.includes(i)&&normal(r.text)&&inside(r.bounds,line.scope,.25)))return hold('omission-foreign-show',target.ordinal);
    const scoped=normal(out.slice(0,g[0]).map(r=>r.text).join('')).length,offset=exact?exact.offset:runText===string&&string.slice(scoped,scoped+needle.length)===needle?scoped:string.split(needle).length===2?string.indexOf(needle):-1;
    if(offset<0)return hold('omission-line-text-offset',target.ordinal);ranges.push([offset,offset+needle.length]);selected.push(...g);groupOperators.push(...g.map(i=>out[i].i));lineOperators.push(g.map(i=>out[i].i));
   }
   if(!target.operatorIndices.every(i=>groupOperators.includes(i))||target.rawIndices.some(i=>selectedRaw.has(i)))return hold('omission-operator-owner',target.ordinal);
   for(const i of target.rawIndices)selectedRaw.add(i);selectedGroups.push(groupOperators);target.lineOperators=lineOperators;
  }
  const selectedRawSHAs=reviewed?reviewedSingletonSelectedRawSHAs(before.rawOperatorList,OPS,selectedGroups):null;if(reviewed&&!selectedRawSHAs)return hold('omission-raw-identity');
  selected.sort((a,b)=>a-b);ranges.sort((a,b)=>a[0]-b[0]);if(ranges.some((r,i)=>i&&r[0]<ranges[i-1][1]))return hold('omission-overlapping-ranges');
  let expectedText=string;for(const [a,b] of ranges.toReversed())expectedText=expectedText.slice(0,a)+expectedText.slice(b);
  note('omission-selection-ready');const graphSession=reviewed&&pdf.context.enumerateIndirectObjects().length<=512?await prepareReviewedOmissionGraphSession({source:sealed,sourceSha,selectedPage:pageNumber,current:live}):null;if(!live())return hold('omission-current');note(graphSession?'omission-graph-session-ready':'omission-graph-session-fallback');
  const originalWriter=original?captureOriginalOmissionWriter({sealed,pageNumber,sourceSha,live,doc:pdf,c}):undefined;
  const probe=await stage({sealed,pageNumber,expectedText:c.text,sourceSha,live,graphSession,originalWriter,onWriteStage:note,edits:selected.map(i=>({from:slots[i].from,to:slots[i].from+1,value:' 3 Tr 0 Tr '+c.text[slots[i].from]}))});
  if(!probe||!live())return hold('omission-hidden-probe');note('omission-hidden-candidate-ready');const attested=await inspect(open,OPS,probe.bytes,pageNumber,false,!!reviewed);
  if(!attested||!live()||!same(before.items,attested.items)||!same(before.view,attested.view)||before.pages!==attested.pages||before.rotation!==attested.rotation||
    !same(attested.transcript.out.map(withoutIndex),out.map(withoutIndex))||!same(attested.transcript.modes,selected.flatMap(i=>[[attested.transcript.out[i].i-2,3],[attested.transcript.out[i].i-1,0]])))return hold('omission-hidden-transcript');
  if(reviewed){const probeGroups=selectedGroups.map(g=>g.map(op=>attested.transcript.out[out.findIndex(r=>r.i===op)]?.i));if(!same(reviewedSingletonSelectedRawSHAs(attested.rawOperatorList,OPS,probeGroups),selectedRawSHAs)||!live())return hold('omission-hidden-raw-identity');}
  note('omission-hidden-native-ready');const omission=await stage({sealed,pageNumber,expectedText:c.text,sourceSha,live,graphSession,edits:selected.map(i=>({from:slots[i].from,to:slots[i].to,value:'['+(-out[i].units).toFixed(9)+'] TJ'}))});
  if(!omission||!live())return hold('omission-clean-candidate');note('omission-clean-candidate-ready');const after=await inspect(open,OPS,omission.bytes,pageNumber);
  if(!after||!live()||after.pages!==before.pages||!same(after.view,before.view)||after.rotation!==before.rotation||after.transcript.modes.length||
    normal(after.items.map(x=>x[0]).join(''))!==expectedText||!same(after.transcript.out.filter(r=>r.text).map(withoutIndex),out.filter((r,i)=>r.text&&!selected.includes(i)).map(withoutIndex)))return hold('omission-clean-transcript');
  note('omission-clean-native-ready');const result=Object.freeze({bytes:omission.bytes,binding:Object.freeze({sourceSha,pageNumber,sha:omission.preservation.candidateSHA,ordinals:Object.freeze(selectedOrdinals),operators:selected.length,operatorGroups:Object.freeze(selectedGroups.map(Object.freeze)),...(reviewed?{selectedOperatorGroups:Object.freeze(selectedGroups.map(g=>Object.freeze(g.slice()))),selectedRawSHAs:Object.freeze(selectedRawSHAs.map(g=>Object.freeze(g.slice())))}:{}),slotCount:slots.length,decodedBytes:c.text.length,probeSHA:probe.preservation.candidateSHA,originalGraphSHA:omission.preservation.originalGraphSHA,originalRefs:omission.preservation.originalRefs,originalStreamBytes:omission.preservation.originalStreamBytes,nonselectedPages:omission.preservation.nonselectedPages,sourceOnly:true,paintAuthority:false,physicalAcceptance:'held',selectedContentAcceptance:'native-source-omission-only'})});
  const sealedReviewedOutput=reviewed?copyReviewedFixedBytes(result.bytes):null;
  if(reviewed&&(await hash(sealedReviewedOutput)!==result.binding.sha||!live()||!equalReviewedFixedBytes(result.bytes,sealedReviewedOutput)))return hold('omission-final-seal');
  const originalPlan=reviewed?{contentSHA:sha(c.text),items:before.items,view:before.view,pages:before.pages,transcript:before.transcript,selected:selected.slice(),ranges:ranges.map(r=>r.slice()),groups:selectedGroups.map(g=>g.slice()),rawSHAs:selectedRawSHAs.map(g=>g.slice()),edits:selected.map(i=>({from:slots[i].from,to:slots[i].to,value:'['+(-out[i].units).toFixed(9)+'] TJ'}))}:null;
  note('omission-final-seal-ready');if(trace.length){flush();if(!live()||reviewed&&!equalReviewedFixedBytes(result.bytes,sealedReviewedOutput))return hold('omission-final-seal');}
  proofs.set(result,{source,live,valid:true,targets:before.targets,reviewed,sealedReviewedOutput,originalPlan,...(original?.styleTranscript?{originalStyle:{open,OPS,transcript:original.styleTranscript,rawSHAs:selectedRawSHAs.map(g=>g.slice())}}:{})});return result;
 }catch{return hold('omission-exception');}
}

// Source-only diagnostic observation. The visible proof still independently
// checks all actual removed ink, protected source and exterior pixels.
export async function readReviewedDamagedOmissionShowEvidence(result,source){
 try{
  const r=proofs.get(result);if(!r?.reviewed||!await nativeReviewedDamagedPageOmissionCurrent(result,source))return null;
  const rows=r.targets.map(t=>({ordinal:t.ordinal,lines:t.lines.map(l=>l.ownedShowEvidence)}));
  if(rows.some(r=>!r.lines.length||r.lines.some(l=>!l||l.sourceOnly!==true)))return null;
  return Object.freeze(rows.map(r=>Object.freeze({ordinal:r.ordinal,lines:Object.freeze(r.lines.slice())})));
 }catch{return null;}
}
// Genuine current damaged-reading omission only; old pinned source-only recipes cannot impersonate this route.
export async function nativeReviewedDamagedPageOmissionCurrent(result,source){
 const r=proofs.get(result);if(!r?.reviewed)return false;
 const d=Object.getOwnPropertyDescriptor(result,'bytes');if(!d||!Object.hasOwn(d,'value')||!reviewedFixedBytes(d.value)){r.valid=false;return false;}
 return await nativeLogicalRolePageOmissionCurrent(result,source);
}

// Independently reviewed exact bilingual emphasis role. This identifies
// a whole semantic span, not page geometry or a source-paint permission.
const reviewedDamagedEmphasis=Object.freeze([{sourceSHA:'6c23f8160981657e51aa292d3f9b7960af1661c2e19ef1eea647f49405aafc3b',targetSHA:'a1a8a04ec0e191be9b505d3174feb4746cf5ed62ea98dd363f93d81d80b1de88',boldSHA:'859998bcd635c61b8cbc35f770f99a75d3c3e7a2c4d46ccc8c57ce2f349e3d5f',start:0,end:9,spanSHA:'a6f962f5ea9bd4013ba09b8b5e30b4c4e8cdd885c23ed8c11fd0a36be3ce9745'}].map(Object.freeze));
export function reviewedDamagedSemanticEmphasisSegments(text,emphasis,traits,ink){
 if(!emphasis)return null;const span=emphasis.span,at=text.indexOf(span);if(at<0)return [{text,ink,traits}];
 return [{text:text.slice(0,at),ink,traits},{text:span,ink,traits:{bold:true,italic:false}},{text:text.slice(at+span.length),ink,traits}].filter(s=>s.text);
}
// A complete independently approved bilingual reading can carry a leading
// labelled instruction. Bind the exact source prefix (including its colon)
// to the unique leading target label; never infer emphasis from punctuation
// alone, or transfer a general bold occurrence to an unrelated target.
export function matchReviewedLeadingLabelEmphasis({originalSourceSHA,logicalSource,logicalSourceSHA,target,targetSHA,rawLines,lineRecords,observedLigatureExpansion=false}={}){
 try{
  if(![originalSourceSHA,logicalSourceSHA,targetSHA].every(h=>typeof h==='string'&&/^[a-f0-9]{64}$/u.test(h))||typeof logicalSource!=='string'||sha(logicalSource)!==logicalSourceSHA||typeof target!=='string'||sha(target)!==targetSHA||!dense(rawLines)||!rawLines.length||rawLines.some(t=>typeof t!=='string')||sha(rawLines.join(' '))!==originalSourceSHA||!dense(lineRecords)||lineRecords.length!==rawLines.length||lineRecords.some(a=>!dense(a)||!a.length))return null;
  const prefix=t=>{const m=/^([^:：\n\r]+[:：])/u.exec(t);return m&&[...t].filter(c=>c===':'||c==='：').length===1&&m[0].length<t.length&&t.slice(m[0].length).trim()?m[0]:null;};
  const raw=rawLines.join('\n'),rawLabel=prefix(raw),sourceLabel=prefix(logicalSource),span=prefix(target);
  if(!rawLabel||!sourceLabel||!span||!sourceLabel.trim()||!/^\p{L}[\p{L}\p{N}\s®™&/()'’.-]*[:：]$/u.test(sourceLabel)||sourceLabel.includes('�')||
     !/\p{Script=Han}/u.test(span)||!/^[-\p{L}\p{N}\s®™&/()'’.-]+[:：]$/u.test(span)||span.includes('�')||target.split(span).length!==2)return null;
  const records=lineRecords.flat(),first=lineRecords[0],ink=records[0]?.style?.ink;
  if(records.some((r,i)=>!r?.eligible||typeof r.text!=='string'||!r.text.trim()||!Number.isSafeInteger(r.i)||i&&r.i<=records[i-1].i||r.style?.ink!==ink||!/^#[0-9a-f]{6}$/u.test(ink??'')||r.style.italic!==false||typeof r.style.bold!=='boolean'||typeof r.style.font!=='string'||!r.style.font))return null;
  const firstRegular=first.findIndex(r=>!r.style.bold);if(firstRegular<=0)return null;
  const bold=first.slice(0,firstRegular),plain=records.slice(firstRegular);
  if(bold.some(r=>!same(r.style,bold[0].style))||plain.some(r=>r.style.bold||!same(r.style,plain[0].style)))return null;
  const authored=bold.map(r=>r.text).join(''),expand=t=>observedLigatureExpansion?t.replace(/[\uFB00\uFB01\uFB03]/gu,c=>c==='\uFB00'?'ff':c==='\uFB01'?'fi':'ffi'):t;
  if(normal(expand(authored))!==normal(rawLabel)||!/^.+[:：]\s*$/u.test(authored))return null;
  if(!rawLabel.includes('�')&&normal(rawLabel)!==normal(sourceLabel))return null;
  // Both raw and reconstructed complete source have exactly one leading
  // label delimiter. Only a validated damaged glyph recovery can have
  // changed the raw label spelling; its visible label and every raw show
  // remain tied to the same private complete source and target receipt.
  return Object.freeze({span,spanSHA:sha(span)});
 }catch{return null;}
}
// Structured maintenance heading has a separately defined complete bilingual
// grammar. Transfer each genuine authored field label, not arbitrary colons.
export function matchReviewedStructuredFieldEmphasis({originalSourceSHA,logicalSource,logicalSourceSHA,target,targetSHA,rawLines,lineRecords}={}){
 try{
  const roles=recoveredMaintenanceStructuredFieldLabels(logicalSource,target);if(!roles?.length)return null;
  if(![originalSourceSHA,logicalSourceSHA,targetSHA].every(h=>typeof h==='string'&&/^[a-f0-9]{64}$/u.test(h))||typeof logicalSource!=='string'||sha(logicalSource)!==logicalSourceSHA||typeof target!=='string'||sha(target)!==targetSHA||!dense(rawLines)||rawLines.length!==roles.length||rawLines.some(t=>typeof t!=='string')||sha(rawLines.join(' '))!==originalSourceSHA||!dense(lineRecords)||lineRecords.length!==roles.length||lineRecords.some(a=>!dense(a)||!a.length))return null;
  const targetFields=target.split('；');if(targetFields.length!==roles.length)return null;
  const spans=[];let index=0,previous=-1,boldStyle=null,plainStyle=null;
  for(let i=0;i<roles.length;i++){
   const {sourceLabel,targetLabel:span}=roles[i],raw=rawLines[i],field=targetFields[i],records=lineRecords[i],firstRegular=records.findIndex(r=>r?.style?.bold===false);
   if(!raw.startsWith(sourceLabel)||!raw.slice(sourceLabel.length).trim()||!field.startsWith(span)||!field.slice(span.length).trim()||target.split(span).length!==2||firstRegular<=0)return null;
   const labels=records.slice(0,firstRegular),body=records.slice(firstRegular);
   if(!body.length||normal(labels.map(r=>r.text).join(''))!==normal(sourceLabel))return null;
   boldStyle??=labels[0]?.style;plainStyle??=body[0]?.style;
   if(!boldStyle||!plainStyle||boldStyle.ink!==plainStyle.ink||!/^#[0-9a-f]{6}$/u.test(boldStyle.ink??'')||boldStyle.font===plainStyle.font||
      records.some(r=>{const ok=r?.eligible&&typeof r.text==='string'&&!!r.text.trim()&&Number.isSafeInteger(r.i)&&r.i>previous&&r.style?.italic===false&&typeof r.style.font==='string'&&!!r.style.font;previous=r?.i;return !ok;})||
      labels.some(r=>r.style.bold!==true||!same(r.style,boldStyle))||body.some(r=>r.style.bold!==false||!same(r.style,plainStyle)))return null;
   if(target.slice(index,index+span.length)!==span)return null;
   spans.push(Object.freeze({start:index,end:index+span.length,span,spanSHA:sha(span)}));index+=field.length+1;
  }
  return Object.freeze({spans:Object.freeze(spans)});
 }catch{return null;}
}
// Exact private omission capability, never raw source or caller-supplied
// target. Reopen original style for all selected show operators.
async function readPaintInputGroups(result,source,open,OPS,onStyleStage){
 if(!await nativeLogicalRolePageOmissionCurrent(result,source))return null;
 const r=proofs.get(result);let task;
 try{
  let transcript,reused=false;const style=r.reviewed&&r.originalStyle;
  if(style&&style.open===open&&style.OPS===OPS&&same(style.rawSHAs,result.binding.selectedRawSHAs)){
   transcript=structuredClone(style.transcript);reused=true;
  }else{
   task=open(r.reviewed?copyReviewedFixedBytes(source):source.slice(),{fontExtraProperties:true,...(r.reviewed?{disableFontFace:true}:{})});const pdf=await task.promise,page=await pdf.getPage(result.binding.pageNumber),list=await page.getOperatorList();transcript=captureBoundedNativeLogicalStyleTranscript(page,list,OPS);
   if(r.reviewed&&!same(reviewedSingletonSelectedRawSHAs(list,OPS,result.binding.selectedOperatorGroups),result.binding.selectedRawSHAs))return null;
  }
  if(!transcript||transcript.modes.length)return null;
  const groups=r.targets.map(g=>{
   const pinned=r.combinedVisibility&&reviewedDamagedEmphasis.find(e=>e.sourceSHA===g.sourceSHA&&e.targetSHA===g.targetSHA),span=pinned&&g.target.slice(pinned.start,pinned.end);
   const all=g.lineOperators.flatMap(indices=>indices.map(index=>transcript.out.find(r=>r.i===index))),bold=all.filter(row=>row?.style?.bold),ink=all[0]?.style?.ink;
   const pinnedEmphasis=pinned&&span&&sha(span)===pinned.spanSHA&&g.target.split(span).length===2&&bold.length===1&&sha(bold[0].text)===pinned.boldSHA&&all.every(row=>row?.eligible&&row.style?.ink===ink&&row.style.italic===false&&typeof row.style.bold==='boolean')?Object.freeze({span,spanSHA:pinned.spanSHA}):null;
   const styleInput={originalSourceSHA:g.originalSourceSHA,logicalSource:g.logicalSource,logicalSourceSHA:g.logicalSourceSHA,target:g.target,targetSHA:g.targetSHA,rawLines:g.lines.map(l=>l.original),lineRecords:g.lineOperators.map(indices=>indices.map(index=>transcript.out.find(r=>r.i===index))),observedLigatureExpansion:g.lines.every(l=>l.ownedShowEvidence?.ligatureExpansionUsed===true)};
   const emphasis=pinnedEmphasis||(!pinned&&r.reviewed&&g.logicalSource&&(matchReviewedStructuredFieldEmphasis(styleInput)||matchReviewedLeadingLabelEmphasis(styleInput)))||null;
   return {ordinal:g.ordinal,target:g.target,targetSHA:g.targetSHA,protectedSource:g.protectedSource.map(q=>q.slice()),...(g.background?{background:g.background}:{}),...(emphasis?{emphasis}:{}),lines:g.lines.map((l,i)=>{
    const records=g.lineOperators[i].map(index=>transcript.out.find(r=>r.i===index)),style=records[0]?.style;
    if(!style||typeof style.ink!=='string'||!/^#[0-9a-f]{6}$/u.test(style.ink)||records.some(row=>!row?.eligible||!row.style||(!emphasis&&!same(row.style,style)))||
       typeof style.bold!=='boolean'||typeof style.italic!=='boolean'||pinned&&!emphasis)return null;
    return {scope:l.scope.slice(),placement:{...l.placement},ink:style.ink,traits:{bold:emphasis?false:style.bold,italic:style.italic}};
   })};
  });
  if(!await nativeLogicalRolePageOmissionCurrent(result,source))return null;
  if(typeof onStyleStage==='function'){try{onStyleStage(reused?'source-style-original-reused':'source-style-original-reopened');}catch{}if(!await nativeLogicalRolePageOmissionCurrent(result,source))return null;}
  return groups;
 }catch{return null;}finally{await task?.destroy().catch(()=>{});}
}

export async function classifyNativeLogicalRolePaintInputs(result,source,open,OPS){
 const groups=await readPaintInputGroups(result,source,open,OPS);
 if(!groups)return null;
 return {eligible:groups.filter(g=>g.lines.every(l=>l&&!l.traits.italic)).map(g=>g.ordinal),
  held:groups.filter(g=>g.lines.some(l=>!l||l.traits.italic)).map(g=>g.ordinal)};
}
const reviewedDamagedPaintInputs=new WeakMap(),reviewedDamagedPaintRows=new WeakMap(),reviewedDamagedAdaptivePlans=new WeakMap();
const freezePlain=o=>{if(o&&typeof o==='object'){for(const v of Object.values(o))freezePlain(v);Object.freeze(o);}return o;};
const exactOwn=(o,keys)=>!!o&&Object.getPrototypeOf(o)===Object.prototype&&Reflect.ownKeys(o).length===keys.length&&keys.every(k=>Object.hasOwn(Object.getOwnPropertyDescriptor(o,k)??{},'value'));
const exactRow=r=>exactOwn(r,['ordinal','box','localized','placement','ink','traits','createCanvas'])&&dense(r.box)&&r.box.length===4&&exactOwn(r.placement,['x','y','size'])&&exactOwn(r.traits,['bold','italic']);
export async function readNativeLogicalRolePaintInputs(result,source,open,OPS,onStyleHold,onStyleStage){
 const groups=await readPaintInputGroups(result,source,open,OPS,onStyleStage);
 if(!groups)return null;const held=groups.filter(g=>g.lines.some(l=>!l||l.traits.italic)).map(g=>g.ordinal);
 if(held.length&&typeof onStyleHold==='function'&&proofs.get(result)?.reviewed){if(!await nativeReviewedDamagedPageOmissionCurrent(result,source))return null;try{onStyleHold(Object.freeze(held));}catch{}return null;}
 if(!groups.every(g=>g.lines.every(Boolean)))return null;
 if(proofs.get(result)?.reviewed){if(!await nativeReviewedDamagedPageOmissionCurrent(result,source))return null;freezePlain(groups);reviewedDamagedPaintInputs.set(groups,{result,source,stamp:JSON.stringify(groups),valid:true});}
 return groups;
}
// Adaptive optical-only layout is derived from genuine reviewed complete
// groups and independently observed original/clean vacancy. It has no
// selectable carrier or paint authority. Target scopes may be more or fewer
// than original source lines; all owned source lines remain independently
// proved, and every new target pixel is checked by the actual compositor.
export async function prepareReviewedDamagedAdaptivePaintPlan({groups,omission,source,before,clean,page,measure,current=()=>false}={}){
 try{
  const r=reviewedDamagedPaintInputs.get(groups),omitted=proofs.get(omission);
  if(!r?.valid||r.result!==omission||r.source!==source||!omitted?.reviewed||!Array.isArray(page)||page.length!==4||!page.every(Number.isFinite)||typeof measure!=='function'||typeof current!=='function'||!await nativeReviewedDamagedPageOmissionCurrent(omission,source))return null;
  const pageScope=page.slice(),beforeGeometry=readReviewedVisiblePreviewFrameGeometry(before),cleanGeometry=readReviewedVisiblePreviewFrameGeometry(clean),vacancies=new Map(),vacancyFor=ink=>{if(vacancies.has(ink))return vacancies.get(ink);const background=[...ink.slice(1).match(/../gu).map(x=>parseInt(x,16)),255],fast=beforeGeometry&&cleanGeometry?prepareAdaptiveParagraphPixelOccupancy({before,clean,beforeGeometry,cleanGeometry,background}):null,vacancy=fast??prepareAdaptiveParagraphVacancy([{before,clean}],background);if(vacancy)vacancies.set(ink,{vacancy,fast:!!fast});return vacancy?vacancies.get(ink):null;};for(const g of groups)if(!vacancyFor(g.background?.ink??'#ffffff'))return null;
  const sourceStill=()=>r.valid&&omitted.valid&&omitted.live()&&equalReviewedFixedBytes(omission.bytes,omitted.sealedReviewedOutput)&&r.stamp===JSON.stringify(groups)&&same(page,pageScope)&&[...vacancies.values()].every(v=>v.vacancy.current());
  let valid=true;const live=()=>{try{return valid=valid&&sourceStill()&&current()===true&&sourceStill();}catch{return valid=false;}};
  if(!live())return null;
  const rows=[],segments=[],sourceScopes=[],sourceInks=[],sourceBackgrounds=[],targetBackgrounds=[],targetScopes=[],owners=[];
  for(const g of groups){
   if(!live())return null;const first=g.lines[0],ink=first?.ink,nominalSize=Math.min(...g.lines.map(l=>l.placement.size));
   if(!first||!Number.isFinite(nominalSize)||nominalSize<=0||g.lines.some(l=>!Number.isFinite(l.placement.size)||l.ink!==ink||!same(l.traits,first.traits)))return null;
   const bg=g.background?.ink??'#ffffff',{vacancy,fast}=vacancyFor(bg);if(g.background&&(g.background.foreground!==ink||!g.lines.every(l=>vacancy.isVacant(l.scope,[l.scope]))))return null;
   const sources=g.lines.map(l=>l.scope),baseStyle={...first.traits,ink},styles=[];
   if(g.emphasis){const spans=g.emphasis.spans??[{span:g.emphasis.span,spanSHA:g.emphasis.spanSHA,start:g.target.indexOf(g.emphasis.span),end:g.target.indexOf(g.emphasis.span)+g.emphasis.span.length}];let end=0;for(const s of spans){if(!Number.isSafeInteger(s.start)||!Number.isSafeInteger(s.end)||s.start<end||s.end<=s.start||g.target.slice(s.start,s.end)!==s.span||g.target.split(s.span).length!==2||sha(s.span)!==s.spanSHA)return null;styles.push({start:s.start,end:s.end,bold:true,italic:false,ink});end=s.end;}}
   const protectedScopes=[...g.protectedSource,...targetScopes];
   const flow=planAdaptivePdfParagraph({target:g.target,sourceScopes:sources,page:g.background?.box??pageScope,protectedScopes,nominalSize,minSize:nominalSize*.85,baseStyle,styles,measure,isVacant:q=>vacancy.isVacant(q,sources),current:fast?()=>valid&&r.valid&&omitted.valid&&same(page,pageScope):live,memoizedMeasurement:!!fast,fullVacantOwnerArea:!!fast});
   if(!flow||flow.lines.map(l=>l.text).join('')!==g.target||!live())return null;
   for(const l of g.lines){sourceScopes.push(l.scope.slice());sourceInks.push(l.ink);sourceBackgrounds.push(bg);}
   const start=rows.length;
   for(const l of flow.lines){
    const rs=l.runs.map(x=>({text:x.text,ink:x.ink,traits:{bold:x.bold,italic:x.italic}}));
    if(rs.map(x=>x.text).join('')!==l.text||rs.some(x=>x.ink!==ink))return null;
    rows.push({ordinal:g.ordinal,box:l.scope.slice(),localized:l.text,placement:{x:l.x,y:l.y,size:l.size},ink,traits:{...first.traits}});segments.push(rs);targetScopes.push(l.scope.slice());targetBackgrounds.push(bg);
   }
   owners.push({ordinal:g.ordinal,sourceScopes:sources.map(q=>q.slice()),targetScopes:flow.targetScopes.map(q=>q.slice()),start,end:rows.length});
  }
  if(!rows.length||!live()||!await nativeReviewedDamagedPageOmissionCurrent(omission,source)||!live())return null;
  const plan=freezePlain({rows,slots:rows.map(r=>({scope:r.box,used:true,ink:r.ink})),sourceScopes,sourceInks,targetScopes,owners,...(groups.some(g=>g.background)?{sourceBackgrounds,targetBackgrounds,backgrounds:groups.filter(g=>g.background).map(g=>g.background)}:{}),adaptive:true,sourceOnly:true,paintAuthority:false});
  freezePlain(segments);reviewedDamagedAdaptivePlans.set(plan,{groups,omission,source,segments,live});return plan;
 }catch{return null;}
}
export function reviewedDamagedAdaptivePaintPlanCurrent(plan,groups,omission,source){
 try{const r=reviewedDamagedAdaptivePlans.get(plan);return r?.groups===groups&&r.omission===omission&&r.source===source&&r.live()===true;}catch{return false;}
}
// Exact private source style and complete approved target, not caller ink
// declarations. Both old pinned roles and copied source groups are denied.
const rowIdentity=rows=>JSON.stringify(rows.map(r=>[r.ordinal,r.box,r.localized,r.placement,r.ink,r.traits]));
export async function captureReviewedDamagedAuthoredInkRows({groups,rows,omission,source,adaptivePlan=null}={}){
 try{
  const r=reviewedDamagedPaintInputs.get(groups);if(!r?.valid||r.result!==omission||r.source!==source||!dense(rows)||!rows.length||!rows.every(exactRow)||!await nativeReviewedDamagedPageOmissionCurrent(omission,source))return null;
  if(!(r.valid=r.stamp===JSON.stringify(groups)))return null;
  const adaptive=adaptivePlan===null?null:reviewedDamagedAdaptivePlans.get(adaptivePlan);
  if(adaptivePlan!==null&&(!adaptive||!reviewedDamagedAdaptivePaintPlanCurrent(adaptivePlan,groups,omission,source)||rowIdentity(rows)!==rowIdentity(adaptivePlan.rows)))return null;
  const indexes=new Set();let count=0;const ordered=[];
  if(adaptive){for(const row of rows){if(typeof row.createCanvas!=='function'||indexes.has(row))return null;indexes.add(row);ordered.push(row);count++;}}
  else for(const g of groups){const selected=rows.filter(row=>row.ordinal===g.ordinal);if(!selected.length||selected.map(row=>row.localized).join('')!==g.target||g.emphasis&&(g.emphasis.spans||selected.filter(row=>row.localized.includes(g.emphasis.span)).length!==1))return null;
   let previous=-1;for(const row of selected){const i=g.lines.findIndex(l=>same(l.scope,row.box));if(i<=previous)return null;previous=i;const l=g.lines[i],p=row.placement;
    if(indexes.has(row)||typeof row.createCanvas!=='function'||typeof row.localized!=='string'||!row.localized.length||row.ink!==l.ink||!same(row.traits,l.traits)||!p||![p.x,p.y,p.size].every(Number.isFinite)||(p.x!==l.placement.x&&p.x!==l.placement.x+.75)||p.y!==l.placement.y||p.size<=0||p.size>l.placement.size)return null;
    indexes.add(row);ordered.push(row);count++;
   }
  }
  if(count!==rows.length||ordered.some((row,i)=>rows[i]!==row))return null;const stamp=rowIdentity(rows),refs=rows.slice(),canvases=rows.map(row=>row.createCanvas);
  const token=Object.freeze({sourceOnly:true,paintAuthority:false});
  const omitted=proofs.get(omission),d=Object.getOwnPropertyDescriptor(omission,'bytes');
  if(!d||!Object.hasOwn(d,'value')||!reviewedFixedBytes(d.value)){r.valid=false;if(omitted)omitted.valid=false;return null;}
  const sealedOmission=copyReviewedFixedBytes(d.value);
  // The genuine adaptive plan already owns this same exact omitted
  // source and re-proves omitted.live() on both sides of its own
  // independent current callback. Repeating the same whole-file/source
  // policy before that private check confers no additional proof.
  // The row/byte custody is checked before AND after the selected policy.
  const local=()=>r.valid&&omitted?.valid===true&&!!omitted.reviewed&&equalReviewedFixedBytes(omission.bytes,sealedOmission)&&r.stamp===JSON.stringify(groups)&&dense(rows)&&rows.length===refs.length&&rows.every(exactRow)&&refs.every((row,i)=>rows[i]===row&&row.createCanvas===canvases[i])&&stamp===rowIdentity(rows);
  const sourceCurrent=adaptive?()=>reviewedDamagedAdaptivePaintPlanCurrent(adaptivePlan,groups,omission,source):()=>omitted.live();
  const sync=()=>{try{return r.valid=local()&&sourceCurrent()&&local();}catch{return r.valid=false;}};
  const live=async()=>sync()&&await nativeReviewedDamagedPageOmissionCurrent(omission,source)&&sync();
  if(!await live())return null;reviewedDamagedPaintRows.set(token,{rows,groups,omission,source,live,sync,adaptive});return token;
 }catch{return null;}
}
export function readReviewedDamagedAuthoredInkSegments(token,row){
 try{const r=reviewedDamagedPaintRows.get(token);if(!r?.sync()||!r.rows.includes(row))return null;
  const g=r.groups.find(g=>g.ordinal===row.ordinal);if(!g)return null;
  if(r.adaptive)return r.adaptive.segments[r.rows.indexOf(row)]??null;
  return g.emphasis?Object.freeze(reviewedDamagedSemanticEmphasisSegments(row.localized,g.emphasis,row.traits,row.ink).map(s=>Object.freeze({...s,traits:Object.freeze({...s.traits})}))):Object.freeze([]);
 }catch{return null;}
}
export function reviewedDamagedAuthoredInkRowsCurrent(token){return reviewedDamagedPaintRows.get(token)?.sync()===true;}
export function reviewedDamagedAuthoredInkAdaptiveCurrent(token){const r=reviewedDamagedPaintRows.get(token);return !!r?.adaptive&&r.sync()===true;}
export async function readReviewedDamagedAuthoredInkRows(token,{rows,omissionPdf,omissionSha,pageNumber}={}){
 const r=reviewedDamagedPaintRows.get(token);return !!r&&r.rows===rows&&r.omission.bytes===omissionPdf&&r.omission.binding.sha===omissionSha&&r.omission.binding.pageNumber===pageNumber&&await r.live();
}
// Exact private request, genuine actual Canvas row only. One complete
// synchronous source/terms/row fence brackets the real raster read and
// private byte seal. The following alpha/RGB extraction is pure CPU on
// fixed owned bytes; re-running the same asynchronous whole-source policy
// inside that computation contributes no additional observation.
const reviewedDamagedCanvasRowDrift=new WeakSet();
export function readReviewedDamagedCanvasRowAlpha(token,{rows,omissionPdf,omissionSha,pageNumber}={},row,pixels,width,height){
 try{
  const r=reviewedDamagedPaintRows.get(token),matches=()=>!!r&&r.rows===rows&&r.omission.bytes===omissionPdf&&r.omission.binding.sha===omissionSha&&r.omission.binding.pageNumber===pageNumber&&r.rows.includes(row);
  if(!matches()||!reviewedFixedBytes(pixels,true)||reviewedDamagedCanvasRowDrift.has(pixels)||!Number.isSafeInteger(width)||!Number.isSafeInteger(height)||width<1||height<1||!Number.isSafeInteger(width*height*4)||pixels.length!==width*height*4)return null;
  const sealed=copyReviewedFixedBytes(pixels,true);
  if(!r.sync()||!matches())return null;
  if(!equalReviewedFixedBytes(copyReviewedFixedBytes(pixels,true),sealed)){reviewedDamagedCanvasRowDrift.add(pixels);return null;}
  if(typeof row.ink!=='string'||!/^#[0-9a-f]{6}$/iu.test(row.ink))return null;
  const rgb=row.ink.slice(1).match(/../gu).map(v=>parseInt(v,16)),alpha=new Uint8Array(width*height);let opaque=0;
  for(let i=0;i<alpha.length;i++){const k=i*4;alpha[i]=sealed[k+3];if(alpha[i]===255){if(sealed[k]!==rgb[0]||sealed[k+1]!==rgb[1]||sealed[k+2]!==rgb[2])return null;opaque++;}}
  return opaque>=8?alpha:null;
 }catch{return null;}
}


// PDF.js may coalesce adjacent native shows into one raw text item. Prove
// an ordered exhaustive partition by exact text and actual item geometry,
// including only immediately adjacent native whitespace advances.
export function exactRetainedRawShowPartition(runs,owner,items){
 try{
  if(!Array.isArray(runs)||!runs.length||runs.length>24||!Array.isArray(owner?.indices)||!owner.indices.length||owner.indices.length>24||!Array.isArray(items))return false;
  let at=0,prev=-1,priorRight=-Infinity;for(const i of owner.indices){
   if(!Number.isSafeInteger(i)||i<=prev||i>=items.length)return false;prev=i;
   const item=items[i],t=item?.transform,needle=typeof item?.str==='string'?normal(item.str):'';
   if(!needle||!Array.isArray(t)||t.length!==6||!t.every(Number.isFinite)||t[1]!==0||t[2]!==0||t[0]<=0||t[3]<=0||!Number.isFinite(item.width)||item.width<=0||!Number.isFinite(item.height)||item.height<=0)return false;
   const q=[t[4],t[5]-item.height*.22,t[4]+item.width,t[5]+item.height*.88],left=q[0],right=q[2];
   for(const j of [i-1,i+1]){const n=items[j],v=n?.transform;if(typeof n?.str==='string'&&n.str.length>0&&!n.str.trim()&&Array.isArray(v)&&v.length===6&&v.every(Number.isFinite)&&v[1]===0&&v[2]===0&&Math.abs(v[5]-t[5])<=.25&&Number.isFinite(n.width)&&n.width>=0){if(v[0]<=0||v[3]<=0||n.width>Math.min(t[0],v[0])*[...n.str].length)continue;
    const l=j===i-1&&Math.abs(v[4]+n.width-left)<=.25&&v[4]<=left?v[4]:j===i+1&&Math.abs(v[4]-right)<=.25&&v[4]+n.width>=right?right:null;
    const r=j===i-1?left:v[4]+n.width;if(l===null||r<=l)continue;
    if(items.some((other,k)=>{if(k===i||k===j||!other?.str?.trim())return false;const z=other.transform;if(!Array.isArray(z)||z.length!==6||!z.every(Number.isFinite)||!Number.isFinite(other.width)||!Number.isFinite(other.height))return true;return Math.min(r,z[4]+other.width)>Math.max(l,z[4])&&Math.min(q[3],z[5]+other.height*.88)>Math.max(q[1],z[5]-other.height*.22);}))continue;
    q[0]=Math.min(q[0],l);q[2]=Math.max(q[2],r);}}
   let text='',count=0;
   while(at<runs.length&&text!==needle){const r=runs[at++],part=normal(r.text);if(!part||!r.eligible||!inside(r.bounds,q,.25)||r.bounds[0]<priorRight-.25)return false;priorRight=r.bounds[2];text+=part;count++;if(!needle.startsWith(text))return false;}
   if(!count||text!==needle)return false;
  }
  return at===runs.length;
 }catch{return false;}
}
// Use the same closed anchor grammar for initial host raster admission
// and the later source-omission plan. This is not physical ownership.
export const retainedLiteralAnchor=x=>typeof x==='string'&&/^(?:[•●]|\(\d+(?:[-–]\d+)?\)|[A-Z]{2,8}[-_]?\d[A-Z0-9-]{0,20})$/u.test(x);
function retainedShowMatch(out,expectedSource,owner,raw){
 const needle=normal(expectedSource),matches=[];
 for(let i=0;i<out.length;i++){if(!normal(out[i].text))continue;let text='',g=[];for(let j=i;j<Math.min(i+24,out.length);j++){const part=normal(out[j].text);if(!part)continue;if(!out[j].eligible)break;text+=part;g.push(j);if(text===needle){matches.push(g);break;}if(!needle.startsWith(text))break;}}
 if(matches.length!==1)return null;const indexes=matches[0],runs=indexes.map(i=>out[i]);
 return indexes.length===owner.indices.length||exactRetainedRawShowPartition(runs,owner,raw.items)?{indexes,runs}:null;
}
function exactRetainedBlackOperators(list,runs,OPS){
 const editable=runs.filter(r=>!retainedLiteralAnchor(r.text.trim()));
 return editable.length>0&&editable.length<runs.length&&editable.every(r=>sourceInkFont(list,[r.i],OPS)?.ink==='#000000');
}
// Pre-first-render only: verify the live original page's exact owned row
// and editable authored black shows, never convert a raster or authorize
// paint. The subsequent full source omission and physical proof still run.
export async function retainedBlackSourceInitialRaster({page,ordinal,expectedSource,target,ownerGeometrySHA,OPS,current=()=>false}={}){
 try{
  if(!current()||page?.rotate!==0||!Number.isSafeInteger(ordinal)||ordinal<0||!target||readRetainedNativeUltraSolvBom(expectedSource)!==target||!/^[a-f0-9]{64}$/u.test(ownerGeometrySHA??''))return false;
  const raw=await page.getTextContent(),list=await page.getOperatorList(),{section}=await extractNativePdfPageText({pg:page,raw,view:page.getViewport({scale:1}),p:page.pageNumber,OPS}),unit=section.units[ordinal],owner=nativeItemOwnershipForPage(section)?.rows[ordinal],transcript=captureBoundedNativeLogicalOmissionTranscript(page,list,OPS);
  const annotations=await page.getAnnotations({intent:'any'});
  if(!current()||!unit||unit.orig!==expectedSource||unit.text!==expectedSource||unit.boxes.length!==1||owner?.sourceSHA!==sha(expectedSource)||owner.geometrySHA!==ownerGeometrySHA||owner.role!=='native-extraction-source-items-only'||!transcript||transcript.modes.length||!Array.isArray(annotations)||annotations.length)return false;
  const match=retainedShowMatch(transcript.out,expectedSource,owner,raw);
  return !!match&&exactRetainedBlackOperators(list,match.runs,OPS)&&current();
 }catch{return false;}
}
// Exact original retained-literal source transaction; no paint grant.
export async function prepareRetainedNativeLiteralOmission({source,sourceSha,pageNumber,ordinal,expectedSource,target,open,OPS,current,measure,ownerGeometrySHA,onStage}={}){
 const stageNote=x=>{try{onStage?.(x);}catch{}};let task;try{
  const {planRetainedNativeLiteralGroups}=await import('./native-logical-role-physical-candidate.mjs'),{pdfVectorMarks}=await import('./pdf-style.mjs');
  if(!plainBytes(source)||source.length<1||source.length>MAX_SOURCE||!Number.isSafeInteger(pageNumber)||pageNumber<1||pageNumber>24||!Number.isSafeInteger(ordinal)||ordinal<0||typeof current!=='function'||typeof measure!=='function'||readRetainedNativeUltraSolvBom(expectedSource)!==target)return null;
  stageNote("source-bytes");const sealed=source.slice(),live=()=>current()===true&&equalBytes(source,sealed);if(!live()||await hash(sealed)!==sourceSha)return null;
  stageNote("source-content");const pdf=await PDFDocument.load(sealed,{updateMetadata:false,throwOnInvalidObject:true}),c=await content(pdf,pageNumber),slots=c&&quotedShowOps(tokenize(c.text));if(!slots?.length||slots.length>MAX_SLOTS)return null;
  stageNote("source-owner");task=open(sealed.slice());const p=await(await task.promise).getPage(pageNumber),raw=await p.getTextContent(),list=await p.getOperatorList(),{section}=await extractNativePdfPageText({pg:p,raw,view:p.getViewport({scale:1}),p:pageNumber,OPS}),unit=section.units[ordinal],owner=nativeItemOwnershipForPage(section)?.rows[ordinal],transcript=captureBoundedNativeLogicalOmissionTranscript(p,list,OPS);
  if(p.rotate!==0||!unit||unit.orig!==expectedSource||unit.text!==expectedSource||unit.boxes.length!==1||owner?.sourceSHA!==sha(expectedSource)||owner.geometrySHA!==ownerGeometrySHA||owner.role!=='native-extraction-source-items-only'||!transcript||transcript.modes.length||transcript.out.length!==slots.length||(await p.getAnnotations({intent:'any'})).length)return null;
  stageNote("source-show-match");const out=transcript.out,match=retainedShowMatch(out,expectedSource,owner,raw);if(!match)return null;const {indexes,runs}=match;
  if(!exactRetainedBlackOperators(list,runs,OPS))return null;const marks=pdfVectorMarks(list,OPS),box=unit.boxes[0],right=Math.max(...runs.map(r=>r.bounds[2])),vertical=[Math.min(...runs.map(r=>r.bounds[1])),Math.max(...runs.map(r=>r.bounds[3]))],next=out.filter((r,i)=>!indexes.includes(i)&&r.text.trim()&&r.bounds[0]>right&&r.bounds[1]<vertical[1]&&r.bounds[3]>vertical[0]),rightLimit=Math.min(p.view[2],...next.map(r=>r.bounds[0]))-.75;
  stageNote("source-plan");const plan=planRetainedNativeLiteralGroups({source:expectedSource,target,runs,placement:{y:box.y,size:box.h},rightLimit,measure,neighborScopes:[...out.filter((r,i)=>r.text.trim()&&!indexes.includes(i)).map(r=>r.bounds),...marks.map(m=>m.box)]});if(!plan||!live())return null;
  const chosen=new Set(plan.groups.flatMap(g=>g.sourceOperators)),selected=indexes.filter(i=>chosen.has(out[i].i));if(!selected.length||selected.length===indexes.length)return null;
  stageNote("source-transcript");const before=await inspect(open,OPS,sealed,pageNumber);if(!before||!same(before.transcript.out,out)||!live())return null;
  stageNote("source-probe");const probe=await stage({sealed,pageNumber,expectedText:c.text,sourceSha,live,edits:selected.map(i=>({from:slots[i].from,to:slots[i].from+1,value:' 3 Tr 0 Tr '+c.text[slots[i].from]}))});const attested=probe&&await inspect(open,OPS,probe.bytes,pageNumber);if(!attested||!same(before.items,attested.items)||!same(attested.transcript.out.map(withoutIndex),out.map(withoutIndex))||!same(attested.transcript.modes,selected.flatMap(i=>[[attested.transcript.out[i].i-2,3],[attested.transcript.out[i].i-1,0]])))return null;
  stageNote("source-clean");const clean=await stage({sealed,pageNumber,expectedText:c.text,sourceSha,live,edits:selected.map(i=>({from:slots[i].from,to:slots[i].to,value:'['+(-out[i].units).toFixed(9)+'] TJ'}))});const after=clean&&await inspect(open,OPS,clean.bytes,pageNumber);if(!after||after.pages!==before.pages||after.rotation!==before.rotation||!same(after.view,before.view)||after.transcript.modes.length||!same(after.transcript.out.filter(r=>r.text).map(withoutIndex),out.filter((r,i)=>r.text&&!selected.includes(i)).map(withoutIndex))||!live())return null;
  stageNote("source-proved");return {bytes:clean.bytes,binding:clean.preservation,plan,protectedSource:[...out.filter((r,i)=>r.text.trim()&&!selected.includes(i)).map(r=>r.bounds),...marks.map(m=>m.box)],current:live,sourceOnly:true,paintAuthority:false};
 }catch{return null;}finally{await task?.destroy().catch(()=>{});}
}

// Larger-source neighbour source-only route. The genuine current reviewed
// damaged omission is mandatory; the original/clean are exact private
// bytes. No ordinary generic 8MiB limit is widened. All complete native
// owner lines and independently observed raw show identities remain bound.
const boundedNeighbourProofs=new WeakMap();
export async function prepareBoundedReviewedDamagedNeighbourVisibility({damagedOmission,original,source,sourceSha,pageNumber,targets,open,OPS,current=()=>false}={}){
 let task;try{
  const prior=proofs.get(damagedOmission);if(!prior?.reviewed||prior.source!==original||!await nativeReviewedDamagedPageOmissionCurrent(damagedOmission,original)||!reviewedFixedBytes(source)||source.length<1||typeof current!=='function'||typeof open!=='function'||!OPS||!Number.isSafeInteger(pageNumber)||pageNumber<1||!dense(targets)||!targets.length)return null;
  const originalLayer=source===original&&sourceSha===damagedOmission.binding.sourceSha,cleanLayer=pageNumber===damagedOmission.binding.pageNumber&&sourceSha===damagedOmission.binding.sha&&equalReviewedFixedBytes(source,prior.sealedReviewedOutput);
  if(!originalLayer&&!cleanLayer)return null;
  const refs=targets.slice(),snapshot=[];for(const t of targets){if(!exactOwn(t,['scope','original'])||!dense(t.scope)||t.scope.length!==4||!t.scope.every(Number.isFinite)||t.scope[0]>=t.scope[2]||t.scope[1]>=t.scope[3]||typeof t.original!=='string'||!normal(t.original).length)return null;snapshot.push({scope:t.scope.slice(),original:t.original});}
  const sealed=copyReviewedFixedBytes(source),stamp=JSON.stringify(snapshot);let valid=true;
  const live=()=>{try{return valid=valid&&current()===true&&prior.valid&&prior.live()&&equalReviewedFixedBytes(damagedOmission.bytes,prior.sealedReviewedOutput)&&equalReviewedFixedBytes(source,sealed)&&dense(targets)&&targets.length===refs.length&&refs.every((t,i)=>targets[i]===t&&exactOwn(t,['scope','original'])&&dense(t.scope))&&JSON.stringify(targets)===stamp;}catch{return valid=false;}};
  if(!live()||await hash(sealed)!==sourceSha||!live())return null;
  task=open(sealed.slice(),{disableFontFace:true,fontExtraProperties:true});const pdf=await task.promise,page=await pdf.getPage(pageNumber),raw=await page.getTextContent(),list=await page.getOperatorList(),annotations=await page.getAnnotations({intent:'any'}),receipts=[],raster=rasterBounds(list,OPS,{onRasterPaint:r=>receipts.push(r)}),inventory=sourceGraphicInventory(list,OPS,raster,receipts,Array.isArray(annotations)?annotations.length:null),{section}=await extractNativePdfPageText({pg:page,raw,view:page.getViewport({scale:1}),p:pageNumber,OPS}),owners=nativeItemOwnershipForPage(section);
  if(!live()||page.rotate!==0||inventory.annotation!==false||inventory.annotationUnknown!==false||inventory.annotationCount!==0||inventory.unboundRaster!==false||!owners||owners.rows.some(r=>r?.role!=='native-extraction-source-items-only'))return null;
  const transcript=captureBoundedNativeLogicalOmissionTranscript(page,list,OPS),rawList=adjacentOperatorSnapshot(list)?.list,items=raw.items.filter(x=>typeof x.str==='string').map(x=>[x.str,x.transform,x.width,x.height]),view=page.view.slice(),pages=pdf.numPages;if(!transcript||!rawList||transcript.modes.length)return null;
  const matched=new Map(),exactExpandedRaw=[],neighbourOwners=new Map();let previous=-1;for(const t of snapshot){
   const matches=section.units.flatMap((u,i)=>u.boxes.flatMap((b,j)=>{const original=u.boxes.length===1?u.orig:b.text;return original===t.original&&same([b.x,b.y-b.h*.22,b.x+b.w,b.y+b.h],t.scope)?[{i,j,b}]:[];}));
   if(matches.length!==1)return null;const {i,j,b}=matches[0],u=section.units[i],owner=owners.rows[i];
   if(b.noOverlay===true||owner?.lineItemSHAs?.length!==u.boxes.length||u.orig!==u.text||u.boxes.length>1&&u.boxes.map(b=>b.text).join(' ')!==u.orig||i<previous||j!==(matched.get(i)??0))return null;
   exactExpandedRaw.push(owner.indices.filter(k=>normal(raw.items[k]?.str??'')===normal(t.original)).length===1);matched.set(i,j+1);previous=i;
  }
  if([...matched].some(([i,n])=>n!==section.units[i].boxes.length))return null;
  // This is not a page-wide pure/graphic admission. Each exact current
  // owner must independently exclude every other raw text/graphic/raster
  // region, including the full (slightly taller) existing generic scope.
  const overlap=(a,b)=>a[0]<b[2]&&b[0]<a[2]&&a[1]<b[3]&&b[1]<a[3];
  for(const [i] of matched){const census=reviewedLogicalRoleGeometryCensus({section,raw,list,OPS,memberOrdinals:[i],annotationCount:annotations.length}),u=section.units[i];if(!census||census.conflicts.length||census.scopes.length!==u.boxes.length||u.boxes.some(b=>census.protectedSource.some(q=>overlap([b.x,b.y-b.h*.22,b.x+b.w,b.y+b.h],q))))return null;neighbourOwners.set(i,{ordinal:i,sourceSHA:sha(u.orig),protectedSource:census.protectedSource,lines:u.boxes.map((b,j)=>({original:b.text,scope:census.scopes[j],placement:{x:b.x,y:b.y,size:b.h}})),rawIndices:owners.rows[i].indices.slice()});}
  await task.destroy();task=null;if(!live())return null;
  const doc=await PDFDocument.load(sealed,{updateMetadata:false,throwOnInvalidObject:true}),c=await content(doc,pageNumber);if(!c||!live())return null;
  const tokens=tokenize(c.text),slots=tokens&&quotedShowOps(tokens),out=transcript.out;if(!slots?.length||out.length!==slots.length||tokens.some(t=>["'",'"','Tr'].includes(t.word)))return null;
  const string=normal(items.map(x=>x[0]).join('')),runText=normal(out.map(r=>r.text).join('')),selected=[],ranges=[],groups=[];
  for(const [targetIndex,t] of snapshot.entries()){const needle=normal(t.original),matches=[];if(!inside(t.scope,view))return null;
   const selectedText=r=>{const text=normal(r.text);if(!text.includes('\uFB03'))return text;
    const glyphs=rawList.argsArray[r.i]?.[0]?.filter(g=>g&&typeof g==='object'&&g.unicode==='\uFB03');
    if(!exactExpandedRaw[targetIndex]||!glyphs?.length||glyphs.length!==(text.match(/\uFB03/gu)||[]).length||glyphs.some(g=>g.isInFont!==true||!Number.isSafeInteger(g.originalCharCode)))return null;
    return text.replace(/\uFB03/gu,'ffi');
   };
   for(let start=0;start<out.length;start++){if(!normal(out[start].text)||!out[start].eligible||!inside(out[start].bounds,t.scope,.25))continue;let text='',g=[];
    for(let j=start;j<out.length;j++){const r=out[j],part=selectedText(r);if(part===null)break;if(!part)continue;if(!r.eligible||!inside(r.bounds,t.scope,.25))break;text+=part;g.push(j);if(text===needle){matches.push(g);break;}if(!needle.startsWith(text))break;}
   }
   if(matches.length!==1)return null;const g=matches[0];if(g.some(i=>selected.includes(i))||out.some((r,i)=>!g.includes(i)&&normal(r.text)&&inside(r.bounds,t.scope,.25)))return null;
   const scoped=normal(out.slice(0,g[0]).map(r=>r.text).join('')).length,offset=runText===string&&string.slice(scoped,scoped+needle.length)===needle?scoped:string.split(needle).length===2?string.indexOf(needle):-1;if(offset<0)return null;
   ranges.push([offset,offset+needle.length]);selected.push(...g);groups.push(g.map(i=>out[i].i));
  }
  if(originalLayer&&pageNumber===damagedOmission.binding.pageNumber&&groups.flat().some(i=>damagedOmission.binding.selectedOperatorGroups.flat().includes(i)))return null;
  const selectedRawSHAs=reviewedSingletonSelectedRawSHAs(rawList,OPS,groups);if(!selectedRawSHAs)return null;
  selected.sort((a,b)=>a-b);ranges.sort((a,b)=>a[0]-b[0]);if(ranges.some((r,i)=>i&&r[0]<ranges[i-1][1]))return null;
  let expectedText=string;for(const [a,b] of ranges.toReversed())expectedText=expectedText.slice(0,a)+expectedText.slice(b);
  const proof=await stage({sealed,pageNumber,expectedText:c.text,sourceSha,live,edits:selected.map(i=>({from:slots[i].from,to:slots[i].from+1,value:' 3 Tr 0 Tr '+c.text[slots[i].from]}))});if(!proof||!live())return null;
  const attested=await inspect(open,OPS,proof.bytes,pageNumber,false,true),probeGroups=groups.map(g=>g.map(op=>attested?.transcript.out[out.findIndex(r=>r.i===op)]?.i));
  if(!attested||!live()||!same(items,attested.items)||!same(view,attested.view)||pages!==attested.pages||attested.rotation!==0||!same(attested.transcript.out.map(withoutIndex),out.map(withoutIndex))||!same(attested.transcript.modes,selected.flatMap(i=>[[attested.transcript.out[i].i-2,3],[attested.transcript.out[i].i-1,0]]))||!same(reviewedSingletonSelectedRawSHAs(attested.rawOperatorList,OPS,probeGroups),selectedRawSHAs))return null;
  const omission=await stage({sealed,pageNumber,expectedText:c.text,sourceSha,live,edits:selected.map(i=>({from:slots[i].from,to:slots[i].to,value:'['+(-out[i].units).toFixed(9)+'] TJ'}))});if(!omission||!live())return null;
  const after=await inspect(open,OPS,omission.bytes,pageNumber);if(!after||!live()||after.pages!==pages||!same(after.view,view)||after.rotation!==0||after.transcript.modes.length||normal(after.items.map(x=>x[0]).join(''))!==expectedText||!same(after.transcript.out.filter(r=>r.text).map(withoutIndex),out.filter((r,i)=>r.text&&!selected.includes(i)).map(withoutIndex)))return null;
  const visibility=await stage({sealed,pageNumber,expectedText:c.text,sourceSha,live,edits:selected.map(i=>({from:slots[i].from,to:slots[i].to,value:'3 Tr '+c.text.slice(slots[i].from,slots[i].to)+' 0 Tr'}))});if(!visibility||!live())return null;
  const hidden=await inspect(open,OPS,visibility.bytes,pageNumber,false,true),hiddenGroups=groups.map(g=>g.map(op=>hidden?.transcript.out[out.findIndex(r=>r.i===op)]?.i));
  if(!hidden||!live()||hidden.pages!==pages||!same(hidden.view,view)||hidden.rotation!==0||!same(hidden.items,items)||hidden.transcript.out.length!==out.length||!same(hidden.transcript.out.map(withoutIndex),out.map(({i,...r},index)=>selected.includes(index)?{...r,eligible:false}:r))||!same(hidden.transcript.modes,selected.flatMap(i=>[[hidden.transcript.out[i].i-1,3],[hidden.transcript.out[i].i+1,0]]))||!same(reviewedSingletonSelectedRawSHAs(hidden.rawOperatorList,OPS,hiddenGroups),selectedRawSHAs))return null;
  const om=copyReviewedFixedBytes(omission.bytes),vis=copyReviewedFixedBytes(visibility.bytes);if(await hash(om)!==omission.preservation.candidateSHA||await hash(vis)!==visibility.preservation.candidateSHA||!live())return null;
  const token=Object.freeze({sourceSHA:sourceSha,pageNumber,omissionSHA:omission.preservation.candidateSHA,visibilitySHA:visibility.preservation.candidateSHA,selectedOrdinals:Object.freeze([...matched.keys()]),selectedOperatorGroups:Object.freeze(groups.map(Object.freeze)),selectedRawSHAs:Object.freeze(selectedRawSHAs.map(Object.freeze)),sourceOnly:true,paintAuthority:false,physicalAcceptance:'held',readOmission:()=>live()?copyReviewedFixedBytes(om):null,readVisibility:()=>live()?copyReviewedFixedBytes(vis):null,current:live});
  let groupAt=0;for(const o of neighbourOwners.values()){o.lineOperators=groups.slice(groupAt,groupAt+o.lines.length).map(g=>g.slice());o.operatorIndices=o.lineOperators.flat();groupAt+=o.lines.length;}
  boundedNeighbourProofs.set(token,{damagedOmission,original,source,originalLayer,live,owners:neighbourOwners,plan:{contentSHA:sha(c.text),items,view,pages,transcript,selected:selected.slice(),ranges:ranges.map(r=>r.slice()),groups:groups.map(g=>g.slice()),rawSHAs:selectedRawSHAs.map(g=>g.slice()),edits:selected.map(i=>({from:slots[i].from,to:slots[i].to,value:'['+(-out[i].units).toFixed(9)+'] TJ'}))}});return token;
 }catch{return null;}finally{await task?.destroy().catch(()=>{});}
}

// One bounded original-page numeric transaction for two independently
// verified current semantic owners. No intermediate PDF graph is used as
// original, and no ordinary source-only / caller target gains authority.
export async function prepareReviewedDamagedOrdinaryCombinedOmission({damagedOmission,original,neighbour,cleanNeighbour,receipt,doc,unit,target,terms,ordinaryPairs=null,open,OPS,current=()=>false}={}){
 try{
  const {readCurrentReviewedPairPhysicalCandidate}=await import('./reviewed-pair-bundled.mjs');
  const d=proofs.get(damagedOmission),n=boundedNeighbourProofs.get(neighbour),cn=boundedNeighbourProofs.get(cleanNeighbour),requested=ordinaryPairs??[{receipt,unit,target,terms}];
  if(!d?.reviewed||d.source!==original||!d.originalPlan||!n?.originalLayer||!cn||cn.originalLayer||n.damagedOmission!==damagedOmission||cn.damagedOmission!==damagedOmission||n.original!==original||cn.original!==original||!dense(requested)||!requested.length||n.owners.size!==requested.length||!same(neighbour.selectedRawSHAs,cleanNeighbour.selectedRawSHAs)||!await nativeReviewedDamagedPageOmissionCurrent(damagedOmission,original))return null;
  const pageNumber=damagedOmission.binding.pageNumber,pairs=[],ordinaryRows=[],usedOrdinals=new Set(d.targets.map(t=>t.ordinal)),rawUsed=new Set(d.targets.flatMap(t=>t.rawIndices));
  const refs=requested.slice();if(refs.some(x=>!exactOwn(x,['receipt','unit','target','terms'])))return null;
  const fields=refs.map(x=>[x.receipt,x.unit,x.target,x.terms]),requestedCurrent=()=>dense(requested)&&requested.length===refs.length&&refs.every((x,i)=>requested[i]===x&&[x.receipt,x.unit,x.target,x.terms].every((v,k)=>v===fields[i][k]));
  for(const item of refs){
   if(!exactOwn(item,['receipt','unit','target','terms'])||!requestedCurrent())return null;
   const pair=await readCurrentReviewedPairPhysicalCandidate(item.receipt,{doc,unit:item.unit,target:item.target,terms:item.terms});
   if(!pair||pair.page!==pageNumber||pair.page!==neighbour.pageNumber||pair.page!==cleanNeighbour.pageNumber||usedOrdinals.has(pair.ordinal)||!requestedCurrent()||current()!==true)return null;
   const owner=n.owners.get(pair.ordinal);if(!owner||owner.sourceSHA!==pair.sourceSHA||sha(item.target)!==pair.targetSHA||owner.rawIndices.some(i=>rawUsed.has(i)))return null;
   usedOrdinals.add(pair.ordinal);owner.rawIndices.forEach(i=>rawUsed.add(i));pairs.push(pair);ordinaryRows.push({...owner,target:item.target,targetSHA:pair.targetSHA});
  }
  const a=d.originalPlan,b=n.plan;if(a.contentSHA!==b.contentSHA||!same(a.items,b.items)||!same(a.view,b.view)||a.pages!==b.pages||!same(a.transcript,b.transcript)||a.groups.flat().some(i=>b.groups.flat().includes(i)))return null;
  let valid=true;const live=()=>{try{return valid=valid&&current()===true&&requestedCurrent()&&pairs.every(pair=>pair.current())&&n.live()&&cn.live()&&d.valid&&d.live()&&equalReviewedFixedBytes(damagedOmission.bytes,d.sealedReviewedOutput);}catch{return valid=false;}};
  if(!live())return null;const sealed=copyReviewedFixedBytes(original),sourceSha=damagedOmission.binding.sourceSha;
  const docPdf=await PDFDocument.load(sealed,{updateMetadata:false,throwOnInvalidObject:true}),c=await content(docPdf,pageNumber);if(!c||sha(c.text)!==a.contentSHA||!live())return null;
  const selected=[...a.selected,...b.selected].sort((x,y)=>x-y),ranges=[...a.ranges,...b.ranges].sort((x,y)=>x[0]-y[0]),edits=[...a.edits,...b.edits].sort((x,y)=>x.from-y.from),out=a.transcript.out;
  if(new Set(selected).size!==selected.length||ranges.some((r,i)=>i&&r[0]<ranges[i-1][1])||edits.some((e,i)=>i&&edits[i-1].to>e.from))return null;
  let expected=normal(a.items.map(x=>x[0]).join(''));for(const [x,y] of ranges.toReversed())expected=expected.slice(0,x)+expected.slice(y);
  const result=await stage({sealed,pageNumber,expectedText:c.text,edits,sourceSha,live});if(!result||!live())return null;
  const after=await inspect(open,OPS,result.bytes,pageNumber);if(!after||!live()||after.pages!==a.pages||!same(after.view,a.view)||after.rotation!==0||after.transcript.modes.length||normal(after.items.map(x=>x[0]).join(''))!==expected||!same(after.transcript.out.filter(r=>r.text).map(withoutIndex),out.filter((r,i)=>r.text&&!selected.includes(i)).map(withoutIndex)))return null;
  const hidden=await stage({sealed,pageNumber,expectedText:c.text,sourceSha,live,edits:edits.map(e=>({...e,value:'3 Tr '+c.text.slice(e.from,e.to)+' 0 Tr'}))});if(!hidden||!live())return null;
  const ht=await inspect(open,OPS,hidden.bytes,pageNumber,false,true),groups=[...a.groups,...b.groups],rawSHAs=[...a.rawSHAs,...b.rawSHAs],hiddenGroups=groups.map(g=>g.map(op=>ht?.transcript.out[out.findIndex(r=>r.i===op)]?.i));
  if(!ht||!live()||ht.pages!==a.pages||!same(ht.view,a.view)||ht.rotation!==0||!same(ht.items,a.items)||ht.transcript.out.length!==out.length||!same(ht.transcript.out.map(withoutIndex),out.map(({i,...r},index)=>selected.includes(index)?{...r,eligible:false}:r))||!same(ht.transcript.modes,selected.flatMap(i=>[[ht.transcript.out[i].i-1,3],[ht.transcript.out[i].i+1,0]]))||!same(reviewedSingletonSelectedRawSHAs(ht.rawOperatorList,OPS,hiddenGroups),rawSHAs))return null;
  const rows=[...d.targets,...ordinaryRows].sort((x,y)=>x.ordinal-y.ordinal);if(new Set(rows.map(r=>r.ordinal)).size!==rows.length)return null;
  const combined=Object.freeze({bytes:result.bytes,binding:Object.freeze({sourceSha,pageNumber,sha:result.preservation.candidateSHA,ordinals:Object.freeze(rows.map(r=>r.ordinal)),selectedOperatorGroups:Object.freeze(groups.map(g=>Object.freeze(g.slice()))),selectedRawSHAs:Object.freeze(rawSHAs.map(g=>Object.freeze(g.slice()))),sourceOnly:true,paintAuthority:false,physicalAcceptance:'held',selectedContentAcceptance:'native-source-omission-only'})});
  const sealedReviewedOutput=copyReviewedFixedBytes(combined.bytes),sealedHidden=copyReviewedFixedBytes(hidden.bytes);if(await hash(sealedReviewedOutput)!==combined.binding.sha||await hash(sealedHidden)!==hidden.preservation.candidateSHA||!live()||!equalReviewedFixedBytes(combined.bytes,sealedReviewedOutput))return null;
  proofs.set(combined,{source:original,live,valid:true,targets:rows,reviewed:d.reviewed,sealedReviewedOutput,combinedVisibility:sealedHidden});return combined;
 }catch{return null;}
}
export async function readReviewedDamagedCombinedVisibility(result,source){const r=proofs.get(result);return r?.combinedVisibility&&await nativeReviewedDamagedPageOmissionCurrent(result,source)?copyReviewedFixedBytes(r.combinedVisibility):null;}

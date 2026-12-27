// Test-only source adapter for ordinary primary native paragraph reflow.
// No worker/host/display/save authority; caller must supply the actual live
// ordinary BODY commit lease and independent adaptive carrier proof.
import {reviewedFixedBytes,copyReviewedFixedBytes,equalReviewedFixedBytes} from './native-reviewed-fixed-bytes.mjs';
import {createAdaptiveIsolatedVariantReader} from './adaptive-isolated-variant-reader.mjs';
import {resolveAdaptiveParagraphStyles} from './pdf-adaptive-paragraph-style.mjs';
import {renderText,verifySavedProcedure} from './core.mjs';
import {readApprovedDomainRelation} from './approved-domain-relations.mjs';
import {readPublisherResidueToolRelation,resolvePublisherResidueToolCommittedTarget} from './publisher-residue-tool-relations.mjs';
import {translationIssues} from './translation-quality.mjs';
import {printedNumericInvariant} from './printed-literal-policy.mjs';
import {acceptsApprovedEtchText} from './etch-equipment-terms.mjs';
import {acceptsApprovedBrandText} from './approved-consumable-brands.mjs';
import {readPublicReconstructedPrimaryGroups} from './public-reconstructed-body-reading.mjs';
import {readPublicPrimaryBodyReading} from './public-technical-phrases.mjs';
import {nativeItemOwnershipForPage,nativeItemOwnershipForDocument,nativeOwnedMultilineLineIndicesForDocument,readNativeOwnedMultilineLineIndices,readNativeOwnedMultilineLineIndicesAndOwner} from './native-item-ownership.mjs';
import {extractNativePdfPageText} from './native-page-text.mjs';
import {boundedSourceSHA256 as sha} from './bounded-source-sha.mjs';
import {captureBoundedNativeLogicalOmissionTranscript,prepareDisplayBoundPageOmission,prepareAdaptiveChunkedDisplayBoundPageOmission,proveAdaptiveChunkedOmissionGraph,reviewedSingletonSelectedRawSHAs} from './pdf-native-scoped-omission.mjs';
import {proveAdaptiveAuthoredShowFonts} from './native-adaptive-authored-font.mjs';
import {atomicSourceProtectedGeometry} from './pdf-native-atomic-removal-proof.mjs';
import {rasterBounds} from './pdf-image-bounds.mjs';
import {sourceGraphicInventory} from './source-graphic-inventory.mjs';
import {proveNativeOriginalResourcePreservation} from './native-original-resource-preservation.mjs';
const proofs=new WeakMap();
// Byte-only lease: no semantic, owner, target, render or placement authority.
export function captureOrdinaryAdaptiveSourceBytes(source){
 try{if(!reviewedFixedBytes(source))return null;const sealed=copyReviewedFixedBytes(source);let valid=true;
 const current=()=>{if(!valid)return false;try{return valid=equalReviewedFixedBytes(source,sealed);}catch{return valid=false;}};
 return current()?Object.freeze({current,read:()=>current()?copyReviewedFixedBytes(sealed):null}):null;
 }catch{return null;}
}
const freeze=o=>{if(o&&typeof o==='object'&&!ArrayBuffer.isView(o)){for(const v of Object.values(o))freeze(v);Object.freeze(o);}return o;};
export function ordinaryAdaptivePrimarySourceCurrent(token){try{return proofs.get(token)?.current()===true;}catch{return false;}}
export function readOrdinaryAdaptivePrimarySource(token){try{const p=proofs.get(token);if(!p||p.current()!==true)return null;const data=freeze({...p.data,cleanPdf:copyReviewedFixedBytes(p.clean),isolatedCount:p.data.sourceScopes.length,readIsolatedClean:i=>p.readIsolated(i),current:()=>ordinaryAdaptivePrimarySourceCurrent(token)});return p.current()===true?data:null;}catch{return null;}}
const own=(o,k)=>{const d=o&&Object.getOwnPropertyDescriptor(o,k);return d&&Object.hasOwn(d,'value')?d.value:undefined;};
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),normal=s=>s.normalize('NFC').replace(/\s/gu,'');
const hash=async bytes=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),v=>v.toString(16).padStart(2,'0')).join('');
const box=b=>[b.x,b.y-b.h*.22,b.x+b.w,b.y+b.h*.88];
const inside=(a,b,e=0)=>a[0]>=b[0]-e&&a[1]>=b[1]-e&&a[2]<=b[2]+e&&a[3]<=b[3]+e;
const overlap=(a,b)=>Math.min(a[2],b[2])>Math.max(a[0],b[0])&&Math.min(a[3],b[3])>Math.max(a[1],b[1]);
const valid=q=>Array.isArray(q)&&q.length===4&&q.every(Number.isFinite)&&q[0]<q[2]&&q[1]<q[3];
const stableLine=(page,ordinal,tile,b,indices,raw)=>sha(JSON.stringify(['native-line-source-v1',page,ordinal,tile,JSON.stringify(['text','orig','x','y','w','h','noOverlay'].map(k=>own(b,k))),indices,indices.map(i=>['str','dir','transform','width','height','hasEOL'].map(k=>own(raw.items[i],k)))]));
export async function prepareOrdinaryPrimaryAdaptiveSource({doc,section,ordinal,source,open,OPS,terms,context,current,onStage,committedTarget}={}){
 let task,validLease=true,stageCurrent=()=>true;const stage=s=>{try{if(!stageCurrent())return validLease=false;try{onStage?.(s);}catch{}return validLease=stageCurrent()===true;}catch{return validLease=false;}};
 const hold=s=>{stage(s);return null;};
 try{
  const byteLease=captureOrdinaryAdaptiveSourceBytes(source),sealed=byteLease?.read();if(!sealed||sealed.length<14||sealed.length>8*1024*1024)return null;stageCurrent=()=>byteLease.current();
  if(typeof current!=='function'||current()!==true||!byteLease.current()||typeof open!=='function'||!OPS||!Number.isSafeInteger(ordinal)||doc?.sections?.[section?.p-1]!==section||section.view.rotation!==0||!byteLease.current())return null;
  const edition=doc.fileDigest,page=section.p,u=section.units[ordinal];if(!byteLease.current())return null;
  const mark=readPublicPrimaryBodyReading(u);if(!byteLease.current())return null;
  const readGroups=()=>{if(!byteLease.current())return null;const x=readPublicReconstructedPrimaryGroups(doc.publicReconstructedBodyReadingAt(page),{edition,section,sections:doc.sections});return byteLease.current()?x:null;};
  const groups=readGroups();if(!byteLease.current())return null;const owner=nativeItemOwnershipForDocument(doc,page)?.rows[ordinal];if(!byteLease.current())return null;
  const found=groups?.filter(g=>!g.legacyCompletePrimary&&g.nativeOnly!==true&&g.rows.length===1&&g.rows[0].literal===false&&g.rows[0].index===ordinal&&g.rows[0].sourceSHA===owner?.sourceSHA&&g.rows[0].targetSHA===mark?.targetSHA&&g.rows[0].target===mark?.text&&g.group===mark?.group);
  if(found?.length!==1||!mark||mark.primaryOnly!==true||mark.nativeOnly===true||mark.paintAuthority!==false||u.tr!==null||u.orig!==u.text||sha(u.orig)!==owner.sourceSHA||owner.role!=='native-extraction-source-items-only'||u.boxes.length<2||u.boxes.length>20||owner.lineItemSHAs.length!==u.boxes.length||u.boxes.some(b=>b.noOverlay)||sha(mark.text)!==mark.targetSHA)return null;
  // The historical marker binds source ownership, not necessarily the
  // current chosen Chinese. For this first narrow role only, independently
  // reprove the exact existing closed publisher relation under current terms.
  const nativeLines=section.units.map(v=>v.text),profileContext=context;
  if(!profileContext||profileContext.nativeDocumentRef!==doc||profileContext.nativeSectionRef!==section||profileContext.nativePageUnits!==section.units||profileContext.nativePageView!==section.view||profileContext.nativePageRotation!==section.view.rotation||profileContext.documentDigest!==edition||profileContext.sourcePage!==page||profileContext.sourceOrdinal!==ordinal||!same(profileContext.nativePageLines,nativeLines)||Object.getPrototypeOf(terms)!==Map.prototype||!byteLease.current())return null;
  const termDescriptor=Object.getOwnPropertyDescriptor(terms,'userKeys'),userKeys=termDescriptor?.value;
  if(termDescriptor&&!Object.hasOwn(termDescriptor,'value')||!termDescriptor&&'userKeys' in terms||userKeys!==undefined&&Object.getPrototypeOf(userKeys)!==Set.prototype)return null;
  const contextKeys=['sourcePage','sourceOrdinal','documentDigest','documentScope','nativePageRotation','maintenanceContext','chamberScope'],contextStamp=JSON.stringify(contextKeys.map(k=>own(profileContext,k)));
  const termShape=()=>JSON.stringify([...Map.prototype.entries.call(terms)]),userShape=()=>JSON.stringify(userKeys===undefined?[]:[...Set.prototype.values.call(userKeys)]),termStamp=termShape(),userStamp=userShape();
  const termsCurrent=()=>{try{const d=Object.getOwnPropertyDescriptor(terms,'userKeys');return Object.getPrototypeOf(terms)===Map.prototype&&!!d===!!termDescriptor&&(!d||Object.hasOwn(d,'value')&&d.value===userKeys)&&(!d&&!('userKeys' in terms)||!!d)&&termShape()===termStamp&&userShape()===userStamp&&!(userKeys!==undefined&&[...Set.prototype.values.call(userKeys)].some(k=>typeof k!=='string'||!k||u.orig.toLowerCase().includes(k.toLowerCase())))&&same(section.units.map(v=>v.text),nativeLines)&&profileContext.nativeDocumentRef===doc&&profileContext.nativeSectionRef===section&&profileContext.nativePageUnits===section.units&&profileContext.nativePageView===section.view&&same(profileContext.nativePageLines,nativeLines)&&JSON.stringify(contextKeys.map(k=>own(profileContext,k)))===contextStamp;}catch{return false;}};
  if(!termsCurrent())return null;
  const membership=readNativeOwnedMultilineLineIndices(nativeOwnedMultilineLineIndicesForDocument(doc,page,ordinal),{doc,page,ordinal});if(!byteLease.current()||!membership||!same(membership.lines.flatMap(l=>l.indices),owner.indices)||membership.lines.length!==u.boxes.length)return null;
  const sourceScopes=u.boxes.map(box),sourceBoxes=u.boxes.slice(),unitRefs=section.units.slice(),scopeStamp=JSON.stringify([section.view.viewBox,sourceScopes,owner.sourceSHA,owner.geometrySHA,owner.indices,mark.sourceSHA,mark.targetSHA,membership.anchorSHA]);
  if(!sourceScopes.every(q=>valid(q)&&inside(q,section.view.viewBox)))return null;
  const live=()=>{if(!validLease)return false;try{if(!byteLease.current()||current()!==true||!byteLease.current()||!termsCurrent())return validLease=false;const checked=readNativeOwnedMultilineLineIndicesAndOwner(membership,{doc,page,ordinal});if(!byteLease.current()||!checked)return validLease=false;const now=checked.owner,m=checked.receipt;return validLease=doc.sections[page-1]===section&&unitRefs.length===section.units.length&&unitRefs.every((v,i)=>v===section.units[i])&&section.units[ordinal]===u&&u.boxes.length===sourceBoxes.length&&sourceBoxes.every((v,i)=>v===u.boxes[i])&&u.tr===null&&readPublicPrimaryBodyReading(u)===mark&&readGroups()===groups&&m===membership&&JSON.stringify([section.view.viewBox,u.boxes.map(box),now?.sourceSHA,now?.geometrySHA,now?.indices,mark.sourceSHA,mark.targetSHA,m.anchorSHA])===scopeStamp&&byteLease.current();}catch{return validLease=false;}};
  stageCurrent=live;if(!live()||await hash(sealed)!==edition||!live())return null;
  if(!stage('ordinary-primary-current-target'))return null;
  const neighbors={prev:nativeLines[ordinal-1],prev2:nativeLines[ordinal-2],next:nativeLines[ordinal+1],next2:nativeLines[ordinal+2]};
  const relation=readApprovedDomainRelation(u.orig,nativeLines,profileContext),publisher=readPublisherResidueToolRelation(u.orig.replace(/\s+/gu,' ').trim(),neighbors);
  if(typeof relation!=='string'||relation!==publisher||!relation.trim()||!live())return null;
  const chosen=resolvePublisherResidueToolCommittedTarget(u.orig.replace(/\s+/gu,' ').trim(),neighbors,committedTarget??relation);
  // Alternate wording requires the actual live primary marker, not merely
  // semantically similar caller text. Canonical relation remains verified.
  if(!chosen||chosen.variant&&(chosen.target!==mark.text||sha(chosen.target)!==mark.targetSHA)||!live())return null;
  let attempts=0,result;try{result=await renderText(u.orig,terms,()=>{attempts++;throw Error('ordinary adaptive target must not infer');},profileContext);}catch{return null;}
  const good=t=>!translationIssues(u.orig,t,profileContext.maintenanceContext).length&&printedNumericInvariant(u.orig,t).exact&&acceptsApprovedEtchText(u.orig,t)&&acceptsApprovedBrandText(u.orig,t);
  if(attempts||!live()||result?.text!==relation||result?.untranslated||result?.review||result?.issue||result?.verifiedProcedure!==true||!good(relation)||!good(chosen.target)||!await verifySavedProcedure(u.orig,relation,terms,profileContext)||!live())return null;
  const target=chosen.target,targetSHA=sha(target);if(!targetSHA||!live())return null;
  if(!stage('ordinary-primary-source-style'))return null;
  task=open(copyReviewedFixedBytes(sealed),{disableFontFace:true,fontExtraProperties:true});const pdf=await task.promise,pg=await pdf.getPage(page),raw=await pg.getTextContent(),list=await pg.getOperatorList(),view=pg.getViewport({scale:1}),ex=await extractNativePdfPageText({pg,raw,view,p:page,OPS}),independent=ex.section,other=independent.units[ordinal],proof=nativeItemOwnershipForPage(independent)?.rows[ordinal];
  if(!live()||pdf.numPages!==doc.sections.length||pg.rotate!==0||!same(view.viewBox,section.view.viewBox)||proof?.sourceSHA!==owner.sourceSHA||proof?.geometrySHA!==owner.geometrySHA||!same(proof.indices,owner.indices)||!same(other.boxes.map(box),sourceScopes)||membership.lines.some((l,i)=>stableLine(page,ordinal,i,other.boxes[i],l.indices,raw)!==l.stableLineSHA))return hold('ordinary-primary-source-rebind-held');
  const selected=new Set(owner.indices),protectedNative=atomicSourceProtectedGeometry(raw,selected,list,view.viewBox,OPS),paints=[],raster=rasterBounds(list,OPS,{onRasterPaint:r=>paints.push(r)}),annotations=await pg.getAnnotations({intent:'any'}),inventory=sourceGraphicInventory(list,OPS,raster,paints,Array.isArray(annotations)?annotations.length:null);
  if(!protectedNative||!Array.isArray(annotations)||annotations.length||inventory.unboundRaster!==false||inventory.rasterCount!==raster.length||!live())return hold('ordinary-primary-source-protected-inventory-held');
  const protectedScopes=[...protectedNative,...raster];if(protectedScopes.some(q=>!valid(q))||sourceScopes.some(q=>protectedScopes.some(r=>overlap(q,r))))return hold('ordinary-primary-source-protected-overlap-held');
  const trace=captureBoundedNativeLogicalOmissionTranscript(pg,list,OPS);if(!trace)return hold('ordinary-primary-source-transcript-held');
  const sourceRuns=[],usedShows=new Set(),lineShowGroups=[];
  for(const [tile,b] of other.boxes.entries()){
   const scope=sourceScopes[tile],needle=normal(b.text),candidates=[];
   for(let i=0;i<trace.out.length;i++){let text='',runs=[];for(let j=i;j<Math.min(i+24,trace.out.length);j++){const q=trace.out[j],part=normal(q.text);if(!part){if(j===i)break;continue;}if(!q.eligible||!inside(q.bounds,scope,.25))break;text+=part;runs.push(q);if(text===needle){candidates.push(runs);break;}if(!needle.startsWith(text))break;}}
   const runs=candidates.length===1?candidates[0]:null,items=membership.lines[tile].indices.map(i=>raw.items[i]);
   if(!runs)return hold(candidates.length?'ordinary-primary-source-line-show-ambiguous':'ordinary-primary-source-line-show-missing');if(runs.some(r=>usedShows.has(r.i))||normal(items.map(i=>i.str).join(''))!==needle)return hold('ordinary-primary-source-line-membership-held');
   const aliases=new Set(items.map(i=>i.fontName));for(const r of runs)usedShows.add(r.i);
   lineShowGroups.push({runs,aliases});
  }
  if(!stage('ordinary-primary-authored-font-boundary'))return null;
  const authored=await proveAdaptiveAuthoredShowFonts({source:sealed,sourceSha:edition,pageNumber:page,page:pg,list,OPS,indices:[...usedShows],current:live,onStage:x=>stage("ordinary-primary-"+x)});
  if(!authored||authored.sourceSha!==edition||authored.pageNumber!==page||authored.sourceOnly!==true||authored.paintAuthority!==false||!Array.isArray(authored.roles)||authored.roles.length!==usedShows.size||!Number.isSafeInteger(authored.originalRefs)||authored.originalRefs<1||authored.originalRefs>1024||!live())return hold('ordinary-primary-source-font-role-held');
  let roleAt=0;
  for(const {runs,aliases} of lineShowGroups){const matched=new Set();
   for(const r of runs){const role=authored.roles[roleAt++];if(!role||role.index!==r.i||role.text!==r.text||!aliases.has(role.renderedFont)||typeof role.ink!=='string'||typeof role.bold!=='boolean'||typeof role.italic!=='boolean')return hold('ordinary-primary-source-font-membership-held');matched.add(role.renderedFont);sourceRuns.push({text:role.text,ink:role.ink,bold:role.bold,italic:role.italic});}
   if(matched.size!==aliases.size||[...aliases].some(f=>!matched.has(f)))return hold('ordinary-primary-source-font-membership-held');
  }
  // All ordered actual source show roles must map through the existing exact
  // semantic style planner. No equal-font inference, flattening or invented ink.
  const stylePlan=resolveAdaptiveParagraphStyles({source:u.orig,target,runs:sourceRuns,context:{prev:nativeLines[ordinal-1],prev2:nativeLines[ordinal-2],next:nativeLines[ordinal+1],next2:nativeLines[ordinal+2]},edition,page,ordinal,approvedTargetCurrent:live,committedTarget:target});
  if(!stylePlan||!live())return hold('ordinary-primary-source-style-semantic-held');
  const selectedItems=[];for(const [i,r] of raw.items.entries()){if(typeof r.str!=='string'||!r.str.trim())continue;const index=selectedItems.length;selectedItems.push({raw:i,item:[r.str,r.transform.slice(),r.width,r.height],index});}
  const actualSelected=selectedItems.filter(r=>selected.has(r.raw)).map(({index,item})=>({index,item}));
  if(actualSelected.length!==selected.size||!live())return hold('ordinary-primary-source-selected-items-held');
  const sourceRasterOps=Object.fromEntries(['save','restore','transform','paintFormXObjectBegin','paintFormXObjectEnd','paintImageXObject','paintInlineImageXObject','paintImageMaskXObject','paintImageXObjectRepeat','paintInlineImageXObjectGroup','paintImageMaskXObjectGroup','paintImageMaskXObjectRepeat'].map(k=>[k,OPS[k]])),sourceRasterCount=raster.length;
  if(Object.values(sourceRasterOps).some(v=>!Number.isSafeInteger(v)))return null;
  const sourceShowGroups=lineShowGroups.map(g=>g.runs.map(r=>r.i)),sourceShowHashes=reviewedSingletonSelectedRawSHAs(list,OPS,sourceShowGroups),sourceOperatorCount=list.fnArray.length;
  if(!sourceShowHashes||!Number.isSafeInteger(sourceOperatorCount)||sourceOperatorCount<1||sourceOperatorCount>6000||!live())return hold('ordinary-primary-source-paint-operators-held');
  await task.destroy();task=null;
  const targets=other.boxes.map((b,i)=>({scope:sourceScopes[i],original:b.text}));
  let cleanRefCount=null;
  const omit=async rows=>{if(!live())return null;const chunked=authored.originalRefs>512;const q=await (chunked?prepareAdaptiveChunkedDisplayBoundPageOmission:prepareDisplayBoundPageOmission)({source:sealed,sourceSha:edition,pageNumber:page,displayRotation:0,targets:rows,open,OPS,current:live,onStage:x=>stage('ordinary-primary-'+x)});if(!q||!live()||!reviewedFixedBytes(q.bytes)||q.binding.sourceSha!==edition||q.binding.pageNumber!==page||q.binding.displayRotation!==0||!same(q.binding.scopes,rows.map(t=>t.scope))||!stage("ordinary-primary-omission-hash")||await hash(q.bytes)!==q.binding.sha||!live())return null;
    if(!stage(chunked?"ordinary-primary-resource-graph-chunked":"ordinary-primary-resource-graph-direct"))return null;
    const graph=await (chunked?proveAdaptiveChunkedOmissionGraph:proveNativeOriginalResourcePreservation)({omission:q,source:sealed,sourceSha:edition,candidate:q.bytes,selectedPage:page,current:live,onRefusal:r=>{if(r&&typeof r.reason==="string"&&typeof r.phase==="string"&&Number.isSafeInteger(r.compared)&&Number.isSafeInteger(r.elapsedMs)){try{onStage?.("ordinary-primary-resource-graph-"+r.phase+"-"+r.reason);onStage?.("ordinary-primary-resource-graph-count-"+r.compared+"-ms-"+r.elapsedMs);}catch{}}}});
    if(!graph)return hold("ordinary-primary-resource-graph-held");
    if(graph.candidateSHA!==q.binding.sha)return hold("ordinary-primary-resource-graph-candidate-binding-held");
    if(graph.originalRefs!==authored.originalRefs)return hold("ordinary-primary-resource-graph-authored-ref-count-held");
    if(rows===targets&&Number.isSafeInteger(graph.candidateRefs)&&graph.candidateRefs>0&&graph.candidateRefs<=1024)cleanRefCount=graph.candidateRefs;
    return stage("ordinary-primary-resource-graph-current")?q:hold("ordinary-primary-resource-graph-current-held");};
  if(!stage('ordinary-primary-combined-omission'))return null;const clean=await omit(targets);if(!clean||!live())return null;
  if(!live()||!reviewedFixedBytes(clean.bytes)||await hash(clean.bytes)!==clean.binding.sha||!live())return null;
  const heights=sourceBoxes.map(b=>b.h),nominalSize=Math.min(...heights);
  // One exact independently bound isolated full PDF at a time. Keep its
  // immutable digest, not another whole-document clone per source line.
  const variants=createAdaptiveIsolatedVariantReader({count:targets.length,current:live,produce:async i=>{
   if(!stage('ordinary-primary-isolated-omission'))return null;
   const q=await omit([targets[i]]);return q&&live()&&await hash(q.bytes)===q.binding.sha&&live()?q.bytes:null;
  }});if(!variants)return null;
  if(!live())return null;const token=Object.freeze({});proofs.set(token,{current:live,clean:copyReviewedFixedBytes(clean.bytes),readIsolated:i=>variants.read(i),data:freeze({sourceSha:edition,cleanSha:clean.binding.sha,cleanRefCount,targetSha:targetSHA,target,primaryTargetSHA:mark.targetSHA,page,sourceScopes,protectedScopes,selectedItems:actualSelected,sourceShowGroups,sourceShowHashes,sourceOperatorCount,sourceShowOpCode:OPS.showText,sourceRasterOps,sourceRasterCount,baseStyle:stylePlan.baseStyle,styles:stylePlan.styles,nominalSize,sourceOnly:true,paintAuthority:false,physicalAcceptance:'held'})});return ordinaryAdaptivePrimarySourceCurrent(token)?token:null;
 }catch{return null;}finally{await task?.destroy().catch(()=>{});}
}

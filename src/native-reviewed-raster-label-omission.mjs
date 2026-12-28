// Exact original native label omission above a bound raster. This stage is
// source-only: the original image graph is preserved, not a claim that any
// portion of its actual pixels is available to paint. A subsequent independent
// displayed-frame proof must gate source glyph and target changed pixels.
import {boundedSourceSHA256 as sha} from './bounded-source-sha.mjs';
import {compactVerifiedEquipmentLabel} from './verified-equipment-lexical-labels.mjs';
import {readBundledNativeRasterLabelSource,captureNativeRasterLabelRetainedResourceIntent} from './native-reviewed-raster-label-source.mjs';
import {captureOrdinaryAdaptiveSourceBytes} from './native-ordinary-primary-adaptive-source.mjs';
import {reviewedFixedBytes,copyReviewedFixedBytes,equalReviewedFixedBytes} from './native-reviewed-fixed-bytes.mjs';
import {extractNativePdfPageText} from './native-page-text.mjs';
import {nativeItemOwnershipForPage,nativeSingleLineRawSourceMatches} from './native-item-ownership.mjs';
import {captureBoundedNativeLogicalOmissionTranscript,prepareAdaptiveUnderlinedDisplayBoundPageOmission,proveAdaptiveChunkedOmissionGraph,reviewedSingletonSelectedRawSHAs} from './pdf-native-scoped-omission.mjs';
import {atomicSourceProtectedGeometry,proveAtomicSelectedUnderlineMarks} from './pdf-native-atomic-removal-proof.mjs';
import {proveAdaptiveAuthoredShowFonts} from './native-adaptive-authored-font.mjs';
import {rasterBounds} from './pdf-image-bounds.mjs';
import {sourceGraphicInventory} from './source-graphic-inventory.mjs';
import {captureNativeVectorOpticalSelection,prepareNativeVectorRenderedSupport} from './native-vector-optical-protection.mjs';
import {proveNativeOriginalResourcePreservation} from './native-original-resource-preservation.mjs';
const tokens=new WeakMap(),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),normal=s=>typeof s==='string'?s.normalize('NFC').replace(/\s/gu,''):null;
const hash=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),v=>v.toString(16).padStart(2,'0')).join('');
const valid=q=>Array.isArray(q)&&q.length===4&&q.every(Number.isFinite)&&q[0]<q[2]&&q[1]<q[3];
const inside=(a,b,e=0)=>a[0]>=b[0]-e&&a[1]>=b[1]-e&&a[2]<=b[2]+e&&a[3]<=b[3]+e;
const overlaps=(a,b)=>Math.min(a[2],b[2])>Math.max(a[0],b[0])&&Math.min(a[3],b[3])>Math.max(a[1],b[1]);
const box=b=>[b.x,b.y-b.h*.22,b.x+b.w,b.y+b.h*.88];
// The original display list and PDF resource graph remain completely
// intact. PDF.js emits a clipping path as explicit clip/eoClip followed by
// constructPath(endPath). It paints no pixels of its own; a true stroke,
// fill, unknown or malformed command never borrows this exception.
export function nativeRasterLabelProtectedPaintRecords(records,list,OPS){
 try{
  if(!Array.isArray(records)||!Array.isArray(list?.fnArray)||!Array.isArray(list?.argsArray)||list.fnArray.length!==list.argsArray.length||!OPS||![OPS.constructPath,OPS.endPath,OPS.clip,OPS.eoClip].every(Number.isSafeInteger)||new Set([OPS.constructPath,OPS.endPath,OPS.clip,OPS.eoClip]).size!==4)return null;
  const kept=[];
  for(const r of records){
   if(!r||!['native','vector'].includes(r.kind)||!valid(r.scope)||!Number.isSafeInteger(r.index)||r.index<0)return null;
   if(r.kind==='native'){kept.push(r);continue;}
   const i=r.index,a=list.argsArray[i],bounds=a?.[2],path=a?.[1];
   const clipOnly=i>0&&i<list.fnArray.length&&list.fnArray[i]===OPS.constructPath&&a?.[0]===OPS.endPath&&[OPS.clip,OPS.eoClip].includes(list.fnArray[i-1])&&Array.isArray(path)&&path.length>0&&path.every(q=>q&&Number.isSafeInteger(q.length)&&q.length>0&&Array.from(q).every(Number.isFinite))&&bounds?.length===4&&Array.from(bounds).every(Number.isFinite);
   if(!clipOnly)kept.push(r);
  }
  return Object.freeze(kept);
 }catch{return null;}
}
// A true printed ASCII whitespace show may connect two contiguous selected
// native glyph runs. It is never selected or omitted. Numeric TJ advances
// remain in the original operator; ambiguous empty Unicode, non-space glyphs,
// missing metadata, unknown bounds or unrelated show order stay held.
function nativeRasterLabelBlankBridge(q,list,OPS,scope){
 try{
  if(!q?.eligible||typeof q.text!=='string'||!/^ +$/u.test(q.text)||!valid(q.bounds)||!inside(q.bounds,scope,.25)||!Number.isSafeInteger(q.i)||q.i<0||!Array.isArray(list?.fnArray)||!Array.isArray(list?.argsArray)||list.fnArray.length!==list.argsArray.length||!Number.isSafeInteger(OPS?.showText)||list.fnArray[q.i]!==OPS.showText)return false;
  const glyphs=list.argsArray[q.i]?.[0];
  return Array.isArray(glyphs)&&glyphs.length>0&&glyphs.some(g=>g?.unicode===' ')&&glyphs.every(g=>typeof g==='number'?Number.isFinite(g):g?.unicode===' '&&g.isSpace===true)&&glyphs.filter(g=>typeof g!=='number').map(g=>g.unicode).join('')===q.text;
 }catch{return false;}
}
// Pure candidate selection only. Text must be independently bound to the
// selected native item and actual raw show in the caller, not this function.
export function nativeRasterLabelShowIndices({source,scope,shows,list,OPS}={}){
 if(!valid(scope)||!Array.isArray(shows)||!shows.length||shows.length>192||!normal(source))return null;
 const expected=normal(source),matches=[];
 for(let i=0;i<shows.length;i++){
  let joined='',selected=[];
  for(let j=i;j<Math.min(i+24,shows.length);j++){
   const q=shows[j],text=normal(q?.text);
   if(!text){if(j===i||!nativeRasterLabelBlankBridge(q,list,OPS,scope))break;continue;}
   if(!q.eligible||!valid(q.bounds)||!inside(q.bounds,scope,.25)||!Number.isSafeInteger(q.i)||q.i<0)break;
   joined+=text;selected.push(q.i);
   if(joined===expected){matches.push(selected);break;}
   if(!expected.startsWith(joined))break;
  }
 }
 return matches.length===1&&new Set(matches[0]).size===matches[0].length?Object.freeze(matches[0]):null;
}
export async function prepareNativeRasterLabelOmission({token,doc,unit,source,open,OPS,current,onStage}={}){
 let task,validLease=true,live=()=>false;
 const hold=s=>{try{onStage?.(s);}catch{}return null;};
 const stage=s=>{try{if(!live())return false;try{onStage?.(s);}catch{}return live()===true;}catch{return validLease=false;}};
 try{
  const bytes=captureOrdinaryAdaptiveSourceBytes(source),sealed=bytes?.read();
  if(!sealed||sealed.length<14||sealed.length>8*1024*1024||typeof open!=='function'||!OPS||typeof current!=='function'||!bytes.current())return hold('native-raster-label-input-held');
  const exact=readBundledNativeRasterLabelSource(token,{doc,unit});if(!exact||!bytes.current())return hold('native-raster-label-role-token-held');
  const {page,ordinal,source:original,target,owner}=exact,edition=doc.fileDigest,section=exact.section,scope=box(unit.boxes[0]);
  const structural=()=>bytes.current()&&readBundledNativeRasterLabelSource(token,{doc,unit})===exact&&bytes.current()&&same(box(unit.boxes[0]),scope);
  live=()=>{try{return validLease=validLease&&structural()&&current()===true&&structural();}catch{return validLease=false;}};
  if(!valid(scope)||!live()||await hash(sealed)!==edition||!live()||!stage('native-raster-label-source-current'))return null;
  task=open(copyReviewedFixedBytes(sealed),{disableFontFace:true,fontExtraProperties:true});const pdf=await task.promise;
  if(!live()||pdf.numPages!==doc.sections.length)return null;
  const pg=await pdf.getPage(page),raw=await pg.getTextContent(),list=await pg.getOperatorList(),view=pg.getViewport({scale:1});
  const ex=await extractNativePdfPageText({pg,raw,view,p:page,OPS}),independent=ex.section,proof=nativeItemOwnershipForPage(independent)?.rows[ordinal],other=independent?.units[ordinal];
  if(!live()||pg.rotate!==0||!same(view.viewBox,section.view.viewBox)||!inside(scope,view.viewBox)||!other||other.boxes.length!==1||proof?.sourceSHA!==owner.sourceSHA||proof?.geometrySHA!==owner.geometrySHA||
   !same(proof.indices,owner.indices)||!same(box(other.boxes[0]),scope)||!nativeSingleLineRawSourceMatches(doc,page,ordinal,raw.items))return hold('native-raster-label-original-owner-held');
  if(!stage('native-raster-label-original-owner-current'))return null;
  const selected=new Set(owner.indices),allProtected=atomicSourceProtectedGeometry(raw,selected,list,view.viewBox,OPS,{fillGeometry:true,records:true}),nativeProtected=nativeRasterLabelProtectedPaintRecords(allProtected,list,OPS),paints=[],rasters=rasterBounds(list,OPS,{onRasterPaint:r=>paints.push(r)}),annotations=await pg.getAnnotations({intent:'any'});
  const inventory=sourceGraphicInventory(list,OPS,rasters,paints,Array.isArray(annotations)?annotations.length:null);
  // Only the raster inventory may geometrically overlap this source label.
  // Native and actual vector-paint owners/annotations remain wholly protected.
  // Exact nonpainting clip/endPath geometry alone is not a paint footprint;
  // its full original operation and resource graph are retained. Resource
  // preservation below does NOT authorize a target to cover raster detail.
  if(!live()||!nativeProtected||nativeProtected.some(r=>!valid(r.scope)||r.kind==='native'&&overlaps(r.scope,scope))||!Array.isArray(annotations)||annotations.length||
   inventory.unboundRaster!==false||inventory.rasterCount!==rasters.length||rasters.some(r=>!valid(r))||!rasters.some(r=>overlaps(r,scope)))return hold('native-raster-label-protected-geometry-held');
  // No overlapping true vector is discarded or deemed a writable scope.
  // This exact source-only plan is mandatory for the separate physical
  // comparison of original, numeric-clean and actual optical target.
  const allVectors=nativeProtected.filter(r=>r.kind==='vector'),overlappingVectors=allVectors.filter(r=>overlaps(r.scope,scope)),vectorIndices=overlappingVectors.map(r=>r.index);
  const vectorPlan=vectorIndices.length?captureNativeVectorOpticalSelection({list,OPS,view:view.viewBox,indices:vectorIndices,current:live}):null;
  if(vectorIndices.length&&!vectorPlan)return hold('native-raster-label-protected-geometry-held');
  const trace=captureBoundedNativeLogicalOmissionTranscript(pg,list,OPS),indices=nativeRasterLabelShowIndices({source:original,scope,shows:trace?.out,list,OPS});
  if(!indices||normal(owner.indices.map(i=>raw.items[i].str).join(''))!==normal(original))return hold('native-raster-label-show-selection-held');
  const marks=proveAtomicSelectedUnderlineMarks({list,OPS,trace,selectedShows:[...indices],view:view.viewBox});
  if(!marks||marks.length)return hold('native-raster-label-source-decoration-held');
  const retainedRasterLabelIntent=captureNativeRasterLabelRetainedResourceIntent(token,{doc,unit});if(!retainedRasterLabelIntent||!live())return null;
  const authored=await proveAdaptiveAuthoredShowFonts({source:sealed,sourceSha:edition,pageNumber:page,page:pg,list,OPS,indices:[...indices],adaptiveDecorationResources:true,retainedRasterLabelIntent,current:live,onStage:s=>{
   if(['authored-font-operator-snapshot-held','authored-font-selected-show-state-held','authored-font-resource-witness-held','authored-font-raw-show-order-held','authored-font-selected-show-size-held','authored-font-renderer-facts-missing','authored-font-resource-face-held','authored-font-role-current'].includes(s))stage('native-raster-label-'+s);
  }});
  if(!authored||authored.sourceSha!==edition||authored.pageNumber!==page||authored.sourceOnly!==true||authored.paintAuthority!==false||!Number.isSafeInteger(authored.originalRefs)||authored.originalRefs<1||authored.originalRefs>1024||
   !authored.retainedRasterLabelResourceClosure||authored.roles?.length!==indices.length||!live())return hold('native-raster-label-source-style-held');
  const aliases=new Set(owner.indices.map(i=>raw.items[i].fontName)),roles=authored.roles;
  if(roles.some((r,i)=>r.index!==indices[i]||!aliases.has(r.renderedFont)||r.text!==trace.out.find(q=>q.i===r.index)?.text||r.ink!=='#000000'||r.bold!==false||r.italic!==false)||new Set(roles.map(r=>r.renderedFont)).size!==aliases.size)return hold('native-raster-label-source-style-role-held');
  const showHashes=reviewedSingletonSelectedRawSHAs(list,OPS,[indices]),operatorCount=list.fnArray.length;
  if(!showHashes||!Number.isSafeInteger(operatorCount)||operatorCount<1||operatorCount>6000||!stage('native-raster-label-source-show-current'))return hold('native-raster-label-show-hash-held');
  const protectedNative=Object.freeze(nativeProtected.filter(r=>!overlappingVectors.includes(r)).map(r=>Object.freeze(r.scope.slice()))),allVectorScopes=Object.freeze(allVectors.map(r=>Object.freeze(r.scope.slice()))),rasterScopes=Object.freeze(rasters.map(r=>Object.freeze(r.slice())));
  const rawItems=[];for(const [i,r] of raw.items.entries()){if(typeof r.str!=='string'||!r.str.trim())continue;rawItems.push({raw:i,item:[r.str,r.transform.slice(),r.width,r.height],index:rawItems.length});}
  const selectedItems=Object.freeze(rawItems.filter(r=>selected.has(r.raw)).map(({index,item})=>Object.freeze({index,item:Object.freeze([item[0],Object.freeze(item[1]),item[2],item[3]])})));
  const sourceRasterOps=Object.freeze(Object.fromEntries(['save','restore','transform','paintFormXObjectBegin','paintFormXObjectEnd','paintImageXObject','paintInlineImageXObject','paintImageMaskXObject','paintImageXObjectRepeat','paintInlineImageXObjectGroup','paintImageMaskXObjectGroup','paintImageMaskXObjectRepeat'].map(k=>[k,OPS[k]])));
  if(selectedItems.length!==selected.size||Object.values(sourceRasterOps).some(v=>!Number.isSafeInteger(v))||!live())return null;
  const sourceAnchorSha=sha(JSON.stringify(['native-raster-label-v1',edition,page,ordinal,owner.sourceSHA,owner.geometrySHA,owner.indices,owner.lineItemSHAs,indices,showHashes]));
  if(!sourceAnchorSha)return null;
  // Only the existing exact ordinary equipment noun compact policy is valid
  // here. Keep the independently re-proved complete canonical label and its
  // hash alongside the actual displayed target. No generic English stripping.
  const compact=exact.role==='wafer-workpiece-noun'?compactVerifiedEquipmentLabel(original,target,section.units.map(u=>u.text)):null;
  const display=compact??target,displaySHA=sha(display);if(!displaySHA||!live())return null;
  await task.destroy();task=null;if(!live())return null;
  const chunked=authored.originalRefs>512;
  const omission=await prepareAdaptiveUnderlinedDisplayBoundPageOmission({source:sealed,sourceSha:edition,pageNumber:page,displayRotation:0,targets:[{scope,original}],marks:[],open,OPS,current:live,retainedRasterLabelIntent,...(chunked?{retainedExpectedOriginalRefs:authored.originalRefs}:{}),onStage:s=>{
   if(['source-resource','raw-slot-budget','native-transcript-unavailable','preexisting-render-mode','scope-outside-page','raw-native-slot-count','source-glyph-group','source-neighbor-in-scope','search-source-offset','selected-raw-source','adaptive-owned-underline-source-held','raw-slot-probe-unbound','selected-raw-probe','native-readback-drift','adaptive-owned-underline-readback-held','native-omission-proved'].includes(s))stage('native-raster-label-numeric-'+s);
  }});
  if(!omission||omission.binding.retainedRasterLabelResourceClosure!==authored.retainedRasterLabelResourceClosure||!live()||!reviewedFixedBytes(omission.bytes)||omission.binding.sourceSha!==edition||omission.binding.pageNumber!==page||!same(omission.binding.scopes,[scope])||await hash(omission.bytes)!==omission.binding.sha||!live())return hold('native-raster-label-numeric-omission-held');
  if(!stage(chunked?'native-raster-label-chunked-graph-enter':'native-raster-label-direct-graph-enter'))return null;
  const graph=await (chunked?proveAdaptiveChunkedOmissionGraph:proveNativeOriginalResourcePreservation)({omission,source:sealed,sourceSha:edition,candidate:omission.bytes,selectedPage:page,current:live,...(chunked?{retainedRasterLabelIntent,onRefusal:r=>{if(r&&['input','original-witness','source-current','source-digest','inventory','content-closure','original-object-changed','chunk-coverage','candidate-coverage','trailer','deadline','graph-exception'].includes(r.reason))stage('native-raster-label-chunked-graph-'+r.reason);}}:{})});
  if(chunked&&graph&&(!Array.isArray(graph.chunks)||graph.chunks.length!==2||graph.chunks[0]?.count!==512||graph.chunks[1]?.count!==authored.originalRefs-512||graph.chunks[0]?.start!==0||graph.chunks[1]?.start!==512||graph.candidateRefs>1024||graph.metadataPreserved!==true))return hold('native-raster-label-graphic-graph-held');
  if(!graph||graph.originalRefs!==authored.originalRefs||graph.candidateSHA!==omission.binding.sha||!live()||!stage('native-raster-label-graphic-graph-current'))return hold('native-raster-label-graphic-graph-held');
  const clean=copyReviewedFixedBytes(omission.bytes),out=Object.freeze({});
  if(graph.originalObjectsPreserved!==true||graph.originalResourcesPreserved!==true||graph.nonselectedPagesPreserved!==true||!graph.originalGraphSHA||!live())return null;
  const cleanRefCount=Number.isSafeInteger(graph.candidateRefs)&&graph.candidateRefs>0&&graph.candidateRefs<=1024?graph.candidateRefs:null;
  tokens.set(out,{doc,unit,live,clean,source:sealed,vectorPlan,vectorCount:vectorIndices.length,allVectorScopes,data:Object.freeze({page,ordinal,sourceSHA:exact.sourceSHA,targetSHA:exact.targetSHA,target,displayTarget:display,displayTargetSHA:displaySHA,typedLabelRole:exact.role,sourceAnchorSha,cleanSHA:graph.candidateSHA,cleanRefCount,sourceSHAEdition:edition,graphicGraphSHA:graph.originalGraphSHA,scope:Object.freeze(scope),protectedNative,rasterScopes,selectedItems,sourceRasterOps,sourceRasterCount:rasters.length,sourceShows:indices,sourceShowHashes:Object.freeze(showHashes.map(g=>Object.freeze(g.slice()))),sourceShowOpCode:OPS.showText,sourceDisplayDependencyOpCode:OPS.dependency,sourceOperatorCount:operatorCount,nominalSize:unit.boxes[0].h,sourceOnly:true,paintAuthority:false,automaticStore:false,physicalAcceptance:'held'})});
  return live()?out:null;
 }catch{return null;}finally{await task?.destroy().catch(()=>{});}
}
export function readNativeRasterLabelOmission(token,{doc,unit}={}){
 const p=tokens.get(token);if(!p||p.doc!==doc||p.unit!==unit||p.vectorCount||!p.live())return null;
 try{const clean=copyReviewedFixedBytes(p.clean);return p.live()?Object.freeze({...p.data,clean,current:p.live}):null;}catch{return null;}
}

// Adapter for the existing full exact optical Preview proof. The protected
// native/vector geometry stays protected; the independently preserved
// raster underlay may only receive ink where the optical vacancy test proves
// the actual original+clean backing. Never expose the ordinary Save brand.
// Distinct fixed byte stores and exact literal equality across independent
// typed/retained reader current callbacks. No identity shortcut or paint grant.
export function bindTypedVectorSourceAlias({typedSource,carrierSource,typedCurrent,carrierCurrent}={}){
 try{
  if(typeof typedCurrent!=='function'||typeof carrierCurrent!=='function'||!reviewedFixedBytes(typedSource)||!reviewedFixedBytes(carrierSource)||typedSource===carrierSource||typedSource.buffer===carrierSource.buffer||!equalReviewedFixedBytes(typedSource,carrierSource))return null;
  const bytes=copyReviewedFixedBytes(typedSource);let valid=true;
  const fixed=()=>{try{return valid=valid&&equalReviewedFixedBytes(typedSource,bytes)&&equalReviewedFixedBytes(carrierSource,bytes);}catch{return valid=false;}};
  const current=()=>{try{return valid=valid&&fixed()&&typedCurrent()===true&&fixed()&&carrierCurrent()===true&&fixed();}catch{return valid=false;}};
  return current()?current:null;
 }catch{return null;}
}
export function readNativeRasterLabelAdaptiveSource(token,{doc,unit}={}){
 try{
  const p=tokens.get(token);if(!p||p.doc!==doc||p.unit!==unit||!p.live())return null;
  const d=p.data,cleanPdf=copyReviewedFixedBytes(p.clean);
  const readIsolatedClean=async i=>i===0&&p.live()?copyReviewedFixedBytes(p.clean):null;
  const readVectorSupport=p.vectorCount?async ({expectedOriginal,expectedClean,open,createCanvas,scale,current,signal,onRefusal,borrowSource,borrowOriginal})=>{
   if(!p.live())return null;
   if(borrowSource!==undefined||borrowOriginal!==undefined){
    if(typeof current!=='function'||typeof borrowOriginal!=='function')return null;
    const aliasCurrent=bindTypedVectorSourceAlias({typedSource:p.source,carrierSource:borrowSource,typedCurrent:p.live,carrierCurrent:current});
    if(!aliasCurrent)return null;
    return prepareNativeVectorRenderedSupport({plan:p.vectorPlan,source:borrowSource,cleanPdf:p.clean,sourceSha:d.sourceSHAEdition,cleanSha:d.cleanSHA,pageNumber:d.page,expectedOriginal,expectedClean,open,createCanvas,scale,current:aliasCurrent,signal,onRefusal,borrowOriginal,borrowSourceCurrent:current});
   }
   return prepareNativeVectorRenderedSupport({plan:p.vectorPlan,source:p.source,cleanPdf:p.clean,sourceSha:d.sourceSHAEdition,cleanSha:d.cleanSHA,pageNumber:d.page,expectedOriginal,expectedClean,open,createCanvas,scale,current:()=>p.live()&&current()===true&&p.live(),signal,onRefusal});
  }:null;
  const data=Object.freeze({sourceSha:d.sourceSHAEdition,sourceRowSha:d.sourceSHA,sourceOrdinal:d.ordinal,sourceAnchorSha:d.sourceAnchorSha,ownerRole:'reviewed-native-raster-label-v1',typedLabelRole:d.typedLabelRole,
   canonicalTarget:d.target,canonicalTargetSha:d.targetSHA,target:d.displayTarget,targetSha:d.displayTargetSHA,page:d.page,cleanSha:d.cleanSHA,cleanRefCount:d.cleanRefCount,cleanPdf,graphicGraphSHA:d.graphicGraphSHA,
   sourceScopes:Object.freeze([d.scope]),protectedScopes:d.protectedNative,vectorCount:p.vectorCount,allVectorScopes:p.allVectorScopes,readVectorSupport,rasterScopes:d.rasterScopes,selectedItems:d.selectedItems,sourceRasterOps:d.sourceRasterOps,sourceRasterCount:d.sourceRasterCount,
   sourceShowGroups:Object.freeze([d.sourceShows]),sourceShowHashes:d.sourceShowHashes,sourceShowOpCode:d.sourceShowOpCode,sourceDisplayDependencyOpCode:d.sourceDisplayDependencyOpCode,sourceOperatorCount:d.sourceOperatorCount,
   baseStyle:Object.freeze({ink:'#000000',bold:false,italic:false}),styles:Object.freeze([]),nominalSize:d.nominalSize,isolatedCount:1,readIsolatedClean,current:p.live,sourceOnly:true,paintAuthority:false,physicalAcceptance:'held'});
  return p.live()?data:null;
 }catch{return null;}
}

export function nativeRasterLabelOmissionCurrent(token,{doc,unit}={}){const p=tokens.get(token);return !!p&&p.doc===doc&&p.unit===unit&&p.live()===true;}

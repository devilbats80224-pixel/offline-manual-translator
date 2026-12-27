// Whole paragraph source-only candidate: no translated member slicing, no
// placement/Save/semantic or memory authority. Re-open immutable original
// bytes and prove every selected source line through existing native omission.
import {nativeSemanticGroupCurrent,nativeSemanticGroupsForPage,reviewedNativeSingletonGroupsForPage,reviewedNativeCompleteGroupTarget} from './source-semantic-group.mjs';
import {extractNativePdfPageText} from './native-page-text.mjs';
import {bindNativeItemOwnershipDocument,nativeItemOwnershipForDocument} from './native-item-ownership.mjs';
import {preparePublicReconstructedBodyReading,readPublicReconstructedBodyReading,publicReviewedNativeSingletonRows} from './public-reconstructed-body-reading.mjs';
import {prepareDisplayBoundPageOmission,prepareReviewedNativeSingletonSourceOmission,prepareReviewedCompleteGroupSourceOmission,captureBoundedNativeLogicalStyleTranscript,reviewedSingletonSelectedRawSHAs} from './pdf-native-scoped-omission.mjs';
import {proveDisjointNativeIccRasterSource} from './native-disjoint-icc-raster-source.mjs';
import {proveNativeOriginalResourcePreservation} from './native-original-resource-preservation.mjs';
import {atomicSourceProtectedGeometry} from './pdf-native-atomic-removal-proof.mjs';
import {pdfWrapAtoms} from './layout-report.mjs';
import {reviewedEquipmentEmphasisRanges} from './pdf-contextual-emphasis.mjs';
import {adjacentOperatorSnapshot} from './rotated-native-frame.mjs';
import {boundedSourceSHA256} from './bounded-source-sha.mjs';
const sha=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),x=>x.toString(16).padStart(2,'0')).join('');
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const bytes=v=>v instanceof Uint8Array&&Object.getPrototypeOf(v)===Uint8Array.prototype&&ArrayBuffer.isView(v)&&!['length','byteLength','byteOffset','buffer','slice','constructor'].some(k=>Object.hasOwn(v,k));
// Exact fixed-buffer fast path. Returning null asks the existing caller to
// retain its own scalar guard for unaligned/exotic storage. No native source
// authority is inferred from equality, and no byte or tail is skipped.
const typedBytes=Object.getPrototypeOf(Uint8Array.prototype);
const byteOffsetOf=Object.getOwnPropertyDescriptor(typedBytes,'byteOffset').get,byteLengthOf=Object.getOwnPropertyDescriptor(typedBytes,'byteLength').get,bufferOf=Object.getOwnPropertyDescriptor(typedBytes,'buffer').get;
const resizableOf=Object.getOwnPropertyDescriptor(ArrayBuffer.prototype,'resizable')?.get;
export function fastExactPhysicalSourceBytesEqual(a,b){
 try{
  if(!bytes(a)||!bytes(b)||!resizableOf)return null;
  const ab=bufferOf.call(a),bb=bufferOf.call(b),ao=byteOffsetOf.call(a),bo=byteOffsetOf.call(b),n=byteLengthOf.call(a);
  if(Object.getPrototypeOf(ab)!==ArrayBuffer.prototype||Object.getPrototypeOf(bb)!==ArrayBuffer.prototype||resizableOf.call(ab)!==false||resizableOf.call(bb)!==false||ao%4||bo%4||n!==a.length||byteLengthOf.call(b)!==b.length)return null;
  if(n!==b.length)return false;
  const count=Math.floor(n/4),aw=new Uint32Array(ab,ao,count),bw=new Uint32Array(bb,bo,count);let i=0;
  for(;i+8<=count;i+=8)if(((aw[i]^bw[i])|(aw[i+1]^bw[i+1])|(aw[i+2]^bw[i+2])|(aw[i+3]^bw[i+3])|(aw[i+4]^bw[i+4])|(aw[i+5]^bw[i+5])|(aw[i+6]^bw[i+6])|(aw[i+7]^bw[i+7]))!==0)return false;
  for(;i<count;i++)if(aw[i]!==bw[i])return false;
  for(let j=count*4;j<n;j++)if(a[j]!==b[j])return false;
  return true;
 }catch{return null;}
}
const eqBytes=(v,w)=>bytes(v)&&bytes(w)&&v.length===w.length&&(fastExactPhysicalSourceBytesEqual(v,w)??Uint8Array.prototype.every.call(w,(n,i)=>n===v[i]));
const finite=n=>typeof n==='number'&&Number.isFinite(n),box=q=>Array.isArray(q)&&q.length===4&&q.every(finite)&&q[0]<q[2]&&q[1]<q[3];
const inside=(a,b)=>a[0]>=b[0]&&a[1]>=b[1]&&a[2]<=b[2]&&a[3]<=b[3];
const overlap=(a,b)=>Math.min(a[2],b[2])>Math.max(a[0],b[0])&&Math.min(a[3],b[3])>Math.max(a[1],b[1]);
const scope=b=>[b.x,b.y-b.h*.22,b.x+b.w,b.y+b.h*.88];
const freeze=x=>{if(x&&typeof x==='object'&&!ArrayBuffer.isView(x)){for(const v of Object.values(x))freeze(v);Object.freeze(x);}return x;};
function paragraphShape(doc,group,independentSource=false){
 const singleton=group?.role==='native-reviewed-singleton';
 const complete=group?.role==='native-reviewed-complete-reading';
 if(!singleton&&!complete&&group?.role!=='native-continued-paragraph'||group.sourceProvenance!=='native-item-bound'||!independentSource&&!nativeSemanticGroupCurrent(group,doc))return null;
 const page=group.members[0].page,ordinals=group.members.map(m=>m.ordinal);
 if(page<1||page>24||ordinals.length<(singleton?1:2)||ordinals.length>(singleton?1:4)||group.members.some(m=>m.page!==page)||ordinals.some((o,i)=>i>0&&o!==ordinals[i-1]+1))return null;
 const section=doc.sections[page-1],owners=nativeItemOwnershipForDocument(doc,page)?.rows;
 const rows=ordinals.map(i=>{
  const u=section.units[i],r=owners?.[i];
  if(!u||r?.role!=='native-extraction-source-items-only'||u.text!==u.orig||r.lineItemSHAs.length!==u.boxes.length||!r.indices.length)return null;
  return {ordinal:i,source:u.text,sourceSHA:r.sourceSHA,geometrySHA:r.geometrySHA,indices:r.indices.slice(),lines:u.boxes.map(b=>({source:b.text,x:b.x,y:b.y,w:b.w,h:b.h}))};
 });
 if(rows.some(r=>!r)||rows.map(r=>r.source).join(' ')!==group.source)return null;
 const lines=rows.flatMap(r=>r.lines),selected=rows.flatMap(r=>r.indices),scopes=lines.map(scope),view=section.view.viewBox;
 if(lines.length<(singleton?1:2)||lines.length>24||!box(view)||selected.some((n,i)=>i>0&&n<=selected[i-1])||lines.some(l=>typeof l.source!=='string'||!l.source.trim()||l.source.length>300||l.h<8||l.h>18)||
    scopes.some((q,i)=>!box(q)||!inside(q,view)||scopes.some((r,j)=>i!==j&&overlap(q,r))))return null;
 // lineItemSHAs include PDF.js process-local font ids. Each source owner
 // independently verifies them in its own extraction. Cross-task comparison
 // binds original index, native source, exact geometry and source text, not
 // a transient renderer id.
 return {page,ordinals,rows,lines,scopes,selected,view:view.slice(),source:group.source};
}
const plans=new WeakMap();
export function nativeParagraphPhysicalSourceCurrent(plan){
 const r=plans.get(plan);if(!r||!r.valid)return false;
 try{return r.valid=Boolean(r.current()&&eqBytes(plan.omitted.bytes,r.output));}
 catch{return r.valid=false;}
}
export async function prepareNativeParagraphPhysicalSource({source,sourceSha,doc,group,open,OPS,signal}={}){
 let task;
 try{
  if(signal?.aborted||!bytes(source)||source.length<1||source.length>8*1024*1024||sourceSha!==doc?.fileDigest||!(/^[a-f0-9]{64}$/u.test(sourceSha))||typeof open!=='function'||!OPS)return null;
  const complete=group?.role==='native-reviewed-complete-reading';
  const prior=complete?reviewedNativeCompleteGroupTarget(group,doc):null;
  const shape=paragraphShape(doc,group);if(!shape||complete&&!prior?.current())return null;
  const sealed=source.slice(),current=()=>!signal?.aborted&&doc.fileDigest===sourceSha&&eqBytes(source,sealed)&&same(paragraphShape(doc,group),shape)&&(!complete||prior.current()&&shape.ordinals.every(i=>doc.sections[shape.page-1].units[i].tr===null));
  if(await sha(sealed)!==sourceSha||!current())return null;
  task=open(sealed.slice());const pdf=await task.promise;if(!current()||pdf.numPages!==doc.sections.length||pdf.numPages>24)return null;
  const page=await pdf.getPage(shape.page);if(!current()||page.rotate!==0||!same(page.view,shape.view)||!same(await page.getAnnotations({intent:'any'}),[])||!current())return null;
  const raw=await page.getTextContent(),list=await page.getOperatorList();if(!current())return null;
  const {section}=await extractNativePdfPageText({pg:page,raw,view:page.getViewport({scale:1}),p:shape.page,OPS});if(!current())return null;
  const sections=Array.from({length:pdf.numPages},(_,i)=>({p:i+1,units:[]}));sections[shape.page-1]=section;
  const original={fileDigest:sourceSha,sections,renderComparison:true,nativeSourceItemAt:bindNativeItemOwnershipDocument(sections,sourceSha)};
  const singleton=group.role==='native-reviewed-singleton';
  let sourceGroups;
  if(singleton){
   const pins=publicReviewedNativeSingletonRows.filter(p=>p.edition===sourceSha&&p.page===shape.page&&p.ordinal===shape.ordinals[0]);if(pins.length!==1)return null;
   const pin=pins[0],token=await preparePublicReconstructedBodyReading({source:sealed,edition:sourceSha,pageCount:pdf.numPages,raw,section,sections});if(!token||!current())return null;
   original.publicReconstructedBodyReadingAt=p=>p===shape.page?readPublicReconstructedBodyReading(token):null;
   sourceGroups=reviewedNativeSingletonGroupsForPage(original,shape.page-1,{profile:pin.profile,scope:pin.scope});
  }else if(!complete)sourceGroups=nativeSemanticGroupsForPage(original,shape.page-1);
  const members=complete?[]:sourceGroups.filter(g=>g.role===group.role&&same(g.members,group.members));
  if(complete?!prior.current()||!same(paragraphShape(original,group,true),shape):members.length!==1||!same(paragraphShape(original,members[0]),shape))return null;
  const rasterNames=['paintImageXObject','paintInlineImageXObject','paintImageMaskXObject','paintSolidColorImageMask','paintImageXObjectRepeat','paintInlineImageXObjectGroup','paintImageMaskXObjectGroup','paintImageMaskXObjectRepeat'];
  const raster=new Set(rasterNames.map(n=>OPS[n]).filter(Number.isInteger));
  const hasRaster=list.fnArray.some(n=>raster.has(n));
  // Native source only. Raster-bearing pages cannot borrow the generic
  // paragraph proof; a dedicated direct RGB ICC/disabled-overprint closure
  // must establish exact disjoint source geometry before omission.
  const rasterProof=hasRaster&&singleton?await proveDisjointNativeIccRasterSource({source:sealed,sourceSha,pageNumber:shape.page,list,OPS,view:shape.view,scopes:shape.scopes,current}):null;
  if(hasRaster&&!rasterProof||!current())return null;
  const nativeProtected=atomicSourceProtectedGeometry(raw,new Set(shape.selected),list,shape.view,OPS);
  if(!nativeProtected||!current())return null;
  const protectedSource=[...nativeProtected,...(rasterProof?.protectedRaster??[])];
  const targets=freeze(shape.lines.map((b,i)=>({scope:shape.scopes[i].slice(),original:b.source})));
  if((singleton||complete)&&shape.scopes.some(q=>protectedSource.some(r=>overlap(q,r))))return null;
  const args={source:sealed.slice(),sourceSha,open,OPS,pageNumber:shape.page,targets,displayRotation:0};
  const omitted=singleton?await prepareReviewedNativeSingletonSourceOmission({...args,doc:original,group:members[0]}):complete?await prepareReviewedCompleteGroupSourceOmission({...args,doc,group}):await prepareDisplayBoundPageOmission(args);
  if(!current()||!omitted||omitted.binding.sourceSha!==sourceSha||omitted.binding.pageNumber!==shape.page||!same(omitted.binding.scopes,shape.scopes)||
     !Number.isSafeInteger(omitted.binding.operators)||omitted.binding.operators<shape.lines.length||await sha(omitted.bytes)!==omitted.binding.sha||!current())return null;
  if(rasterProof||complete){const graph=await proveNativeOriginalResourcePreservation({source:sealed,sourceSha,candidate:omitted.bytes,selectedPage:shape.page,current});if(graph?.candidateSHA!==omitted.binding.sha||!current())return null;}
  await task.destroy();task=null;if(!current())return null;
  const protectedConflicts=shape.scopes.flatMap((q,i)=>protectedSource.some(r=>overlap(q,r))?[i]:[]);
  const plan=freeze({edition:sourceSha,page:shape.page,members:shape.ordinals.slice(),lines:shape.lines.map(b=>({x:b.x,y:b.y,w:b.w,h:b.h})),
   scopes:shape.scopes,protectedSource,protectedConflicts,...(rasterProof?{rasterProof}:{}),rawItemCount:shape.selected.length,rawIndices:shape.selected.slice(),omitted,sourceOnly:true,paintAuthority:false,semanticAcceptance:'unknown',physicalAcceptance:'held'});
  plans.set(plan,{current,output:omitted.bytes.slice(),valid:true,...(complete?{prior,group,doc}: {})});return nativeParagraphPhysicalSourceCurrent(plan)?plan:null;
 }catch{return null;}finally{await task?.destroy().catch(()=>{});}
}
// Source-only complete-group emphasis proof; no authenticated serif glyph
// face is granted here. Replay the exact selected operators from original
// bytes and bind every actual bold span to one ordered approved target range.
export function reviewedNativeEmphasisBoundary(left,right,lineHeight){
 try{
  if(!left||!right||typeof left.text!=='string'||typeof right.text!=='string'||!left.text||!right.text||!box(left.bounds)||!box(right.bounds)||!finite(lineHeight)||lineHeight<8||lineHeight>18||Math.abs(left.bounds[1]-right.bounds[1])>.25||Math.abs(left.bounds[3]-right.bounds[3])>.25)return false;
  const gap=right.bounds[0]-left.bounds[2];if(gap<-.25)return false;
  // For two word glyph edges, only a measured native spacing boundary
  // suffices. Merely changing font/style does not create a word boundary.
  return !/[\p{L}\p{N}_-]$/u.test(left.text)||!/^[\p{L}\p{N}_-]/u.test(right.text)||gap>=lineHeight*.22;
 }catch{return false;}
}
const groupEmphasisPlans=new WeakMap();
export function reviewedCompleteGroupEmphasisCurrent(token){
 const record=groupEmphasisPlans.get(token);if(!record||!record.valid)return false;
 try{return record.valid=record.current()===true;}catch{return record.valid=false;}
}
export async function prepareReviewedCompleteGroupEmphasis({plan,source,open,OPS,signal}={}){
 let task;
 try{
  const p=plans.get(plan),prior=p?.prior,groups=plan?.omitted?.binding?.selectedOperatorGroups;
  if(!prior?.current()||!nativeParagraphPhysicalSourceCurrent(plan)||plan.omitted.binding.reviewedCompleteGroup!==true||plan.protectedConflicts.length||!bytes(source)||typeof open!=='function'||!OPS||signal?.aborted||!Array.isArray(groups)||groups.length!==plan.lines.length||groups.some(g=>!g.length)||new Set(groups.flat()).size!==plan.omitted.binding.operators)return null;
  const sealed=source.slice(),target=prior.text,current=()=>!signal?.aborted&&nativeParagraphPhysicalSourceCurrent(plan)&&prior.current()&&prior.text===target&&eqBytes(source,sealed);
  if(await sha(sealed)!==plan.edition||!current())return null;
  task=open(sealed.slice(),{disableFontFace:true,fontExtraProperties:true});const pdf=await task.promise,page=await pdf.getPage(plan.page),list=await page.getOperatorList(),snapshot=adjacentOperatorSnapshot(list);
  if(!current()||page.rotate!==0||!snapshot||!same(reviewedSingletonSelectedRawSHAs(snapshot.list,OPS,groups),plan.omitted.binding.selectedRawSHAs))return null;
  const transcript=captureBoundedNativeLogicalStyleTranscript(page,snapshot.list,OPS);
  if(!transcript||transcript.modes.length||adjacentOperatorSnapshot(list)?.seal!==snapshot.seal)return null;
  const spans=[],styles=[];
  for(let line=0;line<groups.length;line++){
   const rows=groups[line].map(i=>transcript.out.find(r=>r.i===i)),q=plan.scopes[line];let bold=null;
   for(let i=0;i<rows.length;i++){const r=rows[i];
    if(!r?.eligible||typeof r.text!=='string'||r.style?.ink!=='#000000'||typeof r.style.bold!=='boolean'||r.style.italic!==false||typeof r.style.font!=='string'||!r.bounds||r.bounds[0]<q[0]-.25||r.bounds[1]<q[1]-.25||r.bounds[2]>q[2]+.25||r.bounds[3]>q[3]+.25)return null;
    styles.push([r.i,r.style.font,r.style.bold,r.style.italic,r.style.ink]);
    if(r.style.bold){if(!bold&&i>0&&!reviewedNativeEmphasisBoundary(rows[i-1],r,plan.lines[line].h))return null;bold??={line,ops:[],source:''};bold.ops.push(r.i);bold.source+=r.text;}
    else if(bold){if(!reviewedNativeEmphasisBoundary(rows[i-1],r,plan.lines[line].h))return null;spans.push(bold);bold=null;}
   }
   if(bold)spans.push(bold);
  }
  if(styles.length!==plan.omitted.binding.operators||!spans.length||!styles.some(r=>r[2]===false))return null;
  const ranges=reviewedEquipmentEmphasisRanges(p.group.source,target,spans.map(r=>r.source));if(!ranges||ranges.length!==spans.length)return null;
  const segments=[];let at=0;for(const r of ranges){if(r.start>at)segments.push({start:at,end:r.start,bold:false});segments.push({...r,bold:true});at=r.end;}if(at<target.length)segments.push({start:at,end:target.length,bold:false});
  const segmentsWithHashes=segments.map(r=>({...r,sha:boundedSourceSHA256(target.slice(r.start,r.end))})),mapped=spans.map((r,i)=>({line:r.line,ops:r.ops,sourceSHA:boundedSourceSHA256(r.source),targetSHA:boundedSourceSHA256(target.slice(ranges[i].start,ranges[i].end)),...ranges[i]}));
  if(segmentsWithHashes.some(r=>!r.sha)||mapped.some(r=>!r.sourceSHA||!r.targetSHA)||segments.map(r=>target.slice(r.start,r.end)).join('')!==target||!current()||adjacentOperatorSnapshot(list)?.seal!==snapshot.seal)return null;
  await task.destroy();task=null;if(!current())return null;
  const token=freeze({edition:plan.edition,page:plan.page,members:plan.members.slice(),sourceSHA:boundedSourceSHA256(p.group.source),targetSHA:boundedSourceSHA256(target),sourcePlanSHA:plan.omitted.binding.sha,styleTranscriptSHA:boundedSourceSHA256(JSON.stringify(styles)),mapped,segments:segmentsWithHashes,sourceOnly:true,paintAuthority:false,physicalAcceptance:'held',fontAuthority:false});
  if(!token.styleTranscriptSHA||!token.sourceSHA||!token.targetSHA)return null;
  groupEmphasisPlans.set(token,{current,valid:true});return reviewedCompleteGroupEmphasisCurrent(token)?token:null;
 }catch{return null;}finally{await task?.destroy().catch(()=>{});}
}
// Diagnostic only: flow one complete target through the original ordered
// line widths with unchanged source anchors. No word/number-unit atom split,
// trimming, invented per-member semantic pairing or authority. The caller's
// measurement is not a signed font or protected pixel proof.
export function probeNativeParagraphFlow(plan,target,measure){
 try{
  if(!nativeParagraphPhysicalSourceCurrent(plan)||typeof target!=='string'||!target.trim()||target.length>3000||/[\r\n\u2028\u2029]/u.test(target)||typeof measure!=='function')return null;
  const atoms=pdfWrapAtoms(target);if(atoms.join('')!==target||!atoms.length||atoms.length>3000)return null;
  for(const ratio of [1,.93,.86,.79,.72,.65]){
   let at=0;const lines=[];
   for(const b of plan.lines){
    const size=b.h*ratio,width=b.w-.6;if(size<8||width<=0)break;
    let text='';
    while(at<atoms.length){const n=measure(text+atoms[at],size);if(!finite(n)||n<0)return null;if(n>width)break;text+=atoms[at++];}
    lines.push({x:b.x,y:b.y,size,text});
   }
   if(!nativeParagraphPhysicalSourceCurrent(plan))return null;
   if(at===atoms.length&&lines.length===plan.lines.length&&lines.map(l=>l.text).join('')===target)return freeze({lines,ratio,sourceOnly:true,paintAuthority:false,physicalAcceptance:'held'});
  }
  return null;
 }catch{return null;}
}

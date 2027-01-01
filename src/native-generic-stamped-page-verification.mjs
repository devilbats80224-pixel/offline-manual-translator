import {fastExactPhysicalSourceBytesEqual} from './native-paragraph-physical-source.mjs';
// Generic native stamp preservation beside an independently verified worker
// carrier. The ordinary unreviewed Save route does not consume this proof.
// This first lane deliberately holds all graphic/unbound/rotated owners.
import {nativeItemOwnershipForDocument,nativeItemOwnershipForPage} from './native-item-ownership.mjs';
import {nativeSourceGraph,sourceGraphicInventory} from './source-graphic-inventory.mjs';
import {renderUnitRevision} from './render-unit-revision.mjs';
import {extractNativePdfPageText} from './native-page-text.mjs';
import {rasterBounds} from './pdf-image-bounds.mjs';
import {reviewedSingletonHostCurrent,reviewedMultiPageHostCurrent,readReviewedWorkerJoinParts,readReviewedWorkerSamePageLayers} from './native-reviewed-singleton-carrier.mjs';
import {readReviewedDamagedHostBoundCarrier,readReviewedDamagedHostBoundCarriers} from './native-reviewed-damaged-host.mjs';
import {readReviewedDamagedLogicalRoleJoinParts,readReviewedDamagedLogicalRoleSamePageLayers} from './native-logical-role-physical-candidate.mjs';
import {preparePureNativeOwnerVisibility,prepareRectVectorOwnerVisibility} from './pdf-native-scoped-omission.mjs';
import {exactRectVectorSourceWitness,exactRectVectorSourcesEqual,rectVectorDisjointFromScopes} from './native-rect-vector-source.mjs';
import {readReviewedGenericNativeTargetTile,bindReviewedGenericTargetImage,reviewedGenericNativeTargetTileMatchesOwner,reviewedGenericNativeTargetGroupCurrent,reviewedGenericNativeTargetTileOwnerVisibilityCurrent} from './native-generic-target-tile.mjs';
import {readReviewedGenericMixedBatch} from './native-generic-commit-collector.mjs';
import {readOwnedGenericPagePaint} from './native-generic-page-paint.mjs';
import {joinNativeMultiPageCarrierLayers,joinBoundedReviewedDamagedCarrierLayers,transplantNativeSamePageCleanPrefix,joinNativeDisjointPartsIntoProvedBase} from './native-original-resource-preservation.mjs';
import {readReviewedSingletonHostPageAtScale,readReviewedSingletonPageAtScale,prepareReviewedSingletonHostRasterContext} from './pdf-native-display-replacement.mjs';
import {independentNativeParagraphFrames} from './native-paragraph-physical-runtime.mjs';
const pages=new WeakMap(),stamps=new WeakMap(),operationTokens=new WeakSet(),identityTokens=new WeakSet(),scales=Object.freeze([1,1.8,2.7,4,5]);
const own=(o,k)=>{const d=o&&Object.getOwnPropertyDescriptor(o,k);return d&&Object.hasOwn(d,'value')?d.value:undefined;};
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),hex=/^[a-f0-9]{64}$/u;
const sha=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),n=>n.toString(16).padStart(2,'0')).join('');
const bytes=b=>b instanceof Uint8Array&&Object.getPrototypeOf(b)===Uint8Array.prototype&&b.buffer instanceof ArrayBuffer&&b.buffer.resizable!==true&&!['length','byteLength','buffer','slice','byteOffset'].some(k=>Object.hasOwn(b,k));
const equalBytes=(a,b)=>bytes(a)&&bytes(b)&&a.length===b.length&&(fastExactPhysicalSourceBytesEqual(a,b)??Uint8Array.prototype.every.call(a,(n,i)=>n===b[i]));
const dense=a=>Array.isArray(a)&&Object.getPrototypeOf(a)===Array.prototype&&Reflect.ownKeys(a).length===a.length+1&&Array.from({length:a.length},(_,i)=>Object.getOwnPropertyDescriptor(a,String(i))).every(d=>d&&Object.hasOwn(d,'value'));
const box=q=>dense(q)&&q.length===4&&q.every(Number.isFinite)&&q[0]<q[2]&&q[1]<q[3];
const within=(a,b)=>a[0]>=b[0]&&a[1]>=b[1]&&a[2]<=b[2]&&a[3]<=b[3],overlap=(a,b)=>a[0]<b[2]&&a[2]>b[0]&&a[1]<b[3]&&a[3]>b[1];
const rowBox=b=>{const x=own(b,'x'),y=own(b,'y'),w=own(b,'w'),h=own(b,'h');return own(b,'noOverlay')!==true&&[x,y,w,h].every(Number.isFinite)&&w>0&&h>0?[x,y-h*.22,x+w,y+h]:null;};
const pure=i=>i?.vector===false&&i.annotation===false&&i.annotationUnknown===false&&i.annotationCount===0&&i.rasterCount===0&&i.unboundRaster===false&&i.needsQuickScan===false;
const rectVectorInventory=i=>i?.vector===true&&i.annotation===false&&i.annotationUnknown===false&&i.annotationCount===0&&i.rasterCount===0&&i.unboundRaster===false&&i.needsQuickScan===true;
const ownerKey=(ordinal,tile)=>ordinal+':'+tile;
// Font object names in PDF.js raw-item hashes are process-local. The exact
// original edition plus its independently derived source/geometry/member
// identities are stable across reopen; local full ownership remains live.
const stableOwnership=o=>o&&o.unboundNonblankItemCount===0&&o.rows.every(r=>r?.role==='native-extraction-source-items-only')?{itemCount:o.itemCount,nonblankItemCount:o.nonblankItemCount,rows:o.rows.map(r=>({ordinal:r.ordinal,sourceSHA:r.sourceSHA,geometrySHA:r.geometrySHA,indices:r.indices,role:r.role}))}:null;
function sourceRows(section){
 if(section?.view?.rotation!==0||!box(section.view.viewBox)||!dense(section.units)||section.units.length>512)return null;
 const out=[];for(const [ordinal,u] of section.units.entries()){
  if(!dense(u.boxes)||!u.boxes.length||u.boxes.length>32)return null;
  for(const [tile,b] of u.boxes.entries()){const scope=rowBox(b);if(!box(scope)||!within(scope,section.view.viewBox))return null;out.push({ordinal,tile,scope});}
 }return out.length&&out.length<=512?out:null;
}
// Mint once per actual live source page, not from a supplied scope list. The
// original is independently reopened again by the final verifier below.
export function captureReviewedGenericNativePage(args={}){return captureGenericNativePage(args,null);}
function captureGenericNativePage({doc,page,current=()=>false}={},vector=null){
 try{
  if(!hex.test(doc?.fileDigest??'')||!Number.isSafeInteger(page)||page<1||typeof current!=='function'||current()!==true)return null;
  const edition=doc.fileDigest,section=doc.sections?.[page-1],inventory=doc.graphicInventoryAt?.(page),rows=sourceRows(section),owners=nativeItemOwnershipForDocument(doc,page);
  if(section?.p!==page||(vector?!rectVectorInventory(inventory):!pure(inventory))||!rows||!stableOwnership(owners))return null;
  const graph=JSON.stringify(nativeSourceGraph(section)),ownerState=JSON.stringify(owners),refs=section.units.slice();let valid=true;
  const live=()=>{try{return valid=valid&&current()===true&&doc.fileDigest===edition&&doc.sections[page-1]===section&&section.units.length===refs.length&&refs.every((r,i)=>section.units[i]===r)&&JSON.stringify(nativeSourceGraph(section))===graph&&doc.graphicInventoryAt?.(page)===inventory&&(vector?rectVectorInventory(inventory):pure(inventory))&&JSON.stringify(nativeItemOwnershipForDocument(doc,page))===ownerState;}catch{return valid=false;}};
  if(!live())return null;const token=Object.freeze({});pages.set(token,{doc,edition,page,section,rows,owners,vector,live});return token;
 }catch{return null;}
}
// A vector path never borrows pure-native admission. Batch independently
// re-open exact original bytes once, bind each actual native owner graph
// and the closed rectangular vector witness to its private page token.
export async function prepareReviewedRectVectorNativePages({doc,pages:requested,source,open,OPS,current=()=>false}={}){
 let task;
 try{
  if(!bytes(source)||!hex.test(doc?.fileDigest??'')||source.length<1||source.length>8*1024*1024||!dense(requested)||!requested.length||requested.length>4||requested.some((p,i)=>!Number.isSafeInteger(p)||p<1||i&&p<=requested[i-1])||typeof open!=='function'||typeof current!=='function'||!OPS||current()!==true)return null;
  const original=source.slice(),edition=doc.fileDigest,refs=requested.slice();let valid=true;
  const live=()=>{try{return valid=valid&&current()===true&&doc.fileDigest===edition&&same(requested,refs)&&equalBytes(source,original);}catch{return valid=false;}};
  if(await sha(original)!==edition||!live())return null;
  task=open(original.slice(),{disableFontFace:true,fontExtraProperties:false});const pdf=await task.promise;
  if(!live()||pdf.numPages!==doc.sections.length||pdf.numPages>24)return null;
  const tokens=new Map();
  for(const page of refs){
   const section=doc.sections[page-1],inventory=doc.graphicInventoryAt?.(page),owned=nativeItemOwnershipForDocument(doc,page),rows=sourceRows(section);if(!rectVectorInventory(inventory)||!rows||!stableOwnership(owned)||!live())return null;
   const pg=await pdf.getPage(page),raw=await pg.getTextContent(),list=await pg.getOperatorList(),{section:exact}=await extractNativePdfPageText({pg,raw,view:pg.getViewport({scale:1}),p:page,OPS}),receipts=[],raster=rasterBounds(list,OPS,{onRasterPaint:r=>receipts.push(r)}),annotations=await pg.getAnnotations({intent:'any'}),actual=sourceGraphicInventory(list,OPS,raster,receipts,Array.isArray(annotations)?annotations.length:null),fresh=nativeItemOwnershipForPage(exact),w=exactRectVectorSourceWitness({list,OPS,view:pg.view,annotationCount:actual.annotationCount});
   if(!live()||!w||!rectVectorInventory(actual)||!same(rows,sourceRows(exact))||!stableOwnership(fresh)||!same(stableOwnership(owned),stableOwnership(fresh))||!same(exact.view.viewBox,section.view.viewBox))return null;
   const token=captureGenericNativePage({doc,page,current:live},w);if(!token)return null;tokens.set(page,token);
  }
  return live()&&tokens.size===refs.length?tokens:null;
 }catch{return null;}finally{await task?.destroy().catch(()=>{});}
}
export function readReviewedGenericNativeVectorScopes(token){
 const p=pages.get(token);return p?.live()?Object.freeze((p.vector?.rects??[]).map(q=>Object.freeze(q.slice()))):null;
}
// Bind the actual row before its deferred paint transaction begins. The page
// token is genuine source ownership, not a caller-supplied identity/scope.
export function captureReviewedGenericNativeTransactionOwner(pageToken,ordinal){
 try{
  const p=pages.get(pageToken),unit=p?.section.units?.[ordinal],row=p?.rows.find(r=>r.ordinal===ordinal&&r.tile===0),source=unit?.orig,target=unit?.tr,revision=renderUnitRevision(unit),view=p?.section.view;
  if(!p?.live()||!Number.isSafeInteger(ordinal)||ordinal<0||!row||!unit?.boxes?.length||unit.boxes.length>24||p.vector&&!rectVectorDisjointFromScopes(p.vector,p.rows.filter(r=>r.ordinal===ordinal).map(r=>r.scope))||p.owners.rows[ordinal]?.lineItemSHAs?.length!==unit.boxes.length||unit.boxes.length>1&&unit.boxes.map(b=>b.text).join(' ')!==source||typeof source!=='string'||source!==unit.text||typeof target!=='string'||!target.trim()||source===target)return null;
  const viewState=JSON.stringify([view.viewBox,view.rotation,view.userUnit,view.transform,view.scale]);let valid=true;const current=()=>{try{return valid=valid&&p.live()&&p.section.view===view&&JSON.stringify([view.viewBox,view.rotation,view.userUnit,view.transform,view.scale])===viewState&&p.section.units[ordinal]===unit&&unit.orig===source&&unit.text===source&&unit.tr===target&&renderUnitRevision(unit)===revision;}catch{return valid=false;}};
  return current()?Object.freeze({doc:p.doc,unit,edition:p.edition,page:p.page,ordinal,view,current}):null;
 }catch{return null;}
}
// The actual generic row path owns this operation and current target; proof
// never mints a new target or accepts an unowned rectangle/graphic. Caller
// installs returned token on the same exact op before append; copied op is
// rejected by the sealed assembly's private reference matcher.
export function captureReviewedGenericNativeStamp({pageToken,ordinal,tile,operation,targetToken,fullOwnerSourceToken=null,current=()=>false}={}){
 try{
  const p=pages.get(pageToken),unit=p?.section.units?.[ordinal],owned=p?.owners.rows?.[ordinal],line=p?.rows.find(r=>r.ordinal===ordinal&&r.tile===tile),scope=own(operation,'scope'),bounds=own(operation,'bounds'),clip=own(operation,'clip'),identity=own(operation,'operationIdentity'),image=own(operation,'image');
  if(!p?.live()||typeof current!=='function'||current()!==true||!unit||!owned||!line||!Number.isSafeInteger(ordinal)||!Number.isSafeInteger(tile)||tile<0||own(operation,'kind')!=='image'||!operation||Object.getPrototypeOf(operation)!==Object.prototype||operationTokens.has(operation)||!identity||typeof identity!=='object'||Object.getPrototypeOf(identity)!==Object.prototype||!Object.isFrozen(identity)||Reflect.ownKeys(identity).length!==0||identityTokens.has(identity)||!image||typeof image!=='object'||!box(scope)||!box(bounds)||clip!==null&&!box(clip)||!same(scope,clip??bounds)||!within(scope,bounds)||(!targetToken&&!within(scope,line.scope))||!within(bounds,p.section.view.viewBox)||p.rows.some(r=>r!==line&&overlap(r.scope,scope)))return null;
  if(p.vector&&(!targetToken||!rectVectorDisjointFromScopes(p.vector,[bounds])))return null;
  const source=unit.orig,target=unit.tr,revision=renderUnitRevision(unit),scopeState=JSON.stringify(scope),boundsState=JSON.stringify(bounds),clipState=JSON.stringify(clip);if(typeof source!=='string'||source!==unit.text||typeof target!=='string'||!target.trim()||target===source)return null;
  const targetProof=targetToken&&readReviewedGenericNativeTargetTile(targetToken);
  if(targetToken&&(!targetProof||!reviewedGenericNativeTargetTileMatchesOwner(targetToken,p.doc,unit)||(unit.boxes.length>1&&!reviewedGenericNativeTargetGroupCurrent(targetProof.groupToken))||targetProof.edition!==p.edition||targetProof.page!==p.page||targetProof.ordinal!==ordinal||targetProof.tile!==tile||!same(targetProof.scope,scope)||!same(targetProof.bounds,bounds)||clip!==null))return null;
  const fringeVisibility=targetProof?.sourceFringePending===true?readReviewedGenericFullOwnerVisibilityForTile(fullOwnerSourceToken,targetToken):null;
  if(targetProof?.sourceFringePending===true&&!fringeVisibility)return null;
  const binding=targetProof&&bindReviewedGenericTargetImage(targetToken,image,fringeVisibility);if(targetProof&&(!binding||binding.doc!==p.doc||binding.unit!==unit||!same(binding.allowed,line.scope)))return null;
  const allowed=binding?[Math.max(scope[0],line.scope[0]),Math.max(scope[1],line.scope[1]),Math.min(scope[2],line.scope[2]),Math.min(scope[3],line.scope[3])]:scope.slice();
  if(!box(allowed))return null;
  const token=Object.freeze({});let valid=true;
  const live=()=>{try{return valid=valid&&(!binding||binding.current())&&current()===true&&p.section.units[ordinal]===unit&&unit.orig===source&&unit.text===source&&unit.tr===target&&renderUnitRevision(unit)===revision&&own(operation,'kind')==='image'&&own(operation,'ownerReceipt')===token&&own(operation,'operationIdentity')===identity&&own(operation,'image')===image&&own(operation,'scope')===scope&&own(operation,'bounds')===bounds&&own(operation,'clip')===clip&&JSON.stringify(scope)===scopeState&&JSON.stringify(bounds)===boundsState&&JSON.stringify(clip)===clipState;}catch{return valid=false;}};
  stamps.set(token,{p,pageToken,ordinal,tile,owned,operation,identity,allowed,binding,targetToken,fringeSourceToken:targetProof?.sourceFringePending===true?fullOwnerSourceToken:null,used:binding?.used??true,scope:scope.slice(),bounds:bounds.slice(),clip:clip?.slice()??null,live});operationTokens.add(operation);identityTokens.add(identity);return token;
 }catch{return null;}
}
export function reviewedGenericNativeStampCurrent(token){const r=stamps.get(token);return !!r&&r.p.live()&&r.live();}
function hostInfo(host){
 if(reviewedSingletonHostCurrent(host))return {sourceSHA:host.binding.sourceSha,candidateSHA:host.binding.finalSha,protected:new Map([[host.binding.pageNumber,host.binding.scopes]]),live:()=>reviewedSingletonHostCurrent(host)};
 if(reviewedMultiPageHostCurrent(host))return {sourceSHA:host.binding.sourceSha,candidateSHA:host.binding.finalSha,protected:new Map(host.hosts.map(h=>[h.binding.pageNumber,h.binding.scopes])),live:()=>reviewedMultiPageHostCurrent(host)};
 return null;
}
// Pure five-scale pixel predicate: no acceptance authority without the
// independently sealed host/assembly/source path below.
export function reviewedGenericStampPixels(a,b,scopes,protectedScopes){return verifyStampPixels(a,b,scopes,protectedScopes,null);}
function verifyStampPixels(a,b,scopes,protectedScopes,declaredScopes,used=null){
 try{
  if(!independentNativeParagraphFrames([a,b])||!Number.isSafeInteger(a.w)||!Number.isSafeInteger(a.h)||a.w<1||a.h<1||!Number.isSafeInteger(a.w*a.h*4)||a.w!==b.w||a.h!==b.h||a.pixels.length!==a.w*a.h*4||a.pixels.length!==b.pixels.length||typeof a.point!=='function'||typeof b.point!=='function'||!dense(scopes)||!scopes.length||scopes.length>512||!scopes.every(box)||!dense(protectedScopes)||protectedScopes.length>1024||!protectedScopes.every(box))return false;
  if(used!==null&&(!dense(used)||used.length!==scopes.length||!used.every(v=>typeof v==='boolean')||!used.some(Boolean)))return false;
  const project=(q,halo=0)=>{const pts=[[q[0],q[1]],[q[0],q[3]],[q[2],q[1]],[q[2],q[3]]].map(([x,y])=>{const p=a.point(x,y);if(!same(p,b.point(x,y)))throw Error('viewport');return p;});return [Math.floor(Math.min(...pts.map(p=>p[0])))-halo,Math.floor(Math.min(...pts.map(p=>p[1])))-halo,Math.ceil(Math.max(...pts.map(p=>p[0])))+halo,Math.ceil(Math.max(...pts.map(p=>p[1])))+halo];};
  const allowed=scopes.map(q=>project(q)),protectedPixels=protectedScopes.map(q=>project(q,1)),inside=(q,x,y)=>q[0]<=x&&x<q[2]&&q[1]<=y&&y<q[3];
  if(!protectedPixels.every(box)||allowed.some((q,i)=>!box(q)||q[0]<0||q[1]<0||q[2]>a.w||q[3]>a.h||allowed.slice(0,i).some(r=>overlap(r,q))||protectedPixels.some(r=>overlap(r,q))))return false;
  const declared=declaredScopes?.map(q=>project(q));if(declared&&(!dense(declaredScopes)||declared.length!==allowed.length||declared.some((q,i)=>!box(q)||!within(allowed[i],q)||q[0]<0||q[1]<0||q[2]>a.w||q[3]>a.h||protectedPixels.some(r=>overlap(r,q))||declared.slice(0,i).some(r=>overlap(r,q)))))return false;
  const changes=allowed.map(()=>0);
  for(let i=0;i<a.pixels.length;i+=4){if(a.pixels[i+3]!==255||b.pixels[i+3]!==255)return false;
   const x=i/4%a.w,y=Math.floor(i/4/a.w);if(declared&&declared.some((q,j)=>inside(q,x,y)&&!inside(allowed[j],x,y))&&[0,1,2].some(k=>a.pixels[i+k]!==255||b.pixels[i+k]!==255))return false;
   if(a.pixels[i]===b.pixels[i]&&a.pixels[i+1]===b.pixels[i+1]&&a.pixels[i+2]===b.pixels[i+2])continue;const owner=allowed.findIndex(q=>inside(q,x,y));if(owner<0||protectedPixels.some(q=>inside(q,x,y)))return false;changes[owner]++;}return !declared||changes.every((n,i)=>used?.[i]===false?n===0:n>0);
 }catch{return false;}
}
// Read-only source equivalence, no paint approval. The final verifier calls
// this only on the independently opened original edition.
export async function reproveReviewedGenericNativePageSource({pageToken,sourcePage:pg,OPS,current=()=>false}={}){
 try{
  const p=pages.get(pageToken),live=()=>p?.live()===true&&current()===true;
  if(!live()||pg?.pageNumber!==p.page||pg.rotate!==0||!OPS)return false;
  const raw=await pg.getTextContent(),list=await pg.getOperatorList();if(!live())return false;
  const {section}=await extractNativePdfPageText({pg,raw,view:pg.getViewport({scale:1}),p:p.page,OPS}),receipts=[],raster=rasterBounds(list,OPS,{onRasterPaint:r=>receipts.push(r)}),annotations=await pg.getAnnotations({intent:'any'}),inventory=sourceGraphicInventory(list,OPS,raster,receipts,Array.isArray(annotations)?annotations.length:null),owners=nativeItemOwnershipForPage(section),rows=sourceRows(section);
  const vector=p.vector&&exactRectVectorSourceWitness({list,OPS,view:pg.view,annotationCount:inventory.annotationCount});
  return live()&&(p.vector?rectVectorInventory(inventory)&&exactRectVectorSourcesEqual(p.vector,vector):pure(inventory))&&!!stableOwnership(owners)&&!!rows&&same(rows,p.rows)&&same(stableOwnership(owners),stableOwnership(p.owners))&&same(section.view.viewBox,p.section.view.viewBox);
 }catch{return false;}
}
// Exact assembled candidate/output byte custody and graph closure are already
// independently proven by the private assembly brand. Reopen every stamped
// page, native transcript and five source/default pixel scales. Unstamped
// pages have no graph exemption. No caller-supplied bare scopes are consumed.
export async function verifyReviewedGenericStampedPages(args){return verifyGenericStampedPages(args,false);}
export async function verifyReviewedGenericTargetStampedPages(args){return verifyGenericStampedPages(args,true);}
async function verifyGenericStampedPages({host,assembly,doc,source,output,open,OPS,createCanvas,signal,current=()=>false}={},targetRequired=false){
 let originalTask;
 try{
  const h=hostInfo(host),a=readOwnedGenericPagePaint(assembly);if(!h||!a||!hex.test(h.sourceSHA)||!hex.test(h.candidateSHA)||h.sourceSHA!==doc?.fileDigest||a.candidateSHA!==h.candidateSHA||!bytes(source)||!bytes(output)||source.length<1||source.length>16*1024*1024||output.length<1||output.length>17*1024*1024||typeof open!=='function'||!OPS||typeof createCanvas!=='function'||typeof current!=='function'||!dense(a.pages)||!a.pages.length||a.pages.length>24)return false;
  const original=source.slice(),result=output.slice(),candidate=a.readCandidate(),sealedOutput=a.readOutput();
  if(!equalBytes(result,sealedOutput)||!equalBytes(candidate,host.read())||await sha(original)!==h.sourceSHA||await sha(candidate)!==h.candidateSHA||await sha(result)!==a.outputSHA)return false;
  const groups=[];let total=0;
  for(const [i,page] of a.pages.entries()){
   if(!Number.isSafeInteger(page.page)||page.page<1||i&&page.page<=a.pages[i-1].page||!dense(page.operations)||!page.operations.length||(total+=page.operations.length)>512)return false;
   const records=[],keys=new Set();for(const op of page.operations){const r=stamps.get(op.ownerReceipt),key=r&&ownerKey(r.ordinal,r.tile);if(!r||r.fringeSourceToken||targetRequired&&!r.binding||!targetRequired&&r.binding||r.p.doc!==doc||r.p.page!==page.page||r.p.edition!==h.sourceSHA||r.identity!==op.operationIdentity||op.kind!=='image'||!same(r.scope,op.scope)||!same(r.bounds,op.bounds)||!same(r.clip,op.clip)||keys.has(key)||!a.matchesOperation(page.page,op.ownerReceipt,op.operationIdentity,r.operation))return false;keys.add(key);records.push(r);}
   if(records.some(r=>r.pageToken!==records[0].pageToken)||!same(page.scopes,records.map(r=>r.scope)))return false;groups.push({page:page.page,records,keys,p:records[0].p});
  }
  let valid=true;const live=()=>{try{return valid=valid&&!signal?.aborted&&current()===true&&h.live()&&a.current()===true&&doc.fileDigest===h.sourceSHA&&equalBytes(source,original)&&equalBytes(output,result)&&groups.every(g=>g.p.live()&&g.records.every(r=>r.live()));}catch{return valid=false;}};
  if(!live())return false;originalTask=open(original.slice(),{disableFontFace:true,fontExtraProperties:false});const originalDoc=await originalTask.promise;if(!live()||originalDoc.numPages!==doc.sections.length||originalDoc.numPages>24)return false;
  const seen=new WeakSet(),buffers=new WeakSet(),opener=data=>open(data,{disableFontFace:false,fontExtraProperties:true});
  for(const g of groups){
   const pg=await originalDoc.getPage(g.page);if(!await reproveReviewedGenericNativePageSource({pageToken:g.records[0].pageToken,sourcePage:pg,OPS,current:live})||!live())return false;
   const allowed=g.records.map(r=>r.allowed),protectedScopes=[...g.p.rows.filter(r=>!g.keys.has(ownerKey(r.ordinal,r.tile))).map(r=>r.scope),...(g.p.vector?.rects??[]),...(h.protected.get(g.page)??[])];
   if(allowed.some(q=>protectedScopes.some(r=>overlap(q,r))))return false;
   for(const scale of scales){
    if(!live())return false;const x=await readReviewedSingletonHostPageAtScale(opener,candidate,g.page,createCanvas,signal,scale),y=await readReviewedSingletonHostPageAtScale(opener,result,g.page,createCanvas,signal,scale);
    if(!live()||!x||!y||x.pages!==originalDoc.numPages||y.pages!==x.pages||x.rotation!==0||y.rotation!==0||!same(x.view,g.p.section.view.viewBox)||!same(x.view,y.view)||!same(x.nativeItems,y.nativeItems)||!same(x.rawItems,y.rawItems))return false;
    const frames=[...x.renders,...y.renders];if(frames.length!==2||!independentNativeParagraphFrames(frames))return false;for(const f of frames){if(seen.has(f)||buffers.has(f.pixels.buffer))return false;seen.add(f);buffers.add(f.pixels.buffer);}
    if(!verifyStampPixels(frames[0],frames[1],allowed,protectedScopes,targetRequired?g.records.map(r=>r.scope):null))return false;
   }
  }
  return live()&&await sha(result)===a.outputSHA&&live();
 }catch{return false;}finally{await originalTask?.destroy().catch(()=>{});}
}

// Separate exact full-owner route for pages disjoint from existing verified
// worker carrier pages. Neither source lease nor structural append alone is
// a published/physical acceptance. Preserve the legacy stamp verifier.
const fullOwnerSources=new WeakMap(),fullOwnerParts=new WeakMap();
export async function prepareReviewedGenericFullOwnerSource({pageToken,targetTokens,source,open,OPS,signal,current=()=>false}={}){
 try{
  const p=pages.get(pageToken);if(!p?.live()||!dense(targetTokens)||!targetTokens.length||targetTokens.length>192||!bytes(source)||typeof open!=='function'||typeof current!=='function'||current()!==true||!OPS||signal?.aborted)return null;
  const records=targetTokens.map(token=>({token,view:readReviewedGenericNativeTargetTile(token)})),selected=new Map();
  for(const r of records){const v=r.view,u=p.section.units[v?.ordinal];if(!v||!u||v.edition!==p.edition||v.page!==p.page||!reviewedGenericNativeTargetTileMatchesOwner(r.token,p.doc,u)||!p.rows.some(q=>q.ordinal===v.ordinal&&q.tile===v.tile))return null;
   const group=selected.get(v.ordinal)??{rows:[],token:v.groupToken};
   if(v.tile!==group.rows.length||v.groupToken!==group.token||u.boxes.length>1&&!reviewedGenericNativeTargetGroupCurrent(group.token)||u.boxes.length===1&&group.token!==null)return null;
   group.rows.push(r);selected.set(v.ordinal,group);
  }
  const ordinals=[...selected.keys()];if(ordinals.some((i,n)=>n&&i<=ordinals[n-1]||selected.get(i).rows.length!==p.section.units[i].boxes.length))return null;
  const refs=targetTokens.slice(),original=source.slice();let valid=true;const live=()=>{try{return valid=valid&&!signal?.aborted&&current()===true&&p.live()&&dense(targetTokens)&&targetTokens.length===refs.length&&refs.every((r,i)=>targetTokens[i]===r&&records[i].view.current())&&equalBytes(source,original);}catch{return valid=false;}};
  if(!live()||await sha(original)!==p.edition||!live())return null;
  const targets=ordinals.flatMap(i=>p.rows.filter(r=>r.ordinal===i).map(r=>({scope:r.scope.slice(),original:p.section.units[i].boxes.length===1?p.section.units[i].orig:p.section.units[i].boxes[r.tile].text})));
  const proof=await (p.vector?prepareRectVectorOwnerVisibility:preparePureNativeOwnerVisibility)({source:original,sourceSha:p.edition,pageNumber:p.page,targets,open,OPS,current:live});
  if(!proof||!live()||!same(proof.selectedOrdinals,ordinals)||p.vector&&!exactRectVectorSourcesEqual(p.vector,proof.vectorWitness)||records.some(r=>!reviewedGenericNativeTargetTileOwnerVisibilityCurrent(r.token,proof)))return null;
  const token=Object.freeze({});fullOwnerSources.set(token,{p,pageToken,records,ordinals,original,proof,live});return token;
 }catch{return null;}
}
// Only a genuine exact full/same-page source lease for this tile exposes
// the already proved native visibility binding. Materialization still
// awaits the independent final five-scale source/worker/target proof.
export function readReviewedGenericFullOwnerVisibilityForTile(token,targetToken){
 try{
  const samePage=samePageSources.get(token),r=samePage?.r??fullOwnerSources.get(token);
  return r?.live()&&(!samePage||samePage.live())&&r.proof.current()===true&&r.records.some(q=>q.token===targetToken)&&reviewedGenericNativeTargetTileOwnerVisibilityCurrent(targetToken,r.proof)?r.proof:null;
 }catch{return null;}
}
export function readReviewedGenericFullOwnerSource(token){
 const r=fullOwnerSources.get(token);return r?.live()&&r.proof.current()?Object.freeze({page:r.p.page,sourceSHA:r.p.edition,cleanSHA:r.proof.omissionSHA,readClean:r.proof.readOmission,current:()=>r.live()&&r.proof.current()}):null;
}
// Independently observed original→visibility-hidden must equal numeric
// omission everywhere. Every removed pixel is tied to the exact selected
// raw operand group; margin isn't a rectangle grant. Target-only paint
// remains inside original fit, and all neighboring owners stay immutable.
function fullOwnerPixels(a,hidden,clean,output,sourceScopes,targetScopes,declaredScopes,protectedScopes,used=null){
 try{
  const frames=[a,hidden,clean,output];if(!independentNativeParagraphFrames(frames)||frames.some(f=>f.w!==a.w||f.h!==a.h||f.pixels.length!==a.pixels.length)||!Number.isSafeInteger(a.w*a.h*4))return false;
  const project=(q,halo=0)=>{const points=[[q[0],q[1]],[q[0],q[3]],[q[2],q[1]],[q[2],q[3]]].map(([x,y])=>{const p=a.point(x,y);if(frames.some(f=>!same(f.point(x,y),p)))throw Error('viewport');return p;});return [Math.floor(Math.min(...points.map(p=>p[0])))-halo,Math.floor(Math.min(...points.map(p=>p[1])))-halo,Math.ceil(Math.max(...points.map(p=>p[0])))+halo,Math.ceil(Math.max(...points.map(p=>p[1])))+halo];};
  const removed=sourceScopes.map(q=>({bounds:project(q),count:0})),protectedPixels=protectedScopes.map(q=>project(q,1)),inside=(q,x,y)=>q[0]<=x&&x<q[2]&&q[1]<=y&&y<q[3];
  let marginInk=0;
  for(let i=0;i<a.pixels.length;i+=4){
   if(frames.some(f=>f.pixels[i+3]!==255)||[0,1,2].some(k=>hidden.pixels[i+k]!==clean.pixels[i+k]))return false;
   if([0,1,2].every(k=>a.pixels[i+k]===clean.pixels[i+k]))continue;
   const x=i/4%a.w,y=Math.floor(i/4/a.w);if(protectedPixels.some(q=>inside(q,x,y))||[0,1,2].some(k=>clean.pixels[i+k]!==255))return false;
   const owner=removed.find(r=>inside(r.bounds,x,y));if(owner)owner.count++;else marginInk++;
  }
  if(removed.some(r=>r.count<1)||!verifyStampPixels(clean,output,targetScopes,protectedScopes,declaredScopes,used))return false;
  return Object.freeze({sourceOnly:true,independentVisibilityEqual:true,removedExteriorPixels:marginInk,paintAuthority:false});
 }catch{return false;}
}
export function readReviewedGenericFullOwnerPart(token){
 const r=fullOwnerParts.get(token);return r?.live()?Object.freeze({page:r.page,sourceSHA:r.sourceSHA,cleanSHA:r.cleanSHA,finalSHA:r.finalSHA,proofs:r.proofs,readClean:()=>r.live()?r.clean.slice():null,readOutput:()=>r.live()?r.final.slice():null,current:r.live,sourceOnly:true,paintAuthority:false,physicalAcceptance:'held'}):null;
}
export async function verifyReviewedGenericFullOwnerPage({sourceToken,assembly,output,open,createCanvas,signal,current=()=>false}={}){
 try{
  const r=fullOwnerSources.get(sourceToken),a=readOwnedGenericPagePaint(assembly);if(!r?.live()||!a||a.candidateSHA!==r.proof.omissionSHA||!bytes(output)||typeof current!=='function'||typeof open!=='function'||typeof createCanvas!=='function'||a.pages.length!==1||a.pages[0].page!==r.p.page||a.pages[0].operations.length!==r.records.length)return null;
  const clean=r.proof.readOmission(),visibility=r.proof.readVisibility(),final=output.slice();
  if(!equalBytes(clean,a.readCandidate())||!equalBytes(final,a.readOutput()))return null;
  const ops=a.pages[0].operations,records=[];
  for(const op of ops){const stamp=stamps.get(op.ownerReceipt);if(!stamp?.binding||stamp.fringeSourceToken&&stamp.fringeSourceToken!==sourceToken||stamp.pageToken!==r.pageToken||!r.records.some(q=>q.token===stamp.targetToken)||records.some(q=>q.targetToken===stamp.targetToken)||!a.matchesOperation(r.p.page,op.ownerReceipt,op.operationIdentity,stamp.operation))return null;records.push(stamp);}
  let valid=true;const live=()=>{try{return valid=valid&&!signal?.aborted&&current()===true&&r.live()&&r.proof.current()&&a.current()===true&&equalBytes(output,final)&&records.every(q=>q.live());}catch{return valid=false;}};
  if(!live()||await sha(clean)!==r.proof.omissionSHA||await sha(visibility)!==r.proof.visibilitySHA||await sha(final)!==a.outputSHA||!live())return null;
  const protectedScopes=[...r.p.rows.filter(q=>!r.ordinals.includes(q.ordinal)).map(q=>q.scope),...(r.p.vector?.rects??[])],sourceScopes=r.p.rows.filter(q=>r.ordinals.includes(q.ordinal)).map(q=>q.scope),targetScopes=records.map(q=>q.allowed),opener=data=>open(data,{disableFontFace:false,fontExtraProperties:true}),seen=new WeakSet(),buffers=new WeakSet(),proofs=[];
  for(const scale of scales){
   const results=[];for(const data of [r.original,visibility,clean,final]){if(!live())return null;const v=await readReviewedSingletonHostPageAtScale(opener,data,r.p.page,createCanvas,signal,scale);if(!v||!live()||v.rotation!==0||v.pages!==r.p.doc.sections.length||!same(v.view,r.p.section.view.viewBox)||v.renders.length!==1)return null;results.push(v);}
   if(!same(results[0].nativeItems,results[1].nativeItems)||!same(results[0].rawItems,results[1].rawItems)||!same(results[2].nativeItems,results[3].nativeItems)||!same(results[2].rawItems,results[3].rawItems))return null;
   const frames=results.flatMap(v=>v.renders);for(const f of frames){if(seen.has(f)||buffers.has(f.pixels.buffer))return null;seen.add(f);buffers.add(f.pixels.buffer);}
   const proof=fullOwnerPixels(...frames,sourceScopes,targetScopes,records.map(q=>q.scope),protectedScopes,records.map(q=>q.used));if(!proof||!live())return null;proofs.push(Object.freeze({scale,...proof}));
  }
  if(!live())return null;const token=Object.freeze({});fullOwnerParts.set(token,{doc:r.p.doc,original:r.original,page:r.p.page,sourceSHA:r.p.edition,cleanSHA:r.proof.omissionSHA,finalSHA:a.outputSHA,proofs:Object.freeze(proofs),clean,final,live});return token;
 }catch{return null;}
}

// Only the authentic singleton/multi brand or the distinct damaged-logical
// carrier can supply native worker layers. No shape, claimed role or copied
// host object is authority. A private reader must bind the same source object.
// Generic ledgers and full native graph/pixel verification are unchanged.
export function readReviewedGenericWorkerJoinParts(host,source,doc){
 try{
  const singleton=readReviewedWorkerJoinParts(host,source),carrier=doc&&readReviewedDamagedHostBoundCarrier(host,doc,source),collection=doc&&readReviewedDamagedHostBoundCarriers(host,doc,source);
  if([singleton,carrier,collection].filter(Boolean).length!==1)return null;
  if(singleton)return singleton.current()?singleton:null;
  if(collection){
   if(!dense(collection)||!Object.isFrozen(collection)||collection.length<2||collection.length>4||new Set(collection).size!==collection.length)return null;
   const refs=collection.slice(),records=refs.map(t=>readReviewedDamagedLogicalRoleJoinParts(t,source));
   if(records.some(r=>!r||r.role!=='reviewed-damaged-logical-carrier'||r.pages.length!==1||!r.current()||r.sourceSHA!==records[0]?.sourceSHA))return null;
   const pages=Object.freeze(records.map(r=>r.pages[0])),sourceSHA=records[0].sourceSHA;
   if(pages.some((p,i)=>!Number.isSafeInteger(p)||p<1||i&&p<=pages[i-1]))return null;
   let valid=true;const current=()=>{try{const next=readReviewedDamagedHostBoundCarriers(host,doc,source);return valid=valid&&dense(next)&&Object.isFrozen(next)&&refs.length===next.length&&refs.every((t,i)=>t===next[i]&&records[i].current());}catch{return valid=false;}};
   const readParts=()=>{if(!current())return null;const parts=[];for(const [i,r] of records.entries()){
    const rows=r.readParts();if(!dense(rows)||rows.length!==1||rows[0]?.page!==pages[i]||!current()){valid=false;return null;}parts.push(rows[0]);
   }return current()?parts:null;};
   return current()?Object.freeze({role:'reviewed-damaged-logical-collection',sourceSHA,pages,current,readParts}):null;
  }
  const r=readReviewedDamagedLogicalRoleJoinParts(carrier,source);if(!r?.current())return null;
  let valid=true;const current=()=>{try{return valid=valid&&readReviewedDamagedHostBoundCarrier(host,doc,source)===carrier&&r.current();}catch{return valid=false;}};
  return current()?Object.freeze({...r,current,readParts:()=>current()?r.readParts():null}):null;
 }catch{return null;}
}
export function readReviewedGenericWorkerSamePageLayers(host,source,page,doc){
 try{
  // No single-page subset of a multi-page collection may enter this route.
  if(doc&&readReviewedDamagedHostBoundCarriers(host,doc,source))return null;
  const singleton=readReviewedWorkerSamePageLayers(host,source,page),carrier=doc&&readReviewedDamagedHostBoundCarrier(host,doc,source),damaged=carrier?readReviewedDamagedLogicalRoleSamePageLayers(carrier,source,page):null;
  if(!!singleton===!!damaged)return null;
  const r=singleton??damaged;if(!r.current())return null;if(!damaged)return r;
  let valid=true;const current=()=>{try{return valid=valid&&readReviewedDamagedHostBoundCarrier(host,doc,source)===carrier&&r.current();}catch{return valid=false;}};
  return current()?Object.freeze({...r,current,readClean:()=>current()?r.readClean():null,readFinal:()=>current()?r.readFinal():null}):null;
 }catch{return null;}
}
// Join exact previously proved worker layers and independently proved full
// generic owner pages only when disjoint. Existing four-part graph bound,
// all original object/resource guards and currentness retained. This token
// is separate from host authority; no app/layout/export activation here.
const disjointGenericJoins=new WeakMap();
export function readReviewedGenericDisjointJoin(token){
 const r=disjointGenericJoins.get(token);return r?.live()?Object.freeze({sourceSHA:r.sourceSHA,finalSHA:r.finalSHA,pages:r.pages,workerPages:r.workerPages,genericPages:r.genericPages,readOutput:()=>r.live()?r.final.slice():null,current:r.live,sourceOnly:true,paintAuthority:false,physicalAcceptance:'held'}):null;
}
export async function composeReviewedGenericDisjointOwnerPages({host,parts,source,open,createCanvas,signal,current=()=>false}={}){
 try{
  if(!dense(parts)||!parts.length||parts.length>3||typeof open!=='function'||typeof createCanvas!=='function'||typeof current!=='function'||!bytes(source)||signal?.aborted)return null;
  const records=parts.map(t=>fullOwnerParts.get(t));if(records.some(r=>!r?.live()))return null;
  const w=readReviewedGenericWorkerJoinParts(host,source,records[0].doc);if(!w||w.pages.length+parts.length>4||records.some(r=>!r?.live()||r.sourceSHA!==w.sourceSHA||!equalBytes(r.original,source)||r.doc!==records[0]?.doc||w.pages.includes(r.page))||new Set(records.map(r=>r.page)).size!==records.length)return null;
  const refs=parts.slice(),original=source.slice();let valid=true;const live=()=>{try{return valid=valid&&!signal?.aborted&&current()===true&&w.current()&&dense(parts)&&parts.length===refs.length&&refs.every((t,i)=>parts[i]===t&&fullOwnerParts.get(t)===records[i]&&records[i].live())&&equalBytes(source,original);}catch{return valid=false;}};
  if(!live()||await sha(original)!==w.sourceSHA||!live())return null;
  const worker=w.readParts();if(!worker||worker.length!==w.pages.length||worker.some((p,i)=>p.page!==w.pages[i]))return null;
  const joinedParts=[...worker,...records.map(r=>({page:r.page,clean:r.clean.slice(),visible:r.final.slice(),final:r.final.slice()}))].sort((a,b)=>a.page-b.page);
  const damaged=w.role==='reviewed-damaged-logical-carrier'||w.role==='reviewed-damaged-logical-collection';
  // A true private damaged host is the only route to its larger graph
  // inventory. Pass the exact bound source reference, not the snapshot copy.
  // The verifier independently remints the private document/layer evidence.
  const joined=damaged?await joinBoundedReviewedDamagedCarrierLayers({host,doc:records[0].doc,source,sourceSha:w.sourceSHA,parts:joinedParts,current:live}):await joinNativeMultiPageCarrierLayers({source:original,sourceSha:w.sourceSHA,parts:joinedParts,current:live});
  if(!joined||!live())return null;
  const seen=new WeakSet(),buffers=new WeakSet();
  for(const part of joinedParts)for(const scale of scales)for(const mode of ['default','outline']){
   const disableFontFace=mode==='outline',read=disableFontFace?readReviewedSingletonPageAtScale:readReviewedSingletonHostPageAtScale,opener=data=>open(data,{disableFontFace,...(!disableFontFace?{fontExtraProperties:true}:{})});
   const a=await read(opener,part.final,part.page,createCanvas,signal,scale),b=await read(opener,joined.final,part.page,createCanvas,signal,scale);
   if(!live()||!a||!b||a.pages!==b.pages||a.rotation!==0||b.rotation!==0||!same(a.view,b.view)||!same(a.nativeItems,b.nativeItems)||!same(a.rawItems,b.rawItems))return null;
   const frames=[...a.renders,...b.renders];if(frames.length!==2||!independentNativeParagraphFrames(frames))return null;for(const f of frames){if(seen.has(f)||buffers.has(f.pixels.buffer))return null;seen.add(f);buffers.add(f.pixels.buffer);}
   const [x,y]=frames;if(x.w!==y.w||x.h!==y.h||x.pixels.length!==y.pixels.length||x.pixels.some((v,i)=>v!==y.pixels[i]||i%4===3&&v!==255))return null;
  }
  if(!live()||await sha(joined.final)!==joined.finalSha||!live())return null;
  const token=Object.freeze({});disjointGenericJoins.set(token,{sourceSHA:w.sourceSHA,finalSHA:joined.finalSha,pages:Object.freeze(joined.pages.slice()),workerPages:Object.freeze(w.pages.slice()),genericPages:Object.freeze(records.map(r=>r.page)),final:joined.final.slice(),live});return token;
 }catch{return null;}
}

// Same-page source-only lease: exact generic raw group on the original and
// the independently retained worker-clean must agree. Only the actual
// prior private worker host supplies selected operator and protected scope.
const samePageSources=new WeakMap(),samePageOutputs=new WeakMap();
export async function prepareReviewedGenericSamePageSource({host,pageToken,targetTokens,source,open,OPS,signal,current=()=>false}={}){
 try{
  const p=pages.get(pageToken),w=p&&readReviewedGenericWorkerSamePageLayers(host,source,p.page,p.doc);
  if(!w||w.sourceSHA!==p.edition||!dense(w.scopes)||!w.scopes.length||!w.scopes.every(box)||!dense(targetTokens)||!targetTokens.length||typeof current!=='function'||!p.live())return null;
  let valid=true;const live=()=>{try{return valid=valid&&!signal?.aborted&&current()===true&&p.live()&&w.current();}catch{return valid=false;}};
  if(!live())return null;
  const sourceToken=await prepareReviewedGenericFullOwnerSource({pageToken,targetTokens,source,open,OPS,signal,current:live}),r=fullOwnerSources.get(sourceToken);
  if(!r?.live()||r.proof.selectedOperatorGroups.flat().some(i=>w.selectedOperators.includes(i)))return null;
  const rows=p.rows.filter(q=>r.ordinals.includes(q.ordinal));
  if(rows.some(q=>w.scopes.some(s=>overlap(q.scope,s))))return null;
  const clean=w.readClean(),workerFinal=w.readFinal();if(!bytes(clean)||!bytes(workerFinal)||await sha(clean)!==w.cleanSHA||await sha(workerFinal)!==w.finalSHA||!live())return null;
  const targets=r.ordinals.flatMap(i=>p.rows.filter(q=>q.ordinal===i).map(q=>({scope:q.scope.slice(),original:p.section.units[i].boxes.length===1?p.section.units[i].orig:p.section.units[i].boxes[q.tile].text}))),surviving=await (p.vector?prepareRectVectorOwnerVisibility:preparePureNativeOwnerVisibility)({source:clean,sourceSha:w.cleanSHA,pageNumber:p.page,targets,open,OPS,current:()=>live()&&r.live()});
  if(!surviving||!live()||!r.live()||!same(surviving.selectedRawSHAs,r.proof.selectedRawSHAs)||p.vector&&!exactRectVectorSourcesEqual(p.vector,surviving.vectorWitness))return null;
  const omitted=surviving.readOmission(),visibility=surviving.readVisibility(),common={clean,cleanSha:w.cleanSHA,workerFinal,workerFinalSHA:w.finalSHA,selectedPage:p.page,current:()=>live()&&r.live()&&surviving.current()};
  const combined=await transplantNativeSamePageCleanPrefix({...common,omitted,omittedSha:surviving.omissionSHA}),hidden=await transplantNativeSamePageCleanPrefix({...common,omitted:visibility,omittedSha:surviving.visibilitySHA});
  if(!combined||!hidden||!live()||!r.live()||!surviving.current())return null;
  const token=Object.freeze({});samePageSources.set(token,{r,w,workerFinal,combined,hidden,surviving,live:()=>live()&&r.live()&&surviving.current()});return token;
 }catch{return null;}
}
export function readReviewedGenericSamePageSource(token){
 const r=samePageSources.get(token);return r?.live()?Object.freeze({page:r.r.p.page,sourceSHA:r.r.p.edition,cleanSHA:r.combined.outputSHA,readClean:()=>r.live()?r.combined.bytes.slice():null,current:r.live,sourceOnly:true,paintAuthority:false}):null;
}
// Compare the exact original numeric/hidden source mask to the same source
// effect beside the independently verified worker. Every pixel outside that
// exact glyph mask (including the actual worker carrier) must be unchanged.
function deriveSamePageSourceMask(original,hidden,clean,sourceScopes,protectedScopes){
 try{
  const frames=[original,hidden,clean],a=original;if(!independentNativeParagraphFrames(frames)||!Number.isSafeInteger(a.w)||!Number.isSafeInteger(a.h)||a.w<1||a.h<1||a.pixels.length!==a.w*a.h*4||frames.some(f=>f.w!==a.w||f.h!==a.h||f.pixels.length!==a.pixels.length)||!Number.isSafeInteger(a.w*a.h*4))return null;
  const points=[];
  const project=(q,halo=0)=>{const samples=[[q[0],q[1]],[q[0],q[3]],[q[2],q[1]],[q[2],q[3]]].map(([x,y])=>{const p=a.point(x,y);if(frames.some(f=>!same(f.point(x,y),p)))throw Error('viewport');points.push({x,y,p});return p;});return [Math.floor(Math.min(...samples.map(p=>p[0])))-halo,Math.floor(Math.min(...samples.map(p=>p[1])))-halo,Math.ceil(Math.max(...samples.map(p=>p[0])))+halo,Math.ceil(Math.max(...samples.map(p=>p[1])))+halo];};
  const selected=sourceScopes.map(q=>({bounds:project(q),count:0})),protectedPixels=protectedScopes.map(q=>project(q,1)),inside=(q,x,y)=>q[0]<=x&&x<q[2]&&q[1]<=y&&y<q[3];let margin=0,count=0;
  const changed=i=>original.pixels[i]!==clean.pixels[i]||original.pixels[i+1]!==clean.pixels[i+1]||original.pixels[i+2]!==clean.pixels[i+2];
  for(let i=0;i<a.pixels.length;i+=4){
   if(frames.some(f=>f.pixels[i+3]!==255)||hidden.pixels[i]!==clean.pixels[i]||hidden.pixels[i+1]!==clean.pixels[i+1]||hidden.pixels[i+2]!==clean.pixels[i+2])return null;
   if(!changed(i))continue;
   const x=i/4%a.w,y=Math.floor(i/4/a.w);if(protectedPixels.some(q=>inside(q,x,y))||clean.pixels[i]!==255||clean.pixels[i+1]!==255||clean.pixels[i+2]!==255)return null;
   const owner=selected.find(q=>inside(q.bounds,x,y));if(owner)owner.count++;else margin++;count++;
  }
  if(!selected.every(q=>q.count>0))return null;
  // Sparse exact mask: allocate only the independently observed changed
  // source pixels. Release all three original render frames before worker
  // reads. No approximation, color threshold or geometric expansion.
  const indices=new Uint32Array(count),colors=new Uint32Array(count);
  for(let i=0,j=0;i<a.pixels.length;i+=4)if(changed(i)){indices[j]=i/4;colors[j++]=(original.pixels[i]<<16)|(original.pixels[i+1]<<8)|original.pixels[i+2];}
  return {w:a.w,h:a.h,points,indices,colors,margin};
 }catch{return null;}
}
function matchSamePageWorkerMask(mask,worker,workerHidden,workerClean){
 try{
  const frames=[worker,workerHidden,workerClean],a=worker;if(!mask||!independentNativeParagraphFrames(frames)||a.pixels.length!==mask.w*mask.h*4||frames.some(f=>f.w!==mask.w||f.h!==mask.h||f.pixels.length!==a.pixels.length||mask.points.some(q=>!same(f.point(q.x,q.y),q.p))))return false;
  let j=0;
  for(let i=0;i<a.pixels.length;i+=4){
   if(frames.some(f=>f.pixels[i+3]!==255)||workerHidden.pixels[i]!==workerClean.pixels[i]||workerHidden.pixels[i+1]!==workerClean.pixels[i+1]||workerHidden.pixels[i+2]!==workerClean.pixels[i+2])return false;
   const delta=worker.pixels[i]!==workerClean.pixels[i]||worker.pixels[i+1]!==workerClean.pixels[i+1]||worker.pixels[i+2]!==workerClean.pixels[i+2],selected=j<mask.indices.length&&mask.indices[j]===i/4;
   if(delta!==selected)return false;if(!selected)continue;
   if(((worker.pixels[i]<<16)|(worker.pixels[i+1]<<8)|worker.pixels[i+2])!==mask.colors[j++]||workerClean.pixels[i]!==255||workerClean.pixels[i+1]!==255||workerClean.pixels[i+2]!==255)return false;
  }
  return j===mask.indices.length?Object.freeze({removedExteriorPixels:mask.margin,workerPreserved:true,independentVisibilityEqual:true}):false;
 }catch{return false;}
}
export function readReviewedGenericSamePageOutput(token){
 const r=samePageOutputs.get(token);return r?.live()?Object.freeze({page:r.page,sourceSHA:r.sourceSHA,finalSHA:r.finalSHA,proofs:r.proofs,readOutput:()=>r.live()?r.final.slice():null,current:r.live,sourceOnly:true,paintAuthority:false,physicalAcceptance:'held'}):null;
}
export async function verifyReviewedGenericSamePageOutput({sourceToken,assembly,output,open,createCanvas,signal,current=()=>false}={}){
 try{
  const s=samePageSources.get(sourceToken),a=readOwnedGenericPagePaint(assembly),r=s?.r;if(!s?.live()||!a||a.candidateSHA!==s.combined.outputSHA||!bytes(output)||typeof current!=='function'||typeof open!=='function'||typeof createCanvas!=='function'||a.pages.length!==1||a.pages[0].page!==r.p.page||a.pages[0].operations.length!==r.records.length)return null;
  const clean=s.combined.bytes,final=output.slice();if(!equalBytes(clean,a.readCandidate())||!equalBytes(final,a.readOutput()))return null;
  const records=[];for(const op of a.pages[0].operations){const stamp=stamps.get(op.ownerReceipt);if(!stamp?.binding||stamp.fringeSourceToken&&stamp.fringeSourceToken!==sourceToken||stamp.pageToken!==r.pageToken||!r.records.some(q=>q.token===stamp.targetToken)||records.some(q=>q.targetToken===stamp.targetToken)||!a.matchesOperation(r.p.page,op.ownerReceipt,op.operationIdentity,stamp.operation))return null;records.push(stamp);}
  let valid=true;const live=()=>{try{return valid=valid&&!signal?.aborted&&current()===true&&s.live()&&a.current()===true&&equalBytes(output,final)&&records.every(q=>q.live());}catch{return valid=false;}};
  const originalOmission=r.proof.readOmission(),originalHidden=r.proof.readVisibility();
  if(!live()||await sha(originalOmission)!==r.proof.omissionSHA||await sha(originalHidden)!==r.proof.visibilitySHA||await sha(s.workerFinal)!==s.w.finalSHA||await sha(clean)!==s.combined.outputSHA||await sha(s.hidden.bytes)!==s.hidden.outputSHA||await sha(final)!==a.outputSHA||!live())return null;
  const protectedScopes=[...r.p.rows.filter(q=>!r.ordinals.includes(q.ordinal)).map(q=>q.scope),...(r.p.vector?.rects??[]),...s.w.scopes],sourceScopes=r.p.rows.filter(q=>r.ordinals.includes(q.ordinal)).map(q=>q.scope),targetScopes=records.map(q=>q.allowed),declaredScopes=records.map(q=>q.scope),proofs=[],seen=new WeakSet(),buffers=new WeakSet(),opener=data=>open(data,{disableFontFace:false,fontExtraProperties:true});
  let displaySeal=null;
  for(const scale of scales){
   const read=async data=>{if(!live())return null;const v=await readReviewedSingletonHostPageAtScale(opener,data,r.p.page,createCanvas,signal,scale);if(!v||!live()||v.rotation!==0||v.pages!==r.p.doc.sections.length||!same(v.view,r.p.section.view.viewBox)||v.renders.length!==1)return null;const f=v.renders[0];if(seen.has(f)||buffers.has(f.pixels.buffer))return null;seen.add(f);buffers.add(f.pixels.buffer);return v;};
   let original=await read(r.original),visibleHidden=await read(originalHidden),originalClean=await read(originalOmission);
   if(!original||!visibleHidden||!originalClean||!same(original.nativeItems,visibleHidden.nativeItems)||!same(original.rawItems,visibleHidden.rawItems))return null;
   const mask=deriveSamePageSourceMask(original.renders[0],visibleHidden.renders[0],originalClean.renders[0],sourceScopes,protectedScopes);if(!mask||!live())return null;
   // The independently proved default-mode original at the existing direct
   // singleton scale is retained only as an exact full-frame digest and
   // viewport basis. No second source proof or raw raster is retained.
   const originalSHA=scale===1?await sha(original.renders[0].pixels.slice()):null;
   const displayBasis=scale===1?[[0,0],[1,0],[0,1]].map(q=>original.renders[0].point(...q)):null;
   const displaySize=scale===1?[original.renders[0].w,original.renders[0].h]:null;
   original=visibleHidden=originalClean=null;
   let worker=await read(s.workerFinal),workerHidden=await read(s.hidden.bytes);const workerClean=await read(clean);
   if(!worker||!workerHidden||!workerClean||!same(worker.nativeItems,workerHidden.nativeItems)||!same(worker.rawItems,workerHidden.rawItems))return null;
   const proof=matchSamePageWorkerMask(mask,worker.renders[0],workerHidden.renders[0],workerClean.renders[0]);if(!proof||!live())return null;worker=workerHidden=null;
   const result=await read(final);
   if(!result||!same(workerClean.nativeItems,result.nativeItems)||!same(workerClean.rawItems,result.rawItems)||!verifyStampPixels(workerClean.renders[0],result.renders[0],targetScopes,protectedScopes,declaredScopes,records.map(q=>q.used))||!live())return null;
   if(scale===1){const f=result.renders[0];if(!originalSHA||!same(displayBasis,[[0,0],[1,0],[0,1]].map(q=>f.point(...q)))||f.w!==displaySize[0]||f.h!==displaySize[1]||!live())return null;
    const viewport=r.p.section.view.clone({scale:1,rotation:0,offsetX:0,offsetY:0,dontFlip:false});
    if(!Array.isArray(viewport.transform)||viewport.transform.length!==6||!viewport.transform.every(Number.isFinite)||!same(displayBasis,[[0,0],[1,0],[0,1]].map(q=>viewport.convertToViewportPoint(...q)))||Math.ceil(viewport.width)!==f.w||Math.ceil(viewport.height)!==f.h)return null;
    displaySeal=Object.freeze({w:f.w,h:f.h,transform:Object.freeze(viewport.transform.slice()),basis:Object.freeze(displayBasis.map(q=>Object.freeze(q.slice()))),view:Object.freeze(result.view.slice()),originalSHA,finalSHA:await sha(f.pixels.slice())});if(!live())return null;}
   proofs.push(Object.freeze({scale,...proof}));
  }
  if(!live()||!displaySeal)return null;const token=Object.freeze({});samePageOutputs.set(token,{displaySeal,doc:r.p.doc,original:r.original,page:r.p.page,sourceSHA:r.p.edition,finalSHA:a.outputSHA,proofs:Object.freeze(proofs),final,live});return token;
 }catch{return null;}
}

// Render the actual two UI canvases at the already proved direct singleton
// scale with the same white-backed default PDF.js renderer. Full-frame
// digest and current raster identity tie the visible frame to independent
// original/source-omission/target/worker/protected pixel proof above.
export async function renderReviewedGenericSamePagePreview({token,canvases,open,signal,current=()=>false}={}){
 const r=samePageOutputs.get(token),seal=r?.displaySeal;let valid=true;
 try{
  if(!r?.live()||!seal||!dense(canvases)||canvases.length!==2||canvases[0]===canvases[1]||typeof open!=='function'||typeof current!=='function')return null;
  const refs=canvases.slice(),frames=[],viewports=[];
  const live=()=>{try{return valid=valid&&!signal?.aborted&&current()===true&&r.live()&&canvases.length===2&&refs.every((c,i)=>canvases[i]===c);}catch{return valid=false;}};
  const basis=vp=>[[0,0],[1,0],[0,1]].map(q=>vp.convertToViewportPoint(...q));
  const exactView=vp=>vp.scale===1&&vp.rotation===0&&same(vp.transform,seal.transform)&&same(basis(vp),seal.basis);
  const samePixels=(a,b)=>a instanceof Uint8ClampedArray&&b instanceof Uint8ClampedArray&&a.length===b.length&&Uint8ClampedArray.prototype.every.call(a,(v,i)=>v===b[i]);
  const frameCurrent=f=>{try{
   if(!live()||f.canvas.width!==seal.w||f.canvas.height!==seal.h||f.canvas.getContext('2d')!==f.context||f.context.canvas!==f.canvas||f.context.getContextAttributes?.()?.alpha!==true||f.context.getContextAttributes?.()?.colorSpace!=='srgb'||!exactView(f.viewport))return false;
   const actual=f.context.getImageData(0,0,seal.w,seal.h).data;return samePixels(actual,f.pixels);
  }catch{return false;}};
  if(!live())return null;
  for(const [i,data] of [r.original,r.final].entries()){
   let task;
   try{
    if(!live())return null;
    task=open(data.slice(),{disableFontFace:false,fontExtraProperties:true});
    const doc=await task.promise,page=await doc.getPage(r.page),vp=page.getViewport({scale:1}),canvas=refs[i];
    if(!live()||doc.numPages!==r.doc.sections.length||page.rotate!==0||!same(page.view,seal.view)||!exactView(vp)||Math.ceil(vp.width)!==seal.w||Math.ceil(vp.height)!==seal.h)return null;
    canvas.width=seal.w;canvas.height=seal.h;const context=prepareReviewedSingletonHostRasterContext(canvas);
    if(!context||!live())return null;
    await page.render({canvas,viewport:vp,background:'white'}).promise;
    if(!live()||canvas.getContext('2d')!==context)return null;
    const pixels=context.getImageData(0,0,seal.w,seal.h).data;
    if(!(pixels instanceof Uint8ClampedArray)||pixels.length!==seal.w*seal.h*4||pixels.some((v,i)=>i%4===3&&v!==255))return null;
    const frame={canvas,context,viewport:vp,pixels:pixels.slice()};frames.push(frame);viewports.push(vp);
    if(await sha(frame.pixels)!==(i===0?seal.originalSHA:seal.finalSHA)||!frames.every(frameCurrent))return null;
   }finally{await task?.destroy().catch(()=>{});}
  }
  const displayCurrent=()=>{try{return valid=valid&&live()&&frames.length===2&&frames.every(frameCurrent);}catch{return valid=false;}};
  return displayCurrent()?Object.freeze({viewport:viewports[0],current:displayCurrent}):null;
 }catch{return null;}
}

// Mixed composition accepts only the private collector's complete realized
// ledger lease. No public caller can nominate, shrink, or reconstruct a page
// set from genuine individual part tokens. Prior source/worker proof remains.
const mixedOwnerOutputs=new WeakMap(),mixedOwnerConsumed=new WeakSet();
export function readReviewedGenericMixedOwnerOutput(token){
 const r=mixedOwnerOutputs.get(token);return r?.live()?Object.freeze({sourceSHA:r.sourceSHA,baseSHA:r.baseSHA,finalSHA:r.finalSHA,pages:r.pages,samePage:r.samePage,disjointPages:r.disjointPages,readOutput:()=>r.live()?r.final.slice():null,current:r.live,sourceOnly:true,paintAuthority:false,physicalAcceptance:'held'}):null;
}
export async function composeReviewedGenericMixedOwnerPages(args={}){
 try{
  if(!args||['samePageToken','parts','expectedPages'].some(k=>Object.hasOwn(args,k)))return null;
  const {batchToken,source,open,createCanvas,signal,current=()=>false}=args,batch=readReviewedGenericMixedBatch(batchToken);
  if(!batch||!Object.isFrozen(batch)||batch.source!==source||typeof batch.current!=='function')return null;
  const {samePageToken,parts,expectedPages}=batch;
  const base=samePageOutputs.get(samePageToken);if(!base||mixedOwnerConsumed.has(samePageToken)||!dense(parts)||!Object.isFrozen(parts)||!parts.length||parts.length>3||new Set(parts).size!==parts.length||!dense(expectedPages)||!Object.isFrozen(expectedPages)||expectedPages.length!==parts.length+1||typeof open!=='function'||typeof createCanvas!=='function'||typeof current!=='function'||!bytes(source)||signal?.aborted)return null;
  const records=parts.map(t=>fullOwnerParts.get(t));
  if(records.some((r,i)=>!r||mixedOwnerConsumed.has(parts[i])||r.doc!==base.doc||r.sourceSHA!==base.sourceSHA||r.page===base.page||!equalBytes(r.original,base.original))||new Set(records.map(r=>r.page)).size!==records.length||!equalBytes(source,base.original))return null;
  const pages=[base.page,...records.map(r=>r.page)].sort((a,b)=>a-b);
  if(!same(expectedPages,pages))return null;
  const refs=parts.slice(),seal=source.slice();let valid=true;const live=()=>{try{
   if(!valid||signal?.aborted||current!==batch.current&&current()!==true)return valid=false;
   // The static private reader proves the entire frozen collector ledger,
   // same-page proof and every disjoint part current in this synchronous
   // read. No need to recursively call those identical checks again.
   // A distinct external guard still runs before the reader, and the
   // source byte check is after it. Nothing is cached across boundaries.
   const fresh=readReviewedGenericMixedBatch(batchToken);
   return valid=valid&&fresh===batch&&same(expectedPages,pages)&&parts.length===refs.length&&refs.every((t,i)=>parts[i]===t&&fullOwnerParts.get(t)===records[i])&&equalBytes(source,seal);
  }catch{return valid=false;}};
  if(!live()||await sha(seal)!==base.sourceSHA||await sha(base.final)!==base.finalSHA||!live())return null;
  // Consume once immediately before joining. A failed or superseded mixed
  // attempt cannot re-use any of its page-part capabilities.
  if(mixedOwnerConsumed.has(samePageToken)||refs.some(t=>mixedOwnerConsumed.has(t)))return null;mixedOwnerConsumed.add(samePageToken);for(const t of refs)mixedOwnerConsumed.add(t);
  const disjoint=records.map(r=>({page:r.page,clean:r.clean.slice(),final:r.final.slice()})).sort((a,b)=>a.page-b.page);
  const joined=await joinNativeDisjointPartsIntoProvedBase({source:seal,sourceSha:base.sourceSHA,base:base.final,baseSHA:base.finalSHA,basePage:base.page,parts:disjoint,current:live});
  if(!joined||!live()||!same(joined.pages,pages))return null;
  const seen=new WeakSet(),buffers=new WeakSet(),expected=[{page:base.page,final:base.final},...disjoint].sort((a,b)=>a.page-b.page);
  for(const part of expected)for(const scale of scales)for(const mode of ['default','outline']){
   if(!live())return null;const disableFontFace=mode==='outline',read=disableFontFace?readReviewedSingletonPageAtScale:readReviewedSingletonHostPageAtScale,opener=data=>open(data,{disableFontFace,...(!disableFontFace?{fontExtraProperties:true}:{})});
   const a=await read(opener,part.final,part.page,createCanvas,signal,scale);if(!a||!live())return null;const b=await read(opener,joined.bytes,part.page,createCanvas,signal,scale);
   if(!live()||!a||!b||a.pages!==b.pages||a.rotation!==0||b.rotation!==0||!same(a.view,b.view)||!same(a.nativeItems,b.nativeItems)||!same(a.rawItems,b.rawItems))return null;
   const frames=[...a.renders,...b.renders];if(frames.length!==2||!independentNativeParagraphFrames(frames))return null;for(const f of frames){if(seen.has(f)||buffers.has(f.pixels.buffer))return null;seen.add(f);buffers.add(f.pixels.buffer);}
   const [x,y]=frames;if(x.w!==y.w||x.h!==y.h||x.pixels.length!==y.pixels.length||x.pixels.some((v,i)=>v!==y.pixels[i]||i%4===3&&v!==255))return null;
  }
  if(!live()||await sha(joined.bytes)!==joined.finalSHA||!live())return null;const token=Object.freeze({});mixedOwnerOutputs.set(token,{sourceSHA:base.sourceSHA,baseSHA:base.finalSHA,finalSHA:joined.finalSHA,pages:Object.freeze(pages.slice()),samePage:base.page,disjointPages:Object.freeze(disjoint.map(r=>r.page)),final:joined.bytes.slice(),live});return token;
 }catch{return null;}
}

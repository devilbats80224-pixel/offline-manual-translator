import {ordinaryPreviewAbortOrigin} from './ordinary-preview-cancellation.mjs';
import {capturePassivePreviewLinkScopes,captureOrdinarySourceLinkScopes} from './passive-preview-link-scope.mjs';
// One exact selected native-page source reader. The opaque session is
// local to the actual adaptive Preview owner loop. It does not grant
// semantic/paint/Save authority or retain a browser cache across uploads.
import {reviewedFixedBytes,copyReviewedFixedBytes,equalReviewedFixedBytes} from './native-reviewed-fixed-bytes.mjs';
import {adjacentOperatorSnapshot,captureAdjacentOperatorCurrent} from './rotated-native-frame.mjs';
import {extractNativePdfPageText} from './native-page-text.mjs';
import {nativeItemOwnershipForPage,captureNativeRawGraphLease} from './native-item-ownership.mjs';
import {readPdfDirectOriginalLease,readPdfDirectOriginalLeaseSourceScope} from './pdf-preview-session.mjs';
import {createOrdinaryVisualBoundaryCheck} from './ordinary-visual-boundary.mjs';
const sessions=new WeakMap(),uploadPages=new WeakMap(),uploadRawPages=new WeakMap(),uploadSessionRawPages=new WeakMap(),uploadSceneRefusals=new WeakMap();
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const hash=async bytes=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),n=>n.toString(16).padStart(2,'0')).join('');
const own=(o,k)=>Object.getOwnPropertyDescriptor(o??{},k)?.value;
// Retain the exact source-native item/annotation/viewport data once. No
// application getter or toJSON is invoked at later source IR boundaries.
function ownSourceGraphCurrent(value,{retainFunctions=false}={}){
 try{
  const records=[],seen=new Set();let nodes=0;
  const visit=(x,depth=0)=>{
   if(retainFunctions&&typeof x==='function')return true;
   if(x===undefined||x===null||typeof x==='string'||typeof x==='boolean'||typeof x==='number'&&Number.isFinite(x))return true;
   if(typeof x!=='object'||depth>12||++nodes>65536||seen.has(x))return false;
   const array=Array.isArray(x),proto=Object.getPrototypeOf(x);if(proto!==(array?Array.prototype:Object.prototype)&&proto!==null)return false;
   const keys=Reflect.ownKeys(x);if(keys.some(k=>typeof k!=='string')||array&&(keys.length!==own(x,'length')+1||keys.some((k,i)=>k!==(i===own(x,'length')?'length':String(i)))))return false;
   seen.add(x);const entries=keys.map(k=>{const d=Object.getOwnPropertyDescriptor(x,k);if(!d||!Object.hasOwn(d,'value')||!visit(d.value,depth+1))throw Error('source-data');return [k,d.value];});seen.delete(x);records.push({x,proto,entries});return true;
  };
  if(!visit(value))return null;let valid=true;return ()=>{if(!valid)return false;try{return valid=records.every(({x,proto,entries})=>Object.getPrototypeOf(x)===proto&&Reflect.ownKeys(x).length===entries.length&&entries.every(([k,v])=>{const d=Object.getOwnPropertyDescriptor(x,k);return d&&Object.hasOwn(d,'value')&&Object.is(d.value,v);}));}catch{return valid=false;}};
 }catch{return null;}
}
// The actual original upload task supplies a page's native extraction only
// once. Its public layout units may later acquire translated tr/put values;
// the original raw/native source and every other own field remain exact.
function uploadNativeSectionCurrent(section,view,proofRows,page){
 try{
  const units=own(section,'units');if(!Array.isArray(units)||own(section,'p')!==page||own(section,'view')!==view||Reflect.ownKeys(units).length!==units.length+1)return null;
  const rows=[];
  for(let i=0;i<units.length;i++){
   const u=own(units,String(i));if(!u)return null;
   const keys=Reflect.ownKeys(u);if(keys.some(k=>typeof k!=='string'))return null;
   const mutable=k=>k==='tr'||k==='put';
   const entries=keys.filter(k=>!mutable(k)).map(k=>{const d=Object.getOwnPropertyDescriptor(u,k);if(!d||!Object.hasOwn(d,'value'))throw Error('upload-native-data');return [k,d.value];});
   const dynamic=()=>{const tr=Object.getOwnPropertyDescriptor(u,'tr'),put=Object.getOwnPropertyDescriptor(u,'put');return !!tr&&Object.hasOwn(tr,'value')&&(tr.value===null||typeof tr.value==='string')&&!!put&&Object.hasOwn(put,'value')&&typeof put.value==='function';};
   if(!dynamic())return null;rows.push({u,entries,dynamic});
  }
  const source=ownSourceGraphCurrent([rows.map(r=>r.entries),proofRows],{retainFunctions:true});if(!source)return null;
  let valid=true;return ()=>{if(!valid)return false;try{
   return valid=own(section,'p')===page&&own(section,'view')===view&&own(section,'units')===units&&Reflect.ownKeys(units).length===rows.length+1&&rows.every(({u,entries,dynamic},i)=>{
    if(own(units,String(i))!==u||!dynamic())return false;
    const keys=Reflect.ownKeys(u).filter(k=>k!=='tr'&&k!=='put');
    return keys.length===entries.length&&entries.every(([k,v],j)=>keys[j]===k&&Object.is(own(u,k),v)&&Object.hasOwn(Object.getOwnPropertyDescriptor(u,k)??{},'value'));
   })&&source();
  }catch{return valid=false;}};
 }catch{return null;}
}
// A large genuine ordinary source scene must not require a second raw
// extraction merely because the strict single operator graph cannot fit
// one proof buffer. Split its exact own-data graph into independently
// bounded chunks while binding every original array entry and order.
// This is ordinary source custody only, never strict native authority.
function captureOrdinaryChunkedOperatorScene(list,OPS){
 try{
  const fn=own(list,'fnArray'),args=own(list,'argsArray');if(!Array.isArray(fn)||!Array.isArray(args)||fn.length!==args.length||!fn.length)return null;
  const count=fn.length,chunks=[];const add=(start,end)=>{
   const view={fnArray:fn.slice(start,end),argsArray:args.slice(start,end)};
   // A genuine single source operand cannot be divided into different PDF
   // operators, whether it is text, vector path or raster data. Seal its
   // actual complete own-data graph with the existing ordinary-only route;
   // no paint/strict native authority follows from this source custody.
   const ordinarySingleOperator=end-start===1&&Number.isSafeInteger(fn[start]);
   const snap=adjacentOperatorSnapshot(view,{retainCurrent:true})??(ordinarySingleOperator?adjacentOperatorSnapshot(view,{retainCurrent:true,genericOwned:true,completeCurrentGraph:true}):null),current=snap&&captureAdjacentOperatorCurrent(view,snap);
   if(current){chunks.push({start,end,view,current});return true;}
   if(end-start<=1)return false;const mid=start+Math.floor((end-start)/2);return add(start,mid)&&add(mid,end);
  };
  for(let start=0;start<count;start+=512)if(!add(start,Math.min(count,start+512)))return null;
  let valid=true;const current=()=>{try{return valid=valid&&own(list,'fnArray')===fn&&own(list,'argsArray')===args&&fn.length===count&&args.length===count&&chunks.every(c=>c.current()&&c.view.fnArray.every((v,i)=>Object.is(own(fn,String(c.start+i)),v)&&Object.is(own(args,String(c.start+i)),c.view.argsArray[i])));}catch{return valid=false;}};
  return current()?Object.freeze({current,chunkCount:chunks.length,operatorCount:count,sourceOnly:true}):null;
 }catch{return null;}
}
const ordinaryOperatorScenes=new WeakSet();
export function currentOrdinaryVisualOperatorScene(artifact,{page,list}={}){
 try{return ordinaryOperatorScenes.has(artifact)&&artifact.page===page&&artifact.list===list&&artifact.current()===true?artifact:null;}catch{return null;}
}
// Only the actual live direct-source lease can read the initial upload page.
// No caller-supplied native text, operator list, section or owner metadata is
// accepted. The private registry is tied to the original PDF.js document, not
// a file name/cache; after close the new parser cannot reuse the old artifact.
// Source parser reuse is not a semantic/corpus approval. Every genuinely
// uploaded bounded exact PDF identity, including an unseen manual, may use
// its own actual original loading task. The private lease still hashes the
// actual bytes; unsupported pages retain ordinary extraction.
export function canShareAdaptiveUploadSource({identify,edition,byteLength,lite=false,host=false}={}){
 return identify===true&&lite===false&&host===false&&typeof edition==='string'&&/^[a-f0-9]{64}$/u.test(edition)&&Number.isSafeInteger(byteLength)&&byteLength>=14;
}
export async function readAdaptiveUploadSourcePage({directLease,source,edition,page,sections,OPS,reuseCurrent=false}={}){
 try{
  const pdf=readPdfDirectOriginalLease(directLease,{source,edition});
  if(!pdf||!Array.isArray(sections)||!OPS||!Number.isSafeInteger(page)||page<1||!Number.isSafeInteger(pdf.numPages)||page>pdf.numPages)return null;
  let pages=uploadPages.get(pdf);if(!pages){pages=new Map();uploadPages.set(pdf,pages);}if(pages.has(page)){const saved=pages.get(page);if(reuseCurrent!==true||saved.edition!==edition||saved.sections!==sections||!saved.structural()||readPdfDirectOriginalLease(directLease,{source,edition})!==pdf)return null;const d=saved.data;return {page:d.page,view:d.view,raw:d.raw,list:d.list,annotations:d.annotations,extracted:{section:d.independent,operatorList:d.list},retained:true};}
  const current=()=>readPdfDirectOriginalLease(directLease,{source,edition})===pdf;
  const pg=await pdf.getPage(page);if(!current()||pg.pageNumber!==page)return null;
  const view=pg.getViewport({scale:1}),raw=await pg.getTextContent(),rawCurrent=ownSourceGraphCurrent(raw);
  if(!current())return null;
  // Existing native extraction may already need this actual operator list.
  // Reuse the genuine returned list rather than call getOperatorList twice.
  const extracted=await extractNativePdfPageText({pg,raw,view,p:page,OPS}),independent=extracted?.section;
  if(!independent||!current())return null;
  // Initial native raw source custody is independent of optional full scene
  // proof (operator graph, annotations, raster geometry). Do not discard the
  // already authenticated extraction merely because another component held.
  const nativeRawCurrent=rawCurrent??captureNativeRawGraphLease(raw),nativeOwnerGraph=nativeItemOwnershipForPage(independent);
  if(pg.rotate===0&&nativeRawCurrent?.()===true&&nativeOwnerGraph?.rows.some(r=>r?.role==='native-extraction-source-items-only'&&r.indices?.length)){
   let saved=uploadRawPages.get(pdf);if(!saved){saved=new Map();uploadRawPages.set(pdf,saved);}
   const nativeGraphCurrent=captureNativeRawGraphLease(raw);
   // Bind immutable source metadata to both the current parser and its exact
   // private upload. The parser-specific scene/graphics stay parser-owned.
   let live=true;const localSeal=()=>{try{return live=live&&nativeRawCurrent()===true;}catch{return live=false;}};
   if(localSeal()){
    const entry=Object.freeze({edition,sections,section:independent,page:pg,raw,current:localSeal,viewport:JSON.stringify([view.rotation,view.width,view.height,view.viewBox,view.transform])});
    saved.set(page,entry);
    const sourceScope=nativeGraphCurrent?readPdfDirectOriginalLeaseSourceScope(directLease,{source,edition})?.scope:null;
    if(sourceScope){
     let stable=true;const rawSeal=()=>{try{return stable=stable&&localSeal()&&nativeGraphCurrent()===true;}catch{return stable=false;}};
     let owner=uploadSessionRawPages.get(sourceScope);if(!owner){owner=new Map();uploadSessionRawPages.set(sourceScope,owner);}
     // Retain no old PDF.js page proxy in the parser-independent raw cache.
     owner.set(page,Object.freeze({edition,sections,section:independent,raw,current:rawSeal,viewport:entry.viewport,ownerProofStamp:JSON.stringify(nativeOwnerGraph)}));
    }
   }
  }
  const list=extracted.operatorList??await pg.getOperatorList();
  let annotations=null;try{annotations=await pg.getAnnotations({intent:'any'});}catch{/* Unsupported annotation state keeps old selected route. */}
  if(!current())return null;
  let retained=false;
  let refusals=uploadSceneRefusals.get(pdf);if(!refusals){refusals=new Map();uploadSceneRefusals.set(pdf,refusals);}
  const refuse=reason=>{if(!refusals.has(page))refusals.set(page,reason);return false;};
  const inputRefusal=pg.rotate!==0?'rotation':rawCurrent?.()!==true?'raw-graph':!Array.isArray(raw?.items)?'raw-items':!Array.isArray(annotations)?'annotations':!Array.isArray(list?.fnArray)?'operator-array':null;
  if(inputRefusal)refuse(inputRefusal);
  else{
   const operator=list.fnArray.length<=6000?adjacentOperatorSnapshot(list,{retainCurrent:true}):null,strictOperatorCurrent=operator&&captureAdjacentOperatorCurrent(list,operator),ordinaryScene=strictOperatorCurrent?null:captureOrdinaryChunkedOperatorScene(list,OPS),rawOperatorCurrent=strictOperatorCurrent??ordinaryScene?.current,proofRows=nativeItemOwnershipForPage(independent)?.rows;
   const items=raw.items,viewBox=view.viewBox,transform=view.transform,listFn=own(list,'fnArray'),listArgs=own(list,'argsArray'),viewportFields=['rotation','scale','userUnit','offsetX','offsetY','width','height'].map(k=>[k,own(view,k)]),metadata=ownSourceGraphCurrent([viewBox,transform]),strictLinkProof=capturePassivePreviewLinkScopes(annotations,viewBox),linkProof=strictLinkProof??captureOrdinarySourceLinkScopes(annotations,viewBox,items),extractedCurrent=proofRows&&uploadNativeSectionCurrent(independent,view,proofRows,page);
   const proofRefusal=!rawOperatorCurrent?'operator-proof':!metadata?'viewport-proof':!linkProof?.current()?'link-proof':!extractedCurrent?'extracted-proof':!proofRows.some(r=>r?.role==='native-extraction-source-items-only'&&r.indices?.length)?'native-role':null;
   if(proofRefusal)refuse(proofRefusal);
   else{
    let valid=true;const structural=()=>{if(!valid)return false;try{
     const reason=pg.pageNumber!==page||pg.rotate!==0?'structural-page':own(raw,'items')!==items||own(view,'viewBox')!==viewBox||own(view,'transform')!==transform||!viewportFields.every(([k,v])=>Object.is(own(view,k),v))?'structural-fields':!rawCurrent()?'structural-raw':!metadata()?'structural-viewport':!linkProof.current()?'structural-link':own(list,'fnArray')!==listFn||own(list,'argsArray')!==listArgs?'structural-operator-array':!rawOperatorCurrent()?'structural-operator-proof':!extractedCurrent()?'structural-extracted':null;
     return reason?(valid=refuse(reason)):true;
    }catch{return valid=refuse('structural-exception');}};
    if(!current())refuse('lease');
    else if(structural()){
     const data=Object.freeze({task:null,pdf,page:pg,raw,list,view,annotations,independent,proofRows,operatorSeal:operator?.seal??null,ordinarySceneOnly:!!ordinaryScene||!strictLinkProof,operatorChunkCount:ordinaryScene?.chunkCount??1});
     pages.set(page,Object.freeze({edition,sections,data,structural}));retained=true;
    }
   }
  }
  return current()?{page:pg,view,raw,list,annotations,extracted,retained}:null;
 }catch{return null;}
}
// The actual direct reader owns the retained page resources until its close.
// Only the same initial branded PDF doc/page and current source can defer
// the ordinary per-page cleanup; copied or stale artifacts cannot.
export function retainedAdaptiveUploadPage({directLease,source,edition,page,section}={}){
 try{const pdf=readPdfDirectOriginalLease(directLease,{source,edition}),saved=pdf&&uploadPages.get(pdf)?.get(page?.pageNumber);return !!saved&&saved.edition===edition&&saved.data.page===page&&saved.data.independent===section&&saved.structural()&&readPdfDirectOriginalLease(directLease,{source,edition})===pdf;}catch{return false;}
}
// Borrow only the already parsed, exact page values for same-page ordinary
// geometry/visual consumers. No new parser, no new target proof, and the
// immutable source graph is checked again at the composition boundary.
export function readRetainedAdaptiveUploadPageScene({directLease,source,edition,page,section,onStage}={}){
 const held=reason=>{try{onStage?.('retained-physical-initial-scene-'+reason+'-held');}catch{}return null;};
 try{
  const pdf=readPdfDirectOriginalLease(directLease,{source,edition}),saved=pdf&&uploadPages.get(pdf)?.get(page?.pageNumber),refusals=pdf&&uploadSceneRefusals.get(pdf);
  if(!saved)return held(refusals?.get(page?.pageNumber)??'unavailable');
  if(saved.edition!==edition||saved.data.page!==page||saved.data.independent!==section)return held('owner-identity');
  if(!saved.structural())return held(refusals?.get(page?.pageNumber)??'structural-exception');
  let valid=true;const current=()=>{try{return valid=valid&&saved.structural()&&readPdfDirectOriginalLease(directLease,{source,edition})===pdf;}catch{return valid=false;}};
  if(!current())return held(refusals?.get(page?.pageNumber)??'lease');
  // The initial registry already sealed the complete native owner and
  // operator scene under this exact original upload parser. Ordinary
  // preview consumers may use that same graph before opening any owner
  // source session. No independent raw/operator parse or Save authority.
  const scene=Object.freeze({...saved.data,current,terminal:current,leaseCurrent:current,sourceOnly:true,paintAuthority:false,saveAuthority:false});
  ordinaryOperatorScenes.add(scene);return scene;
 }catch{return null;}
}
// Ordinary-only source metadata. This does not retain image/paint resources,
// change native ownership, or issue native/Save authority. Every consumer
// still independently verifies its live operator, geometry and foreign ink.
export function readRetainedAdaptiveUploadPageRaw({directLease,source,edition,page,section,onStage}={}){
 const held=reason=>{try{onStage?.('retained-raw-cache-'+reason+'-held');}catch{}return null;};
 try{
  const pdf=readPdfDirectOriginalLease(directLease,{source,edition});if(!pdf)return held('lease');
  const saved=uploadRawPages.get(pdf)?.get(page?.pageNumber);if(!saved)return held('absent');
  if(saved.edition!==edition)return held('edition');
  if(saved.page!==page||page.rotate!==0)return held('page');
  if(saved.section!==section||saved.sections[page.pageNumber-1]!==section||section.p!==page.pageNumber)return held('section');
  if(!saved.current())return held('source-seal');
  let valid=true;const current=()=>{if(!valid)return false;try{return valid=readPdfDirectOriginalLease(directLease,{source,edition})===pdf&&uploadRawPages.get(pdf)?.get(page.pageNumber)===saved&&saved.sections[page.pageNumber-1]===section&&section.p===page.pageNumber&&page.rotate===0&&saved.current();}catch{return valid=false;}};
  return current()?Object.freeze({raw:saved.raw,current,sourceOnly:true,paintAuthority:false,saveAuthority:false}):held('current');
 }catch{return held('exception');}
}
// The common ordinary fallback can reuse the actual initial owner graph
// after the *same private upload* recreates its PDF.js task. A new parser
// gets new process-local font names; do not relax native graph comparison.
// Instead, bind the original graph, section, exact uploaded bytes and the
// independently authenticated actual current page/viewport. No previous
// operator list, image, target, or native/Save permission is carried.
export async function readRetainedAdaptiveCurrentUploadPageRaw(args={}){
 let first=null;const local=readRetainedAdaptiveUploadPageRaw({...args,onStage:s=>{first=s;}});
 if(local)return local;
 const note=s=>{try{args.onStage?.(s);}catch{}},held=s=>{note(s);return null;};
 if(first!=='retained-raw-cache-absent-held'&&first!=='retained-raw-cache-page-held')return held(first??'retained-raw-cache-exception-held');
 try{
  const {directLease,source,edition,page,section}=args,identity=readPdfDirectOriginalLeaseSourceScope(directLease,{source,edition}),pdf=identity?.doc,scope=identity?.scope,n=page?.pageNumber;
  if(!pdf||!scope||!Number.isSafeInteger(n)||n<1||n>pdf.numPages)return held(first);
  const registry=uploadSessionRawPages.get(scope),saved=registry?.get(n);
  if(!saved)return held(first);
  const originalCurrent=()=>saved.edition===edition&&saved.section===section&&saved.sections[n-1]===section&&section.p===n&&section.view?.rotation===0&&saved.current()===true&&JSON.stringify(nativeItemOwnershipForPage(section))===saved.ownerProofStamp;
  if(!originalCurrent())return held('retained-raw-cache-source-seal-held');
  // getPage confirms actual current parser custody; the selected page is
  // already open. This is NOT another getTextContent or native extraction.
  const opened=await pdf.getPage(n);
  if(opened!==page||page.rotate!==0)return held('retained-raw-cache-page-held');
  const viewportCurrent=()=>{const v=page.getViewport({scale:1});return JSON.stringify([v.rotation,v.width,v.height,v.viewBox,v.transform])===saved.viewport;};
  let valid=true;const current=()=>{if(!valid)return false;try{const live=readPdfDirectOriginalLeaseSourceScope(directLease,{source,edition});return valid=originalCurrent()===true&&opened===page&&page.pageNumber===n&&page.rotate===0&&viewportCurrent()&&live?.doc===pdf&&live?.scope===scope&&uploadSessionRawPages.get(scope)===registry&&registry.get(n)===saved;}catch{return valid=false;}};
  if(!current())return held('retained-raw-cache-current-held');
  note('retained-raw-cache-reopened-current');
  return Object.freeze({raw:saved.raw,current,sourceOnly:true,paintAuthority:false,saveAuthority:false});
 }catch{return held('retained-raw-cache-exception-held');}
}
// A private upload view may avoid a redundant full ArrayBuffer copy only
// while the actual selected direct parser holds the exact immutable source.
// The per-owner session still creates its own fixed-byte seal and rechecks
// the lease. Foreign, stale and nonborrowed paths keep their original copy.
export function borrowAdaptivePreviewSource({directLease,source,edition,owner}={}){
 try{return owner&&readPdfDirectOriginalLease(directLease,{source,edition})===owner?source:null;}catch{return null;}
}
export function createAdaptivePreviewSourceSession({doc,source,page,edition,open,OPS,signal,directLease=null,borrowedPage=null,ordinaryVisual=false}={}){
 try{
  if(!doc||doc.fileDigest!==edition||!(/^[a-f0-9]{64}$/u.test(edition??''))||!Number.isSafeInteger(page)||page<1||!reviewedFixedBytes(source)||source.length<14||typeof open!=='function'||!OPS||signal?.aborted)return null;
  const section=doc.sections?.[page-1],sections=doc.sections;if(!section||section.p!==page||section.view?.rotation!==0||page>sections.length)return null;
  const borrowed=directLease?readPdfDirectOriginalLease(directLease,{source,edition}):null;
  // Borrow only where the exact current direct parser independently holds
  // its private byte seal. Otherwise use the normal owned immutable copy,
  // regardless of PDF byte length.
  if(borrowed&&borrowed.numPages!==sections.length)return null;
  const sealed=ordinaryVisual&&borrowed?source:copyReviewedFixedBytes(source);
  if(directLease&&(!borrowed||!borrowedPage||borrowedPage.pageNumber!==page))return null;
  const token=Object.freeze({}),r={doc,source,sealed,page,edition,open,OPS,signal,section,sections,borrowed,borrowedPage,directLease,valid:true,closed:false,task:null,pending:null,artifact:null,ordinaryVisual:ordinaryVisual===true&&!!borrowed};
  r.refuse=reason=>{r.refusal??=reason;return r.valid=false;};
  const structure=()=>{try{
   if(!r.valid)return r.refuse('revoked');
   if(r.closed)return r.refuse('closed');
   if(signal?.aborted){const origin=ordinaryPreviewAbortOrigin(signal);return r.refuse(origin?'signal-'+origin:'signal');}
   if(doc.fileDigest!==edition||doc.sections!==sections)return r.refuse('document-graph');
   if(sections[page-1]!==section||section.p!==page)return r.refuse('section');
   return true;
  }catch{return r.refuse('exception');}};
  r.exact=()=>{try{
   if(!structure())return false;
   if(!equalReviewedFixedBytes(source,sealed))return r.refuse('source-bytes');
   if(borrowed&&readPdfDirectOriginalLease(directLease,{source,edition})!==borrowed)return r.refuse('direct-lease');
   return true;
  }catch{return r.refuse('exception');}};
  const boundary=r.ordinaryVisual?createOrdinaryVisualBoundaryCheck({cheap:structure,exact:r.exact}):null;r.current=boundary?.current??r.exact;
  if(!r.current())return null;sessions.set(token,r);return token;
 }catch{return null;}
}
// Only the owning layout method receives the same private source object.
export function readAdaptivePreviewSessionSource(token,{doc,page,edition}={}){
 try{const r=sessions.get(token);return r?.doc===doc&&r.page===page&&r.edition===edition&&r.current()?r.source:null;}catch{return null;}
}
function matches(r,source,page,edition,doc){return !!r&&r.current()&&r.page===page&&r.edition===edition&&(!doc||r.doc===doc)&&reviewedFixedBytes(source)&&(r.ordinaryVisual&&source===r.source||equalReviewedFixedBytes(source,r.sealed));}
export async function acquireAdaptivePreviewSourcePage(token,{source,page,edition,doc}={}){
 const r=sessions.get(token);
 try{
  if(!matches(r,source,page,edition,doc))return null;
  if(!r.pending)r.pending=(async()=>{
   if(!r.borrowed&&await hash(r.sealed)!==edition||!r.current())return null;
   // Source role and actual optical Preview now share this one visible-mode
   // parser. Other independent clean and target documents remain separate.
   const task=r.borrowed?null:r.task=r.open(copyReviewedFixedBytes(r.sealed),{disableFontFace:false,fontExtraProperties:true}),pdf=r.borrowed??await task.promise,pg=await pdf.getPage(page);
   if(r.borrowed&&pg!==r.borrowedPage)return null;
   if(!r.current()||pdf.numPages!==r.sections.length||pg.pageNumber!==page||pg.rotate!==0)return null;
   const initial=r.borrowed&&uploadPages.get(pdf)?.get(page);
   if(initial){
    // Known but stale upload artifacts cannot fall back to a second parse
    // under the same original task. A genuinely absent/unsupported page
    // retains the independent existing source route below.
    if(initial.edition!==edition||initial.sections!==r.sections||initial.data.page!==pg||initial.data.independent!==r.section||initial.data.ordinarySceneOnly&&!r.ordinaryVisual||!initial.structural()||!r.current())return null;
    const terminal=()=>{try{if(!r.exact())return false;return initial.structural()||r.refuse('retained-structural');}catch{return r.refuse('exception');}};
    const boundary=r.ordinaryVisual?createOrdinaryVisualBoundaryCheck({cheap:r.current,exact:terminal}):null;
    const artifact=Object.freeze({...initial.data,leaseCurrent:r.current,current:boundary?.current??terminal,terminal});if(r.ordinaryVisual)ordinaryOperatorScenes.add(artifact);
    return artifact.current()?artifact:null;
   }
   const raw=await pg.getTextContent(),list=await pg.getOperatorList(),view=pg.getViewport({scale:1}),annotations=await pg.getAnnotations({intent:'any'});
   const operator=adjacentOperatorSnapshot(list,{retainCurrent:true}),strictCurrent=operator&&captureAdjacentOperatorCurrent(list,operator),ordinaryScene=!strictCurrent&&r.ordinaryVisual?captureOrdinaryChunkedOperatorScene(list,r.OPS):null,rawCurrent=strictCurrent??ordinaryScene?.current;if(!rawCurrent||!Array.isArray(raw?.items)||!Array.isArray(annotations)||!same(view.viewBox,r.section.view.viewBox)||!r.current())return null;
   const items=raw.items,viewBox=view.viewBox,transform=view.transform,listFn=own(list,'fnArray'),listArgs=own(list,'argsArray'),viewportFields=['rotation','scale','userUnit','offsetX','offsetY','width','height'].map(k=>[k,own(view,k)]),metadata=ownSourceGraphCurrent([raw,viewBox,transform]),linkProof=capturePassivePreviewLinkScopes(annotations,viewBox)??(r.ordinaryVisual?captureOrdinarySourceLinkScopes(annotations,viewBox,items):null);
   if(!metadata||!linkProof?.current())return null;
   const exact=()=>own(raw,'items')===items&&own(view,'viewBox')===viewBox&&own(view,'transform')===transform&&viewportFields.every(([k,v])=>Object.is(own(view,k),v))&&metadata()&&linkProof.current()&&own(list,'fnArray')===listFn&&own(list,'argsArray')===listArgs&&rawCurrent();
   const ex=await extractNativePdfPageText({pg,raw,view,p:page,OPS:r.OPS}),independent=ex?.section,proofRows=independent&&nativeItemOwnershipForPage(independent)?.rows;
   if(!independent||!proofRows||!exact()||!r.current())return null;
   const units=own(independent,'units'),independentView=own(independent,'view'),sectionMetadata=ownSourceGraphCurrent([units,proofRows],{retainFunctions:true});
   if(independentView!==view||!sectionMetadata)return null;
   const extractedCurrent=()=>own(independent,'p')===page&&own(independent,'view')===independentView&&own(independent,'units')===units&&sectionMetadata();
   const terminal=()=>{try{if(!r.exact())return false;if(!exact())return r.refuse('fresh-source-graph');return extractedCurrent()||r.refuse('fresh-extracted');}catch{return r.refuse('exception');}};
   const boundary=r.ordinaryVisual?createOrdinaryVisualBoundaryCheck({cheap:r.current,exact:terminal}):null;
   const artifact=Object.freeze({task,pdf,page:pg,raw,list,view,annotations,independent,proofRows,operatorSeal:operator?.seal??null,ordinarySceneOnly:!!ordinaryScene,operatorChunkCount:ordinaryScene?.chunkCount??1,leaseCurrent:r.current,current:boundary?.current??terminal,terminal});if(r.ordinaryVisual)ordinaryOperatorScenes.add(artifact);
   return artifact.current()?artifact:null;
  })().catch(()=>null);
  const artifact=await r.pending;
  if(!matches(r,source,page,edition,doc)||!(r.ordinaryVisual?artifact?.terminal():artifact?.current())){r.refuse('acquire');return null;}
  r.artifact=artifact;return artifact;
 }catch{if(r)r.refuse('exception');return null;}
}
// A retained renderer uses the already independently checked actual parser,
// raw text/operator list and exact source identity, not a second getPage or
// getTextContent/getOperatorList query. No raw data leaves the product.
export async function readAdaptivePreviewSourceForRender(token,{source,page,edition}={}){
 const r=sessions.get(token);if(!r?.artifact||!matches(r,source,page,edition)||!r.artifact.current())return null;return r.artifact;
}
export async function closeAdaptivePreviewSourceSession(token,{onStage}={}){
 const r=sessions.get(token);if(!r||r.closed)return;const terminal=r.ordinaryVisual&&r.artifact?r.artifact.terminal():true;if(terminal===false)try{onStage?.('ordinary-final-source-session-'+(r.refusal??'unclassified')+'-held');}catch{}r.closed=true;r.valid=false;sessions.delete(token);
 try{await r.pending;}catch{}finally{const task=r.task;r.task=null;r.artifact=null;await task?.destroy().catch(()=>{});}return terminal;
}

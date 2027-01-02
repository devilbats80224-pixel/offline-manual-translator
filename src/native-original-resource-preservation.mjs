// Independent *preservation-only* structural proof for a bounded PDF
// candidate. Not a font, raster-neutrality, selected-omission, paint or Save
// grant. Existing omission/worker and resource eligibility limits unchanged.
// Compare each original indirect object once, without recursively expanding
// shared references or page-tree cycles; all reference identities are retained.
import {PDFDocument,PDFRawStream,PDFDict,PDFArray,PDFRef,PDFName,PDFNumber,PDFBool,PDFString,PDFHexString,PDFNull,PDFObjectCopier,decodePDFRawStream,drawImage,degrees} from 'pdf-lib';
import {reviewedFixedBytes,reviewedFixedByteLength,copyReviewedFixedBytes,equalReviewedFixedBytes} from './native-reviewed-fixed-bytes.mjs';
import {boundedSourceSHA256} from './bounded-source-sha.mjs';
import {immutableOriginalPreservationCertificate,matchesOriginalPreservationCertificate,selectedOmissionNodeAllowance} from './immutable-original-preservation-catalog.mjs';
const N=PDFName.of,utf=new TextEncoder();
const hash=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),x=>x.toString(16).padStart(2,'0')).join('');
const textHash=s=>hash(utf.encode(s)),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const key=v=>v.toString(),plainBytes=v=>v instanceof Uint8Array&&Object.getPrototypeOf(v)===Uint8Array.prototype&&ArrayBuffer.isView(v)&&v.buffer instanceof ArrayBuffer&&v.buffer.resizable!==true&&
 !['length','buffer','byteLength','byteOffset','slice','constructor'].some(k=>Object.hasOwn(v,k));
// Fixed reviewed bytes use the existing intrinsic whole-byte comparison.
// Unsupported historical byte shapes keep the original exact predicate.
const unchanged=(a,b)=>plainBytes(a)&&a.length===b.length&&(reviewedFixedBytes(a)&&reviewedFixedBytes(b)?equalReviewedFixedBytes(a,b):Uint8Array.prototype.every.call(b,(v,i)=>a[i]===v));
const limit=16*1024*1024,objectBytes=512*1024,contentBytes=65536,maxRefs=512,maxNodes=60000,maxDepth=32;
const order=(a,b)=>a<b?-1:a>b?1:0;
function contentInfo(doc,p,maxContentRefs=8){
 const value=p.node.get(N('Contents')),resolved=value instanceof PDFRef?doc.context.lookup(value):value;
 const refs=resolved instanceof PDFArray?resolved.asArray():[value];
 if(!refs.length||refs.length>maxContentRefs||refs.some(r=>!(r instanceof PDFRef)||!(doc.context.lookup(r) instanceof PDFRawStream))||new Set(refs.map(key)).size!==refs.length)return null;
 return {refs:refs.map(key),kind:resolved instanceof PDFArray?(value instanceof PDFRef?'indirect-array':'direct-array'):'single',container:resolved instanceof PDFArray&&value instanceof PDFRef?key(value):null};
}
function objectSignatureVisitor(objects,selectedRefs,sourceStreamLimit,paintAppend,withinBudget=()=>true,streamDigest=hash,certifiedBudget=null,genericOwned=false){
 const active=new Set();let nodes=0,bytes=0,objectStart=0,maxObjectNodes=0;
 async function visit(v,depth=0,ignoreContents=false){
  if(!withinBudget()||!Number.isSafeInteger(++nodes)||!genericOwned&&(nodes>(certifiedBudget?.nodes??maxNodes)||certifiedBudget&&nodes-objectStart>certifiedBudget.maxObjectNodes||depth>maxDepth)||active.has(v))throw Error('preservation-bound');
  if(v instanceof PDFRef){const k=key(v);if(!objects.has(k))throw Error('missing-ref');return ['ref',k];}
  if(v instanceof PDFRawStream){
   const b=v.getContents(),length=v.dict.lookup(N('Length'));
   if(!(length instanceof PDFNumber)||length.asNumber()!==b.length||!Number.isSafeInteger(bytes+=b.length)||!genericOwned&&(b.length>objectBytes||bytes>sourceStreamLimit))throw Error('stream-bound');
   // PDF-lib may normalize a redundant indirect /Length to the exact
   // numeric byte size. No other stream dictionary field may differ.
   return ['stream',b.length,await streamDigest(b),await dictionary(v.dict,depth,true,false)];
  }
  if(v instanceof PDFDict)return ['dict',await dictionary(v,depth,false,ignoreContents)];
  if(v instanceof PDFArray){active.add(v);try{const values=[];for(const x of v.asArray())values.push(await visit(x,depth+1));return ['array',values];}finally{active.delete(v);}}
  // Canonical PDF type tags are semantic types, never JavaScript class
  // names: browser bundling/minification may rename PDF-lib constructors.
  // These exact labels preserve the already reviewed Node graph certificate.
  if(v===PDFNull)return ['PDFNull',key(v)];
  if(v instanceof PDFName)return ['PDFName',key(v)];
  if(v instanceof PDFNumber)return ['PDFNumber',key(v)];
  if(v instanceof PDFBool)return ['PDFBool',key(v)];
  if(v instanceof PDFString)return ['PDFString',key(v)];
  if(v instanceof PDFHexString)return ['PDFHexString',key(v)];
  throw Error('unknown-object-type');
 }
 async function dictionary(v,depth,stream,ignoreContents){
  if(active.has(v))throw Error('direct-cycle');active.add(v);
  try{const keys=v.keys().filter(k=>!(stream&&key(k)==='/Length')&&!(ignoreContents&&(key(k)==='/Contents'||paintAppend&&key(k)==='/Resources'))).sort((a,b)=>order(key(a),key(b))),out=[];
   for(const k of keys)out.push([key(k),await visit(v.get(k),depth+1)]);return out;
  }finally{active.delete(v);}
 }
 const canonicalValue=async (k,o)=>{objectStart=nodes;const value=await visit(o,0,selectedRefs.has(k));maxObjectNodes=Math.max(maxObjectNodes,nodes-objectStart);return value;},canonical=async (k,o)=>JSON.stringify(await canonicalValue(k,o));
 return {canonicalValue,canonical,signature:async (k,o)=>textHash(await canonical(k,o)),
  trailer:async doc=>{objectStart=nodes;const trailer=[];for(const k of Object.keys(doc.context.trailerInfo).sort()){const v=doc.context.trailerInfo[k];trailer.push([k,v===undefined?null:await visit(v)]);}return textHash(JSON.stringify(trailer));},
  bytes:()=>bytes,nodes:()=>nodes,maxObjectNodes:()=>maxObjectNodes};
}
async function objectInventory(doc,selectedPage,sourceStreamLimit,paintAppend=false,refLimit=maxRefs,withinBudget=()=>true,privateRoleGraph=null,privateOmissionGraph=null,certifiedBudget=null,onInventoryRefusal=null,genericOwned=false){
 const refuse=kind=>{onInventoryRefusal?.(kind);return null;};
 const selectedPages=Array.isArray(selectedPage)?selectedPage:[selectedPage];
 if(doc.getPageCount()<1||!genericOwned&&doc.getPageCount()>24||selectedPages.some(p=>p<1||p>doc.getPageCount())||doc.context.trailerInfo.Encrypt!==undefined)return refuse('page-or-encryption-bound');
 const entries=doc.context.enumerateIndirectObjects(),objects=new Map(entries.map(([r,o])=>[key(r),o]));
 if(entries.length!==objects.size||!genericOwned&&entries.length>refLimit||!entries.length||!withinBudget())return refuse('object-count-or-budget');
 const pages=doc.getPages(),pageRefs=pages.map(p=>key(p.ref)),selected=pages[selectedPages[0]-1],selectedRef=key(selected.ref),contents=contentInfo(doc,selected,genericOwned?Infinity:paintAppend?16:8);
 const selections=new Map(selectedPages.map(p=>[p,{ref:pageRefs[p-1],contents:contentInfo(doc,pages[p-1],genericOwned?Infinity:paintAppend?16:8),resources:pages[p-1].node.Resources()}]));
 if(new Set(pageRefs).size!==pages.length)return refuse('duplicate-page-ref');
 if(!contents)return refuse('selected-content-bound');
 for(const [n,selection] of selections){if(!selection.contents)return refuse('selected-content-bound');for(const [i,p] of pages.entries())if(i!==n-1){const other=contentInfo(doc,p,genericOwned?Infinity:selectedPages.includes(i+1)&&paintAppend?16:8);if(!other)return refuse('other-content-bound');if(other.refs.some(r=>selection.contents.refs.includes(r)))return refuse('shared-content-ref');if(selection.contents.container&&other.container===selection.contents.container)return refuse('shared-content-container');}}
 let atKey=null,atStream=0;const streamRecords=new Map(),digest=privateRoleGraph?async b=>{
  if(!reviewedFixedBytes(b))throw Error('stream-bound');
  const prior=privateRoleGraph.prior?.get(atKey);
  if(prior){const old=prior[atStream];if(!old||!equalReviewedFixedBytes(old,b))throw Error('stream-content-changed');return 'reviewed-exact-stream:'+atStream++;}
  if(privateRoleGraph.prior&&privateRoleGraph.oldRefs.has(atKey))throw Error('stream-content-changed');
  if(!privateRoleGraph.prior){let row=streamRecords.get(atKey);if(!row){row=[];streamRecords.set(atKey,row);}row.push(b);return 'reviewed-exact-stream:'+atStream++;}
  return hash(b);
 }:privateOmissionGraph?async b=>{
  if(!reviewedFixedBytes(b))throw Error('omission-stream-unsupported');
  const slot=atStream++,prior=privateOmissionGraph.prior?.streams.get(atKey);
  if(prior){const old=prior[slot];if(!old||!equalReviewedFixedBytes(old.bytes,b))throw Error('omission-stream-changed');return old.digest;}
  if(privateOmissionGraph.prior&&privateOmissionGraph.prior.canonical.has(atKey))throw Error('omission-stream-changed');
  const value=await hash(b);
  if(!privateOmissionGraph.prior){let row=streamRecords.get(atKey);if(!row){row=[];streamRecords.set(atKey,row);}row.push({bytes:b,digest:value});}
  return value;
 }:hash;
 const signatures=new Map(),canonicalRecords=new Map(),visitor=objectSignatureVisitor(objects,new Set([...selections.values()].map(s=>s.ref)),sourceStreamLimit,paintAppend,withinBudget,digest,certifiedBudget,genericOwned);
 for(const [ref,o] of entries){const k=key(ref);atKey=k;atStream=0;
  if(privateOmissionGraph){
   const canonical=await visitor.canonical(k,o),old=privateOmissionGraph.prior?.canonical.get(k);
   if(old){if(canonical!==old.value)throw Error('omission-object-changed');signatures.set(k,old.digest);}
   else {const digest=await textHash(canonical);signatures.set(k,digest);if(!privateOmissionGraph.prior)canonicalRecords.set(k,{value:canonical,digest});}
   if(privateOmissionGraph.prior?.streams.get(k)?.length!==undefined&&atStream!==privateOmissionGraph.prior.streams.get(k).length)throw Error('omission-stream-changed');
  }else signatures.set(k,privateRoleGraph?await visitor.canonical(k,o):await visitor.signature(k,o));
  if(privateRoleGraph?.prior?.get(k)?.length!==undefined&&atStream!==privateRoleGraph.prior.get(k).length)throw Error('stream-content-changed');
 }
 atKey='trailer';atStream=0;const trailerSHA=await visitor.trailer(doc);if(privateRoleGraph?.prior?.get(atKey)?.length!==undefined&&atStream!==privateRoleGraph.prior.get(atKey).length)throw Error('stream-content-changed');
 if(privateOmissionGraph?.prior?.streams.get(atKey)?.length!==undefined&&atStream!==privateOmissionGraph.prior.streams.get(atKey).length)throw Error('omission-stream-changed');
 return {objects,signatures,pageRefs,selectedRef,contents,selections,resources:selected.node.Resources(),trailerSHA,bytes:visitor.bytes(),nodes:visitor.nodes(),maxObjectNodes:visitor.maxObjectNodes(),refs:entries.length,...(privateRoleGraph?{streamRecords}: {}),...(privateOmissionGraph&&!privateOmissionGraph.prior?{omissionInventory:{streams:streamRecords,canonical:canonicalRecords}}:{})};
}
// Two source-only derivatives (hidden operator probe and clean removal)
// are separate candidate graphs but share the same private immutable
// original inventory. The ordinary ≤512 and existing chunked limits stay.
// The selected content is decoded on the SAME independently reopened
// derivative document whose complete graph is compared. This accepts no
// caller PDFDocument and never substitutes one derivative for another.
async function reviewedOmissionSelectedContent(doc,pageNumber,expected){
 try{
  if(typeof expected!=='string'||!expected.length)return false;
  const {readBoundedNativeContentStream}=await import('./pdf-native-resource-witness.mjs');
  const leaf=doc.getPage(pageNumber-1).node,value=leaf.get(N('Contents')),resolved=value instanceof PDFRef?doc.context.lookup(value):value,refs=resolved instanceof PDFArray?resolved.asArray():[value];
  if(!refs.length||refs.some(r=>!(r instanceof PDFRef)||!(doc.context.lookup(r) instanceof PDFRawStream))||new Set(refs.map(key)).size!==refs.length)return false;
  let text='';for(const ref of refs){const b=await readBoundedNativeContentStream(doc.context.lookup(ref),{genericOwned:true});if(!b)return false;text+=Array.from(b,c=>String.fromCharCode(c)).join('');}
  return text===expected;
 }catch{return false;}
}
const reviewedOmissionGraphSessions=new WeakMap();
export async function prepareReviewedOmissionGraphSession({source,sourceSha,selectedPage,current=()=>false}={}){
 try{
  if(!reviewedFixedBytes(source)||source.length<14||!/^[a-f0-9]{64}$/u.test(sourceSha)||!Number.isSafeInteger(selectedPage)||typeof current!=='function')return null;
  const sealed=copyReviewedFixedBytes(source);let valid=true;
  const live=()=>{try{return valid=valid&&equalReviewedFixedBytes(source,sealed)&&current()===true&&equalReviewedFixedBytes(source,sealed);}catch{return valid=false;}};
  if(!live()||await hash(sealed)!==sourceSha||!live())return null;
  const parsed=await PDFDocument.load(sealed,{updateMetadata:false,throwOnInvalidObject:true});if(!live())return null;
  let old;try{old=await objectInventory(parsed,selectedPage,sealed.length,false,maxRefs,()=>true,null,{},null,null,true);}catch(e){if(e?.message!=='omission-stream-unsupported'||!live())return null;old=await objectInventory(parsed,selectedPage,sealed.length,false,maxRefs,()=>true,null,null,null,null,true);}
  if(!old||!live())return null;
  const originalGraphSHA=await textHash(JSON.stringify([...old.signatures].sort(([a],[b])=>order(a,b))));if(!live())return null;
  const token=Object.freeze({}),state={source,sourceSha,selectedPage,current,sealed,old,originalGraphSHA,live,remaining:2,busy:false,candidates:new WeakSet()};reviewedOmissionGraphSessions.set(token,state);
  return Object.freeze({originalRefs:old.refs,prove:async (candidate,expectedSelectedContent)=>{
   if(expectedSelectedContent!==undefined&&(typeof expectedSelectedContent!=='string'||!expectedSelectedContent.length))return null;
   if(state.busy||state.remaining<1||!reviewedFixedBytes(candidate)||candidate.length<1||candidate===source||candidate.buffer===source.buffer||state.candidates.has(candidate))return null;
   const candidateSeal=copyReviewedFixedBytes(candidate);let candidateValid=true;
   const candidateCurrent=()=>{try{return candidateValid=candidateValid&&equalReviewedFixedBytes(candidate,candidateSeal)&&live()&&equalReviewedFixedBytes(candidate,candidateSeal);}catch{return candidateValid=false;}};
   state.candidates.add(candidate);state.remaining--;state.busy=true;state.activeCandidate={candidate,sealed:candidateSeal,current:candidateCurrent,expectedSelectedContent};
   try{
    if(!candidateCurrent())return null;
    const result=await proveNativeOriginalResourcePreservation({source,sourceSha,candidate,selectedPage,current,privateOmissionSession:token});
    if(!candidateCurrent())return null;
    if(result)return result;
    if(state.activeCandidate.contentAccepted===false||state.activeCandidate.graphMismatch===true)return null;
    // Existing bounded source-only fallback; no reuse after an observed
    // source/candidate mutation, and the candidate graph is fully reproved.
    const fallback=await proveChunkedNativeOriginalResourcePreservation({source,sourceSha,candidate,selectedPage,current:candidateCurrent});if(!fallback||!candidateCurrent())return null;
    if(expectedSelectedContent!==undefined&&state.activeCandidate.contentAccepted!==true){const reopened=await PDFDocument.load(candidateSeal,{updateMetadata:false,throwOnInvalidObject:true});if(!candidateCurrent()||!await reviewedOmissionSelectedContent(reopened,selectedPage,expectedSelectedContent)||!candidateCurrent())return null;}
    return fallback;
   }finally{state.activeCandidate=null;state.busy=false;if(!state.remaining)reviewedOmissionGraphSessions.delete(token);}
  }});
 }catch{return null;}
}
// Private propagation of a fully reverified clean omission graph. Public
// proof fields never identify a token; only the actual proof object does.
const nativeCertifiedCleanGraphs=new WeakMap();
export function readNativeCertifiedCleanGraphWitness(proof){try{const r=nativeCertifiedCleanGraphs.get(proof);return r?.certified===true&&r.current()?proof:null;}catch{return null;}}
export async function proveNativeOriginalResourcePreservation({source,sourceSha,candidate,selectedPage,current=()=>false,privateOmissionSession,fullCurrentGraph=false}={}){
 try{
  if(!plainBytes(source)||!plainBytes(candidate)||source===candidate||source.buffer===candidate.buffer||source.length<1||candidate.length<1||privateOmissionSession===undefined&&!fullCurrentGraph&&(source.length>limit||candidate.length>source.length+8*contentBytes)||
    typeof sourceSha!=='string'||!/^[a-f0-9]{64}$/u.test(sourceSha)||!Number.isSafeInteger(selectedPage)||typeof current!=='function')return null;
  const session=privateOmissionSession===undefined?null:reviewedOmissionGraphSessions.get(privateOmissionSession);
  if(privateOmissionSession!==undefined&&(!session?.busy||session.source!==source||session.sourceSha!==sourceSha||session.selectedPage!==selectedPage||session.current!==current||session.activeCandidate?.candidate!==candidate||!reviewedFixedBytes(candidate)))return null;
  const a=session?session.sealed:source.slice(),b=session?session.activeCandidate.sealed:candidate.slice();let valid=true;
  const live=()=>{try{return valid=valid&&(session?session.activeCandidate.current():current()===true&&unchanged(source,a)&&unchanged(candidate,b));}catch{return valid=false;}};
  if(!live()||!session&&(await hash(a)!==sourceSha||!live()))return null;
  const original=session?null:await PDFDocument.load(a,{updateMetadata:false,throwOnInvalidObject:true}),derivative=await PDFDocument.load(b,{updateMetadata:false,throwOnInvalidObject:true});
  if(!live())return null;
  const wanted=session?.activeCandidate.expectedSelectedContent;
  if(wanted!==undefined){session.activeCandidate.contentAccepted=await reviewedOmissionSelectedContent(derivative,selectedPage,wanted);if(!session.activeCandidate.contentAccepted||!live())return null;}
  let old=session?.old,now,certificate=null;
  if(!session){
   try{old=await objectInventory(original,selectedPage,a.length,false,maxRefs,()=>true,null,null,null,null,fullCurrentGraph===true);}
   catch(e){
    const exact=immutableOriginalPreservationCertificate(sourceSha,selectedPage,a.length);
    if(e?.message!=='preservation-bound'||!exact||!live())return null;
    old=await objectInventory(original,selectedPage,a.length,false,maxRefs,()=>true,null,null,{nodes:exact.nodes,maxObjectNodes:exact.maxObjectNodes});
    if(!old||!live())return null;
    const graphSHA=await textHash(JSON.stringify([...old.signatures].sort(([a],[b])=>order(a,b))));
    if(!matchesOriginalPreservationCertificate(exact,{graphSHA,trailerSHA:old.trailerSHA,nodes:old.nodes,refs:old.refs,rawBytes:old.bytes,maxObjectNodes:old.maxObjectNodes})||!live())return null;
    certificate=exact;
   }
  }
  if(session&&old?.omissionInventory){
   try{now=await objectInventory(derivative,selectedPage,a.length+8*contentBytes,false,maxRefs,()=>true,null,{prior:old.omissionInventory},null,null,true);}
   catch(e){if(e?.message==='omission-object-changed'||e?.message==='omission-stream-changed'){session.activeCandidate.graphMismatch=true;return null;}if(e?.message!=='omission-stream-unsupported'||!live())return null;now=await objectInventory(derivative,selectedPage,a.length+8*contentBytes,false,maxRefs,()=>true,null,null,null,null,true);}
  }else if(certificate){
   const allowance=selectedOmissionNodeAllowance(old.contents);if(allowance===null)return null;
   now=await objectInventory(derivative,selectedPage,a.length+8*contentBytes,false,maxRefs,()=>true,null,null,{nodes:certificate.nodes+allowance,maxObjectNodes:certificate.maxObjectNodes});
  }else now=await objectInventory(derivative,selectedPage,a.length+8*contentBytes,false,maxRefs,()=>true,null,null,null,null,!!session||fullCurrentGraph===true);
  if(!live()||!old||!now||!same(old.pageRefs,now.pageRefs)||old.selectedRef!==now.selectedRef||old.contents.kind!==now.contents.kind||old.trailerSHA!==now.trailerSHA||old.contents.refs.length!==now.contents.refs.length)return null;
  for(const [ref,digest] of old.signatures)if(now.signatures.get(ref)!==digest)return null;
  const fresh=[];
  for(const [i,ref] of now.contents.refs.entries()){
   if(ref===old.contents.refs[i])continue;
   // A changed selected content pointer may only name a newly allocated
   // bounded direct content stream. Never borrow an original/nonselected
   // stream or reinterpret original resources. This is not its omission proof.
   if(old.signatures.has(ref))return null;const stream=now.objects.get(ref);
   if(!(stream instanceof PDFRawStream)||stream.getContents().length<1||!session&&!fullCurrentGraph&&stream.getContents().length>contentBytes||
     stream.dict.keys().some(k=>!['/Length','/Filter'].includes(key(k)))||stream.dict.has(N('Filter'))&&key(stream.dict.get(N('Filter')))!=='/FlateDecode')return null;
   fresh.push(ref);
  }
  const expectedAdditions=fresh.slice();
  if(old.contents.kind==='indirect-array'){
   if(fresh.length){if(!now.contents.container||old.signatures.has(now.contents.container)||!(now.objects.get(now.contents.container) instanceof PDFArray))return null;expectedAdditions.push(now.contents.container);}
   else if(now.contents.container!==old.contents.container)return null;
  }
  const additions=[...now.signatures.keys()].filter(k=>!old.signatures.has(k));
  if(!same(additions.sort(order),expectedAdditions.sort(order))||!live())return null;
  if(certificate){
   // Existing signatures, selected-content ref identities and fresh-set
   // equality are already checked. Derive the exact observed canonical
   // node delta from each allowed fresh stream and optional array.
   const streamNodes=fresh.reduce((n,k)=>n+1+(now.objects.get(k).dict.has(N('Filter'))?1:0),0);
   const arrayNodes=old.contents.kind==='indirect-array'&&fresh.length?1+now.contents.refs.length:0;
   if(now.nodes!==old.nodes+streamNodes+arrayNodes||now.maxObjectNodes!==old.maxObjectNodes)return null;
  }
  const originalGraphSHA=session?.originalGraphSHA??await textHash(JSON.stringify([...old.signatures].sort(([a],[b])=>order(a,b)))),candidateSHA=await hash(b);
  if(!live())return null;
  const result=Object.freeze({sourceSha,candidateSHA,selectedPage,originalGraphSHA,originalRefs:old.refs,candidateRefs:now.refs,originalStreamBytes:old.bytes,nonselectedPages:old.pageRefs.length-1,
   originalObjectsPreserved:true,originalResourcesPreserved:true,nonselectedPagesPreserved:true,metadataPreserved:true,selectedContentReferencesChanged:fresh.length,
   sourceOnly:true,paintAuthority:false,selectedContentAcceptance:'unknown',physicalAcceptance:'held'});
  // The actual direct omission proof owns the complete clean canonical
  // graph. Retain hashes/measurements and the existing raw custody lease,
  // not enlarged generic limits or a caller-provided clean graph.
  if(!session&&fresh.length){
   const cleanGraphSHA=await textHash(JSON.stringify([...now.signatures].sort(([a],[b])=>order(a,b))));
   if(!live())return null;
   nativeCertifiedCleanGraphs.set(result,{certified:!!certificate,cleanSHA:candidateSHA,selectedPage,cleanBytes:b.length,graphSHA:cleanGraphSHA,trailerSHA:now.trailerSHA,nodes:now.nodes,refs:now.refs,rawBytes:now.bytes,maxObjectNodes:now.maxObjectNodes,current:live});
  }
  return result;
 }catch{return null;}
}

// Separate append-only proof, rooted in the already verified clean bytes.
// All old objects and original resource entries remain exact. The only
// selected-page changes permitted are appended content and fresh local
// Font/ExtGState/XObject entries. Rendering and carrier transcript are
// mandatory independent checks; this function alone grants no authority.
// One private source inventory for the three independently constructed
// authored Preview variants. Never accept a caller PDFDocument, inventory,
// original signature map or raw-stream records. Each candidate is separately
// reopened and every original canonical object, including exact raw bytes,
// is compared to this same fixed authenticated source.
const reviewedRoleGraphSessions=new WeakMap();
export async function prepareReviewedAuthoredRoleGraphSession({clean,cleanSha,selectedPage,current=()=>false}={}){
 try{
  if(!reviewedFixedBytes(clean)||clean.length<14||!/^[a-f0-9]{64}$/u.test(cleanSha)||!Number.isSafeInteger(selectedPage)||typeof current!=='function')return null;
  const sealed=copyReviewedFixedBytes(clean);let valid=true;
  const sealCurrent=()=>{try{return valid=valid&&equalReviewedFixedBytes(clean,sealed);}catch{return valid=false;}};
  const live=()=>{try{return valid=sealCurrent()&&current()===true&&sealCurrent();}catch{return valid=false;}};
  if(!live()||await hash(sealed)!==cleanSha||!live())return null;
  const parsed=await PDFDocument.load(sealed,{updateMetadata:false,throwOnInvalidObject:true,parseSpeed:maxRefs});if(!sealCurrent())return null;
  const old=await objectInventory(parsed,selectedPage,sealed.length,true,maxRefs,()=>valid,{},null,null,null,true);if(!old||!live())return null;
  const token=Object.freeze({}),state={clean,cleanSha,selectedPage,current,sealed,old,live,sealCurrent,remaining:3,busy:false,candidates:new WeakSet()};reviewedRoleGraphSessions.set(token,state);
  return Object.freeze({originalRefs:old.refs,prove:async candidate=>{
   if(!sealCurrent()||state.busy||state.remaining<1||!reviewedFixedBytes(candidate)||state.candidates.has(candidate))return null;
   state.candidates.add(candidate);state.remaining--;state.busy=true;
   try{return await proveNativeLogicalRoleCarrierPreservation({clean,cleanSha,candidate,selectedPage,current,privateRoleSession:token});}finally{state.busy=false;if(!state.remaining)reviewedRoleGraphSessions.delete(token);}
  }});
 }catch{return null;}
}
export async function proveNativeLogicalRoleCarrierPreservation({clean,cleanSha,candidate,selectedPage,current=()=>false,onRefusal,privateRoleSession}={}){
 const hold=(reason,kind)=>{try{if(kind===undefined)onRefusal?.(reason);else onRefusal?.(reason,kind);}catch{}return null;};
 try{
  if(!plainBytes(clean)||!plainBytes(candidate)||clean===candidate||clean.buffer===candidate.buffer||clean.length<1||candidate.length<1||privateRoleSession===undefined&&(clean.length>limit||candidate.length>clean.length+8*contentBytes)||!Number.isSafeInteger(selectedPage)||typeof current!=='function')return hold('input-bound');
  const session=privateRoleSession===undefined?null:reviewedRoleGraphSessions.get(privateRoleSession);
  if(privateRoleSession!==undefined&&(!session||!session.busy||session.clean!==clean||session.cleanSha!==cleanSha||session.selectedPage!==selectedPage||session.current!==current||!reviewedFixedBytes(candidate)))return hold('source-current');
  const a=session?session.sealed:clean.slice(),b=session?copyReviewedFixedBytes(candidate):candidate.slice();let valid=true;
  const live=()=>{try{return valid=valid&&(session?equalReviewedFixedBytes(candidate,b)&&session.live()&&equalReviewedFixedBytes(candidate,b):current()===true&&unchanged(clean,a)&&unchanged(candidate,b));}catch{return valid=false;}};
  if(!live()||!session&&(await hash(a)!==cleanSha||!live()))return hold('source-current');
  const ad=session?null:await PDFDocument.load(a,{updateMetadata:false,throwOnInvalidObject:true}),bd=await PDFDocument.load(b,{updateMetadata:false,throwOnInvalidObject:true,...(session?{parseSpeed:maxRefs}:{})});
  let sourceInventoryRefusal=null,outputInventoryRefusal=null;
  const old=session?.old??await objectInventory(ad,selectedPage,a.length,true,maxRefs,()=>true,null,null,null,k=>sourceInventoryRefusal=k);
  if(!live())return hold('source-current');
  if(!old)return hold('object-inventory',sourceInventoryRefusal&&'source-'+sourceInventoryRefusal);
  const now=await objectInventory(bd,selectedPage,a.length+8*contentBytes,true,maxRefs,()=>valid,session?{prior:old.streamRecords,oldRefs:new Set([...old.signatures.keys(),'trailer'])}:null,null,null,k=>outputInventoryRefusal=k,!!session);
  if(!live())return hold('source-current');
  if(!now)return hold('object-inventory',outputInventoryRefusal&&'output-'+outputInventoryRefusal);
  if(!same(old.pageRefs,now.pageRefs)||old.selectedRef!==now.selectedRef||old.trailerSHA!==now.trailerSHA)return hold('page-tree-or-trailer');
  if(!(old.resources instanceof PDFDict)||!(now.resources instanceof PDFDict))return hold('resource-dictionary');
  for(const [ref,digest] of old.signatures)if(now.signatures.get(ref)!==digest)return hold(ref===old.selectedRef?'selected-page-metadata':'original-object-changed',ref===old.selectedRef?'selected-page':old.pageRefs.includes(ref)?'nonselected-page':'original-object');
  const existing=old.contents.refs,refs=now.contents.refs,offset=refs.findIndex(r=>r===existing[0]);
  if(offset<0||offset>1||!same(refs.slice(offset,offset+existing.length),existing)||refs.length<=existing.length||refs.filter(r=>!existing.includes(r)).some(r=>old.signatures.has(r)))return hold('content-prefix');
  const fresh=new Set([...now.signatures.keys()].filter(k=>!old.signatures.has(k))),reachable=new Set();
  let visited=0;
  const descend=v=>{
   if(!Number.isSafeInteger(++visited)||!session&&visited>maxNodes)throw Error('append-bound');
   if(v instanceof PDFRef){const k=key(v);if(!fresh.has(k)||reachable.has(k))return;reachable.add(k);descend(now.objects.get(k));}
   else if(v instanceof PDFDict)for(const k of v.keys())descend(v.get(k));
   else if(v instanceof PDFArray)for(const x of v.asArray())descend(x);
   else if(v instanceof PDFRawStream)descend(v.dict);
  };
  for(const r of refs)if(fresh.has(r))descend([...bd.context.enumerateIndirectObjects()].find(([ref])=>key(ref)===r)?.[0]);
  if(now.contents.container&&fresh.has(now.contents.container))descend([...bd.context.enumerateIndirectObjects()].find(([ref])=>key(ref)===now.contents.container)?.[0]);
  for(const k of old.resources.keys())if(!now.resources.has(k))return hold('old-resource-missing');
  for(const k of now.resources.keys()){
   const name=key(k),n=now.resources.get(k),o=old.resources.get(k);
   if(!['/Font','/ExtGState','/XObject'].includes(name)){if(!o||key(o)!==key(n))return hold('foreign-resource');continue;}
   const nd=now.resources.lookup(k),od=o?old.resources.lookup(k):null;
   if(!(nd instanceof PDFDict)||od!==null&&!(od instanceof PDFDict))return hold('resource-dictionary');
   for(const child of od?.keys()??[])if(!nd.has(child)||key(od.get(child))!==key(nd.get(child)))return hold('old-resource-changed');
   for(const child of nd.keys())if(!od?.has(child)){const r=nd.get(child);if(!(r instanceof PDFRef)||!fresh.has(key(r)))return hold('resource-not-fresh');descend(r);}
  }
  if(reachable.size!==fresh.size)return hold('unreachable-append');
  // No external callback or await since the exact post-inventory current
  // check. Do not repeat the same policy before hashing the same private
  // candidate. The terminal await still independently rechecks it.
  if(session?!session.sealCurrent()||!equalReviewedFixedBytes(candidate,b):!live())return hold('source-current');
  const candidateSHA=await hash(b);if(session&&!live())return hold('source-current');return {candidateSHA,originalObjectsPreserved:true,nonselectedPagesPreserved:true,oldResourcesPreserved:true,sourceOnly:true,paintAuthority:false};
 }catch(e){const reason=e?.message;return hold(['preservation-bound','missing-ref','stream-bound','unknown-object-type','direct-cycle','append-bound'].includes(reason)?reason:'graph-exception');}
}

// Strict multi-page structural evidence. The caller must supply the exact
// committed page set, not a blanket exemption. Retains the existing one-page
// byte/object/addition bounds for the whole transaction. No physical authority.
export async function proveNativeMultiPageCarrierPreservation(args={}){return proveMultiPageCarrierPreservation(args);}
// The generic owner assembler has an exact complete append ledger and an
// independent per-owner physical verification. Use the same graph closure,
// retaining identity/structure, without unrelated legacy workload ceilings.
// This is preservation only, no owner or physical authority.
export async function proveNativeGenericCarrierPreservation({selectedPage,selectedPages,...args}={}){return proveMultiPageCarrierPreservation({...args,selectedPages:selectedPages??[selectedPage]},null,true);}
async function proveMultiPageCarrierPreservation({clean,cleanSha,candidate,selectedPages,current=()=>false}={},bounded=null,genericOwned=false){
 try{
  if(!Array.isArray(selectedPages)||Object.getPrototypeOf(selectedPages)!==Array.prototype||selectedPages.length<(genericOwned?1:2)||!genericOwned&&selectedPages.length>24||Reflect.ownKeys(selectedPages).length!==selectedPages.length+1||!plainBytes(clean)||!plainBytes(candidate)||clean===candidate||clean.buffer===candidate.buffer||clean.length<1||candidate.length<1||!genericOwned&&(clean.length>limit||candidate.length>clean.length+8*contentBytes)||typeof current!=='function')return null;
  const readPages=()=>Array.from({length:selectedPages.length},(_,i)=>Object.getOwnPropertyDescriptor(selectedPages,String(i))?.value),pages=readPages();
  if(pages.some((p,i)=>!Number.isSafeInteger(p)||p<1||i&&p<=pages[i-1]))return null;
  const a=clean.slice(),b=candidate.slice();let valid=true;const sameBytes=bounded?equalReviewedFixedBytes:unchanged;
  const live=()=>{try{return valid=valid&&current()===true&&same(readPages(),pages)&&Reflect.ownKeys(selectedPages).length===pages.length+1&&sameBytes(clean,a)&&sameBytes(candidate,b);}catch{return valid=false;}};
  if(!live()||await hash(a)!==cleanSha||!live())return null;
  const ad=await PDFDocument.load(a,{updateMetadata:false,throwOnInvalidObject:true}),bd=await PDFDocument.load(b,{updateMetadata:false,throwOnInvalidObject:true});
  const refLimit=bounded?maxRefs*chunkBatches:maxRefs,withinBudget=bounded??(()=>true);
  const old=await objectInventory(ad,pages,a.length,true,refLimit,withinBudget,null,null,null,null,genericOwned),now=await objectInventory(bd,pages,a.length+8*contentBytes,true,refLimit,withinBudget,null,null,null,null,genericOwned);
  if(!live()||!old||!now||!same(old.pageRefs,now.pageRefs)||old.trailerSHA!==now.trailerSHA)return null;
  for(const [ref,digest] of old.signatures)if(now.signatures.get(ref)!==digest)return null;
  const fresh=new Set([...now.signatures.keys()].filter(k=>!old.signatures.has(k))),reachable=new Set();let visited=0;
  if(bounded&&fresh.size>maxRefs)return null;
  const descend=v=>{
   if(!withinBudget()||!Number.isSafeInteger(++visited)||!genericOwned&&visited>maxNodes)throw Error('append-bound');
   if(v instanceof PDFRef){const k=key(v);if(!fresh.has(k)||reachable.has(k))return;reachable.add(k);descend(now.objects.get(k));}
   else if(v instanceof PDFDict)for(const k of v.keys())descend(v.get(k));
   else if(v instanceof PDFArray)for(const x of v.asArray())descend(x);
   else if(v instanceof PDFRawStream)descend(v.dict);
  };
  const refsByKey=new Map(bd.context.enumerateIndirectObjects().map(([r])=>[key(r),r]));
  // The only permitted prefix wrapper is the actual deterministic q stream
  // emitted by appendNativeLogicalRoleImageOperators. No arbitrary prefix.
  const wrapper=bd.context.flateStream('q\n'),wrapperBytes=wrapper.getContents();
  const exactWrapper=o=>o instanceof PDFRawStream&&o.dict.keys().every(k=>['/Length','/Filter'].includes(key(k)))&&key(o.dict.get(N('Filter')))==='/FlateDecode'&&same(Array.from(o.getContents()),Array.from(wrapperBytes));
  for(const page of pages){
   const prev=old.selections.get(page),next=now.selections.get(page),existing=prev.contents.refs,refs=next.contents.refs,offset=refs.indexOf(existing[0]);
   if(prev.ref!==next.ref||offset<0||offset>1||!same(refs.slice(offset,offset+existing.length),existing)||refs.length<=existing.length+offset||refs.filter(r=>!existing.includes(r)).some(r=>!fresh.has(r))||offset===1&&!exactWrapper(now.objects.get(refs[0])))return null;
   if(next.contents.container&&next.contents.container!==prev.contents.container&&!fresh.has(next.contents.container))return null;
   for(const r of refs)if(fresh.has(r))descend(refsByKey.get(r));
   if(next.contents.container&&fresh.has(next.contents.container))descend(refsByKey.get(next.contents.container));
   if(!(prev.resources instanceof PDFDict)||!(next.resources instanceof PDFDict))return null;
   for(const k of prev.resources.keys())if(!next.resources.has(k))return null;
   for(const k of next.resources.keys()){
    const name=key(k),n=next.resources.get(k),o=prev.resources.get(k);
    if(!['/Font','/ExtGState','/XObject'].includes(name)){if(!o||key(o)!==key(n))return null;continue;}
    const nd=next.resources.lookup(k),od=o?prev.resources.lookup(k):null;
    if(!(nd instanceof PDFDict)||od!==null&&!(od instanceof PDFDict))return null;
    for(const child of od?.keys()??[])if(!nd.has(child)||key(od.get(child))!==key(nd.get(child)))return null;
    for(const child of nd.keys())if(!od?.has(child)){const r=nd.get(child);if(!(r instanceof PDFRef)||!fresh.has(key(r)))return null;descend(r);}
   }
  }
  if(reachable.size!==fresh.size||!live())return null;
  const candidateSHA=await hash(b);if(!live())return null;
  return Object.freeze({cleanSha,candidateSHA,selectedPages:Object.freeze(pages),originalObjectsPreserved:true,nonselectedPagesPreserved:true,oldResourcesPreserved:true,sourceOnly:true,paintAuthority:false,physicalAcceptance:'held'});
 }catch{return null;}
}

// Companion proof for jointly assembled clean bytes. This only proves graph
// preservation; selected source-operator removal still requires exact original
// owner proof and independent original/clean pixels on every selected page.
export async function proveNativeMultiPageOmissionPreservation(args={}){return proveMultiPageOmissionPreservation(args);}
export async function proveNativeGenericOmissionPreservation({selectedPage,selectedPages,...args}={}){return proveMultiPageOmissionPreservation({...args,selectedPages:selectedPages??[selectedPage]},null,true);}
async function proveMultiPageOmissionPreservation({source,sourceSha,candidate,selectedPages,current=()=>false}={},bounded=null,genericOwned=false){
 try{
  if(!Array.isArray(selectedPages)||Object.getPrototypeOf(selectedPages)!==Array.prototype||selectedPages.length<(genericOwned?1:2)||!genericOwned&&selectedPages.length>24||Reflect.ownKeys(selectedPages).length!==selectedPages.length+1||!plainBytes(source)||!plainBytes(candidate)||source===candidate||source.buffer===candidate.buffer||source.length<1||candidate.length<1||!genericOwned&&(source.length>limit||candidate.length>source.length+8*contentBytes)||typeof current!=='function')return null;
  const readPages=()=>Array.from({length:selectedPages.length},(_,i)=>Object.getOwnPropertyDescriptor(selectedPages,String(i))?.value),pages=readPages();
  if(pages.some((p,i)=>!Number.isSafeInteger(p)||p<1||i&&p<=pages[i-1]))return null;
  const a=source.slice(),b=candidate.slice();let valid=true;const sameBytes=bounded?equalReviewedFixedBytes:unchanged;
  const live=()=>{try{return valid=valid&&current()===true&&same(readPages(),pages)&&Reflect.ownKeys(selectedPages).length===pages.length+1&&sameBytes(source,a)&&sameBytes(candidate,b);}catch{return valid=false;}};
  if(!live()||await hash(a)!==sourceSha||!live())return null;
  const ad=await PDFDocument.load(a,{updateMetadata:false,throwOnInvalidObject:true}),bd=await PDFDocument.load(b,{updateMetadata:false,throwOnInvalidObject:true});
  const refLimit=bounded?maxRefs*chunkBatches:maxRefs,withinBudget=bounded??(()=>true);
  const old=await objectInventory(ad,pages,a.length,false,refLimit,withinBudget,null,null,null,null,genericOwned),now=await objectInventory(bd,pages,a.length+8*contentBytes,false,refLimit,withinBudget,null,null,null,null,genericOwned);
  if(!live()||!old||!now||!same(old.pageRefs,now.pageRefs)||old.trailerSHA!==now.trailerSHA)return null;
  for(const [ref,digest] of old.signatures)if(now.signatures.get(ref)!==digest)return null;
  const fresh=[];let selectedContentReferencesChanged=0;
  for(const page of pages){const prev=old.selections.get(page),next=now.selections.get(page),a=prev.contents,b=next.contents;
   if(prev.ref!==next.ref||a.kind!==b.kind||a.refs.length!==b.refs.length)return null;
   let changed=0;
   for(const [i,ref] of b.refs.entries()){
    if(ref===a.refs[i])continue;
    if(old.signatures.has(ref))return null;const stream=now.objects.get(ref);
    if(!(stream instanceof PDFRawStream)||stream.getContents().length<1||!genericOwned&&stream.getContents().length>contentBytes||stream.dict.keys().some(k=>!['/Length','/Filter'].includes(key(k)))||stream.dict.has(N('Filter'))&&key(stream.dict.get(N('Filter')))!=='/FlateDecode')return null;
    fresh.push(ref);changed++;selectedContentReferencesChanged++;
   }
   if(!changed)return null;
   if(a.kind==='indirect-array'){if(!b.container||old.signatures.has(b.container)||!(now.objects.get(b.container) instanceof PDFArray))return null;fresh.push(b.container);}
  }
  const additions=[...now.signatures.keys()].filter(k=>!old.signatures.has(k));
  if(bounded&&additions.length>maxRefs||!same(additions.sort(order),fresh.sort(order))||!live())return null;
  const candidateSHA=await hash(b);if(!live())return null;
  return Object.freeze({sourceSha,candidateSHA,selectedPages:Object.freeze(pages),selectedContentReferencesChanged,originalObjectsPreserved:true,nonselectedPagesPreserved:true,oldResourcesPreserved:true,sourceOnly:true,paintAuthority:false,physicalAcceptance:'held'});
 }catch{return null;}
}

// Compare the jointly assembled clean page with its individually verified
// clean plan. Allocation identities can differ, but every selected content
// stream byte and dictionary entry (except redundant exact /Length) must match.
export async function equalNativeOmittedPageContent({joint,single,page,current=()=>false}={},genericOwned=false){
 try{
  if(!plainBytes(joint)||!plainBytes(single)||!genericOwned&&(joint.length>limit+8*contentBytes||single.length>limit+8*contentBytes)||!Number.isSafeInteger(page)||page<1||typeof current!=='function'||!current())return false;
  const a=joint.slice(),b=single.slice(),ad=await PDFDocument.load(a,{updateMetadata:false,throwOnInvalidObject:true}),bd=await PDFDocument.load(b,{updateMetadata:false,throwOnInvalidObject:true});
  if(ad.getPageCount()!==bd.getPageCount()||page>ad.getPageCount())return false;
  const shape=async d=>{const p=d.getPage(page-1),info=contentInfo(d,p,genericOwned?Infinity:8);if(!info)return null;const values=[];for(const ref of info.refs){const o=d.context.enumerateIndirectObjects().find(([r])=>key(r)===ref)?.[1];if(!(o instanceof PDFRawStream)||!genericOwned&&o.getContents().length>objectBytes||o.dict.lookup(N('Length'))?.asNumber()!==o.getContents().length)return null;
    const dict=o.dict.keys().filter(k=>key(k)!=='/Length').sort((a,b)=>order(key(a),key(b))).map(k=>[key(k),key(o.dict.get(k))]);values.push([dict,await hash(o.getContents())]);}return values;};
  const u=await shape(ad),v=await shape(bd);return !!u&&!!v&&same(u,v)&&current()===true&&unchanged(joint,a)&&unchanged(single,b);
 }catch{return false;}
}

// Deterministic structural join of independently verified single-page clean,
// visible and final derivatives. Each fresh ref gets a page-local remapping;
// original refs are never reallocated. Same fresh-id mapping across layers
// retains the exact clean content prefix. Neither this nor its input supplies
// physical permission; the host independently reopens the joined bytes.
export async function joinNativeMultiPageCarrierLayers(args={}){return joinMultiPageCarrierLayers(args);}
export async function joinNativeGenericCarrierLayers(args={}){return joinMultiPageCarrierLayers(args,null,null,null,true);}
async function joinMultiPageCarrierLayers({source,sourceSha,parts,current=()=>false}={},bounded=null,workerBindings=null,boundedSnapshot=null,genericOwned=false){
 try{
  if(!plainBytes(source)||!genericOwned&&source.length>limit||!Array.isArray(parts)||Object.getPrototypeOf(parts)!==Array.prototype||parts.length<2||!genericOwned&&parts.length>4||Reflect.ownKeys(parts).length!==parts.length+1||typeof current!=='function')return null;
  const rows=Array.from({length:parts.length},(_,i)=>Object.getOwnPropertyDescriptor(parts,String(i))?.value);
  if(rows.some((r,i)=>!r||!Number.isSafeInteger(r.page)||r.page<1||i&&r.page<=rows[i-1].page||!['clean','visible','final'].every(k=>plainBytes(r[k]))))return null;
  const pages=rows.map(r=>r.page),snapshot=boundedSnapshot?.source??source.slice(),data=boundedSnapshot?.parts??rows.map(r=>({page:r.page,clean:r.clean.slice(),visible:r.visible.slice(),final:r.final.slice()}));let valid=true;
  const withinBudget=bounded??(()=>true),sameBytes=bounded?equalReviewedFixedBytes:unchanged;
  const live=()=>{try{return valid=valid&&withinBudget()&&current()===true&&sameBytes(source,snapshot)&&parts.length===rows.length&&Reflect.ownKeys(parts).length===rows.length+1&&rows.every((r,i)=>Object.getOwnPropertyDescriptor(parts,String(i))?.value===r&&r.page===data[i].page&&['clean','visible','final'].every(k=>sameBytes(r[k],data[i][k])));}catch{return valid=false;}};
  if(!live()||await hash(snapshot)!==sourceSha||!live())return null;
  if(workerBindings!==null){
   if(!workerBindings?.length||!genericOwned&&workerBindings.length>4)return null;
   for(const binding of workerBindings){const row=data.find(r=>r.page===binding.pageNumber);if(!row||await hash(row.clean)!==binding.cleanSha||await hash(row.visible)!==binding.visibleSHA||await hash(row.final)!==binding.finalSha||!live())return null;}
  }
  const original=await PDFDocument.load(snapshot,{updateMetadata:false,throwOnInvalidObject:true}),originalRefs=new Set(original.context.enumerateIndirectObjects().map(([r])=>key(r)));if(bounded&&originalRefs.size>maxRefs*chunkBatches||rows.some(r=>r.page>original.getPageCount()))return null;
  for(const row of data){const cleanSha=await hash(row.clean),omit=await (genericOwned?proveNativeGenericOmissionPreservation:bounded?proveBoundedNativePageGraphPreservation:proveNativeOriginalResourcePreservation)({source:snapshot,sourceSha,candidate:row.clean,selectedPage:row.page,current:live});if(omit?.candidateSHA!==cleanSha)return null;
   for(const candidate of [row.visible,row.final])if(!await (genericOwned?proveNativeGenericCarrierPreservation:bounded?proveBoundedNativeRoleCarrierPreservation:proveNativeLogicalRoleCarrierPreservation)({clean:row.clean,cleanSha,candidate,selectedPage:row.page,selectedPages:[row.page],current:live}))return null;
  }
  const mappings=data.map(()=>new Map()),out={};
  // Reserve the original and all earlier-layer reference numbers before
  // allocating any new closure. Layers are distinct documents, not chained.
  for(const layer of ['clean','visible','final']){
   if(!live())return null;const target=await PDFDocument.load(snapshot,{updateMetadata:false,throwOnInvalidObject:true});
   let nodes=0;
   for(const mapping of mappings)for(const ref of mapping.values())target.context.largestObjectNumber=Math.max(target.context.largestObjectNumber,ref.objectNumber);
   for(const [i,row] of data.entries()){
    const part=await PDFDocument.load(row[layer],{updateMetadata:false,throwOnInvalidObject:true}),entries=part.context.enumerateIndirectObjects(),mapping=mappings[i];
    for(const [r] of entries)if(!originalRefs.has(key(r))&&!mapping.has(key(r))){const nr=target.context.nextRef();mapping.set(key(r),nr);}
    // Explicitly reserve all previously allocated numbers, including earlier
    // page closures, on this new document context without aliasing pages.
    const clone=(v,depth=0)=>{if(!withinBudget()||!Number.isSafeInteger(++nodes)||!genericOwned&&(nodes>maxNodes||depth>maxDepth))throw Error('join-bound');
      if(v instanceof PDFRef){const k=key(v);if(originalRefs.has(k))return v;const nr=mapping.get(k);if(!nr)throw Error('missing-ref');return nr;}
      if(v instanceof PDFRawStream)return PDFRawStream.of(clone(v.dict,depth+1),v.getContents().slice());
      if(v instanceof PDFDict){const d=PDFDict.withContext(target.context);for(const k of v.keys())d.set(k,clone(v.get(k),depth+1));return d;}
      if(v instanceof PDFArray){const a=PDFArray.withContext(target.context);for(const x of v.asArray())a.push(clone(x,depth+1));return a;}
      if(v===PDFNull||v instanceof PDFName||v instanceof PDFNumber||v instanceof PDFBool||v instanceof PDFString||v instanceof PDFHexString)return v.clone(target.context);
      throw Error('unknown-object-type');};
    for(const [r,o] of entries)if(!originalRefs.has(key(r)))target.context.assign(mapping.get(key(r)),clone(o));
    const old=target.getPage(row.page-1).node,next=part.getPage(row.page-1).node;
    old.set(N('Contents'),clone(next.get(N('Contents'))));
    if(layer!=='clean'){const resources=next.get(N('Resources'));if(!resources)return null;old.set(N('Resources'),clone(resources));}
   }
   const b=await target.save({useObjectStreams:false});if(!live()||!genericOwned&&b.length>snapshot.length+8*contentBytes)return null;out[layer]=b;
  }
  const cleanSha=await hash(out.clean),visibleSHA=await hash(out.visible),finalSha=await hash(out.final);
  if(!live()||(await proveMultiPageOmissionPreservation({source:snapshot,sourceSha,candidate:out.clean,selectedPages:pages,current:live},bounded,genericOwned))?.candidateSHA!==cleanSha)return null;
  for(const [candidate,sha] of [[out.visible,visibleSHA],[out.final,finalSha]])if((await proveMultiPageCarrierPreservation({clean:out.clean,cleanSha,candidate,selectedPages:pages,current:live},bounded,genericOwned))?.candidateSHA!==sha)return null;
  for(const row of data)if(!await equalNativeOmittedPageContent({joint:out.clean,single:row.clean,page:row.page,current:live},genericOwned))return null;
  return live()?{...out,sourceSha,cleanSha,visibleSHA,finalSha,pages,sourceOnly:true,paintAuthority:false}:null;
 }catch{return null;}
}

// Larger exact damaged source only: the genuine prepared host owns every
// damaged carrier layer and the original live extraction document. Generic
// disjoint parts remain independently ledger-verified by the caller. This
// yields graph preservation only; no paint/Save acceptance. Ordinary callers
// retain 512 refs, and the alternate route has one cumulative 1024-ref budget
// per graph, unchanged node, stream, byte, closure, page and deadline bounds.
export async function joinBoundedReviewedDamagedCarrierLayers(args={}){return joinReviewedDamagedCarrierLayers(args);}
export async function joinGenericReviewedDamagedCarrierLayers(args={}){return joinReviewedDamagedCarrierLayers(args,true);}
async function joinReviewedDamagedCarrierLayers({host,doc,source,sourceSha,parts,current=()=>false}={},genericOwned=false){
 try{
  const sourceLength=reviewedFixedByteLength(source);
  if(sourceLength===null||sourceLength<1||!genericOwned&&sourceLength>limit||typeof current!=='function'||!Array.isArray(parts)||Object.getPrototypeOf(parts)!==Array.prototype||parts.length<2||!genericOwned&&parts.length>4||Reflect.ownKeys(parts).length!==parts.length+1)return null;
  const deadline=performance.now()+chunkDeadlineMs;let valid=true;const withinBudget=()=>valid&&(genericOwned||performance.now()<deadline);
  const fields=['page','clean','visible','final'],data=(o,k)=>Object.getOwnPropertyDescriptor(o,k)?.value,ownRow=r=>!!r&&Object.getPrototypeOf(r)===Object.prototype&&Reflect.ownKeys(r).length===fields.length&&fields.every(k=>Object.hasOwn(Object.getOwnPropertyDescriptor(r,k)??{},'value'));
  if(data(doc,'fileDigest')!==sourceSha||typeof sourceSha!=='string'||!/^[a-f0-9]{64}$/u.test(sourceSha))return null;
  const rows=Array.from({length:parts.length},(_,i)=>data(parts,String(i)));
  if(rows.some((r,i)=>!ownRow(r)||!Number.isSafeInteger(r.page)||r.page<1||i&&r.page<=rows[i-1].page))return null;
  // Existing join already caps each final layer at original + 8 content
  // streams and at most four page parts. Apply those exact bounds BEFORE
  // allocating a single private byte copy, not after a parser/host callback.
  const layerLimit=sourceLength+8*contentBytes,totalLimit=sourceLength+rows.length*3*layerLimit;let total=sourceLength;
  for(const row of rows)for(const key of fields.slice(1)){
   const length=reviewedFixedByteLength(data(row,key));if(length===null||length<1||!Number.isSafeInteger(total+=length)||!genericOwned&&(length>layerLimit||total>totalLimit))return null;
  }
  if(!withinBudget())return null;
  const sourceSeal=copyReviewedFixedBytes(source),snapshots=rows.map(r=>fields.map(k=>data(r,k))),sealedParts=rows.map(r=>({page:r.page,clean:copyReviewedFixedBytes(r.clean),visible:copyReviewedFixedBytes(r.visible),final:copyReviewedFixedBytes(r.final)}));
  const snapshotCurrent=()=>{try{return valid=withinBudget()&&data(doc,'fileDigest')===sourceSha&&equalReviewedFixedBytes(source,sourceSeal)&&parts.length===rows.length&&Reflect.ownKeys(parts).length===rows.length+1&&rows.every((r,i)=>data(parts,String(i))===r&&ownRow(r)&&fields.every((k,j)=>data(r,k)===snapshots[i][j])&&fields.slice(1).every(k=>equalReviewedFixedBytes(data(r,k),sealedParts[i][k])));}catch{return valid=false;}};
  if(!snapshotCurrent())return null;
  const {readReviewedDamagedHostBoundCarrier,readReviewedDamagedHostBoundCarriers}=await import('./native-reviewed-damaged-host.mjs');
  if(!snapshotCurrent())return null;
  const read=()=>{
   const one=readReviewedDamagedHostBoundCarrier(host,doc,source),many=readReviewedDamagedHostBoundCarriers?.(host,doc,source);
   if(!!one===!!many)return null;
   return many??[one];
  };
  const tokens=read();if(!snapshotCurrent()||!tokens?.length||!genericOwned&&tokens.length>4||new Set(tokens).size!==tokens.length)return null;
  const refs=tokens.slice();
  if(refs.some((t,i)=>t.binding.sourceSha!==sourceSha||i&&t.binding.pageNumber<=refs[i-1].binding.pageNumber||!sealedParts.some(r=>r.page===t.binding.pageNumber)))return null;
  const boundCurrent=()=>{const now=read();return !!now&&now.length===refs.length&&refs.every((r,i)=>r===now[i]);};
  // The external current callback can invalidate the private host itself.
  // Re-read exact host identities after it and then recheck byte custody.
  const live=()=>{if(!valid)return false;try{return valid=snapshotCurrent()&&boundCurrent()&&snapshotCurrent()&&current()===true&&snapshotCurrent()&&boundCurrent()&&snapshotCurrent();}catch{return valid=false;}};
  if(!live())return null;
  const workerBindings=Object.freeze(refs.map(t=>t.binding));
  const joined=await joinMultiPageCarrierLayers({source,sourceSha,parts,current:live},genericOwned?null:withinBudget,workerBindings,{source:sourceSeal,parts:sealedParts},genericOwned);
  return joined&&live()?joined:null;
 }catch{return null;}
}

// A distinct bounded source-only path, not an increase to maxRefs nor an
// exemption for unverifiable pages. At most two original 512-ref batches,
// one exact fresh-content closure; candidate total also <= two batches.
// Total node/depth/source-byte/stream limits are NOT reset between chunks.
const chunkBatches=2,chunkDeadlineMs=5000;
function chunkInventory(doc,selectedPage,paintAppend=false,extraFresh=0,fullCurrentGraph=false){
 if(doc.getPageCount()<1||!fullCurrentGraph&&doc.getPageCount()>24||selectedPage<1||selectedPage>doc.getPageCount()||doc.context.trailerInfo.Encrypt!==undefined)return null;
 const entries=doc.context.enumerateIndirectObjects();if(!entries.length||!fullCurrentGraph&&entries.length>maxRefs*chunkBatches+extraFresh)return null;
 const objects=new Map(entries.map(([r,o])=>[key(r),o]));if(entries.length!==objects.size)return null;
 const keys=[...objects.keys()].sort(order),pages=doc.getPages(),pageRefs=pages.map(p=>key(p.ref)),selected=pages[selectedPage-1],selectedRef=key(selected.ref),contents=contentInfo(doc,selected,fullCurrentGraph?Infinity:paintAppend?16:8);
 if(new Set(pageRefs).size!==pages.length||!contents||!objects.has(selectedRef))return null;
 for(const [i,p] of pages.entries())if(i!==selectedPage-1){const other=contentInfo(doc,p,fullCurrentGraph?Infinity:8);if(!other||other.refs.some(r=>contents.refs.includes(r))||contents.container&&other.container===contents.container)return null;}
 return {objects,keys,pageRefs,selectedRef,contents,resources:selected.node.Resources()};
}
// The ordinary native omission already parses the exact original for its
// resource witness. Keep that independently parsed document private; never
// accept a caller's PDFDocument or a pre-save derivative as graph evidence.
const chunkedOriginalWitnesses=new WeakMap();
export async function prepareChunkedNativeOriginalWitness({source,sourceSha,pageNumber,current=()=>false}={}){
 try{
  if(!reviewedFixedBytes(source)||source.length<1||source.length>limit||!/^[a-f0-9]{64}$/u.test(sourceSha)||!Number.isSafeInteger(pageNumber)||typeof current!=="function")return null;
  const sealed=copyReviewedFixedBytes(source),deadline=performance.now()+chunkDeadlineMs;let valid=true;
  const live=()=>{try{return valid=valid&&equalReviewedFixedBytes(source,sealed)&&current()===true&&equalReviewedFixedBytes(source,sealed);}catch{return valid=false;}};
  const within=()=>performance.now()<deadline&&live();
  if(!within()||await hash(sealed)!==sourceSha||!within())return null;
  const original=await PDFDocument.load(sealed,{updateMetadata:false,throwOnInvalidObject:true,parseSpeed:maxRefs*chunkBatches});
  const inventory=chunkInventory(original,pageNumber);if(!within()||!inventory||inventory.keys.length<=maxRefs)return null;
  const {readNativePageResourceWitness}=await import("./pdf-native-resource-witness.mjs");
  if(!within())return null;
  const witness=await readNativePageResourceWitness({document:original,pageNumber,ordered:true,scopedOriginalSha:sourceSha});
  if(!witness||!within())return null;
  const token=Object.freeze({});chunkedOriginalWitnesses.set(token,{original,sealed,sourceSha,pageNumber,current,live});
  return Object.freeze({witness,token,originalRefs:inventory.keys.length});
 }catch{return null;}
}
export async function proveChunkedNativeOriginalResourcePreservation({source,sourceSha,candidate,selectedPage,current=()=>false,onRefusal,originalWitness}={}){
 const started=performance.now();let phase="input",compared=0,deadline=Infinity;
 const hold=reason=>{try{onRefusal?.(Object.freeze({reason,phase,compared,elapsedMs:Math.round(performance.now()-started)}));}catch{}return null;};
 try{
  if(!reviewedFixedBytes(source)||!reviewedFixedBytes(candidate)||source===candidate||source.buffer===candidate.buffer||source.length<1||source.length>limit||candidate.length<1||candidate.length>source.length+8*contentBytes||typeof sourceSha!=='string'||!/^[a-f0-9]{64}$/u.test(sourceSha)||!Number.isSafeInteger(selectedPage)||typeof current!=='function')return hold("input");
  deadline=performance.now()+chunkDeadlineMs;const a=copyReviewedFixedBytes(source),b=copyReviewedFixedBytes(candidate);let valid=true;
  const witness=originalWitness===undefined?null:chunkedOriginalWitnesses.get(originalWitness);
  if(originalWitness!==undefined&&(!witness||witness.sourceSha!==sourceSha||witness.pageNumber!==selectedPage||!equalReviewedFixedBytes(a,witness.sealed)))return hold("original-witness");
  if(witness)chunkedOriginalWitnesses.delete(originalWitness);
  const withinBudget=()=>valid&&performance.now()<deadline;
  const bytesCurrent=()=>equalReviewedFixedBytes(source,a)&&equalReviewedFixedBytes(candidate,b);
  // A genuine one-use witness records the exact current function. When
  // both policies are literally the same function, witness.live() already
  // checks its source bytes before AND after that exact callback. Do not
  // invoke the identical expensive source/owner policy three times within
  // one synchronous checkpoint. Still recheck BOTH graph byte operands
  // around it and retain every async/chunk/terminal deadline checkpoint.
  // Different current callbacks (and no witness) keep their old path.
  const sameCurrent=!!witness&&witness.current===current;
  const live=()=>{try{return valid=sameCurrent?
   withinBudget()&&bytesCurrent()&&witness.live()&&bytesCurrent()&&withinBudget():
   withinBudget()&&bytesCurrent()&&(!witness||witness.live())&&current()===true&&bytesCurrent()&&(!witness||witness.live())&&withinBudget();}catch{return valid=false;}};
  const stale=()=>hold(performance.now()>=deadline?"deadline":"source-current");
  phase="source-digest";if(!live())return stale();if(await hash(a)!==sourceSha)return hold("source-digest");if(!live())return stale();
  phase=witness?"derivative-load":"document-load";
  const original=witness?.original??await PDFDocument.load(a,{updateMetadata:false,throwOnInvalidObject:true,parseSpeed:maxRefs*chunkBatches});
  if(!withinBudget())return stale();
  const derivative=await PDFDocument.load(b,{updateMetadata:false,throwOnInvalidObject:true,parseSpeed:maxRefs*chunkBatches});if(!live())return stale();
  phase="inventory";const old=chunkInventory(original,selectedPage),now=chunkInventory(derivative,selectedPage);
  if(!old||!now||old.keys.length<=maxRefs||!same(old.pageRefs,now.pageRefs)||old.selectedRef!==now.selectedRef||old.contents.kind!==now.contents.kind||old.contents.refs.length!==now.contents.refs.length||old.keys.some(k=>!now.objects.has(k)))return hold("inventory");
  phase="content-closure";const fresh=[];
  for(const [i,ref] of now.contents.refs.entries()){
   if(ref===old.contents.refs[i])continue;
   if(old.objects.has(ref))return hold("content-closure");const stream=now.objects.get(ref);
   if(!(stream instanceof PDFRawStream)||stream.getContents().length<1||stream.getContents().length>contentBytes||stream.dict.keys().some(k=>!['/Length','/Filter'].includes(key(k)))||stream.dict.has(N('Filter'))&&key(stream.dict.get(N('Filter')))!=='/FlateDecode')return hold("content-closure");
   fresh.push(ref);
  }
  const expectedAdditions=fresh.slice();
  if(old.contents.kind==='indirect-array'){
   if(fresh.length){if(!now.contents.container||old.objects.has(now.contents.container)||!(now.objects.get(now.contents.container) instanceof PDFArray))return hold("content-closure");expectedAdditions.push(now.contents.container);}
   else if(now.contents.container!==old.contents.container)return hold("content-closure");
  }
  const additions=now.keys.filter(k=>!old.objects.has(k));
  if(!same(additions,expectedAdditions.sort(order))||old.keys.length+additions.length!==now.keys.length||new Set([...old.keys,...additions]).size!==now.keys.length||!same([...old.keys,...additions].sort(order),now.keys) )return hold("content-closure");if(!live())return stale();
  phase="manifest";const oldManifestSHA=await textHash(JSON.stringify(old.keys)),candidateManifestSHA=await textHash(JSON.stringify(now.keys));if(!live())return stale();
  // Only the signatures in one batch are materialized. Both visitors retain
  // one cumulative resource budget for the entire original/candidate graph.
  // The source and candidate visitors still enumerate/charge every stream
  // independently. Their exact per-object traversal pairs only literal equal
  // raw stream bytes, reusing the original SHA in the candidate canonical
  // representation. Fresh streams and trailers keep independent hashing.
  let paired=null,streamAt=0,streamBatch=[],markerDigests=new Map(),markerCount=0;
  // Marker objects exist only in this private canonical tree's stream-hash
  // position; the PDF visitor emits only arrays and primitives elsewhere.
  // Raw source/candidate bytes must match before the marker can be shared.
  const flushStreams=async()=>{
   if(!streamBatch.length)return;if(!withinBudget())throw Error("preservation-bound");
   const batch=streamBatch;streamBatch=[];
   const values=await Promise.all(batch.map(async ({bytes,marker})=>[marker,await hash(bytes)]));
   if(!withinBudget())throw Error("preservation-bound");
   for(const [marker,digest] of values){if(markerDigests.has(marker))throw Error("stream-marker");markerDigests.set(marker,digest);}
  };
  const originalDigest=async bytes=>{
   if(!paired)return hash(bytes);
   const marker=Object.freeze({stream:markerCount++});paired.push({bytes,marker});streamBatch.push({bytes,marker});
   if(streamBatch.length===32)await flushStreams();
   return marker;
  };
  const derivativeDigest=async bytes=>{if(!paired)return hash(bytes);const v=paired[streamAt++];if(!v||!equalReviewedFixedBytes(v.bytes,bytes))throw Error("stream-content-changed");return v.marker;};
  const av=objectSignatureVisitor(old.objects,new Set([old.selectedRef]),a.length,false,withinBudget,originalDigest),bv=objectSignatureVisitor(now.objects,new Set([now.selectedRef]),a.length+8*contentBytes,false,withinBudget,derivativeDigest);
  phase="original-objects";const chunks=[];let candidateVerified=0;
  for(let index=0,indexStart=0;indexStart<old.keys.length;index++,indexStart+=maxRefs){
   if(index>=chunkBatches)return hold("chunk-count");if(!live())return stale();const refs=old.keys.slice(indexStart,indexStart+maxRefs),signatures=[];
   if(!refs.length||refs.length>maxRefs||indexStart!==compared)return hold("chunk-membership");
   // Exact canonical equality is stronger than comparing two digests. Each
   // visitor retains its own cumulative depth/node/stream budgets. Batch only
   // original digest jobs (32 maximum); no candidate digest is repeated.
   for(let offset=0;offset<refs.length;offset+=32){
    const pending=[];markerDigests=new Map();markerCount=0;
    for(const ref of refs.slice(offset,offset+32)){
     if(!withinBudget())return stale();
     paired=[];streamAt=0;const x=await av.canonicalValue(ref,old.objects.get(ref)),y=await bv.canonicalValue(ref,now.objects.get(ref));
     if(streamAt!==paired.length||JSON.stringify(x)!==JSON.stringify(y))return hold("original-object-changed");
     paired=null;if(!withinBudget())return stale();pending.push([ref,x]);compared++;candidateVerified++;
    }
    await flushStreams();if(markerDigests.size!==markerCount)return hold("stream-marker-coverage");
    let resolved=0;
    const canonical=tree=>JSON.stringify(tree,(_k,v)=>markerDigests.has(v)?(resolved++,markerDigests.get(v)):v);
    const texts=pending.map(([ref,tree])=>[ref,canonical(tree)]);
    if(resolved!==markerCount)return hold("stream-marker-coverage");
    // Canonical object strings have already been compared exactly. Use the
    // same existing bounded synchronous UTF-8 SHA-256 for small strings;
    // avoid dispatching a separate WebCrypto job for every tiny ref. Large
    // strings retain the original independent asynchronous digest path.
    // Raw stream hashes, both cumulative visitors, and all deadline/current
    // checkpoints are unchanged. Check time before each local digest.
    const digests=await Promise.all(texts.map(async ([ref,x])=>{
     if(!withinBudget())throw Error("preservation-bound");
     const digest=boundedSourceSHA256(x);
     return [ref,digest??await textHash(x)];
    }));if(!withinBudget())return stale();signatures.push(...digests);
   }
   chunks.push(Object.freeze({index,start:indexStart,count:refs.length,refManifestSHA:await textHash(JSON.stringify(refs)),signatureSHA:await textHash(JSON.stringify(signatures))}));if(!live())return stale();
  }
  if(compared!==old.keys.length||chunks.some((c,i)=>c.index!==i||c.start!==i*maxRefs)||chunks.reduce((n,c)=>n+c.count,0)!==old.keys.length||additions.length>maxRefs)return hold("chunk-coverage");
  phase="fresh-objects";const freshSignatures=[];
  for(const ref of additions){if(!withinBudget())return stale();freshSignatures.push([ref,await bv.signature(ref,now.objects.get(ref))]);candidateVerified++;}
  if(candidateVerified!==now.keys.length)return hold("candidate-coverage");if(!live())return stale();
  phase="trailer";const trailerSHA=await av.trailer(original);if(trailerSHA!==await bv.trailer(derivative))return hold("trailer");if(!live())return stale();
  phase="final-manifest";const freshChunk=Object.freeze({index:chunks.length,start:compared,count:additions.length,refManifestSHA:await textHash(JSON.stringify(additions)),signatureSHA:await textHash(JSON.stringify(freshSignatures))});
  const originalGraphSHA=await textHash(JSON.stringify(['native-chunked-object-graph-v1',oldManifestSHA,chunks,trailerSHA])),candidateSHA=await hash(b);
  if(!live())return stale();
  return Object.freeze({sourceSha,candidateSHA,selectedPage,originalGraphSHA,originalRefs:compared,candidateRefs:candidateVerified,originalStreamBytes:av.bytes(),candidateStreamBytes:bv.bytes(),originalNodes:av.nodes(),candidateNodes:bv.nodes(),oldManifestSHA,candidateManifestSHA,chunks:Object.freeze(chunks),freshChunk,nonselectedPages:old.pageRefs.length-1,selectedContentReferencesChanged:fresh.length,originalObjectsPreserved:true,originalResourcesPreserved:true,nonselectedPagesPreserved:true,metadataPreserved:true,sourceOnly:true,paintAuthority:false,selectedContentAcceptance:'unknown',physicalAcceptance:'held'});
 }catch(e){return hold(performance.now()>=deadline?"deadline":["preservation-bound","missing-ref","stream-bound","stream-content-changed","stream-marker","unknown-object-type","direct-cycle"].includes(e?.message)?e.message:"graph-exception");}
}

// Ordinary exact proof remains unchanged. Only the source-only caller can
// opt into the same exact graph proof via bounded deterministic chunks.
export async function proveBoundedNativePageGraphPreservation(args){
 return await proveNativeOriginalResourcePreservation(args)??await proveChunkedNativeOriginalResourcePreservation(args);
}

// A separate, source-only append closure for a larger exact native page.
// Same limits and currentness as bounded omission; no renderer/Save grant.
export async function proveChunkedNativeRoleCarrierPreservation(args={}){return proveChunkedRoleCarrier(args,0);}
// Adaptive optical rows are appended after independent clean-graph proof.
// The historical graph cap remains 1024. Only the exact N image rows'
// fresh direct image/optional SMask objects and two wrapper content streams
// may cross the candidate threshold; every one must be independently
// reachable and no other fresh object is permitted. No Save/font authority.
export async function proveAdaptiveOpticalCarrierPreservation(args={}){
 const rows=args.opticalRows;if(!Number.isSafeInteger(rows)||rows<1 )return null;
 return proveChunkedRoleCarrier(args,rows);
}
const opticalGraphImageBindings=new WeakMap(),opticalImageCopiesBindings=new WeakMap();

// Exact optical append comparison uses the same independently proved
// paired-canonical strategy as bounded omission: both parsed visitors
// enumerate every object and charge every raw stream independently. A
// matching raw stream may share its original digest only after literal
// byte equality. No original/candidate reference, resource or trailer is
// granted authority by this private comparison.
function pairedOpticalCanonicalVisitors(old,now,sourceLimit,withinBudget,certifiedBudget=null){
 let paired=null,streamAt=0,batch=[],markers=new Map(),markerCount=0;
 const flush=async()=>{
  if(!batch.length)return;if(!withinBudget())throw Error('preservation-bound');
  const active=batch;batch=[];const values=await Promise.all(active.map(async ({bytes,marker})=>[marker,await hash(bytes)]));
  if(!withinBudget())throw Error('preservation-bound');
  for(const [marker,digest] of values){if(markers.has(marker))throw Error('stream-marker');markers.set(marker,digest);}
 };
 const originalDigest=async bytes=>{
  if(!paired)return hash(bytes);
  const marker=Object.freeze({stream:markerCount++});paired.push({bytes,marker});batch.push({bytes,marker});
  if(batch.length===32)await flush();return marker;
 };
 const candidateDigest=async bytes=>{
  if(!paired)return hash(bytes);const v=paired[streamAt++];if(!v||!equalReviewedFixedBytes(v.bytes,bytes))throw Error('stream-content-changed');return v.marker;
 };
 const av=objectSignatureVisitor(old.objects,new Set([old.selectedRef]),sourceLimit,true,withinBudget,originalDigest,certifiedBudget?.old??null,true),
  bv=objectSignatureVisitor(now.objects,new Set([now.selectedRef]),sourceLimit+8*contentBytes,true,withinBudget,candidateDigest,certifiedBudget?.now??null,true);
 const compare=async keys=>{
  if(!keys.length||keys.length>32||!withinBudget())return null;
  const pending=[];markers=new Map();markerCount=0;
  for(const k of keys){
   if(!withinBudget())return null;
   paired=[];streamAt=0;const x=await av.canonicalValue(k,old.objects.get(k)),y=await bv.canonicalValue(k,now.objects.get(k));
   if(streamAt!==paired.length||JSON.stringify(x)!==JSON.stringify(y))return null;
   paired=null;if(!withinBudget())return null;pending.push([k,x]);
  }
  await flush();if(markers.size!==markerCount)return null;
  let resolved=0;const canonical=tree=>JSON.stringify(tree,(_k,v)=>markers.has(v)?(resolved++,markers.get(v)):v);
  const texts=pending.map(([ref,tree])=>[ref,canonical(tree)]);if(resolved!==markerCount)return null;
  const digests=await Promise.all(texts.map(async ([ref,x])=>{if(!withinBudget())throw Error('preservation-bound');return [ref,boundedSourceSHA256(x)??await textHash(x)];}));
  return withinBudget()?digests:null;
 };
 return {av,bv,compare};
}
async function proveChunkedRoleCarrier({clean,cleanSha,candidate,selectedPage,current=()=>false,captureImageCopies=false,cleanRefCount=null,cleanGraphWitness=null,onRefusal}={},opticalRows=0){
 let phase='input',deadline=0,complete=false;
 try{
  if(!plainBytes(clean)||!plainBytes(candidate)||clean===candidate||clean.buffer===candidate.buffer||clean.length<1||candidate.length<1||!opticalRows&&(clean.length>limit||candidate.length>clean.length+8*contentBytes)||!Number.isSafeInteger(selectedPage)||typeof current!=='function')return null;
  if(captureImageCopies!==false&&(!opticalRows||captureImageCopies!==true||!reviewedFixedBytes(clean)||!reviewedFixedBytes(candidate)))return null;
  if(opticalRows&&cleanRefCount!==null&&(!Number.isSafeInteger(cleanRefCount)||cleanRefCount<1))return null;
  const certified=cleanGraphWitness===null?null:nativeCertifiedCleanGraphs.get(cleanGraphWitness);
  if(cleanGraphWitness!==null&&(!opticalRows||!certified||certified.selectedPage!==selectedPage||certified.cleanSHA!==cleanSha||certified.cleanBytes!==clean.length||certified.refs!==cleanRefCount||!certified.current()))return null;
  deadline=opticalRows?0:performance.now()+chunkDeadlineMs;const a=clean.slice(),b=candidate.slice();let valid=true;
  const withinBudget=()=>valid&&(!deadline||performance.now()<deadline),live=()=>{try{return valid=withinBudget()&&current()===true&&(!certified||certified.current()===true)&&unchanged(clean,a)&&unchanged(candidate,b)&&(!opticalRows||withinBudget());}catch{return valid=false;}};
  phase='source-digest';if(!live()||await hash(a)!==cleanSha||!live())return null;
  phase='document-load';const scheduler=opticalRows&&cleanRefCount!==null?{parseSpeed:maxRefs*chunkBatches}:{};
  const ad=await PDFDocument.load(a,{updateMetadata:false,throwOnInvalidObject:true,...scheduler}),bd=await PDFDocument.load(b,{updateMetadata:false,throwOnInvalidObject:true,...scheduler});if(!live())return null;
  phase='inventory';const old=chunkInventory(ad,selectedPage,true,0,!!opticalRows),now=chunkInventory(bd,selectedPage,true,opticalRows?2*opticalRows+2:0,!!opticalRows);
  if(!old||!now||opticalRows&&cleanRefCount!==null&&old.keys.length!==cleanRefCount||!opticalRows&&Math.max(old.keys.length,now.keys.length)<=maxRefs||!same(old.pageRefs,now.pageRefs)||old.selectedRef!==now.selectedRef||old.keys.some(k=>!now.objects.has(k))||!(old.resources instanceof PDFDict)||!(now.resources instanceof PDFDict))return null;
  phase='content-closure';const existing=old.contents.refs,refs=now.contents.refs,offset=refs.indexOf(existing[0]);
  if(offset<0||offset>1||!same(refs.slice(offset,offset+existing.length),existing)||refs.length<=existing.length+offset||refs.filter(r=>!existing.includes(r)).some(r=>old.objects.has(r)))return null;
  const fresh=now.keys.filter(k=>!old.objects.has(k)),freshSet=new Set(fresh),reachable=new Set(),refsByKey=new Map(bd.context.enumerateIndirectObjects().map(([r])=>[key(r),r]));
  if(!fresh.length||fresh.length>(opticalRows?2*opticalRows+2:maxRefs)||old.keys.length+fresh.length!==now.keys.length||!same([...old.keys,...fresh].sort(order),now.keys))return null;
  if(now.contents.container&&now.contents.container!==old.contents.container&&!freshSet.has(now.contents.container))return null;
  // The only allowed prefix: the exact q wrapper used by the painter.
  if(offset===1){
   const wrapper=bd.context.flateStream('q\n'),o=now.objects.get(refs[0]);if(!(o instanceof PDFRawStream)||!o.dict.keys().every(k=>['/Length','/Filter'].includes(key(k)))||key(o.dict.get(N('Filter')))!=='/FlateDecode'||!same(Array.from(o.getContents()),Array.from(wrapper.getContents())))return null;
  }
  phase='resource-closure';let visited=0;
  const descend=v=>{
   if(!withinBudget()||!Number.isSafeInteger(++visited)||!opticalRows&&visited>maxNodes)throw Error('append-bound');
   if(v instanceof PDFRef){const k=key(v);if(!freshSet.has(k)||reachable.has(k))return;reachable.add(k);descend(now.objects.get(k));}
   else if(v instanceof PDFDict)for(const k of v.keys())descend(v.get(k));
   else if(v instanceof PDFArray)for(const x of v.asArray())descend(x);
   else if(v instanceof PDFRawStream)descend(v.dict);
  };
  for(const r of refs)if(freshSet.has(r))descend(refsByKey.get(r));
  if(now.contents.container&&freshSet.has(now.contents.container))descend(refsByKey.get(now.contents.container));
  for(const k of old.resources.keys())if(!now.resources.has(k))return null;
  for(const k of now.resources.keys()){
   const name=key(k),n=now.resources.get(k),o=old.resources.get(k);
   if(!['/Font','/ExtGState','/XObject'].includes(name)){if(!o||key(o)!==key(n))return null;continue;}
   const nd=now.resources.lookup(k),od=o?old.resources.lookup(k):null;
   if(!(nd instanceof PDFDict)||od!==null&&!(od instanceof PDFDict))return null;
   for(const child of od?.keys()??[])if(!nd.has(child)||key(od.get(child))!==key(nd.get(child)))return null;
   for(const child of nd.keys())if(!od?.has(child)){const r=nd.get(child);if(!(r instanceof PDFRef)||!freshSet.has(key(r)))return null;descend(r);}
  }
  if(opticalRows){
   phase='optical-closure';
   // Exact painter append shape: two new wrappers, source content refs
   // unchanged in order; no font/ExtGState additions or fresh containers.
   if(offset!==1||refs.length!==existing.length+2||now.contents.kind!=='direct-array'||now.contents.container!==null)return null;
   const oldImage=old.resources.lookup(N('XObject')),newImage=now.resources.lookup(N('XObject'));
   if(oldImage!==undefined&&!(oldImage instanceof PDFDict)||!(newImage instanceof PDFDict))return null;
   for(const name of ['Font','ExtGState']){
    const before=old.resources.lookup(N(name)),after=now.resources.lookup(N(name));if(before===undefined?after!==undefined:!(before instanceof PDFDict)||!(after instanceof PDFDict)||!same(before.keys().map(key).sort(),after.keys().map(key).sort())||before.keys().some(k=>key(before.get(k))!==key(after.get(k))))return null;
   }
   const additions=newImage.keys().filter(k=>!oldImage?.has(k));if(additions.length!==opticalRows)return null;
   const exactFresh=new Set([refs[0],refs.at(-1)]);
   for(const name of additions){
    if(!/^\/LocalRoleImage[0-9]+$/u.test(key(name)))return null;
    const r=newImage.get(name);if(!(r instanceof PDFRef)||!freshSet.has(key(r))||exactFresh.has(key(r)))return null;
    const image=now.objects.get(key(r));if(!(image instanceof PDFRawStream)||key(image.dict.get(N('Subtype')))!=='/Image'||key(image.dict.get(N('Type')))!=='/XObject')return null;
    exactFresh.add(key(r));const mask=image.dict.get(N('SMask'));
    if(mask!==undefined){if(!(mask instanceof PDFRef)||!freshSet.has(key(mask))||exactFresh.has(key(mask)))return null;const m=now.objects.get(key(mask));if(!(m instanceof PDFRawStream)||key(m.dict.get(N('Subtype')))!=='/Image'||key(m.dict.get(N('Type')))!=='/XObject'||m.dict.has(N('SMask')))return null;exactFresh.add(key(mask));}
   }
   if(exactFresh.size!==freshSet.size||[...exactFresh].some(k=>!freshSet.has(k)))return null;
  }
  if(reachable.size!==fresh.length||!live())return null;
  phase='original-objects';let certifiedBudget=null;
  if(certified){
   // Independently re-read the full clean graph with the private omission
   // witness's exact measured bound. This includes selected /Resources.
   const checked=await objectInventory(ad,selectedPage,a.length,false,maxRefs,withinBudget,null,null,{nodes:certified.nodes,maxObjectNodes:certified.maxObjectNodes},null,true);
   if(!checked||checked.refs!==certified.refs||checked.nodes!==certified.nodes||checked.bytes!==certified.rawBytes||checked.maxObjectNodes!==certified.maxObjectNodes||checked.trailerSHA!==certified.trailerSHA||await textHash(JSON.stringify([...checked.signatures].sort(([a],[b])=>order(a,b))))!==certified.graphSHA||!live())return null;
   // The existing append canonicalization removes exactly the selected
   // page's /Resources in addition to /Contents; measure that projection
   // on the same parsed selected object, within original generic bounds.
   const selected=new Set([old.selectedRef]),pageObject=old.objects.get(old.selectedRef);
   const full=objectSignatureVisitor(old.objects,selected,a.length,false,withinBudget,hash,null,true),projected=objectSignatureVisitor(old.objects,selected,a.length,true,withinBudget,hash,null,true);
   await full.signature(old.selectedRef,pageObject);await projected.signature(old.selectedRef,pageObject);
   const removedNodes=full.nodes()-projected.nodes(),removedBytes=full.bytes()-projected.bytes();
   if(removedNodes<0||removedBytes<0||removedNodes>=certified.nodes||removedBytes>certified.rawBytes||!live())return null;
   const projectedNodes=certified.nodes-removedNodes,projectedBytes=certified.rawBytes-removedBytes;
   // Only the already independently validated fresh image/SMask/wrapper
   // set receives an exact measured node delta, not a guessed allowance.
   const freshVisitor=objectSignatureVisitor(now.objects,new Set([now.selectedRef]),a.length+8*contentBytes,true,withinBudget,hash,null,true);
   for(const key of fresh)await freshVisitor.signature(key,now.objects.get(key));
   if(!freshVisitor.nodes()||!live())return null;
   certifiedBudget={old:{nodes:projectedNodes,maxObjectNodes:certified.maxObjectNodes},now:{nodes:projectedNodes+freshVisitor.nodes(),maxObjectNodes:Math.max(certified.maxObjectNodes,freshVisitor.maxObjectNodes())},oldBytes:projectedBytes,newBytes:projectedBytes+freshVisitor.bytes()};
  }
  const paired=opticalRows&&reviewedFixedBytes(a)&&reviewedFixedBytes(b)?pairedOpticalCanonicalVisitors(old,now,a.length,withinBudget,certifiedBudget):null,
   av=paired?.av??objectSignatureVisitor(old.objects,new Set([old.selectedRef]),a.length,true,withinBudget,hash,certifiedBudget?.old??null,!!opticalRows),bv=paired?.bv??objectSignatureVisitor(now.objects,new Set([now.selectedRef]),a.length+8*contentBytes,true,withinBudget,hash,certifiedBudget?.now??null,!!opticalRows),chunks=[];
  let compared=0,verified=0;
  for(let start=0;start<old.keys.length;start+=maxRefs){
   const keys=old.keys.slice(start,start+maxRefs),pairs=[];if(!opticalRows&&chunks.length>=chunkBatches||!keys.length||start!==compared||!live())return null;
   if(paired){for(let i=0;i<keys.length;i+=32){const batch=await paired.compare(keys.slice(i,i+32));if(!batch)return null;pairs.push(...batch);compared+=batch.length;verified+=batch.length;}}
   else for(const k of keys){if(!withinBudget())return null;const x=await av.signature(k,old.objects.get(k)),y=await bv.signature(k,now.objects.get(k));if(x!==y)return null;pairs.push([k,x]);compared++;verified++;}
   chunks.push(Object.freeze({start,count:keys.length,manifest:await textHash(JSON.stringify(keys)),sha:await textHash(JSON.stringify(pairs))}));
  }
  if(compared!==old.keys.length||chunks.reduce((n,c)=>n+c.count,0)!==compared||!live())return null;
  phase='fresh-objects';const freshSignatures=[];for(const k of fresh){if(!withinBudget())return null;freshSignatures.push([k,await bv.signature(k,now.objects.get(k))]);verified++;}
  phase='trailer';const trailer=await av.trailer(ad);if(trailer!==await bv.trailer(bd)||verified!==now.keys.length||!live())return null;
  if(certifiedBudget&&(av.nodes()!==certifiedBudget.old.nodes||bv.nodes()!==certifiedBudget.now.nodes||av.bytes()!==certifiedBudget.oldBytes||bv.bytes()!==certifiedBudget.newBytes))return null;
  phase='final-manifest';const originalGraphSHA=await textHash(JSON.stringify(['native-chunked-carrier-v1',chunks,trailer])),freshSHA=await textHash(JSON.stringify(freshSignatures)),candidateSHA=await hash(b);if(!live())return null;
  const proof=Object.freeze({candidateSHA,originalGraphSHA,freshSHA,originalRefs:compared,candidateRefs:verified,chunks:Object.freeze(chunks),freshRefs:fresh.length,nonselectedPages:old.pageRefs.length-1,originalObjectsPreserved:true,nonselectedPagesPreserved:true,oldResourcesPreserved:true,sourceOnly:true,paintAuthority:false,physicalAcceptance:'held'});
  // A private one-use continuation of this independent exact parse.
  // Only the actual graph witness can extract the verified appended
  // image resources, then both parsed graphs are released.
  if(captureImageCopies)opticalGraphImageBindings.set(proof,{clean,visible:candidate,cleanSha,visibleSha:candidateSHA,a,b,ad,bd,pageNumber:selectedPage,rows:opticalRows,current,valid:true});
  complete=true;return proof;
 }catch{return null;}finally{if(opticalRows&&!complete){try{onRefusal?.(Object.freeze({phase,reason:deadline&&performance.now()>=deadline?'deadline':'held'}));}catch{}}}
}

// Existing independently checked role carrier may use the chunked structural
// proof only at the legacy inventory gate. Any other original refusal stays
// refused. Do not emit a false legacy hold on the successful alternate route.
export async function proveBoundedNativeRoleCarrierPreservation(args={}){
 let reason;
 const before=await proveNativeLogicalRoleCarrierPreservation({...args,onRefusal:r=>{reason=r;}});
 if(before)return before;
 if(reason==='object-inventory'){
  const proof=await proveChunkedNativeRoleCarrierPreservation(args);if(proof)return proof;
 }
 try{args.onRefusal?.(reason);}catch{}
 return null;
}

// Exact selected omission of a surviving source group in an independently
// verified worker-clean prefix. Reapply only the proven newly allocated
// content stream pointers to the prior worker-final; no old object or
// carrier suffix can be overwritten. This is structural evidence only.
export async function transplantNativeSamePageCleanPrefix(args={}){return transplantSamePageCleanPrefix(args);}
export async function transplantNativeGenericSamePageCleanPrefix(args={}){return transplantSamePageCleanPrefix(args,true);}
async function transplantSamePageCleanPrefix({clean,cleanSha,omitted,omittedSha,workerFinal,workerFinalSHA,selectedPage,current=()=>false}={},genericOwned=false){
 try{
  if([clean,omitted,workerFinal].some(b=>!plainBytes(b)||b.length<1||!genericOwned&&b.length>limit)||new Set([clean,omitted,workerFinal].map(b=>b.buffer)).size!==3||typeof current!=='function'||!Number.isSafeInteger(selectedPage)||selectedPage<1)return null;
  const originals=[clean,omitted,workerFinal],seals=originals.map(b=>b.slice());let valid=true;const live=()=>{try{return valid=valid&&current()===true&&originals.every((b,i)=>unchanged(b,seals[i]));}catch{return valid=false;}};
  if(!live()||await hash(seals[0])!==cleanSha||await hash(seals[1])!==omittedSha||await hash(seals[2])!==workerFinalSHA||!live())return null;
  if((await (genericOwned?proveNativeGenericOmissionPreservation:proveNativeOriginalResourcePreservation)({source:seals[0],sourceSha:cleanSha,candidate:seals[1],selectedPage,current:live}))?.candidateSHA!==omittedSha||(await (genericOwned?proveNativeGenericCarrierPreservation:proveNativeLogicalRoleCarrierPreservation)({clean:seals[0],cleanSha,candidate:seals[2],selectedPage,current:live}))?.candidateSHA!==workerFinalSHA)return null;
  const [base,changed,carrier]=await Promise.all(seals.map(b=>PDFDocument.load(b,{updateMetadata:false,throwOnInvalidObject:true})));if(!live())return null;
  const p=selectedPage-1,a=contentInfo(base,base.getPage(p),genericOwned?Infinity:8),b=contentInfo(changed,changed.getPage(p),genericOwned?Infinity:8),c=contentInfo(carrier,carrier.getPage(p),genericOwned?Infinity:8);if(!a||!b||!c||a.refs.length!==b.refs.length)return null;
  const offset=c.refs.indexOf(a.refs[0]);if(offset<0||offset>1||!same(c.refs.slice(offset,offset+a.refs.length),a.refs)||c.refs.length<=offset+a.refs.length)return null;
  const refMap=d=>new Map(d.context.enumerateIndirectObjects().map(([r,o])=>[key(r),{r,o}])),old=refMap(carrier),fresh=refMap(changed),refs=c.refs.map(k=>old.get(k)?.r);
  if(refs.some(r=>!r))return null;
  const changedSlots=[];
  for(const [i,k] of b.refs.entries()){if(k===a.refs[i])continue;const stream=fresh.get(k)?.o;if(!(stream instanceof PDFRawStream)||stream.dict.keys().some(k=>!['/Length','/Filter'].includes(key(k)))||stream.getContents().length<1||!genericOwned&&stream.getContents().length>contentBytes)return null;
   const dict=PDFDict.withContext(carrier.context);for(const name of stream.dict.keys()){const value=stream.dict.lookup(name);if(!(value instanceof PDFName)&&!(value instanceof PDFNumber))return null;dict.set(name,value.clone(carrier.context));}
   const replacement=carrier.context.register(PDFRawStream.of(dict,stream.getContents().slice()));if(old.has(key(replacement)))return null;
   refs[offset+i]=replacement;changedSlots.push({i,ref:key(replacement),sha:await hash(stream.getContents())});if(!live())return null;
  }
  if(!changedSlots.length)return null;
  if(c.kind==='indirect-array')carrier.getPage(p).node.set(N('Contents'),carrier.context.register(carrier.context.obj(refs)));
  else if(c.kind==='direct-array')carrier.getPage(p).node.set(N('Contents'),carrier.context.obj(refs));else return null;
  const output=await carrier.save({useObjectStreams:false}),outputSHA=await hash(output);if(!live()||(await (genericOwned?proveNativeGenericOmissionPreservation:proveNativeOriginalResourcePreservation)({source:seals[2],sourceSha:workerFinalSHA,candidate:output,selectedPage,current:live}))?.candidateSHA!==outputSHA)return null;
  const reopened=await PDFDocument.load(output,{updateMetadata:false,throwOnInvalidObject:true}),d=contentInfo(reopened,reopened.getPage(p),genericOwned?Infinity:8),objects=refMap(reopened);
  if(!live()||!d||!same(d.refs,refs.map(key))||!same(d.refs.slice(0,offset),c.refs.slice(0,offset))||!same(d.refs.slice(offset+a.refs.length),c.refs.slice(offset+a.refs.length)))return null;
  for(const r of changedSlots){const x=objects.get(r.ref)?.o;if(!(x instanceof PDFRawStream)||await hash(x.getContents())!==r.sha||!live())return null;}
  return live()?Object.freeze({bytes:output,outputSHA,sourceOnly:true,paintAuthority:false,physicalAcceptance:'held',replacedContentStreams:changedSlots.length}):null;
 }catch{return null;}
}

// A verified same-page worker+generic final can contain old worker-clean
// streams that are no longer referenced. Retain that entire prior graph as
// the new base; never try to re-label it as a fresh original-relative
// carrier. Only independently proved, disjoint original page derivatives
// are transplanted, with fresh reference remapping and full reopen equality.
export async function joinNativeDisjointPartsIntoProvedBase(args={}){return joinDisjointPartsIntoProvedBase(args);}
export async function joinNativeGenericDisjointPartsIntoProvedBase(args={}){return joinDisjointPartsIntoProvedBase(args,true);}
async function joinDisjointPartsIntoProvedBase({source,sourceSha,base,baseSHA,basePage,parts,current=()=>false}={},genericOwned=false){
 try{
  if(!plainBytes(source)||!plainBytes(base)||source.buffer===base.buffer||source.length<1||!genericOwned&&source.length>limit||base.length<1||!genericOwned&&base.length>limit||!Number.isSafeInteger(basePage)||basePage<1||!Array.isArray(parts)||Object.getPrototypeOf(parts)!==Array.prototype||parts.length<1||!genericOwned&&parts.length>3||Reflect.ownKeys(parts).length!==parts.length+1||typeof current!=='function')return null;
  const rows=Array.from({length:parts.length},(_,i)=>Object.getOwnPropertyDescriptor(parts,String(i))?.value),data=rows.map(r=>r&&{page:Object.getOwnPropertyDescriptor(r,'page')?.value,clean:Object.getOwnPropertyDescriptor(r,'clean')?.value,final:Object.getOwnPropertyDescriptor(r,'final')?.value});
  if(data.some((r,i)=>!r||!Number.isSafeInteger(r.page)||r.page<1||r.page===basePage||i&&r.page<=data[i-1].page||!plainBytes(r.clean)||!plainBytes(r.final)||r.clean.length<1||r.final.length<1||!genericOwned&&r.clean.length>limit||!genericOwned&&r.final.length>limit))return null;
  const sourceSeal=source.slice(),baseSeal=base.slice(),seals=data.map(r=>({page:r.page,clean:r.clean.slice(),final:r.final.slice()}));let valid=true;
  const live=()=>{try{return valid=valid&&current()===true&&unchanged(source,sourceSeal)&&unchanged(base,baseSeal)&&parts.length===rows.length&&Reflect.ownKeys(parts).length===parts.length+1&&rows.every((r,i)=>Object.getOwnPropertyDescriptor(parts,String(i))?.value===r&&Object.getOwnPropertyDescriptor(r,'page')?.value===seals[i].page&&Object.getOwnPropertyDescriptor(r,'clean')?.value===data[i].clean&&Object.getOwnPropertyDescriptor(r,'final')?.value===data[i].final&&unchanged(data[i].clean,seals[i].clean)&&unchanged(data[i].final,seals[i].final));}catch{return valid=false;}};
  if(!live()||await hash(sourceSeal)!==sourceSha||await hash(baseSeal)!==baseSHA||!live())return null;
  const original=await PDFDocument.load(sourceSeal,{updateMetadata:false,throwOnInvalidObject:true}),target=await PDFDocument.load(baseSeal,{updateMetadata:false,throwOnInvalidObject:true}),pages=seals.map(r=>r.page);
  const prior=await objectInventory(original,basePage,sourceSeal.length,true,maxRefs,()=>true,null,null,null,null,genericOwned),root=await objectInventory(target,basePage,baseSeal.length,true,maxRefs,()=>true,null,null,null,null,genericOwned);
  if(!live()||!prior||!root||!same(prior.pageRefs,root.pageRefs)||prior.trailerSHA!==root.trailerSHA||pages.some(p=>p>original.getPageCount())||[...prior.signatures].some(([k,v])=>root.signatures.get(k)!==v))return null;
  const before=await objectInventory(target,pages,baseSeal.length,true,maxRefs,()=>true,null,null,null,null,genericOwned),beforeRefs=new Set(before?.objects.keys());if(!before||!live())return null;
  const originalRefs=new Set(prior.objects.keys());let nodes=0;
  for(const row of seals){
   const cleanSha=await hash(row.clean),finalSha=await hash(row.final);
   if(!live()||(await (genericOwned?proveNativeGenericOmissionPreservation:proveNativeOriginalResourcePreservation)({source:sourceSeal,sourceSha,candidate:row.clean,selectedPage:row.page,current:live}))?.candidateSHA!==cleanSha||(await (genericOwned?proveNativeGenericCarrierPreservation:proveNativeLogicalRoleCarrierPreservation)({clean:row.clean,cleanSha,candidate:row.final,selectedPage:row.page,current:live}))?.candidateSHA!==finalSha)return null;
   const part=await PDFDocument.load(row.final,{updateMetadata:false,throwOnInvalidObject:true}),entries=part.context.enumerateIndirectObjects(),mapping=new Map();
   for(const [r] of entries)if(!originalRefs.has(key(r))){const ref=target.context.nextRef();if(beforeRefs.has(key(ref)))return null;mapping.set(key(r),ref);}
   const clone=(v,depth=0)=>{if(!Number.isSafeInteger(++nodes)||!genericOwned&&(nodes>maxNodes||depth>maxDepth))throw Error('mixed-join-bound');
    if(v instanceof PDFRef){const k=key(v);if(originalRefs.has(k))return v;const n=mapping.get(k);if(!n)throw Error('mixed-missing-ref');return n;}
    if(v instanceof PDFRawStream)return PDFRawStream.of(clone(v.dict,depth+1),v.getContents().slice());
    if(v instanceof PDFDict){const d=PDFDict.withContext(target.context);for(const k of v.keys())d.set(k,clone(v.get(k),depth+1));return d;}
    if(v instanceof PDFArray){const a=PDFArray.withContext(target.context);for(const x of v.asArray())a.push(clone(x,depth+1));return a;}
    if(v===PDFNull||v instanceof PDFName||v instanceof PDFNumber||v instanceof PDFBool||v instanceof PDFString||v instanceof PDFHexString)return v.clone(target.context);
    throw Error('mixed-unknown-object');};
   for(const [r,o] of entries)if(mapping.has(key(r)))target.context.assign(mapping.get(key(r)),clone(o));
   const old=target.getPage(row.page-1).node,next=part.getPage(row.page-1).node,contents=next.get(N('Contents')),resources=next.get(N('Resources'));if(!contents||!resources)return null;
   old.set(N('Contents'),clone(contents));old.set(N('Resources'),clone(resources));
   if(!live())return null;
  }
  const expected=await objectInventory(target,pages,baseSeal.length+8*contentBytes,true,maxRefs,()=>true,null,null,null,null,genericOwned);if(!expected||!live()||[...before.signatures].some(([k,v])=>expected.signatures.get(k)!==v)||!same(before.pageRefs,expected.pageRefs)||before.trailerSHA!==expected.trailerSHA)return null;
  const pageSignatures=async(doc,inventory)=>{const visitor=objectSignatureVisitor(inventory.objects,new Set(),baseSeal.length+8*contentBytes,true,()=>true,hash,null,genericOwned),result=[];for(const page of pages){const p=doc.getPage(page-1);result.push(await visitor.signature(key(p.ref),p.node));}return result;};
  const links=await pageSignatures(target,expected),output=await target.save({useObjectStreams:false});if(!live()||!genericOwned&&output.length>baseSeal.length+8*contentBytes)return null;
  const reopened=await PDFDocument.load(output,{updateMetadata:false,throwOnInvalidObject:true}),now=await objectInventory(reopened,pages,baseSeal.length+8*contentBytes,true,maxRefs,()=>true,null,null,null,null,genericOwned);
  if(!live()||!now||now.signatures.size!==expected.signatures.size||!same(now.pageRefs,expected.pageRefs)||now.trailerSHA!==expected.trailerSHA||[...expected.signatures].some(([k,v])=>now.signatures.get(k)!==v)||!same(await pageSignatures(reopened,now),links))return null;
  const finalSHA=await hash(output);return live()?Object.freeze({bytes:output,finalSHA,sourceSha,baseSHA,pages:Object.freeze([basePage,...pages].sort((a,b)=>a-b)),sourceOnly:true,paintAuthority:false,physicalAcceptance:'held'}):null;
 }catch{return null;}
}

// Exact optical image closure; no original page/source graphics can be
// copied into the isolated target renderer. Only the actual PNG image
// and its optional exact SMask stream are allowed.
async function adaptiveImageSignature(doc,ref,isMask=false){
 const N=PDFName.of,stream=ref instanceof PDFRef?doc.context.lookup(ref):null;if(!(stream instanceof PDFRawStream)||String(stream.dict.get(N('Type')))!=='/XObject'||String(stream.dict.get(N('Subtype')))!=='/Image')return null;
 const bytes=stream.getContents(),width=stream.dict.get(N('Width')),height=stream.dict.get(N('Height')),length=stream.dict.get(N('Length'));
 if(!(width instanceof PDFNumber)||!(height instanceof PDFNumber)||!(length instanceof PDFNumber)||length.asNumber()!==bytes.length||width.asNumber()<1||height.asNumber()<1||!Number.isSafeInteger(width.asNumber())||!Number.isSafeInteger(height.asNumber())||!Number.isSafeInteger(width.asNumber()*height.asNumber()*4)||bytes.length<1||bytes.length>4*1024*1024)return null;
 const primitive=v=>{if(v instanceof PDFName||v instanceof PDFNumber||v instanceof PDFBool)return String(v);if(v instanceof PDFArray)return v.asArray().map(primitive);throw Error('unexpected-image-resource');};
 const pairs=[];for(const k of stream.dict.keys().sort((a,b)=>String(a).localeCompare(String(b)))){const name=String(k);if(name==='/Length'||name==='/SMask')continue;pairs.push([name,primitive(stream.dict.get(k))]);}
 const maskRef=stream.dict.get(N('SMask'));if(isMask&&maskRef!==undefined)return null;const mask=maskRef===undefined?null:await adaptiveImageSignature(doc,maskRef,true);
 if(maskRef!==undefined&&(!mask||mask.width!==width.asNumber()||mask.height!==height.asNumber()))return null;
 return {width:width.asNumber(),height:height.asNumber(),rawSHA:await hash(bytes),pairs,mask};
}
export const adaptiveDrawImageOps=(name,tile)=>drawImage(name,{x:tile.box[0],y:tile.box[1],width:tile.width/4,height:tile.height/4,rotate:degrees(0),xSkew:degrees(0),ySkew:degrees(0)}).map(String).join('\n')+'\n';
// Independently copy the already graph-bound target image, never
// regenerate its text or embed the raw original page. Actual image
// stream bytes and optional SMask must survive the isolated PDF exactly.
export async function copyAdaptiveOpticalImagePage(document,ref,name,tile,view){
 try{
  const N=PDFName.of,signature=await adaptiveImageSignature(document,ref);if(!signature||signature.width!==tile.width||signature.height!==tile.height||!Array.isArray(view)||view.length!==4||!view.every(Number.isFinite)||view[0]>=view[2]||view[1]>=view[3])return null;
  const isolated=await PDFDocument.create({updateMetadata:false}),page=isolated.addPage([view[2]-view[0],view[3]-view[1]]);
  page.setMediaBox(view[0],view[1],view[2]-view[0],view[3]-view[1]);page.setCropBox(view[0],view[1],view[2]-view[0],view[3]-view[1]);
  const copied=PDFObjectCopier.for(document.context,isolated.context).copy(ref),objects=isolated.context.obj({});objects.set(name,copied);const resources=isolated.context.obj({});resources.set(N('XObject'),objects);page.node.set(N('Resources'),resources);
  const ops=adaptiveDrawImageOps(name,tile);page.node.set(N('Contents'),isolated.context.register(isolated.context.flateStream(ops)));
  const bytes=await isolated.save({useObjectStreams:false}),check=await PDFDocument.load(bytes,{updateMetadata:false,throwOnInvalidObject:true}),p=check.getPage(0),x=p.node.Resources()?.lookup(N('XObject')),r=x?.get(name),content=check.context.lookup(p.node.get(N('Contents')));
  if(check.getPageCount()!==1||!(x instanceof PDFDict)||x.keys().length!==1||!same(await adaptiveImageSignature(check,r),signature)||!(content instanceof PDFRawStream)||new TextDecoder().decode(decodePDFRawStream(content).decode())!==ops)return null;
  return {bytes,signature,sourceOnly:true,paintAuthority:false};
 }catch{return null;}
}

// Geometry is captured from plain own data only, before the first
// source-current callback. Never dispatch caller getters or toJSON.
function adaptiveOpticalGeometry(tiles,view){
 try{
  const own=(o,k)=>{const d=Object.getOwnPropertyDescriptor(o,k);if(!d||!Object.hasOwn(d,'value'))throw Error('optical-geometry');return d.value;};
  const arr=(a,n)=>{if(!Array.isArray(a)||Object.getPrototypeOf(a)!==Array.prototype||a.length!==n||Reflect.ownKeys(a).length!==n+1)throw Error('optical-geometry');return Array.from({length:n},(_,i)=>own(a,String(i)));};
  const rect=q=>{const a=arr(q,4);if(!a.every(Number.isFinite)||a[0]>=a[2]||a[1]>=a[3])throw Error('optical-geometry');return a;};
  if(!Array.isArray(tiles)||tiles.length<1)return null;
  return {tiles:arr(tiles,tiles.length).map(t=>{if(!t||Object.getPrototypeOf(t)!==Object.prototype||Reflect.ownKeys(t).length!==3)throw Error('optical-geometry');const box=rect(own(t,'box')),width=own(t,'width'),height=own(t,'height');if(!Number.isSafeInteger(width)||!Number.isSafeInteger(height)||width<1||height<1||!Number.isSafeInteger(width*height*4))throw Error('optical-geometry');return {box,width,height};}),view:rect(view)};
 }catch{return null;}
}
// One-use exact structural continuation. No parsed PDF objects escape
// the private verifier. The output is only independently checked
// isolated optical image PDFs; their actual renderer/physical proof
// remains a separate required step.
export async function prepareAdaptiveOpticalGraphImageCopies({graph,clean,visible,cleanSha,visibleSha,pageNumber,tiles,view,current}={}){
 const p=opticalGraphImageBindings.get(graph);if(!p)return null;opticalGraphImageBindings.delete(graph);
 try{
  if(p.clean!==clean||p.visible!==visible||p.cleanSha!==cleanSha||p.visibleSha!==visibleSha||p.pageNumber!==pageNumber||p.current!==current||!Array.isArray(tiles)||tiles.length!==p.rows||!Array.isArray(view)||view.length!==4)return null;
  const geometry=adaptiveOpticalGeometry(tiles,view);if(!geometry)return null;const {tiles:tileCopy,view:viewCopy}=geometry,fixed=()=>reviewedFixedBytes(clean)&&reviewedFixedBytes(visible)&&equalReviewedFixedBytes(clean,p.a)&&equalReviewedFixedBytes(visible,p.b)&&same(geometry,adaptiveOpticalGeometry(tiles,view));
  const live=()=>{try{return p.valid=p.valid&&fixed()&&current()===true&&fixed();}catch{return p.valid=false;}};
  if(!live())return null;
  const cp=p.ad.getPage(pageNumber-1),vp=p.bd.getPage(pageNumber-1),old=cp.node.Resources()?.lookup(N('XObject')),now=vp.node.Resources()?.lookup(N('XObject'));
  if(old!==undefined&&!(old instanceof PDFDict)||!(now instanceof PDFDict)||!live())return null;
  const names=now.keys().filter(k=>!old?.has(k)).sort((x,y)=>Number(String(x).replace('/LocalRoleImage',''))-Number(String(y).replace('/LocalRoleImage','')));
  if(names.length!==tileCopy.length||names.some(k=>!/^\/LocalRoleImage[0-9]+$/u.test(String(k))))return null;
  const contents=vp.node.get(N('Contents'));if(!(contents instanceof PDFArray))return null;const wrapper=p.bd.context.lookup(contents.get(contents.size()-1));
  if(!(wrapper instanceof PDFRawStream)||new TextDecoder().decode(decodePDFRawStream(wrapper).decode())!=='Q\n'+names.map((n,i)=>adaptiveDrawImageOps(n,tileCopy[i])).join(''))return null;
  const copies=[];for(const [i,name] of names.entries()){const one=await copyAdaptiveOpticalImagePage(p.bd,now.get(name),name,tileCopy[i],viewCopy);if(!one||!live()||!reviewedFixedBytes(one.bytes))return null;copies.push(copyReviewedFixedBytes(one.bytes));}
  if(!live())return null;
  const token=Object.freeze({});opticalImageCopiesBindings.set(token,{clean,visible,cleanSha,visibleSha,pageNumber,tiles:tileCopy,view:viewCopy,copies,current});return token;
 }catch{return null;}
 // The parsed documents and full private byte snapshots are NOT stored
 // in the returned token and become reclaimable on return.
}
export async function consumeAdaptiveOpticalGraphImageCopies({token,clean,visible,cleanSha,visibleSha,pageNumber,tiles,view,current}={}){
 const p=opticalImageCopiesBindings.get(token);if(!p)return null;opticalImageCopiesBindings.delete(token);
 try{
  if(p.clean!==clean||p.visible!==visible||p.cleanSha!==cleanSha||p.visibleSha!==visibleSha||p.pageNumber!==pageNumber||p.current!==current||!reviewedFixedBytes(clean)||!reviewedFixedBytes(visible))return null;
  const a=copyReviewedFixedBytes(clean),b=copyReviewedFixedBytes(visible),fixed=()=>equalReviewedFixedBytes(clean,a)&&equalReviewedFixedBytes(visible,b)&&same({tiles:p.tiles,view:p.view},adaptiveOpticalGeometry(tiles,view));let valid=true;
  const live=()=>{try{return valid=valid&&fixed()&&current()===true&&fixed();}catch{return valid=false;}};
  if(!live()||await hash(a)!==cleanSha||!live()||await hash(b)!==visibleSha||!live())return null;
  const copies=p.copies.map(x=>copyReviewedFixedBytes(x));return live()?copies:null;
 }catch{return null;}
}

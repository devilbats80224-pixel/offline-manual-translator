// Independent *preservation-only* structural proof for a bounded PDF
// candidate. Not a font, raster-neutrality, selected-omission, paint or Save
// grant. Existing omission/worker and resource eligibility limits unchanged.
// Compare each original indirect object once, without recursively expanding
// shared references or page-tree cycles; all reference identities are retained.
import {PDFDocument,PDFRawStream,PDFDict,PDFArray,PDFRef,PDFName,PDFNumber,PDFBool,PDFString,PDFHexString,PDFNull} from 'pdf-lib';
const N=PDFName.of,utf=new TextEncoder();
const hash=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),x=>x.toString(16).padStart(2,'0')).join('');
const textHash=s=>hash(utf.encode(s)),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const key=v=>v.toString(),plainBytes=v=>v instanceof Uint8Array&&Object.getPrototypeOf(v)===Uint8Array.prototype&&ArrayBuffer.isView(v)&&v.buffer instanceof ArrayBuffer&&v.buffer.resizable!==true&&
 !['length','buffer','byteLength','byteOffset','slice','constructor'].some(k=>Object.hasOwn(v,k));
const unchanged=(a,b)=>plainBytes(a)&&a.length===b.length&&Uint8Array.prototype.every.call(b,(v,i)=>a[i]===v);
const limit=16*1024*1024,objectBytes=512*1024,contentBytes=65536,maxRefs=512,maxNodes=60000,maxDepth=32;
const order=(a,b)=>a<b?-1:a>b?1:0;
function contentInfo(doc,p,maxContentRefs=8){
 const value=p.node.get(N('Contents')),resolved=value instanceof PDFRef?doc.context.lookup(value):value;
 const refs=resolved instanceof PDFArray?resolved.asArray():[value];
 if(!refs.length||refs.length>maxContentRefs||refs.some(r=>!(r instanceof PDFRef)||!(doc.context.lookup(r) instanceof PDFRawStream))||new Set(refs.map(key)).size!==refs.length)return null;
 return {refs:refs.map(key),kind:resolved instanceof PDFArray?(value instanceof PDFRef?'indirect-array':'direct-array'):'single',container:resolved instanceof PDFArray&&value instanceof PDFRef?key(value):null};
}
async function objectInventory(doc,selectedPage,sourceStreamLimit,paintAppend=false){
 if(doc.getPageCount()<1||doc.getPageCount()>24||selectedPage<1||selectedPage>doc.getPageCount()||doc.context.trailerInfo.Encrypt!==undefined)return null;
 const entries=doc.context.enumerateIndirectObjects(),objects=new Map(entries.map(([r,o])=>[key(r),o]));
 if(entries.length!==objects.size||entries.length>maxRefs||!entries.length)return null;
 const pages=doc.getPages(),pageRefs=pages.map(p=>key(p.ref)),selected=pages[selectedPage-1],selectedRef=key(selected.ref),contents=contentInfo(doc,selected,paintAppend?16:8);
 if(new Set(pageRefs).size!==pages.length||!contents)return null;
 for(const [i,p] of pages.entries())if(i!==selectedPage-1){const other=contentInfo(doc,p);if(!other||other.refs.some(r=>contents.refs.includes(r))||contents.container&&other.container===contents.container)return null;}
 const signatures=new Map(),active=new Set();let nodes=0,bytes=0;
 async function visit(v,depth=0,ignoreContents=false){
  if(++nodes>maxNodes||depth>maxDepth||active.has(v))throw Error('preservation-bound');
  if(v instanceof PDFRef){const k=key(v);if(!objects.has(k))throw Error('missing-ref');return ['ref',k];}
  if(v instanceof PDFRawStream){
   const b=v.getContents(),length=v.dict.lookup(N('Length'));
   if(!(length instanceof PDFNumber)||length.asNumber()!==b.length||b.length>objectBytes||(bytes+=b.length)>sourceStreamLimit)throw Error('stream-bound');
   // PDF-lib may normalize a redundant indirect /Length to the exact
   // numeric byte size. No other stream dictionary field may differ.
   return ['stream',b.length,await hash(b),await dictionary(v.dict,depth,true,false)];
  }
  if(v instanceof PDFDict)return ['dict',await dictionary(v,depth,false,ignoreContents)];
  if(v instanceof PDFArray){active.add(v);try{const values=[];for(const x of v.asArray())values.push(await visit(x,depth+1));return ['array',values];}finally{active.delete(v);}}
  if(v===PDFNull||v instanceof PDFName||v instanceof PDFNumber||v instanceof PDFBool||v instanceof PDFString||v instanceof PDFHexString)return [v.constructor.name,key(v)];
  throw Error('unknown-object-type');
 }
 async function dictionary(v,depth,stream,ignoreContents){
  if(active.has(v))throw Error('direct-cycle');active.add(v);
  try{const keys=v.keys().filter(k=>!(stream&&key(k)==='/Length')&&!(ignoreContents&&(key(k)==='/Contents'||paintAppend&&key(k)==='/Resources'))).sort((a,b)=>order(key(a),key(b))),out=[];
   for(const k of keys)out.push([key(k),await visit(v.get(k),depth+1)]);return out;
  }finally{active.delete(v);}
 }
 for(const [ref,o] of entries){const k=key(ref);signatures.set(k,await textHash(JSON.stringify(await visit(o,0,k===selectedRef))));}
 const trailer=[];
 for(const k of Object.keys(doc.context.trailerInfo).sort()){const v=doc.context.trailerInfo[k];trailer.push([k,v===undefined?null:await visit(v)]);}
 return {objects,signatures,pageRefs,selectedRef,contents,resources:selected.node.Resources(),trailerSHA:await textHash(JSON.stringify(trailer)),bytes,refs:entries.length};
}
export async function proveNativeOriginalResourcePreservation({source,sourceSha,candidate,selectedPage,current=()=>false}={}){
 try{
  if(!plainBytes(source)||!plainBytes(candidate)||source===candidate||source.buffer===candidate.buffer||source.length<1||source.length>limit||candidate.length<1||candidate.length>source.length+8*contentBytes||
    typeof sourceSha!=='string'||!/^[a-f0-9]{64}$/u.test(sourceSha)||!Number.isSafeInteger(selectedPage)||typeof current!=='function')return null;
  const a=source.slice(),b=candidate.slice();let valid=true;
  const live=()=>{try{return valid=valid&&current()===true&&unchanged(source,a)&&unchanged(candidate,b);}catch{return valid=false;}};
  if(!live()||await hash(a)!==sourceSha||!live())return null;
  const original=await PDFDocument.load(a,{updateMetadata:false,throwOnInvalidObject:true}),derivative=await PDFDocument.load(b,{updateMetadata:false,throwOnInvalidObject:true});
  if(!live())return null;
  const old=await objectInventory(original,selectedPage,a.length),now=await objectInventory(derivative,selectedPage,a.length+8*contentBytes);
  if(!live()||!old||!now||!same(old.pageRefs,now.pageRefs)||old.selectedRef!==now.selectedRef||old.contents.kind!==now.contents.kind||old.trailerSHA!==now.trailerSHA||old.contents.refs.length!==now.contents.refs.length)return null;
  for(const [ref,digest] of old.signatures)if(now.signatures.get(ref)!==digest)return null;
  const fresh=[];
  for(const [i,ref] of now.contents.refs.entries()){
   if(ref===old.contents.refs[i])continue;
   // A changed selected content pointer may only name a newly allocated
   // bounded direct content stream. Never borrow an original/nonselected
   // stream or reinterpret original resources. This is not its omission proof.
   if(old.signatures.has(ref))return null;const stream=now.objects.get(ref);
   if(!(stream instanceof PDFRawStream)||stream.getContents().length<1||stream.getContents().length>contentBytes||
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
  const originalGraphSHA=await textHash(JSON.stringify([...old.signatures].sort(([a],[b])=>order(a,b)))),candidateSHA=await hash(b);
  if(!live())return null;
  return Object.freeze({sourceSha,candidateSHA,selectedPage,originalGraphSHA,originalRefs:old.refs,originalStreamBytes:old.bytes,nonselectedPages:old.pageRefs.length-1,
   originalObjectsPreserved:true,originalResourcesPreserved:true,nonselectedPagesPreserved:true,metadataPreserved:true,selectedContentReferencesChanged:fresh.length,
   sourceOnly:true,paintAuthority:false,selectedContentAcceptance:'unknown',physicalAcceptance:'held'});
 }catch{return null;}
}

// Separate append-only proof, rooted in the already verified clean bytes.
// All old objects and original resource entries remain exact. The only
// selected-page changes permitted are appended content and fresh local
// Font/ExtGState/XObject entries. Rendering and carrier transcript are
// mandatory independent checks; this function alone grants no authority.
export async function proveNativeLogicalRoleCarrierPreservation({clean,cleanSha,candidate,selectedPage,current=()=>false,onRefusal}={}){
 const hold=reason=>{try{onRefusal?.(reason);}catch{}return null;};
 try{
  if(!plainBytes(clean)||!plainBytes(candidate)||clean===candidate||clean.buffer===candidate.buffer||clean.length<1||clean.length>limit||candidate.length<1||candidate.length>clean.length+8*contentBytes||!Number.isSafeInteger(selectedPage)||typeof current!=='function')return hold('input-bound');
  const a=clean.slice(),b=candidate.slice();let valid=true;
  const live=()=>{try{return valid=valid&&current()===true&&unchanged(clean,a)&&unchanged(candidate,b);}catch{return valid=false;}};
  if(!live()||await hash(a)!==cleanSha||!live())return hold('source-current');
  const ad=await PDFDocument.load(a,{updateMetadata:false,throwOnInvalidObject:true}),bd=await PDFDocument.load(b,{updateMetadata:false,throwOnInvalidObject:true});
  const old=await objectInventory(ad,selectedPage,a.length,true),now=await objectInventory(bd,selectedPage,a.length+8*contentBytes,true);
  if(!live())return hold('source-current');
  if(!old||!now)return hold('object-inventory');
  if(!same(old.pageRefs,now.pageRefs)||old.selectedRef!==now.selectedRef||old.trailerSHA!==now.trailerSHA)return hold('page-tree-or-trailer');
  if(!(old.resources instanceof PDFDict)||!(now.resources instanceof PDFDict))return hold('resource-dictionary');
  for(const [ref,digest] of old.signatures)if(now.signatures.get(ref)!==digest)return hold(ref===old.selectedRef?'selected-page-metadata':'original-object-changed');
  const existing=old.contents.refs,refs=now.contents.refs,offset=refs.findIndex(r=>r===existing[0]);
  if(offset<0||offset>1||!same(refs.slice(offset,offset+existing.length),existing)||refs.length<=existing.length||refs.filter(r=>!existing.includes(r)).some(r=>old.signatures.has(r)))return hold('content-prefix');
  const fresh=new Set([...now.signatures.keys()].filter(k=>!old.signatures.has(k))),reachable=new Set();
  let visited=0;
  const descend=v=>{
   if(++visited>maxNodes)throw Error('append-bound');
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
  if(!live())return hold('source-current');
  return {candidateSHA:await hash(b),originalObjectsPreserved:true,nonselectedPagesPreserved:true,oldResourcesPreserved:true,sourceOnly:true,paintAuthority:false};
 }catch(e){const reason=e?.message;return hold(['preservation-bound','missing-ref','stream-bound','unknown-object-type','direct-cycle','append-bound'].includes(reason)?reason:'graph-exception');}
}

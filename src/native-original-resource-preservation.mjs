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
function objectSignatureVisitor(objects,selectedRefs,sourceStreamLimit,paintAppend,withinBudget=()=>true){
 const active=new Set();let nodes=0,bytes=0;
 async function visit(v,depth=0,ignoreContents=false){
  if(!withinBudget()||++nodes>maxNodes||depth>maxDepth||active.has(v))throw Error('preservation-bound');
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
 return {signature:async (k,o)=>textHash(JSON.stringify(await visit(o,0,selectedRefs.has(k)))),
  trailer:async doc=>{const trailer=[];for(const k of Object.keys(doc.context.trailerInfo).sort()){const v=doc.context.trailerInfo[k];trailer.push([k,v===undefined?null:await visit(v)]);}return textHash(JSON.stringify(trailer));},
  bytes:()=>bytes,nodes:()=>nodes};
}
async function objectInventory(doc,selectedPage,sourceStreamLimit,paintAppend=false){
 const selectedPages=Array.isArray(selectedPage)?selectedPage:[selectedPage];
 if(doc.getPageCount()<1||doc.getPageCount()>24||selectedPages.some(p=>p<1||p>doc.getPageCount())||doc.context.trailerInfo.Encrypt!==undefined)return null;
 const entries=doc.context.enumerateIndirectObjects(),objects=new Map(entries.map(([r,o])=>[key(r),o]));
 if(entries.length!==objects.size||entries.length>maxRefs||!entries.length)return null;
 const pages=doc.getPages(),pageRefs=pages.map(p=>key(p.ref)),selected=pages[selectedPages[0]-1],selectedRef=key(selected.ref),contents=contentInfo(doc,selected,paintAppend?16:8);
 const selections=new Map(selectedPages.map(p=>[p,{ref:pageRefs[p-1],contents:contentInfo(doc,pages[p-1],paintAppend?16:8),resources:pages[p-1].node.Resources()}]));
 if(new Set(pageRefs).size!==pages.length||!contents)return null;
 for(const [n,selection] of selections){if(!selection.contents)return null;for(const [i,p] of pages.entries())if(i!==n-1){const other=contentInfo(doc,p,selectedPages.includes(i+1)&&paintAppend?16:8);if(!other||other.refs.some(r=>selection.contents.refs.includes(r))||selection.contents.container&&other.container===selection.contents.container)return null;}}
 const signatures=new Map(),visitor=objectSignatureVisitor(objects,new Set([...selections.values()].map(s=>s.ref)),sourceStreamLimit,paintAppend);
 for(const [ref,o] of entries){const k=key(ref);signatures.set(k,await visitor.signature(k,o));}
 return {objects,signatures,pageRefs,selectedRef,contents,selections,resources:selected.node.Resources(),trailerSHA:await visitor.trailer(doc),bytes:visitor.bytes(),refs:entries.length};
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
 const hold=(reason,kind)=>{try{if(kind===undefined)onRefusal?.(reason);else onRefusal?.(reason,kind);}catch{}return null;};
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
  for(const [ref,digest] of old.signatures)if(now.signatures.get(ref)!==digest)return hold(ref===old.selectedRef?'selected-page-metadata':'original-object-changed',ref===old.selectedRef?'selected-page':old.pageRefs.includes(ref)?'nonselected-page':'original-object');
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

// Strict multi-page structural evidence. The caller must supply the exact
// committed page set, not a blanket exemption. Retains the existing one-page
// byte/object/addition bounds for the whole transaction. No physical authority.
export async function proveNativeMultiPageCarrierPreservation({clean,cleanSha,candidate,selectedPages,current=()=>false}={}){
 try{
  if(!Array.isArray(selectedPages)||Object.getPrototypeOf(selectedPages)!==Array.prototype||selectedPages.length<2||selectedPages.length>24||Reflect.ownKeys(selectedPages).length!==selectedPages.length+1||!plainBytes(clean)||!plainBytes(candidate)||clean===candidate||clean.buffer===candidate.buffer||clean.length<1||clean.length>limit||candidate.length<1||candidate.length>clean.length+8*contentBytes||typeof current!=='function')return null;
  const readPages=()=>Array.from({length:selectedPages.length},(_,i)=>Object.getOwnPropertyDescriptor(selectedPages,String(i))?.value),pages=readPages();
  if(pages.some((p,i)=>!Number.isSafeInteger(p)||p<1||i&&p<=pages[i-1]))return null;
  const a=clean.slice(),b=candidate.slice();let valid=true;
  const live=()=>{try{return valid=valid&&current()===true&&same(readPages(),pages)&&Reflect.ownKeys(selectedPages).length===pages.length+1&&unchanged(clean,a)&&unchanged(candidate,b);}catch{return valid=false;}};
  if(!live()||await hash(a)!==cleanSha||!live())return null;
  const ad=await PDFDocument.load(a,{updateMetadata:false,throwOnInvalidObject:true}),bd=await PDFDocument.load(b,{updateMetadata:false,throwOnInvalidObject:true});
  const old=await objectInventory(ad,pages,a.length,true),now=await objectInventory(bd,pages,a.length+8*contentBytes,true);
  if(!live()||!old||!now||!same(old.pageRefs,now.pageRefs)||old.trailerSHA!==now.trailerSHA)return null;
  for(const [ref,digest] of old.signatures)if(now.signatures.get(ref)!==digest)return null;
  const fresh=new Set([...now.signatures.keys()].filter(k=>!old.signatures.has(k))),reachable=new Set();let visited=0;
  const descend=v=>{
   if(++visited>maxNodes)throw Error('append-bound');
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
export async function proveNativeMultiPageOmissionPreservation({source,sourceSha,candidate,selectedPages,current=()=>false}={}){
 try{
  if(!Array.isArray(selectedPages)||Object.getPrototypeOf(selectedPages)!==Array.prototype||selectedPages.length<2||selectedPages.length>24||Reflect.ownKeys(selectedPages).length!==selectedPages.length+1||!plainBytes(source)||!plainBytes(candidate)||source===candidate||source.buffer===candidate.buffer||source.length<1||source.length>limit||candidate.length<1||candidate.length>source.length+8*contentBytes||typeof current!=='function')return null;
  const readPages=()=>Array.from({length:selectedPages.length},(_,i)=>Object.getOwnPropertyDescriptor(selectedPages,String(i))?.value),pages=readPages();
  if(pages.some((p,i)=>!Number.isSafeInteger(p)||p<1||i&&p<=pages[i-1]))return null;
  const a=source.slice(),b=candidate.slice();let valid=true;
  const live=()=>{try{return valid=valid&&current()===true&&same(readPages(),pages)&&Reflect.ownKeys(selectedPages).length===pages.length+1&&unchanged(source,a)&&unchanged(candidate,b);}catch{return valid=false;}};
  if(!live()||await hash(a)!==sourceSha||!live())return null;
  const ad=await PDFDocument.load(a,{updateMetadata:false,throwOnInvalidObject:true}),bd=await PDFDocument.load(b,{updateMetadata:false,throwOnInvalidObject:true});
  const old=await objectInventory(ad,pages,a.length),now=await objectInventory(bd,pages,a.length+8*contentBytes);
  if(!live()||!old||!now||!same(old.pageRefs,now.pageRefs)||old.trailerSHA!==now.trailerSHA)return null;
  for(const [ref,digest] of old.signatures)if(now.signatures.get(ref)!==digest)return null;
  const fresh=[];
  for(const page of pages){const prev=old.selections.get(page),next=now.selections.get(page),a=prev.contents,b=next.contents;
   if(prev.ref!==next.ref||a.kind!==b.kind||a.refs.length!==b.refs.length)return null;
   let changed=0;
   for(const [i,ref] of b.refs.entries()){
    if(ref===a.refs[i])continue;
    if(old.signatures.has(ref))return null;const stream=now.objects.get(ref);
    if(!(stream instanceof PDFRawStream)||stream.getContents().length<1||stream.getContents().length>contentBytes||stream.dict.keys().some(k=>!['/Length','/Filter'].includes(key(k)))||stream.dict.has(N('Filter'))&&key(stream.dict.get(N('Filter')))!=='/FlateDecode')return null;
    fresh.push(ref);changed++;
   }
   if(!changed)return null;
   if(a.kind==='indirect-array'){if(!b.container||old.signatures.has(b.container)||!(now.objects.get(b.container) instanceof PDFArray))return null;fresh.push(b.container);}
  }
  const additions=[...now.signatures.keys()].filter(k=>!old.signatures.has(k));
  if(!same(additions.sort(order),fresh.sort(order))||!live())return null;
  const candidateSHA=await hash(b);if(!live())return null;
  return Object.freeze({sourceSha,candidateSHA,selectedPages:Object.freeze(pages),originalObjectsPreserved:true,nonselectedPagesPreserved:true,oldResourcesPreserved:true,sourceOnly:true,paintAuthority:false,physicalAcceptance:'held'});
 }catch{return null;}
}

// Compare the jointly assembled clean page with its individually verified
// clean plan. Allocation identities can differ, but every selected content
// stream byte and dictionary entry (except redundant exact /Length) must match.
export async function equalNativeOmittedPageContent({joint,single,page,current=()=>false}={}){
 try{
  if(!plainBytes(joint)||!plainBytes(single)||joint.length>limit+8*contentBytes||single.length>limit+8*contentBytes||!Number.isSafeInteger(page)||page<1||typeof current!=='function'||!current())return false;
  const a=joint.slice(),b=single.slice(),ad=await PDFDocument.load(a,{updateMetadata:false,throwOnInvalidObject:true}),bd=await PDFDocument.load(b,{updateMetadata:false,throwOnInvalidObject:true});
  if(ad.getPageCount()!==bd.getPageCount()||page>ad.getPageCount())return false;
  const shape=async d=>{const p=d.getPage(page-1),info=contentInfo(d,p);if(!info)return null;const values=[];for(const ref of info.refs){const o=d.context.enumerateIndirectObjects().find(([r])=>key(r)===ref)?.[1];if(!(o instanceof PDFRawStream)||o.getContents().length>objectBytes||o.dict.lookup(N('Length'))?.asNumber()!==o.getContents().length)return null;
    const dict=o.dict.keys().filter(k=>key(k)!=='/Length').sort((a,b)=>order(key(a),key(b))).map(k=>[key(k),key(o.dict.get(k))]);values.push([dict,await hash(o.getContents())]);}return values;};
  const u=await shape(ad),v=await shape(bd);return !!u&&!!v&&same(u,v)&&current()===true&&unchanged(joint,a)&&unchanged(single,b);
 }catch{return false;}
}

// Deterministic structural join of independently verified single-page clean,
// visible and final derivatives. Each fresh ref gets a page-local remapping;
// original refs are never reallocated. Same fresh-id mapping across layers
// retains the exact clean content prefix. Neither this nor its input supplies
// physical permission; the host independently reopens the joined bytes.
export async function joinNativeMultiPageCarrierLayers({source,sourceSha,parts,current=()=>false}={}){
 try{
  if(!plainBytes(source)||source.length>limit||!Array.isArray(parts)||Object.getPrototypeOf(parts)!==Array.prototype||parts.length<2||parts.length>4||Reflect.ownKeys(parts).length!==parts.length+1||typeof current!=='function')return null;
  const rows=Array.from({length:parts.length},(_,i)=>Object.getOwnPropertyDescriptor(parts,String(i))?.value);
  if(rows.some((r,i)=>!r||!Number.isSafeInteger(r.page)||r.page<1||i&&r.page<=rows[i-1].page||!['clean','visible','final'].every(k=>plainBytes(r[k]))))return null;
  const pages=rows.map(r=>r.page),snapshot=source.slice(),data=rows.map(r=>({page:r.page,clean:r.clean.slice(),visible:r.visible.slice(),final:r.final.slice()}));let valid=true;
  const live=()=>{try{return valid=valid&&current()===true&&unchanged(source,snapshot)&&parts.length===rows.length&&Reflect.ownKeys(parts).length===rows.length+1&&rows.every((r,i)=>Object.getOwnPropertyDescriptor(parts,String(i))?.value===r&&r.page===data[i].page&&['clean','visible','final'].every(k=>unchanged(r[k],data[i][k])));}catch{return valid=false;}};
  if(!live()||await hash(snapshot)!==sourceSha||!live())return null;
  const original=await PDFDocument.load(snapshot,{updateMetadata:false,throwOnInvalidObject:true}),originalRefs=new Set(original.context.enumerateIndirectObjects().map(([r])=>key(r)));if(rows.some(r=>r.page>original.getPageCount()))return null;
  for(const row of data){const cleanSha=await hash(row.clean),omit=await proveNativeOriginalResourcePreservation({source:snapshot,sourceSha,candidate:row.clean,selectedPage:row.page,current:live});if(omit?.candidateSHA!==cleanSha)return null;
   for(const candidate of [row.visible,row.final])if(!await proveNativeLogicalRoleCarrierPreservation({clean:row.clean,cleanSha,candidate,selectedPage:row.page,current:live}))return null;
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
    const clone=(v,depth=0)=>{if(++nodes>maxNodes||depth>maxDepth)throw Error('join-bound');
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
   const b=await target.save({useObjectStreams:false});if(!live()||b.length>snapshot.length+8*contentBytes)return null;out[layer]=b;
  }
  const cleanSha=await hash(out.clean),visibleSHA=await hash(out.visible),finalSha=await hash(out.final);
  if(!live()||(await proveNativeMultiPageOmissionPreservation({source:snapshot,sourceSha,candidate:out.clean,selectedPages:pages,current:live}))?.candidateSHA!==cleanSha)return null;
  for(const [candidate,sha] of [[out.visible,visibleSHA],[out.final,finalSha]])if((await proveNativeMultiPageCarrierPreservation({clean:out.clean,cleanSha,candidate,selectedPages:pages,current:live}))?.candidateSHA!==sha)return null;
  for(const row of data)if(!await equalNativeOmittedPageContent({joint:out.clean,single:row.clean,page:row.page,current:live}))return null;
  return live()?{...out,sourceSha,cleanSha,visibleSHA,finalSha,pages,sourceOnly:true,paintAuthority:false}:null;
 }catch{return null;}
}

// A distinct bounded source-only path, not an increase to maxRefs nor an
// exemption for unverifiable pages. At most two original 512-ref batches,
// one exact fresh-content closure; candidate total also <= two batches.
// Total node/depth/source-byte/stream limits are NOT reset between chunks.
const chunkBatches=2,chunkDeadlineMs=5000;
function chunkInventory(doc,selectedPage,paintAppend=false){
 if(doc.getPageCount()<1||doc.getPageCount()>24||selectedPage<1||selectedPage>doc.getPageCount()||doc.context.trailerInfo.Encrypt!==undefined)return null;
 const entries=doc.context.enumerateIndirectObjects();if(!entries.length||entries.length>maxRefs*chunkBatches)return null;
 const objects=new Map(entries.map(([r,o])=>[key(r),o]));if(entries.length!==objects.size)return null;
 const keys=[...objects.keys()].sort(order),pages=doc.getPages(),pageRefs=pages.map(p=>key(p.ref)),selected=pages[selectedPage-1],selectedRef=key(selected.ref),contents=contentInfo(doc,selected,paintAppend?16:8);
 if(new Set(pageRefs).size!==pages.length||!contents||!objects.has(selectedRef))return null;
 for(const [i,p] of pages.entries())if(i!==selectedPage-1){const other=contentInfo(doc,p);if(!other||other.refs.some(r=>contents.refs.includes(r))||contents.container&&other.container===contents.container)return null;}
 return {objects,keys,pageRefs,selectedRef,contents,resources:selected.node.Resources()};
}
export async function proveChunkedNativeOriginalResourcePreservation({source,sourceSha,candidate,selectedPage,current=()=>false}={}){
 try{
  if(!plainBytes(source)||!plainBytes(candidate)||source===candidate||source.buffer===candidate.buffer||source.length<1||source.length>limit||candidate.length<1||candidate.length>source.length+8*contentBytes||typeof sourceSha!=='string'||!/^[a-f0-9]{64}$/u.test(sourceSha)||!Number.isSafeInteger(selectedPage)||typeof current!=='function')return null;
  const deadline=performance.now()+chunkDeadlineMs,a=source.slice(),b=candidate.slice();let valid=true;
  const withinBudget=()=>valid&&performance.now()<deadline;
  const live=()=>{try{return valid=withinBudget()&&current()===true&&unchanged(source,a)&&unchanged(candidate,b);}catch{return valid=false;}};
  if(!live()||await hash(a)!==sourceSha||!live())return null;
  const original=await PDFDocument.load(a,{updateMetadata:false,throwOnInvalidObject:true}),derivative=await PDFDocument.load(b,{updateMetadata:false,throwOnInvalidObject:true});if(!live())return null;
  const old=chunkInventory(original,selectedPage),now=chunkInventory(derivative,selectedPage);
  if(!old||!now||old.keys.length<=maxRefs||!same(old.pageRefs,now.pageRefs)||old.selectedRef!==now.selectedRef||old.contents.kind!==now.contents.kind||old.contents.refs.length!==now.contents.refs.length||old.keys.some(k=>!now.objects.has(k)))return null;
  const fresh=[];
  for(const [i,ref] of now.contents.refs.entries()){
   if(ref===old.contents.refs[i])continue;
   if(old.objects.has(ref))return null;const stream=now.objects.get(ref);
   if(!(stream instanceof PDFRawStream)||stream.getContents().length<1||stream.getContents().length>contentBytes||stream.dict.keys().some(k=>!['/Length','/Filter'].includes(key(k)))||stream.dict.has(N('Filter'))&&key(stream.dict.get(N('Filter')))!=='/FlateDecode')return null;
   fresh.push(ref);
  }
  const expectedAdditions=fresh.slice();
  if(old.contents.kind==='indirect-array'){
   if(fresh.length){if(!now.contents.container||old.objects.has(now.contents.container)||!(now.objects.get(now.contents.container) instanceof PDFArray))return null;expectedAdditions.push(now.contents.container);}
   else if(now.contents.container!==old.contents.container)return null;
  }
  const additions=now.keys.filter(k=>!old.objects.has(k));
  if(!same(additions,expectedAdditions.sort(order))||old.keys.length+additions.length!==now.keys.length||new Set([...old.keys,...additions]).size!==now.keys.length||!same([...old.keys,...additions].sort(order),now.keys)||!live())return null;
  const oldManifestSHA=await textHash(JSON.stringify(old.keys)),candidateManifestSHA=await textHash(JSON.stringify(now.keys));if(!live())return null;
  // Only the signatures in one batch are materialized. Both visitors retain
  // one cumulative resource budget for the entire original/candidate graph.
  const av=objectSignatureVisitor(old.objects,new Set([old.selectedRef]),a.length,false,withinBudget),bv=objectSignatureVisitor(now.objects,new Set([now.selectedRef]),a.length+8*contentBytes,false,withinBudget);
  const chunks=[];let compared=0,candidateVerified=0;
  for(let index=0,indexStart=0;indexStart<old.keys.length;index++,indexStart+=maxRefs){
   if(index>=chunkBatches||!live())return null;const refs=old.keys.slice(indexStart,indexStart+maxRefs),signatures=[];
   if(!refs.length||refs.length>maxRefs||indexStart!==compared)return null;
   for(const ref of refs){if(!withinBudget())return null;const x=await av.signature(ref,old.objects.get(ref)),y=await bv.signature(ref,now.objects.get(ref));if(x!==y||!withinBudget())return null;signatures.push([ref,x]);compared++;candidateVerified++;}
   chunks.push(Object.freeze({index,start:indexStart,count:refs.length,refManifestSHA:await textHash(JSON.stringify(refs)),signatureSHA:await textHash(JSON.stringify(signatures))}));if(!live())return null;
  }
  if(compared!==old.keys.length||chunks.some((c,i)=>c.index!==i||c.start!==i*maxRefs)||chunks.reduce((n,c)=>n+c.count,0)!==old.keys.length||additions.length>maxRefs)return null;
  const freshSignatures=[];
  for(const ref of additions){if(!withinBudget())return null;freshSignatures.push([ref,await bv.signature(ref,now.objects.get(ref))]);candidateVerified++;}
  if(candidateVerified!==now.keys.length||!live())return null;
  const trailerSHA=await av.trailer(original);if(trailerSHA!==await bv.trailer(derivative)||!live())return null;
  const freshChunk=Object.freeze({index:chunks.length,start:compared,count:additions.length,refManifestSHA:await textHash(JSON.stringify(additions)),signatureSHA:await textHash(JSON.stringify(freshSignatures))});
  const originalGraphSHA=await textHash(JSON.stringify(['native-chunked-object-graph-v1',oldManifestSHA,chunks,trailerSHA])),candidateSHA=await hash(b);
  if(!live())return null;
  return Object.freeze({sourceSha,candidateSHA,selectedPage,originalGraphSHA,originalRefs:compared,candidateRefs:candidateVerified,originalStreamBytes:av.bytes(),candidateStreamBytes:bv.bytes(),originalNodes:av.nodes(),candidateNodes:bv.nodes(),oldManifestSHA,candidateManifestSHA,chunks:Object.freeze(chunks),freshChunk,nonselectedPages:old.pageRefs.length-1,selectedContentReferencesChanged:fresh.length,originalObjectsPreserved:true,originalResourcesPreserved:true,nonselectedPagesPreserved:true,metadataPreserved:true,sourceOnly:true,paintAuthority:false,selectedContentAcceptance:'unknown',physicalAcceptance:'held'});
 }catch{return null;}
}

// Ordinary exact proof remains unchanged. Only the source-only caller can
// opt into the same exact graph proof via bounded deterministic chunks.
export async function proveBoundedNativePageGraphPreservation(args){
 return await proveNativeOriginalResourcePreservation(args)??await proveChunkedNativeOriginalResourcePreservation(args);
}

// A separate, source-only append closure for a larger exact native page.
// Same limits and currentness as bounded omission; no renderer/Save grant.
export async function proveChunkedNativeRoleCarrierPreservation({clean,cleanSha,candidate,selectedPage,current=()=>false}={}){
 try{
  if(!plainBytes(clean)||!plainBytes(candidate)||clean===candidate||clean.buffer===candidate.buffer||clean.length<1||clean.length>limit||candidate.length<1||candidate.length>clean.length+8*contentBytes||!Number.isSafeInteger(selectedPage)||typeof current!=='function')return null;
  const deadline=performance.now()+chunkDeadlineMs,a=clean.slice(),b=candidate.slice();let valid=true;
  const withinBudget=()=>valid&&performance.now()<deadline,live=()=>{try{return valid=withinBudget()&&current()===true&&unchanged(clean,a)&&unchanged(candidate,b);}catch{return valid=false;}};
  if(!live()||await hash(a)!==cleanSha||!live())return null;
  const ad=await PDFDocument.load(a,{updateMetadata:false,throwOnInvalidObject:true}),bd=await PDFDocument.load(b,{updateMetadata:false,throwOnInvalidObject:true});if(!live())return null;
  const old=chunkInventory(ad,selectedPage,true),now=chunkInventory(bd,selectedPage,true);
  if(!old||!now||old.keys.length<=maxRefs||!same(old.pageRefs,now.pageRefs)||old.selectedRef!==now.selectedRef||old.keys.some(k=>!now.objects.has(k))||!(old.resources instanceof PDFDict)||!(now.resources instanceof PDFDict))return null;
  const existing=old.contents.refs,refs=now.contents.refs,offset=refs.indexOf(existing[0]);
  if(offset<0||offset>1||!same(refs.slice(offset,offset+existing.length),existing)||refs.length<=existing.length+offset||refs.filter(r=>!existing.includes(r)).some(r=>old.objects.has(r)))return null;
  const fresh=now.keys.filter(k=>!old.objects.has(k)),freshSet=new Set(fresh),reachable=new Set(),refsByKey=new Map(bd.context.enumerateIndirectObjects().map(([r])=>[key(r),r]));
  if(!fresh.length||fresh.length>maxRefs||old.keys.length+fresh.length!==now.keys.length||!same([...old.keys,...fresh].sort(order),now.keys))return null;
  if(now.contents.container&&now.contents.container!==old.contents.container&&!freshSet.has(now.contents.container))return null;
  // The only allowed prefix: the exact q wrapper used by the painter.
  if(offset===1){
   const wrapper=bd.context.flateStream('q\n'),o=now.objects.get(refs[0]);if(!(o instanceof PDFRawStream)||!o.dict.keys().every(k=>['/Length','/Filter'].includes(key(k)))||key(o.dict.get(N('Filter')))!=='/FlateDecode'||!same(Array.from(o.getContents()),Array.from(wrapper.getContents())))return null;
  }
  let visited=0;
  const descend=v=>{
   if(!withinBudget()||++visited>maxNodes)throw Error('append-bound');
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
  if(reachable.size!==fresh.length||!live())return null;
  const av=objectSignatureVisitor(old.objects,new Set([old.selectedRef]),a.length,true,withinBudget),bv=objectSignatureVisitor(now.objects,new Set([now.selectedRef]),a.length+8*contentBytes,true,withinBudget),chunks=[];
  let compared=0,verified=0;
  for(let start=0;start<old.keys.length;start+=maxRefs){
   const keys=old.keys.slice(start,start+maxRefs),pairs=[];if(chunks.length>=chunkBatches||!keys.length||start!==compared||!live())return null;
   for(const k of keys){if(!withinBudget())return null;const x=await av.signature(k,old.objects.get(k)),y=await bv.signature(k,now.objects.get(k));if(x!==y)return null;pairs.push([k,x]);compared++;verified++;}
   chunks.push(Object.freeze({start,count:keys.length,manifest:await textHash(JSON.stringify(keys)),sha:await textHash(JSON.stringify(pairs))}));
  }
  if(compared!==old.keys.length||chunks.reduce((n,c)=>n+c.count,0)!==compared||!live())return null;
  const freshSignatures=[];for(const k of fresh){if(!withinBudget())return null;freshSignatures.push([k,await bv.signature(k,now.objects.get(k))]);verified++;}
  const trailer=await av.trailer(ad);if(trailer!==await bv.trailer(bd)||verified!==now.keys.length||!live())return null;
  const originalGraphSHA=await textHash(JSON.stringify(['native-chunked-carrier-v1',chunks,trailer])),freshSHA=await textHash(JSON.stringify(freshSignatures)),candidateSHA=await hash(b);if(!live())return null;
  return Object.freeze({candidateSHA,originalGraphSHA,freshSHA,originalRefs:compared,candidateRefs:verified,chunks:Object.freeze(chunks),freshRefs:fresh.length,nonselectedPages:old.pageRefs.length-1,originalObjectsPreserved:true,nonselectedPagesPreserved:true,oldResourcesPreserved:true,sourceOnly:true,paintAuthority:false,physicalAcceptance:'held'});
 }catch{return null;}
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
export async function transplantNativeSamePageCleanPrefix({clean,cleanSha,omitted,omittedSha,workerFinal,workerFinalSHA,selectedPage,current=()=>false}={}){
 try{
  if([clean,omitted,workerFinal].some(b=>!plainBytes(b)||b.length<1||b.length>limit)||new Set([clean,omitted,workerFinal].map(b=>b.buffer)).size!==3||typeof current!=='function'||!Number.isSafeInteger(selectedPage)||selectedPage<1)return null;
  const originals=[clean,omitted,workerFinal],seals=originals.map(b=>b.slice());let valid=true;const live=()=>{try{return valid=valid&&current()===true&&originals.every((b,i)=>unchanged(b,seals[i]));}catch{return valid=false;}};
  if(!live()||await hash(seals[0])!==cleanSha||await hash(seals[1])!==omittedSha||await hash(seals[2])!==workerFinalSHA||!live())return null;
  if((await proveNativeOriginalResourcePreservation({source:seals[0],sourceSha:cleanSha,candidate:seals[1],selectedPage,current:live}))?.candidateSHA!==omittedSha||(await proveNativeLogicalRoleCarrierPreservation({clean:seals[0],cleanSha,candidate:seals[2],selectedPage,current:live}))?.candidateSHA!==workerFinalSHA)return null;
  const [base,changed,carrier]=await Promise.all(seals.map(b=>PDFDocument.load(b,{updateMetadata:false,throwOnInvalidObject:true})));if(!live())return null;
  const p=selectedPage-1,a=contentInfo(base,base.getPage(p)),b=contentInfo(changed,changed.getPage(p)),c=contentInfo(carrier,carrier.getPage(p));if(!a||!b||!c||a.refs.length!==b.refs.length)return null;
  const offset=c.refs.indexOf(a.refs[0]);if(offset<0||offset>1||!same(c.refs.slice(offset,offset+a.refs.length),a.refs)||c.refs.length<=offset+a.refs.length)return null;
  const refMap=d=>new Map(d.context.enumerateIndirectObjects().map(([r,o])=>[key(r),{r,o}])),old=refMap(carrier),fresh=refMap(changed),refs=c.refs.map(k=>old.get(k)?.r);
  if(refs.some(r=>!r))return null;
  const changedSlots=[];
  for(const [i,k] of b.refs.entries()){if(k===a.refs[i])continue;const stream=fresh.get(k)?.o;if(!(stream instanceof PDFRawStream)||stream.dict.keys().some(k=>!['/Length','/Filter'].includes(key(k)))||stream.getContents().length<1||stream.getContents().length>contentBytes)return null;
   const dict=PDFDict.withContext(carrier.context);for(const name of stream.dict.keys()){const value=stream.dict.lookup(name);if(!(value instanceof PDFName)&&!(value instanceof PDFNumber))return null;dict.set(name,value.clone(carrier.context));}
   const replacement=carrier.context.register(PDFRawStream.of(dict,stream.getContents().slice()));if(old.has(key(replacement)))return null;
   refs[offset+i]=replacement;changedSlots.push({i,ref:key(replacement),sha:await hash(stream.getContents())});if(!live())return null;
  }
  if(!changedSlots.length)return null;
  if(c.kind==='indirect-array')carrier.getPage(p).node.set(N('Contents'),carrier.context.register(carrier.context.obj(refs)));
  else if(c.kind==='direct-array')carrier.getPage(p).node.set(N('Contents'),carrier.context.obj(refs));else return null;
  const output=await carrier.save({useObjectStreams:false}),outputSHA=await hash(output);if(!live()||(await proveNativeOriginalResourcePreservation({source:seals[2],sourceSha:workerFinalSHA,candidate:output,selectedPage,current:live}))?.candidateSHA!==outputSHA)return null;
  const reopened=await PDFDocument.load(output,{updateMetadata:false,throwOnInvalidObject:true}),d=contentInfo(reopened,reopened.getPage(p)),objects=refMap(reopened);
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
export async function joinNativeDisjointPartsIntoProvedBase({source,sourceSha,base,baseSHA,basePage,parts,current=()=>false}={}){
 try{
  if(!plainBytes(source)||!plainBytes(base)||source.buffer===base.buffer||source.length<1||source.length>limit||base.length<1||base.length>limit||!Number.isSafeInteger(basePage)||basePage<1||!Array.isArray(parts)||Object.getPrototypeOf(parts)!==Array.prototype||parts.length<1||parts.length>3||Reflect.ownKeys(parts).length!==parts.length+1||typeof current!=='function')return null;
  const rows=Array.from({length:parts.length},(_,i)=>Object.getOwnPropertyDescriptor(parts,String(i))?.value),data=rows.map(r=>r&&{page:Object.getOwnPropertyDescriptor(r,'page')?.value,clean:Object.getOwnPropertyDescriptor(r,'clean')?.value,final:Object.getOwnPropertyDescriptor(r,'final')?.value});
  if(data.some((r,i)=>!r||!Number.isSafeInteger(r.page)||r.page<1||r.page===basePage||i&&r.page<=data[i-1].page||!plainBytes(r.clean)||!plainBytes(r.final)||r.clean.length<1||r.final.length<1||r.clean.length>limit||r.final.length>limit))return null;
  const sourceSeal=source.slice(),baseSeal=base.slice(),seals=data.map(r=>({page:r.page,clean:r.clean.slice(),final:r.final.slice()}));let valid=true;
  const live=()=>{try{return valid=valid&&current()===true&&unchanged(source,sourceSeal)&&unchanged(base,baseSeal)&&parts.length===rows.length&&Reflect.ownKeys(parts).length===parts.length+1&&rows.every((r,i)=>Object.getOwnPropertyDescriptor(parts,String(i))?.value===r&&Object.getOwnPropertyDescriptor(r,'page')?.value===seals[i].page&&Object.getOwnPropertyDescriptor(r,'clean')?.value===data[i].clean&&Object.getOwnPropertyDescriptor(r,'final')?.value===data[i].final&&unchanged(data[i].clean,seals[i].clean)&&unchanged(data[i].final,seals[i].final));}catch{return valid=false;}};
  if(!live()||await hash(sourceSeal)!==sourceSha||await hash(baseSeal)!==baseSHA||!live())return null;
  const original=await PDFDocument.load(sourceSeal,{updateMetadata:false,throwOnInvalidObject:true}),target=await PDFDocument.load(baseSeal,{updateMetadata:false,throwOnInvalidObject:true}),pages=seals.map(r=>r.page);
  const prior=await objectInventory(original,basePage,sourceSeal.length,true),root=await objectInventory(target,basePage,baseSeal.length,true);
  if(!live()||!prior||!root||!same(prior.pageRefs,root.pageRefs)||prior.trailerSHA!==root.trailerSHA||pages.some(p=>p>original.getPageCount())||[...prior.signatures].some(([k,v])=>root.signatures.get(k)!==v))return null;
  const before=await objectInventory(target,pages,baseSeal.length,true),beforeRefs=new Set(before?.objects.keys());if(!before||!live())return null;
  const originalRefs=new Set(prior.objects.keys());let nodes=0;
  for(const row of seals){
   const cleanSha=await hash(row.clean),finalSha=await hash(row.final);
   if(!live()||(await proveNativeOriginalResourcePreservation({source:sourceSeal,sourceSha,candidate:row.clean,selectedPage:row.page,current:live}))?.candidateSHA!==cleanSha||(await proveNativeLogicalRoleCarrierPreservation({clean:row.clean,cleanSha,candidate:row.final,selectedPage:row.page,current:live}))?.candidateSHA!==finalSha)return null;
   const part=await PDFDocument.load(row.final,{updateMetadata:false,throwOnInvalidObject:true}),entries=part.context.enumerateIndirectObjects(),mapping=new Map();
   for(const [r] of entries)if(!originalRefs.has(key(r))){const ref=target.context.nextRef();if(beforeRefs.has(key(ref)))return null;mapping.set(key(r),ref);}
   const clone=(v,depth=0)=>{if(++nodes>maxNodes||depth>maxDepth)throw Error('mixed-join-bound');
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
  const expected=await objectInventory(target,pages,baseSeal.length+8*contentBytes,true);if(!expected||!live()||[...before.signatures].some(([k,v])=>expected.signatures.get(k)!==v)||!same(before.pageRefs,expected.pageRefs)||before.trailerSHA!==expected.trailerSHA)return null;
  const pageSignatures=async(doc,inventory)=>{const visitor=objectSignatureVisitor(inventory.objects,new Set(),baseSeal.length+8*contentBytes,true),result=[];for(const page of pages){const p=doc.getPage(page-1);result.push(await visitor.signature(key(p.ref),p.node));}return result;};
  const links=await pageSignatures(target,expected),output=await target.save({useObjectStreams:false});if(!live()||output.length>baseSeal.length+8*contentBytes)return null;
  const reopened=await PDFDocument.load(output,{updateMetadata:false,throwOnInvalidObject:true}),now=await objectInventory(reopened,pages,baseSeal.length+8*contentBytes,true);
  if(!live()||!now||now.signatures.size!==expected.signatures.size||!same(now.pageRefs,expected.pageRefs)||now.trailerSHA!==expected.trailerSHA||[...expected.signatures].some(([k,v])=>now.signatures.get(k)!==v)||!same(await pageSignatures(reopened,now),links))return null;
  const finalSHA=await hash(output);return live()?Object.freeze({bytes:output,finalSHA,sourceSha,baseSHA,pages:Object.freeze([basePage,...pages].sort((a,b)=>a-b)),sourceOnly:true,paintAuthority:false,physicalAcceptance:'held'}):null;
 }catch{return null;}
}

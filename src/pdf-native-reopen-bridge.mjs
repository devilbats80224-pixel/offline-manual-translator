import {PDFArray,PDFDict,PDFDocument,PDFName,PDFRef} from 'pdf-lib';
import {inspectNativeRawShowScope,prepareNativeInkGroupForReview,tokenize} from './pdf-native-row-span-pilot.mjs';
import {readNativePageResourceWitness} from './pdf-native-resource-witness.mjs';

const N=PDFName.of;
const isHash=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x);
const sha=async bytes=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),a=>a.toString(16).padStart(2,'0')).join('');
const contents=node=>{const v=node.get(N('Contents'));return v instanceof PDFArray?v.asArray():[v];};
const isPdf=b=>b instanceof Uint8Array&&b.length>=14&&b.length<=32*1024*1024&&
 [37,80,68,70,45].every((v,i)=>b[i]===v);
const open=b=>PDFDocument.load(b,{updateMetadata:false,throwOnInvalidObject:true});

// Local byte adapter only. The document parser still requires an isolated
// caller. Resource admission is not proof of render ownership.
async function openSealed(bytes,pageNumber,expected){
 const doc=await open(bytes),pages=doc.getPages();
 if(pages.length>2048||pageNumber>pages.length)return null;
 const page=pages[pageNumber-1],refs=contents(page.node),ref=refs[0];
 if(refs.length!==1||!(ref instanceof PDFRef)||pages.some((p,i)=>i!==pageNumber-1&&
    contents(p.node).some(r=>r instanceof PDFRef&&String(r)===String(ref))))return null;
 const witness=await readNativePageResourceWitness({document:doc,pageNumber,expectedDecodedSha:expected});
 return witness?{doc,page,ref,witness}:null;
}
const valid=(source,pageNumber)=>isPdf(source)&&Number.isSafeInteger(pageNumber)&&pageNumber>=1&&
 pageNumber<=2048&&Boolean(globalThis.crypto?.subtle);
export async function openNativePageSource(source,pageNumber){
 if(!valid(source,pageNumber))return null;
 const bytes=new Uint8Array(source);
 try{
  const opened=await openSealed(bytes,pageNumber);
  if(!opened)return null;
  const out=opened.witness;
  return {...out,sourceSha:await sha(bytes),pageNumber,rawText:Array.from(out.decodedBytes,a=>String.fromCharCode(a)).join('')};
 }catch{return null;}
}

// For marker probes only. Caller supplies the expected identities from a
// sealed read; PDF.js must subsequently reopen and compare rendered evidence.
export async function reopenNativeProbeBytes({source,pageNumber,sourceSha,streamRef,decodedSha,replacement,region}={}){
 if(!valid(source,pageNumber)||![sourceSha,decodedSha].every(isHash)||
    typeof replacement!=='string'||replacement.length<1||replacement.length>65536||
    Array.from(replacement).some(c=>c.charCodeAt(0)>255))return null;
 const bytes=new Uint8Array(source),box=Array.isArray(region)?region.slice():null;
 try{
  if(await sha(bytes)!==sourceSha)return null;
  const old=await openSealed(bytes,pageNumber,decodedSha);
  if(!old||old.witness.streamRef!==streamRef)return null;
  const raw=Array.from(old.witness.decodedBytes,a=>String.fromCharCode(a)).join('');
  const spans=inspectNativeRawShowScope(raw,old.witness.graphics,box);
  if(!spans?.length||spans.length>96)return null;
  let marked=raw;
  for(const s of spans.toReversed())marked=marked.slice(0,s.from)+' 3 Tr 0 Tr '+marked.slice(s.from);
  if(replacement!==marked)return null;
  const nextBytes=Uint8Array.from(replacement,a=>a.charCodeAt(0)),nextSha=await sha(nextBytes);
  if(nextSha===decodedSha)return null;
  // Do not mutate the old object: a different resource elsewhere in this
  // document could still hold its reference even though no page shares it.
  const ref=old.doc.context.register(old.doc.context.flateStream(nextBytes));
  old.page.node.set(N('Contents'),ref);
  const draft=await old.doc.save({useObjectStreams:false});
  if(!isPdf(draft))return null;
  const checked=await openSealed(draft,pageNumber,nextSha);
  if(!checked||checked.witness.streamRef!==String(ref))return null;
  return {bytes:draft,sourceSha,pageNumber,streamRef,decodedSha,probeSha:nextSha,draftSha:await sha(draft)};
 }catch{return null;}
}

async function writeIndependentPlane(bytes,pageNumber,streamRef,decodedSha,replacement){
 if(replacement.length<1||replacement.length>65536)return null;
 const x=await openSealed(bytes,pageNumber,decodedSha);
 if(!x||x.witness.streamRef!==streamRef)return null;
 const ref=x.doc.context.register(x.doc.context.flateStream(Uint8Array.from(replacement,c=>c.charCodeAt(0))));
 x.page.node.set(N('Contents'),ref);
 const out=await x.doc.save({useObjectStreams:false});
 return isPdf(out)?out:null;
}
const pathPaint=new Set('S s f F f* B B* b b*'.split(' '));
const planeWords=new Set('BT ET Tf Tc Tw Tz Tr Tm Td TD T* TL Ts Tj TJ q Q cm gs Do CS cs SC sc SCN scn rg RG g G k K MP w J j M i m l c v y h re S s f F f* n b B b* B*'.split(' '));

// Optimize only tiny independently loaded vector/text pages. We retain
// PDF.js's own parse state across fresh full viewport renders, never pixels
// or caller-provided metadata. All other pages retain per-render cleanup.
export async function canRetainNativeVectorPage(bytes,pageNumber){
 if(!valid(bytes,pageNumber)||bytes.byteLength>64*1024)return false;
 try{
  const opened=await openSealed(bytes,pageNumber);
  if(!opened)return false;
  const {page,witness}=opened,raw=witness.decodedBytes;
  if(raw.length>4096||Object.keys(witness.fonts).length>2||
     Object.keys(witness.graphics.images).length>0||Object.keys(witness.graphics.extStates).length>0||
     page.node.has(N('Group')))return false;
  const annotations=page.node.lookup(N('Annots'));
  if(annotations!==undefined&&(!(annotations instanceof PDFArray)||annotations.size()!==0))return false;
  const resources=page.node.Resources();
  if(resources.keys().some(k=>!['/Font','/ProcSet','/XObject','/ExtGState'].includes(String(k))))return false;
  const fontMap=resources.lookup(N('Font'));
  if(fontMap!==undefined&&(!(fontMap instanceof PDFDict)||fontMap.keys().length>2||
     fontMap.keys().some(k=>!Object.hasOwn(witness.fonts,String(k)))))return false;
  for(const name of ['XObject','ExtGState']){
   const table=resources.lookup(N(name));
   if(table!==undefined&&typeof table.keys!=='function'||table?.keys().length>0)return false;
  }
  const tokens=tokenize(Array.from(raw,x=>String.fromCharCode(x)).join(''));
  return Boolean(tokens&&tokens.length<=512&&tokens.every(t=>t.kind!=='word'||t.word==='d'||planeWords.has(t.word)&&!['Do','gs','CS','cs','SCN','scn'].includes(t.word)));
 }catch{return false;}
}

// Re-derive only the two visual reference planes, independent of the
// numeric-only omission generated by the writer. Text-mode 3 leaves the
// original character advances intact; no clip-bearing path is admitted.
export async function buildNativeOwnershipPlanes({source,profile,binding}={}){
 if(!valid(source,profile?.pageNumber)||!binding)return null;
 const bytes=new Uint8Array(source);
 let intent,key;try{intent=structuredClone(profile);key=structuredClone(binding);}catch{return null;}
 try{
  const original=await openNativePageSource(bytes,intent.pageNumber);
  if(!original||original.sourceSha!==key.sourceSha||original.sourceSha!==intent.sourceSha||
     original.streamRef!==key.streamRef||key.pageNumber!==intent.pageNumber||
     original.decodedSha!==intent.receipt?.sha256||
     JSON.stringify(original.graphics)!==JSON.stringify(intent.graphics))return null;
  const expected=await prepareNativeInkGroupForReview({...intent,decodedBytes:original.decodedBytes});
  if(!expected||await sha(Uint8Array.from(expected,c=>c.charCodeAt(0)))!==key.decodedSha)return null;
  const raw=original.rawText,tokens=tokenize(raw),spans=inspectNativeRawShowScope(raw,original.graphics,intent.receipt.sourceRect);
  if(!spans?.length||spans.length>96||tokens.some(t=>t.kind==='word'&&!planeWords.has(t.word)))return null;
  const chosen=new Set(intent.receipt.spans.map(s=>s.offset)),underlineEnd=intent.receipt.underline.offset+intent.receipt.underline.length;
  const own=[],keep=[];
  for(const s of spans){
   const r=' 3 Tr '+raw.slice(s.from,s.to)+' 0 Tr ';
   (chosen.has(s.from)?keep:own).push({from:s.from,to:s.to,r});
  }
  for(const [i,t] of tokens.entries()){
   if(t.kind!=='word')continue;
   if(pathPaint.has(t.word))(t.to===underlineEnd?keep:own).push({from:t.from,to:t.to,r:' n '});
   if(t.word==='Do'){
    const operand=tokens[i-1];if(operand.kind!=='name')return null;
    own.push({from:operand.from,to:t.to,r:' '});
   }
  }
  function changed(edits){
   edits.sort((a,b)=>b.from-a.from);
   if(edits.some((a,i)=>i>0&&a.to>edits[i-1].from))return null;
   return edits.reduce((text,a)=>text.slice(0,a.from)+a.r+text.slice(a.to),raw);
  }
  const ownedText=changed(own),retainedText=changed(keep);
  if(!ownedText||!retainedText||ownedText===raw||retainedText===raw||ownedText===retainedText)return null;
  const owned=await writeIndependentPlane(bytes,key.pageNumber,key.streamRef,original.decodedSha,ownedText);
  const retained=await writeIndependentPlane(bytes,key.pageNumber,key.streamRef,original.decodedSha,retainedText);
  return owned&&retained?{owned,retained}:null;
 }catch{return null;}
}

// Stage writer rederives the sole edit from the attested spans before copying
// an exact new stream into the page. Never replace the source stream object.
export async function writeNativeStageOmission({source,profile,replacement,decodedSha}={}){
 if(!valid(source,profile?.pageNumber)||!isHash(decodedSha)||typeof replacement!=='string')return null;
 const bytes=source.slice();let intent;
 try{
  intent=structuredClone(profile);
  const old=await openNativePageSource(bytes,intent.pageNumber);
  if(!old||old.sourceSha!==intent.sourceSha||old.streamRef!==intent.streamRef||
     old.decodedSha!==intent.receipt.sha256||JSON.stringify(old.graphics)!==JSON.stringify(intent.graphics))return null;
  if(await prepareNativeInkGroupForReview({...intent,decodedBytes:old.decodedBytes})!==replacement||
     await sha(Uint8Array.from(replacement,c=>c.charCodeAt(0)))!==decodedSha)return null;
  const draft=await writeIndependentPlane(bytes,intent.pageNumber,intent.streamRef,old.decodedSha,replacement);
  return draft&&await openSealed(draft,intent.pageNumber,decodedSha)?draft:null;
 }catch{return null;}
}

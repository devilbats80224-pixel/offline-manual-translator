import {readPreservedRasterResourceClosure} from './pdf-preserved-raster-resource-closure.mjs';
import {fo13NativeEdition} from './public-fo13-native-binding.mjs';
export {fo13NativeEdition};
import {PDFArray,PDFBool,PDFDict,PDFName,PDFNumber,PDFRawStream,PDFRef} from 'pdf-lib';
import {tokenize} from './pdf-native-row-span-pilot.mjs';
import {immutableAdaptiveResourceCertificate,matchesImmutableAdaptiveResourceCertificate} from './immutable-adaptive-resource-catalog.mjs';
const N=PDFName.of,limit=65536;
const eq=(a,b)=>Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&a.every((v,i)=>v===b[i]);
const s=v=>v?.toString?.();
const hash=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),v=>v.toString(16).padStart(2,'0')).join('');
const strip=x=>x.replace(/^[A-Z]{6}\+/u,'');
const box=u=>Array.isArray(u)&&u.length===4&&u.every(Number.isFinite)&&u[0]<u[2]&&u[1]<u[3];
const encloses=(a,b)=>box(a)&&box(b)&&a[0]<=b[0]&&a[1]<=b[1]&&a[2]>=b[2]&&a[3]>=b[3];

async function boundedStream(stream,{genericOwned=false,current=()=>true}={}){
 if(!(stream instanceof PDFRawStream)||!globalThis.DecompressionStream||stream.dict.has(N('DecodeParms'))||
    stream.dict.has(N('F'))||stream.dict.has(N('FFilter')))return null;
 const bytes=stream.getContents();
 if(!bytes.length||!genericOwned&&bytes.length>limit||!current())return null;
 const filter=stream.dict.get(N('Filter'));
 if(!filter)return new Uint8Array(bytes);
 if(s(filter)!=='/FlateDecode')return null;
 const declared=stream.dict.get(N('Length'));
 try{return await decodeFlate(bytes,{genericOwned,current});}
 catch{
  // Some publishers include exactly one PDF stream EOL in the declared
  // length. An otherwise strict decoder must validate the complete zlib
  // member/checksum on retrial; never trim binary or additional bytes.
  if(!(declared instanceof PDFNumber)||declared.asNumber()!==bytes.length)return null;
  const end=bytes.at(-1);
  const eol=end===10?(bytes.at(-2)===13?2:1):end===13?1:0;
  if(!eol||bytes.length-eol<6)return null;
  try{return await decodeFlate(bytes.subarray(0,bytes.length-eol),{genericOwned,current});}catch{return null;}
 }
}
// Existing bounded content decoder reused only for source-only page diagnostics.
export const readBoundedNativeContentStream=boundedStream;
async function decodeFlate(bytes,{genericOwned=false,current=()=>true}={}){
 const reader=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate')).getReader();
 const out=genericOwned?null:new Uint8Array(limit),chunks=[];let at=0;
 try{
  for(;;){
   const {done,value}=await reader.read();if(done)break;
   if(!current()||!Number.isSafeInteger(at+value.length)||!genericOwned&&at+value.length>limit){await reader.cancel();return null;}
   if(genericOwned)chunks.push(value);else out.set(value,at);at+=value.length;
  }
  if(!at||!current())return null;if(out)return out.slice(0,at);const decoded=new Uint8Array(at);let offset=0;for(const part of chunks){decoded.set(part,offset);offset+=part.length;}return decoded;
 }finally{reader.releaseLock();}
}
function fontWitness(resources,name,allowPreservedSymbolic=false){
 const map=resources.lookup(N('Font')),ref=map?.get(N(name.slice(1))),f=map?.lookup(N(name.slice(1)));
 if(!(map instanceof PDFDict)||!(ref instanceof PDFRef)||!(f instanceof PDFDict)||s(f.get(N('Type')))!=='/Font')return null;
 const kind=s(f.get(N('Subtype'))),encoding=s(f.get(N('Encoding'))),base=s(f.get(N('BaseFont')))?.slice(1);
 if(!base||!/^[A-Za-z0-9+_.-]{1,96}$/u.test(base))return null;
 if(kind==='/Type0'){
  const descendants=f.lookup(N('DescendantFonts'));
  if(encoding!=='/Identity-H'||!(descendants instanceof PDFArray)||descendants.size()!==1||
     !(descendants.get(0) instanceof PDFRef)||!(f.get(N('ToUnicode')) instanceof PDFRef))return null;
  const descendant=descendants.lookup(0);
  if(!(descendant instanceof PDFDict)||s(descendant.get(N('Subtype')))!=='/CIDFontType2')return null;
 }else if(kind==='/TrueType'&&encoding===undefined&&allowPreservedSymbolic===true){
  // This is only a foreign resource identity inside the exact source-only
  // sole-OPM graph. Never infer its encoding or grant a rendered font role.
  const descriptor=f.lookup(N('FontDescriptor')),first=f.get(N('FirstChar')),last=f.get(N('LastChar')),widths=f.lookup(N('Widths'));
  if(!eq(f.keys().map(s).sort(),['/BaseFont','/FirstChar','/FontDescriptor','/LastChar','/Subtype','/ToUnicode','/Type','/Widths'])||
     !(f.get(N('FontDescriptor')) instanceof PDFRef)||!(descriptor instanceof PDFDict)||s(descriptor.get(N('Type')))!=='/FontDescriptor'||s(descriptor.get(N('FontName')))!=='/'+base||
     !(descriptor.get(N('Flags')) instanceof PDFNumber)||descriptor.get(N('Flags')).asNumber()!==4||!(descriptor.get(N('FontFile2')) instanceof PDFRef)||!(descriptor.lookup(N('FontFile2')) instanceof PDFRawStream)||
     descriptor.has(N('FontFile'))||descriptor.has(N('FontFile3'))||!(f.get(N('ToUnicode')) instanceof PDFRef)||!(f.lookup(N('ToUnicode')) instanceof PDFRawStream)||
     !(first instanceof PDFNumber)||!(last instanceof PDFNumber)||!Number.isSafeInteger(first.asNumber())||first.asNumber()<0||first.asNumber()>255||last.asNumber()!==first.asNumber()||
     !(widths instanceof PDFArray)||widths.size()!==1||!(widths.get(0) instanceof PDFNumber)||!Number.isFinite(widths.get(0).asNumber())||widths.get(0).asNumber()<0||widths.get(0).asNumber()>10000)return null;
  return {name,ref:s(ref),base,kind,foreignPreservedSymbolic:true};
 }else if(!['/TrueType','/Type1'].includes(kind)||encoding!=='/WinAnsiEncoding')return null;
 if(f.has(N('FontMatrix'))||f.has(N('CharProcs'))||f.has(N('WMode')))return null;
 const standardHelveticaDefaultMatrix=kind==='/Type1'&&base==='Helvetica'&&encoding==='/WinAnsiEncoding'&&eq(f.keys().map(s).sort(),['/BaseFont','/Encoding','/Subtype','/Type']);
 return {name,ref:s(ref),base,kind,encoding,...(standardHelveticaDefaultMatrix?{standardHelveticaDefaultMatrix:true}:{})};
}
function typedExt(v){
 if(!(v instanceof PDFDict))return null;
 const type=v.get(N('Type')),fields=v.keys().map(s).filter(k=>k!=='/Type').sort();
 // The resource table already establishes this dictionary's role. Type is
 // optional, but if explicitly supplied it must not contradict that role.
 if(type!==undefined&&s(type)!=='/ExtGState'||!eq(fields,['/OP','/OPM','/SA','/SM','/op']))return null;
 const opm=v.get(N('OPM')),sm=v.get(N('SM'));
 if([v.get(N('OP')),v.get(N('op')),v.get(N('SA'))].some(value=>value!==PDFBool.False)||
    !(opm instanceof PDFNumber)||opm.asNumber()!==1||!(sm instanceof PDFNumber)||
    !Number.isFinite(sm.asNumber())||sm.asNumber()<0||sm.asNumber()>1)return null;
 return {Type:'ExtGState',OPM:1,OP:false,op:false,SA:false,SM:sm.asNumber()};
}
// ISO 32000-1 section 8.6.7: overprint defaults false and OPM has effect
// only while overprint is true. The exact direct-page scope below proves
// no inherited Form/pattern/group or other state can enable it.
// https://opensource.adobe.com/dc-acrobat-sdk-docs/standards/pdfstandards/pdf/PDF32000_2008.pdf#page=178
// An ExtGState containing only
// OPM changes the mode, not either overprint boolean. Admit it only when
// the complete directly executed page has no XObject / inline image and
// its sole referenced graphics-state dictionary is exactly this inert form.
// Never infer defaults when another graphics state could enable overprint.
function solePageOverprintMode(tokens,resources,page){
 // Ordinary path construction/fill/clip operators cannot enable either
 // overprint boolean. They are allowed only by this same complete direct
 // page/sole OPM proof; XObject, pattern, other state and annotation remain
 // excluded. Subsequent native selection and optical protection are unchanged.
 const directWords=new Set(['q','Q','cm','gs','rg','RG','BT','ET','Tf','Tm','TJ','Tj','Td','TD','TL','T*',"'","Tr",'w','M','J','re','S','f','f*','m','l','h','W','n']);
 if(page.node.get(N('Resources'))!==resources||page.node.has(N('Group'))||page.node.has(N('Annots'))||
    !eq(resources.keys().map(s).sort(),['/ExtGState','/Font','/ProcSet'])||tokens.some(t=>t.kind==='word'&&!directWords.has(t.word)))return null;
 const uses=tokens.flatMap((t,i)=>t.word==='gs'?[tokens[i-1]]:[]);
 if(!uses.length||uses.some(t=>t?.kind!=='name'||t.word!==uses[0].word))return null;
 const table=resources.lookup(N('ExtGState')),key=N(uses[0].word.slice(1));
 if(!(table instanceof PDFDict)||table.keys().length!==1||!(table.get(key) instanceof PDFRef))return null;
 const v=table.lookup(key);
 if(!(v instanceof PDFDict)||!eq(v.keys().map(s).sort(),['/OPM','/Type'])||s(v.get(N('Type')))!=='/ExtGState'||
    !(v.get(N('OPM')) instanceof PDFNumber)||v.get(N('OPM')).asNumber()!==1)return null;
 return {name:uses[0].word,facts:Object.freeze({Type:'ExtGState',OPM:1,overprintModeOnly:true})};
}
function typedImage(img){
 if(!(img instanceof PDFRawStream))return null;
 const d=img.dict;
 const fields=['/BitsPerComponent','/ColorSpace','/Filter','/Height','/Length','/Subtype','/Type','/Width'];
 if(d.keys().some(k=>!fields.includes(s(k)))||s(d.get(N('Subtype')))!=='/Image'||s(d.get(N('Type')))!=='/XObject'||
    s(d.get(N('BitsPerComponent')))!=='8'||!['Height','Width'].every(k=>{
     const n=Number(s(d.get(N(k))));return Number.isSafeInteger(n)&&n>0&&n<=8192;
    }))return null;
 const color=d.lookup(N('ColorSpace'));let colorSpace;
 if(s(color)==='/DeviceRGB')colorSpace='DeviceRGB';
 else if(color instanceof PDFArray&&color.size()===2&&s(color.get(0))==='/ICCBased'&&color.get(1) instanceof PDFRef){
  const profile=color.lookup(1);
  if(!(profile instanceof PDFRawStream)||profile.dict.keys().some(k=>!['/Length','/Filter','/N','/Alternate'].includes(s(k)))||
     s(profile.dict.get(N('N')))!=='3'||s(profile.dict.get(N('Alternate')))!=='/DeviceRGB')return null;
  colorSpace='ICC3RGB';
 }else return null;
 return {type:'XObject',subtype:'Image',bitsPerComponent:8,colorSpace,imageMask:false,mask:false,smask:false,alternate:false};
}

// A narrow adaptive source-only role for a directly executed opaque image
// and exact default-compatible graphics state. It does not call an unknown
// mask, pattern, alpha or blending mode neutral. The entire resource graph
// is sealed and unchanged, and the caller must independently prove raster
// geometry disjoint and all foreign pixels unchanged.
function typedAdaptiveDecorationExt(v){
 if(!(v instanceof PDFDict)||!eq(v.keys().map(s).sort(),['/AIS','/BM','/CA','/OP','/OPM','/SA','/SMask','/Type','/ca','/op'])||
    s(v.get(N('Type')))!=='/ExtGState'||s(v.get(N('BM')))!=='/Normal'||s(v.get(N('SMask')))!=='/None'||
    ['CA','ca','OPM'].some(k=>!(v.get(N(k)) instanceof PDFNumber)||v.get(N(k)).asNumber()!==1)||
    ['AIS','OP','op'].some(k=>v.get(N(k))!==PDFBool.False)||v.get(N('SA'))!==PDFBool.True)return null;
 return Object.freeze({Type:'ExtGState',BM:'Normal',CA:1,ca:1,OP:false,op:false,OPM:1,SA:true,AIS:false,SMask:'None',sourceOnly:true,paintAuthority:false});
}
function typedAdaptiveDecorationImage(img){
 if(!(img instanceof PDFRawStream))return null;const d=img.dict,filter=d.get(N('Filter')),params=d.get(N('DecodeParms'));
 if(!eq(d.keys().map(s).sort(),['/BitsPerComponent','/ColorSpace','/DecodeParms','/Filter','/Height','/Length','/Subtype','/Type','/Width'])||
    s(d.get(N('Subtype')))!=='/Image'||s(d.get(N('Type')))!=='/XObject'||s(d.get(N('ColorSpace')))!=='/DeviceRGB'||s(d.get(N('BitsPerComponent')))!=='8'||
    !(filter instanceof PDFArray)||filter.size()!==1||s(filter.get(0))!=='/DCTDecode'||!(params instanceof PDFArray)||params.size()!==1||
    !(params.get(0) instanceof PDFDict)||params.get(0).keys().length!==0||
    !['Width','Height'].every(k=>d.get(N(k)) instanceof PDFNumber&&Number.isSafeInteger(d.get(N(k)).asNumber())&&d.get(N(k)).asNumber()>0&&d.get(N(k)).asNumber()<=8192))return null;
 return Object.freeze({type:'XObject',subtype:'Image',colorSpace:'DeviceRGB',bitsPerComponent:8,filter:'DCTDecode',emptyDecodeParams:true,sourceOnly:true,paintAuthority:false});
}
// Source-only direct image resources whose explicit defaults can be proved,
// not guessed from appearance. Keep the existing strict ordinary role.
// The adaptive graph is already bounded; the decoded streams below have a
// separate 2 MiB cap and exact original byte counts. Never treat a partial,
// unknown, nonopaque, predicted, or externally referenced mask as opaque.
const adaptivePixelByteLimit=2*1024*1024;
function exactNamedImageDictionary(stream,color,fields){
 if(!(stream instanceof PDFRawStream))return null;
 const d=stream.dict,w=d.get(N('Width')),h=d.get(N('Height')),declared=d.get(N('Length'));
 if(!eq(d.keys().map(s).sort(),fields)||s(d.get(N('Type')))!=='/XObject'||s(d.get(N('Subtype')))!=='/Image'||s(d.get(N('Name')))!=='/X'||s(d.get(N('ColorSpace')))!==color||s(d.get(N('BitsPerComponent')))!=='8'||
    ![w,h].every(x=>x instanceof PDFNumber&&Number.isSafeInteger(x.asNumber())&&x.asNumber()>0&&x.asNumber()<=8192)||
    !(declared instanceof PDFNumber)||declared.asNumber()!==stream.getContents().length||!declared.asNumber())return null;
 return {d,width:w.asNumber(),height:h.asNumber()};
}
function exactDefaultDecodeParms(d,width,colors){
 const p=d.get(N('DecodeParms'));return p instanceof PDFDict&&eq(p.keys().map(s).sort(),['/BitsPerComponent','/Colors','/Columns'])&&
  ['BitsPerComponent','Colors','Columns'].every((k,i)=>p.get(N(k)) instanceof PDFNumber&&p.get(N(k)).asNumber()===[8,colors,width][i]);
}
async function exactAdaptiveFlatePixels(stream,count,{opaque=false,maxValue=255}={}){
 if(!globalThis.DecompressionStream||!Number.isSafeInteger(count)||count<1||count>adaptivePixelByteLimit||s(stream.dict.get(N('Filter')))!=='/FlateDecode')return false;
 let reader;try{
  reader=new Blob([stream.getContents()]).stream().pipeThrough(new DecompressionStream('deflate')).getReader();let at=0;
  for(;;){const {done,value}=await reader.read();if(done)return at===count;
   at+=value.length;if(at>count||opaque&&value.some(v=>v!==255)||maxValue<255&&value.some(v=>v>maxValue)){await reader.cancel();return false;}
  }
 }catch{return false;}finally{reader?.releaseLock();}
}
// Source-only custody of a genuine indexed RGB image with a nonopaque
// soft mask. Neither the indexed palette nor its alpha is considered
// neutral: the independent raster-owner/exterior checks still protect it.
// Validate every index and alpha byte in the bounded original streams.
async function typedAdaptiveIndexedAlphaDecorationImage(img){
 if(!(img instanceof PDFRawStream))return null;
 const d=img.dict,colorRef=d.get(N('ColorSpace')),maskRef=d.get(N('SMask'));
 if(!(colorRef instanceof PDFRef)||!(maskRef instanceof PDFRef)||s(colorRef)===s(maskRef)||s(d.get(N('Filter')))!=='/FlateDecode')return null;
 const shape=exactNamedImageDictionary(img,s(colorRef),['/BitsPerComponent','/ColorSpace','/Filter','/Height','/Length','/Name','/SMask','/Subtype','/Type','/Width']);
 const paletteColor=d.lookup(N('ColorSpace'));
 if(!shape||!(paletteColor instanceof PDFArray)||paletteColor.size()!==4||s(paletteColor.get(0))!=='/Indexed'||s(paletteColor.get(1))!=='/DeviceRGB'||!(paletteColor.get(2) instanceof PDFNumber)||!(paletteColor.get(3) instanceof PDFRef))return null;
 const max=paletteColor.get(2).asNumber(),palette=paletteColor.lookup(3);
 if(!Number.isSafeInteger(max)||max<0||max>255||!(palette instanceof PDFRawStream)||!eq(palette.dict.keys().map(s).sort(),['/Length'])||!(palette.dict.get(N('Length')) instanceof PDFNumber)||palette.dict.get(N('Length')).asNumber()!==3*(max+1)||palette.getContents().length!==3*(max+1))return null;
 const mask=d.lookup(N('SMask')),gray=exactNamedImageDictionary(mask,'/DeviceGray',['/BitsPerComponent','/ColorSpace','/DecodeParms','/Filter','/Height','/Length','/Name','/Subtype','/Type','/Width']);
 if(!gray||gray.width!==shape.width||gray.height!==shape.height||!exactDefaultDecodeParms(gray.d,gray.width,1)||!await exactAdaptiveFlatePixels(mask,gray.width*gray.height)||!await exactAdaptiveFlatePixels(img,shape.width*shape.height,{maxValue:max}))return null;
 return Object.freeze({type:'XObject',subtype:'Image',colorSpace:'IndexedDeviceRGB',bitsPerComponent:8,filter:'FlateDecode',paletteEntries:max+1,preservedSoftMaskVerified:true,sourceOnly:true,paintAuthority:false});
}
// Original bounded named JPEG, possibly under a real nonopaque soft mask.
// The mask remains nonneutral; this witnesses source custody only. Local
// selected SHOW omission and exact backing/exterior paint are still required.
async function typedAdaptivePreservedJpegDecorationImage(img){
 if(!(img instanceof PDFRawStream))return null;
 const masked=img.dict.has(N('SMask')),fields=['/BitsPerComponent','/ColorSpace','/Filter','/Height','/Length','/Name',...(masked?['/SMask']:[]),'/Subtype','/Type','/Width'];
 const shape=exactNamedImageDictionary(img,'/DeviceRGB',fields);if(!shape||s(shape.d.get(N('Filter')))!=='/DCTDecode')return null;
 const bytes=img.getContents();if(bytes.length<4||bytes[0]!==255||bytes[1]!==216||bytes.at(-2)!==255||bytes.at(-1)!==217)return null;
 if(masked){if(!(shape.d.get(N('SMask')) instanceof PDFRef))return null;const mask=shape.d.lookup(N('SMask')),gray=exactNamedImageDictionary(mask,'/DeviceGray',['/BitsPerComponent','/ColorSpace','/DecodeParms','/Filter','/Height','/Length','/Name','/Subtype','/Type','/Width']);if(!gray||gray.width!==shape.width||gray.height!==shape.height||!exactDefaultDecodeParms(gray.d,gray.width,1)||!await exactAdaptiveFlatePixels(mask,gray.width*gray.height))return null;}
 return Object.freeze({type:'XObject',subtype:'Image',colorSpace:'DeviceRGB',bitsPerComponent:8,filter:'DCTDecode',preservedSoftMaskVerified:masked,sourceOnly:true,paintAuthority:false});
}
async function typedAdaptiveOpaqueDecorationImage(img){
 const jpeg=exactNamedImageDictionary(img,'/DeviceRGB',['/BitsPerComponent','/ColorSpace','/Filter','/Height','/Length','/Name','/SMask','/Subtype','/Type','/Width']);
 if(jpeg&&s(jpeg.d.get(N('Filter')))==='/DCTDecode'&&jpeg.d.get(N('SMask')) instanceof PDFRef){
  const bytes=img.getContents();
  if(bytes.length<4||bytes[0]!==255||bytes[1]!==216||bytes.at(-2)!==255||bytes.at(-1)!==217)return null;
  const mask=jpeg.d.lookup(N('SMask')),gray=exactNamedImageDictionary(mask,'/DeviceGray',['/BitsPerComponent','/ColorSpace','/DecodeParms','/Filter','/Height','/Length','/Name','/Subtype','/Type','/Width']);
  if(!gray||gray.width!==jpeg.width||gray.height!==jpeg.height||!exactDefaultDecodeParms(gray.d,gray.width,1)||!await exactAdaptiveFlatePixels(mask,gray.width*gray.height,{opaque:true}))return null;
  return Object.freeze({type:'XObject',subtype:'Image',colorSpace:'DeviceRGB',bitsPerComponent:8,filter:'DCTDecode',opaqueSoftMaskVerified:true,sourceOnly:true,paintAuthority:false});
 }
 const flate=exactNamedImageDictionary(img,'/DeviceRGB',['/BitsPerComponent','/ColorSpace','/DecodeParms','/Filter','/Height','/Length','/Name','/Subtype','/Type','/Width']);
 if(!flate||!exactDefaultDecodeParms(flate.d,flate.width,3)||!await exactAdaptiveFlatePixels(img,flate.width*flate.height*3))return null;
 return Object.freeze({type:'XObject',subtype:'Image',colorSpace:'DeviceRGB',bitsPerComponent:8,filter:'FlateDecode',defaultDecodeParms:true,sourceOnly:true,paintAuthority:false});
}
// Exact public TEL APPNOTE first-page structural exception. The caller must
// hash its sealed original bytes independently, and the parsed page's entire
// resource graph and original raw content references must agree. These facts
// are NOT neutral graphics; the generic row-span witness still refuses them.
const telEdition='74e5101041acbe79c79ffbb571f20b04756fec4f42e5b6223520d47c49321e03';
const telResourceDigest='12983decc02d77529f46ef0c4e6d5b020ade4c07d7c2e41e5af0ed5b4c501dfa';
const telContentsDigest='36c389e0c977a37d6e7005cfb76eedd0b6431c8aca61a6de6690a73c78941eaf';
// Separate exact Fo13 page-5 resource graph. No generic resource shape
// is admitted; this is source-only ownership for the two scoped text lines.
const fo13ResourceDigest='8c5b374ede107dde811514b03c838a593bb1e8806d776a74e3db0386c52b3ee8';
const fo13ContentsDigest='5e1f282f7097b989f63a031210aafcec1349397067dc31a6f4a355375238e5ee';
const fo13Page4ResourceDigest='3fc40b0596ddd5576094a4542d55ae2a492373f390eaeafd699564a521381001';
const fo13Page4ContentsDigest='913d3dfdf4a90436848861bcbeb1aab3ee9b8935569c0d373a76f3e345d38cf7';
const utf=s=>new TextEncoder().encode(s);
const textHash=s=>hash(utf(s));
async function boundedGraphReceipt(document,r,certificate=null){
 // Only the private catalog caller can request the independently measured
 // exact graph budget; generic callers retain the original hard limits.
 const maxNodes=certificate?.maxNodes??20000,maxRefs=certificate?.refs??64;
 const seen=new Map(),active=new Set();let total=0,nodes=0;
 async function visit(v,depth=0){
  if(++nodes>maxNodes||depth>32||active.has(v))throw Error('bounded-resource-graph');
  if(v instanceof PDFRef){
   const key=s(v);if(seen.has(key))return;
   if(seen.size>=maxRefs)throw Error('bounded-resource-refs');
   const o=document.context.lookup(v);if(!o)throw Error('missing-resource');
   seen.set(key,null);
   if(o instanceof PDFRawStream){
    const b=o.getContents();total+=b.length;if(total>512*1024)throw Error('bounded-resource-bytes');
    seen.set(key,[await textHash(s(o.dict)),await hash(b),b.length]);await visit(o.dict,depth+1);
   }else {seen.set(key,[await textHash(s(o))]);await visit(o,depth+1);}
   return;
  }
  if(v instanceof PDFDict||v instanceof PDFArray){
   active.add(v);
   try{if(v instanceof PDFDict){for(const k of v.keys())await visit(v.get(k),depth+1);}
    else for(let i=0;i<v.size();i++)await visit(v.get(i),depth+1);
   }finally{active.delete(v);}
  }
 }
 await visit(r);
 const graph=await textHash(JSON.stringify([await textHash(s(r)),Array.from(seen.entries()).sort(([a],[b])=>a<b?-1:a>b?1:0)]));
 return {digest:graph,refs:seen.size,bytes:total};
}
async function adaptiveDecorationGraphReceipt(document,r,edition,pageNumber){
 try{return await boundedGraphReceipt(document,r);}
 catch(e){
  // Unknown graphs keep precisely the same refusal. A known scope may try
  // only the existing budget refusals, not invalid nodes or missing refs.
  const certificate=immutableAdaptiveResourceCertificate(edition,pageNumber);
  if(!certificate||!['bounded-resource-graph','bounded-resource-refs'].includes(e?.message))return null;
  const graph=await boundedGraphReceipt(document,r,certificate);
  return matchesImmutableAdaptiveResourceCertificate(certificate,graph)?graph:null;
 }
}
async function exactBoundedGraph(document,r,count,byteCount,digest){
 const graph=await boundedGraphReceipt(document,r);return graph.refs===count&&graph.bytes===byteCount&&graph.digest===digest;
}
const exactTelGraph=(document,r)=>exactBoundedGraph(document,r,29,249884,telResourceDigest);
const exactFo13Graph=(document,r,page=5)=>page===4?exactBoundedGraph(document,r,30,259742,fo13Page4ResourceDigest):page===5?exactBoundedGraph(document,r,36,241991,fo13ResourceDigest):false;
export async function sameFo13ResourceClosure(document,pageNumber){
 try{return [4,5].includes(pageNumber)&&document.getPageCount()===6&&await exactFo13Graph(document,document.getPage(pageNumber-1).node.Resources(),pageNumber);}
 catch{return false;}
}
// Chain proof: when the prior exact Fo13 page-5 transaction is already in
// the bytes, replacing page 4 must keep every nonselected page's content,
// resources, annotations and page geometry identical, including appended
// invisible carriers. Only a bounded fixed six-page document is admitted.
export async function sameFo13NonselectedPages(before,after,selected=4){
 try{
  if(![4,5].includes(selected)||before.getPageCount()!==6||after.getPageCount()!==6)return false;
  async function graph(document,page){
   const seen=new Map(),active=new Set();let total=0,nodes=0;
   async function visit(v,depth=0){
    if(++nodes>60000||depth>32||active.has(v))throw Error('fo13-chain-resource-graph');
    if(v instanceof PDFRef){const key=s(v);if(seen.has(key))return;if(seen.size>=512)throw Error('fo13-chain-refs');const x=document.context.lookup(v);if(!x)throw Error('fo13-chain-ref');seen.set(key,null);
     if(x instanceof PDFRawStream){const b=x.getContents();total+=b.length;if(total>8*1024*1024)throw Error('fo13-chain-bytes');seen.set(key,[await textHash(s(x.dict)),await hash(b),b.length]);await visit(x.dict,depth+1);}
     else{seen.set(key,[await textHash(s(x))]);await visit(x,depth+1);}return;}
    if(v instanceof PDFDict||v instanceof PDFArray){active.add(v);try{if(v instanceof PDFDict)for(const k of v.keys())await visit(v.get(k),depth+1);else for(let i=0;i<v.size();i++)await visit(v.get(i),depth+1);}finally{active.delete(v);}}
   }
   const roots=[page.node.Resources(),page.node.get(N('Contents')),page.node.get(N('Annots'))];
   for(const root of roots)if(root)await visit(root);
   return textHash(JSON.stringify([page.getMediaBox(),page.getCropBox(),page.getRotation(),roots.map(x=>x?s(x):null),[...seen.entries()].sort(([a],[b])=>a<b?-1:a>b?1:0)]));
  }
  for(const i of [0,1,2,3,4,5].filter(i=>i!==selected-1))if(await graph(before,before.getPage(i))!==await graph(after,after.getPage(i)))return false;
  return true;
 }catch{return false;}
}
// Used only after a verified exact-source omission to prove the resources
// survived serialization; this does not attest edited content or authorize it.
export async function sameTelResourceClosure(document,pageNumber){
 try{return pageNumber===1&&document.getPageCount()===7&&await exactTelGraph(document,document.getPage(0).node.Resources());}
 catch{return false;}
}
// Reopened visual/carrier derivatives may append resource aliases. Project
// only the exact original tables back out of the actual PDF and verify all
// original referenced object bytes and IDs again. Candidate phases also
// require the exact number/type of new owned paint/carrier aliases. The
// final host check is a subset proof only; normal host paint checks remain.
export async function sameTelOriginalResourceSubset(document,pageNumber,phase){
 try{
  if(pageNumber!==1||document.getPageCount()!==7||!['visible','carrier','host-final'].includes(phase))return false;
  const r=document.getPage(0).node.Resources();
  if(!(r instanceof PDFDict)||!eq(r.keys().map(s),['/ColorSpace','/ExtGState','/Font','/ProcSet','/Properties','/XObject']))return false;
  const projected=r.clone(document.context),extraRefs=new Set();
  for(const [table,original] of [['XObject',['/Im0','/Im1','/Im2']],['Font',['/C2_0','/C2_1','/TT0']],['ExtGState',['/GS0','/GS1']]]){
   const actual=r.lookup(N(table));if(!(actual instanceof PDFDict)||original.some(k=>!(actual.get(N(k.slice(1))) instanceof PDFRef)))return false;
   const clone=actual.clone(document.context),extras=actual.keys().filter(k=>!original.includes(s(k)));
   if(phase!=='host-final'&&extras.length!==(table==='XObject'||phase==='carrier'?6:0))return false;
   for(const key of extras){
    const ref=actual.get(key),value=actual.lookup(key),name=s(key);
    if(phase!=='host-final'){
     if(!(ref instanceof PDFRef)||extraRefs.has(s(ref)))return false;extraRefs.add(s(ref));
     if(table==='XObject'&&(!/^\/Image-\d+$/u.test(name)||!(value instanceof PDFRawStream)||s(value.dict.get(N('Subtype')))!=='/Image'||s(value.dict.get(N('Type')))!=='/XObject'))return false;
     if(table==='Font'&&(!/^\/LocalDisplayCjkText[0-5]$/u.test(name)||!(value instanceof PDFDict)||s(value.get(N('Type')))!=='/Font'||s(value.get(N('Subtype')))!=='/Type3'))return false;
     if(table==='ExtGState'&&(!/^\/LocalDisplayCjkAlpha[0-5]$/u.test(name)||!(value instanceof PDFDict)||s(value.get(N('Type')))!=='/ExtGState'||s(value.get(N('CA')))!=='0'||s(value.get(N('ca')))!=='0'))return false;
    }
    clone.delete(key);
   }
   projected.set(N(table),clone);
  }
  return await exactTelGraph(document,projected);
 }catch{return false;}
}

// Exact Fo13 two-line foreground adds two images and two invisible
// search carriers. Project the original tables out and verify all 36
// original resource references/streams, with no unknown alias at candidate stages.
export async function sameFo13OriginalResourceSubset(document,pageNumber,phase){
 try{
  if(![4,5].includes(pageNumber)||document.getPageCount()!==6||!['visible','carrier','host-final'].includes(phase))return false;
  const four=pageNumber===4,r=document.getPage(pageNumber-1).node.Resources();
  if(!(r instanceof PDFDict)||!eq(r.keys().map(s),four?['/ExtGState','/Font','/ProcSet','/XObject']:['/ColorSpace','/ExtGState','/Font','/ProcSet','/XObject']))return false;
  const projected=r.clone(document.context),extraRefs=new Set();
  for(const [table,original] of [['XObject',four?['/Im0','/Im1','/Im2','/Im3','/Im4']:['/Im0','/Im1','/Im2','/Im3','/Im4','/Im5','/Im6']],['Font',four?['/TT0','/TT1','/TT2','/TT3','/TT4']:['/TT0','/TT1','/TT2','/TT3','/TT4','/TT5']],['ExtGState',['/GS0','/GS1']]]){
   const actual=r.lookup(N(table));if(!(actual instanceof PDFDict)||original.some(k=>!(actual.get(N(k.slice(1))) instanceof PDFRef)))return false;
   const clone=actual.clone(document.context),extras=actual.keys().filter(k=>!original.includes(s(k)));
   const expected=table==='XObject'||phase!=='visible'?(four?1:2):0;
   if(phase!=='host-final'&&extras.length!==expected||phase==='host-final'&&extras.length<expected)return false;
   let carrierAliases=0;
   for(const key of extras){
    const ref=actual.get(key),value=actual.lookup(key),name=s(key);
    if(!(ref instanceof PDFRef)||extraRefs.has(s(ref)))return false;extraRefs.add(s(ref));
    if(table==='XObject'){
     if(!/^\/Image-\d+$/u.test(name)||!(value instanceof PDFRawStream)||s(value.dict.get(N('Subtype')))!=='/Image'||s(value.dict.get(N('Type')))!=='/XObject')return false;
    }else if(table==='Font'){
     if(!(four?/^\/LocalDisplayCjkText0$/u:/^\/LocalDisplayCjkText[01]$/u).test(name)||!(value instanceof PDFDict)||s(value.get(N('Type')))!=='/Font'||s(value.get(N('Subtype')))!=='/Type3')return false;
     carrierAliases++;
    }else{
     if(!(four?/^\/LocalDisplayCjkAlpha0$/u:/^\/LocalDisplayCjkAlpha[01]$/u).test(name)||!(value instanceof PDFDict)||s(value.get(N('Type')))!=='/ExtGState'||s(value.get(N('CA')))!=='0'||s(value.get(N('ca')))!=='0')return false;
     carrierAliases++;
    }
    clone.delete(key);
   }
   if(table!=='XObject'&&carrierAliases!==expected)return false;
   projected.set(N(table),clone);
  }
  return await exactFo13Graph(document,projected,pageNumber);
 }catch{return false;}
}

async function exactTelResources(document,pageNumber,refs,r,sourceSha){
 if(sourceSha!==telEdition||pageNumber!==1||document.getPageCount()!==7||refs.length!==8||!await exactTelGraph(document,r))return false;
 const content=[];
 for(const ref of refs){const st=document.context.lookup(ref);if(!(st instanceof PDFRawStream))return false;
  content.push([s(ref),await textHash(s(st.dict)),await hash(st.getContents())]);}
 return await textHash(JSON.stringify(content))===telContentsDigest;
}

async function exactFo13Resources(document,pageNumber,refs,r,sourceSha){
 if(sourceSha!==fo13NativeEdition||![4,5].includes(pageNumber)||document.getPageCount()!==6||refs.length!==1||!await exactFo13Graph(document,r,pageNumber))return false;
 const st=document.context.lookup(refs[0]);
 return st instanceof PDFRawStream&&await textHash(JSON.stringify([[s(refs[0]),await textHash(s(st.dict)),await hash(st.getContents())]]))===(pageNumber===4?fo13Page4ContentsDigest:fo13ContentsDigest);
}

// A trusted parser opens the exact original before supplying this page handle.
// This only bounds the page-stream read; it is not a PDF document sandbox.
const contentRefs=node=>{const value=node.get(N('Contents'));return value instanceof PDFArray?value.asArray():[value];};
export async function readNativePageResourceWitness({document,pageNumber,expectedDecodedSha,ordered=false,scopedOriginalSha,preservedRasterResources=false,soleOverprintModeResources=false,adaptiveDecorationResources=false,preservedSymbolicFonts=false,genericOwned=false,current=()=>true}={}){
 if(typeof genericOwned!=='boolean'||typeof current!=='function'||!Number.isSafeInteger(pageNumber)||pageNumber<1||!genericOwned&&pageNumber>2048||genericOwned&&(!ordered||!current())||expectedDecodedSha!==undefined&&!/^[a-f0-9]{64}$/u.test(expectedDecodedSha))return null;
 try{
  const p=document.getPage(pageNumber-1),refs=contentRefs(p.node);
  if(typeof ordered!=='boolean'||typeof preservedRasterResources!=='boolean'||typeof soleOverprintModeResources!=='boolean'||typeof adaptiveDecorationResources!=='boolean'||typeof preservedSymbolicFonts!=='boolean'||preservedSymbolicFonts&&!soleOverprintModeResources||(preservedRasterResources||soleOverprintModeResources||adaptiveDecorationResources)&&!ordered||preservedRasterResources&&soleOverprintModeResources||adaptiveDecorationResources&&(preservedRasterResources||soleOverprintModeResources)||refs.length<1||!genericOwned&&refs.length>(ordered?8:1)||refs.some(ref=>!(ref instanceof PDFRef)))return null;
  const ids=refs.map(s),idSet=new Set(ids);
  if(ids.length!==idSet.size||ordered&&document.getPages().some((page,index)=>index!==pageNumber-1&&
    contentRefs(page.node).some(value=>idSet.has(s(value)))))return null;
  const [ref]=refs,parts=[],streams=[];
  let at=0;
  for(const [index,dataRef] of refs.entries()){
   const decoded=await boundedStream(document.context.lookup(dataRef),{genericOwned,current});
   if(!decoded||!current()||!Number.isSafeInteger(at+decoded.length)||!genericOwned&&at+decoded.length>limit)return null;
   parts.push(decoded);
   if(ordered)streams.push(Object.freeze({ref:ids[index],offset:at,length:decoded.length,decodedSha:await hash(decoded)}));
   at+=decoded.length;
  }
  // PDF page content arrays are one logical instruction stream. Preserve
  // exact bytes and ownership: offsets must not silently include separators.
  const decodedBytes=new Uint8Array(at);at=0;
  for(const part of parts){decodedBytes.set(part,at);at+=part.length;}
  const decodedSha=await hash(decodedBytes);
  if(expectedDecodedSha!==undefined&&decodedSha!==expectedDecodedSha)return null;
  const tokens=tokenize(Array.from(decodedBytes,x=>String.fromCharCode(x)).join(''),{genericOwned});
  if(!tokens)return null;
  const r=p.node.Resources(),fonts=Object.create(null),images=Object.create(null),extStates=Object.create(null);
  if(!(r instanceof PDFDict))return null;
  const exactTel=ordered&&scopedOriginalSha===telEdition&&await exactTelResources(document,pageNumber,refs,r,scopedOriginalSha);
  const exactFo13=ordered&&scopedOriginalSha===fo13NativeEdition&&await exactFo13Resources(document,pageNumber,refs,r,scopedOriginalSha);
  const preserved=preservedRasterResources?await readPreservedRasterResourceClosure(document,pageNumber):null;
  const modeOnly=soleOverprintModeResources?solePageOverprintMode(tokens,r,p):null,modeOnlyClosure=modeOnly?await boundedGraphReceipt(document,r):null;
  if(soleOverprintModeResources&&!modeOnlyClosure)return null;
  if(preservedRasterResources&&!preserved)return null;
  const adaptiveDecorationClosure=adaptiveDecorationResources?await adaptiveDecorationGraphReceipt(document,r,scopedOriginalSha,pageNumber):null;
  if(adaptiveDecorationResources&&!adaptiveDecorationClosure)return null;
  for(const [i,t] of tokens.entries()){
   if(t.word==='Tf'){
    const raw=tokens[i-2];if(raw?.kind!=='name')return null;
    if(!Object.hasOwn(fonts,raw.word)){const f=fontWitness(r,raw.word,preservedSymbolicFonts&&!!modeOnlyClosure);if(!f)return null;fonts[raw.word]=f;}
   }else if(t.word==='gs'||t.word==='Do'){
    const raw=tokens[i-1];if(raw?.kind!=='name')return null;
    const table=r.lookup(N(t.word==='Do'?'XObject':'ExtGState')),key=N(raw.word.slice(1));
    if(!(table instanceof PDFDict)||!(table.get(key) instanceof PDFRef))return null;
    const ordinary=t.word==='Do'?typedImage(table.lookup(key)):typedExt(table.lookup(key))??(modeOnly?.name===raw.word?modeOnly.facts:null);
    const decorated=adaptiveDecorationClosure?(t.word==='Do'?typedAdaptiveDecorationImage(table.lookup(key))??await typedAdaptiveOpaqueDecorationImage(table.lookup(key))??await typedAdaptiveIndexedAlphaDecorationImage(table.lookup(key))??await typedAdaptivePreservedJpegDecorationImage(table.lookup(key)):typedAdaptiveDecorationExt(table.lookup(key))):null;
    const facts=ordinary??decorated??(exactTel&&(t.word==='Do'?['/Im0','/Im1','/Im2'].includes(raw.word):['/GS0','/GS1'].includes(raw.word))?
      Object.freeze({exactTelResourceClosure:telResourceDigest,ref:s(table.get(key)),kind:t.word==='Do'?'masked-CMYK-image':'nonneutral-ExtGState'}):null)??
      (exactFo13?Object.freeze({exactFo13ResourceClosure:pageNumber===4?fo13Page4ResourceDigest:fo13ResourceDigest,ref:s(table.get(key)),kind:t.word==='Do'?'source-bound-image':'nonneutral-ExtGState'}):null)??
      (preserved&&(t.word==='Do'?preserved.images:preserved.states).includes(raw.word)?Object.freeze({preservedRasterResourceClosure:preserved.digest,ref:s(table.get(key)),kind:t.word==='Do'?'preserved-image':'opaque-normal-state'}):null);
    if(!facts)return null;
    (t.word==='Do'?images:extStates)[raw.word]=facts;
   }
  }
  const result={...(Object.values(fonts).some(f=>f.foreignPreservedSymbolic===true)?{foreignPreservedSymbolicFonts:true}:{}),streamRef:refs.length===1?s(ref):null,decodedBytes,decodedSha,fonts,graphics:{images,extStates},...(exactTel?{exactTelResourceClosure:telResourceDigest}:{}),...(exactFo13?{exactFo13ResourceClosure:pageNumber===4?fo13Page4ResourceDigest:fo13ResourceDigest}:{}),...(preserved?{preservedRasterResourceClosure:preserved.digest}:{}),...(modeOnlyClosure?{soleOverprintModeResourceClosure:modeOnlyClosure}: {}),...(adaptiveDecorationClosure?{adaptiveDecorationResourceClosure:adaptiveDecorationClosure.digest}: {})};
  if(!ordered)return result;
  result.streams=Object.freeze(streams);
  result.ownerOf=(offset,length)=>{
   if(!Number.isSafeInteger(offset)||offset<0||!Number.isSafeInteger(length)||length<1||offset+length>at)return null;
   const owner=streams.find(v=>offset>=v.offset&&offset+length<=v.offset+v.length);
   return owner?{ref:owner.ref,offset:offset-owner.offset,length,decodedSha:owner.decodedSha}:null;
  };
  return result;
 }catch{return null;}
}

export function attestHorizontalFont(fonts,alias,rendered){
 const f=fonts&&Object.hasOwn(fonts,alias)?fonts[alias]:null;
 if(!f||f.foreignPreservedSymbolic===true||typeof rendered?.name!=='string'||strip(rendered.name)!==strip(f.base)||rendered.vertical!==false||
    rendered.isType3Font!==false||!eq(Array.from(rendered.fontMatrix??[]),[.001,0,0,.001,0,0]))return null;
 return {...f,horizontal:true,fontMatrix:.001};
}

// Renderer marks come from pdfVectorMarks; nativeShows from the independently
// reopened raw operand probe. No source-specific coordinates or aliases.
export async function deriveNativeUnderlineWitness({decodedBytes,provenance,marks,nativeShows}={}){
 if(!(decodedBytes instanceof Uint8Array)||!decodedBytes.length||decodedBytes.length>limit||
    !Array.isArray(marks)||marks.length>256||!Array.isArray(nativeShows)||nativeShows.length>96||
    !Array.isArray(provenance?.native)||!Array.isArray(provenance?.receipt?.spans)||
    provenance.native.length!==provenance.receipt.spans.length)return null;
 try{
  const sealed=new Uint8Array(decodedBytes),text=Array.from(sealed,x=>String.fromCharCode(x)).join('');
  // PDF.js may put pathIndex on a non-enumerable descriptor. Read explicitly
  // before snapshotting so renderer identity survives immutable handoff.
  const evidence=structuredClone({provenance,nativeShows,marks:marks.map(m=>({box:m?.box,ink:m?.ink,pathIndex:m?.pathIndex,boundSku:m?.boundSku}))});
  ({provenance,nativeShows,marks}=evidence);
  if(await hash(sealed)!==provenance.receipt.sha256)return null;
  const tokens=tokenize(text);if(!tokens)return null;
  const candidates=[];
  for(const m of marks){
   if(!Number.isSafeInteger(m?.pathIndex)||!box(m.box)||m.boundSku?.pathIndex!==m.pathIndex||
      !/^[A-Z]{2,8}[-_]?\d[A-Z0-9-]{0,20}$/u.test(m.boundSku.code??''))continue;
   const ink=/^#([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/iu.exec(m.ink??'');
   if(!ink)continue;
   const [r,g,b]=ink.slice(1).map(x=>Number.parseInt(x,16));
   if(!(b>r+48&&b>g+20))continue;
   const owner=nativeShows.filter(r=>r.operatorIndex===m.pathIndex-2&&r.text===m.boundSku.code);
   if(owner.length!==1||nativeShows.filter(r=>r.ordinal===owner[0].ordinal).length!==1)continue;
   const scoped=provenance.native.flatMap((n,i)=>n.operatorOrdinal===owner[0].ordinal&&n.glyphText===owner[0].text?[i]:[]);
   if(scoped.length!==1)continue;
   const witness=provenance.receipt.spans[scoped[0]],end=witness.offset+witness.length,matching=[];
   for(const [i,t] of tokens.entries()){
    if(t.word!=='re'||tokens[i+1]?.word!=='f')continue;
    const p=tokens.slice(i-4,i);
    if(p.length!==4||p.some(x=>x.kind!=='number'))continue;
    const [x,y,w,h]=p.map(o=>Number(o.word)),bounds=[x,y,x+w,y+h];
    if(!eq(bounds.map(Math.fround),m.box)||!box(bounds)||h>2)continue;
    matching.push({prior:tokens[i-5],show:tokens[i-6],offset:p[0].from,length:tokens[i+1].to-p[0].from,bounds});
   }
   if(matching.length!==1||matching[0].prior?.word!=='ET'||matching[0].show?.to!==end||
      !encloses(provenance.receipt.sourceRect,matching[0].bounds))continue;
   const {offset,length,bounds}=matching[0],underline={offset,length,bounds,operandSha:await hash(sealed.subarray(offset,offset+length))};
   candidates.push({underline,nativeUnderline:{...underline,streamRef:provenance.streamRef,rendererBounds:m.box.slice(),uniqueNativePath:true}});
  }
  return candidates.length===1?candidates[0]:null;
 }catch{return null;}
}

// Candidate-stage resource projection for the closed OPM-only direct-page
// source route. Independently retain every original alias/ref/stream and
// admit only the exact known count of newly created visible image and
// invisible mixed-carrier resources. This is never a generic graph bypass.
export async function sameAtomicPrimaryResourceSubset(original,candidate,pageNumber,lines,withCarrier=false){
 try{
  const source=await readNativePageResourceWitness({document:original,pageNumber,ordered:true,soleOverprintModeResources:true});
  if(!source?.soleOverprintModeResourceClosure||!Array.isArray(lines)||lines.length<2||lines.length>12||typeof withCarrier!=='boolean')return false;
  const a=original.getPage(pageNumber-1).node,b=candidate.getPage(pageNumber-1).node,r=b.Resources(),old=a.Resources();
  if(b.has(N('Group'))||b.has(N('Annots'))||!eq(r.keys().map(s).sort(),['/ExtGState','/Font','/ProcSet','/XObject']))return false;
  const images=r.lookup(N('XObject'));if(!(images instanceof PDFDict)||images.keys().length!==lines.length)return false;
  const expected=lines.map(x=>[Math.floor((x.box[2]-x.box[0])*4),Math.floor((x.box[3]-x.box[1])*4)].join(':')).sort();
  const dimensions=[],imageRefs=new Set();
  for(const k of images.keys()){
   const ref=images.get(k),x=images.lookup(k);if(!(ref instanceof PDFRef)||imageRefs.has(s(ref))||!(x instanceof PDFRawStream)||s(x.dict.get(N('Type')))!=='/XObject'||s(x.dict.get(N('Subtype')))!=='/Image')return false;
   imageRefs.add(s(ref));dimensions.push([s(x.dict.get(N('Width'))),s(x.dict.get(N('Height')))].join(':'));
  }
  if(!eq(dimensions.sort(),expected))return false;
  const projected=r.clone(candidate.context);projected.delete(N('XObject'));
  for(const [name,prefix] of [['Font','AtomicPrimaryCjkText'],['ExtGState','AtomicPrimaryCjkAlpha']]){
   const orig=old.lookup(N(name)),now=r.lookup(N(name));if(!(orig instanceof PDFDict)||!(now instanceof PDFDict))return false;
   const extra=now.keys().map(s).filter(k=>!orig.has(N(k.slice(1)))).sort();
   if(!eq(extra,(withCarrier?lines.map((_,i)=>'/'+prefix+i):[]).sort()))return false;
   const copy=now.clone(candidate.context);
   for(const key of extra){const k=N(key.slice(1)),v=now.lookup(k);if(!(now.get(k) instanceof PDFRef)||!(v instanceof PDFDict))return false;
    if(name==='Font'&&(s(v.get(N('Type')))!=='/Font'||s(v.get(N('Subtype')))!=='/Type3')||name==='ExtGState'&&(!eq(v.keys().map(s).sort(),['/CA','/Type','/ca'])||s(v.get(N('Type')))!=='/ExtGState'||s(v.get(N('CA')))!=='0'||s(v.get(N('ca')))!=='0'))return false;
    copy.delete(k);
   }
   // PDF-lib normalizes the live page resource tables to direct dictionaries
   // when drawing. The original indirect objects must still independently
   // exist with their exact ordered entries; reattach only their original
   // references in the detached verification projection, never in the PDF.
   const originalRef=old.get(N(name)),actualTable=r.get(N(name));
   if(originalRef instanceof PDFRef){
    if(!(actualTable instanceof PDFDict)&&(!(actualTable instanceof PDFRef)||s(actualTable)!==s(originalRef)))return false;
    const retained=candidate.context.lookup(originalRef);
    if(!(retained instanceof PDFDict)||s(retained)!==s(copy))return false;
    projected.set(N(name),originalRef);
   }else{
    if(!(originalRef instanceof PDFDict)||!(actualTable instanceof PDFDict))return false;
    projected.set(N(name),copy);
   }
  }
  const digest=await boundedGraphReceipt(candidate,projected);return sameResourceReceipt(digest,source.soleOverprintModeResourceClosure);
 }catch{return false;}
}
const sameResourceReceipt=(a,b)=>!!a&&!!b&&a.digest===b.digest&&a.refs===b.refs&&a.bytes===b.bytes;
export async function sameAtomicPrimaryNonselectedPages(original,candidate,selected){
 try{
  if(original.getPageCount()!==candidate.getPageCount()||original.getPageCount()>24)return false;
  const get=async(doc,i)=>{const p=doc.getPage(i).node,copy=p.clone(doc.context);copy.delete(N('Parent'));
   for(const name of ['Resources','MediaBox','CropBox','Rotate']){const k=N(name),v=p.getInheritableAttribute(k);if(v!==undefined)copy.set(k,v);}
   // pdf-lib serializes an indirect stream Length as its identical direct
   // numeric value. Only that redundant representation may differ; all
   // other reference identities, typed fields and encoded stream bytes
   // must agree, including the full nonselected page resource graph.
   const refs=new Map(),active=new Set();let nodes=0,bytes=0;
   const dict=async(v,depth,stream=false)=>{const keys=v.keys().filter(k=>!stream||s(k)!=='/Length').sort((a,b)=>s(a)<s(b)?-1:1),out=[];
    for(const k of keys)out.push([s(k),await visit(v.get(k),depth+1)]);return out;};
   const visit=async(v,depth=0)=>{
    if(++nodes>20000||depth>32||active.has(v))throw Error('atomic-page-graph-bound');
    if(v instanceof PDFRef){const key=s(v);if(refs.has(key)){if(refs.get(key)===null)throw Error('atomic-page-ref-cycle');return ['ref',key];}if(refs.size>=64)throw Error('atomic-page-refs');const value=doc.context.lookup(v);if(value===undefined)throw Error('atomic-page-ref-held');refs.set(key,null);refs.set(key,await visit(value,depth+1));return ['ref',key];}
    if(v instanceof PDFRawStream){const data=v.getContents(),length=v.dict.lookup(N('Length'));if(!(length instanceof PDFNumber)||length.asNumber()!==data.length||(bytes+=data.length)>512*1024)throw Error('atomic-page-stream-length');return ['stream',data.length,await hash(data),await dict(v.dict,depth,true)];}
    if(v instanceof PDFDict||v instanceof PDFArray){active.add(v);try{if(v instanceof PDFDict)return ['dict',await dict(v,depth)];const values=[];for(let j=0;j<v.size();j++)values.push(await visit(v.get(j),depth+1));return ['array',values];}finally{active.delete(v);}}
    if(v===undefined)throw Error('atomic-page-undefined');return [v.constructor.name,s(v)];
   };
   const root=await visit(copy);return {digest:await textHash(JSON.stringify([root,[...refs.entries()].sort(([a],[b])=>a<b?-1:1)])),refs:refs.size,bytes};};
  for(let i=0;i<original.getPageCount();i++)if(i!==selected-1&&!sameResourceReceipt(await get(original,i),await get(candidate,i)))return false;
  return true;
 }catch{return false;}
}

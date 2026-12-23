import {PDFArray,PDFBool,PDFDict,PDFName,PDFNumber,PDFRawStream,PDFRef} from 'pdf-lib';
import {tokenize} from './pdf-native-row-span-pilot.mjs';
const N=PDFName.of,limit=65536;
const eq=(a,b)=>Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&a.every((v,i)=>v===b[i]);
const s=v=>v?.toString?.();
const hash=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),v=>v.toString(16).padStart(2,'0')).join('');
const strip=x=>x.replace(/^[A-Z]{6}\+/u,'');
const box=u=>Array.isArray(u)&&u.length===4&&u.every(Number.isFinite)&&u[0]<u[2]&&u[1]<u[3];
const encloses=(a,b)=>box(a)&&box(b)&&a[0]<=b[0]&&a[1]<=b[1]&&a[2]>=b[2]&&a[3]>=b[3];

async function boundedStream(stream){
 if(!(stream instanceof PDFRawStream)||!globalThis.DecompressionStream||stream.dict.has(N('DecodeParms'))||
    stream.dict.has(N('F'))||stream.dict.has(N('FFilter')))return null;
 const bytes=stream.getContents();
 if(!bytes.length||bytes.length>limit)return null;
 const filter=stream.dict.get(N('Filter'));
 if(!filter)return new Uint8Array(bytes);
 if(s(filter)!=='/FlateDecode')return null;
 const declared=stream.dict.get(N('Length'));
 try{return await decodeFlate(bytes);}
 catch{
  // Some publishers include exactly one PDF stream EOL in the declared
  // length. An otherwise strict decoder must validate the complete zlib
  // member/checksum on retrial; never trim binary or additional bytes.
  if(!(declared instanceof PDFNumber)||declared.asNumber()!==bytes.length)return null;
  const end=bytes.at(-1);
  const eol=end===10?(bytes.at(-2)===13?2:1):end===13?1:0;
  if(!eol||bytes.length-eol<6)return null;
  try{return await decodeFlate(bytes.subarray(0,bytes.length-eol));}catch{return null;}
 }
}
async function decodeFlate(bytes){
 const reader=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate')).getReader();
 const out=new Uint8Array(limit);let at=0;
 try{
  for(;;){
   const {done,value}=await reader.read();if(done)break;
   if(at+value.length>limit){await reader.cancel();return null;}
   out.set(value,at);at+=value.length;
  }
  return at?out.slice(0,at):null;
 }finally{reader.releaseLock();}
}
function fontWitness(resources,name){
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

// A trusted parser opens the exact original before supplying this page handle.
// This only bounds the page-stream read; it is not a PDF document sandbox.
const contentRefs=node=>{const value=node.get(N('Contents'));return value instanceof PDFArray?value.asArray():[value];};
export async function readNativePageResourceWitness({document,pageNumber,expectedDecodedSha,ordered=false}={}){
 if(!Number.isSafeInteger(pageNumber)||pageNumber<1||pageNumber>2048||expectedDecodedSha!==undefined&&!/^[a-f0-9]{64}$/u.test(expectedDecodedSha))return null;
 try{
  const p=document.getPage(pageNumber-1),refs=contentRefs(p.node);
  if(typeof ordered!=='boolean'||refs.length<1||refs.length>(ordered?8:1)||refs.some(ref=>!(ref instanceof PDFRef)))return null;
  const ids=refs.map(s),idSet=new Set(ids);
  if(ids.length!==idSet.size||ordered&&document.getPages().some((page,index)=>index!==pageNumber-1&&
    contentRefs(page.node).some(value=>idSet.has(s(value)))))return null;
  const [ref]=refs,parts=[],streams=[];
  let at=0;
  for(const [index,dataRef] of refs.entries()){
   const decoded=await boundedStream(document.context.lookup(dataRef));
   if(!decoded||at+decoded.length>limit)return null;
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
  const tokens=tokenize(Array.from(decodedBytes,x=>String.fromCharCode(x)).join(''));
  if(!tokens)return null;
  const r=p.node.Resources(),fonts=Object.create(null),images=Object.create(null),extStates=Object.create(null);
  if(!(r instanceof PDFDict))return null;
  for(const [i,t] of tokens.entries()){
   if(t.word==='Tf'){
    const raw=tokens[i-2];if(raw?.kind!=='name')return null;
    if(!Object.hasOwn(fonts,raw.word)){const f=fontWitness(r,raw.word);if(!f)return null;fonts[raw.word]=f;}
   }else if(t.word==='gs'||t.word==='Do'){
    const raw=tokens[i-1];if(raw?.kind!=='name')return null;
    const table=r.lookup(N(t.word==='Do'?'XObject':'ExtGState')),key=N(raw.word.slice(1));
    if(!(table instanceof PDFDict)||!(table.get(key) instanceof PDFRef))return null;
    const facts=t.word==='Do'?typedImage(table.lookup(key)):typedExt(table.lookup(key));
    if(!facts)return null;
    (t.word==='Do'?images:extStates)[raw.word]=facts;
   }
  }
  const result={streamRef:refs.length===1?s(ref):null,decodedBytes,decodedSha,fonts,graphics:{images,extStates}};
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
 if(!f||typeof rendered?.name!=='string'||strip(rendered.name)!==strip(f.base)||rendered.vertical!==false||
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

import {PDFArray,PDFDict,PDFDocument,PDFName,PDFNumber,PDFRawStream,PDFRef} from 'pdf-lib';
import {canRetainNativeVectorPage} from './pdf-native-reopen-bridge.mjs';
import {tokenize} from './pdf-native-row-span-pilot.mjs';
const N=PDFName.of,s=x=>x?.toString?.();
const sha=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),v=>v.toString(16).padStart(2,'0')).join('');
const hash=v=>typeof v==='string'&&/^[a-f0-9]{64}$/u.test(v),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),finite=n=>Number.isFinite(n)&&Math.abs(n)<16384;
const words=new Set('BT ET Tf Tc Tw Tz Tr Tm Td TD T* TL Ts Tj TJ q Q cm gs Do rg RG g G k K MP w J j M i m l c v y h re S s f F f* n b B b* B*'.split(' '));
const scopedCarrier='/LocalVerifiedCjkText',alpha='/LocalVerifiedCjkAlpha';
const dataSize=256*1024,imagePixels=300_000;
function streamSize(o,limit=8192){return o instanceof PDFRawStream&&o.getContents().length>0&&o.getContents().length<=limit;}
const named=(dict,name)=>dict instanceof PDFDict?dict.lookup(N(name)):undefined;
const fields=(d,allowed)=>d instanceof PDFDict&&d.keys().every(k=>allowed.includes(s(k)));
const exactFields=(d,allowed)=>fields(d,allowed)&&d.keys().length===allowed.length;
function integer(d,k,max){const n=d.get(N(k));return n instanceof PDFNumber&&Number.isSafeInteger(n.asNumber())&&n.asNumber()>0&&n.asNumber()<=max?n.asNumber():0;}
async function boundedContent(stream,max=8192,compressedMax=max){
 if(!streamSize(stream,compressedMax)||stream.dict.has(N('DecodeParms'))||stream.dict.has(N('F'))||stream.dict.has(N('FFilter')))return null;
 const filter=s(stream.dict.get(N('Filter')));if(filter===undefined)return stream.getContents().length<=max?stream.getContents().slice():null;
 if(filter!=='/FlateDecode'||!globalThis.DecompressionStream)return null;
 const reader=new Blob([stream.getContents()]).stream().pipeThrough(new DecompressionStream('deflate')).getReader(),out=new Uint8Array(max);let at=0;
 try{for(;;){const {done,value}=await reader.read();if(done)break;if(at+value.length>max){await reader.cancel();return null;}out.set(value,at);at+=value.length;}return out.slice(0,at);}
 finally{reader.releaseLock();}
}
async function imageIdentity(page,table,key){
 const ref=table.get(key),image=table.lookup(key);if(!(ref instanceof PDFRef)||!streamSize(image,dataSize))return null;
 const d=image.dict,allowed=['/Type','/Subtype','/ColorSpace','/BitsPerComponent','/Width','/Height','/Filter','/Length','/SMask'];
 if(!fields(d,allowed)||s(d.get(N('Type')))!=='/XObject'||s(d.get(N('Subtype')))!=='/Image'||s(d.get(N('ColorSpace')))!=='/DeviceRGB'||s(d.get(N('BitsPerComponent')))!=='8'||s(d.get(N('Filter')))!=='/FlateDecode')return null;
 const w=integer(d,'Width',2000),h=integer(d,'Height',400);if(!w||!h||w*h>imagePixels)return null;
 if((await boundedContent(image,w*h*3,dataSize))?.length!==w*h*3)return null;
 let maskHash=null,maskRef=d.get(N('SMask'));
 if(maskRef!==undefined){
  const mask=page.doc.context.lookup(maskRef);if(!(maskRef instanceof PDFRef)||!streamSize(mask,dataSize))return null;
  const m=mask.dict;if(!fields(m,allowed.filter(k=>k!=='/SMask'))||s(m.get(N('Type')))!=='/XObject'||s(m.get(N('Subtype')))!=='/Image'||
    s(m.get(N('ColorSpace')))!=='/DeviceGray'||s(m.get(N('BitsPerComponent')))!=='8'||s(m.get(N('Filter')))!=='/FlateDecode'||integer(m,'Width',2000)!==w||integer(m,'Height',400)!==h)return null;
  if((await boundedContent(mask,w*h,dataSize))?.length!==w*h)return null;
  maskHash=await sha(mask.getContents());
 }
 return {name:s(key),w,h,sha:await sha(image.getContents()),maskHash};
}
async function carrierSmall(font){
 if(!fields(font,['/Type','/Subtype','/FontBBox','/FontMatrix','/CharProcs','/Encoding','/FirstChar','/LastChar','/Widths','/Resources','/ToUnicode'])||
  s(font.get(N('Type')))!=='/Font'||s(font.get(N('Subtype')))!=='/Type3'||!(font.get(N('ToUnicode')) instanceof PDFRef))return false;
 const first=integer(font,'FirstChar',96),last=integer(font,'LastChar',96),procs=named(font,'CharProcs'),res=named(font,'Resources'),widths=named(font,'Widths'),matrix=named(font,'FontMatrix'),bbox=named(font,'FontBBox');
 if(first!==1||!last||!(procs instanceof PDFDict)||procs.keys().length!==last||!(res instanceof PDFDict)||res.keys().length||
    !(widths instanceof PDFArray)||widths.size()!==last||!(matrix instanceof PDFArray)||matrix.toString()!=='[ 0.001 0 0 0.001 0 0 ]'||
    !(bbox instanceof PDFArray)||bbox.toString()!=='[ 0 -200 1000 900 ]')return false;
 if(!(await boundedContent(font.lookup(N('ToUnicode')),8192)))return false;
 const decoder=new TextDecoder('ascii');
 for(let i=0;i<last;i++){
  const k=N('g'+(i+1)),width=widths.get(i);if(!(width instanceof PDFNumber)||width.asNumber()<0||width.asNumber()>2000||!(procs.get(k) instanceof PDFRef))return false;
  const raw=await boundedContent(procs.lookup(k),256);if(!raw||decoder.decode(raw)!==width.toString()+' 0 0 -200 1000 900 d1 150 100 30 500 re f')return false;
 }
 return true;
}
function safePage(page,count){
 const p=page.node,ann=p.lookup(N('Annots')),r=p.Resources();return count<=24&&page.getRotation().angle===0&&!p.has(N('Group'))&&
  (ann===undefined||ann instanceof PDFArray&&ann.size()===0)&&fields(r,['/Font','/ProcSet','/XObject','/ExtGState'])?r:null;
}
const shape=p=>({media:p.getMediaBox(),crop:p.getCropBox(),rotate:p.getRotation().angle});
async function inspectGenerated(doc,pageNumber,sourceFonts,final,sourceShape){
 const page=doc.getPage(pageNumber-1),count=doc.getPageCount(),resources=safePage(page,count);
 if(!resources||!same(shape(page),sourceShape))return null;
 const fonts=named(resources,'Font'),images=named(resources,'XObject'),ext=named(resources,'ExtGState');
 if(!(fonts instanceof PDFDict)||fonts.keys().length!==sourceFonts.length+(final?1:0)||
    sourceFonts.some(k=>!fonts.has(N(k.slice(1))))||!(images instanceof PDFDict)||images.keys().length!==1)return null;
 for(const key of fonts.keys()){
  const f=fonts.lookup(key);if(!(fonts.get(key) instanceof PDFRef)||!(f instanceof PDFDict))return null;
  if(s(key)===scopedCarrier){if(!final||!await carrierSmall(f))return null;}
  else if(!sourceFonts.includes(s(key))||!['/Type1','/TrueType'].includes(s(f.get(N('Subtype')))))return null;
 }
 if(final){
  if(!(ext instanceof PDFDict)||ext.keys().length!==1||s(ext.keys()[0])!==alpha)return null;
  const g=ext.lookup(ext.keys()[0]);if(!exactFields(g,['/Type','/ca','/CA'])||s(g.get(N('Type')))!=='/ExtGState'||
    !['ca','CA'].every(k=>g.get(N(k)) instanceof PDFNumber&&g.get(N(k)).asNumber()===0))return null;
 }else if(ext!==undefined&&(!(ext instanceof PDFDict)||ext.keys().length))return null;
 const image=await imageIdentity(page,images,images.keys()[0]);if(!image)return null;
 const content=page.node.get(N('Contents')),refs=content instanceof PDFArray?content.asArray():[content];
 if(!refs.length||refs.length>4||refs.some(r=>!(r instanceof PDFRef))||new Set(refs.map(s)).size!==refs.length)return null;
 const tokens=[];let total=0;for(const ref of refs){const bytes=await boundedContent(doc.context.lookup(ref));if(!bytes||(total+=bytes.length)>8192)return null;const part=tokenize(String.fromCharCode(...bytes));
  // Generated page wraps separate complete instruction streams (e.g. ET
  // followed by Q). Do not invent an operand crossing a stream boundary.
  if(!part?.length||part.at(-1).kind!=='word'||!words.has(part.at(-1).word)||part.some(t=>t.kind==='word'&&!words.has(t.word)))return null;tokens.push(...part);
 }
 if(tokens.length>1024)return null;
 let drawCount=0,gsCount=0;
 for(const [i,t] of tokens.entries()){
  if(t.word==='Do'){if(tokens[i-1]?.word!==image.name)return null;drawCount++;}
  if(t.word==='gs'){if(!final||tokens[i-1]?.word!==alpha)return null;gsCount++;}
  if(t.word==='Tf'&&!fonts.has(N((tokens[i-2]?.word??'').slice(1))))return null;
 }
 return drawCount===1&&gsCount===(final?1:0)?image:null;
}

// Retain only per-page parsed renderer state on the actual three immutable
// final-comparison inputs. No pixels, scale, native readback or proof is
// reused, and each admitted page is cleaned once in the enclosing finally.
export async function canRetainNativeFinalComparison({sourcePdf,visualPdf,finalPdf,binding,target}={}){
 const page=binding?.pageNumber;
 if(!Number.isSafeInteger(page)||page<1||page>24||![binding?.sourceSha,binding?.visualSha,binding?.finalSha].every(hash)||
  ![sourcePdf,visualPdf,finalPdf].every(b=>b instanceof Uint8Array&&b.length>=14&&b.length<=dataSize)||
  !Array.isArray(target)||target.length!==4||!target.every(finite)||target[2]-target[0]<=0||target[2]-target[0]>500||target[3]-target[1]<=0||target[3]-target[1]>80)return false;
 try{
  const files=[sourcePdf,visualPdf,finalPdf];if(!same(await Promise.all(files.map(sha)),[binding.sourceSha,binding.visualSha,binding.finalSha])||!await canRetainNativeVectorPage(sourcePdf,page))return false;
  const [source,visible,final]=await Promise.all(files.map(b=>PDFDocument.load(b,{updateMetadata:false,throwOnInvalidObject:true})));
  if(![source,visible,final].every(d=>d.getPageCount()===source.getPageCount()&&d.getPageCount()<=24&&d.getPageCount()>=page))return false;
  const original=source.getPage(page-1),r=safePage(original,source.getPageCount()),fonts=named(r,'Font');
  if(!(fonts instanceof PDFDict)||fonts.keys().length!==1)return false;
  const names=fonts.keys().map(s),oldShape=shape(original);
  const [v,f]=await Promise.all([inspectGenerated(visible,page,names,false,oldShape),inspectGenerated(final,page,names,true,oldShape)]);
  return Boolean(v&&f&&same(v,f));
 }catch{return false;}
}

// Source-only authored font proof for adaptive ordinary paragraph layout.
// Raw font resources and actual rendered show identity are independent
// evidence; missingFile alone never authorizes a font or a paint operation.
import {PDFDocument,PDFDict,PDFName,PDFRef} from 'pdf-lib';
import {readNativePageResourceWitness,attestHorizontalFont} from './pdf-native-resource-witness.mjs';
import {tokenize,quotedShowOps} from './pdf-native-row-span-pilot.mjs';
import {captureBoundedNativeLogicalOmissionTranscript} from './pdf-native-scoped-omission.mjs';
import {pdfFontTraits} from './pdf-style.mjs';
import {sourceInkFont} from './native-artwork-source.mjs';
import {adjacentOperatorSnapshot} from './rotated-native-frame.mjs';
import {reviewedFixedBytes,copyReviewedFixedBytes,equalReviewedFixedBytes} from './native-reviewed-fixed-bytes.mjs';
const N=PDFName.of,s=x=>x?.toString();
const hash=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),v=>v.toString(16).padStart(2,'0')).join('');
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const neutralInk=x=>typeof x==='string'&&/^#[0-9a-f]{6}$/iu.test(x);
const freeze=x=>{if(x&&typeof x==='object'&&!ArrayBuffer.isView(x)){for(const v of Object.values(x))freeze(v);Object.freeze(x);}return x;};

// Bind each lexical raw show to the active raw Tf resource, preserving q/Q.
// Full ordered show count must later match the actual renderer transcript.
// No PDF.js task-local font identifier is treated as a raw resource name.
export function adaptiveRawFontShows(decodedBytes,fonts){
 try{
  if(!reviewedFixedBytes(decodedBytes)||!decodedBytes.length||!fonts||typeof fonts!=='object')return null;
  const tokens=tokenize(Array.from(decodedBytes,c=>String.fromCharCode(c)).join(''));if(!tokens)return null;
  const slots=quotedShowOps(tokens),byEnd=new Map(slots.map(q=>[q.to,q]));
  if(byEnd.size!==slots.length||!slots.length)return null;
  let alias=null,size=null,text=false;const stack=[],shows=[];
  for(const [i,t] of tokens.entries()){
   if(t.word==='q')stack.push({alias,size});
   else if(t.word==='Q'){if(!stack.length)return null;({alias,size}=stack.pop());}
   else if(t.word==='BT'){if(text)return null;text=true;}
   else if(t.word==='ET'){if(!text)return null;text=false;}
   else if(t.word==='Tf'){
    const a=tokens[i-2],n=tokens[i-1];
    if(!text||a?.kind!=='name'||n?.kind!=='number'||!Object.hasOwn(fonts,a.word)||!Number.isFinite(Number(n.word))||Number(n.word)<=0)return null;
    alias=a.word;size=Number(n.word);
   }else if(t.word==='Tj'||t.word==='TJ'){
    const slot=byEnd.get(t.to);if(!text||!alias||!slot)return null;
    shows.push({ordinal:shows.length,alias,size,from:slot.from,to:slot.to,kind:slot.k});
   }else if(t.word==="'"||t.word==='"')return null;
  }
  return !text&&!stack.length&&shows.length===slots.length?freeze(shows):null;
 }catch{return null;}
}

// Nonembedded TrueType is accepted ONLY as the exact raw declared face,
// independently rendered with the existing horizontal matrix attestation.
// Reject embedded-but-missing font data, ambiguous subset names, wrong
// descriptor/name/encoding, or a different actual renderer style.
export function attestAdaptiveAuthoredFont({fonts,resources,alias,rendered}={}){
 try{
  const raw=attestHorizontalFont(fonts,alias,rendered);
  if(!raw||typeof rendered?.missingFile!=='boolean')return null;
  const traits=pdfFontTraits(rendered);
  if(rendered.missingFile===false)return freeze({raw,traits,nonembedded:false});
  if(raw.kind!=='/TrueType'||raw.encoding!=='/WinAnsiEncoding'||typeof raw.base!=='string'||
     /^[A-Z]{6}\+/u.test(raw.base)||rendered.name!==raw.base||!(resources instanceof PDFDict))return null;
  const table=resources.lookup(N('Font')),key=N(alias.slice(1)),ref=table?.get(key),font=table?.lookup(key);
  if(!(table instanceof PDFDict)||!(ref instanceof PDFRef)||s(ref)!==raw.ref||!(font instanceof PDFDict)||
     s(font.get(N('Type')))!=='/Font'||s(font.get(N('Subtype')))!=='/TrueType'||s(font.get(N('Encoding')))!=='/WinAnsiEncoding'||
     s(font.get(N('BaseFont')))!=='/'+raw.base||font.has(N('FontMatrix'))||font.has(N('DescendantFonts'))||font.has(N('CharProcs'))||font.has(N('WMode')))return null;
  const descriptor=font.lookup(N('FontDescriptor'));
  if(!(descriptor instanceof PDFDict)||s(descriptor.get(N('Type')))!=='/FontDescriptor'||
     s(descriptor.get(N('FontName')))!=='/'+raw.base||
     ['FontFile','FontFile2','FontFile3'].some(k=>descriptor.has(N(k))))return null;
  // Declared exact face and renderer actual style must agree. Font aliases
  // may reverse between versions; only source resource+face is authoritative.
  if(!same(traits,pdfFontTraits({name:raw.base})))return null;
  return freeze({raw,traits,nonembedded:true,descriptorName:raw.base});
 }catch{return null;}
}

// A selected upright native show already proved its actual transformed
// geometry. The fallback below reads its authored color/font state without
// imposing the unrelated identity-CTM artwork restriction. No form XObject,
// unsupported fill, invisible/stroked rendering mode, or unknown face may
// acquire a role from it. Raw font identity is attested independently.
function selectedAdaptiveShowStates(list,OPS,indices){
 try{
  if(!Array.isArray(list?.fnArray)||!Array.isArray(list?.argsArray)||list.fnArray.length!==list.argsArray.length||list.fnArray.length>6000||
     !Array.isArray(indices)||!indices.length||new Set(indices).size!==indices.length)return null;
  const wanted=new Set(indices),found=new Map(),stack=[];
  let state={ink:'#000000',font:null,size:null,mode:0,form:false};
  const unknown=new Set([OPS.setFillColor,OPS.setFillColorN,OPS.setFillColorSpace,OPS.setFillCMYKColor].filter(Number.isInteger));
  for(const [i,op] of list.fnArray.entries()){
   const a=list.argsArray[i];
   if(op===OPS.save||Number.isInteger(OPS.paintFormXObjectBegin)&&op===OPS.paintFormXObjectBegin){stack.push({...state});if(op===OPS.paintFormXObjectBegin)state.form=true;}
   else if(op===OPS.restore||Number.isInteger(OPS.paintFormXObjectEnd)&&op===OPS.paintFormXObjectEnd){if(!stack.length)return null;state=stack.pop();}
   else if(op===OPS.setFillRGBColor||Number.isInteger(OPS.setFillGray)&&op===OPS.setFillGray)state.ink=neutralInk(a?.[0])?a[0].toLowerCase():null;
   else if(unknown.has(op))state.ink=null;
   else if(Number.isInteger(OPS.setTextRenderingMode)&&op===OPS.setTextRenderingMode)state.mode=a?.[0];
   else if(op===OPS.setFont){state.font=typeof a?.[0]==='string'&&a[0]&&Number.isFinite(a?.[1])&&a[1]>0?a[0]:null;state.size=state.font?a[1]:null;}
   if(wanted.has(i)){
    if(op!==OPS.showText||state.form||state.mode!==0||!state.font||!state.ink||!Number.isFinite(state.size))return null;
    const flat=sourceInkFont(list,[i],OPS);
    if(flat&&(!same(flat,{ink:state.ink,font:state.font})))return null;
    found.set(i,{font:state.font,ink:state.ink,size:state.size});
   }
  }
  return !stack.length&&found.size===wanted.size?found:null;
 }catch{return null;}
}

// Exact retained native label only. PDF.js 6.5.438 setGState consumes
// [key,value] pairs; ca sets fillAlpha/globalAlpha, BM sets composition,
// SMask sets the active mask. Foreign translucent images/state can remain
// in the raw graph without making a selected glyph opaque. Track actual
// inherited state, balanced save/restore, and reject unknown state effects
// until the exact enclosing graphics scope is restored.
export function retainedRasterLabelSelectedShowOpacity(list,OPS,indices){
 try{
  if(!Array.isArray(list?.fnArray)||!Array.isArray(list?.argsArray)||list.fnArray.length!==list.argsArray.length||list.fnArray.length>6000||
     !Array.isArray(indices)||!indices.length||new Set(indices).size!==indices.length||indices.some(i=>!Number.isSafeInteger(i)||i<0||i>=list.fnArray.length||list.fnArray[i]!==OPS.showText))return false;
  const names=['showText','save','restore','setGState','paintFormXObjectBegin','paintFormXObjectEnd','beginGroup','endGroup','beginAnnotation','endAnnotation'];
  if(!names.every(k=>Number.isSafeInteger(OPS[k]))||new Set(names.map(k=>OPS[k])).size!==names.length)return false;
  const wanted=new Set(indices),seen=new Set(),stack=[];
  let state={fill:1,stroke:1,blend:'source-over',masked:false,tainted:false,foreign:0};
  const starts=new Map([[OPS.save,'save'],[OPS.paintFormXObjectBegin,'form'],[OPS.beginGroup,'group'],[OPS.beginAnnotation,'annotation']]);
  const ends=new Map([[OPS.restore,'save'],[OPS.paintFormXObjectEnd,'form'],[OPS.endGroup,'group'],[OPS.endAnnotation,'annotation']]);
  const finiteAlpha=x=>typeof x==='number'&&Number.isFinite(x)&&x>=0&&x<=1;
  for(const [i,op] of list.fnArray.entries()){
   const a=list.argsArray[i];
   if(starts.has(op)){const kind=starts.get(op);stack.push({kind,state:{...state}});if(kind!=='save')state.foreign++;}
   else if(ends.has(op)){const prev=stack.pop();if(!prev||prev.kind!==ends.get(op))return false;state=prev.state;}
   else if(op===OPS.setGState){
    const pairs=a?.[0],keys=new Set();
    if(!Array.isArray(a)||a.length!==1||!Array.isArray(pairs)){state.tainted=true;continue;}
    for(const pair of pairs){
     if(!Array.isArray(pair)||pair.length!==2||typeof pair[0]!=='string'||keys.has(pair[0])){state.tainted=true;continue;}
     const [k,x]=pair;keys.add(k);
     if(k==='ca'){if(!finiteAlpha(x))state.tainted=true;else state.fill=x;}
     else if(k==='CA'){if(!finiteAlpha(x))state.tainted=true;else state.stroke=x;}
     else if(k==='BM'){if(typeof x!=='string')state.tainted=true;else state.blend=x;}
     else if(k==='SMask'){if(typeof x!=='boolean')state.tainted=true;else state.masked=x;}
     else if(!['LW','LC','LJ','ML','D','RI','FL'].includes(k))state.tainted=true;
    }
   }
   if(wanted.has(i)){
    if(state.foreign!==0||state.tainted||state.fill!==1||state.blend!=='source-over'||state.masked!==false)return false;
    seen.add(i);
   }
  }
  return stack.length===0&&seen.size===wanted.size;
 }catch{return false;}
}

// The caller owns the actual native source extraction and source/target
// lease. This independently reopens the same original bytes only for raw
// dictionary/operand evidence, not a PDF raster or another source selection.
// Returned roles are source facts, not proof of Chinese visible placement.
export async function proveAdaptiveAuthoredShowFonts({source,sourceSha,pageNumber,page,list,OPS,indices,adaptiveDecorationResources=false,retainedRasterLabelIntent=null,current=()=>false,onStage}={}){
 try{
  if(!reviewedFixedBytes(source)||source.length<14||source.length>8*1024*1024||typeof sourceSha!=='string'||!/^[0-9a-f]{64}$/u.test(sourceSha)||!Number.isSafeInteger(pageNumber)||pageNumber<1||pageNumber>24||
     !page||page.pageNumber!==pageNumber||page.rotate!==0||!OPS||typeof current!=='function')return null;
  if(!Array.isArray(indices)||!indices.length||indices.length>192)return null;
  const chosen=Array.from({length:indices.length},(_,i)=>{const d=Object.getOwnPropertyDescriptor(indices,String(i));return d&&Object.hasOwn(d,'value')?d.value:null;});
  if(chosen.some(i=>!Number.isSafeInteger(i)||i<0)||new Set(chosen).size!==chosen.length)return null;
  const sealed=copyReviewedFixedBytes(source),sameSelection=()=>indices.length===chosen.length&&chosen.every((v,i)=>Object.getOwnPropertyDescriptor(indices,String(i))?.value===v);let valid=true;
  const live=()=>{try{return valid=valid&&sameSelection()&&equalReviewedFixedBytes(source,sealed)&&current()===true&&sameSelection()&&equalReviewedFixedBytes(source,sealed);}catch{return valid=false;}};
  const note=phase=>{if(!live())return false;try{onStage?.(phase);}catch{}return live();};const hold=phase=>{note(phase);return null;};
  if(!live()||await hash(sealed)!==sourceSha||!live())return null;
  const snapshot=adjacentOperatorSnapshot(list);if(!snapshot||!live())return hold("authored-font-operator-snapshot-held");
  const transcript=captureBoundedNativeLogicalOmissionTranscript(page,snapshot.list,OPS),states=selectedAdaptiveShowStates(snapshot.list,OPS,chosen);
  if(!transcript||!states||transcript.modes.length||!live()||retainedRasterLabelIntent!==null&&!retainedRasterLabelSelectedShowOpacity(snapshot.list,OPS,chosen))return hold("authored-font-selected-show-state-held");
  const doc=await PDFDocument.load(sealed,{updateMetadata:false,throwOnInvalidObject:true});if(!live()||doc.getPageCount()>24||pageNumber>doc.getPageCount())return null;
  const witness=await readNativePageResourceWitness({document:doc,pageNumber,ordered:true,scopedOriginalSha:sourceSha,adaptiveDecorationResources,retainedRasterLabelIntent});if(!witness||retainedRasterLabelIntent!==null&&!witness.retainedRasterLabelResourceClosure||!live())return hold("authored-font-resource-witness-held");
  const rawShows=adaptiveRawFontShows(witness.decodedBytes,witness.fonts),resources=doc.getPage(pageNumber-1).node.Resources();
  if(!rawShows||rawShows.length!==transcript.out.length||!live()||adjacentOperatorSnapshot(list)?.seal!==snapshot.seal)return hold("authored-font-raw-show-order-held");
  const roles=[];
  for(const index of chosen){
   const ordinal=transcript.out.findIndex(q=>q.i===index),show=transcript.out[ordinal],raw=rawShows[ordinal],state=states.get(index);
   if(ordinal<0||!show?.eligible||!raw||!state||Math.abs(state.size-raw.size)>.0001)return hold("authored-font-selected-show-size-held");
   const font=page.commonObjs.get(state.font);if(typeof font?.name!=="string"||typeof font?.missingFile!=="boolean")return hold("authored-font-renderer-facts-missing");
   const facts=attestAdaptiveAuthoredFont({fonts:witness.fonts,resources,alias:raw.alias,rendered:font});
   if(!facts||!live())return hold("authored-font-resource-face-held");
   roles.push({index,text:show.text,ink:state.ink,...facts.traits,renderedFont:state.font,rawAlias:raw.alias,rawBase:facts.raw.base,nonembedded:facts.nonembedded});
  }
  return live()&&adjacentOperatorSnapshot(list)?.seal===snapshot.seal&&note("authored-font-role-current")&&adjacentOperatorSnapshot(list)?.seal===snapshot.seal?freeze({roles,sourceSha,pageNumber,originalRefs:doc.context.enumerateIndirectObjects().length,...(witness.retainedRasterLabelResourceClosure?{retainedRasterLabelResourceClosure:witness.retainedRasterLabelResourceClosure}:{}),sourceOnly:true,paintAuthority:false}):null;
 }catch{return null;}
}

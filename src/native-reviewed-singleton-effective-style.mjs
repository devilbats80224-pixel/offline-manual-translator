// Separate source-only classification. Same effective regular sans style is
// not the same complete glyph face: subset-only outlines remain unresolved.
// Never used by the existing strict uniform painter or any paint admission.
import {PDFDocument,PDFName,PDFDict,PDFArray,PDFRawStream} from 'pdf-lib';
import {nativeParagraphPhysicalSourceCurrent,fastExactPhysicalSourceBytesEqual} from './native-paragraph-physical-source.mjs';
import {captureBoundedNativeLogicalStyleTranscript,reviewedSingletonSelectedRawSHAs} from './pdf-native-scoped-omission.mjs';
import {proveNativeOriginalResourcePreservation} from './native-original-resource-preservation.mjs';
import {readBoundedNativeContentStream} from './pdf-native-resource-witness.mjs';
import {boundedSourceSHA256} from './bounded-source-sha.mjs';
import {adjacentOperatorSnapshot} from './rotated-native-frame.mjs';
const N=PDFName.of,same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),sha=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),v=>v.toString(16).padStart(2,'0')).join('');
const typed=Object.getPrototypeOf(Uint8Array.prototype),bufferOf=Object.getOwnPropertyDescriptor(typed,'buffer').get,resizable=Object.getOwnPropertyDescriptor(ArrayBuffer.prototype,'resizable')?.get;
const fixed=v=>{
 try{if(!(v instanceof Uint8Array)||Object.getPrototypeOf(v)!==Uint8Array.prototype||['length','byteLength','byteOffset','buffer','slice','constructor'].some(k=>Object.hasOwn(v,k)))return false;
  const b=bufferOf.call(v);return b instanceof ArrayBuffer&&Object.getPrototypeOf(b)===ArrayBuffer.prototype&&resizable?.call(b)===false;
 }catch{return false;}
};
const equal=(a,b)=>fixed(a)&&a.length===b.length&&(fastExactPhysicalSourceBytesEqual(a,b)??Uint8Array.prototype.every.call(b,(v,i)=>a[i]===v));
const fields=['/Ascent','/CapHeight','/Descent','/FontBBox','/FontFamily','/FontStretch','/FontWeight','/ItalicAngle','/StemV','/Type','/XHeight'];
const exactTableNames=['OS/2','hhea','fpgm','prep','cvt '];
function tables(bytes){
 try{
  if(!fixed(bytes)||bytes.length<12||bytes.length>512*1024)return null;
  const d=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength),n=d.getUint16(4),t=new Map(),ranges=[];
  if(d.getUint32(0)!==0x00010000||!n||n>128||12+n*16>bytes.length)return null;
  for(let i=0;i<n;i++){const p=12+i*16,k=String.fromCharCode(...bytes.subarray(p,p+4)),o=d.getUint32(p+8),l=d.getUint32(p+12);
   if(t.has(k)||!l||o<12+n*16||o+l>bytes.length||ranges.some(([a,b])=>o<b&&a<o+l))return null;
   t.set(k,bytes.slice(o,o+l));ranges.push([o,o+l]);}
  if(!['head','glyf','loca','hmtx','maxp',...exactTableNames].every(k=>t.has(k)))return null;
  const table=k=>new DataView(t.get(k).buffer,t.get(k).byteOffset,t.get(k).byteLength),h=table('head'),os=table('OS/2');
  if(h.byteLength<54||os.byteLength<64||h.getUint32(0)!==65536||h.getUint16(18)!==2048||h.getUint16(44)!==0||os.getUint16(4)!==400||os.getUint16(6)!==5)return null;
  return {tables:t,head:[h.getUint32(0),h.getUint32(4),h.getUint16(18),h.getUint16(44)],os:[os.getUint16(4),os.getUint16(6)]};
 }catch{return null;}
}
async function descriptorResources(source,pageNumber,names){
 const pdf=await PDFDocument.load(source,{updateMetadata:false,throwOnInvalidObject:true}),page=pdf.getPage(pageNumber-1),fonts=page.node.Resources()?.lookup(N('Font'));
 if(!(fonts instanceof PDFDict)||fonts.keys().length>32)return null;
 const rows=[];
 for(const k of fonts.keys()){
  const root=fonts.lookup(k);if(!(root instanceof PDFDict))continue;
  const desc=root.lookupMaybe(N('DescendantFonts'),PDFArray),leaf=desc?.size()===1?desc.lookup(0,PDFDict):!desc?root:null;
  const d=leaf?.lookupMaybe(N('FontDescriptor'),PDFDict),name=String(d?.get(N('FontName'))??'').slice(1);
  if(!names.includes(name))continue;
  const type=String(leaf.get(N('Subtype'))),flag=String(d.lookup(N('Flags')));
  if(type==='/CIDFontType2'&&flag!=='4'||type==='/TrueType'&&flag!=='32'||!['/CIDFontType2','/TrueType'].includes(type)||rows.some(r=>r.name===name))return null;
  // Only the declared encoding difference and resource/stream identity may
  // differ; any unknown descriptor property stops classification.
  const keys=d.keys().map(String).sort(),allowed=[...fields,'/Flags','/FontName','/FontFile2',...(d.has(N('CIDSet'))?['/CIDSet']:[])].sort();
  if(!same(keys,allowed)||String(d.lookup(N('FontWeight')))!=='400'||String(d.lookup(N('ItalicAngle')))!=='0'||String(d.lookup(N('FontStretch')))!=='/Normal')return null;
  const descriptor=fields.map(k=>String(d.lookup(N(k.slice(1)))));
  if(descriptor.some(v=>!v||v==='undefined'||v==='null'))return null;
  const stream=d.lookupMaybe(N('FontFile2'),PDFRawStream),bytes=stream&&await readBoundedNativeContentStream(stream),tab=bytes&&tables(bytes);
  if(!tab)return null;
  const hashes=await Promise.all(exactTableNames.map(k=>sha(tab.tables.get(k))));
  rows.push({name,type,flag,descriptor,head:tab.head,os:tab.os,hashes,streamSHA:await sha(bytes)});
 }
 return rows.length===names.length?rows:null;
}
const pathDigest=path=>{
 try{
  if(!ArrayBuffer.isView(path)||![Float32Array,globalThis.Float16Array].filter(Boolean).some(T=>Object.getPrototypeOf(path)===T.prototype)||Object.hasOwn(path,'buffer')||!(bufferOf.call(path) instanceof ArrayBuffer)||resizable?.call(bufferOf.call(path))!==false)return null;
  const len=Object.getOwnPropertyDescriptor(Object.getPrototypeOf(Uint8Array.prototype),'length').get.call(path);
  if(!Number.isSafeInteger(len)||len<4||len>4096||Reflect.ownKeys(path).length!==len)return null;
  const values=[];for(let i=0;i<len;i++){const d=Object.getOwnPropertyDescriptor(path,String(i));if(!d||!Object.hasOwn(d,'value')||!Number.isFinite(d.value))return null;values.push(d.value);}
  return boundedSourceSHA256(JSON.stringify(values));
 }catch{return null;}
};
const validFont=(f,id)=>f?.loadedName===id&&typeof f.name==='string'&&/^[A-Z]{6}\+[A-Za-z0-9_.-]+$/u.test(f.name)&&f.disableFontFace===true&&f.missingFile===false&&f.isInvalidPDFjsFont===false&&f.isType3Font===false&&f.vertical===false&&!f.remeasure&&!f.systemFontInfo&&same(f.fontMatrix,[.001,0,0,.001,0,0])&&f.fallbackName==='sans-serif'&&f.isMonospace===false&&Number.isFinite(f.ascent)&&Number.isFinite(f.descent)&&Array.isArray(f.bbox)&&f.bbox.length===4&&f.bbox.every(Number.isFinite);
function glyphProof(page,list,OPS,groups){
 const selected=new Set(groups.flat()),records=new Map(),all=new Map(),stack=[];let fontId=null,size=null;
 for(const [i,op] of list.fnArray.entries()){
  const args=list.argsArray[i];
  if(op===OPS.save)stack.push([fontId,size]);
  else if(op===OPS.restore){if(!stack.length)return null;[fontId,size]=stack.pop();}
  else if(op===OPS.setFont){if(!Array.isArray(args)||args.length!==2||typeof args[0]!=='string'||!Number.isFinite(args[1])||args[1]<=0)return null;[fontId,size]=args;}
  else if([OPS.paintFormXObjectBegin,OPS.paintFormXObjectEnd,OPS.beginGroup,OPS.endGroup,OPS.setGState].filter(Number.isInteger).includes(op))return null;
  else if(op===OPS.showText){
   if(!fontId||!Array.isArray(args?.[0]))return null;
   const f=page.commonObjs.get(fontId),owned=selected.has(i);
   if(!validFont(f,fontId)){if(owned)return null;continue;}
   if(!all.has(fontId))all.set(fontId,{font:f,glyphs:new Map(),bad:false});
   const row=all.get(fontId);if(row.font!==f)return null;
   const glyphs=[];let absentSpaces=0;
   for(const g of args[0]){
    if(typeof g==='number'){if(!Number.isFinite(g))return null;continue;}
    if(!g||typeof g.unicode!=='string'||!g.unicode||!Number.isFinite(g.width)||g.width<0||typeof g.fontChar!=='string'||g.accent||g.vmetric||g.isRotated===true){row.bad=true;if(owned)return null;continue;}
    // The pinned PDF.js renderer explicitly skips an absent glyph in a
    // non-missing embedded font. Exact ASCII space may still advance;
    // report it separately, never claim a glyph-outline equivalence.
    if(g.isInFont===false&&g.unicode===' '&&g.isRotated===false&&f.missingFile===false){absentSpaces++;continue;}
    if(g.isSpace===true){row.bad=true;if(owned)return null;continue;}
    if(g.isInFont!==true){row.bad=true;if(owned)return null;continue;}
    let path;try{path=page.commonObjs.get(fontId+'_path_'+g.fontChar)?.path;}catch{}
    const h=pathDigest(path);
    if(!h){row.bad=true;if(owned)return null;continue;}
    const value=g.width+'|'+h,old=row.glyphs.get(g.unicode);
    if(old!==undefined&&old!==value)row.bad=true;
    row.glyphs.set(g.unicode,value);glyphs.push(g.unicode);
   }
   if(owned){if(!glyphs.length||records.has(i))return null;records.set(i,{fontId,size,glyphs,absentSpaces});}
  }
 }
 if(stack.length||records.size!==selected.size)return null;
 const used=[...new Set([...records.values()].map(r=>r.fontId))];if(used.length!==2)return null;
 const [a,b]=used.map(id=>all.get(id));if(a.bad||b.bad||a.font.name===b.font.name||a.font.name.slice(7)!==b.font.name.slice(7)||
   !same([a.font.ascent,a.font.descent,a.font.bbox],[b.font.ascent,b.font.descent,b.font.bbox]))return null;
 const shared=[...a.glyphs].filter(([u])=>b.glyphs.has(u));
 if(shared.length<2||shared.some(([u,s])=>b.glyphs.get(u)!==s))return null;
 const unresolved=[...records.values()].flatMap(r=>r.glyphs.map(u=>({r,u}))).filter(({r,u})=>!all.get(used.find(id=>id!==r.fontId)).glyphs.has(u));
 const fontRefs=used.map(id=>all.get(id).font),proofSHA=boundedSourceSHA256(JSON.stringify([used.map(id=>[all.get(id).font.name,...all.get(id).glyphs]),[...records].map(([op,r])=>[op,{fontName:all.get(r.fontId).font.name,size:r.size,glyphs:r.glyphs,absentSpaces:r.absentSpaces}])]));if(!proofSHA)return null;
 return {names:fontRefs.map(f=>f.name),fontRefs,proofSHA,records,sharedGlyphs:shared.length,unresolvedSelectedGlyphs:unresolved.length,selectedAbsentSpaceAdvances:[...records.values()].reduce((n,r)=>n+r.absentSpaces,0)};
}
const proofs=new WeakMap();
export function reviewedSingletonEffectiveStyleCurrent(receipt){
 const r=proofs.get(receipt);if(!r||!r.valid)return false;
 try{return r.valid=r.live()===true;}catch{return r.valid=false;}
}
export async function prepareReviewedSingletonEffectiveStyle({source,plan,open,OPS,signal}={}){
 let task;
 try{
  if(!fixed(source)||!nativeParagraphPhysicalSourceCurrent(plan)||plan.omitted.binding.reviewedSingletonLigature!==true||plan.protectedConflicts.length||typeof open!=='function'||!OPS||signal?.aborted)return null;
  const sealed=source.slice(),groups=plan.omitted.binding.selectedOperatorGroups;
  if(!Array.isArray(groups)||groups.length!==plan.lines.length||groups.some(g=>!Array.isArray(g)||!g.length||g.some(i=>!Number.isSafeInteger(i)||i<0))||new Set(groups.flat()).size!==plan.omitted.binding.operators)return null;
  let valid=true;const live=()=>{try{return valid=valid&&!signal?.aborted&&nativeParagraphPhysicalSourceCurrent(plan)&&equal(source,sealed);}catch{return valid=false;}};
  if(await sha(sealed)!==plan.edition||!live())return null;
  const graph=await proveNativeOriginalResourcePreservation({fullCurrentGraph:true,source:sealed,sourceSha:plan.edition,candidate:plan.omitted.bytes,selectedPage:plan.page,current:live});
  if(!graph||!live())return null;
  task=open(sealed.slice(),{disableFontFace:true,fontExtraProperties:true});const pdf=await task.promise,page=await pdf.getPage(plan.page),list=await page.getOperatorList();
  if(!live()||page.rotate!==0)return null;
  const snapshot=adjacentOperatorSnapshot(list);if(!snapshot)return null;
  const rawSHAs=reviewedSingletonSelectedRawSHAs(snapshot.list,OPS,groups);if(!rawSHAs||!same(rawSHAs,plan.omitted.binding.selectedRawSHAs))return null;
  const transcript=captureBoundedNativeLogicalStyleTranscript(page,snapshot.list,OPS),g=glyphProof(page,snapshot.list,OPS,groups);
  if(!transcript||!g||transcript.modes.length||adjacentOperatorSnapshot(list)?.seal!==snapshot.seal||!live())return null;
  for(const [i,group] of groups.entries()){
   const r=group.map(op=>transcript.out.find(v=>v.i===op)),q=plan.scopes[i];
   if(r.some(v=>!v?.eligible||v.style?.ink!=='#000000'||v.style.bold!==false||v.style.italic!==false||!g.names.includes(v.style.font)||!v.bounds||
     v.bounds[0]<q[0]-.25||v.bounds[1]<q[1]-.25||v.bounds[2]>q[2]+.25||v.bounds[3]>q[3]+.25)||r.some(v=>v.bounds[1]!==r[0].bounds[1]||v.bounds[3]!==r[0].bounds[3])||
     group.some(op=>g.records.get(op)?.size!==g.records.get(group[0])?.size))return null;
  }
  const resources=await descriptorResources(sealed,plan.page,g.names);
  if(!resources||!live())return null;
  const [a,b]=resources;if(a.type===b.type||a.flag===b.flag||!same(a.descriptor,b.descriptor)||!same(a.head,b.head)||!same(a.os,b.os)||!same(a.hashes,b.hashes)||a.streamSHA===b.streamSHA)return null;
  // No result survives an observed changed operator or font/path state
  // across the independent original resource await.
  const after=adjacentOperatorSnapshot(list);if(!after||after.seal!==snapshot.seal)return null;
  const again=glyphProof(page,after.list,OPS,groups);
  if(!again||again.proofSHA!==g.proofSHA||!again.fontRefs.every((f,i)=>f===g.fontRefs[i])||!same(reviewedSingletonSelectedRawSHAs(after.list,OPS,groups),rawSHAs)||!same(captureBoundedNativeLogicalStyleTranscript(page,after.list,OPS),transcript)||adjacentOperatorSnapshot(list)?.seal!==after.seal||!live())return null;
  await task.destroy();task=null;if(!live())return null;
  const receipt=Object.freeze({edition:plan.edition,page:plan.page,ordinal:plan.members[0],sourcePlanSHA:plan.omitted.binding.sha,sourceOnly:true,paintAuthority:false,physicalAcceptance:'held',effectiveStyle:'regular-sans-black',completeGlyphIdentity:false,sharedGlyphs:g.sharedGlyphs,unresolvedSelectedGlyphs:g.unresolvedSelectedGlyphs,selectedAbsentSpaceAdvances:g.selectedAbsentSpaceAdvances,originalGraphSHA:graph.originalGraphSHA,styleSHA:boundedSourceSHA256(JSON.stringify([a.descriptor,a.head,a.os,a.hashes,a.streamSHA,b.streamSHA,groups,g.proofSHA])),glyphProofSHA:g.proofSHA});
  proofs.set(receipt,{live,valid:true});return reviewedSingletonEffectiveStyleCurrent(receipt)?receipt:null;
 }catch{return null;}finally{await task?.destroy().catch(()=>{});}
}

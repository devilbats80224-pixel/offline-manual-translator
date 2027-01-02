import {pdfSkuMarkOverlapsAnnotation} from './pdf-style.mjs';
import {PDFName,PDFDict,PDFArray,PDFNumber,PDFString,PDFHexString,PDFRef} from 'pdf-lib';
// A source link is attached to exactly one printed identifier. Its authored
// vector must not be treated as unrelated decoration merely because its link
// annotation overlaps the stroke. Visual preview may relocate this exact
// source-owned underline; strict PDF saving must separately relocate the
// actual annotation before granting output authority.
const same=(a,b)=>a?.length===b?.length&&Array.from(a).every((v,i)=>v===b[i]);
const rect=q=>q?.length===4&&Array.from(q).every(Number.isFinite)&&q[0]<q[2]&&q[1]<q[3];
const overlap=(a,b)=>a[0]<b[2]&&b[0]<a[2]&&a[1]<b[3]&&b[1]<a[3];
const chars=g=>g?.map(v=>typeof v==='number'?'':v?.unicode).join('');
const occurrences=(s,code)=>typeof s==='string'?[...s.matchAll(new RegExp('(?<![A-Za-z0-9_-])'+code+'(?![A-Za-z0-9_-])','gu'))].length:0;
export function bindOrdinaryLinkedInlineSku({candidate,source,target,rawItems,operators,OPS,annotations}={}){
 try{
  const {code,mark,baseY}=candidate??{};
  if(!/^[A-Z]{2,8}[-_]?\d[A-Z0-9-]{0,20}$/u.test(code??'')||occurrences(source,code)!==1||occurrences(target,code)!==1||!rect(mark?.box)||typeof mark.ink!=='string'||!Number.isFinite(baseY))return null;
  const rows=rawItems.filter(r=>r.str===code&&r.transform?.[5]===baseY&&r.transform[1]===0&&r.transform[2]===0&&r.transform[0]>0&&r.transform[3]>0&&r.width>0&&r.height>0);
  if(rows.length!==1)return null;
  const item=rows[0],x=item.transform[4],h=item.height,sourceGlyphBox=[x,baseY,x+item.width,baseY+h],markBox=mark.box;
  if(!(markBox[3]<baseY&&markBox[0]<sourceGlyphBox[2]&&sourceGlyphBox[0]<markBox[2]))return null;
  const links=annotations.filter(a=>rect(a.rect)&&overlap(a.rect,markBox)&&overlap(a.rect,sourceGlyphBox));
  if(links.length!==1)return null;const link=links[0];
  if(link.subtype!=='Link'||typeof link.id!=='string'||typeof link.url!=='string'||!/^https?:\/\//iu.test(link.url)||link.unsafeUrl!==link.url)return null;
  const own=[];
  for(let i=0;i<operators.fnArray.length;i++){
   const a=operators.argsArray[i];if(operators.fnArray[i]!==OPS.constructPath||a?.[0]!==OPS.fill||!same(a[2],markBox)||!same(a[1]?.[0],[0,markBox[0],markBox[1],1,markBox[2],markBox[1],1,markBox[2],markBox[3],1,markBox[0],markBox[3],4]))continue;
   let show=-1,color=-1,changed=false;
   for(let k=i-1;k>=0;k--){const op=operators.fnArray[k];if(show<0&&op===OPS.showText)show=k;if(op===OPS.setFillRGBColor){color=k;break;}if(op===OPS.restore||op===OPS.transform)changed=true;}
   if(changed||show<0||chars(operators.argsArray[show]?.[0])!==code||operators.argsArray[color]?.[0]!==mark.ink)continue;
   own.push(i);
  }
  if(own.length!==1)return null;
  return Object.freeze({code,index:own[0],baseY,sourceBox:Object.freeze(markBox.slice()),sourceLinkBox:Object.freeze(link.rect.slice()),linkId:link.id,linkUrl:link.url,ink:mark.ink,previewOnly:true,saveAuthority:false});
 }catch{return null;}
}

// Distinguish real clickable native source owners before competitors paint.
// Reservation is not paint/save authority; every actual mark and destination
// must bind again during the protected native transaction.
export function classifyOrdinaryLinkedInlineSkuRoute({candidates,height,source,target,rawItems,operators,OPS,annotations,current}={}){
 const result=(kind,bindings=[])=>Object.freeze({kind,bindings:Object.freeze(bindings),sourceOnly:true,paintAuthority:false,saveAuthority:false});
 try{
  if(current?.()!==true||!Array.isArray(candidates)||!Array.isArray(annotations))return result('held');
  const linked=candidates.filter(m=>annotations.some(a=>rect(a.rect)&&pdfSkuMarkOverlapsAnnotation(m,a.rect,height)));
  if(!linked.length)return result('none');
  const bindings=linked.map(candidate=>bindOrdinaryLinkedInlineSku({candidate,source,target,rawItems,operators,OPS,annotations}));
  return bindings.every(Boolean)&&new Set(bindings.map(b=>b.linkId)).size===bindings.length&&current()===true?result('linked',bindings):result('held');
 }catch{return result('held');}
}

export function proveOrdinaryLinkedSkuCrop({binding,original,omitted,host,width,height,sourceRect}={}){
 if(!binding?.previewOnly||binding.saveAuthority!==false||!rect(sourceRect)||!Number.isSafeInteger(width)||!Number.isSafeInteger(height)||width<1||height<1||![original,omitted,host].every(a=>a instanceof Uint8ClampedArray&&a.length===width*height*4))return null;
 let changed=0;
 for(let i=0;i<original.length;i+=4){
  if(!same(original.subarray(i,i+4),host.subarray(i,i+4))||!same(omitted.subarray(i,i+4),[255,255,255,255]))return null;
  if(!same(original.subarray(i,i+4),omitted.subarray(i,i+4)))changed++;
 }
 return changed?Object.freeze({rect:Object.freeze(sourceRect.slice()),changed,linkId:binding.linkId,sourceOnly:true,saveAuthority:false}):null;
}

// PDF-lib keeps the original native Link object. Update only its Rect after
// independently binding the source ref, URI and original rectangle and
// measuring the new visible target glyph/underline span. No new annotation,
// destination, URI request, or mutation of any other native object.
export function prepareOrdinaryLinkedSkuAnnotationRelocation({page,binding,current}={}){
 try{
  if(typeof current!=='function'||!current()||!binding?.previewOnly||binding.saveAuthority!==false||!rect(binding.sourceLinkBox)||!/^https?:\/\//iu.test(binding.linkUrl))return null;
  const annots=page.node.Annots(),context=page.doc.context,n=PDFName.of;
  if(!(annots instanceof PDFArray))return null;
  const refId=ref=>ref instanceof PDFRef?ref.objectNumber+'R'+(ref.generationNumber?String(ref.generationNumber):''):null;
  const refs=Array.from({length:annots.size()},(_,i)=>annots.get(i)),matches=refs.filter(ref=>refId(ref)===binding.linkId);
  if(matches.length!==1)return null;
  const ref=matches[0],d=context.lookup(ref,PDFDict),getRect=dict=>{const a=dict.lookupMaybe(n('Rect'),PDFArray);if(a?.size()!==4)return null;const r=Array.from({length:4},(_,i)=>a.lookup(i,PDFNumber).asNumber());return rect(r)?r:null;};
  const uri=()=>{if(d.get(n('Subtype'))!==n('Link')||d.has(n('Dest'))||d.has(n('QuadPoints'))||d.has(n('AA')))return null;const a=d.lookupMaybe(n('A'),PDFDict);if(a?.get(n('S'))!==n('URI'))return null;const u=a.lookup(n('URI'));return u instanceof PDFString||u instanceof PDFHexString?u.decodeText():null;};
  const sourceCurrent=()=>current()&&page.node.Annots()===annots&&annots.size()===refs.length&&refs.every((x,i)=>annots.get(i)===x)&&context.lookup(ref)===d&&uri()===binding.linkUrl;
  if(!sourceCurrent()||!same(getRect(d),binding.sourceLinkBox))return null;
  let committed=null;
  const readback=()=>!!committed&&sourceCurrent()&&same(getRect(d),committed);
  const apply=targetBox=>{
   try{
    if(committed||!sourceCurrent()||!same(getRect(d),binding.sourceLinkBox)||!rect(targetBox))return false;
    const {x,y,width,height}=page.getMediaBox();if(targetBox[0]<x||targetBox[1]<y||targetBox[2]>x+width||targetBox[3]>y+height)return false;
    for(const other of refs){if(other===ref)continue;const otherRect=getRect(context.lookup(other,PDFDict));if(!otherRect||overlap(otherRect,targetBox))return false;}
    const old=d.get(n('Rect'));d.set(n('Rect'),context.obj(Array.from(targetBox)));committed=Object.freeze(Array.from(targetBox));
    if(!readback()){d.set(n('Rect'),old);committed=null;return false;}
    return true;
   }catch{return false;}
  };
  return Object.freeze({current:()=>!committed&&sourceCurrent()&&same(getRect(d),binding.sourceLinkBox),apply,readback,sourceLinkId:binding.linkId,sourceLinkUrl:binding.linkUrl,sourceOnly:true,saveAuthority:false});
 }catch{return null;}
}

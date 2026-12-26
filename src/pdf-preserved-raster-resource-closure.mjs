// Bounded immutable original resource graph, not a graphics-neutral claim.
// This is solely source custody for the existing independently proved
// omission. Any changed raster or other protected pixel still vetoes paint.
import {PDFArray,PDFBool,PDFDict,PDFName,PDFNumber,PDFRawStream,PDFRef} from 'pdf-lib';
const N=PDFName.of,s=v=>v?.toString?.(),keys=d=>d.keys().map(s).sort();
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const sha=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),v=>v.toString(16).padStart(2,'0')).join('');
const textSha=v=>sha(new TextEncoder().encode(v));
function integer(v){return v instanceof PDFNumber&&Number.isSafeInteger(v.asNumber())?v.asNumber():null;}
function imageShape(img,mask=false){
 if(!(img instanceof PDFRawStream))return null;
 const d=img.dict,base=['/BitsPerComponent','/ColorSpace','/Filter','/Height','/Interpolate','/Length','/Subtype','/Type','/Width'];
 const allowed=mask?[...base,'/Matte']:[...base,'/SMask'];
 if(keys(d).some(k=>!allowed.includes(k))||s(d.get(N('Type')))!=='/XObject'||s(d.get(N('Subtype')))!=='/Image'||
    integer(d.get(N('BitsPerComponent')))!==8||s(d.get(N('ColorSpace')))!==(mask?'/DeviceGray':'/DeviceRGB'))return null;
 const width=integer(d.get(N('Width'))),height=integer(d.get(N('Height'))),length=integer(d.get(N('Length')));
 if(!width||!height||width<1||height<1||width>8192||height>8192||width*height>8*1024*1024||
    !length||length!==img.getContents().length||length>512*1024||
    !(mask?['/FlateDecode']:['/FlateDecode','/DCTDecode']).includes(s(d.get(N('Filter')))))return null;
 const interpolate=d.get(N('Interpolate'));
 if(interpolate!==undefined&&interpolate!==PDFBool.True&&interpolate!==PDFBool.False)return null;
 if(mask&&d.has(N('Matte'))){
  const matte=d.get(N('Matte'));if(!(matte instanceof PDFArray)||matte.size()!==3)return null;
  for(let i=0;i<3;i++){const v=matte.get(i);if(!(v instanceof PDFNumber)||!Number.isFinite(v.asNumber())||v.asNumber()<0||v.asNumber()>1)return null;}
 }
 return {width,height,interpolate:interpolate===PDFBool.True,filter:s(d.get(N('Filter')))};
}
function opaqueNormalState(v){
 if(!(v instanceof PDFDict)||s(v.get(N('Type')))!=='/ExtGState'||s(v.get(N('BM')))!=='/Normal')return false;
 const k=keys(v);
 if(!equal(k,['/BM','/CA','/Type'])&&!equal(k,['/BM','/Type','/ca'])&&!equal(k,['/BM','/CA','/Type','/ca']))return false;
 return ['CA','ca'].every(n=>!v.has(N(n))||integer(v.get(N(n)))===1);
}
async function closure(document,pageNumber,projected){
 try{
  if(!Number.isSafeInteger(pageNumber)||pageNumber<1||pageNumber>24||document.getPageCount()>24)return null;
  const r=projected??document.getPage(pageNumber-1).node.Resources();
  if(!(r instanceof PDFDict)||!equal(keys(r),['/ExtGState','/Font','/ProcSet','/XObject']))return null;
  const objects=r.lookup(N('XObject')),states=r.lookup(N('ExtGState')),fonts=r.lookup(N('Font'));
  if(!(objects instanceof PDFDict)||!(states instanceof PDFDict)||!(fonts instanceof PDFDict)||
     objects.keys().length<1||objects.keys().length>24||states.keys().length>8||fonts.keys().length>24)return null;
  const imageAliases=[],stateAliases=[],masks=new Set();
  for(const k of objects.keys()){
   const ref=objects.get(k),img=objects.lookup(k),shape=imageShape(img);
   if(!(ref instanceof PDFRef)||!shape)return null;
   const mask=img.dict.get(N('SMask'));
   if(mask!==undefined){
    if(!(mask instanceof PDFRef)||s(mask)===s(ref))return null;
    const mv=document.context.lookup(mask),ms=imageShape(mv,true);
    if(!ms||ms.width!==shape.width||ms.height!==shape.height)return null;
    masks.add(s(mask));
   }
   imageAliases.push(s(k));
  }
  for(const k of states.keys()){
   if(!(states.get(k) instanceof PDFRef)||!opaqueNormalState(states.lookup(k)))return null;
   stateAliases.push(s(k));
  }
  // Every reference and exact serialized dictionary/stream is in the seal,
  // including unused aliases, referenced font objects and mask streams.
  const seen=new Map(),activeRefs=new Set(),activeObjects=new Set();let count=0,bytes=0;
  async function visit(v,depth=0){
   if(++count>20000||depth>32||activeObjects.has(v))throw Error('resource-bound');
   if(v instanceof PDFRef){
    const ref=s(v);if(activeRefs.has(ref))throw Error('resource-cycle');if(seen.has(ref))return;
    if(seen.size>=64)throw Error('resource-refs');activeRefs.add(ref);seen.set(ref,null);
    const obj=document.context.lookup(v);if(!obj)throw Error('resource-missing');
    try{
     if(obj instanceof PDFRawStream){
      const b=obj.getContents();bytes+=b.length;if(!b.length||bytes>512*1024)throw Error('resource-bytes');
      seen.set(ref,[await textSha(s(obj.dict)),await sha(b),b.length]);await visit(obj.dict,depth+1);
     }else {seen.set(ref,[await textSha(s(obj))]);await visit(obj,depth+1);}
    }finally{activeRefs.delete(ref);}return;
   }
   if(v instanceof PDFRawStream)throw Error('unbound-stream');
   if(v instanceof PDFDict||v instanceof PDFArray){
    activeObjects.add(v);try{if(v instanceof PDFDict){for(const k of v.keys())await visit(v.get(k),depth+1);}
     else for(let i=0;i<v.size();i++)await visit(v.get(i),depth+1);
    }finally{activeObjects.delete(v);}
   }
  }
  await visit(r);
  if(!masks.size)return null; // this lane is not a replacement for ordinary resources
  const digest=await textSha(JSON.stringify([await textSha(s(r)),[...seen.entries()].sort(([a],[b])=>a<b?-1:a>b?1:0)]));
  return Object.freeze({digest,refs:seen.size,bytes,images:Object.freeze(imageAliases.sort()),states:Object.freeze(stateAliases.sort()),fonts:Object.freeze(fonts.keys().map(s).sort()),masks:masks.size,sourceOnly:true,paintAuthority:false});
 }catch{return null;}
}
export async function readPreservedRasterResourceClosure(document,pageNumber){return closure(document,pageNumber);}
export async function samePreservedRasterResourceClosure(document,pageNumber,digest){
 return typeof digest==='string'&&/^[a-f0-9]{64}$/u.test(digest)&&(await readPreservedRasterResourceClosure(document,pageNumber))?.digest===digest;
}

// Independently project only the original resource aliases from a derivative.
// Worker stages require exactly their one owned image/carrier pair. Final
// host may add unrelated overlays, but cannot replace any original object.
export async function samePreservedRasterOriginalSubset(original,derivative,pageNumber,phase){
 try{
  if(!['visible','carrier','host-final'].includes(phase)||original.getPageCount()!==derivative.getPageCount())return false;
  const originalProof=await closure(original,pageNumber);if(!originalProof)return false;
  const root=derivative.getPage(pageNumber-1).node.Resources();
  if(!(root instanceof PDFDict)||!equal(keys(root),['/ExtGState','/Font','/ProcSet','/XObject']))return false;
  const projected=root.clone(derivative.context),extraRefs=new Set();
  for(const [table,aliases] of [['XObject',originalProof.images],['Font',originalProof.fonts],['ExtGState',originalProof.states]]){
   const actual=root.get(N(table));if(!(actual instanceof PDFDict)||aliases.some(k=>!(actual.get(N(k.slice(1))) instanceof PDFRef)))return false;
   const copy=actual.clone(derivative.context),extras=actual.keys().filter(k=>!aliases.includes(s(k)));
   const expected=table==='XObject'||phase!=='visible'?1:0;
   if(phase!=='host-final'&&extras.length!==expected||phase==='host-final'&&extras.length<expected)return false;
   for(const key of extras){
    const ref=actual.get(key),value=actual.lookup(key),name=s(key);
    if(!(ref instanceof PDFRef)||extraRefs.has(s(ref)))return false;extraRefs.add(s(ref));
    if(phase!=='host-final'){
     if(table==='XObject'&&(!/^\/Image-\d+$/u.test(name)||!(value instanceof PDFRawStream)||s(value.dict.get(N('Type')))!=='/XObject'||s(value.dict.get(N('Subtype')))!=='/Image'))return false;
     if(table==='Font'&&(name!=='/LocalDisplayCjkText0'||!(value instanceof PDFDict)||s(value.get(N('Type')))!=='/Font'||s(value.get(N('Subtype')))!=='/Type3'))return false;
     if(table==='ExtGState'&&(name!=='/LocalDisplayCjkAlpha0'||!(value instanceof PDFDict)||s(value.get(N('Type')))!=='/ExtGState'||integer(value.get(N('CA')))!==0||integer(value.get(N('ca')))!==0))return false;
    }
    copy.delete(key);
   }
   projected.set(N(table),copy);
  }
  return (await closure(derivative,pageNumber,projected))?.digest===originalProof.digest;
 }catch{return false;}
}

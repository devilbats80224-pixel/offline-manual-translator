import {PDFDocument,PDFDict,PDFArray,PDFName,PDFRawStream,PDFRef,PDFNumber,PDFBool,PDFString,PDFHexString,PDFNull} from 'pdf-lib';
import {contextualPageDigest,contextualSlotBinding,verifyContextualSlot} from './private-contextual-reviewed-batch.mjs';
import {extractNativePdfPageText} from './native-page-text.mjs';
const approvedTargets=new WeakMap(),sha=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),x=>x.toString(16).padStart(2,'0')).join('');
const exact=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
// A prior page's save may reserialize the document, but it must not
// modify the current page's content, inherited geometry, resources or global
// rendering settings. Compare resolved, typed raw object graphs, not text alone.
// Ref numbering may change on a save; unknown objects/cycles/budget exhaustion
// are deliberately not accepted as page custody.
export async function unchangedNativeSourcePages(origin,current,pageNumbers,signal,onDiagnostic){
 try{
  const [a,b]=await Promise.all([PDFDocument.load(origin,{updateMetadata:false}),PDFDocument.load(current,{updateMetadata:false})]);
  let count=0,bytes=0,widthCells=0;const activeA=new Set(),activeB=new Set(),provedPairs=new Set();let failed=false;
  const safeKey=k=>/^\/(?:Type|Subtype|Resources|MediaBox|CropBox|Rotate|Contents|Parent|Pages|Font|XObject|ExtGState|Annots|Metadata|ProcSet|Length|Filter|DecodeParms|ColorSpace|FontDescriptor|DescendantFonts|W|BaseFont|FontFile|FontFile2|FontFile3|StructTreeRoot|StructParents|PieceInfo|Tabs|Group|ViewerPreferences|PageLayout|PageMode|Outlines|AcroForm|Names|Lang|MarkInfo)$/u.test(k)?k:'resource-key';
  const reject=(reason,path,details={})=>{if(!failed){failed=true;try{onDiagnostic?.({reason,path:path.map(safeKeyOrIndex),count,bytes,...details});}catch{}}return false;};
  const safeKeyOrIndex=k=>typeof k==='number'?k:k==='catalog'||k==='page'||k==='inherit'?k:safeKey(k);

  // CID fonts encode thousands of directly typed numbers in /W, with
  // one level of width lists. Count structural objects as before and bound
  // exact numeric cells separately; every cell remains ordered, typed and
  // charged to the same aggregate byte budget. No general array exemption.
  const compareWidths=(x,y,depth,path,nested=false)=>{
   if(x.size()!==y.size()||x.size()>4096)return reject('array-size',path);
   for(let i=0;i<x.size();i++){
    const u=x.get(i),v=y.get(i),at=[...path,i];
    if(signal?.aborted||depth+1>32)return reject(signal?.aborted?'aborted':'depth-bound',at);
    if(u instanceof PDFNumber&&v instanceof PDFNumber){
     const a=u.toString(),b=v.toString();bytes+=16+a.length+b.length;
     if(++widthCells>65536||bytes>16*1024*1024)return reject('font-width-budget',at);
     if(a!==b)return reject('font-width-value',at);
    }else if(!nested&&u instanceof PDFArray&&v instanceof PDFArray){
     if(++count>4096)return reject('object-bound',at);
     if(!compareWidths(u,v,depth+1,at,true))return false;
    }else if(!compare(u,v,depth+1,[],at))return false;
   }
   return true;
  };
  const compare=(x,y,depth=0,exclude=[],path=[])=>{
   if(signal?.aborted||depth>32||++count>4096)return reject(signal?.aborted?'aborted':depth>32?'depth-bound':'object-bound',path);
   if(x instanceof PDFRef||y instanceof PDFRef){
    if(!(x instanceof PDFRef)||!(y instanceof PDFRef))return reject('reference-shape',path);if(activeA.has(x.tag)||activeB.has(y.tag))return reject('reference-cycle',path);
    const pair=JSON.stringify([x.tag,y.tag,exclude]);if(provedPairs.has(pair))return true;
    activeA.add(x.tag);activeB.add(y.tag);
    try{const u=a.context.lookup(x),v=b.context.lookup(y);const equal=u!==undefined&&v!==undefined?compare(u,v,depth+1,exclude,path):reject('reference-missing',path);if(equal)provedPairs.add(pair);return equal;}
    finally{activeA.delete(x.tag);activeB.delete(y.tag);}
   }
   if(x===undefined||y===undefined)return x===y||reject('missing-object',path);
   if(x instanceof PDFRawStream||y instanceof PDFRawStream){
    if(!(x instanceof PDFRawStream)||!(y instanceof PDFRawStream))return reject('stream-shape',path);
    const u=x.getContents(),v=y.getContents();bytes+=u.length+v.length;
    if(bytes>16*1024*1024)return reject('stream-budget',path);if(u.length!==v.length)return reject('stream-length',path);if(!u.every((c,i)=>v[i]===c))return reject('stream-bytes',path);return compare(x.dict,y.dict,depth+1,[],path);
   }
   if(x instanceof PDFDict||y instanceof PDFDict){
    if(!(x instanceof PDFDict)||!(y instanceof PDFDict))return reject('dictionary-shape',path);
    const keys=d=>d.keys().filter(k=>!exclude.includes(k.toString())).sort((u,v)=>u.toString()<v.toString()?-1:u.toString()>v.toString()?1:0);
    const k=keys(x),l=keys(y),ks=k.map(String),ls=l.map(String);if(k.length>4096)return reject('dictionary-bound',path);if(!exact(ks,ls))return reject('dictionary-keys',path,{removed:ks.filter(v=>!ls.includes(v)).slice(0,8).map(safeKey),added:ls.filter(v=>!ks.includes(v)).slice(0,8).map(safeKey)});return k.every((key,i)=>compare(x.get(key),y.get(l[i]),depth+1,[],[...path,String(key)]));
   }
   if(x instanceof PDFArray||y instanceof PDFArray){
    if(!(x instanceof PDFArray)||!(y instanceof PDFArray))return reject('array-shape',path);if(x.size()!==y.size()||x.size()>4096)return reject('array-size',path);if(path.at(-1)==='/W'&&path.includes('/Font')&&path.includes('/DescendantFonts'))return compareWidths(x,y,depth,path);return Array.from({length:x.size()},(_,i)=>i).every(i=>compare(x.get(i),y.get(i),depth+1,[],[...path,i]));
   }
   if(x===PDFNull||y===PDFNull)return x===y||reject('null-shape',path);
   return [PDFName,PDFNumber,PDFBool,PDFString,PDFHexString].some(T=>x instanceof T&&y instanceof T)&&x.toString()===y.toString()||reject('scalar-or-type',path);
  };
  const inherited=['/Resources','/MediaBox','/CropBox','/Rotate'];
  if(!Array.isArray(pageNumbers)||!pageNumbers.length||a.getPageCount()!==b.getPageCount()||pageNumbers.some(n=>!Number.isInteger(n)||n<1||n>a.getPageCount()))return false;
  return compare(a.catalog,b.catalog,0,['/Pages'],['catalog'])&&pageNumbers.every(pageNumber=>{const p=a.getPage(pageNumber-1).node,q=b.getPage(pageNumber-1).node;return compare(p,q,0,['/Parent',...inherited],['page',pageNumber])&&inherited.every(name=>{const key=PDFName.of(name.slice(1));return compare(p.getInheritableAttribute(key),q.getInheritableAttribute(key),0,[],['page',pageNumber,'inherit',name]);});});
 }catch{return false;}
}
export const unchangedNativeSourcePage=(origin,current,pageNumber,signal)=>unchangedNativeSourcePages(origin,current,[pageNumber],signal);
// Independently reopen the immutable original and reconstruct the very same
// page/neighbor text and geometry the approved local source slot was bound
// to. On later pages of a native-save chain, also re-open the actual current
// page and demand its entire native source digest still agrees with original.
export async function verifyNativeContextualWorkerTargets({source,sourceSha,original,edition,pageNumber,rows,open,OPS,signal}={}){
 if(signal?.aborted||!(source instanceof Uint8Array)||source.length>8*1024*1024||typeof open!=='function'||!OPS||!Number.isSafeInteger(pageNumber)||pageNumber<1||pageNumber>24||!Array.isArray(rows)||!rows.length||rows.length>192)return null;
 const origin=original??source;if(!(origin instanceof Uint8Array)||origin.length>8*1024*1024||await sha(origin)!==edition||await sha(source)!==sourceSha||signal?.aborted)return null;
 let a,b;
 const read=async(doc,p)=>{const pg=await doc.getPage(p);try{if(pg.rotate!==0)return null;const raw=await pg.getTextContent();if(raw.items.length>1500)return null;return (await extractNativePdfPageText({pg,raw,view:pg.getViewport({scale:1}),p,OPS}))?.section??null;}finally{pg.cleanup();}};
 try{
  a=open(origin.slice());const old=await a.promise;if(old.numPages>24||pageNumber>old.numPages)return null;
  const page=await read(old,pageNumber);if(!page)return null;const pageSha=await contextualPageDigest(page);if(!pageSha)return null;
  const sections=Array(old.numPages);sections[pageNumber-1]=page;
  if(rows.some(r=>r.rowIndex===0)&&pageNumber>1)sections[pageNumber-2]=await read(old,pageNumber-1);
  if(rows.some(r=>r.rowIndex===page.units.length-1)&&pageNumber<old.numPages)sections[pageNumber]=await read(old,pageNumber+1);
  if(rows.some(r=>r.rowIndex===0)&&pageNumber>1&&!sections[pageNumber-2]||rows.some(r=>r.rowIndex===page.units.length-1)&&pageNumber<old.numPages&&!sections[pageNumber])return null;
  if(sourceSha!==edition){if(!await unchangedNativeSourcePage(origin,source,pageNumber,signal))return null;b=open(source.slice());const current=await b.promise;if(current.numPages!==old.numPages)return null;const currentPage=await read(current,pageNumber);if(!currentPage||!exact(currentPage.view.viewBox,page.view.viewBox)||await contextualPageDigest(currentPage)!==pageSha)return null;}
  const doc={fileDigest:edition,sections},targets=[];
  for(const r of rows){const unit=page.units[r.rowIndex],entry=r.contextualEntry,bind=entry?.association?.version===2?contextualSlotBinding(entry?.association,entry?.scope):null;
   if(!bind||bind.edition!==edition||bind.page!==pageNumber||unit?.text!==r.original||entry.source!==r.original||entry.translation!==r.localized||unit.boxes?.length!==1||r.boxes?.length!==1||page.units.filter(u=>u.text===r.original).length!==1||!await verifyContextualSlot(entry,{scope:entry.scope,doc,section:page,unit,index:r.rowIndex,pageSha}))return null;
   const src=unit.boxes[0],box={x:src.x,y:src.y,w:src.w,h:src.h};if(!exact(box,r.boxes[0]))return null;
   const target=Object.freeze({kind:'contextual',original:r.original,localized:r.localized,box:Object.freeze(box)});
   approvedTargets.set(target,{sourceSha,pageNumber,edition});targets.push(target);
  }
  return signal?.aborted?null:targets;
 }catch{return null;}finally{await Promise.allSettled([a,b].filter(Boolean).map(t=>t.destroy()));}
}
export function isVerifiedNativeContextualTarget(target,{sourceSha,pageNumber}={}){const x=approvedTargets.get(target);return !!x&&x.sourceSha===sourceSha&&x.pageNumber===pageNumber;}

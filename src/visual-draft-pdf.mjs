// Separate draft-only output from the actual current standard visible page.
// A new image page never carries a hidden copy of the original English text.
// Only current exact visible row evidence is added as searchable text. This
// is not native PDF omission, original object preservation, or Save proof.
import{PDFDocument,PDFName,PDFDict,PDFArray,PDFRef,PDFStream,PDFPageLeaf,degrees}from'pdf-lib';
import {isCapturedVisualDraftFrame} from './pdf-preview-scope.mjs';
import {copyVisualDraftSourceLinks,planVisualDraftSourceLinks} from './visual-draft-source-links.mjs';
import {readReviewedArchiveSourceLiterals} from './visual-draft-source-literals.mjs';
import {selectCurrentCaptionSearchRows} from './current-caption-search-carrier.mjs';
const N=PDFName.of;
const H=async x=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',x)),v=>v.toString(16).padStart(2,'0')).join('');
const hex=(x,n)=>x.toString(16).toUpperCase().padStart(n,'0');
const unicode=s=>Array.from({length:s.length},(_,i)=>hex(s.charCodeAt(i),4)).join('');
const ascii=s=>Uint8Array.from(s,x=>x.charCodeAt(0));
const exactDigest=s=>typeof s==='string'&&/^[a-f0-9]{64}$/u.test(s);
const finite=(x,lo,hi)=>Number.isFinite(x)&&x>=lo&&x<=hi;
function pngGeometry(bytes,w,h){
 if(!(bytes instanceof Uint8Array)||bytes.length<33||![137,80,78,71,13,10,26,10].every((v,i)=>bytes[i]===v))return false;
 const v=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
 return v.getUint32(8)===13&&[73,72,68,82].every((x,i)=>bytes[12+i]===x)&&v.getUint32(16)===w&&v.getUint32(20)===h;
}
const matrix=r=>({0:[1,0,0,1],90:[0,1,-1,0],180:[-1,0,0,-1],270:[0,-1,1,0]})[r];
function point(x,y,w,h,r){return r===90?[w-y,x]:r===180?[w-x,h-y]:r===270?[y,h-x]:[x,y];}
export function attachSearchFont(doc,page,segment,id){
 const chars=[...new Set(segment)],map=new Map(chars.map((v,i)=>[v,i+1])),names=chars.map((_,i)=>'g'+(i+1)),fontKey=N('VisualDraftSearch'+id);
 const resources=page.node.Resources();if(!(resources instanceof PDFDict)||!chars.length||chars.length>120)return null;
 const fonts=resources.lookup(N('Font'))??doc.context.obj({});if(!(fonts instanceof PDFDict)||fonts.has(fontKey))return null;
 const cMap='/CIDInit /ProcSet findresource begin\n12 dict begin\nbegincmap\n/CIDSystemInfo << /Registry (Adobe) /Ordering (UCS) /Supplement 0 >> def\n/CMapName /VisualDraftSearch def\n/CMapType 2 def\n1 begincodespacerange\n<01> <FF>\nendcodespacerange\n'+chars.length+' beginbfchar\n'+chars.map(c=>'<'+hex(map.get(c),2)+'> <'+unicode(c)+'>').join('\n')+'\nendbfchar\nendcmap\nCMapName currentdict /CMap defineresource pop\nend\nend\n';
 const cmap=doc.context.register(doc.context.flateStream(ascii(cMap))),blank=doc.context.register(doc.context.flateStream(ascii('1000 0 0 0 1000 1000 d1')));
 const ref=doc.context.register(doc.context.obj({Type:'Font',Subtype:'Type3',FontBBox:[0,0,1000,1000],FontMatrix:[.001,0,0,.001,0,0],CharProcs:Object.fromEntries(names.map(n=>[n,blank])),Encoding:{Type:'Encoding',Differences:[1,...names.map(N)]},FirstChar:1,LastChar:names.length,Widths:chars.map(()=>1000),Resources:{},ToUnicode:cmap}));
 fonts.set(fontKey,ref);resources.set(N('Font'),fonts);return {key:fontKey,encoded:[...segment].map(c=>hex(map.get(c),2)).join('')};
}
function sourceRow(row,w,h){
 if(!row||!(Number.isSafeInteger(row.rowId)||typeof row.rowId==='string')||typeof row.source!=='string'||typeof row.translation!=='string'||!row.translation.trim()||/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/u.test(row.translation)||!Array.isArray(row.boxes)||!row.boxes.length)return null;
 const boxes=row.boxes;
 if(boxes.some(b=>!Array.isArray(b)||b.length!==4||!finite(b[0],0,w)||!finite(b[2],0,w)||!finite(b[1],0,h)||!finite(b[3],0,h)||b[2]<=b[0]||b[3]<=b[1]))return null;
 return {rowId:row.rowId,text:row.translation.replace(/[\r\n\t]+/gu,' '),box:boxes.reduce((a,b)=>[Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[2],b[2]),Math.max(a[3],b[3])],boxes[0])};
}
// Copy only retained native page graphs. An internal page/destination link
// must not recursively pull a removed original page (and its old text) into
// the new PDF. Such a document requires a different, explicitly complete
// composition; do not silently discard links or copy the whole native base.
function independentNativePageGraph(base,page){
 const nodes=new Set(),refs=new Set(),pending=[page.node,page.node.Resources()];let count=0;
 while(pending.length){const obj=pending.pop();if(!obj||nodes.has(obj))continue;if(++count>250000)return false;
  nodes.add(obj);
  if(obj instanceof PDFRef){if(refs.has(obj.tag))continue;refs.add(obj.tag);const v=base.context.lookup(obj);if(!v)return false;if(v instanceof PDFPageLeaf){if(v!==page.node)return false;continue;}pending.push(v);}
  else if(obj instanceof PDFStream)pending.push(obj.dict);
  else if(obj instanceof PDFArray)pending.push(...obj.asArray());
  else if(obj instanceof PDFDict){if(obj instanceof PDFPageLeaf&&obj!==page.node)return false;for(const [k,v] of obj.entries())if(obj!==page.node||k!==N('Parent'))pending.push(v);}
 }
 return true;
}
export async function composeCurrentVisualDraftPdf({frames,sourceSHA,current,nativeBase,originalSource,allowOriginalLinkFallback=false,onStage}={}){
 const note=(stage,page=null,detail={})=>{try{if(typeof onStage==='function')onStage(Object.freeze({stage,...(Number.isSafeInteger(page)?{page}:{}),...detail}));}catch{}};
 if(!Array.isArray(frames)||!frames.length||!exactDigest(sourceSHA)||typeof current!=='function')return null;
 const snapshot=frames.slice(),mixed=nativeBase!==undefined;
 const baseBytes=mixed?nativeBase?.bytes:null,baseSHA=mixed?nativeBase?.sha:null,baseCount=mixed?nativeBase?.pageCount:snapshot.length,baseCurrent=mixed?nativeBase?.current:null;
 if(mixed&&(!(baseBytes instanceof Uint8Array)||baseBytes.length<14||!exactDigest(baseSHA)||nativeBase.sourceSHA!==sourceSHA||!Number.isSafeInteger(baseCount)||baseCount<snapshot.length||typeof baseCurrent!=='function'))return null;
 // Real captured frames own immutable source/target PNG seals and sticky
 // page leases. Check the current document and each frame at admission, at
 // its own work boundaries, and once again for every frame before publication.
 // Never extend this scheduling to arbitrary frame objects. The mixed native source has its own independent byte custody.
 const originalBytes=originalSource?.bytes,originalCurrent=originalSource?.current;
 if(originalSource!==undefined&&(!(originalBytes instanceof Uint8Array)||originalSource.sha!==sourceSHA||typeof originalCurrent!=='function')){note('original-source-input-held');return null;}
 if(snapshot.some(f=>f.layout?.some(r=>r.kind==='ordinary-linked-inline-product'&&r.sourceLinkId!==undefined))&&!originalSource)return null;
 const scoped=snapshot.every(isCapturedVisualDraftFrame);
 let active=true;const live=(frame=null,final=false)=>{try{return active=active&&current()===true&&frames.length===snapshot.length&&snapshot.every((f,i)=>frames[i]===f&&typeof f.current==='function')&&((!scoped||final)?snapshot.every(f=>f.current()===true):(!frame||frame.current()===true))&&(!originalSource||originalSource.bytes===originalBytes&&originalSource.sha===sourceSHA&&originalSource.current===originalCurrent&&originalCurrent()===true)&&(!mixed||nativeBase.bytes===baseBytes&&nativeBase.sha===baseSHA&&nativeBase.sourceSHA===sourceSHA&&nativeBase.pageCount===baseCount&&nativeBase.current===baseCurrent&&baseCurrent()===true);}catch{return active=false;}};
 if(!live(null,true))return null;
 try{
  const doc=await PDFDocument.create();doc.setTitle('繁中視覺草稿（未核准的原位匯出）');doc.setSubject('依當前原位預覽組成的草稿；非原生可驗證 PDF 修訂。');
  let originalDoc=null;if(originalSource){const raw=originalBytes.slice();if(await H(raw)!==sourceSHA||!live()){note('original-source-digest-current-held');return null;}originalDoc=await PDFDocument.load(raw,{updateMetadata:false,throwOnInvalidObject:true});if(originalDoc.getPageCount()!==baseCount||!live()){note('original-source-page-count-current-held');return null;}}
  const byPage=new Map();for(const [i,f] of snapshot.entries()){
   const p=f?.page;if(!Number.isSafeInteger(p)||p<1||p>baseCount||byPage.has(p)||!mixed&&p!==i+1)return null;byPage.set(p,f);
  }
  // Inspect each visual source link mapping once, before deciding which real
  // pages can be composed. Only an explicitly ordinary draft may fall back
  // to the same authenticated original native page, never an incomplete
  // translated native candidate and never a fabricated link.
  const heldOriginalPages=[],linkPlans=new Map(),sourceLinkRefusals=[];
  if(originalDoc)for(const [p,f] of byPage){
   if(f.sourceSHA!==sourceSHA||!exactDigest(f.originalPNGSHA)||!(f.originalPNG instanceof Uint8Array)||await H(f.originalPNG)!==f.originalPNGSHA||!exactDigest(f.pngSHA)||!(f.png instanceof Uint8Array)||await H(f.png)!==f.pngSHA||!live(f)){note('visual-source-frame-custody-held',p);return null;}
   let linkReason=null;const sourcePage=originalDoc.getPage(p-1),plan=planVisualDraftSourceLinks({sourcePage,frame:f,current:()=>live(f),onHeld:reason=>{linkReason=reason;}});
   if(!plan){const count=sourcePage.node.Annots()?.size()??0;note('source-link-placement-unconfirmed',p,{sourceAnnotations:count,...(linkReason?{linkReason}:{})});if(!allowOriginalLinkFallback||!count||!independentNativePageGraph(originalDoc,sourcePage)||!live(f))return null;
    heldOriginalPages.push(p);sourceLinkRefusals.push(Object.freeze({page:p,reason:'source-link-placement-unconfirmed',sourceAnnotations:count,originalSourceRetained:true}));
   }else{linkPlans.set(p,plan);if(plan.length)note('source-link-placement-verified',p,{sourceAnnotations:plan.length});}
  }
  for(const p of heldOriginalPages)byPage.delete(p);
  const nativePages=[],visualPages=[...byPage.keys()].sort((a,b)=>a-b),copies=new Map(),sourceLinks=[];let selectableRows=0,retainedSourceLiteralCount=0;
  if(mixed){
   const sealed=baseBytes.slice();if(await H(sealed)!==baseSHA||!live())return null;
   const base=await PDFDocument.load(sealed,{updateMetadata:false,throwOnInvalidObject:true});if(!live()||base.getPageCount()!==baseCount)return null;
   for(let p=1;p<=baseCount;p++){
    const basePage=base.getPage(p-1),f=byPage.get(p);
    if(f){const size=basePage.getSize(),media=basePage.getMediaBox(),crop=basePage.getCropBox();if(size.width!==f.width||size.height!==f.height||basePage.getRotation().angle!==f.rotation||media.x!==0||media.y!==0||crop.x!==0||crop.y!==0||crop.width!==size.width||crop.height!==size.height)return null;}
    else if(!heldOriginalPages.includes(p)){if(!independentNativePageGraph(base,basePage)){note('native-page-graph-held',p);return null;}nativePages.push(p);}
   }
   if(nativePages.length){const pages=await doc.copyPages(base,nativePages.map(p=>p-1));if(!live()||pages.length!==nativePages.length)return null;nativePages.forEach((p,i)=>copies.set(p,pages[i]));}
  }
  if(heldOriginalPages.length){const pages=await doc.copyPages(originalDoc,heldOriginalPages.map(p=>p-1));if(!live()||pages.length!==heldOriginalPages.length)return null;heldOriginalPages.forEach((p,i)=>{copies.set(p,pages[i]);nativePages.push(p);});nativePages.sort((a,b)=>a-b);}
  for(let ordinalIndex=1;ordinalIndex<=baseCount;ordinalIndex++){
   const f=byPage.get(ordinalIndex);if(!f){if(!live()||!copies.has(ordinalIndex))return null;doc.addPage(copies.get(ordinalIndex));continue;}
   const {page:ordinal,width:w,height:h,rotation:r,canvasWidth:pw,canvasHeight:ph,png,pngSHA}=f;
   if(!live(f)||ordinal!==ordinalIndex||!finite(w,1,14400)||!finite(h,1,14400)||![0,90,180,270].includes(r)||!Number.isSafeInteger(pw)||!Number.isSafeInteger(ph)||pw<1||ph<1||!Number.isSafeInteger(pw*ph*4)||!pngGeometry(png,pw,ph)||!exactDigest(pngSHA)||!Array.isArray(f.rows))return null;
   const imageBytes=png.slice();if(await H(imageBytes)!==pngSHA||!live(f))return null;
   const retainedSourceLiterals=originalDoc?readReviewedArchiveSourceLiterals({frame:f,sourcePage:originalDoc.getPage(ordinalIndex-1),sourceSHA,current:()=>live(f)}):[];
   retainedSourceLiteralCount+=retainedSourceLiterals.length;
   const captionSearchRows=originalDoc?selectCurrentCaptionSearchRows({frame:f,sourcePage:originalDoc.getPage(ordinalIndex-1),sourceSHA,current:()=>live(f),captured:isCapturedVisualDraftFrame(f),retainedSourceLiterals}):[];
   const rows=[...f.rows,...retainedSourceLiterals,...captionSearchRows].map(row=>sourceRow(row,pw,ph));if(rows.some(x=>!x)||new Set(rows.map(x=>x.rowId)).size!==rows.length)return null;
   const vw=r%180?h:w,vh=r%180?w:h,page=doc.addPage([w,h]);page.setRotation(degrees(r));
   const image=await doc.embedPng(imageBytes);if(!live(f))return null;
   const [dx,dy]=point(0,0,w,h,r);page.drawImage(image,{x:dx,y:dy,width:vw,height:vh,rotate:degrees(r)});
   let id=0;const commands=[];
   for(const row of rows){
    const [L,T,R,B]=row.box,displayX=L/pw*vw,displayY=(1-B/ph)*vh,displayW=(R-L)/pw*vw,displayH=(B-T)/ph*vh;
    const size=Math.max(.1,Math.min(14,displayH*.78)),baseline=displayY+Math.max(0,(displayH-size)*.5),units=[...row.text],length=units.length;
    if(!length||!finite(displayW,0.001,14400)||!finite(displayH,0.001,14400))return null;
    const step=displayW/length,scale=step/size*100;if(!finite(scale,.000001,100000))return null;
    for(let start=0;start<length;start+=120){
     const segment=units.slice(start,start+120).join(''),font=attachSearchFont(doc,page,segment,id++);if(!font)return null;
     const [x,y]=point(displayX+start*step,baseline,w,h,r);
     const m=matrix(r);commands.push('q BT '+font.key+' '+size.toFixed(6)+' Tf '+scale.toFixed(8)+' Tz 3 Tr '+m.join(' ')+' '+x.toFixed(6)+' '+y.toFixed(6)+' Tm <'+font.encoded+'> Tj ET Q\n');
    }
    selectableRows++;
   }
   if(commands.length){const ref=doc.context.register(doc.context.flateStream(ascii(commands.join(''))));page.node.addContentStream(ref);}
   if(!live(f)||await H(png)!==pngSHA||!live(f))return null;
  }
  // All independent output pages now exist. Local destinations can bind to
  // their corresponding new page references without copying a source page
  // graph or any original text into a replaced visual page.
  if(originalDoc)for(const [ordinal,f] of byPage){const links=copyVisualDraftSourceLinks({sourcePage:originalDoc.getPage(ordinal-1),targetPage:doc.getPage(ordinal-1),frame:f,current:()=>live(f),preparedPlan:linkPlans.get(ordinal)});if(!links){note('visual-source-link-copy-held',ordinal);return null;}sourceLinks.push(...links.map(x=>({page:ordinal,...x})));}
  const bytes=await doc.save({useObjectStreams:false});if(!live()||mixed&&await H(baseBytes)!==baseSHA||originalSource&&await H(originalBytes)!==sourceSHA||!live(null,true)||doc.getPageCount()!==baseCount)return null;
  return Object.freeze({bytes,visualDraft:true,saveVerified:false,selectableRows,...(retainedSourceLiteralCount?{retainedSourceLiteralCount}:{}),pageCount:baseCount,sourceSHA,...(originalSource?{sourceLinkCount:sourceLinks.length,sourceLinks:Object.freeze(sourceLinks)}:{}),...((mixed||heldOriginalPages.length)?{mixedVisualDraft:nativePages.length>0,nativePages:Object.freeze(nativePages),visualPages:Object.freeze(visualPages)}:{}),...(heldOriginalPages.length?{partialVisualDraft:true,heldOriginalPages:Object.freeze(heldOriginalPages),sourceLinkRefusals:Object.freeze(sourceLinkRefusals)}:{})});
 }catch{note('visual-composition-exception');return null;}
}

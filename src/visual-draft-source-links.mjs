// Visual PDF pages are not native editable PDF. Preserve authored URI and
// explicit internal destinations only with independently current rectangles.
// An internal link never copies the source page graph. No inferred destination.
import {PDFName,PDFDict,PDFArray,PDFRef,PDFNumber,PDFNull,PDFString,PDFHexString,PDFBool,PDFObjectCopier} from 'pdf-lib';
import UPNGModule from '@pdf-lib/upng';
import {exactSourceSHA256,exactSourceBytesSHA256} from './bounded-source-sha.mjs';
import reviewedArchiveLinkPlacements from './current-reviewed-archive-link-placements.json' with {type:'json'};
const UPNG=UPNGModule.default??UPNGModule,N=PDFName.of;
const rect=r=>Array.isArray(r)&&r.length===4&&r.every(Number.isFinite)&&r[0]<r[2]&&r[1]<r[3];
const same=(a,b)=>a?.length===b?.length&&a.every((v,i)=>v===b[i]),overlap=(a,b)=>a[0]<b[2]&&b[0]<a[2]&&a[1]<b[3]&&b[1]<a[3],contains=(a,b)=>a[0]<=b[0]&&a[1]<=b[1]&&a[2]>=b[2]&&a[3]>=b[3];
const approvedKeys=new Set(['Rect','Subtype','BS','A','Dest','F','H','StructParent','Border','Type','C','Contents','NM','P']);
const sourceId=r=>r instanceof PDFRef?r.objectNumber+'R'+(r.generationNumber?String(r.generationNumber):''):null;
function rawRect(d){const a=d.lookupMaybe(N('Rect'),PDFArray);if(a?.size()!==4)return null;const r=a.asArray().map(x=>x instanceof PDFNumber?x.asNumber():NaN);return r.every(Number.isFinite)?r:null;}
function readRect(d){const raw=rawRect(d);if(!raw)return null;const r=[Math.min(raw[0],raw[2]),Math.min(raw[1],raw[3]),Math.max(raw[0],raw[2]),Math.max(raw[1],raw[3])];return rect(r)?r:null;}
const number=v=>v instanceof PDFNumber, name=v=>v instanceof PDFName,text=v=>v instanceof PDFString||v instanceof PDFHexString, numericArray=v=>v instanceof PDFArray&&v.asArray().every(x=>number(x)||x instanceof PDFArray&&x.asArray().every(number));
// Only explicit local destination arrays are supported. No named destination,
 // external action or arbitrary object graph may be inferred or copied.
function readLocalDestination(d,doc){
 try{const action=d.lookupMaybe(N('A'),PDFDict),direct=d.get(N('Dest')),go=action?.get(N('S'))===N('GoTo');
 if(d.get(N('Subtype'))!==N('Link')||Boolean(direct)===Boolean(go)||action&&(!go||action.entries().length!==2||!action.has(N('D')))||!direct&&!go)return null;
 const a=direct?d.lookupMaybe(N('Dest'),PDFArray):action.lookupMaybe(N('D'),PDFArray),v=a?.asArray();if(!v||!(v[0] instanceof PDFRef)||!(v[1] instanceof PDFName))return null;
 const mode=v[1].decodeText(),args=v.slice(2),sizes={XYZ:3,Fit:0,FitB:0,FitH:1,FitV:1,FitBH:1,FitBV:1,FitR:4};
 if(!Object.hasOwn(sizes,mode)||args.length!==sizes[mode]||args.some(x=>x!==PDFNull&&(!(x instanceof PDFNumber)||!Number.isFinite(x.asNumber())))||mode==='FitR'&&args.some(x=>x===PDFNull))return null;
 const pages=doc.getPages(),hits=pages.map((p,i)=>p.ref.tag===v[0].tag?i:-1).filter(i=>i>=0);if(hits.length!==1)return null;
 const targetPage=pages[hits[0]],media=targetPage.getMediaBox(),crop=targetPage.getCropBox();
 return {representation:direct?'Dest':'GoTo',page:hits[0]+1,mode,args:args.map(x=>x===PDFNull?null:x.asNumber()),geometry:[media.x,media.y,media.width,media.height,crop.x,crop.y,crop.width,crop.height,targetPage.getRotation().angle]};
 }catch{return null;}
}
function encodeLocalDestination(item,targetPage){
 const doc=targetPage.doc,source=item.destination,dest=doc.getPages()[source.page-1];if(!dest)return null;
 const media=dest.getMediaBox(),crop=dest.getCropBox(),geometry=[media.x,media.y,media.width,media.height,crop.x,crop.y,crop.width,crop.height,dest.getRotation().angle];
 if(!same(geometry,source.geometry))return null;
 const a=doc.context.obj([dest.ref,N(source.mode),...source.args]);
 return source.representation==='Dest'?a:doc.context.obj({S:'GoTo',D:a});
}
function safeOriginalAnnotationFields(d,sourcePage){
 try{for(const [k,v] of d.entries()){const n=k.decodeText();
  if(n==='Rect'){if(!readRect(d))return false;continue;}
  if(n==='Dest'){if(!readLocalDestination(d,sourcePage.doc))return false;continue;}
  if(n==='A'){if(readLocalDestination(d,sourcePage.doc))continue;const a=d.lookupMaybe(k,PDFDict);if(!a||a.entries().some(([key,value])=>{const s=key.decodeText();return s==='S'?value!==N('URI'):s==='URI'?!text(value):s==='IsMap'?!(value instanceof PDFBool):true;}))return false;continue;}
  if(n==='P'){if(v!==sourcePage.ref)return false;continue;}
  if(n==='BS'){const bs=d.lookupMaybe(k,PDFDict);if(!bs||bs.entries().some(([key,val])=>{const s=key.decodeText();return s==='Type'||s==='S'?!name(val):s==='W'?!number(val):s==='D'?!numericArray(val):true;}))return false;continue;}
  if(n==='F'||n==='StructParent'){if(!number(v))return false;continue;}
  if(n==='Type'||n==='Subtype'||n==='H'){if(!name(v))return false;continue;}
  if(n==='Border'||n==='C'){if(!numericArray(v))return false;continue;}
  if(n==='Contents'||n==='NM'){if(!text(v))return false;continue;}
  return false;
 }return true;}catch{return false;}
}
function readUri(d){if(d.get(N('Subtype'))!==N('Link')||d.has(N('Dest'))||d.entries().some(([k])=>!approvedKeys.has(k.decodeText())))return null;const a=d.lookupMaybe(N('A'),PDFDict);if(a?.get(N('S'))!==N('URI')||a.entries().some(([k])=>!['S','URI','IsMap'].includes(k.decodeText())))return null;const x=a.lookup(N('URI'));const url=x instanceof PDFString||x instanceof PDFHexString?x.decodeText():null;return typeof url==='string'&&/^https?:\/\//iu.test(url)?url:null;}
function pixels(bytes,w,h){if(!(bytes instanceof Uint8Array))return null;const buffer=bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),decoded=UPNG.decode(buffer);if(decoded.width!==w||decoded.height!==h)return null;const frames=UPNG.toRGBA8(decoded);return frames.length===1?new Uint8Array(frames[0]):null;}
const toPixel=(r,f)=>[Math.floor(r[0]/f.width*f.canvasWidth),Math.floor((1-r[3]/f.height)*f.canvasHeight),Math.ceil(r[2]/f.width*f.canvasWidth),Math.ceil((1-r[1]/f.height)*f.canvasHeight)];
function pixelInfo(a,b,w,h,box){if(!rect(box)||box[0]<0||box[1]<0||box[2]>w||box[3]>h)return null;let changed=0,sourceInk=0,targetInk=0;for(let y=box[1];y<box[3];y++)for(let x=box[0];x<box[2];x++){const i=(y*w+x)*4;if(a[i]!==b[i]||a[i+1]!==b[i+1]||a[i+2]!==b[i+2]||a[i+3]!==b[i+3])changed++;if(a[i]!==255||a[i+1]!==255||a[i+2]!==255)sourceInk++;if(b[i]!==255||b[i+1]!==255||b[i+2]!==255)targetInk++;}return {changed,sourceInk,targetInk};}
// A verified authored underline has a continuous horizontal stroke, not
// merely any colored glyph in a rectangle. The interior excludes only the
// mathematically fractional edge pixels of the measured rectangle.
function continuousTargetStroke(a,b,f,r){
 const w=f.canvasWidth,h=f.canvasHeight,box=toPixel(r,f),l=Math.ceil(r[0]/f.width*w),rr=Math.floor(r[2]/f.width*w);if(rr<=l||l<0||rr>w)return false;
 for(let y=box[1];y<box[3];y++){let connected=true,changed=false;for(let x=l;x<rr;x++){const i=(y*w+x)*4;if(b[i]===255&&b[i+1]===255&&b[i+2]===255){connected=false;break;}if(a[i]!==b[i]||a[i+1]!==b[i+1]||a[i+2]!==b[i+2]||a[i+3]!==b[i+3])changed=true;}if(connected&&changed)return true;}
 return false;
}
function rowForCode(frame,code,box){const hits=frame.rows.filter(r=>typeof r.source==='string'&&typeof r.translation==='string'&&r.source.includes(code)&&r.translation.includes(code)&&r.boxes.some(b=>overlap(b,box)));return hits.length===1?hits[0]:null;}
// Independently reviewed exact archived link relocation. Source and target
// remain the actual same page/frame; no guessed destination or nearby text.
// Original object id, URI, rect, passive flags, exact visible whole row and
// independently measured source/target RGBA crop must all agree.
function exactCurrentArchiveLinkPlacement(frame,count){
 const matches=reviewedArchiveLinkPlacements.filter(r=>r.schema==='reviewed-current-exact-archive-link-placement-v1'&&r.sourceOnly===true&&r.paintAuthority===false&&r.saveAuthority===false&&r.edition===frame.sourceSHA&&r.page===frame.page&&r.beforeSHA===frame.originalPNGSHA&&r.afterSHA===frame.pngSHA&&same(r.geometry,[frame.width,frame.height,frame.canvasWidth,frame.canvasHeight,frame.rotation]));
 return matches.length===1&&matches[0].links.length===count&&new Set(matches[0].links.map(l=>l.sourceId)).size===count?matches[0]:null;
}
function rgbaCropSHA(p,w,h,box){
 if(!rect(box)||!box.every(Number.isSafeInteger)||box[0]<0||box[1]<0||box[2]>w||box[3]>h)return null;
 const [l,t,r,b]=box,ww=r-l,hh=b-t;if(!Number.isSafeInteger(ww*hh*4))return null;
 const bytes=new Uint8Array(ww*hh*4);for(let y=t;y<b;y++)bytes.set(p.subarray((y*w+l)*4,(y*w+r)*4),(y-t)*ww*4);
 return exactSourceBytesSHA256(bytes);
}
function readCurrentArchiveLinkTarget(record,{id,d,old,url,destination,frame,a,b,sourcePage,current}){
 try{
  if(!record||!current()||Boolean(url)===Boolean(destination)||d.has(N('AP'))||d.has(N('AA'))||d.has(N('Contents')))return null;
  const links=record.links.filter(r=>r.sourceId===id);if(links.length!==1)return null;const r=links[0];
  if((r.flags===null?d.has(N('F')):r.flags!==4||d.lookupMaybe(N('F'),PDFNumber)?.asNumber()!==r.flags)||(r.sourceRawRect!==undefined&&!same(r.sourceRawRect,rawRect(d)))||!same(r.sourceRect,old)||(destination?typeof r.uriSHA!=='undefined'||exactSourceSHA256(JSON.stringify(r.destination))!==r.destinationSHA||exactSourceSHA256(JSON.stringify(destination))!==r.destinationSHA:typeof r.destinationSHA!=='undefined'||exactSourceSHA256(url)!==r.uriSHA)||!same(toPixel(old,frame),r.sourcePixelBox))return null;
  // An original passive URI may intentionally have no visible owner. Only
  // the exact reviewed current archive can preserve that original rectangle.
  if(r.unchangedBlankPassiveURI===true){
   if(!url||destination||r.rowId!==undefined||r.sourceText!==undefined||r.targetText!==undefined||!same(r.sourcePixelBox,r.targetPixelBox)||r.sourceCropRGBASHA!==r.targetCropRGBASHA)return null;
   const info=pixelInfo(a,b,frame.canvasWidth,frame.canvasHeight,r.sourcePixelBox);
   return info&&info.changed===0&&info.sourceInk===0&&info.targetInk===0&&rgbaCropSHA(a,frame.canvasWidth,frame.canvasHeight,r.sourcePixelBox)===r.sourceCropRGBASHA&&rgbaCropSHA(b,frame.canvasWidth,frame.canvasHeight,r.targetPixelBox)===r.targetCropRGBASHA&&current()?old.slice():null;
  }
  const rows=frame.rows.filter(q=>q.rowId===r.rowId&&same(q.memberOrdinals,[r.rowId])&&exactSourceSHA256(q.source)===r.rowSourceSHA&&exactSourceSHA256(q.translation)===r.rowTargetSHA&&(r.wholeRow===true?destination&&r.sourceText===undefined&&r.targetText===undefined:typeof r.sourceText==='string'&&r.sourceText.length>0&&typeof r.targetText==='string'&&r.targetText.length>0&&q.source.split(r.sourceText).length===2&&q.translation.split(r.targetText).length===2)&&q.boxes.some(box=>contains(box,r.targetPixelBox)));
  if(rows.length!==1||rgbaCropSHA(a,frame.canvasWidth,frame.canvasHeight,r.sourcePixelBox)!==r.sourceCropRGBASHA||rgbaCropSHA(b,frame.canvasWidth,frame.canvasHeight,r.targetPixelBox)!==r.targetCropRGBASHA||!current())return null;
  const [l,t,rr,bb]=r.targetPixelBox,target=[l/frame.canvasWidth*frame.width,(1-bb/frame.canvasHeight)*frame.height,rr/frame.canvasWidth*frame.width,(1-t/frame.canvasHeight)*frame.height];
  const info=pixelInfo(a,b,frame.canvasWidth,frame.canvasHeight,r.targetPixelBox);
  return rect(target)&&info?.targetInk&&current()?target:null;
 }catch{return null;}
}
const preparedLinks=new WeakMap();
const sealLinkPlan=(out,sourcePage,frame,current)=>{const sealed=Object.freeze(out.map(x=>Object.freeze({...x,sourceRect:Object.freeze(x.sourceRect.slice()),targetRect:Object.freeze(x.targetRect.slice()),...(x.destination?{destination:Object.freeze({...x.destination,args:Object.freeze(x.destination.args.slice()),geometry:Object.freeze(x.destination.geometry.slice())})}:{})})));preparedLinks.set(sealed,{sourcePage,frame,current});return sealed;};
export function planVisualDraftSourceLinks({sourcePage,frame,current,onHeld}={}){
 const held=reason=>{try{onHeld?.(reason);}catch{}return null;};
 try{
  if(typeof current!=='function'||!current()||!sourcePage||!frame)return null;const annots=sourcePage.node.Annots();const moved=(frame.layout??[]).filter(r=>r.kind==='ordinary-linked-inline-product'&&r.state==='decoration-aligned'&&r.sourceLinkId!==undefined);
  if(!annots)return moved.length?null:sealLinkPlan([],sourcePage,frame,current);if(!(annots instanceof PDFArray))return null;if(!annots.size())return moved.length?null:sealLinkPlan([],sourcePage,frame,current);
  const {x,y,width,height}=sourcePage.getMediaBox(),crop=sourcePage.getCropBox(),w=frame.canvasWidth,h=frame.canvasHeight;
  if(frame.rotation!==0||sourcePage.getRotation().angle!==0||x!==0||y!==0||crop.x!==0||crop.y!==0||crop.width!==width||crop.height!==height||width!==frame.width||height!==frame.height)return null;
  const bounds=[0,0,width,height],a=pixels(frame.originalPNG,w,h),b=pixels(frame.png,w,h);if(!a||!b||!current())return null;
  const archivePlacement=exactCurrentArchiveLinkPlacement(frame,annots.size()),out=[],handled=new Set();for(const ref of annots.asArray()){
   const id=sourceId(ref),d=sourcePage.doc.context.lookupMaybe(ref,PDFDict),old=d&&readRect(d),url=d&&readUri(d),destination=d&&readLocalDestination(d,sourcePage.doc);if(!id||!old||!url&&!destination||!safeOriginalAnnotationFields(d,sourcePage)||!contains(bounds,old)||handled.has(id))return held('source-link-kind-or-destination-unconfirmed');if(!same(rawRect(d),old)&&!archivePlacement)return held('source-link-reversed-rectangle-unconfirmed');handled.add(id);
   const candidates=moved.filter(q=>q.sourceLinkId===id);let target=old;
   if(candidates.length){if(destination)return held('internal-link-target-placement-unconfirmed');if(candidates.length!==1)return null;const q=candidates[0],code=q.source;
    if(q.previewOnly!==true||q.saveVerified!==false||typeof code!=='string'||code!==q.translation||!same(q.sourceLinkBox,old)||q.sourceLinkUrl!==url||!rect(q.targetLinkBox)||!rect(q.targetUnderlineBox)||!contains(bounds,q.targetLinkBox)||!contains(q.targetLinkBox,q.targetUnderlineBox)||!rowForCode(frame,code,toPixel(q.targetLinkBox,frame)))return null;
    const ink=pixelInfo(a,b,w,h,toPixel(q.targetUnderlineBox,frame));if(!ink?.targetInk||!ink.changed||!continuousTargetStroke(a,b,frame,q.targetUnderlineBox))return null;target=q.targetLinkBox;
   }else{
    const pinned=archivePlacement?readCurrentArchiveLinkTarget(archivePlacement,{id,d,old,url,destination,frame,a,b,sourcePage,current}):null;
    if(pinned)target=pinned;
    else{if(archivePlacement)return held('reviewed-archive-link-target-unconfirmed');const info=pixelInfo(a,b,w,h,toPixel(old,frame));if(!info?.sourceInk||info.changed!==0)return destination?held('internal-link-target-placement-unconfirmed'):held('source-link-target-placement-unconfirmed');}
   }
   if(out.some(l=>overlap(l.targetRect,target)))return null;out.push({sourceId:id,sourceRect:old.slice(),targetRect:target.slice(),...(destination?{destination}: {url}),dict:d});
  }
  if(moved.some(q=>!handled.has(q.sourceLinkId))||!current())return null;return sealLinkPlan(out,sourcePage,frame,current);
 }catch{return null;}
}
export function copyVisualDraftSourceLinks({sourcePage,targetPage,frame,current,preparedPlan}={}){
 try{
  const issued=preparedLinks.get(preparedPlan);const plan=preparedPlan===undefined?planVisualDraftSourceLinks({sourcePage,frame,current}):issued?.sourcePage===sourcePage&&issued.frame===frame&&issued.current()&&current()?preparedPlan:null;if(!plan)return null;if(!plan.length)return [];
  const copier=PDFObjectCopier.for(sourcePage.doc.context,targetPage.doc.context),context=targetPage.doc.context,refs=[];
  for(const item of plan){const d=context.obj({});for(const [k,v]of item.dict.entries()){
    const name=k.decodeText();if(name==='Rect'||name==='StructParent')continue; // visual page has no inherited tagged-structure tree
    if(item.destination&&(name==='A'||name==='Dest')){const linked=encodeLocalDestination(item,targetPage);if(!linked)return null;d.set(k,linked);}else d.set(k,name==='P'?targetPage.ref:copier.copy(v));
   }
   d.set(N('Rect'),context.obj(item.targetRect));if(item.destination?JSON.stringify(readLocalDestination(d,targetPage.doc))!==JSON.stringify(item.destination):readUri(d)!==item.url)return null;if(!same(readRect(d),item.targetRect))return null;refs.push(context.register(d));
  }
  const existing=targetPage.node.Annots();if(!current()||existing&&(!(existing instanceof PDFArray)||existing.size()!==0))return null;targetPage.node.set(N('Annots'),context.obj(refs));
  return plan.map(({sourceId,sourceRect,targetRect,url,destination})=>({sourceId,sourceRect,targetRect,...(destination?{destination}: {url})}));
 }catch{return null;}
}

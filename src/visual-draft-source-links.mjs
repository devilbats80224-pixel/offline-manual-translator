// Visual PDF pages are not native editable PDF. Preserve only authored URI
// annotations whose exact original rectangle or measured relocated visible
// code is independently current. No inferred destination or network access.
import {PDFName,PDFDict,PDFArray,PDFRef,PDFNumber,PDFString,PDFHexString,PDFBool,PDFObjectCopier} from 'pdf-lib';
import UPNGModule from '@pdf-lib/upng';
const UPNG=UPNGModule.default??UPNGModule,N=PDFName.of;
const rect=r=>Array.isArray(r)&&r.length===4&&r.every(Number.isFinite)&&r[0]<r[2]&&r[1]<r[3];
const same=(a,b)=>a?.length===b?.length&&a.every((v,i)=>v===b[i]),overlap=(a,b)=>a[0]<b[2]&&b[0]<a[2]&&a[1]<b[3]&&b[1]<a[3],contains=(a,b)=>a[0]<=b[0]&&a[1]<=b[1]&&a[2]>=b[2]&&a[3]>=b[3];
const approvedKeys=new Set(['Rect','Subtype','BS','A','F','H','StructParent','Border','Type','C','Contents','NM','P']);
const sourceId=r=>r instanceof PDFRef?r.objectNumber+'R'+(r.generationNumber?String(r.generationNumber):''):null;
function readRect(d){const a=d.lookupMaybe(N('Rect'),PDFArray);if(a?.size()!==4)return null;const r=a.asArray().map(x=>x instanceof PDFNumber?x.asNumber():NaN);return rect(r)?r:null;}
const number=v=>v instanceof PDFNumber, name=v=>v instanceof PDFName,text=v=>v instanceof PDFString||v instanceof PDFHexString, numericArray=v=>v instanceof PDFArray&&v.asArray().every(x=>number(x)||x instanceof PDFArray&&x.asArray().every(number));
function safeOriginalAnnotationFields(d,sourcePage){
 try{for(const [k,v] of d.entries()){const n=k.decodeText();
  if(n==='Rect'){if(!readRect(d))return false;continue;}
  if(n==='A'){const a=d.lookupMaybe(k,PDFDict);if(!a||a.entries().some(([key,value])=>{const s=key.decodeText();return s==='S'?value!==N('URI'):s==='URI'?!text(value):s==='IsMap'?!(value instanceof PDFBool):true;}))return false;continue;}
  if(n==='P'){if(v!==sourcePage.ref)return false;continue;}
  if(n==='BS'){const bs=d.lookupMaybe(k,PDFDict);if(!bs||bs.entries().some(([key,val])=>{const s=key.decodeText();return s==='Type'||s==='S'?!name(val):s==='W'?!number(val):s==='D'?!numericArray(val):true;}))return false;continue;}
  if(n==='F'||n==='StructParent'){if(!number(v))return false;continue;}
  if(n==='Type'||n==='Subtype'||n==='H'){if(!name(v))return false;continue;}
  if(n==='Border'||n==='C'){if(!numericArray(v))return false;continue;}
  if(n==='Contents'||n==='NM'){if(!text(v))return false;continue;}
  return false;
 }return true;}catch{return false;}
}
function readUri(d){if(d.get(N('Subtype'))!==N('Link')||d.entries().some(([k])=>!approvedKeys.has(k.decodeText())))return null;const a=d.lookupMaybe(N('A'),PDFDict);if(a?.get(N('S'))!==N('URI')||a.entries().some(([k])=>!['S','URI','IsMap'].includes(k.decodeText())))return null;const x=a.lookup(N('URI'));const url=x instanceof PDFString||x instanceof PDFHexString?x.decodeText():null;return typeof url==='string'&&/^https?:\/\//iu.test(url)?url:null;}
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
const preparedLinks=new WeakMap();
const sealLinkPlan=(out,sourcePage,frame,current)=>{const sealed=Object.freeze(out.map(x=>Object.freeze({...x,sourceRect:Object.freeze(x.sourceRect.slice()),targetRect:Object.freeze(x.targetRect.slice())})));preparedLinks.set(sealed,{sourcePage,frame,current});return sealed;};
export function planVisualDraftSourceLinks({sourcePage,frame,current}={}){
 try{
  if(typeof current!=='function'||!current()||!sourcePage||!frame)return null;const annots=sourcePage.node.Annots();const moved=(frame.layout??[]).filter(r=>r.kind==='ordinary-linked-inline-product'&&r.state==='decoration-aligned'&&r.sourceLinkId!==undefined);
  if(!annots)return moved.length?null:sealLinkPlan([],sourcePage,frame,current);if(!(annots instanceof PDFArray))return null;if(!annots.size())return moved.length?null:sealLinkPlan([],sourcePage,frame,current);
  const {x,y,width,height}=sourcePage.getMediaBox(),crop=sourcePage.getCropBox(),w=frame.canvasWidth,h=frame.canvasHeight;
  if(frame.rotation!==0||sourcePage.getRotation().angle!==0||x!==0||y!==0||crop.x!==0||crop.y!==0||crop.width!==width||crop.height!==height||width!==frame.width||height!==frame.height)return null;
  const bounds=[0,0,width,height],a=pixels(frame.originalPNG,w,h),b=pixels(frame.png,w,h);if(!a||!b||!current())return null;
  const out=[],handled=new Set();for(const ref of annots.asArray()){
   const id=sourceId(ref),d=sourcePage.doc.context.lookupMaybe(ref,PDFDict),old=d&&readRect(d),url=d&&readUri(d);if(!id||!old||!url||!safeOriginalAnnotationFields(d,sourcePage)||!contains(bounds,old)||handled.has(id))return null;handled.add(id);
   const candidates=moved.filter(q=>q.sourceLinkId===id);let target=old;
   if(candidates.length){if(candidates.length!==1)return null;const q=candidates[0],code=q.source;
    if(q.previewOnly!==true||q.saveVerified!==false||typeof code!=='string'||code!==q.translation||!same(q.sourceLinkBox,old)||q.sourceLinkUrl!==url||!rect(q.targetLinkBox)||!rect(q.targetUnderlineBox)||!contains(bounds,q.targetLinkBox)||!contains(q.targetLinkBox,q.targetUnderlineBox)||!rowForCode(frame,code,toPixel(q.targetLinkBox,frame)))return null;
    const ink=pixelInfo(a,b,w,h,toPixel(q.targetUnderlineBox,frame));if(!ink?.targetInk||!ink.changed||!continuousTargetStroke(a,b,frame,q.targetUnderlineBox))return null;target=q.targetLinkBox;
   }else{const info=pixelInfo(a,b,w,h,toPixel(old,frame));if(!info?.sourceInk||info.changed!==0)return null;}
   if(out.some(l=>overlap(l.targetRect,target)))return null;out.push({sourceId:id,sourceRect:old.slice(),targetRect:target.slice(),url,dict:d});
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
    d.set(k,name==='P'?targetPage.ref:copier.copy(v));
   }
   d.set(N('Rect'),context.obj(item.targetRect));if(readUri(d)!==item.url||!same(readRect(d),item.targetRect))return null;refs.push(context.register(d));
  }
  const existing=targetPage.node.Annots();if(!current()||existing&&(!(existing instanceof PDFArray)||existing.size()!==0))return null;targetPage.node.set(N('Annots'),context.obj(refs));
  return plan.map(({sourceId,sourceRect,targetRect,url})=>({sourceId,sourceRect,targetRect,url}));
 }catch{return null;}
}

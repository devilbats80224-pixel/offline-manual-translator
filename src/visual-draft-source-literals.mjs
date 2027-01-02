// Static independently observed unchanged source literals. The composer has
// already verified the original PDF and both exact current frame byte digests.
// Reuse that custody rather than reopening, OCR-ing or rendering on Save.
import records from './current-reviewed-archive-source-literals.json' with {type:'json'};
import {exactSourceSHA256} from './bounded-source-sha.mjs';
const hex=s=>typeof s==='string'&&/^[0-9a-f]{64}$/u.test(s);
const same=(a,b)=>Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&a.every((x,i)=>x===b[i]);
const rect=x=>Array.isArray(x)&&x.length===4&&x.every(Number.isFinite)&&x[0]<x[2]&&x[1]<x[3];
const intersects=(a,b)=>a[0]<b[2]&&b[0]<a[2]&&a[1]<b[3]&&b[1]<a[3];
const toPixel=(r,f)=>[Math.floor(r[0]/f.width*f.canvasWidth),Math.floor((1-r[3]/f.height)*f.canvasHeight),Math.ceil(r[2]/f.width*f.canvasWidth),Math.ceil((1-r[1]/f.height)*f.canvasHeight)];
// A static source receipt is qualified only on the same exact original page,
// the same privately mounted before/after frame and its original glyph crop.
// No generic inferred page numbers or hidden copy of original prose.
export function selectReviewedArchiveSourceLiterals({frame,sourcePage,sourceSHA,current,pins}={}){
 try{
  if(typeof current!=='function'||current()!==true||!frame||!sourcePage||!hex(sourceSHA)||sourceSHA!==frame.sourceSHA||!hex(frame.originalPNGSHA)||!hex(frame.pngSHA)||frame.rotation!==0||!Array.isArray(frame.rows)||!Array.isArray(pins))return [];
  const media=sourcePage.getMediaBox(),crop=sourcePage.getCropBox(),geometry=[frame.width,frame.height,frame.canvasWidth,frame.canvasHeight,frame.rotation];
  if(sourcePage.getRotation().angle!==0||media.x!==0||media.y!==0||crop.x!==0||crop.y!==0||media.width!==frame.width||media.height!==frame.height||crop.width!==frame.width||crop.height!==frame.height)return [];
  const match=pins.filter(r=>r.schema==='reviewed-current-exact-archive-source-literal-v1'&&r.edition===sourceSHA&&r.page===frame.page&&r.beforeSHA===frame.originalPNGSHA&&r.afterSHA===frame.pngSHA&&same(r.geometry,geometry)&&r.sourceOnly===true&&r.paintAuthority===false&&r.saveAuthority===false&&r.documentPageCount===sourcePage.doc.getPageCount()&&Number.isSafeInteger(frame.page)&&frame.page>0&&sourcePage.doc.getPage(frame.page-1)===sourcePage);
  if(match.length!==1||!Array.isArray(match[0].literals)||!match[0].literals.length)return [];
  const out=[],ids=new Set();
  for(const r of match[0].literals){
   if(!Number.isSafeInteger(r.sourceItemOrdinal)||r.sourceItemOrdinal<0||!hex(r.sourceItemSHA)||r.sourceItemSHA!==exactSourceSHA256(JSON.stringify([r.sourceItemOrdinal,r.sourceText,r.sourceRect]))||!/^\d+$/u.test(r.sourceText??'')||!rect(r.sourceRect)||r.sourceRect[0]<0||r.sourceRect[1]<0||r.sourceRect[2]>frame.width||r.sourceRect[3]>frame.height||
     !same(r.pixelBox,toPixel(r.sourceRect,frame))||!hex(r.sourceCropRGBASHA)||r.sourceCropRGBASHA!==r.targetCropRGBASHA||r.changedPixels!==0||!Number.isSafeInteger(r.sourceInk)||r.sourceInk<=0||r.targetInk!==r.sourceInk)return [];
   if(!rect(r.pixelBox)||r.pixelBox.some(x=>!Number.isSafeInteger(x))||r.pixelBox[0]<0||r.pixelBox[1]<0||r.pixelBox[2]>frame.canvasWidth||r.pixelBox[3]>frame.canvasHeight||r.sourceInk>(r.pixelBox[2]-r.pixelBox[0])*(r.pixelBox[3]-r.pixelBox[1]))return [];
   const rowId='retained-literal:'+r.sourceItemOrdinal;
   if(ids.has(rowId)||frame.rows.some(q=>q.rowId===rowId||q.boxes?.some(b=>intersects(b,r.pixelBox)))||out.some(x=>intersects(x.boxes[0],r.pixelBox)))return [];
   ids.add(rowId);out.push(Object.freeze({rowId,source:r.sourceText,translation:r.sourceText,boxes:Object.freeze([Object.freeze(r.pixelBox.slice())])}));
  }
  return current()===true?Object.freeze(out):[];
 }catch{return [];}
}
export function readReviewedArchiveSourceLiterals(args){return selectReviewedArchiveSourceLiterals({...args,pins:records});}

// Raw direct image and graphics state role for retained raster labels.
// These facts are explicitly NOT neutral. The original resource graph,
// native source omission, and actual original/clean/target optical masks
// remain separate mandatory gates. No source image may be repainted.
import {PDFArray,PDFBool,PDFDict,PDFName,PDFNumber,PDFRawStream,PDFRef} from 'pdf-lib';
const N=PDFName.of,s=x=>x?.toString?.(),keys=o=>o.keys().map(s),num=x=>x instanceof PDFNumber?x.asNumber():null;
const token=(d,k)=>s(d.get(N(k))),bool=x=>x===PDFBool.True||x===PDFBool.False;
function colorSpace(doc,d,mask){
 const c=d.get(N('ColorSpace')),name=s(c);
 if(name==='/DeviceGray')return mask?'gray-mask':'gray';
 if(mask)return null;
 if(name==='/DeviceRGB')return 'rgb';
 if(!(c instanceof PDFArray)||c.size()!==2||s(c.get(0))!=='/ICCBased'||!(c.get(1) instanceof PDFRef))return null;
 const p=doc.context.lookup(c.get(1)),n=p instanceof PDFRawStream?num(p.dict.get(N('N'))):null;
 return (n===1||n===3)&&token(p.dict,'Alternate')===(n===1?'/DeviceGray':'/DeviceRGB')?'icc':null;
}
function shape(doc,img,mask=false){
 if(!(img instanceof PDFRawStream))return null;
 const d=img.dict,allowed=['/BitsPerComponent','/ColorSpace','/Filter','/Height','/Length','/Subtype','/Type','/Width','/Interpolate',...(mask?['/Matte']:['/SMask'])];
 if(keys(d).some(k=>!allowed.includes(k))||token(d,'Type')!=='/XObject'||token(d,'Subtype')!=='/Image'||num(d.get(N('BitsPerComponent')))!==8||!colorSpace(doc,d,mask))return null;
 const width=num(d.get(N('Width'))),height=num(d.get(N('Height'))),length=num(d.get(N('Length'))),filter=token(d,'Filter');
 if(!Number.isSafeInteger(width)||!Number.isSafeInteger(height)||width<1||height<1||width>8192||height>8192||width*height>8*1024*1024||!Number.isSafeInteger(length)||length<1||length>512*1024||img.getContents().length!==length||!(mask?['/FlateDecode']:['/FlateDecode','/DCTDecode']).includes(filter)||d.has(N('Interpolate'))&&!bool(d.get(N('Interpolate'))))return null;
 if(mask&&d.has(N('Matte'))){const a=d.get(N('Matte'));if(!(a instanceof PDFArray)||![1,3].includes(a.size())||a.asArray().some(x=>!Number.isFinite(num(x))||num(x)<0||num(x)>1))return null;}
 return {width,height,filter};
}
export function readRetainedRasterLabelImage(doc,ref){
 try{if(!(ref instanceof PDFRef))return null;const img=doc.context.lookup(ref),base=shape(doc,img);if(!base)return null;
  const mask=img.dict.get(N('SMask'));if(mask!==undefined){
   if(!(mask instanceof PDFRef)||s(mask)===s(ref))return null;
   const a=shape(doc,doc.context.lookup(mask),true);
   if(!a||a.width!==base.width||a.height!==base.height)return null;
  }
  return Object.freeze({kind:'retained-direct-image',softMask:mask!==undefined,sourceOnly:true,paintAuthority:false});
 }catch{return null;}
}
export function readRetainedRasterLabelState(doc,ref){
 try{if(!(ref instanceof PDFRef))return null;const d=doc.context.lookup(ref);
  if(!(d instanceof PDFDict)||token(d,'Type')!=='/ExtGState'||token(d,'BM')!=='/Normal'||keys(d).some(k=>!['/Type','/BM','/CA','/ca','/SMask','/AIS','/OP','/op','/OPM','/SA','/SM'].includes(k)))return null;
  if(d.has(N('SMask'))&&token(d,'SMask')!=='/None'||['AIS','OP','op'].some(k=>d.has(N(k))&&d.get(N(k))!==PDFBool.False)||d.has(N('SA'))&&!bool(d.get(N('SA'))))return null;
  if(['CA','ca','SM'].some(k=>{if(!d.has(N(k)))return false;const v=num(d.get(N(k)));return !Number.isFinite(v)||v<0||v>1;})||d.has(N('OPM'))&&![0,1].includes(num(d.get(N('OPM')))))return null;
  return Object.freeze({kind:'retained-normal-graphics-state',sourceOnly:true,paintAuthority:false});
 }catch{return null;}
}

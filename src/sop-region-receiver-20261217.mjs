import {regionPng,layeredRegionPng} from './sop-region-translated-tile-20261217.mjs';

// Private MessagePort only, after existing nonce handshake. No peer-provided source.
export function createRegionReceiver({id,pageCount,jobIsCurrent,verifiedCrop,openOCR,translate,issues}){
 let active=false;
 return async message=>{
  if(!message||typeof message!=='object'||Object.keys(message).sort().join()!=='id,page,rect,request,type'||
     message.type!=='sop:region-render:v1'||message.id!==id||
     typeof message.request!=='string'||!/^[A-Za-z0-9-]{1,64}$/u.test(message.request)||
     !Number.isSafeInteger(message.page)||message.page<1||message.page>pageCount())return null;
  const r=message.rect;
  if(!r||Object.keys(r).length!==4||!['x','y','w','h'].every(k=>Number.isFinite(r[k]))||
     r.x<0||r.y<0||r.w<=0||r.h<=0||r.x+r.w>1||r.y+r.h>1)return null;
  const fixed={type:'sop:region-render-result:v1',id,request:message.request,page:message.page,rect:{...r}};
  const deny=reason=>({...fixed,state:'source-preserved',reason});
  if(active||!jobIsCurrent())return deny('not-ready');
  active=true;
  let crop,ocr,stage='crop';
  try{
   const bound=await verifiedCrop(fixed.page,fixed.rect);
   crop=bound?.canvas;
   if(!crop||typeof bound.nativeText!=='string'||(bound.graphicsAbsent!==true&&!bound.layers)||
      !Number.isSafeInteger(crop.width)||crop.width<1||!Number.isSafeInteger(crop.height)||crop.height<1||!Number.isSafeInteger(crop.width*crop.height*4))return deny('unverified-native-region');
   stage='ocr-init';
   ocr=await openOCR();
   stage='ocr-recognize';
   const lines=await ocr.recognize(crop,7);
   if(!Array.isArray(lines)||lines.length!==1||lines[0].confidence<90||typeof lines[0].text!=='string')
    return deny('ocr-not-single-clear-line');
   const source=lines[0].text.trim();
   const key=t=>t.trim().normalize('NFKC').replace(/\s+/gu,' ');
   if(key(source)!==key(bound.nativeText))return deny('native-ocr-disagree');
   stage='translation';
   const ans=await translate(source);
   if(!ans||ans.review||typeof ans.translation!=='string'||issues(source,ans.translation).length)
    return deny('unverified-translation');
   if(!jobIsCurrent())return deny('stale-document');
   stage='composite';
   const tile=bound.layers?await layeredRegionPng(crop,ans.translation,bound.layers):
     await regionPng(crop.getContext('2d').getImageData(0,0,crop.width,crop.height),source,ans.translation,
      {nativeText:bound.nativeText,lines,translationVerified:true});
   return tile&&jobIsCurrent()?{...fixed,state:'verified-region-render',tile}:deny('unsafe-render');
  }catch(e){return deny(stage+'-failed-'+(['TypeError','ReferenceError','AbortError','SecurityError','NotFoundError','Error'].includes(e?.name)?e.name:'other'));}
  finally{try{if(ocr)await ocr.close();}catch{} if(crop)crop.width=crop.height=0;active=false;}
 };
}

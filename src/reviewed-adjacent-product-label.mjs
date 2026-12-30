// Source-only actual visual product heading relation. Keep the plastic bag,
// blue printed bands and all small unreadable lot/part text unchanged.
import {readAdjacentRawImageIdentity} from './reviewed-adjacent-wordmark.mjs';
const rows=Object.freeze([
 Object.freeze({source:'MiraWIPE Wiper',translation:'MiraWIPE 高纖無塵布',ink:'#141414'}),
 Object.freeze({source:'UltraSOLV® Sponge',translation:'UltraSOLV® 無塵清潔海綿',ink:'#141414'}),
 Object.freeze({source:'UltraSOLV ScrubPAD',translation:'UltraSOLV ScrubPAD 研磨墊',ink:'#141414'})
]);
const products=Object.freeze([Object.freeze({width:546,height:357,rawSHA:'a235216813dbc22647c46865f40d1bbb23a74121d6f3256370525d7669d55f9a',key:'rgba:546x357:520c2047d62d62e257f309d957d75a7a455ad398ef86911e3190a6750a615e30',old:Object.freeze(['MiraWIPE','UltraSOLV® Sponge','UltraSOLV ScrubPAD']),rows})]);
export const adjacentProductLabelDimensions=(w,h)=>products.some(p=>p.width===w&&p.height===h);
export const adjacentProductLabelReading=key=>products.find(p=>p.key===key)??null;
export async function bindAdjacentProductLabelArtwork(args={}){
 try{
  const {placement,current}=args;
  if(!adjacentProductLabelDimensions(placement?.width,placement?.height)||!current?.())return null;
  const proof=await readAdjacentRawImageIdentity(args),product=products.find(p=>p.rawSHA===proof?.assetSHA&&p.width===proof.width&&p.height===proof.height);
  if(!product||!current())return null;
  return Object.freeze({anchor:proof.anchor,rows:product.rows,current:()=>current()===true,sourceOnly:true,paintAuthority:false,saveAuthority:false});
 }catch{return null;}
}

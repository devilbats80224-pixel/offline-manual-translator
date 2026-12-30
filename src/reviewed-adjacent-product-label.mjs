// Source-only actual visual product heading relation. Keep the plastic bag,
// blue printed bands and all small unreadable lot/part text unchanged.
import {readAdjacentRawImageIdentity} from './reviewed-adjacent-wordmark.mjs';
const rows=Object.freeze([
 Object.freeze({source:'MiraWIPE Wiper',translation:'MiraWIPE 高纖無塵布',ink:'#141414'}),
 Object.freeze({source:'UltraSOLV® Sponge',translation:'UltraSOLV® 無塵清潔海綿',ink:'#141414'}),
 Object.freeze({source:'UltraSOLV ScrubPAD',translation:'UltraSOLV ScrubPAD 研磨墊',ink:'#141414'})
]);
const products=Object.freeze([Object.freeze({width:546,height:357,rawSHA:'a235216813dbc22647c46865f40d1bbb23a74121d6f3256370525d7669d55f9a',key:'rgba:546x357:520c2047d62d62e257f309d957d75a7a455ad398ef86911e3190a6750a615e30',old:Object.freeze(['MiraWIPE','UltraSOLV® Sponge','UltraSOLV ScrubPAD']),rows}),
 // Source-only actual I0861 (reviewed original raster): all three blue
 // product headings are independently readable, but small other printing
 // remains unreadable. The archived OCR had no product heading rows.
 Object.freeze({width:404,height:285,rawSHA:'0db3d2d3e6b0bac8af62abf9bcf7256d1d3991c559b8d0a0b2e344ea194cbec8',key:'rgba:404x285:4ab25535711c05b42da8ea2ce740ee32871575e0cf920962be235a77b040358b',old:Object.freeze([]),appendObserved:true,rows})]);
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

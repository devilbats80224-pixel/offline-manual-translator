// Source-only actual visual product heading relation. Keep the plastic bag,
// blue printed bands and all small unreadable lot/part text unchanged.
import {readAdjacentRawImageIdentity} from './reviewed-adjacent-wordmark.mjs';
const rows=Object.freeze([
 Object.freeze({source:'MiraWIPE Wiper',translation:'MiraWIPE 高纖無塵布',ink:'#141414'}),
 Object.freeze({source:'UltraSOLV® Sponge',translation:'UltraSOLV® 無塵清潔海綿',ink:'#141414'}),
 Object.freeze({source:'UltraSOLV ScrubPAD',translation:'UltraSOLV ScrubPAD 研磨墊',ink:'#141414'})
]);
const products=Object.freeze([
 // I0010: exact original package (xref 675). The independently readable
 // headings already have two separate current translated rows. Do not add
 // a second UltraSOLV/ScrubPAD row, nor claim the partly obscured Mira print.
 Object.freeze({width:451,height:424,rawSHA:'c95bba6fb0a9c3a358d0e739ecccc2285a0c724375ed95a6c088156d8d41c3d8',key:'rgba:451x424:ea9b932d7a11bc71208905422cc74308120965fe3968a79678f7bb484c7aef59',retainExistingOnly:true,rows:Object.freeze([
  Object.freeze({source:'ScrubPAD',translation:'ScrubPAD 研磨墊',ink:'#141414'}),
  Object.freeze({source:'DGAS Kit',translation:'DGAS Kit（套件）',ink:'#141414'})
 ])}),Object.freeze({width:546,height:357,rawSHA:'a235216813dbc22647c46865f40d1bbb23a74121d6f3256370525d7669d55f9a',key:'rgba:546x357:520c2047d62d62e257f309d957d75a7a455ad398ef86911e3190a6750a615e30',old:Object.freeze(['MiraWIPE','UltraSOLV® Sponge','UltraSOLV ScrubPAD']),rows}),
 // Source-only actual I0861 (reviewed original raster): all three blue
 // product headings are independently readable, but small other printing
 // remains unreadable. The archived OCR had no product heading rows.
 Object.freeze({width:404,height:285,rawSHA:'0db3d2d3e6b0bac8af62abf9bcf7256d1d3991c559b8d0a0b2e344ea194cbec8',key:'rgba:404x285:4ab25535711c05b42da8ea2ce740ee32871575e0cf920962be235a77b040358b',old:Object.freeze([]),appendObserved:true,rows}),
 // Three separately inspected original photographs. Only the visible headings
 // are asserted; the unreadable package print remains source-unknown.
 Object.freeze({width:308,height:290,rawSHA:'3b6642b13ec6da7b42491889dd910263deb44c1335288a7e1ff64e941bda7422',key:'rgba:308x290:c5a8daa80fe0ee4ee5db30b7a672e9e30352d0a609324c8c3595d6541ffe5a05',appendObserved:true,rows:Object.freeze([
 Object.freeze({source:'DGAS Kit',translation:'DGAS 套件',ink:'#141414'}),rows[2]])}),
 Object.freeze({width:272,height:258,rawSHA:'cc57a9451df8aa2b80bba6995c8e869fbe908b7de107ba26bbd6b83dea3807fd',key:'rgba:272x258:a8ff653fe2c479568e61a1e71d671dd1d969f1f0d6c0d39b1ce898f016003129',appendObserved:true,rows:Object.freeze([rows[0],Object.freeze({source:'UltraSOLV Sponge',translation:'UltraSOLV 無塵清潔海綿',ink:'#141414'}),rows[2]])}),
 Object.freeze({width:521,height:484,rawSHA:'82dd8a998fb38a6a4d13a4e513a386245b423923ceea47e378cdc232ddee3f0a',key:'rgba:521x484:be112193c560f3db3dde708fb462b9e6c6eae28ad8843a2dbbfc7807f556657d',appendObserved:true,emptyPrior:true,rows:Object.freeze([Object.freeze({source:'FoamTIP Swab',translation:'FoamTIP 泡棉棉棒',ink:'#141414'})])})]);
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

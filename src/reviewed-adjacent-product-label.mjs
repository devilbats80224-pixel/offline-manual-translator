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
 Object.freeze({width:521,height:484,rawSHA:'82dd8a998fb38a6a4d13a4e513a386245b423923ceea47e378cdc232ddee3f0a',key:'rgba:521x484:be112193c560f3db3dde708fb462b9e6c6eae28ad8843a2dbbfc7807f556657d',appendObserved:true,emptyPrior:true,rows:Object.freeze([Object.freeze({source:'FoamTIP Swab',translation:'FoamTIP 泡棉棉棒',ink:'#141414'})])}),
 // I0893: existing noncontiguous exact old headings (0,1,7), with the
 // ScrubPAD product identity missing only in the previous Chinese target.
 Object.freeze({width:640,height:480,rawSHA:'5c083271673de0fe88b9f9834b3e9f65992a7d9c7829a8dbaf4a3987e014602f',key:'rgba:640x480:3521daf7ee95067e339d6cf275c2c8815500ec3be5711a97d109d9b77c7290e1',existingTargets:Object.freeze(['MiraWIPE 高纖無塵布','UltraSOLV 無塵清潔海綿','UltraSOLV 研磨墊']),rows:Object.freeze([rows[0],Object.freeze({source:'UltraSOLV Sponge',translation:'UltraSOLV 無塵清潔海綿',ink:'#141414'}),rows[2]])}),
 // I0906: visible original plural headings; separate ambiguous photo and
 // all unreadable fine print remain explicitly unknown.
 Object.freeze({width:535,height:405,rawSHA:'6bcc405e176053da0db21718f3187eff2ca3ef1e4f88a856417c1f50600497db',key:'rgba:535x405:0f0bda51c542585a2fa604895e6eb6fba71c3059dcfeca88aae2308dbaaa35cd',appendObserved:true,rows:Object.freeze([
 Object.freeze({source:'UltraSOLV Wipers',translation:'UltraSOLV 無塵泡棉擦拭片',ink:'#141414'}),Object.freeze({source:'MiraWIPE Wipers',translation:'MiraWIPE 高纖無塵布',ink:'#141414'}),Object.freeze({source:'UltraSOLV Sponge',translation:'UltraSOLV 無塵清潔海綿',ink:'#141414'})])}),
 // I0812: only the printed word Wiper is independently readable.
 Object.freeze({width:622,height:484,rawSHA:'93d171738df2853c86b62c198c94bd10dc72e6d0ff0261a37a251123960b9df1',key:'rgba:622x484:94ee4899ade550c37fc4275b9d7f1c731c1346bd533ce2eca8520c075ed215a4',appendObserved:true,emptyPrior:true,rows:Object.freeze([Object.freeze({source:'Wiper',translation:'擦拭布',ink:'#141414'})])})]);
const exactCurrentRows=(p,reading)=>!!reading&&Array.isArray(reading.lines)&&Array.isArray(reading.result)&&Array.isArray(reading.unresolved)&&p.rows.every(r=>reading.lines.filter(x=>x===r.source).length===1&&reading.result[reading.lines.indexOf(r.source)]===r.translation&&reading.unresolved[reading.lines.indexOf(r.source)]===false);
// A common photograph size is not a reason to prepare an unrelated current
// figure, nor to block a genuine differently-sized package next to it.
export const adjacentProductLabelDimensions=(w,h,reading)=>products.some(p=>p.width===w&&p.height===h&&(reading===undefined||exactCurrentRows(p,reading)));
export const adjacentProductLabelReading=key=>products.find(p=>p.key===key)??null;
export async function bindAdjacentProductLabelArtwork(args={}){
 try{
  const {placement,current,reading}=args;
  if(!adjacentProductLabelDimensions(placement?.width,placement?.height,reading)||!current?.())return null;
  const proof=await readAdjacentRawImageIdentity(args),product=products.find(p=>p.rawSHA===proof?.assetSHA&&p.width===proof.width&&p.height===proof.height);
  if(!product||reading!==undefined&&!exactCurrentRows(product,reading)||!current())return null;
  return Object.freeze({anchor:proof.anchor,rows:product.rows,current:()=>current()===true,sourceOnly:true,paintAuthority:false,saveAuthority:false});
 }catch{return null;}
}

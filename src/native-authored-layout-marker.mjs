// Exact authored-layout marker projection. Only a reviewed raw graph AND
// the actual adjacent SHOW/matrix witness admit these edits. No generic
// character/size deletion, and changed reading rows grant no paint authority.
import {boundedSourceSHA256 as sha} from './bounded-source-sha.mjs';
import {captureNativeRawGraphLease} from './native-item-ownership.mjs';
const digest=v=>sha(JSON.stringify(v));
export const layoutMarkerEdition='0aa5585ccffa3e70552d4dbcc369b586236a35f64cf7c2db72a8575f43b1ff5a';
const rawPin='f488616bd502e9714c2cf1fd806f50a31256ae5459763920ab92d1215e30c717',opsPin='d821bb41795ba860c4901387a79bd6281ad84e0c6bac84c511e60d7f90ef0cfd',oldSource='6ee4e0d0af9e4fa5ffdbe0371ea335b28da0af9298d6e57334b5ed540ecc05b3';
// PDF.js's actual system-font mode maps precisely eight of these glyphs
// to their Unicode font characters instead of the private-use font codes.
// The independently recovered transcript is a second *full* pin, never
// a permissive glyph normalization. Raw, SHOW width/spacing/matrix and all
// source/owner checks remain exact; a live proof keeps its initial pin.
const systemFontOpsPin='1f6c765ef795b43c2a6a4ed0dc8ef7d5b316ea599b9cfa5cf2d67d0c4c4fda94';
const ranges=[[75,97],[210,239],[304,322],[327,350],[359,385],[386,418],[419,447]];
const edits=new Map([[14,['USolvent:U','Solvent:']],[21,['Vacuum Chamber ProductsU:','Vacuum Chamber Products:']],[22,['• (1) HT4754UH UltraSOLV® Sponge','• (1) HT4754 UltraSOLV® Sponge']],[23,['• (1) HT4536DUH-10-1 360 Grit Diamond ScrubPAD','• (1) HT4536D-10-1 360 Grit Diamond ScrubPAD']],[24,['• (1) HHT4513PDUH-10-1 1350 Grit Diamond ScrubPAD','• (1) HT4513PD-10-1 1350 Grit Diamond ScrubPAD']],[25,['• (1) HHT5790S-25 MiraWIPES®','• (1) HT5790S-25 MiraWIPES®']]]);
const rawDigest=raw=>raw?.items?.length===95?digest(raw.items.map(x=>[x.str,x.transform,x.width,x.height,x.dir,x.hasEOL])):null;
export function mayHaveAuthoredLayoutMarkers(raw,page){try{return page===1&&rawDigest(raw)===rawPin;}catch{return false;}}
function operatorDigest(list,OPS){try{if(list.fnArray.length!==597||list.argsArray.length!==597)return null;return digest(ranges.flatMap(([a,b])=>Array.from({length:b-a+1},(_,k)=>a+k)).map(i=>{const op=list.fnArray[i],a=list.argsArray[i];return op===OPS.showText?[i,op,a[0].map(g=>typeof g==='number'?g:[g.unicode,g.fontChar,g.width])]:op===OPS.setTextMatrix?[i,op,Array.from(a[0])]:op===OPS.setFont?[i,op,a[1]]:[i,op];}));}catch{return null;}}
function correctedUnits(units){if(!Array.isArray(units)||units.length!==29||digest(units.map(u=>u.orig))!==oldSource||digest(units.map(u=>[u.orig,u.boxes.map(b=>[b.orig,b.x,b.y,b.w,b.h,b.noOverlay])]))!=='0dcd3dbe28a75c63e06ff6fcab61c3762ca3158ffc65b3c0611f65752dc4bd2d'||units.some(u=>u.orig!==u.text)||units[3].orig!=='B'||units[4].orig!=='U')return null;return units.flatMap((u,i)=>{if(i===3||i===4)return [];const pair=edits.get(i);if(!pair)return [u];if(u.orig!==pair[0]||u.boxes.length!==1||u.boxes[0].orig!==pair[0])throw Error('source marker shape');return [{...u,orig:pair[1],text:pair[1],boxes:[{...u.boxes[0],orig:pair[1],text:pair[1],noOverlay:true,styleRuns:[]}]}];});}
const shape=units=>digest(units.map(u=>[u.orig,u.text,u.boxes.map(b=>[b.orig,b.text,b.x,b.y,b.w,b.h,b.noOverlay,b.styleRuns])]));
const proof=new WeakMap();
export function projectAuthoredLayoutMarkers(raw,section,list,OPS){try{const operatorSHA=operatorDigest(list,OPS);if(!mayHaveAuthoredLayoutMarkers(raw,section.p)||operatorSHA!==opsPin&&operatorSHA!==systemFontOpsPin)return false;const live=captureNativeRawGraphLease(raw),units=correctedUnits(section.units);if(!live?.()||!units)return false;section.units=units;const source=digest(units.map(u=>u.orig));proof.set(section,{raw,live,source,shape:shape(units),units,refs:units.slice(),list,OPS,operatorSHA,valid:true});return true;}catch{return false;}}
export function verifyAuthoredLayoutMarkerProjection(raw,section){try{const p=proof.get(section);if(!p||p.raw!==raw)return false;return p.valid=!!(p.valid&&p.live()&&rawDigest(raw)===rawPin&&operatorDigest(p.list,p.OPS)===p.operatorSHA&&section.units===p.units&&section.units.length===p.refs.length&&p.refs.every((u,i)=>section.units[i]===u)&&shape(section.units)===p.shape&&digest(section.units.map(u=>u.orig))===p.source&&p.live());}catch{return false;}}
// Archive compatibility is source-only: bind the exact old pack, not any
// similar filename/text. Preserve links and untouched target rows verbatim.
export function readAuthoredLayoutMarkerVariant(pack,page){try{if(page!==1||pack?.rawSHA!==layoutMarkerEdition||pack.edition!=='fdac6700b42eb69455003e8044c11f590123c64257aca223463ad67943df89c1'||pack.rawBytes!==753208||pack.pages!==4||pack.nativeSkeletonSHA!=='631fa95c0786aac651f2916ca16a76f0bf51dab711709423441d1cba1fd20bb2'||pack.automaticStore!==false||pack.paintAuthority!==false)return null;const old=pack.nativeSkeleton[0],body=pack.body[0];if(digest(old)!=='805f76ac6875e3934d28d48101d36bf6150d2ac66fb6f9349c43ce9e536aa846'||digest(body)!=='0b3046b44f35ea40999bf213c28d083585d474311efbd0ac137cd9d43560bdf5'||digest(body.lines)!==oldSource||!Array.isArray(body.result)||!Array.isArray(body.unresolved)||body.result.length!==29||body.unresolved.length!==29||body.result[3]!==''||body.result[4]!==''||body.unresolved[3]!==true||body.unresolved[4]!==true)return null;
 const section=structuredClone(old),next=structuredClone(body);section.units=correctedUnits(section.units);if(!section.units)return null;
 const targetPairs=new Map([[22,['HT4754UH','HT4754']],[23,['HT4536DUH-10-1','HT4536D-10-1']],[24,['HHT4513PDUH-10-1','HT4513PD-10-1']],[25,['HHT5790S-25','HT5790S-25']]]);
 for(const [i,[a,b]] of targetPairs){if(typeof next.result[i]!=='string'||next.result[i].split(a).length!==2)return null;next.result[i]=next.result[i].replace(a,b);}
 next.lines=section.units.map(u=>u.orig);next.result.splice(3,2);next.unresolved.splice(3,2);
 return Object.freeze({page,section,body:next,sourceOnly:true,semanticApproved:false,paintAuthority:false,automaticStore:false,saveAuthority:false});}catch{return null;}}
